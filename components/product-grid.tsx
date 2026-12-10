import ProductCard from './product-card';
import type { Product } from '@/lib/types';

export default function ProductGrid({ products, emptyText = 'Keine Produkte gefunden.' }: { products: Product[]; emptyText?: string }) {
  if (!products.length) {
    return <p className="rounded-xl border border-dashed py-16 text-center text-muted-foreground">{emptyText}</p>;
  }
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((p, i) => (
        <li key={p.id} className="flex">
          <div className="w-full"><ProductCard product={p} priority={i < 4} /></div>
        </li>
      ))}
    </ul>
  );
}
