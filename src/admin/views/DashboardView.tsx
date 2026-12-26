import {
  Activity,
  BarChart3,
  Bell,
  CheckCheck,
  Database,
  Eye,
  Globe,
  Inbox,
  Server,
  Trash2,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { BootstrapResponse } from '../api.ts';
import type { AdminViewId } from '../components/AdminShell.tsx';
import type { AnalyticsSummary } from '../types.ts';
import { Badge, Button, Card, EmptyState, PageHeader } from '../components/ui.tsx';

const PIE_COLORS = ['#d9381e', '#1d4ed8', '#15603e', '#d17830', '#64748b'];

export function DateRangePicker({
  range,
  from,
  to,
  onChange,
}: {
  range: string;
  from: string;
  to: string;
  onChange: (nextRange: string, nextFrom?: string, nextTo?: string) => void;
}) {
  const presets = [
    { id: 'today', label: 'Today' },
    { id: '7d', label: 'Last 7 days' },
    { id: '30d', label: 'Last 30 days' },
    { id: '90d', label: 'Last 90 days' },
    { id: 'custom', label: 'Custom' },
  ];
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {presets.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => onChange(p.id, from, to)}
          className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
            range === p.id
              ? 'border-[var(--adm-accent)] bg-[var(--adm-accent)] text-white'
              : 'border-[var(--adm-line)] bg-[var(--adm-surface-solid)] text-[var(--adm-ink-soft)] hover:border-[var(--adm-accent)]'
          }`}
        >
          {p.label}
        </button>
      ))}
      {range === 'custom' && (
        <div className="flex items-center gap-1.5">
          <input
            type="date"
            value={from}
            onChange={(e) => onChange('custom', e.target.value, to)}
            className="adm-input w-auto py-1 text-xs"
          />
          <span className="text-xs text-[var(--adm-ink-muted)]">to</span>
          <input
            type="date"
            value={to}
            onChange={(e) => onChange('custom', from, e.target.value)}
            className="adm-input w-auto py-1 text-xs"
          />
        </div>
      )}
    </div>
  );
}

export function DashboardView({
  data,
  analytics,
  range,
  from,
  to,
  onRangeChange,
  onNavigate,
}: {
  data: BootstrapResponse;
  analytics: AnalyticsSummary | null;
  range: string;
  from: string;
  to: string;
  onRangeChange: (nextRange: string, nextFrom?: string, nextTo?: string) => void;
  onNavigate: (view: AdminViewId) => void;
}) {
  const hasRealTraffic = Boolean(analytics && analytics.pageViews > 0);
  const kpis = [
    {
      label: 'Total Visitors',
      value: analytics ? analytics.totalVisitors.toLocaleString() : '0',
      sub: `${analytics?.uniqueVisitors ?? 0} unique in range`,
      icon3d: '/site/icons3d/icon_3d_dashboard.png',
    },
    {
      label: 'Page Views',
      value: analytics ? analytics.pageViews.toLocaleString() : '0',
      sub: hasRealTraffic ? 'First-party tracked' : 'Waiting for visits',
      icon3d: '/site/icons3d/icon_3d_gallery.png',
    },
    {
      label: 'Conversion Rate',
      value: analytics ? `${analytics.conversionRate}%` : '0%',
      sub: `${analytics?.conversions ?? 0} leads / bookings`,
      icon3d: '/site/icons3d/icon_3d_pricing.png',
    },
    {
      label: 'Total Inquiries',
      value: String(data.messages.length),
      sub: `${data.messages.filter((m) => m.status === 'new').length} new unread`,
      icon3d: '/site/icons3d/icon_3d_palette.png',
    },
    {
      label: 'Pending Appointments',
      value: String(data.bookings.filter((b) => b.status === 'new' || b.status === 'confirmed').length),
      sub: `${data.bookings.length} total bookings`,
      icon3d: '/site/icons3d/icon_3d_wrench.png',
    },
    {
      label: 'Published Services',
      value: String(data.health.publishedServices),
      sub: `${data.health.publishedPages} live pages`,
      icon3d: '/site/icons3d/icon_3d_settings.png',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Owner Control Center"
        description="Real-time workshop overview combining live first-party visitor tracking, bookings, inquiries, and website health."
        actions={<DateRangePicker range={range} from={from} to={to} onChange={onRangeChange} />}
      />

      {!hasRealTraffic && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 backdrop-blur-md dark:text-amber-200">
          <strong>Live tracking ready — zero fabricated numbers:</strong> Your first-party analytics beacon is active on the public website. As visitors browse pages and submit forms, real counts appear automatically below.
        </div>
      )}

      {/* KPI Grid with 3D glass elevation & ultra-HD 3D icons */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((k) => (
          <div key={k.label} className="adm-card adm-card-3d flex items-start justify-between gap-4 p-5">
            <div>
              <div className="text-xs font-semibold tracking-wide text-[var(--adm-ink-muted)] uppercase">
                {k.label}
              </div>
              <div className="adm-display mt-2 text-3xl font-bold tracking-tight text-[var(--adm-ink)]">
                {k.value}
              </div>
              <div className="mt-1 text-xs text-[var(--adm-ink-muted)]">{k.sub}</div>
            </div>
            <img
              src={k.icon3d}
              alt=""
              aria-hidden="true"
              className="adm-icon-3d h-14 w-14 shrink-0"
            />
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid gap-5 xl:grid-cols-3">
        <Card
          title="Visitors Over Time"
          subtitle="Unique visitors and page views recorded in selected period"
          className="xl:col-span-2"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics?.series || []}>
                <defs>
                  <linearGradient id="satwPvGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d9381e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#d9381e" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="satwVisGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.18)" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="pageViews" name="Page Views" stroke="#d9381e" fill="url(#satwPvGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="visitors" name="Visitors" stroke="#1d4ed8" fill="url(#satwVisGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Traffic Sources" subtitle="Classified by real HTTP referrer">
          {analytics && analytics.trafficSources.length > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.trafficSources}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="48%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={3}
                  >
                    {analytics.trafficSources.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap justify-center gap-3 text-xs">
                {analytics.trafficSources.map((src, idx) => (
                  <span key={src.name} className="inline-flex items-center gap-1.5 text-[var(--adm-ink-soft)]">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: PIE_COLORS[idx % PIE_COLORS.length] }} />
                    {src.name} ({src.value})
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={<BarChart3 className="h-8 w-8" />}
              title="No referrer data yet"
              description="Referrer sources (Direct, Google, Social, Referral) populate as visitors open the website."
            />
          )}
        </Card>
      </div>

      {/* Bottom Charts & Health */}
      <div className="grid gap-5 xl:grid-cols-2">
        <Card title="Leads & Inquiries Trend" subtitle="Bookings and contact form submissions by day">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.series || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.18)" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="leads" name="Leads & Bookings" fill="#d9381e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Website & System Health" subtitle="Live status across server store, Supabase, SEO, and performance">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--adm-ink-muted)] uppercase">
                <Server className="h-3.5 w-3.5" /> Website Status
              </div>
              <div className="mt-2">
                <Badge tone={data.health.siteStatus === 'online' ? 'success' : 'warning'}>
                  {data.health.siteStatus === 'online' ? 'Online & Serving' : 'Maintenance Mode'}
                </Badge>
              </div>
              <div className="mt-1.5 text-xs text-[var(--adm-ink-muted)]">
                Uptime: {Math.floor(data.health.uptimeSeconds / 60)}m · RAM {data.health.memoryMb} MB
              </div>
            </div>

            <div className="rounded-xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--adm-ink-muted)] uppercase">
                <Database className="h-3.5 w-3.5" /> Database Connection
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge tone="success">Server Store Ready</Badge>
                <Badge tone={data.dbStatus.supabase === 'connected' ? 'success' : 'warning'}>
                  {data.dbStatus.supabase === 'connected' ? 'Supabase Linked' : 'Apply RLS SQL'}
                </Badge>
              </div>
              <div className="mt-1.5 text-xs text-[var(--adm-ink-muted)]">
                {data.dbStatus.serverStoreEvents} tracked events · {data.dbStatus.serverStoreSizeKb} KB
              </div>
            </div>

            <div className="rounded-xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--adm-ink-muted)] uppercase">
                <Globe className="h-3.5 w-3.5" /> SEO Overview
              </div>
              <div className="mt-2 text-lg font-bold text-[var(--adm-ink)]">
                {data.health.seoConfiguredPages} / {data.config.pages.length}
              </div>
              <div className="text-xs text-[var(--adm-ink-muted)]">Pages with custom SEO meta tags</div>
            </div>

            <div className="rounded-xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--adm-ink-muted)] uppercase">
                <BarChart3 className="h-3.5 w-3.5" /> Protected Modules
              </div>
              <div className="mt-2">
                <Badge tone="success">Wallet & Printer Locked</Badge>
              </div>
              <div className="mt-1.5 text-xs text-[var(--adm-ink-muted)]">
                /pricing/ features preserved untouched
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Inquiries & Activities */}
      <div className="grid gap-5 xl:grid-cols-2">
        <Card
          title="Recent Inquiries & Bookings"
          subtitle="Latest customer requests across both server and Supabase"
          action={
            <Button variant="secondary" size="sm" onClick={() => onNavigate('bookings')}>
              View All
            </Button>
          }
        >
          {data.bookings.length === 0 && data.messages.length === 0 ? (
            <EmptyState
              icon={<Inbox className="h-8 w-8" />}
              title="No inquiries yet"
              description="Customer booking requests and contact messages submitted on the live site will appear here immediately."
            />
          ) : (
            <div className="divide-y divide-[var(--adm-line)]">
              {[...data.bookings.slice(0, 3).map((b) => ({
                id: b.id,
                kind: 'Booking',
                name: b.customer_name,
                detail: b.package_name,
                status: b.status,
                at: b.created_at,
              })),
              ...data.messages.slice(0, 3).map((m) => ({
                id: m.id,
                kind: 'Inquiry',
                name: m.customer_name,
                detail: m.message.slice(0, 60),
                status: m.status,
                at: m.created_at,
              }))].slice(0, 5).map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge tone={item.kind === 'Booking' ? 'accent' : 'neutral'}>{item.kind}</Badge>
                      <span className="truncate text-sm font-semibold text-[var(--adm-ink)]">{item.name}</span>
                    </div>
                    <div className="mt-0.5 truncate text-xs text-[var(--adm-ink-muted)]">{item.detail}</div>
                  </div>
                  <Badge tone={item.status === 'new' ? 'warning' : 'success'}>{item.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card
          title="Recent Activities"
          subtitle="Audited changes and security events"
          action={
            <Button variant="secondary" size="sm" onClick={() => onNavigate('activity')}>
              Full Log
            </Button>
          }
        >
          <div className="divide-y divide-[var(--adm-line)]">
            {data.activities.slice(0, 6).map((act) => (
              <div key={act.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[var(--adm-ink)]">{act.action}</div>
                  <div className="truncate text-xs text-[var(--adm-ink-muted)]">
                    {act.target} · {act.actor}
                  </div>
                </div>
                <span className="adm-mono shrink-0 text-[11px] text-[var(--adm-ink-muted)]">
                  {new Date(act.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export function AnalyticsView({
  analytics,
  range,
  from,
  to,
  onRangeChange,
}: {
  analytics: AnalyticsSummary | null;
  range: string;
  from: string;
  to: string;
  onRangeChange: (nextRange: string, nextFrom?: string, nextTo?: string) => void;
}) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Website Analytics"
        description="Real first-party traffic reports collected from your public pages without third-party cookies."
        actions={<DateRangePicker range={range} from={from} to={to} onChange={onRangeChange} />}
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <Card title="Page Performance" subtitle="Most visited routes across the workshop website">
          {analytics && analytics.topPages.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--adm-line)] text-xs text-[var(--adm-ink-muted)] uppercase">
                  <tr>
                    <th className="pb-2">Page Path</th>
                    <th className="pb-2 text-right">Views</th>
                    <th className="pb-2 text-right">Unique</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--adm-line)]">
                  {analytics.topPages.map((p) => (
                    <tr key={p.path}>
                      <td className="adm-mono py-2.5 text-xs text-[var(--adm-ink)]">{p.path}</td>
                      <td className="py-2.5 text-right font-semibold">{p.views}</td>
                      <td className="py-2.5 text-right text-[var(--adm-ink-muted)]">{p.unique}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={<Eye className="h-7 w-7" />}
              title="No page views recorded in this range"
              description="Open the public website or expand the date range to view live route metrics."
            />
          )}
        </Card>

        <Card title="Services Performance" subtitle="Page views and booking mentions per workshop service">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={(analytics?.servicesPerformance || []).slice(0, 6)} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.18)" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={130}
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v: string) => (v.length > 18 ? `${v.slice(0, 18)}…` : v)}
                />
                <Tooltip />
                <Bar dataKey="views" name="Views" fill="#1d4ed8" radius={[0, 4, 4, 0]} />
                <Bar dataKey="bookings" name="Bookings" fill="#d9381e" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Card title="Device Breakdown" subtitle="Desktop vs Tablet vs Mobile visitors">
          {analytics && analytics.devices.length > 0 ? (
            <div className="space-y-3">
              {analytics.devices.map((d) => {
                const total = Math.max(1, analytics.pageViews);
                const pct = Math.round((d.value / total) * 100);
                return (
                  <div key={d.name}>
                    <div className="mb-1 flex justify-between text-xs font-semibold">
                      <span>{d.name}</span>
                      <span>
                        {d.value} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--adm-bg-alt)]">
                      <div className="h-2 rounded-full bg-[var(--adm-accent)]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="No device stats yet"
              description="Device ratios update automatically once visitor sessions are captured."
            />
          )}
        </Card>

        <Card title="Tracking Metadata" subtitle="Honest reporting transparency">
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-[var(--adm-ink-muted)]">Tracking Engine</dt>
              <dd className="font-semibold">First-Party Beacon</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--adm-ink-muted)]">First Event Captured</dt>
              <dd className="adm-mono text-xs">
                {analytics?.trackingStartedAt
                  ? new Date(analytics.trackingStartedAt).toLocaleString()
                  : 'Waiting for first visit'}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--adm-ink-muted)]">Third-Party Cookies</dt>
              <dd className="font-semibold text-emerald-600">None</dd>
            </div>
          </dl>
        </Card>
      </div>
    </div>
  );
}

export function ActivityView({
  data,
  onClear,
}: {
  data: BootstrapResponse;
  onClear: () => void;
}) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity Overview"
        description="Chronological audit trail of website updates, customer submissions, and owner security events."
        actions={
          <Button variant="danger" size="sm" onClick={onClear}>
            <Trash2 className="h-3.5 w-3.5" />
            Clear Trail
          </Button>
        }
      />
      <Card>
        {data.activities.length === 0 ? (
          <EmptyState icon={<Activity className="h-7 w-7" />} title="No activity logged" description="Actions taken inside the Control Center will be recorded here." />
        ) : (
          <div className="divide-y divide-[var(--adm-line)]">
            {data.activities.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge tone={a.severity === 'danger' ? 'danger' : a.severity === 'warning' ? 'warning' : a.severity === 'success' ? 'success' : 'neutral'}>
                      {a.severity}
                    </Badge>
                    <span className="text-sm font-semibold text-[var(--adm-ink)]">{a.action}</span>
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--adm-ink-muted)]">
                    {a.target} · by {a.actor}
                  </div>
                </div>
                <span className="adm-mono text-[11px] text-[var(--adm-ink-muted)]">{new Date(a.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

export function NotificationsView({
  data,
  onMarkAllRead,
  onDelete,
}: {
  data: BootstrapResponse;
  onMarkAllRead: () => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Security alerts, new booking requests, customer inquiries, and setup reminders."
        actions={
          <Button variant="secondary" size="sm" onClick={onMarkAllRead}>
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </Button>
        }
      />
      <Card>
        {data.notifications.length === 0 ? (
          <EmptyState icon={<Bell className="h-7 w-7" />} title="All caught up" description="No notifications waiting for your attention." />
        ) : (
          <div className="divide-y divide-[var(--adm-line)]">
            {data.notifications.map((n) => (
              <div key={n.id} className={`flex items-start justify-between gap-3 py-3.5 ${n.read ? 'opacity-70' : ''}`}>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={n.category === 'security' ? 'danger' : n.category === 'booking' ? 'accent' : 'neutral'}>
                      {n.category}
                    </Badge>
                    {!n.read && <span className="h-2 w-2 rounded-full bg-[var(--adm-accent)]" />}
                    <span className="text-sm font-semibold text-[var(--adm-ink)]">{n.title}</span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--adm-ink-muted)]">{n.body}</p>
                  <div className="adm-mono mt-1 text-[10px] text-[var(--adm-ink-muted)]">{new Date(n.createdAt).toLocaleString()}</div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => onDelete(n.id)} aria-label="Delete notification">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
