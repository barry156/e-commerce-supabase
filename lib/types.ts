export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  stock: number;
  image_url: string | null;
  category_id: string | null;
  is_active?: boolean;
}

/** A cart line as the UI sees it, independent of where the cart is stored. */
export interface CartLine {
  productId: string;
  quantity: number;
  product: Pick<Product, 'id' | 'name' | 'slug' | 'price' | 'image_url' | 'stock'>;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  street: string;
  postalCode: string;
  city: string;
  country: string;
}

export interface Order {
  id: string;
  created_at: string;
  status: OrderStatus;
  total: number;
  shipping_address: ShippingAddress;
  items: { name: string; quantity: number; price: number }[];
}

export type ProductSort = 'name' | 'price-asc' | 'price-desc';

export interface ProductQuery {
  q?: string;
  categoryId?: string;
  sort?: ProductSort;
  limit?: number;
}
