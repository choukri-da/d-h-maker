'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import type { CSSProperties } from 'react';
import { ArrowRight } from 'lucide-react';

export interface StoreBanner {
  id: string;
  title: string;
  description?: string | null;
  image_url: string;
  button_label: string;
  target_type: 'catalogue' | 'category' | 'product' | 'url';
  target_id?: string | null;
  target_url?: string | null;
  layout_x?: number | null;
  layout_y?: number | null;
  layout_w?: number | null;
  layout_h?: number | null;
}

function bannerHref(banner: StoreBanner) {
  if (banner.target_type === 'category' && banner.target_id) return `/categories/${banner.target_id}`;
  if (banner.target_type === 'product' && banner.target_id) return `/#product-${banner.target_id}`;
  if (banner.target_type === 'url' && banner.target_url && /^(https?:\/\/|\/)/i.test(banner.target_url)) return banner.target_url;
  return '/#catalogue';
}

// SVG backdrop-filter (real refraction) only works in Chromium; others keep the blur-only glass.
function subscribeNoop() {
  return () => {};
}
function isChromium() {
  const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands;
  return !!brands?.some(item => item.brand === 'Chromium');
}

function LiquidGlassFilter() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" className="pointer-events-none absolute">
      <filter id="dh-liquid-glass" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves="2" seed="7" result="noise" />
        <feGaussianBlur in="noise" stdDeviation="3" result="softNoise" />
        <feDisplacementMap in="SourceGraphic" in2="softNoise" scale="34" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}

export function BannerCarousel({ banners }: { banners: StoreBanner[] }) {
  const refract = useSyncExternalStore(subscribeNoop, isChromium, () => false);

  if (!banners.length) {
    return (
      <section className="overflow-hidden rounded-[30px] bg-white ring-1 ring-zinc-200/70">
        <div className="grid min-h-[390px] items-center md:grid-cols-[1.05fr_.95fr]">
          <div className="px-7 py-12 sm:px-12 md:py-16">
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-zinc-500">D.H-maker</p>
            <h1 className="mt-4 max-w-xl text-4xl font-semibold leading-[1.08] tracking-[-.035em] text-zinc-950 sm:text-5xl">Les bons accessoires pour simplifier votre quotidien.</h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-zinc-600">Maison, automobile, équipements professionnels et bien plus : explorez les catégories et trouvez ce qu’il vous faut.</p>
            <Link href="/#categories" className="mt-8 inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-700">Explorer les catégories <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="hidden h-full min-h-[390px] md:block"><img src="/category-placeholder.svg" alt="" className="h-full w-full object-cover" /></div>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Sélections D.H-maker" className="banner-layout-grid">
      <LiquidGlassFilter />
      {banners.map((banner, index) => {
        const width = Math.min(6, Math.max(1, banner.layout_w ?? (index === 0 ? 6 : 3)));
        const height = Math.min(6, Math.max(1, banner.layout_h ?? (index === 0 ? 3 : 2)));
        const x = Math.min(7 - width, Math.max(1, banner.layout_x ?? 1));
        const y = Math.min(7 - height, Math.max(1, banner.layout_y ?? (index === 0 ? 1 : 4)));
        const mobileWidth = width >= 3 ? 2 : 1;

        return (
          <Link
            key={banner.id}
            href={bannerHref(banner)}
            className="banner-layout-card group relative isolate min-h-0 overflow-hidden rounded-[26px] bg-zinc-100 ring-1 ring-black/[.04] transition duration-500 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2"
            style={{ "--banner-x": x, "--banner-y": y, "--banner-w": width, "--banner-h": height, "--banner-mobile-w": mobileWidth } as CSSProperties}
          >
            <img
              src={banner.image_url}
              alt=""
              className="absolute inset-0 -z-10 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
            />

            <div className="absolute inset-x-0 bottom-0 flex justify-center p-4 sm:p-6 lg:p-8">
              <div className="liquid-glass w-[min(88%,560px)] max-w-full px-7 py-6 sm:px-9 sm:py-1 lg:px-10 lg:py-2" data-refract={refract || undefined}>
                <h2 className="liquid-glass-text text-lg font-semibold leading-tight tracking-[-0.02em] sm:text-xl lg:text-2xl">{banner.title}</h2>
                {banner.description && (
                  <p className="liquid-glass-text mt-2 line-clamp-3 max-w-[52ch] text-sm leading-relaxed sm:text-base">
                    {banner.description}
                  </p>
                )}
                <span className="liquid-glass liquid-glass-pill liquid-glass-text mt-5 inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold">
                  {banner.button_label || 'Découvrir'}
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </div>
            </div>
          </Link>
        );
      })}
    </section>
  );
}
