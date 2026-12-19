'use client';

import Link from 'next/link';
import { Heart, Search, ShoppingCart, User, LayoutDashboard } from 'lucide-react';
import { useStore } from '@/store/useStore';

export function Navbar({ userEmail, isAdmin = false }: { userEmail?: string | null; isAdmin?: boolean }) {
  const { cart, favorites, searchQuery, setSearchQuery, toggleCart, resetFilters } = useStore();
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" onClick={resetFilters} aria-label="D.H-maker accueil" className="flex shrink-0 items-center">
          <img src="/dh-maker-logo.svg" alt="D.H-maker" className="h-11 w-auto max-w-[190px] object-contain" />
        </Link>
        <nav className="hidden items-center gap-7 text-sm font-medium text-zinc-600 md:flex">
          <Link href="/" onClick={resetFilters} className="transition hover:text-zinc-950">Accueil</Link>
          <Link href="/#categories" className="transition hover:text-zinc-950">Catégories</Link>
          <Link href="/#new-arrivals" className="transition hover:text-zinc-950">Nouveautés</Link>
        </nav>
        <div className="hidden max-w-[320px] flex-1 lg:block">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input type="search" value={searchQuery} onChange={(event) => { setSearchQuery(event.target.value); document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' }); }} placeholder="Rechercher un produit..." aria-label="Rechercher un produit" className="w-full rounded-full border border-zinc-200 bg-zinc-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-zinc-400 focus:bg-white" />
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {isAdmin && <Link href="/admin" aria-label="Administration" title="Administration" className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-600 transition hover:bg-zinc-100"><LayoutDashboard className="h-[18px] w-[18px]" /></Link>}
          <Link href="/auth" aria-label="Compte" title={userEmail ?? 'Se connecter'} className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-600 transition hover:bg-zinc-100"><User className="h-[18px] w-[18px]" /></Link>
          <Link href="/favorites" aria-label={`Favoris, ${favorites.length} produit(s)`} className="relative flex h-10 w-10 items-center justify-center rounded-full text-zinc-600 transition hover:bg-zinc-100">
            <Heart className="h-[18px] w-[18px]" />
            {favorites.length > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-zinc-900 px-1 text-[9px] font-bold text-white">{favorites.length}</span>}
          </Link>
          <button type="button" onClick={() => toggleCart(true)} aria-label={`Ouvrir le panier, ${totalItems} article(s)`} className="relative flex h-10 items-center gap-2 rounded-full bg-zinc-900 px-4 text-xs font-semibold text-white transition hover:bg-zinc-700">
            <ShoppingCart className="h-4 w-4" /><span className="hidden sm:inline">Panier</span>
            {totalItems > 0 && <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-zinc-900">{totalItems}</span>}
          </button>
        </div>
      </div>
      <div className="border-t border-zinc-100 px-4 py-2.5 lg:hidden">
        <div className="relative mx-auto max-w-7xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input type="search" value={searchQuery} onChange={(event) => { setSearchQuery(event.target.value); document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' }); }} placeholder="Rechercher un produit..." aria-label="Rechercher un produit" className="w-full rounded-full border border-zinc-200 bg-zinc-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-zinc-400 focus:bg-white" />
        </div>
      </div>
    </header>
  );
}
