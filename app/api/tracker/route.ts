// app/api/tracker/route.ts
import { NextResponse } from 'next/server';
import { getCounts, updateCount } from '@/lib/storage';

export const dynamic = 'force-dynamic'; // Prevent caching so data is always fresh

// GET: Fetch current counts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const secretParam = searchParams.get('secret');

  // If the user is trying to log in (passing a secret), verify it
  if (secretParam && secretParam !== process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const counts = await getCounts();
  return new NextResponse(JSON.stringify(counts), {
    status: 200,
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      'Content-Type': 'application/json',
    },
  });
}

// POST: Update a count
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { category, change, secret } = body;

    // 1. Verify Secret Key
    if (secret !== process.env.ADMIN_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Update Data
    const updated = await updateCount(category, change);
    
    if (!updated) {
      return NextResponse.json({ error: 'Invalid category' }, { status: 400 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}