import { NextRequest, NextResponse } from 'next/server';
import { getProducts, addProduct } from '@/lib/products';
import { verifyToken, AUTH_COOKIE_NAME } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const products = getProducts();
  return NextResponse.json(products);
}

export async function POST(request: NextRequest) {
  const cookie = request.cookies.get(AUTH_COOKIE_NAME);
  
  if (!cookie || !cookie.value || !verifyToken(cookie.value)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const data = await request.json();
    const newProduct = addProduct(data);
    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
  }
}
