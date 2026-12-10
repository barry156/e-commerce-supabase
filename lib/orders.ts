import { getSupabase } from './supabase/client';
import { calculateTotals } from './pricing';
import type { CartLine, Order, ShippingAddress } from './types';

const DEMO_ORDERS_KEY = 'eshop.orders.v1';

const ORDER_ERRORS: Record<string, string> = {
  not_authenticated: 'Bitte melden Sie sich an, um zu bestellen.',
  cart_empty: 'Ihr Warenkorb ist leer.',
  insufficient_stock: 'Ein Artikel ist nicht mehr in der gewünschten Menge verfügbar',
};

function readDemoOrders(): Order[] {
  try {
    return JSON.parse(window.localStorage.getItem(DEMO_ORDERS_KEY) ?? '[]');
  } catch {
    return [];
  }
}

/**
 * Places an order. With Supabase, the price, the total and the stock change are
 * computed in the database (place_order); the browser only sends the address.
 */
export async function placeOrder(shipping: ShippingAddress, lines: CartLine[]): Promise<string> {
  const supabase = getSupabase();

  if (!supabase) {
    const order: Order = {
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      status: 'pending',
      total: calculateTotals(lines).total,
      shipping_address: shipping,
      items: lines.map((l) => ({ name: l.product.name, quantity: l.quantity, price: l.product.price })),
    };
    window.localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify([order, ...readDemoOrders()]));
    return order.id;
  }

  const { data, error } = await supabase.rpc('place_order', { shipping });
  if (error) {
    const [code, detail] = error.message.split(': ');
    throw new Error(ORDER_ERRORS[code] ? [ORDER_ERRORS[code], detail].filter(Boolean).join(': ') : 'Die Bestellung ist fehlgeschlagen.');
  }
  return data as string;
}

export async function listOrders(userId?: string): Promise<Order[]> {
  const supabase = getSupabase();
  if (!supabase) return readDemoOrders();
  if (!userId) return [];

  const { data, error } = await supabase
    .from('orders')
    .select('id, created_at, status, total, shipping_address, order_items(quantity, price, product:products(name))')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;

  type Row = Omit<Order, 'items'> & {
    order_items: { quantity: number; price: number; product: { name: string } | null }[];
  };
  return (data as unknown as Row[]).map(({ order_items, ...order }) => ({
    ...order,
    items: order_items.map((i) => ({ name: i.product?.name ?? 'Gelöschtes Produkt', quantity: i.quantity, price: i.price })),
  }));
}
