import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, verifyToken } from '@/lib/auth';
import {
  getHomeCollectionIds,
  setHomeCollectionIds,
} from '@/lib/home-collection';

export async function GET() {
  try {
    const productIds = await getHomeCollectionIds();
    return NextResponse.json({ productIds });
  } catch (error) {
    console.error('GET /api/home-collection error:', error);
    return NextResponse.json(
      { error: 'Failed to load home collection' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const cookie = request.cookies.get(AUTH_COOKIE_NAME);

  if (!cookie || !cookie.value || !verifyToken(cookie.value)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!Array.isArray(body?.productIds)) {
      return NextResponse.json(
        { error: 'productIds must be an array' },
        { status: 400 }
      );
    }

    const productIds = await setHomeCollectionIds(body.productIds);
    return NextResponse.json({ productIds });
  } catch (error) {
    console.error('PUT /api/home-collection error:', error);
    const message =
      error instanceof Error ? error.message : 'Failed to save home collection';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
