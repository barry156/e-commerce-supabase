import { describe, expect, it } from 'vitest';
import { fallbackReply, parseBudget, recommend } from '@/lib/chat/recommend';
import type { Product } from '@/lib/types';

const p = (name: string, price: number, description = ''): Product => ({
  id: name, name, slug: name, description, price, stock: 1, image_url: null, category_id: null,
});
const products = [p('Wireless Kopfhörer Pro', 149.99, 'Bluetooth mit Geräuschunterdrückung'), p('Yoga Matte', 49.99, 'Rutschfest für Sport'), p('Laufschuhe', 129.99, 'Für Sport und Joggen')];

describe('shopping assistant fallback', () => {
  it('parses a budget', () => {
    expect(parseBudget('Geschenk unter 100 €')).toBe(100);
    expect(parseBudget('bis 59,90 Euro')).toBe(59.9);
    expect(parseBudget('Kopfhörer')).toBeUndefined();
  });

  it('finds products by keyword', () => {
    expect(recommend('Ich suche Kopfhörer', products).map((x) => x.name)).toEqual(['Wireless Kopfhörer Pro']);
  });

  it('respects the budget', () => {
    expect(recommend('Etwas für Sport unter 100', products).map((x) => x.name)).toEqual(['Yoga Matte']);
  });

  it('says so when nothing matches', () => {
    expect(fallbackReply('Rasenmäher', products).products).toEqual([]);
  });
});
