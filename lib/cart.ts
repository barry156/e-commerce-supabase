import type { CartLine } from './types';

/** Pure cart operations, shared by the localStorage and the Supabase cart. */

export function clampQuantity(quantity: number, stock: number): number {
  if (!Number.isFinite(quantity)) return 0;
  return Math.max(0, Math.min(Math.floor(quantity), stock));
}

export function addLine(lines: CartLine[], product: CartLine['product'], quantity = 1): CartLine[] {
  const existing = lines.find((l) => l.productId === product.id);
  if (!existing) {
    const q = clampQuantity(quantity, product.stock);
    return q > 0 ? [...lines, { productId: product.id, quantity: q, product }] : lines;
  }
  return setLineQuantity(lines, product.id, existing.quantity + quantity);
}

export function setLineQuantity(lines: CartLine[], productId: string, quantity: number): CartLine[] {
  return lines.flatMap((l) => {
    if (l.productId !== productId) return [l];
    const q = clampQuantity(quantity, l.product.stock);
    return q > 0 ? [{ ...l, quantity: q }] : [];
  });
}

export function removeLine(lines: CartLine[], productId: string): CartLine[] {
  return lines.filter((l) => l.productId !== productId);
}

/** Merge a guest cart into the account cart after sign-in. */
export function mergeCarts(account: CartLine[], guest: CartLine[]): CartLine[] {
  return guest.reduce((acc, line) => addLine(acc, line.product, line.quantity), account);
}
