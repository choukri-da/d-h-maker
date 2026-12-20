import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import type { Product } from '@/types/database';
import { FavoritesBrowser } from '@/components/FavoritesBrowser';

async function FavoritesContent() {
  const supabase = await createClient();

  let { data, error } = await supabase
    .from('products')
    .select('id, name, description, price, image_url, category, subcategory, stock_quantity, created_at')
    .order('created_at', { ascending: false });

  if (error?.message.includes('subcategory')) {
    const fallback = await supabase
      .from('products')
      .select('id, name, description, price, image_url, category, stock_quantity, created_at')
      .order('created_at', { ascending: false });

    data = fallback.data?.map(product => ({ ...product, subcategory: null })) ?? null;
    error = fallback.error;
  }

  if (error) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="rounded-xl border border-zinc-200 bg-white p-4 text-sm text-zinc-700">
          Impossible de charger les favoris : {error.message}
        </p>
      </main>
    );
  }

  return <FavoritesBrowser products={(data ?? []) as Product[]} />;
}

export default function FavoritesPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="text-sm text-zinc-500">Chargement des favoris...</p>
        </main>
      }
    >
      <FavoritesContent />
    </Suspense>
  );
}
