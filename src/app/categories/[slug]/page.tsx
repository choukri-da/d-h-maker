import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { CategoryBrowser } from '@/components/CategoryBrowser';
import { CATEGORY_TREE, type CategoryMeta, type Product } from '@/types/database';
import { createClient } from '@/lib/supabase/server';

async function CategoryContent({ slug }: { slug: string }) {
  const supabase = await createClient();
  const { data: dbCategory } = await supabase
    .from('store_categories')
    .select('id,name,slug,image_url')
    .eq('slug', slug)
    .eq('active', true)
    .maybeSingle();

  let category: CategoryMeta | undefined;
  if (dbCategory) {
    const { data: subs } = await supabase
      .from('store_subcategories')
      .select('name,image_url')
      .eq('category_id', dbCategory.id)
      .order('sort_order');
    category = {
      name: dbCategory.name,
      slug: dbCategory.slug,
      image: dbCategory.image_url || '/category-placeholder.svg',
      subcategories: (subs ?? []).map(item => ({ name: item.name, image: item.image_url || '/category-placeholder.svg' })),
    };
  } else {
    category = CATEGORY_TREE.find(item => item.name.toLowerCase().replaceAll('&', 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === slug);
  }

  if (!category) notFound();

  const { data, error } = await supabase
    .from('products')
    .select('id,name,description,price,image_url,category,subcategory,stock_quantity,created_at')
    .eq('category', category.name.replaceAll('&', 'and'))
    .order('created_at', { ascending: false });

  if (error?.message.includes('subcategory')) {
    const fallback = await supabase
      .from('products')
      .select('id,name,description,price,image_url,category,stock_quantity,created_at')
      .eq('category', category.name.replaceAll('&', 'and'))
      .order('created_at', { ascending: false });
    if (fallback.error) return <main className="mx-auto max-w-7xl px-4 py-12">Impossible de charger cette catégorie : {fallback.error.message}</main>;
    return <CategoryBrowser category={category} products={(fallback.data ?? []) as Product[]} />;
  }

  if (error) return <main className="mx-auto max-w-7xl px-4 py-12">Impossible de charger cette catégorie : {error.message}</main>;
  return <CategoryBrowser category={category} products={(data ?? []) as Product[]} />;
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <Suspense fallback={<main className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-zinc-500">Chargement de la catégorie...</main>}><CategoryContent slug={slug} /></Suspense>;
}
