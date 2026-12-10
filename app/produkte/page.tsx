import type { Metadata } from 'next';
import { Suspense } from 'react';
import CatalogFilters from '@/components/catalog-filters';
import ProductGrid from '@/components/product-grid';
import { getCategories, getProducts } from '@/lib/catalog';
import type { ProductSort } from '@/lib/types';

export const metadata: Metadata = { title: 'Alle Produkte' };

const SORTS: ProductSort[] = ['name', 'price-asc', 'price-desc'];

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { q, kategorie, sort } = await searchParams;
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === kategorie);
  const products = await getProducts({
    q,
    categoryId: category?.id,
    sort: SORTS.includes(sort as ProductSort) ? (sort as ProductSort) : 'name',
  });

  return (
    <div className="container mx-auto px-4 py-12">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{category ? category.name : 'Alle Produkte'}</h1>
        <p className="mt-2 text-muted-foreground" aria-live="polite">
          {products.length} {products.length === 1 ? 'Artikel' : 'Artikel'}
          {q ? ` für „${q}“` : ''}
        </p>
      </header>
      <Suspense>
        <CatalogFilters categories={categories} />
      </Suspense>
      <ProductGrid products={products} emptyText="Keine Produkte gefunden. Versuchen Sie einen anderen Suchbegriff." />
    </div>
  );
}
