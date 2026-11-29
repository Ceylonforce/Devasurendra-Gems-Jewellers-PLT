import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  getSupabaseAdmin,
  getSupabasePublic,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from '@/lib/supabase';

export type Product = {
  id: string;
  name: string;
  category: string;
  gem: string;
  metal: string;
  price: number;
  oldPrice: number | null;
  image: string;
  second: string | null;
  description: string;
  createdAt: string;
};

type ProductRow = {
  id: string;
  name: string;
  category: string;
  gem: string;
  metal: string | null;
  price: number | string;
  old_price: number | string | null;
  image: string;
  second: string | null;
  description: string | null;
  created_at: string;
};

const DATA_FILE = path.join(process.cwd(), 'data', 'products.json');
const PAGE_SIZE = 1000;

function rowToProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    gem: row.gem,
    metal: row.metal ?? '',
    price: Number(row.price ?? 0),
    oldPrice: row.old_price !== null && row.old_price !== undefined ? Number(row.old_price) : null,
    image: row.image,
    second: row.second ?? null,
    description: row.description ?? '',
    createdAt: row.created_at,
  };
}

function readLocalProducts(): Product[] {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  const data = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(data);
}

function saveLocalProducts(products: Product[]) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(products, null, 2), 'utf-8');
}

export async function getProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured()) {
    return readLocalProducts();
  }

  const supabase = getSupabasePublic();
  const allRows: ProductRow[] = [];
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (error) {
      throw new Error(`Failed to fetch products: ${error.message}`);
    }

    if (!data || data.length === 0) {
      break;
    }

    allRows.push(...(data as ProductRow[]));

    if (data.length < PAGE_SIZE) {
      break;
    }
    from += PAGE_SIZE;
  }

  return allRows.map(rowToProduct);
}

export async function getProductById(id: string): Promise<Product | null> {
  if (!isSupabaseConfigured()) {
    const products = readLocalProducts();
    return products.find((p) => p.id === id) || null;
  }

  const supabase = getSupabasePublic();
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch product: ${error.message}`);
  }

  return data ? rowToProduct(data as ProductRow) : null;
}

export async function addProduct(
  data: Omit<Product, 'id' | 'createdAt'>
): Promise<Product> {
  const newProduct: Product = {
    ...data,
    second: data.second || data.image || null,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  if (!isSupabaseAdminConfigured()) {
    const products = readLocalProducts();
    products.push(newProduct);
    saveLocalProducts(products);
    return newProduct;
  }

  const supabase = getSupabaseAdmin();
  const { data: inserted, error } = await supabase
    .from('products')
    .insert({
      id: newProduct.id,
      name: newProduct.name,
      category: newProduct.category,
      gem: newProduct.gem,
      metal: newProduct.metal,
      price: newProduct.price,
      old_price: newProduct.oldPrice,
      image: newProduct.image,
      second: newProduct.second,
      description: newProduct.description,
      created_at: newProduct.createdAt,
    })
    .select('*')
    .single();

  if (error) {
    throw new Error(`Failed to add product: ${error.message}`);
  }

  return rowToProduct(inserted as ProductRow);
}

export async function updateProduct(
  id: string,
  data: Partial<Product>
): Promise<Product | null> {
  if (!isSupabaseAdminConfigured()) {
    const products = readLocalProducts();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return null;

    products[index] = { ...products[index], ...data };
    saveLocalProducts(products);
    return products[index];
  }

  const patch: Record<string, unknown> = {};
  if (data.name !== undefined) patch.name = data.name;
  if (data.category !== undefined) patch.category = data.category;
  if (data.gem !== undefined) patch.gem = data.gem;
  if (data.metal !== undefined) patch.metal = data.metal;
  if (data.price !== undefined) patch.price = data.price;
  if (data.oldPrice !== undefined) patch.old_price = data.oldPrice;
  if (data.image !== undefined) patch.image = data.image;
  if (data.second !== undefined) patch.second = data.second;
  if (data.description !== undefined) patch.description = data.description;

  const supabase = getSupabaseAdmin();
  const { data: updated, error } = await supabase
    .from('products')
    .update(patch)
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to update product: ${error.message}`);
  }

  return updated ? rowToProduct(updated as ProductRow) : null;
}

export async function deleteProduct(id: string): Promise<boolean> {
  if (!isSupabaseAdminConfigured()) {
    const products = readLocalProducts();
    const initialLength = products.length;
    const filtered = products.filter((p) => p.id !== id);

    if (filtered.length === initialLength) {
      return false;
    }

    saveLocalProducts(filtered);
    return true;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('products')
    .delete()
    .eq('id', id)
    .select('id');

  if (error) {
    throw new Error(`Failed to delete product: ${error.message}`);
  }

  return Array.isArray(data) && data.length > 0;
}
