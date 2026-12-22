'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  Download,
  Eye,
  EyeOff,
  Globe,
  Laptop,
  Lock,
  LogOut,
  MapPin,
  RefreshCw,
  Search,
  Smartphone,
  Tablet,
  Trash2,
  Users,
} from 'lucide-react';

interface BreakdownItem {
  label: string;
  count: number;
}

interface VisitRow {
  id: string;
  country: string;
  countryCode: string;
  city: string;
  region: string;
  deviceType: string;
  browser: string;
  os: string;
  path: string;
  referrer: string;
  screen: string;
  ipMasked: string;
  visitedAt: string;
}

interface AnalyticsResponse {
  dbConnected: boolean;
  configError: string | null;
  summary: {
    totalVisits: number;
    uniqueVisitors: number;
    todayVisits: number;
    topCountry: string;
  };
  breakdowns: {
    devices: BreakdownItem[];
    browsers: BreakdownItem[];
    countries: BreakdownItem[];
    pages: BreakdownItem[];
  };
  visits: VisitRow[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const RANGES = [
  { id: '24h', label: '24H' },
  { id: '7d', label: '7D' },
  { id: '30d', label: '30D' },
  { id: 'all', label: 'All' },
];

const DEVICES = ['all', 'Desktop', 'Mobile', 'Tablet'];

function DeviceBadge({ type }: { type: string }) {
  const Icon =
    type === 'Mobile' ? Smartphone : type === 'Tablet' ? Tablet : Laptop;
  const colorClass =
    type === 'Mobile'
      ? 'border-secondary/40 bg-secondary/10 text-secondary'
      : type === 'Tablet'
        ? 'border-cyan/40 bg-cyan/10 text-cyan'
        : 'border-accent/40 bg-accent/10 text-accent';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] ${colorClass}`}
    >
      <Icon className="h-3 w-3" />
      {type}
    </span>
  );
}

function BreakdownCard({
  title,
  accent,
  items,
  total,
}: {
  title: string;
  accent: string;
  items: BreakdownItem[];
  total: number;
}) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-surface/75 p-5 backdrop-blur-md">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
          {title}
        </h3>
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: accent }}
        />
      </div>

      {items.length === 0 ? (
        <p className="py-4 font-mono text-xs text-muted/70">No data yet</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const pct = total > 0 ? Math.max(3, Math.round((item.count / total) * 100)) : 0;
            return (
              <div key={item.label}>
                <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                  <span className="truncate text-ink/90">{item.label}</span>
                  <span className="shrink-0 font-mono text-xs text-muted">
                    {item.count}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: accent }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function formatDateTime(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: '—', time: '' };
  return {
    date: d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    time: d.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }),
  };
}

export default function AdminDashboardPage() {
  const [authState, setAuthState] = useState<'loading' | 'unauth' | 'auth'>('loading');
  const [adminEmail, setAdminEmail] = useState('');

  // Login form state
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Analytics state
  const [range, setRange] = useState('30d');
  const [deviceFilter, setDeviceFilter] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Check active session on mount
  useEffect(() => {
    fetch('/api/admin/session', { cache: 'no-store' })
      .then(async (res) => {
        if (res.ok) {
          const json = (await res.json()) as { email?: string };
          setAdminEmail(json.email || '');
          setAuthState('auth');
        } else {
          setAuthState('unauth');
        }
      })
      .catch(() => setAuthState('unauth'));
  }, []);

  const fetchAnalytics = useCallback(async () => {
    if (authState !== 'auth') return;
    setLoadingData(true);
    try {
      const params = new URLSearchParams({
        range,
        device: deviceFilter,
        q: searchQuery,
        page: String(page),
        limit: '25',
      });
      const res = await fetch(`/api/admin/analytics?${params.toString()}`, {
        cache: 'no-store',
      });
      if (res.status === 401) {
        setAuthState('unauth');
        return;
      }
      const json = (await res.json()) as AnalyticsResponse;
      setData(json);
    } catch {
      setData({
        dbConnected: false,
        configError: 'Network error while loading analytics.',
        summary: { totalVisits: 0, uniqueVisitors: 0, todayVisits: 0, topCountry: '—' },
        breakdowns: { devices: [], browsers: [], countries: [], pages: [] },
        visits: [],
        pagination: { page: 1, limit: 25, total: 0, totalPages: 1 },
      });
    } finally {
      setLoadingData(false);
    }
  }, [authState, deviceFilter, page, range, searchQuery]);

  useEffect(() => {
    if (authState === 'auth') {
      void fetchAnalytics();
    }
  }, [authState, fetchAnalytics]);

  // Debounce search input
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPage(1);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput, password: passwordInput }),
      });
      const json = (await res.json()) as { error?: string; email?: string };
      if (!res.ok) {
        setLoginError(json.error || 'Login failed.');
        return;
      }
      setAdminEmail(json.email || emailInput);
      setPasswordInput('');
      setAuthState('auth');
    } catch {
      setLoginError('Unable to reach server. Please try again.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setData(null);
    setAuthState('unauth');
  };

  const handleDeleteVisit = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/analytics?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        await fetchAnalytics();
      }
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCsv = () => {
    if (!data?.visits.length) return;
    const headers = [
      'Visited At (ISO)',
      'Country',
      'City',
      'Region',
      'Device',
      'Browser',
      'OS',
      'Path',
      'Referrer',
      'Masked IP',
      'Screen',
    ];
    const escape = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
    const rows = data.visits.map((v) =>
      [
        v.visitedAt,
        v.country,
        v.city,
        v.region,
        v.deviceType,
        v.browser,
        v.os,
        v.path,
        v.referrer,
        v.ipMasked,
        v.screen,
      ]
        .map(escape)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-visits-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (authState === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg text-ink">
        <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-muted">
          <span className="h-2.5 w-2.5 rounded-full bg-accent animate-pulse-soft" />
          <span>Checking session...</span>
        </div>
      </div>
    );
  }

  if (authState === 'unauth') {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-bg px-4 py-12 text-ink">
        <div className="blueprint-grid pointer-events-none fixed inset-0 opacity-50" />
        <div className="core-ambient-glow pointer-events-none fixed inset-0" />

        <div className="relative z-10 w-full max-w-md rounded-3xl border border-ink/12 bg-surface/85 p-8 shadow-panel backdrop-blur-xl sm:p-10">
          <Link
            href="/"
            className="mb-8 inline-flex min-h-[44px] items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted transition hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Portfolio</span>
          </Link>

          <div className="mb-2 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
            <Lock className="h-3.5 w-3.5" />
            <span>Restricted Access</span>
          </div>
          <h1 className="font-display text-5xl uppercase leading-none tracking-tight text-ink">
            Admin Console
          </h1>
          <p className="mt-2 text-sm text-muted">
            Sign in to view live portfolio visitor analytics stored in MongoDB.
          </p>

          <form onSubmit={handleLogin} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-2 block font-mono text-[11px] uppercase tracking-[0.16em] text-muted"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="you@example.com"
                className="min-h-[48px] w-full rounded-xl border border-ink/15 bg-bg/80 px-4 text-base text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-2 block font-mono text-[11px] uppercase tracking-[0.16em] text-muted"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="••••••••••••"
                  className="min-h-[48px] w-full rounded-xl border border-ink/15 bg-bg/80 px-4 pr-12 text-base text-ink placeholder:text-muted/60 focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition hover:text-ink"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <div
                role="alert"
                className="rounded-xl border border-secondary/45 bg-secondary/10 px-4 py-3 font-mono text-xs text-secondary"
              >
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-accent font-mono text-xs font-semibold uppercase tracking-[0.18em] text-bg shadow-glow transition hover:opacity-95 disabled:opacity-60"
            >
              <span>{loggingIn ? 'Verifying...' : 'Sign In to Dashboard'}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg text-ink">
      <div className="blueprint-grid pointer-events-none fixed inset-0 opacity-35" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:px-12">
        {/* Top Bar */}
        <header className="mb-8 flex flex-col justify-between gap-4 border-b border-ink/10 pb-6 lg:flex-row lg:items-center">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em]">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 ${
                  data?.dbConnected
                    ? 'border-accent/40 bg-accent/10 text-accent'
                    : 'border-secondary/40 bg-secondary/10 text-secondary'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    data?.dbConnected ? 'bg-accent' : 'bg-secondary'
                  }`}
                />
                {data?.dbConnected ? 'MongoDB Connected' : 'Setup Needed'}
              </span>
              {adminEmail && <span className="text-muted">{adminEmail}</span>}
            </div>
            <h1 className="font-display text-5xl uppercase leading-none tracking-tight text-ink sm:text-6xl">
              Visitor Analytics
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              className="flex min-h-[44px] items-center gap-2 rounded-full border border-ink/15 bg-surface px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition hover:border-accent/60 hover:text-accent"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Portfolio</span>
            </Link>

