import { redirect } from 'next/navigation';

/** Category pages are the product list with a category filter. */
export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  redirect(`/produkte?kategorie=${encodeURIComponent((await params).slug)}`);
}
