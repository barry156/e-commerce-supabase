import { describe, expect, it } from 'vitest';
import { addLine, clampQuantity, mergeCarts, removeLine, setLineQuantity } from '@/lib/cart';
import type { CartLine } from '@/lib/types';

const product = (id: string, stock = 10, price = 10): CartLine['product'] => ({ id, name: id, slug: id, price, image_url: null, stock });

describe('cart', () => {
  it('adds a new line', () => {
    expect(addLine([], product('a'), 2)).toEqual([{ productId: 'a', quantity: 2, product: product('a') }]);
  });

  it('increases the quantity of an existing line', () => {
    const lines = addLine(addLine([], product('a')), product('a'), 3);
    expect(lines).toHaveLength(1);
    expect(lines[0].quantity).toBe(4);
  });

  it('never exceeds the stock', () => {
    expect(addLine([], product('a', 3), 10)[0].quantity).toBe(3);
    expect(setLineQuantity(addLine([], product('a', 3)), 'a', 99)[0].quantity).toBe(3);
  });

  it('does not add sold-out products', () => {
    expect(addLine([], product('a', 0))).toEqual([]);
  });

  it('removes a line when the quantity drops to zero', () => {
    expect(setLineQuantity(addLine([], product('a')), 'a', 0)).toEqual([]);
  });

  it('removes a line explicitly', () => {
    const lines = addLine(addLine([], product('a')), product('b'));
    expect(removeLine(lines, 'a').map((l) => l.productId)).toEqual(['b']);
  });

  it('merges the guest cart into the account cart', () => {
    const account = addLine([], product('a', 5), 4);
    const guest = addLine(addLine([], product('a', 5), 3), product('b'), 1);
    const merged = mergeCarts(account, guest);
    expect(merged.find((l) => l.productId === 'a')?.quantity).toBe(5); // capped at stock
    expect(merged.find((l) => l.productId === 'b')?.quantity).toBe(1);
  });

  it('sanitizes invalid quantities', () => {
    expect(clampQuantity(Number.NaN, 5)).toBe(0);
    expect(clampQuantity(-3, 5)).toBe(0);
    expect(clampQuantity(2.7, 5)).toBe(2);
  });
});
