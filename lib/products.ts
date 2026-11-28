import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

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

const DATA_FILE = path.join(process.cwd(), 'data', 'products.json');

export function getProducts(): Product[] {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  const data = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(data);
}

function saveProducts(products: Product[]) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(products, null, 2), 'utf-8');
}

export function getProductById(id: string): Product | null {
  const products = getProducts();
  return products.find(p => p.id === id) || null;
}

export function addProduct(data: Omit<Product, 'id' | 'createdAt'>): Product {
  const products = getProducts();
  const newProduct: Product = {
    ...data,
    second: data.second || data.image || null,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  products.push(newProduct);
  saveProducts(products);
  return newProduct;
}

export function updateProduct(id: string, data: Partial<Product>): Product | null {
  const products = getProducts();
  const index = products.findIndex(p => p.id === id);
  if (index === -1) return null;
  
  products[index] = { ...products[index], ...data };
  saveProducts(products);
  return products[index];
}

export function deleteProduct(id: string): boolean {
  const products = getProducts();
  const initialLength = products.length;
  const filtered = products.filter(p => p.id !== id);
  
  if (filtered.length === initialLength) {
    return false;
  }
  
  saveProducts(filtered);
  return true;
}
