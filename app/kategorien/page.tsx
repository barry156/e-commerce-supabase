import type { Metadata } from 'next';
import CategoryTiles from '@/components/category-tiles';
import { getCategories } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Kategorien' };

// Refresh the catalogue at most once a minute when Supabase is used
export const revalidate = 60;

export default async function CategoriesPage() {
  const categories = await getCategories();
  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="mb-8 text-3xl font-bold tracking-tight md:text-4xl">Kategorien</h1>
      <CategoryTiles categories={categories} />
    </div>
  );
}
