import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, getMongoUriStatus } from '@/lib/mongodb';
import { Visit } from '@/models/Visit';
import { parseUserAgent } from '@/lib/ua-parser';
import { resolveGeoInfo } from '@/lib/geo';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const VISITED_COOKIE_NAME = 'ev_portfolio_visited';
const VISITED_COOKIE_MAX_AGE = 60 * 60 * 24; // 24 hours in seconds

function isHttpsRequest(req: NextRequest): boolean {
  const proto = req.headers.get('x-forwarded-proto') || '';
  return proto === 'https' || req.nextUrl.protocol === 'https:';
}

function sanitizePath(raw: unknown): string {
  if (typeof raw !== 'string') return '/';
  const clean = raw.trim().slice(0, 180);
  if (!clean.startsWith('/')) return '/';
  return clean.split('?')[0] || '/';
}

function sanitizeReferrer(raw: unknown): string {
  if (typeof raw !== 'string' || !raw.trim()) return 'Direct';
  const trimmed = raw.trim();
  try {
    const parsed = new URL(trimmed);
    return parsed.hostname.replace(/^www\./, '').slice(0, 160) || 'Direct';
  } catch {
    return trimmed.slice(0, 160);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      path?: string;
      referrer?: string;
      screen?: string;
    };

    const path = sanitizePath(body.path);
    if (path.startsWith('/admin') || path.startsWith('/api')) {
      return NextResponse.json({ tracked: false, reason: 'excluded-path' }, { status: 200 });
    }

    // 24-hour visitor cookie check — skip duplicate logging from the same browser
    const alreadyVisited = req.cookies.get(VISITED_COOKIE_NAME)?.value;
    if (alreadyVisited) {
      return NextResponse.json(
        { tracked: false, reason: 'already-visited-24h' },
        { status: 200 }
      );
    }

    const userAgent = (req.headers.get('user-agent') || '').slice(0, 350);
    const parsedUa = parseUserAgent(userAgent);
    if (parsedUa.isBot) {
      return NextResponse.json({ tracked: false, reason: 'bot' }, { status: 200 });
    }

    const mongoStatus = getMongoUriStatus();
    if (!mongoStatus.configured) {
      return NextResponse.json(
        { tracked: false, reason: 'db-not-configured' },
        { status: 202 }
      );
    }

    const referrer = sanitizeReferrer(body.referrer || req.headers.get('referer'));
    const screen =
      typeof body.screen === 'string' ? body.screen.trim().slice(0, 32) : '';

    const geo = await resolveGeoInfo(req.headers, userAgent);

    await connectToDatabase();
    await Visit.create({
      visitorHash: geo.visitorHash,
      ipMasked: geo.ipMasked,
      country: geo.country,
      countryCode: geo.countryCode,
      city: geo.city,
      region: geo.region,
      deviceType: parsedUa.deviceType,
      browser: parsedUa.browser,
      os: parsedUa.os,
      path,
      referrer,
      screen,
      userAgent,
    });

    const res = NextResponse.json({ tracked: true, cookieSet: true }, { status: 201 });
    res.cookies.set({
      name: VISITED_COOKIE_NAME,
      value: new Date().toISOString(),
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttpsRequest(req),
      path: '/',
      maxAge: VISITED_COOKIE_MAX_AGE,
    });
    return res;
  } catch (err) {
    console.error('[analytics/track] error:', err);
    return NextResponse.json({ tracked: false, reason: 'server-error' }, { status: 200 });
  }
}
