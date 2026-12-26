import { useEffect, useState, type ReactNode } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  Code2,
  Database,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  HardDriveDownload,
  History,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LayoutGrid,
  LayoutTemplate,
  Layers,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Monitor,
  Navigation,
  Palette,
  Phone,
  Plug,
  Puzzle,
  ReceiptText,
  RefreshCw,
  ScrollText,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tablet,
  Type,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';

export type AdminViewId =
  | 'dashboard'
  | 'analytics'
  | 'activity'
  | 'notifications'
  | 'general'
  | 'homepage'
  | 'center-flow'
  | 'header'
  | 'footer'
  | 'pages'
  | 'sections'
  | 'seo'
  | 'media'
  | 'scripts'
  | 'services'
  | 'categories'
  | 'pricing'
  | 'testimonials'
  | 'contact'
  | 'leads'
  | 'bookings'
  | 'theme'
  | 'palette'
  | 'typography'
  | 'layout'
  | 'responsive-desktop'
  | 'responsive-tablet'
  | 'responsive-mobile'
  | 'components'
  | 'permissions'
  | 'email'
  | 'integrations'
  | 'database'
  | 'backup'
  | 'logs'
  | 'errors'
  | 'profile'
  | 'security'
  | 'login-history'
  | 'sessions'
  | 'password';

interface NavGroup {
  id: string;
  label: string;
  items: Array<{
    id: AdminViewId | 'logout';
    label: string;
    icon: typeof LayoutDashboard;
    icon3d?: string;
    badge?: number;
  }>;
}

