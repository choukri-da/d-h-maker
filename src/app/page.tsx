import { Suspense } from 'react';
import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { Product, CategoryMeta } from '@/types/database';
import { CATEGORY_TREE } from '@/types/database';
import { MarketplaceHome } from '@/components/MarketplaceHome';
import type { StoreBanner } from '@/components/BannerCarousel';

async function ProductLoader() {
  // Product data is request-dependent; prevent prerendering this subtree.
  await connection();
  const supabase = await createClient();

  let { data: products, error } = await supabase
    .from('products')
    .select('id, name, description, price, image_url, category, subcategory, stock_quantity, created_at')
    .order('created_at', { ascending: false });

  if (error?.message.includes('subcategory')) {
    const fallback = await supabase
      .from('products')
      .select('id, name, description, price, image_url, category, stock_quantity, created_at')
      .order('created_at', { ascending: false });
    products = fallback.data?.map(product => ({ ...product, subcategory: null })) ?? null;
    error = fallback.error;
  }

  if (error) {
    return <div className="mx-auto max-w-7xl px-4 py-12"><div className="rounded-xl border border-zinc-200 bg-white p-4 text-sm text-zinc-700">Impossible de charger les produits : {error.message}</div></div>;
  }

  const [categoryResult, subcategoryResult, bannerResult] = await Promise.all([
    supabase.from('store_categories').select('id,name,slug,image_url').eq('active', true).order('sort_order'),
    supabase.from('store_subcategories').select('id,category_id,name,image_url').order('sort_order'),
    supabase.from('store_banners').select('id,title,description,image_url,button_label,target_type,target_id,target_url,layout_x,layout_y,layout_w,layout_h').eq('active', true).order('sort_order'),
  ]);

  let categories: CategoryMeta[] = CATEGORY_TREE;
  if (categoryResult.data?.length) {
    categories = categoryResult.data.map(category => ({
      name: category.name,
      slug: category.slug,
      image: category.image_url || '/category-placeholder.svg',
      subcategories: (subcategoryResult.data ?? [])
        .filter(item => item.category_id === category.id)
        .map(item => ({ name: item.name, image: item.image_url || '/category-placeholder.svg' })),
    }));
  }

  return <MarketplaceHome products={(products ?? []) as Product[]} categories={categories} banners={(bannerResult.data ?? []) as StoreBanner[]} />;
}

export default function HomePage() {
  return <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-zinc-500">Chargement de D.H-maker...</div>}><ProductLoader /></Suspense>;
}
