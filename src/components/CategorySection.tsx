import type { Product } from '@/types/database';
import { ProductCard } from './ProductCard';

interface CategorySectionProps {
  title: string;
  products: Product[];
}

export function CategorySection({ title, products }: CategorySectionProps) {
  if (products.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-200 pb-2">
        <h2 className="text-2xl font-bold tracking-tight text-zinc-900">{title}</h2>
        <span className="text-sm text-zinc-500">{products.length} items</span>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
