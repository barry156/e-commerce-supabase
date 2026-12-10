import { describe, expect, it } from 'vitest';
import { calculateTotals, SHIPPING_COST } from '@/lib/pricing';

const line = (price: number, quantity: number) => ({ quantity, product: { id: 'x', name: 'x', slug: 'x', image_url: null, stock: 99, price } });

describe('calculateTotals', () => {
  it('charges shipping below the free-shipping threshold', () => {
    expect(calculateTotals([line(19.99, 2)])).toEqual({ subtotal: 39.98, shipping: SHIPPING_COST, total: 44.97, itemCount: 2 });
  });

  it('ships for free from 50 €', () => {
    expect(calculateTotals([line(25, 2)]).shipping).toBe(0);
  });

  it('avoids floating point drift', () => {
    expect(calculateTotals([line(0.1, 3)]).subtotal).toBe(0.3);
  });

  it('has no shipping cost for an empty cart', () => {
    expect(calculateTotals([]).total).toBe(0);
  });
});
