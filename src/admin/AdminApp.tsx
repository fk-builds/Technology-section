import { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { adminApi, getSupabaseClient, type AuthSessionSummary, type BootstrapResponse } from './api.ts';
import type { AnalyticsSummary, SiteCmsConfig } from './types.ts';
import { AdminShell, type AdminViewId } from './components/AdminShell.tsx';
import { LoginScreen } from './components/LoginScreen.tsx';
import { ToastBar } from './components/ui.tsx';
import { ActivityView, AnalyticsView, DashboardView, NotificationsView } from './views/DashboardView.tsx';
import {
  CenterFlowManagementView,
  CustomScriptsView,
  FooterManagementView,
  GeneralSettingsView,
  HeaderNavView,
  HomepageManagementView,
  MediaLibraryView,
  PagesManagementView,
  SectionsManagementView,
  SeoManagementView,
} from './views/WebsiteViews.tsx';
import {
  BookingsView,
  ContactInfoView,
  LeadsView,
  PricingManagementView,
  ServiceCategoriesView,
  ServicesManagementView,
  TestimonialsView,
} from './views/BusinessViews.tsx';
import {
  ColorPaletteView,
  ComponentManagementView,
  GlobalThemeView,
  LayoutSettingsView,
  ResponsiveSettingsView,
  TypographyView,
} from './views/DesignViews.tsx';
import {
  ActiveSessionsView,
  BackupRestoreView,
  ChangePasswordView,
  DatabaseStatusView,
  EmailConfigView,
  ErrorMonitoringView,
  IntegrationsView,
  LoginHistoryView,
  OwnerProfileView,
  PermissionsView,
  SecuritySettingsView,
  SystemLogsView,
} from './views/SystemOwnerViews.tsx';

export function AdminApp() {
  const [booting, setBooting] = useState(true);
  const [session, setSession] = useState<AuthSessionSummary | null>(null);
  const [data, setData] = useState<BootstrapResponse | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [activeView, setActiveView] = useState<AdminViewId>('dashboard');
  const [range, setRange] = useState('7d');
  const [customFrom, setCustomFrom] = useState(new Date(Date.now() - 6 * 86400_000).toISOString().slice(0, 10));
  const [customTo, setCustomTo] = useState(new Date().toISOString().slice(0, 10));
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  const notify = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3600);
  }, []);

  const loadAnalytics = useCallback(async (r = range, f = customFrom, t = customTo) => {
    try {
      const summary = await adminApi.getAnalytics(r, r === 'custom' ? f : undefined, r === 'custom' ? t : undefined);
      setAnalytics(summary);
    } catch {
      // ignore if session dropped
    }
  }, [range, customFrom, customTo]);

  const loadAll = useCallback(async () => {
    setRefreshing(true);
    try {
      const [boot, an] = await Promise.all([
        adminApi.bootstrap(),
        adminApi.getAnalytics(range, range === 'custom' ? customFrom : undefined, range === 'custom' ? customTo : undefined),
      ]);
      setData(boot);
      setAnalytics(an);
      const pal = boot.config.palettes.find((p) => p.id === boot.config.activePaletteId);
      document.documentElement.setAttribute('data-admin-mode', pal?.mode === 'dark' ? 'dark' : 'light');
      document.documentElement.style.setProperty('--adm-accent', pal?.accent || '#d9381e');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load admin data.');
    } finally {
      setRefreshing(false);
    }
  }, [range, customFrom, customTo, notify]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const me = await adminApi.getMe();
        if (!active) return;
        if (me.authenticated && me.session) {
          setSession(me.session);
        }
      } catch {
        // show login screen
      } finally {
        if (active) setBooting(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (session) {
      void loadAll();
    }
  }, [session, loadAll]);

  const handleSaveSection = useCallback(
    async <K extends keyof SiteCmsConfig>(section: K, value: SiteCmsConfig[K]) => {
      setSaving(true);
      try {
        const res = await adminApi.saveSection(section, value);
        setData((prev) => (prev ? { ...prev, config: res.config } : prev));
        const pal = res.config.palettes.find((p) => p.id === res.config.activePaletteId);
        document.documentElement.setAttribute('data-admin-mode', pal?.mode === 'dark' ? 'dark' : 'light');
        document.documentElement.style.setProperty('--adm-accent', pal?.accent || '#d9381e');
        notify('success', res.supabaseSynced ? 'Saved & synced to Supabase!' : 'Changes saved live.');
      } catch (err) {
        notify('error', err instanceof Error ? err.message : 'Could not save changes.');
      } finally {
        setSaving(false);
      }
    },
    [notify],
  );

  const handleSaveFull = useCallback(
    async (next: SiteCmsConfig, label: string) => {
      setSaving(true);
      try {
        const res = await adminApi.saveConfig(next, label);
        setData((prev) => (prev ? { ...prev, config: res.config } : prev));
        const pal = res.config.palettes.find((p) => p.id === res.config.activePaletteId);
        document.documentElement.setAttribute('data-admin-mode', pal?.mode === 'dark' ? 'dark' : 'light');
        document.documentElement.style.setProperty('--adm-accent', pal?.accent || '#d9381e');
        notify('success', res.supabaseSynced ? `${label} saved & synced!` : `${label} saved live.`);
      } catch (err) {
        notify('error', err instanceof Error ? err.message : 'Could not save changes.');
      } finally {
        setSaving(false);
      }
    },
    [notify],
  );

  const handleLogout = useCallback(async () => {
    try {
      await adminApi.logout();
      const cfg = await adminApi.getAuthConfig().catch(() => null);
      if (cfg) {
        const sb = getSupabaseClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
        await sb?.auth.signOut().catch(() => {});
      }
    } finally {
      setSession(null);
      setData(null);
      setAnalytics(null);
    }
  }, []);

  if (booting) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0d11] text-white">
        <div className="flex items-center gap-2.5 text-sm text-neutral-300">
          <Loader2 className="h-5 w-5 animate-spin text-[#ff5a36]" />
          Loading Owner Control Center…
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <>
        <LoginScreen
          onAuthenticated={(sess) => {
            setSession(sess);
          }}
        />
        <ToastBar toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--adm-bg)] text-[var(--adm-ink)]">
        <div className="flex items-center gap-2.5 text-sm">
          <Loader2 className="h-5 w-5 animate-spin text-[var(--adm-accent)]" />
          Synchronizing dashboard modules…
        </div>
      </div>
    );
  }

  const sharedProps = {
    config: data.config,
    saving,
    onSaveSection: handleSaveSection,
    onSaveFull: handleSaveFull,
    onNotify: notify,
  };

  const onRangeChange = (nextRange: string, f?: string, t?: string) => {
    setRange(nextRange);
    if (f) setCustomFrom(f);
    if (t) setCustomTo(t);
    void loadAnalytics(nextRange, f || customFrom, t || customTo);
  };

  let viewContent = null;
  switch (activeView) {
    case 'dashboard':
      viewContent = <DashboardView data={data} analytics={analytics} range={range} from={customFrom} to={customTo} onRangeChange={onRangeChange} onNavigate={setActiveView} />;
      break;
    case 'analytics':
      viewContent = <AnalyticsView analytics={analytics} range={range} from={customFrom} to={customTo} onRangeChange={onRangeChange} />;
      break;
    case 'activity':
      viewContent = (
        <ActivityView
          data={data}
          onClear={async () => {
            await adminApi.clearLogs('activities');
            await loadAll();
            notify('success', 'Activity trail cleared.');
          }}
        />
      );
      break;
    case 'notifications':
      viewContent = (
        <NotificationsView
          data={data}
          onMarkAllRead={async () => {
            await adminApi.markAllNotificationsRead();
            await loadAll();
            notify('success', 'All notifications marked read.');
          }}
          onDelete={async (id) => {
            await adminApi.deleteNotification(id);
            await loadAll();
          }}
        />
      );
      break;
    case 'general':
      viewContent = <GeneralSettingsView {...sharedProps} />;
      break;
    case 'homepage':
      viewContent = <HomepageManagementView {...sharedProps} />;
      break;
    case 'center-flow':
      viewContent = <CenterFlowManagementView {...sharedProps} />;
      break;
    case 'header':
      viewContent = <HeaderNavView {...sharedProps} />;
      break;
    case 'footer':
      viewContent = <FooterManagementView {...sharedProps} />;
      break;
    case 'pages':
      viewContent = <PagesManagementView {...sharedProps} />;
      break;
    case 'sections':
      viewContent = <SectionsManagementView {...sharedProps} />;
      break;
    case 'seo':
      viewContent = <SeoManagementView {...sharedProps} />;
      break;
    case 'media':
      viewContent = <MediaLibraryView media={data.media} onMediaChanged={loadAll} onNotify={notify} />;
      break;
    case 'scripts':
      viewContent = <CustomScriptsView {...sharedProps} />;
      break;
    case 'services':
      viewContent = <ServicesManagementView {...sharedProps} />;
      break;
    case 'categories':
      viewContent = <ServiceCategoriesView {...sharedProps} />;
      break;
    case 'pricing':
      viewContent = <PricingManagementView {...sharedProps} />;
      break;
    case 'testimonials':
      viewContent = <TestimonialsView {...sharedProps} />;
      break;
    case 'contact':
      viewContent = <ContactInfoView {...sharedProps} />;
      break;
    case 'bookings':
      viewContent = <BookingsView bookings={data.bookings} onChanged={loadAll} onNotify={notify} />;
      break;
    case 'leads':
      viewContent = <LeadsView messages={data.messages} onChanged={loadAll} onNotify={notify} />;
      break;
    case 'theme':
      viewContent = <GlobalThemeView {...sharedProps} />;
      break;
    case 'palette':
      viewContent = <ColorPaletteView {...sharedProps} />;
      break;
    case 'typography':
      viewContent = <TypographyView {...sharedProps} />;
      break;
    case 'layout':
      viewContent = <LayoutSettingsView {...sharedProps} />;
      break;
    case 'responsive-desktop':
      viewContent = <ResponsiveSettingsView device="desktop" {...sharedProps} />;
      break;
    case 'responsive-tablet':
      viewContent = <ResponsiveSettingsView device="tablet" {...sharedProps} />;
      break;
    case 'responsive-mobile':
      viewContent = <ResponsiveSettingsView device="mobile" {...sharedProps} />;
      break;
    case 'components':
      viewContent = <ComponentManagementView {...sharedProps} />;
      break;
    case 'permissions':
      viewContent = <PermissionsView data={data} onNotify={notify} />;
      break;
    case 'email':
      viewContent = <EmailConfigView {...sharedProps} />;
      break;
    case 'integrations':
      viewContent = <IntegrationsView data={data} />;
      break;
    case 'database':
      viewContent = <DatabaseStatusView data={data} />;
      break;
    case 'backup':
      viewContent = <BackupRestoreView onChanged={loadAll} onNotify={notify} />;
      break;
    case 'logs':
      viewContent = (
        <SystemLogsView
          data={data}
          onClear={async () => {
            await adminApi.clearLogs('activities');
            await loadAll();
            notify('success', 'System logs cleared.');
          }}
        />
      );
      break;
    case 'errors':
      viewContent = (
        <ErrorMonitoringView
          data={data}
          onClear={async () => {
            await adminApi.clearLogs('errors');
            await loadAll();
            notify('success', 'Error log cleared.');
          }}
        />
      );
      break;
    case 'profile':
      viewContent = <OwnerProfileView {...sharedProps} />;
      break;
    case 'security':
      viewContent = <SecuritySettingsView {...sharedProps} />;
      break;
    case 'login-history':
      viewContent = (
        <LoginHistoryView
          data={data}
          onClear={async () => {
            await adminApi.clearLogs('logins');
            await loadAll();
            notify('success', 'Login history cleared.');
          }}
        />
      );
      break;
    case 'sessions':
      viewContent = <ActiveSessionsView data={data} onChanged={loadAll} onNotify={notify} />;
      break;
    case 'password':
      viewContent = <ChangePasswordView onNotify={notify} />;
      break;
    default:
      viewContent = <DashboardView data={data} analytics={analytics} range={range} from={customFrom} to={customTo} onRangeChange={onRangeChange} onNavigate={setActiveView} />;
  }

  return (
    <>
      <AdminShell
        activeView={activeView}
        onSelectView={(v) => setActiveView(v)}
        ownerEmail={session.email}
        unreadNotifications={data.notifications.filter((n) => !n.read).length}
        newBookings={data.bookings.filter((b) => b.status === 'new').length}
        newMessages={data.messages.filter((m) => m.status === 'new').length}
        siteStatus={data.config.general.siteStatus}
        onRefresh={() => void loadAll()}
        refreshing={refreshing}
        onLogout={() => void handleLogout()}
      >
        <div key={activeView} className="adm-view-enter">{viewContent}</div>
      </AdminShell>
      <ToastBar toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
