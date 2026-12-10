import { describe, expect, it } from 'vitest';
import { filterProducts } from '@/lib/catalog';
import type { Product } from '@/lib/types';

const p = (name: string, price: number, category_id = 'c1', extra: Partial<Product> = {}): Product => ({
  id: name, name, slug: name, description: null, price, stock: 1, image_url: null, category_id, ...extra,
});

const products = [p('Kaffeemaschine', 450, 'haushalt'), p('Kopfhörer', 150, 'elektronik'), p('Yoga Matte', 50, 'sport'), p('Alt', 10, 'sport', { is_active: false })];

describe('filterProducts', () => {
  it('hides inactive products', () => {
    expect(filterProducts(products).map((x) => x.name)).not.toContain('Alt');
  });

  it('searches case- and accent-insensitively', () => {
    expect(filterProducts(products, { q: 'KOPFHORER' }).map((x) => x.name)).toEqual(['Kopfhörer']);
  });

  it('filters by category', () => {
    expect(filterProducts(products, { categoryId: 'sport' }).map((x) => x.name)).toEqual(['Yoga Matte']);
  });

  it('sorts by price', () => {
    expect(filterProducts(products, { sort: 'price-asc' }).map((x) => x.price)).toEqual([50, 150, 450]);
    expect(filterProducts(products, { sort: 'price-desc', limit: 1 }).map((x) => x.price)).toEqual([450]);
  });
});
