import demoData from './demo-data.json';
import { getSupabase } from './supabase/client';
import type { Category, Product, ProductQuery } from './types';

/**
 * Read access to the catalogue. Works on the server and in the browser.
 * With Supabase configured, errors are surfaced instead of silently
 * replaced by demo data, so a broken backend is noticed.
 */

const demoProducts = demoData.products as Product[];
const demoCategories = demoData.categories as Category[];

const normalize = (s: string) => s.toLocaleLowerCase('de-DE').normalize('NFD').replace(/\p{Diacritic}/gu, '');

/** In-memory version of the product query, used for demo mode (and unit-tested). */
export function filterProducts(products: Product[], { q, categoryId, sort = 'name', limit }: ProductQuery = {}): Product[] {
  const needle = q?.trim() ? normalize(q.trim()) : null;
  const result = products
    .filter((p) => p.is_active !== false)
    .filter((p) => !categoryId || p.category_id === categoryId)
    .filter((p) => !needle || normalize(`${p.name} ${p.description ?? ''}`).includes(needle))
    .sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      return a.name.localeCompare(b.name, 'de');
    });
  return limit ? result.slice(0, limit) : result;
}

/** Escape characters that have a meaning in PostgREST filters / LIKE patterns. */
const escapeLike = (s: string) => s.replace(/[\\%_,()]/g, (char) => `\\${char}`);

export async function getProducts(query: ProductQuery = {}): Promise<Product[]> {
  const supabase = getSupabase();
  if (!supabase) return filterProducts(demoProducts, query);

  const { q, categoryId, sort = 'name', limit } = query;
  let request = supabase.from('products').select('*').eq('is_active', true);
  if (categoryId) request = request.eq('category_id', categoryId);
  if (q?.trim()) {
    const term = `%${escapeLike(q.trim())}%`;
    request = request.or(`name.ilike.${term},description.ilike.${term}`);
  }
  request =
    sort === 'name'
      ? request.order('name')
      : request.order('price', { ascending: sort === 'price-asc' });
  if (limit) request = request.limit(limit);

  const { data, error } = await request;
  if (error) throw new Error(`Produkte konnten nicht geladen werden: ${error.message}`);
  return data as Product[];
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = getSupabase();
  if (!supabase) return demoProducts.find((p) => p.slug === slug) ?? null;

  const { data, error } = await supabase.from('products').select('*').eq('slug', slug).eq('is_active', true).maybeSingle();
  if (error) throw new Error(`Produkt konnte nicht geladen werden: ${error.message}`);
  return data as Product | null;
}

export async function getCategories(): Promise<Category[]> {
  const supabase = getSupabase();
  if (!supabase) return demoCategories;

  const { data, error } = await supabase.from('categories').select('*').order('name');
  if (error) throw new Error(`Kategorien konnten nicht geladen werden: ${error.message}`);
  return data as Category[];
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}
