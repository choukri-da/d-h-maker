'use client';

import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { ArrowUpRight, Boxes, ImagePlus, LayoutDashboard, LogOut, Package, Shapes, Trash2, X } from 'lucide-react';
import type { Product } from '@/types/database';
import type { StoreBanner } from '@/components/BannerCarousel';

type Category = { id: string; name: string; slug: string; image_url: string | null; active: boolean; sort_order: number };
type Subcategory = { id: string; category_id: string; name: string; image_url: string | null; sort_order: number };
type Banner = StoreBanner & { active: boolean; sort_order: number; layout_x: number; layout_y: number; layout_w: number; layout_h: number };
type Tab = 'overview' | 'products' | 'categories' | 'banners';

const blankProduct = { name: '', description: '', price: '', image_url: '', category: '', subcategory: '', stock_quantity: '1' };
const blankCategory = { name: '', image_url: '' };
const blankBanner = { title: '', description: '', image_url: '', button_label: 'Découvrir', target_type: 'catalogue' as Banner['target_type'], target_id: '', target_url: '', layout_x: 1, layout_y: 1, layout_w: 6, layout_h: 3 };

const slugify = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('&', 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function AdminDashboard({ email }: { email: string }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [tab, setTab] = useState<Tab>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [productForm, setProductForm] = useState(blankProduct);
  const [categoryForm, setCategoryForm] = useState(blankCategory);
  const [subcategoryName, setSubcategoryName] = useState('');
  const [subcategoryCategory, setSubcategoryCategory] = useState('');
  const [bannerForm, setBannerForm] = useState(blankBanner);
  const [editingProduct, setEditingProduct] = useState<string | null>(null);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editingBanner, setEditingBanner] = useState<string | null>(null);
  const [productFile, setProductFile] = useState<File | null>(null);
  const [featureInBanner, setFeatureInBanner] = useState(false);
  const [categoryFile, setCategoryFile] = useState<File | null>(null);
  const [categoryInBanner, setCategoryInBanner] = useState(false);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function fetchAll() {
    return Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('store_categories').select('*').order('sort_order'),
      supabase.from('store_subcategories').select('*').order('sort_order'),
      supabase.from('store_banners').select('*').order('sort_order'),
    ]);
  }

  function applyData([p, c, s, b]: Awaited<ReturnType<typeof fetchAll>>) {
    const firstError = p.error || c.error || s.error || b.error;
    if (firstError) setError(firstError.message);
    else {
      setProducts((p.data ?? []) as Product[]);
      setCategories((c.data ?? []) as Category[]);
      setSubcategories((s.data ?? []) as Subcategory[]);
      setBanners((b.data ?? []) as Banner[]);
      setError('');
    }
    setLoading(false);
  }

  async function loadData() {
    applyData(await fetchAll());
  }

  function refreshData() {
    setLoading(true);
    return loadData();
  }

  // `loading` starts true, so the first load needs no synchronous setState.
  useEffect(() => {
    let active = true;
    void fetchAll().then(result => { if (active) applyData(result); });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function uploadImage(file: File | null, folder: string, currentUrl: string) {
    if (!file) return currentUrl;
    const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `${folder}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from('store-media').upload(path, file, { upsert: false, contentType: file.type });
    if (uploadError) throw uploadError;
    return supabase.storage.from('store-media').getPublicUrl(path).data.publicUrl;
  }

  function notify(problem: unknown) {
    if (problem && typeof problem === 'object') {
      const issue = problem as { message?: unknown; details?: unknown; hint?: unknown; code?: unknown };
      const parts = [
        typeof issue.message === 'string' ? issue.message : '',
        typeof issue.details === 'string' ? issue.details : '',
        typeof issue.hint === 'string' ? `Conseil : ${issue.hint}` : '',
        typeof issue.code === 'string' ? `Code : ${issue.code}` : '',
      ].filter(Boolean);
      setError(parts.join(' — ') || JSON.stringify(problem));
    } else {
      setError(problem instanceof Error ? problem.message : String(problem));
    }
    setMessage('');
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setError(''); setMessage('');
    try {
      const image_url = await uploadImage(productFile, 'products', productForm.image_url);
      const payload = {
        name: productForm.name.trim(),
        description: productForm.description.trim(),
        price: Number(productForm.price),
        image_url,
        category: productForm.category,
        subcategory: productForm.subcategory || null,
        stock_quantity: Number(productForm.stock_quantity),
      };
      if (!payload.name || !payload.category || !image_url || !Number.isFinite(payload.price) || payload.price < 0 || !Number.isInteger(payload.stock_quantity) || payload.stock_quantity < 0) throw new Error('Vérifiez le nom, la catégorie, l’image, le prix et le stock.');
      let productId = editingProduct;
      if (editingProduct) {
        const result = await supabase.from('products').update(payload).eq('id', editingProduct);
        if (result.error) throw result.error;
      } else {
        const result = await supabase.from('products').insert(payload).select('id').single();
        if (result.error) throw result.error;
        productId = result.data.id;
      }
      if (productId) {
        const { data: existingBanner } = await supabase.from('store_banners').select('id').eq('target_type', 'product').eq('target_id', productId).maybeSingle();
        if (featureInBanner) {
          const bannerPayload = { title: payload.name, description: payload.description, image_url, button_label: 'Découvrir le produit', target_type: 'product' as const, target_id: productId, active: true };
          const bannerResult = existingBanner
            ? await supabase.from('store_banners').update(bannerPayload).eq('id', existingBanner.id)
            : await supabase.from('store_banners').insert(bannerPayload);
          if (bannerResult.error) throw bannerResult.error;
        } else if (existingBanner) {
          const { error: bannerError } = await supabase.from('store_banners').delete().eq('id', existingBanner.id);
          if (bannerError) throw bannerError;
        }
      }
      setProductForm(blankProduct); setProductFile(null); setEditingProduct(null); setFeatureInBanner(false);
      setMessage(editingProduct ? 'Produit modifié.' : 'Produit ajouté.');
      await loadData();
    } catch (problem) { notify(problem); }
    finally { setSaving(false); }
  }

  function editProduct(product: Product) {
    setEditingProduct(product.id);
    setProductForm({
      name: product.name, description: product.description ?? '', price: String(product.price),
      image_url: product.image_url ?? '', category: product.category, subcategory: product.subcategory ?? '',
      stock_quantity: String(product.stock_quantity),
    });
    setProductFile(null); setFeatureInBanner(banners.some(b => b.target_type === 'product' && b.target_id === product.id)); setTab('products');
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Supprimer « ${product.name} » ?`)) return;
    const { error: deleteError } = await supabase.from('products').delete().eq('id', product.id);
    if (deleteError) notify(deleteError);
    else {
      const { error: bannerError } = await supabase.from('store_banners').delete().eq('target_type', 'product').eq('target_id', product.id);
      if (bannerError) notify(bannerError);
      else { setMessage('Produit supprimé.'); await loadData(); }
    }
  }

  async function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(''); setMessage('');
    try {
      const image_url = await uploadImage(categoryFile, 'categories', categoryForm.image_url);
      const name = categoryForm.name.trim();
      if (!name) throw new Error('Le nom de la catégorie est obligatoire.');
      const payload = { name, slug: slugify(name), image_url, active: true };
      const previousCategory = editingCategory ? categories.find(item => item.id === editingCategory) : null;
      const result = editingCategory
        ? await supabase.from('store_categories').update(payload).eq('id', editingCategory)
        : await supabase.from('store_categories').insert(payload);
      if (result.error) throw result.error;
      if (previousCategory && previousCategory.name !== name) {
        const productsUpdate = await supabase.from('products').update({ category: name.replaceAll('&', 'and') }).eq('category', previousCategory.name.replaceAll('&', 'and'));
        if (productsUpdate.error) throw productsUpdate.error;
      }
      if (previousCategory && previousCategory.slug !== payload.slug) {
        const bannersUpdate = await supabase.from('store_banners').update({ target_id: payload.slug }).eq('target_type', 'category').eq('target_id', previousCategory.slug);
        if (bannersUpdate.error) throw bannersUpdate.error;
      }
      const { data: existingCategoryBanner } = await supabase.from('store_banners').select('id').eq('target_type', 'category').eq('target_id', payload.slug).maybeSingle();
      if (categoryInBanner) {
        const bannerPayload = { title: name, description: '', image_url: image_url || '/category-placeholder.svg', button_label: 'Explorer la catégorie', target_type: 'category' as const, target_id: payload.slug, active: true };
        const bannerResult = existingCategoryBanner
          ? await supabase.from('store_banners').update(bannerPayload).eq('id', existingCategoryBanner.id)
          : await supabase.from('store_banners').insert(bannerPayload);
        if (bannerResult.error) throw bannerResult.error;
      } else if (existingCategoryBanner) {
        const { error: bannerError } = await supabase.from('store_banners').delete().eq('id', existingCategoryBanner.id);
        if (bannerError) throw bannerError;
      }
      setCategoryForm(blankCategory); setCategoryFile(null); setEditingCategory(null); setCategoryInBanner(false);
      setMessage(editingCategory ? 'Catégorie modifiée.' : 'Catégorie ajoutée.');
      await loadData();
    } catch (problem) { notify(problem); }
    finally { setSaving(false); }
  }

  async function deleteCategory(category: Category) {
    const linked = products.filter(product => product.category === category.name.replaceAll('&', 'and')).length;
    if (linked) { setError(`Cette catégorie contient ${linked} produit(s). Réaffectez-les avant de la supprimer.`); return; }
    if (!window.confirm(`Supprimer la catégorie « ${category.name} » et ses sous-catégories ?`)) return;
    const { error: deleteError } = await supabase.from('store_categories').delete().eq('id', category.id);
    if (deleteError) notify(deleteError);
    else {
      const { error: bannerError } = await supabase.from('store_banners').delete().eq('target_type', 'category').eq('target_id', category.slug);
      if (bannerError) notify(bannerError);
      else { setMessage('Catégorie supprimée.'); await loadData(); }
    }
  }

  async function addSubcategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setMessage('');
    if (!subcategoryCategory || !subcategoryName.trim()) return;
    const { error: insertError } = await supabase.from('store_subcategories').insert({ category_id: subcategoryCategory, name: subcategoryName.trim() });
    if (insertError) notify(insertError); else { setSubcategoryName(''); setMessage('Sous-catégorie ajoutée.'); await loadData(); }
  }

  async function deleteSubcategory(item: Subcategory) {
    const category = categories.find(c => c.id === item.category_id);
    const linked = products.filter(p => p.category === category?.name && p.subcategory === item.name).length;
    if (linked) { setError(`Cette sous-catégorie est utilisée par ${linked} produit(s).`); return; }
    if (!window.confirm(`Supprimer « ${item.name} » ?`)) return;
    const { error: deleteError } = await supabase.from('store_subcategories').delete().eq('id', item.id);
    if (deleteError) notify(deleteError); else { setMessage('Sous-catégorie supprimée.'); await loadData(); }
  }

  async function saveBanner(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(''); setMessage('');
    try {
      const image_url = await uploadImage(bannerFile, 'banners', bannerForm.image_url);
      if (!bannerForm.title.trim() || !image_url) throw new Error('Le titre et l’image de la bannière sont obligatoires.');
      if ((bannerForm.target_type === 'category' || bannerForm.target_type === 'product') && !bannerForm.target_id) throw new Error('Choisissez la catégorie ou le produit à mettre en avant.');
      if (bannerForm.target_type === 'url' && !bannerForm.target_url) throw new Error('Ajoutez le lien de destination.');
      const overlaps = banners.some(existing => {
        if (existing.id === editingBanner || !existing.active) return false;
        const ex = existing.layout_x ?? 1, ey = existing.layout_y ?? 1;
        const ew = existing.layout_w ?? 6, eh = existing.layout_h ?? 3;
        return bannerForm.layout_x < ex + ew && bannerForm.layout_x + bannerForm.layout_w > ex &&
          bannerForm.layout_y < ey + eh && bannerForm.layout_y + bannerForm.layout_h > ey;
      });
      if (overlaps) throw new Error('Cet emplacement chevauche une autre bannière active. Choisissez une autre zone dans la grille 6 × 6.');
      const payload = {
        ...bannerForm, title: bannerForm.title.trim(), description: bannerForm.description.trim(),
        image_url, target_id: bannerForm.target_id || null, target_url: bannerForm.target_url || null,
        active: editingBanner ? banners.find(b => b.id === editingBanner)?.active ?? true : true,
        sort_order: editingBanner ? banners.find(b => b.id === editingBanner)?.sort_order ?? 0 : banners.length,
        layout_x: bannerForm.layout_x, layout_y: bannerForm.layout_y, layout_w: bannerForm.layout_w, layout_h: bannerForm.layout_h,
      };
      const result = editingBanner
        ? await supabase.from('store_banners').update(payload).eq('id', editingBanner)
        : await supabase.from('store_banners').insert(payload);
      if (result.error) throw result.error;
      setBannerForm(blankBanner); setBannerFile(null); setEditingBanner(null);
      setMessage(editingBanner ? 'Bannière modifiée.' : 'Bannière publiée.');
      await loadData();
    } catch (problem) { notify(problem); }
    finally { setSaving(false); }
  }

  function editBanner(banner: Banner) {
    setEditingBanner(banner.id);
    setBannerForm({
      title: banner.title, description: banner.description ?? '', image_url: banner.image_url,
      button_label: banner.button_label, target_type: banner.target_type, target_id: banner.target_id ?? '',
      target_url: banner.target_url ?? '',
      layout_x: banner.layout_x ?? 1, layout_y: banner.layout_y ?? 1, layout_w: banner.layout_w ?? 6, layout_h: banner.layout_h ?? 3,
    });
    setBannerFile(null); setTab('banners');
  }

  async function deleteBanner(banner: Banner) {
    if (!window.confirm(`Supprimer la bannière « ${banner.title} » ?`)) return;
    const { error: deleteError } = await supabase.from('store_banners').delete().eq('id', banner.id);
    if (deleteError) notify(deleteError); else { setMessage('Bannière supprimée.'); await loadData(); }
  }

  async function toggleBanner(banner: Banner) {
    const { error: updateError } = await supabase.from('store_banners').update({ active: !banner.active }).eq('id', banner.id);
    if (updateError) notify(updateError); else await loadData();
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace('/admin/login');
    router.refresh();
  }

  const nav: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Vue générale', icon: LayoutDashboard },
    { id: 'products', label: 'Produits', icon: Package },
    { id: 'categories', label: 'Catégories', icon: Shapes },
    { id: 'banners', label: 'Bannières', icon: ImagePlus },
  ];

  return (
    <main className="min-h-[calc(100vh-72px)] bg-[#f7f7f5]">
      <div className="mx-auto grid max-w-[1440px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[230px_1fr] lg:px-8">
        <aside className="h-fit rounded-2xl border border-zinc-200 bg-white p-3 lg:sticky lg:top-24">
          <div className="px-3 py-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">D.H-maker</p>
            <p className="mt-1 font-semibold">Administration</p>
            <p className="mt-1 truncate text-xs text-zinc-500">{email}</p>
          </div>
          <nav className="mt-2 grid grid-cols-2 gap-1 lg:grid-cols-1">
            {nav.map(item => {
              const Icon = item.icon;
              return <button key={item.id} onClick={() => { setTab(item.id); setError(''); setMessage(''); }} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${tab === item.id ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:bg-zinc-100'}`}><Icon className="h-4 w-4" />{item.label}</button>;
            })}
          </nav>
          <div className="mt-3 border-t border-zinc-100 pt-3">
            <Link href="/" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-zinc-600 hover:bg-zinc-100"><ArrowUpRight className="h-4 w-4" /> Voir la boutique</Link>
            <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-zinc-600 hover:bg-zinc-100"><LogOut className="h-4 w-4" /> Déconnexion</button>
          </div>
        </aside>

        <section className="min-w-0 space-y-5">
          <header className="flex flex-wrap items-end justify-between gap-3">
            <div><h1 className="text-2xl font-semibold tracking-tight text-zinc-900">{nav.find(item => item.id === tab)?.label}</h1><p className="mt-1 text-sm text-zinc-500">Gérez le contenu de votre boutique.</p></div>
            <button onClick={() => void refreshData()} className="rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50">Actualiser</button>
          </header>

          {message && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</p>}
          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          {loading ? <div className="rounded-2xl border border-zinc-200 bg-white p-10 text-center text-sm text-zinc-500">Chargement des données...</div> : <>
            {tab === 'overview' && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: 'Produits', value: products.length, icon: Package },
                { label: 'Catégories', value: categories.length, icon: Shapes },
                { label: 'Sous-catégories', value: subcategories.length, icon: Boxes },
                { label: 'Bannières', value: banners.length, icon: ImagePlus },
              ].map(item => { const Icon = item.icon; return <article key={item.label} className="rounded-2xl border border-zinc-200 bg-white p-5"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100"><Icon className="h-5 w-5 text-zinc-700" /></div><p className="mt-5 text-sm text-zinc-500">{item.label}</p><p className="mt-1 text-3xl font-semibold tabular-nums">{item.value}</p></article>; })}
              <div className="rounded-2xl border border-zinc-200 bg-white p-5 sm:col-span-2 xl:col-span-4"><h2 className="font-semibold">Derniers produits ajoutés</h2><div className="mt-4 divide-y divide-zinc-100">{products.slice(0,5).map(product => <div key={product.id} className="flex items-center gap-3 py-3"><img src={product.image_url || '/product-placeholder.svg'} alt="" className="h-12 w-12 rounded-lg bg-zinc-100 object-cover" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{product.name}</p><p className="text-xs text-zinc-500">{product.category}</p></div><span className="text-sm font-semibold">{product.price}</span></div>)}{!products.length && <p className="py-5 text-sm text-zinc-500">Aucun produit pour le moment.</p>}</div></div>
            </div>}

            {tab === 'products' && <div className="grid gap-5 xl:grid-cols-[minmax(280px,.85fr)_minmax(0,1.15fr)]">
              <form onSubmit={saveProduct} className="h-fit space-y-3 rounded-2xl border border-zinc-200 bg-white p-5">
                <div className="flex items-center justify-between"><h2 className="font-semibold">{editingProduct ? 'Modifier le produit' : 'Ajouter un produit'}</h2>{editingProduct && <button type="button" onClick={() => { setEditingProduct(null); setProductForm(blankProduct); setProductFile(null); }} aria-label="Annuler" className="rounded-lg p-1 hover:bg-zinc-100"><X className="h-4 w-4" /></button>}</div>
                <input required placeholder="Nom du produit" value={productForm.name} onChange={e => setProductForm({...productForm,name:e.target.value})} className="admin-field" />
                <textarea placeholder="Description" rows={3} value={productForm.description} onChange={e => setProductForm({...productForm,description:e.target.value})} className="admin-field" />
                <div className="grid grid-cols-2 gap-2"><input required type="number" min="0" step="0.01" placeholder="Prix" value={productForm.price} onChange={e => setProductForm({...productForm,price:e.target.value})} className="admin-field" /><input required type="number" min="0" step="1" placeholder="Stock" value={productForm.stock_quantity} onChange={e => setProductForm({...productForm,stock_quantity:e.target.value})} className="admin-field" /></div>
                <select required value={productForm.category} onChange={e => setProductForm({...productForm,category:e.target.value,subcategory:''})} className="admin-field"><option value="">Choisir une catégorie</option>{categories.map(c => <option key={c.id} value={c.name.replaceAll("&", "and")}>{c.name}</option>)}</select>
                <select value={productForm.subcategory} onChange={e => setProductForm({...productForm,subcategory:e.target.value})} className="admin-field"><option value="">Sans sous-catégorie</option>{subcategories.filter(s => categories.find(c => c.id === s.category_id)?.name.replaceAll('&', 'and') === productForm.category).map(s => <option key={s.id} value={s.name}>{s.name}</option>)}</select>
                <input type="url" placeholder="URL de l’image (facultatif si fichier choisi)" value={productForm.image_url} onChange={e => setProductForm({...productForm,image_url:e.target.value})} className="admin-field" />
                <label className="block rounded-xl border border-dashed border-zinc-300 p-3 text-sm text-zinc-600">Importer une image<input type="file" accept="image/png,image/jpeg,image/webp,image/avif" onChange={e => setProductFile(e.target.files?.[0] ?? null)} className="mt-2 block w-full text-xs" /></label>
                <label className="flex items-start gap-2 rounded-xl bg-zinc-50 p-3 text-sm text-zinc-700"><input type="checkbox" checked={featureInBanner} onChange={e => setFeatureInBanner(e.target.checked)} className="mt-0.5" /><span><strong>Mettre aussi en bannière d’accueil</strong><span className="mt-0.5 block text-xs text-zinc-500">Créer ou actualiser automatiquement une bannière avec ce produit.</span></span></label>
                <button disabled={saving} className="w-full rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{saving ? 'Enregistrement...' : editingProduct ? 'Enregistrer les modifications' : 'Ajouter le produit'}</button>
              </form>
              <div className="rounded-2xl border border-zinc-200 bg-white p-5"><h2 className="font-semibold">Produits ({products.length})</h2><div className="mt-4 divide-y divide-zinc-100">{products.map(product => <div key={product.id} className="flex items-center gap-3 py-3"><img src={product.image_url || '/product-placeholder.svg'} alt="" className="h-14 w-14 rounded-lg bg-zinc-100 object-cover" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{product.name}</p><p className="truncate text-xs text-zinc-500">{product.category} · Stock : {product.stock_quantity}</p></div><button onClick={() => editProduct(product)} className="text-xs font-semibold text-zinc-700 underline">Modifier</button><button onClick={() => void deleteProduct(product)} aria-label="Supprimer le produit" className="rounded-lg p-2 text-zinc-500 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /></button></div>)}{!products.length && <p className="py-6 text-sm text-zinc-500">Aucun produit.</p>}</div></div>
            </div>}

            {tab === 'categories' && <div className="grid gap-5 xl:grid-cols-2">
              <form onSubmit={saveCategory} className="h-fit space-y-3 rounded-2xl border border-zinc-200 bg-white p-5">
                <h2 className="font-semibold">{editingCategory ? 'Modifier la catégorie' : 'Ajouter une catégorie'}</h2>
                <input required placeholder="Nom de la catégorie" value={categoryForm.name} onChange={e => setCategoryForm({...categoryForm,name:e.target.value})} className="admin-field" />
                <input type="url" placeholder="URL de l’image" value={categoryForm.image_url} onChange={e => setCategoryForm({...categoryForm,image_url:e.target.value})} className="admin-field" />
                <input type="file" accept="image/*" onChange={e => setCategoryFile(e.target.files?.[0] ?? null)} className="admin-field" />
                <label className="flex items-start gap-2 rounded-xl bg-zinc-50 p-3 text-sm text-zinc-700"><input type="checkbox" checked={categoryInBanner} onChange={e => setCategoryInBanner(e.target.checked)} className="mt-0.5" /><span><strong>Mettre aussi en bannière d’accueil</strong><span className="mt-0.5 block text-xs text-zinc-500">Créer ou actualiser une bannière pour cette catégorie.</span></span></label>
                <button disabled={saving} className="w-full rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white">{saving ? 'Enregistrement...' : editingCategory ? 'Enregistrer' : 'Ajouter la catégorie'}</button>
              </form>
              <div className="rounded-2xl border border-zinc-200 bg-white p-5"><h2 className="font-semibold">Catégories existantes</h2><div className="mt-3 divide-y divide-zinc-100">{categories.map(category => <div key={category.id} className="flex items-center gap-3 py-3"><img src={category.image_url || '/category-placeholder.svg'} alt="" className="h-12 w-12 rounded-full object-cover" /><span className="min-w-0 flex-1 text-sm font-medium">{category.name}</span><button onClick={() => {setEditingCategory(category.id);setCategoryForm({name:category.name,image_url:category.image_url ?? ''});setCategoryInBanner(banners.some(b => b.target_type === 'category' && b.target_id === category.slug));setTab('categories');}} className="text-xs underline">Modifier</button><button onClick={() => void deleteCategory(category)} aria-label="Supprimer la catégorie" className="rounded-lg p-2 text-zinc-500 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /></button></div>)}</div></div>
              <form onSubmit={addSubcategory} className="h-fit space-y-3 rounded-2xl border border-zinc-200 bg-white p-5"><h2 className="font-semibold">Ajouter une sous-catégorie</h2><select required value={subcategoryCategory} onChange={e => setSubcategoryCategory(e.target.value)} className="admin-field"><option value="">Catégorie parente</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select><input required placeholder="Nom de la sous-catégorie" value={subcategoryName} onChange={e => setSubcategoryName(e.target.value)} className="admin-field" /><button className="w-full rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white">Ajouter la sous-catégorie</button></form>
              <div className="rounded-2xl border border-zinc-200 bg-white p-5"><h2 className="font-semibold">Sous-catégories</h2><div className="mt-3 divide-y divide-zinc-100">{subcategories.map(item => <div key={item.id} className="flex items-center gap-3 py-3"><span className="min-w-0 flex-1"><span className="block text-sm font-medium">{item.name}</span><span className="text-xs text-zinc-500">{categories.find(c => c.id === item.category_id)?.name}</span></span><button onClick={() => void deleteSubcategory(item)} aria-label="Supprimer la sous-catégorie" className="rounded-lg p-2 text-zinc-500 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /></button></div>)}</div></div>
            </div>}

            {tab === 'banners' && <div className="grid gap-5 xl:grid-cols-[minmax(280px,.85fr)_minmax(0,1.15fr)]">
              <form onSubmit={saveBanner} className="h-fit space-y-3 rounded-2xl border border-zinc-200 bg-white p-5">
                <div className="flex items-center justify-between"><h2 className="font-semibold">{editingBanner ? 'Modifier la bannière' : 'Créer une bannière'}</h2>{editingBanner && <button type="button" onClick={() => {setEditingBanner(null);setBannerForm(blankBanner);}} aria-label="Annuler" className="rounded-lg p-1 hover:bg-zinc-100"><X className="h-4 w-4" /></button>}</div>
                <input required placeholder="Titre de la bannière" value={bannerForm.title} onChange={e => setBannerForm({...bannerForm,title:e.target.value})} className="admin-field" />
                <textarea rows={3} placeholder="Description" value={bannerForm.description} onChange={e => setBannerForm({...bannerForm,description:e.target.value})} className="admin-field" />
                <input type="url" placeholder="URL de l’image" value={bannerForm.image_url} onChange={e => setBannerForm({...bannerForm,image_url:e.target.value})} className="admin-field" />
                <input type="file" accept="image/*" onChange={e => setBannerFile(e.target.files?.[0] ?? null)} className="admin-field" />
                <div className="space-y-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                  <div><p className="text-sm font-semibold text-zinc-900">Disposition sur la page d’accueil</p><p className="mt-1 text-xs leading-5 text-zinc-500">Grille de 6 colonnes × 6 rangées. Définis l’emplacement et les dimensions.</p></div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="text-xs font-medium text-zinc-600">Colonne (X)<input type="number" min="1" max={7-bannerForm.layout_w} value={bannerForm.layout_x} onChange={e => setBannerForm({...bannerForm,layout_x:Math.min(7-bannerForm.layout_w,Math.max(1,Number(e.target.value)))})} className="admin-field mt-1" /></label>
                    <label className="text-xs font-medium text-zinc-600">Rangée (Y)<input type="number" min="1" max={7-bannerForm.layout_h} value={bannerForm.layout_y} onChange={e => setBannerForm({...bannerForm,layout_y:Math.min(7-bannerForm.layout_h,Math.max(1,Number(e.target.value)))})} className="admin-field mt-1" /></label>
                    <label className="text-xs font-medium text-zinc-600">Largeur<input type="number" min="1" max="6" value={bannerForm.layout_w} onChange={e => {const v=Math.min(6,Math.max(1,Number(e.target.value)));setBannerForm({...bannerForm,layout_w:v,layout_x:Math.min(7-v,bannerForm.layout_x)})}} className="admin-field mt-1" /></label>
                    <label className="text-xs font-medium text-zinc-600">Hauteur<input type="number" min="1" max="6" value={bannerForm.layout_h} onChange={e => {const v=Math.min(6,Math.max(1,Number(e.target.value)));setBannerForm({...bannerForm,layout_h:v,layout_y:Math.min(7-v,bannerForm.layout_y)})}} className="admin-field mt-1" /></label>
                  </div>
                  <div className="grid aspect-square grid-cols-6 grid-rows-6 gap-1 rounded-xl bg-white p-2 ring-1 ring-zinc-200" aria-label="Aperçu de la grille 6 par 6">
                    {Array.from({length:36},(_,i) => {const col=i%6+1;const row=Math.floor(i/6)+1;const selected=col>=bannerForm.layout_x&&col<bannerForm.layout_x+bannerForm.layout_w&&row>=bannerForm.layout_y&&row<bannerForm.layout_y+bannerForm.layout_h;return <div key={i} className={`rounded-[4px] ${selected ? "bg-zinc-900" : "bg-zinc-100"}`} />})}
                  </div>
                  <p className="text-center text-[11px] text-zinc-500">Zone sélectionnée : {bannerForm.layout_w} × {bannerForm.layout_h}</p>
                </div>
                <input placeholder="Texte du bouton" value={bannerForm.button_label} onChange={e => setBannerForm({...bannerForm,button_label:e.target.value})} className="admin-field" />
                <select value={bannerForm.target_type} onChange={e => setBannerForm({...bannerForm,target_type:e.target.value as Banner['target_type'],target_id:'',target_url:''})} className="admin-field"><option value="catalogue">Tout le catalogue</option><option value="category">Une catégorie</option><option value="product">Un produit</option><option value="url">Lien personnalisé</option></select>
                {bannerForm.target_type === 'category' && <select value={bannerForm.target_id} onChange={e => setBannerForm({...bannerForm,target_id:e.target.value})} className="admin-field"><option value="">Choisir une catégorie</option>{categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}</select>}
                {bannerForm.target_type === 'product' && <select value={bannerForm.target_id} onChange={e => setBannerForm({...bannerForm,target_id:e.target.value})} className="admin-field"><option value="">Choisir un produit</option>{products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>}
                {bannerForm.target_type === 'url' && <input required type="url" placeholder="https://..." value={bannerForm.target_url} onChange={e => setBannerForm({...bannerForm,target_url:e.target.value})} className="admin-field" />}
                <button disabled={saving} className="w-full rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{saving ? 'Enregistrement...' : editingBanner ? 'Enregistrer' : 'Publier la bannière'}</button>
              </form>
              <div className="space-y-3">{banners.map(banner => <article key={banner.id} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white"><div className="relative h-40 bg-zinc-100"><img src={banner.image_url} alt="" className="h-full w-full object-cover" /><span className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${banner.active ? 'bg-white text-zinc-900' : 'bg-zinc-900 text-white'}`}>{banner.active ? 'Active' : 'Masquée'}</span></div><div className="flex flex-wrap items-center gap-3 p-4"><div className="min-w-0 flex-1"><h3 className="font-semibold">{banner.title}</h3><p className="text-xs text-zinc-500">{banner.target_type === 'category' ? 'Catégorie' : banner.target_type === 'product' ? 'Produit' : banner.target_type === 'url' ? 'Lien externe' : 'Catalogue'}</p></div><button onClick={() => void toggleBanner(banner)} className="text-xs font-semibold underline">{banner.active ? 'Masquer' : 'Afficher'}</button><button onClick={() => editBanner(banner)} className="text-xs font-semibold underline">Modifier</button><button onClick={() => void deleteBanner(banner)} aria-label="Supprimer la bannière" className="rounded-lg p-2 text-zinc-500 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /></button></div></article>)}{!banners.length && <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500">Aucune bannière. Créez-en une pour l’afficher sur l’accueil.</div>}</div>
            </div>}
          </>}
        </section>
      </div>
      <style jsx global>{`
        .admin-field { width: 100%; border: 1px solid #d4d4d8; border-radius: 12px; background: #fff; padding: 11px 12px; color: #18181b; font-size: 14px; outline: none; }
        .admin-field:focus { border-color: #52525b; box-shadow: 0 0 0 2px rgba(82,82,91,.12); }
      `}</style>
    </main>
  );
}