export function AdminShell({
  activeView,
  onSelectView,
  ownerEmail,
  unreadNotifications,
  newBookings,
  newMessages,
  siteStatus,
  onRefresh,
  refreshing,
  onLogout,
  children,
}: {
  activeView: AdminViewId;
  onSelectView: (view: AdminViewId) => void;
  ownerEmail: string;
  unreadNotifications: number;
  newBookings: number;
  newMessages: number;
  siteStatus: 'online' | 'maintenance';
  onRefresh: () => void;
  refreshing: boolean;
  onLogout: () => void;
  children: ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filterQuery, setFilterQuery] = useState('');
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const groups: NavGroup[] = [
    {
      id: 'overview',
      label: 'Overview',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, icon3d: '/site/icons3d/icon_3d_dashboard.png' },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 },
        { id: 'activity', label: 'Activity Overview', icon: Activity },
        { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifications },
      ],
    },
    {
      id: 'website',
      label: 'Website Management',
      items: [
        { id: 'general', label: 'General Settings', icon: Settings, icon3d: '/site/icons3d/icon_3d_settings.png' },
        { id: 'homepage', label: 'Homepage Management', icon: LayoutTemplate, icon3d: '/site/icons3d/icon_3d_gallery.png' },
        { id: 'center-flow', label: 'Center Flow Hub', icon: Layers },
        { id: 'header', label: 'Header & Navigation', icon: Navigation },
        { id: 'footer', label: 'Footer Management', icon: LayoutGrid },
        { id: 'pages', label: 'Pages Management', icon: FileText },
        { id: 'sections', label: 'Sections Management', icon: Layers },
        { id: 'seo', label: 'SEO Management', icon: Globe },
        { id: 'media', label: 'Media Library', icon: ImageIcon, icon3d: '/site/icons3d/icon_3d_gallery.png' },
        { id: 'scripts', label: 'Custom Scripts', icon: Code2 },
      ],
    },
    {
      id: 'business',
      label: 'Business Management',
      items: [
        { id: 'services', label: 'Services Management', icon: Wrench, icon3d: '/site/icons3d/icon_3d_wrench.png' },
        { id: 'categories', label: 'Service Categories', icon: FolderKanban },
        { id: 'pricing', label: 'Pricing Management', icon: ReceiptText, icon3d: '/site/icons3d/icon_3d_pricing.png' },
        { id: 'testimonials', label: 'Testimonials & Reviews', icon: MessageSquareQuote },
        { id: 'contact', label: 'Contact Information', icon: Phone },
        { id: 'leads', label: 'Leads & Inquiries', icon: Inbox, badge: newMessages },
        { id: 'bookings', label: 'Appointments & Bookings', icon: CalendarClock, badge: newBookings },
      ],
    },
    {
      id: 'design',
      label: 'Design & Customization',
      items: [
        { id: 'theme', label: 'Global Theme', icon: Sparkles, icon3d: '/site/icons3d/icon_3d_palette.png' },
        { id: 'palette', label: 'Color Palette', icon: Palette, icon3d: '/site/icons3d/icon_3d_palette.png' },
        { id: 'typography', label: 'Typography', icon: Type },
        { id: 'layout', label: 'Layout Settings', icon: LayoutGrid },
        { id: 'responsive-desktop', label: 'Desktop Responsive', icon: Monitor },
        { id: 'responsive-tablet', label: 'Tablet Responsive', icon: Tablet },
        { id: 'responsive-mobile', label: 'Mobile Responsive', icon: Smartphone },
        { id: 'components', label: 'Component Management', icon: Puzzle },
      ],
    },
    {
      id: 'system',
      label: 'System Management',
      items: [
        { id: 'permissions', label: 'Admin Access & Roles', icon: Shield },
        { id: 'email', label: 'Email Configuration', icon: Mail },
        { id: 'integrations', label: 'Integrations', icon: Plug },
        { id: 'database', label: 'Database Status', icon: Database },
        { id: 'backup', label: 'Backup & Restore', icon: HardDriveDownload },
        { id: 'logs', label: 'System Logs', icon: ScrollText },
        { id: 'errors', label: 'Error Monitoring', icon: Activity },
      ],
    },
    {
      id: 'owner',
      label: 'Owner Settings',
      items: [
        { id: 'profile', label: 'Owner Profile', icon: UserCheck },
        { id: 'security', label: 'Security Settings', icon: ShieldCheck },
        { id: 'login-history', label: 'Login History', icon: History },
        { id: 'sessions', label: 'Active Sessions', icon: Monitor },
        { id: 'password', label: 'Change Password', icon: KeyRound },
        { id: 'logout', label: 'Logout', icon: LogOut },
      ],
    },
  ];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const q = filterQuery.trim().toLowerCase();

  function renderSidebarContent(isMobile: boolean) {
    return (
      <div className="adm-glass-sidebar flex h-full flex-col text-[var(--adm-sidebar-ink)]">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--adm-sidebar-line)] px-4 py-4">
          <a href="/" className="flex min-w-0 items-center gap-3">
            <img
              src="/logo-3d-hd.png"
              alt="Shehzad Auto Tuning Workshop"
              className="adm-icon-3d h-11 w-11 shrink-0"
            />
            <div className="min-w-0">
              <div className="adm-display truncate text-[13px] font-bold leading-tight text-white">
                Shehzad Auto Tuning
              </div>
              <div className="truncate text-[10.5px] font-medium text-[var(--adm-sidebar-muted)]">
                Workshop · Control Center
              </div>
            </div>
          </a>
          {isMobile && (
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-lg p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white cursor-pointer"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="border-b border-[var(--adm-sidebar-line)] px-3 py-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500" />
            <input
              type="search"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Jump to module…"
              className="w-full rounded-xl border border-white/10 bg-white/[0.05] py-1.5 pr-3 pl-8 text-xs text-white placeholder:text-neutral-500 focus:border-[var(--adm-accent)] focus:outline-none"
            />
          </div>
        </div>

        <nav className="adm-scroll flex-1 space-y-4 overflow-y-auto px-3 py-4" aria-label="Admin sections">
          {groups.map((group) => {
            const visibleItems = q
              ? group.items.filter((item) => item.label.toLowerCase().includes(q))
              : group.items;
            if (!visibleItems.length) return null;
            const isCollapsed = !q && Boolean(collapsedGroups[group.id]);
            return (
              <div key={group.id}>
                <button
                  type="button"
                  onClick={() =>
                    setCollapsedGroups((prev) => ({ ...prev, [group.id]: !prev[group.id] }))
                  }
                  className="mb-1 flex w-full cursor-pointer items-center justify-between px-2 py-1 text-[10px] font-bold tracking-[0.12em] text-neutral-400 uppercase hover:text-white"
                >
                  <span>{group.label}</span>
                  {isCollapsed ? (
                    <ChevronRight className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
                {!isCollapsed && (
                  <div className="space-y-0.5">
                    {visibleItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = item.id === activeView;
                      const isLogout = item.id === 'logout';
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            if (item.id === 'logout') {
                              onLogout();
                            } else {
                              onSelectView(item.id);
                            }
                            setDrawerOpen(false);
                          }}
                          className={`adm-nav-btn flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] font-medium ${
                            isActive
                              ? 'adm-nav-btn-active text-white'
                              : isLogout
                                ? 'text-red-300 hover:bg-red-500/15 hover:text-red-200'
                                : 'text-neutral-200 hover:bg-white/[0.09] hover:text-white'
                          }`}
                        >
                          {item.icon3d ? (
                            <img src={item.icon3d} alt="" aria-hidden="true" className="adm-icon-3d h-5 w-5 shrink-0" />
                          ) : (
                            <Icon className="h-4 w-4 shrink-0 opacity-90" />
                          )}
                          <span className="flex-1 truncate">{item.label}</span>
                          {item.badge && item.badge > 0 ? (
                            <span
                              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                                isActive ? 'bg-white/25 text-white' : 'bg-[var(--adm-accent)] text-white'
                              }`}
                            >
                              {item.badge}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="border-t border-[var(--adm-sidebar-line)] px-4 py-3 text-[11px] text-neutral-400">
          <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            Owner Verified
          </div>
          <div className="mt-0.5 truncate">{ownerEmail}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="adm-scene flex min-h-screen w-full">
      {/* Desktop Fixed Optical Glass Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-72 lg:shrink-0">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile / Tablet Glass Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-md"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 h-full w-76 max-w-[86vw] shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="adm-glass-topbar sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] p-2 text-[var(--adm-ink)] lg:hidden cursor-pointer"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex sm:items-center sm:gap-2">
              <span
                className={`inline-block h-2 w-2 rounded-full ${
                  siteStatus === 'online' ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              <span className="text-xs font-semibold text-[var(--adm-ink-soft)]">
                {siteStatus === 'online' ? 'Website Live' : 'Maintenance Mode'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] px-3 py-1.5 text-xs font-semibold text-[var(--adm-ink)] hover:border-[var(--adm-accent)]"
              title="Refresh data"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectView('notifications')}
              className="relative cursor-pointer rounded-xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] p-2 text-[var(--adm-ink)] hover:border-[var(--adm-accent)]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--adm-accent)] px-1 text-[10px] font-bold text-white">
                  {unreadNotifications}
                </span>
              )}
            </button>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--adm-ink)] px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
            >
              <span className="hidden sm:inline">View Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
