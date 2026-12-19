'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import type { Product } from '@/types/database';
import { useStore } from '@/store/useStore';
import { ProductCard } from './ProductCard';

export function FavoritesBrowser({ products }: { products: Product[] }) {
  const favorites = useStore((state) => state.favorites);
  const favoriteProducts = products.filter((product) => favorites.includes(product.id));

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <p className="text-sm font-medium text-amber-600">Your saved items</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-950">Favorites</h1>
      </div>

      {favoriteProducts.length ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {favoriteProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center">
          <Heart className="mx-auto h-8 w-8 text-zinc-300" />
          <p className="mt-3 font-semibold text-zinc-800">No favorites yet</p>
          <p className="mt-1 text-sm text-zinc-500">
            Save products with the heart icon and they will appear here.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-700"
          >
            Explore products
          </Link>
        </div>
      )}
    </main>
  );
}
