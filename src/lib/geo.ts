import crypto from 'crypto';

export interface GeoInfo {
  country: string;
  countryCode: string;
  city: string;
  region: string;
  ipMasked: string;
  visitorHash: string;
}

const regionNames =
  typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function'
    ? new Intl.DisplayNames(['en'], { type: 'region' })
    : null;

function expandCountryName(code: string): string {
  const clean = code.trim().toUpperCase();
  if (!clean || clean === 'XX' || clean === 'T1') return 'Unknown';
  try {
    return regionNames?.of(clean) || clean;
  } catch {
    return clean;
  }
}

function safeDecode(value: string | null): string {
  if (!value) return '';
  try {
    return decodeURIComponent(value).trim();
  } catch {
    return value.trim();
  }
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  const cfIp = headers.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;
  return '';
}

function isPrivateIp(ip: string): boolean {
  if (!ip) return true;
  if (
    ip === '127.0.0.1' ||
    ip === '::1' ||
    ip === 'localhost' ||
    ip.startsWith('::ffff:127.') ||
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ||
    ip.startsWith('fc') ||
    ip.startsWith('fd')
  ) {
    return true;
  }
  return false;
}

export function maskIp(ip: string): string {
  if (!ip) return 'Unknown';
  const normalized = ip.replace(/^::ffff:/, '');
  if (isPrivateIp(normalized)) return 'Localhost';
  if (normalized.includes('.')) {
    const parts = normalized.split('.');
    if (parts.length === 4) return `${parts[0]}.${parts[1]}.xxx.xxx`;
  }
  if (normalized.includes(':')) {
    const parts = normalized.split(':');
    return `${parts.slice(0, 3).join(':')}:xxxx`;
  }
  return 'Masked';
}

export function hashVisitor(ip: string, userAgent: string): string {
  const salt = process.env.IP_HASH_SALT || 'ev-analytics-default-salt';
  const raw = `${salt}:${ip || 'unknown'}:${userAgent.slice(0, 120)}`;
  return crypto.createHash('sha256').update(raw).digest('hex').slice(0, 24);
}

export async function resolveGeoInfo(headers: Headers, userAgent: string): Promise<GeoInfo> {
  const ip = extractClientIp(headers);
  const ipMasked = maskIp(ip);
  const visitorHash = hashVisitor(ip, userAgent);

  // 1. Prefer Vercel Edge geo headers (instant, zero external requests)
  const vercelCountryCode = safeDecode(headers.get('x-vercel-ip-country'));
  const vercelCity = safeDecode(headers.get('x-vercel-ip-city'));
  const vercelRegion = safeDecode(headers.get('x-vercel-ip-country-region'));

  if (vercelCountryCode) {
    return {
      countryCode: vercelCountryCode.toUpperCase(),
      country: expandCountryName(vercelCountryCode),
      city: vercelCity || 'Unknown',
      region: vercelRegion || '',
      ipMasked,
      visitorHash,
    };
  }

  // 2. Cloudflare headers fallback
  const cfCountryCode = safeDecode(headers.get('cf-ipcountry'));
  const cfCity = safeDecode(headers.get('cf-ipcity'));
  const cfRegion = safeDecode(headers.get('cf-region'));
  if (cfCountryCode) {
    return {
      countryCode: cfCountryCode.toUpperCase(),
      country: expandCountryName(cfCountryCode),
      city: cfCity || 'Unknown',
      region: cfRegion || '',
      ipMasked,
      visitorHash,
    };
  }

  // 3. Local dev / private IP — do not waste an external request
  const cleanIp = ip.replace(/^::ffff:/, '');
  if (isPrivateIp(cleanIp)) {
    return {
      countryCode: 'LC',
      country: 'Local Dev',
      city: 'Localhost',
      region: '',
      ipMasked,
      visitorHash,
    };
  }

  // 4. Optional HTTPS geo lookup for non-Vercel hosts (tight 1.8s timeout)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1800);
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(cleanIp)}`, {
      signal: controller.signal,
      cache: 'no-store',
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = (await res.json()) as {
        success?: boolean;
        country?: string;
        country_code?: string;
        city?: string;
        region?: string;
      };
      if (data.success !== false && (data.country || data.country_code)) {
        return {
          country: data.country || expandCountryName(data.country_code || ''),
          countryCode: (data.country_code || '').toUpperCase(),
          city: data.city || 'Unknown',
          region: data.region || '',
          ipMasked,
          visitorHash,
        };
      }
    }
  } catch {
    // Gracefully fall through on timeout or network error
  }

  return {
    countryCode: '',
    country: 'Unknown',
    city: 'Unknown',
    region: '',
    ipMasked,
    visitorHash,
  };
}
