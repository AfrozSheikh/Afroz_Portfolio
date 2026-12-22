import { NextResponse } from 'next/server';
import { getAdminSession, isAdminAuthConfigured } from '@/lib/admin-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isAdminAuthConfigured()) {
    return NextResponse.json(
      { authenticated: false, configured: false },
      { status: 200 }
    );
  }

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { authenticated: false, configured: true },
      { status: 401 }
    );
  }

  return NextResponse.json(
    { authenticated: true, configured: true, email: session.email },
    { status: 200 }
  );
}