            <button
              type="button"
              onClick={() => void fetchAnalytics()}
              disabled={loadingData}
              className="flex min-h-[44px] items-center gap-2 rounded-full border border-ink/15 bg-surface px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition hover:border-accent/60 hover:text-accent disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!data?.visits.length}
              className="flex min-h-[44px] items-center gap-2 rounded-full border border-ink/15 bg-surface px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition hover:border-accent/60 hover:text-accent disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              <span>CSV</span>
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex min-h-[44px] items-center gap-2 rounded-full border border-secondary/40 bg-secondary/10 px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-secondary transition hover:bg-secondary/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* MongoDB Setup Warning Banner */}
        {data?.configError && (
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-secondary/50 bg-secondary/10 p-5 text-sm text-ink">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-secondary" />
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.16em] text-secondary">
                MongoDB Atlas Configuration Required
              </div>
              <p className="mt-1 leading-relaxed text-ink/90">{data.configError}</p>
            </div>
          </div>
        )}

        {/* KPI Cards */}
        <section
          aria-label="Summary metrics"
          className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4"
        >
          {[
            {
              label: 'Total Visits',
              value: data?.summary.totalVisits ?? 0,
              accent: '#C6FF3D',
              icon: Globe,
            },
            {
              label: 'Unique Visitors',
              value: data?.summary.uniqueVisitors ?? 0,
              accent: '#4DE1FF',
              icon: Users,
            },
            {
              label: 'Visits Today',
              value: data?.summary.todayVisits ?? 0,
              accent: '#FF6A2B',
              icon: RefreshCw,
            },
            {
              label: 'Top Country',
              value: data?.summary.topCountry ?? '—',
              accent: '#F2F0E9',
              icon: MapPin,
            },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="rounded-2xl border border-ink/10 bg-surface/80 p-5 backdrop-blur-md"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                    {kpi.label}
                  </span>
                  <Icon className="h-4 w-4 text-muted" />
                </div>
                <div
                  className="mt-3 truncate font-display text-4xl uppercase leading-none sm:text-5xl"
                  style={{ color: kpi.accent }}
                >
                  {kpi.value}
                </div>
              </div>
            );
          })}
        </section>

        {/* Breakdown Charts */}
        <section
          aria-label="Analytics breakdowns"
          className="mb-8 grid gap-4 md:grid-cols-3"
        >
          <BreakdownCard
            title="Device Types"
            accent="#C6FF3D"
            items={data?.breakdowns.devices || []}
            total={data?.summary.totalVisits || 0}
          />
          <BreakdownCard
            title="Browsers"
            accent="#FF6A2B"
            items={data?.breakdowns.browsers || []}
            total={data?.summary.totalVisits || 0}
          />
          <BreakdownCard
            title="Top Countries"
            accent="#4DE1FF"
            items={data?.breakdowns.countries || []}
            total={data?.summary.totalVisits || 0}
          />
        </section>

        {/* Filters */}
        <section className="mb-5 flex flex-col justify-between gap-4 rounded-2xl border border-ink/10 bg-surface/75 p-4 backdrop-blur-md lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setRange(r.id);
                  setPage(1);
                }}
                className={`min-h-[40px] rounded-full border px-4 font-mono text-[11px] uppercase tracking-[0.14em] transition ${
                  range === r.id
                    ? 'border-accent bg-accent text-bg'
                    : 'border-ink/15 bg-bg/60 text-muted hover:text-ink'
                }`}
              >
                {r.label}
              </button>
            ))}

            <span className="mx-1 hidden h-5 w-[1px] bg-ink/15 sm:inline-block" />

            {DEVICES.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setDeviceFilter(d);
                  setPage(1);
                }}
                className={`min-h-[40px] rounded-full border px-3.5 font-mono text-[11px] uppercase tracking-[0.12em] transition ${
                  deviceFilter === d
                    ? 'border-ink/60 bg-ink/12 text-ink'
                    : 'border-ink/10 bg-bg/40 text-muted hover:text-ink'
                }`}
              >
                {d === 'all' ? 'All Devices' : d}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search country, city, browser..."
              aria-label="Search visitor logs"
              className="min-h-[42px] w-full rounded-full border border-ink/15 bg-bg/80 pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
            />
          </div>
        </section>

        {/* Visitor Logs Table */}
        <section className="overflow-hidden rounded-2xl border border-ink/10 bg-surface/80 backdrop-blur-md">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-ink/10 bg-bg/50 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  <th className="px-5 py-4">Location</th>
                  <th className="px-4 py-4">Device / OS</th>
                  <th className="px-4 py-4">Browser</th>
                  <th className="px-4 py-4">Page</th>
                  <th className="px-4 py-4">Referrer</th>
                  <th className="px-4 py-4">Visited At</th>
                  <th className="px-4 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/[0.07]">
                {!data?.visits.length ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-14 text-center font-mono text-xs uppercase tracking-[0.16em] text-muted"
                    >
                      {loadingData
                        ? 'Loading visitor records...'
                        : 'No visits recorded for this filter yet.'}
                    </td>
                  </tr>
                ) : (
                  data.visits.map((v) => {
                    const dt = formatDateTime(v.visitedAt);
                    return (
                      <tr key={v.id} className="transition hover:bg-ink/[0.03]">
                        <td className="px-5 py-4">
                          <div className="font-medium text-ink">
                            {v.country || 'Unknown'}
                          </div>
                          <div className="mt-0.5 text-xs text-muted">
                            {[v.city, v.region].filter(Boolean).join(', ') || 'Unknown city'}
                            {v.ipMasked ? ` • ${v.ipMasked}` : ''}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <DeviceBadge type={v.deviceType} />
                          <div className="mt-1 text-xs text-muted">
                            {v.os}
                            {v.screen ? ` • ${v.screen}` : ''}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-ink/90">{v.browser}</td>
                        <td className="px-4 py-4 font-mono text-xs text-accent">
                          {v.path}
                        </td>
                        <td className="px-4 py-4 text-xs text-muted">{v.referrer}</td>
                        <td className="px-4 py-4">
                          <div className="text-ink/90">{dt.date}</div>
                          <div className="font-mono text-[11px] text-muted">{dt.time}</div>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => void handleDeleteVisit(v.id)}
                            disabled={deletingId === v.id}
                            aria-label={`Delete visit from ${v.city}, ${v.country}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-ink/10 text-muted transition hover:border-secondary/60 hover:text-secondary disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {data && data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-ink/10 px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
              <span>
                Page {data.pagination.page} of {data.pagination.totalPages} ({data.pagination.total}{' '}
                visits)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="min-h-[38px] rounded-full border border-ink/15 px-4 text-ink transition hover:border-accent disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= data.pagination.totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(data.pagination.totalPages, p + 1))
                  }
                  className="min-h-[38px] rounded-full border border-ink/15 px-4 text-ink transition hover:border-accent disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
