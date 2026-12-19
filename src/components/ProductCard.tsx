'use client';

import { Heart, MapPin, ShoppingBag } from 'lucide-react';
import type { Product } from '@/types/database';
import { useStore } from '@/store/useStore';
import { SafeImage } from './SafeImage';

const priceFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, favorites, toggleFavorite } = useStore();
  const isFavorite = favorites.includes(product.id);
  const inStock = product.stock_quantity > 0;

  return (
    <article id={`product-${product.id}`} className="group flex scroll-mt-28 flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100">
        <SafeImage src={product.image_url} fallbackSrc="/product-placeholder.svg" alt={product.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        {!inStock && <span className="absolute left-3 top-3 rounded-full bg-zinc-900/85 px-2.5 py-1 text-[11px] font-semibold text-white">Épuisé</span>}
        <button type="button" onClick={() => toggleFavorite(product.id)} aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'} className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-zinc-700 shadow-sm transition hover:scale-105">
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-zinc-900 text-zinc-900' : ''}`} />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">{product.category}</p>
        <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-zinc-900">{product.name}</h3>
        <p className="mt-2 flex items-center gap-1 text-xs text-zinc-500"><MapPin className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{product.location ?? 'Algérie'}</span></p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-zinc-100 pt-3">
          <div><p className="text-lg font-bold text-zinc-900" >${priceFormatter.format(Number(product.price))}</p><p className="text-[11px] text-zinc-400">{inStock ? `${product.stock_quantity} disponible(s)` : 'Indisponible'}</p></div>
          <button type="button" disabled={!inStock} onClick={() => addToCart(product)} className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-500"><ShoppingBag className="h-3.5 w-3.5" /> Ajouter</button>
        </div>
      </div>
    </article>
  );
}
