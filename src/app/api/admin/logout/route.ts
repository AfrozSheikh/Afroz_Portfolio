import { NextRequest, NextResponse } from 'next/server';
import { getSessionCookieOptions } from '@/lib/admin-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set({
    ...getSessionCookieOptions(req),
    value: '',
    maxAge: 0,
  });
  return res;
}
