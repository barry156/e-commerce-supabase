import type { SupabaseClient } from '@supabase/supabase-js';
import type { CartLine } from './types';

const GUEST_KEY = 'eshop.cart.v1';

/** Guest / demo cart in localStorage. */
export const localCart = {
  load(): CartLine[] {
    if (typeof window === 'undefined') return [];
    try {
      const parsed = JSON.parse(window.localStorage.getItem(GUEST_KEY) ?? '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },
  save(lines: CartLine[]) {
    window.localStorage.setItem(GUEST_KEY, JSON.stringify(lines));
  },
  clear() {
    window.localStorage.removeItem(GUEST_KEY);
  },
};

interface CartRow {
  product_id: string;
  quantity: number;
  product: CartLine['product'] | null;
}

/** Account cart in the cart_items table (protected by RLS). */
export const remoteCart = {
  async load(supabase: SupabaseClient, userId: string): Promise<CartLine[]> {
    const { data, error } = await supabase
      .from('cart_items')
      .select('product_id, quantity, product:products(id, name, slug, price, image_url, stock)')
      .eq('user_id', userId)
      .order('created_at');
    if (error) throw error;
    return (data as unknown as CartRow[])
      .filter((row) => row.product)
      .map((row) => ({ productId: row.product_id, quantity: row.quantity, product: row.product! }));
  },

  /** Write the full cart state; the unique (user_id, product_id) key makes this an upsert. */
  async save(supabase: SupabaseClient, userId: string, lines: CartLine[]) {
    const ids = lines.map((l) => l.productId);
    let del = supabase.from('cart_items').delete().eq('user_id', userId);
    if (ids.length) del = del.not('product_id', 'in', `(${ids.join(',')})`);
    const { error: deleteError } = await del;
    if (deleteError) throw deleteError;

    if (!lines.length) return;
    const { error } = await supabase.from('cart_items').upsert(
      lines.map((l) => ({ user_id: userId, product_id: l.productId, quantity: l.quantity, updated_at: new Date().toISOString() })),
      { onConflict: 'user_id,product_id' },
    );
    if (error) throw error;
  },
};
