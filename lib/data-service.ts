import { supabase } from './supabase';
import mockData from './mock-data.json';

const SUPABASE_AVAILABLE = !!(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function getProducts() {
  if (!SUPABASE_AVAILABLE) {
    return { data: mockData.products, error: null };
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      return { data: mockData.products, error: null };
    }

    return { data, error };
  } catch (err) {
    return { data: mockData.products, error: null };
  }
}

export async function getProductBySlug(slug: string) {
  if (!SUPABASE_AVAILABLE) {
    const product = mockData.products.find(p => p.slug === slug);
    return { data: product || null, error: null };
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .maybeSingle();

    if (error || !data) {
      const product = mockData.products.find(p => p.slug === slug);
      return { data: product || null, error: null };
    }

    return { data, error };
  } catch (err) {
    const product = mockData.products.find(p => p.slug === slug);
    return { data: product || null, error: null };
  }
}

export async function getCategories() {
  if (!SUPABASE_AVAILABLE) {
    return { data: mockData.categories, error: null };
  }

  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name', { ascending: true });

    if (error || !data || data.length === 0) {
      return { data: mockData.categories, error: null };
    }

    return { data, error };
  } catch (err) {
    return { data: mockData.categories, error: null };
  }
}

export async function getCategoryBySlug(slug: string) {
  if (!SUPABASE_AVAILABLE) {
    const category = mockData.categories.find(c => c.slug === slug);
    return { data: category || null, error: null };
  }

  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (error || !data) {
      const category = mockData.categories.find(c => c.slug === slug);
      return { data: category || null, error: null };
    }

    return { data, error };
  } catch (err) {
    const category = mockData.categories.find(c => c.slug === slug);
    return { data: category || null, error: null };
  }
}

export async function getProductsByCategoryId(categoryId: string) {
  if (!SUPABASE_AVAILABLE) {
    const products = mockData.products.filter(p => p.category_id === categoryId);
    return { data: products, error: null };
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('category_id', categoryId)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      const products = mockData.products.filter(p => p.category_id === categoryId);
      return { data: products, error: null };
    }

    return { data, error };
  } catch (err) {
    const products = mockData.products.filter(p => p.category_id === categoryId);
    return { data: products, error: null };
  }
}
