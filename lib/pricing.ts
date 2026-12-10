import type { CartLine } from './types';

export const FREE_SHIPPING_THRESHOLD = 50;
export const SHIPPING_COST = 4.99;

const round = (n: number) => Math.round(n * 100) / 100;

export function calculateTotals(lines: Pick<CartLine, 'quantity' | 'product'>[]) {
  const subtotal = round(lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0));
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  return { subtotal, shipping, total: round(subtotal + shipping), itemCount: lines.reduce((n, l) => n + l.quantity, 0) };
}

const formatter = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
export const formatPrice = (value: number) => formatter.format(value);
