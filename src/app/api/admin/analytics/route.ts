import mongoose from 'mongoose';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin-auth';
import { connectToDatabase, getMongoUriStatus } from '@/lib/mongodb';
import { Visit } from '@/models/Visit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function getRangeStart(range: string): Date | null {
  const now = Date.now();
  switch (range) {
    case '24h':
      return new Date(now - 24 * 60 * 60 * 1000);
    case '7d':
      return new Date(now - 7 * 24 * 60 * 60 * 1000);
    case '30d':
      return new Date(now - 30 * 24 * 60 * 60 * 1000);
    case 'all':
    default:
      return null;
  }
}

export async function GET(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const mongoStatus = getMongoUriStatus();
  if (!mongoStatus.configured) {
    return NextResponse.json(
      {
        dbConnected: false,
        configError: mongoStatus.reason,
        summary: {
          totalVisits: 0,
          uniqueVisitors: 0,
          todayVisits: 0,
          topCountry: '—',
        },
        breakdowns: {
          devices: [],
          browsers: [],
          countries: [],
          pages: [],
        },
        visits: [],
        pagination: { page: 1, limit: 25, total: 0, totalPages: 1 },
      },
      { status: 200 }
    );
  }

  try {
    await connectToDatabase();

    const sp = req.nextUrl.searchParams;
    const range = sp.get('range') || '30d';
    const device = sp.get('device') || 'all';
    const query = (sp.get('q') || '').trim();
    const page = Math.max(1, Number.parseInt(sp.get('page') || '1', 10) || 1);
    const limit = Math.min(100, Math.max(5, Number.parseInt(sp.get('limit') || '25', 10) || 25));

    const matchFilter: Record<string, unknown> = {};
    const start = getRangeStart(range);
    if (start) {
      matchFilter.createdAt = { $gte: start };
    }
    if (device !== 'all') {
      matchFilter.deviceType = device;
    }
    if (query) {
      const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      matchFilter.$or = [
        { country: regex },
        { city: regex },
        { browser: regex },
        { os: regex },
        { path: regex },
        { referrer: regex },
        { ipMasked: regex },
      ];
    }

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
      totalVisits,
      uniqueHashes,
      todayVisits,
      devicesAgg,
      browsersAgg,
      countriesAgg,
      pagesAgg,
      visits,
    ] = await Promise.all([
      Visit.countDocuments(matchFilter),
      Visit.distinct('visitorHash', matchFilter),
      Visit.countDocuments({ ...matchFilter, createdAt: { $gte: startOfToday } }),
      Visit.aggregate([
        { $match: matchFilter },
        { $group: { _id: '$deviceType', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
      Visit.aggregate([
        { $match: matchFilter },
        { $group: { _id: '$browser', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
      Visit.aggregate([
        { $match: matchFilter },
        { $group: { _id: '$country', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      Visit.aggregate([
        { $match: matchFilter },
        { $group: { _id: '$path', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
      Visit.find(matchFilter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
    ]);

    const filteredTotal = totalVisits;

    const normalize = (rows: Array<{ _id: string | null; count: number }>) =>
      rows.map((r) => ({ label: r._id || 'Unknown', count: r.count }));

    const countries = normalize(countriesAgg);
    const devices = normalize(devicesAgg);
    const browsers = normalize(browsersAgg);
    const pages = normalize(pagesAgg);

    return NextResponse.json({
      dbConnected: true,
      configError: null,
      summary: {
        totalVisits,
        uniqueVisitors: uniqueHashes.length,
        todayVisits,
        topCountry: countries[0]?.label || '—',
      },
      breakdowns: { devices, browsers, countries, pages },
      visits: visits.map((v) => ({
        id: String(v._id),
        country: v.country,
        countryCode: v.countryCode,
        city: v.city,
        region: v.region,
        deviceType: v.deviceType,
        browser: v.browser,
        os: v.os,
        path: v.path,
        referrer: v.referrer,
        screen: v.screen,
        ipMasked: v.ipMasked,
        visitedAt: v.createdAt ? new Date(v.createdAt).toISOString() : new Date().toISOString(),
      })),
      pagination: {
        page,
        limit,
        total: filteredTotal,
        totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
      },
    });
  } catch (err) {
    console.error('[admin/analytics GET] error:', err);
    return NextResponse.json(
      {
        dbConnected: false,
        configError:
          err instanceof Error
            ? err.message
            : 'Unable to connect to MongoDB Atlas. Check MONGODB_URI and Network Access IP whitelist.',
        summary: {
          totalVisits: 0,
          uniqueVisitors: 0,
          todayVisits: 0,
          topCountry: '—',
        },
        breakdowns: { devices: [], browsers: [], countries: [], pages: [] },
        visits: [],
        pagination: { page: 1, limit: 25, total: 0, totalPages: 1 },
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get('id') || '';
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: 'Invalid visit id.' }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const deleted = await Visit.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Visit record not found.' }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    console.error('[admin/analytics DELETE] error:', err);
    return NextResponse.json(
      { error: 'Failed to delete visit record.' },
      { status: 500 }
    );
  }
}
