'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './auth-context';
import { addLine, mergeCarts, removeLine, setLineQuantity } from '@/lib/cart';
import { localCart, remoteCart } from '@/lib/cart-storage';
import { calculateTotals } from '@/lib/pricing';
import { getSupabase } from '@/lib/supabase/client';
import type { CartLine } from '@/lib/types';

interface CartContextValue {
  lines: CartLine[];
  ready: boolean;
  subtotal: number;
  shipping: number;
  total: number;
  itemCount: number;
  add: (product: CartLine['product'], quantity?: number) => Promise<void>;
  setQuantity: (productId: string, quantity: number) => Promise<void>;
  remove: (productId: string) => Promise<void>;
  clear: () => Promise<void>;
  /** Reload from storage, e.g. after the server emptied the cart. */
  refresh: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

/**
 * One cart state for the whole app (the navigation badge and the cart page
 * used to have separate copies). Guests and demo visitors keep the cart in
 * localStorage; after sign-in it is merged into the account cart.
 */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const linesRef = useRef(lines);
  linesRef.current = lines;

  const persist = useCallback(
    async (next: CartLine[]) => {
      const previous = linesRef.current;
      setLines(next); // optimistic
      const supabase = getSupabase();
      try {
        if (user && supabase) await remoteCart.save(supabase, user.id, next);
        else localCart.save(next);
      } catch (error) {
        setLines(previous);
        throw error;
      }
    },
    [user],
  );

  const refresh = useCallback(async () => {
    const supabase = getSupabase();
    if (!user || !supabase) {
      setLines(localCart.load());
      return;
    }
    const account = await remoteCart.load(supabase, user.id);
    const guest = localCart.load();
    if (guest.length) {
      const merged = mergeCarts(account, guest);
      await remoteCart.save(supabase, user.id, merged);
      localCart.clear();
      setLines(merged);
    } else {
      setLines(account);
    }
  }, [user]);

  useEffect(() => {
    if (authLoading) return;
    refresh()
      .catch((error) => console.error('Warenkorb konnte nicht geladen werden', error))
      .finally(() => setReady(true));
  }, [authLoading, refresh]);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      ready,
      ...calculateTotals(lines),
      add: (product, quantity = 1) => persist(addLine(linesRef.current, product, quantity)),
      setQuantity: (productId, quantity) => persist(setLineQuantity(linesRef.current, productId, quantity)),
      remove: (productId) => persist(removeLine(linesRef.current, productId)),
      clear: () => persist([]),
      refresh,
    }),
    [lines, ready, persist, refresh],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}
