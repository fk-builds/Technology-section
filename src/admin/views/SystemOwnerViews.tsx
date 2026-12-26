import { useRef, useState } from 'react';
import {
  Copy,
  Database,
  Download,
  History,
  KeyRound,
  LogOut,
  Monitor,
  Plug,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { adminApi, type BootstrapResponse } from '../api.ts';
import type { ConfigViewProps } from './WebsiteViews.tsx';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Field,
  PageHeader,
  SaveButton,
  Toggle,
} from '../components/ui.tsx';

export function PermissionsView({
  data,
  onNotify,
}: {
  data: BootstrapResponse;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}) {
  const [rlsSql, setRlsSql] = useState<string | null>(null);
  const [loadingSql, setLoadingSql] = useState(false);

  async function loadSql() {
    setLoadingSql(true);
    try {
      const res = await adminApi.getRlsSql();
      setRlsSql(res.sql);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not load SQL.');
    } finally {
      setLoadingSql(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Access & Permissions"
        description="Single-owner security model: only the exact authorized owner Gmail can access the panel or any admin API route."
      />

      <Card title="Authorized Owner Policy">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] p-4">
            <div className="text-xs font-semibold text-[var(--adm-ink-muted)] uppercase">Owner Email</div>
            <div className="adm-mono mt-1.5 text-sm font-bold text-[var(--adm-ink)]">{data.dbStatus.ownerEmail}</div>
          </div>
          <div className="rounded-xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] p-4">
            <div className="text-xs font-semibold text-[var(--adm-ink-muted)] uppercase">Public Registration</div>
            <div className="mt-1.5">
              <Badge tone="danger">Disabled</Badge>
            </div>
          </div>
          <div className="rounded-xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] p-4">
            <div className="text-xs font-semibold text-[var(--adm-ink-muted)] uppercase">Rejection Policy</div>
            <div className="mt-1 text-xs text-[var(--adm-ink-soft)]">Server returns HTTP 403 & Access Denied for every other account.</div>
          </div>
        </div>
      </Card>

      <Card
        title="Supabase Row-Level Security (RLS) Hardening SQL"
        subtitle="Run this script once in your Supabase SQL Editor to lock direct database reads/writes strictly to the owner."
        action={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" loading={loadingSql} onClick={loadSql}>
              Load SQL
            </Button>
            {rlsSql && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  navigator.clipboard?.writeText(rlsSql);
                  onNotify('success', 'RLS SQL copied to clipboard.');
                }}
              >
                <Copy className="h-3.5 w-3.5" /> Copy SQL
              </Button>
            )}
          </div>
        }
      >
        {rlsSql ? (
          <pre className="adm-mono max-h-96 overflow-auto rounded-xl border border-[var(--adm-line)] bg-[#0e1015] p-4 text-[11px] leading-relaxed text-neutral-200">
            {rlsSql}
          </pre>
        ) : (
          <div className="text-xs text-[var(--adm-ink-muted)]">
            Click <strong>Load SQL</strong> to inspect and copy <code>supabase/owner_rls_policies.sql</code>.
          </div>
        )}
      </Card>
    </div>
  );
}

export function EmailConfigView({ config, saving, onSaveSection }: ConfigViewProps) {
  const [email, setEmail] = useState(config.email);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Email Configuration"
        description="Configure sender identity and alert preferences. SMTP credentials stay strictly in server environment secrets."
        actions={<SaveButton saving={saving} onClick={() => onSaveSection('email', email)} />}
      />
      <Card title="SMTP & Notification Preferences">
        <div className="mb-4 flex items-center gap-2">
          <Badge tone={email.smtpConfigured ? 'success' : 'warning'}>
            {email.smtpConfigured ? 'SMTP Secrets Detected' : 'SMTP Setup Required'}
          </Badge>
          {!email.smtpConfigured && (
            <span className="text-xs text-[var(--adm-ink-muted)]">
              Add SMTP_HOST, SMTP_USER, and SMTP_PASS in server secrets to enable outbound emails.
            </span>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="From Name">
            <input className="adm-input" value={email.fromName} onChange={(e) => setEmail({ ...email, fromName: e.target.value })} />
          </Field>
          <Field label="From Email">
            <input className="adm-input" value={email.fromEmail} onChange={(e) => setEmail({ ...email, fromEmail: e.target.value })} />
          </Field>
          <Field label="Reply-To Email">
            <input className="adm-input" value={email.replyTo} onChange={(e) => setEmail({ ...email, replyTo: e.target.value })} />
          </Field>
          <Field label="Provider Label">
            <input className="adm-input" value={email.provider} onChange={(e) => setEmail({ ...email, provider: e.target.value })} />
          </Field>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Toggle checked={email.notifyOnBooking} onChange={(v) => setEmail({ ...email, notifyOnBooking: v })} label="Alert on New Booking" />
          <Toggle checked={email.notifyOnInquiry} onChange={(v) => setEmail({ ...email, notifyOnInquiry: v })} label="Alert on New Inquiry" />
        </div>
      </Card>
    </div>
  );
}

export function IntegrationsView({ data }: { data: BootstrapResponse }) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Integrations"
        description="Live connection status for every service integrated with Shehzad Auto Tuning Workshop."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {data.integrations.map((intg) => (
          <Card key={intg.id} title={intg.name} action={<Badge tone={intg.status === 'connected' ? 'success' : intg.status === 'local_active' ? 'accent' : 'warning'}>{intg.status.replace(/_/g, ' ')}</Badge>}>
            <div className="flex items-start gap-3">
              <Plug className="mt-0.5 h-4 w-4 shrink-0 text-[var(--adm-accent)]" />
              <p className="text-xs leading-relaxed text-[var(--adm-ink-muted)]">{intg.detail}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function DatabaseStatusView({ data }: { data: BootstrapResponse }) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Database Status"
        description="Live storage health across the server atomic store and Supabase Postgres backend."
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Server Control Store" action={<Badge tone="success">Connected</Badge>}>
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-[var(--adm-ink-muted)]">Store Engine</dt>
              <dd className="font-semibold">Atomic JSON (.data/admin-store.json)</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--adm-ink-muted)]">Store Size</dt>
              <dd className="adm-mono">{data.dbStatus.serverStoreSizeKb} KB</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--adm-ink-muted)]">Tracked Events</dt>
              <dd className="adm-mono">{data.dbStatus.serverStoreEvents}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--adm-ink-muted)]">Local Bookings / Inquiries</dt>
              <dd className="adm-mono">
                {data.bookings.filter((b) => b.source === 'local').length} / {data.messages.filter((m) => m.source === 'local').length}
              </dd>
            </div>
          </dl>
        </Card>

        <Card
          title="Supabase Cloud Database"
          action={<Badge tone={data.dbStatus.supabase === 'connected' ? 'success' : 'warning'}>{data.dbStatus.supabase.replace(/_/g, ' ')}</Badge>}
        >
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-[var(--adm-ink-muted)]">Host</dt>
              <dd className="adm-mono text-xs">{data.dbStatus.supabaseHost}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--adm-ink-muted)]">Tables</dt>
              <dd className="adm-mono text-xs">site_content, site_bookings, site_messages</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--adm-ink-muted)]">Cloud Bookings / Inquiries</dt>
              <dd className="adm-mono">
                {data.bookings.filter((b) => b.source === 'supabase').length} / {data.messages.filter((m) => m.source === 'supabase').length}
              </dd>
            </div>
          </dl>
          {data.dbStatus.supabase !== 'connected' && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
              <Database className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Sign in with a verified Supabase owner token and apply <code>supabase/owner_rls_policies.sql</code> to enable live cloud sync.
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export function BackupRestoreView({
  onChanged,
  onNotify,
}: {
  onChanged: () => Promise<void>;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  async function handleExport() {
    try {
      const payload = await adminApi.getBackup();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `satw-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
      onNotify('success', 'Full backup exported.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Export failed.');
    }
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Record<string, unknown>;
      await adminApi.restoreBackup(parsed);
      await onChanged();
      onNotify('success', 'Backup restored successfully.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Invalid backup file.');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Backup & Restore"
        description="Export a complete JSON snapshot of your website config, media index, bookings, and inquiries, or restore from a saved file."
      />
      <div className="grid gap-4 md:grid-cols-3">
        <Card title="Export Snapshot">
          <p className="mb-4 text-xs text-[var(--adm-ink-muted)]">Download a clean backup containing all website settings and records.</p>
          <Button onClick={handleExport} className="w-full">
            <Download className="h-4 w-4" /> Download Backup
          </Button>
        </Card>
        <Card title="Restore from JSON">
          <p className="mb-4 text-xs text-[var(--adm-ink-muted)]">Upload a previously exported backup file to restore settings.</p>
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleImport} />
          <Button variant="secondary" className="w-full" onClick={() => fileRef.current?.click()}>
            <Upload className="h-4 w-4" /> Upload & Restore
          </Button>
        </Card>
        <Card title="Reset Defaults">
          <p className="mb-4 text-xs text-[var(--adm-ink-muted)]">Restore default website copy, palettes, and navigation. Bookings stay preserved.</p>
          <Button variant="danger" className="w-full" onClick={() => setConfirmReset(true)}>
            <RotateCcw className="h-4 w-4" /> Reset Configuration
          </Button>
        </Card>
      </div>
      <ConfirmDialog
        open={confirmReset}
        title="Reset website configuration?"
        message="This resets themes, services, pricing text, navigation, and sections back to workshop defaults. Your bookings and inquiries remain untouched."
        confirmLabel="Reset Config"
        onCancel={() => setConfirmReset(false)}
        onConfirm={async () => {
          try {
            await adminApi.resetConfig();
            await onChanged();
            onNotify('success', 'Configuration reset to defaults.');
          } catch (err) {
            onNotify('error', err instanceof Error ? err.message : 'Reset failed.');
          } finally {
            setConfirmReset(false);
          }
        }}
      />
    </div>
  );
}

export function SystemLogsView({ data, onClear }: { data: BootstrapResponse; onClear: () => void }) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="System Logs"
        description="Structured audit events captured on the server."
        actions={
          <Button variant="danger" size="sm" onClick={onClear}>
            <Trash2 className="h-3.5 w-3.5" /> Clear Logs
          </Button>
        }
      />
      <Card>
        <div className="space-y-2">
          {data.activities.map((a) => (
            <div key={a.id} className="adm-mono flex flex-wrap justify-between gap-2 rounded-lg border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] px-3 py-2 text-xs">
              <span>[{a.severity.toUpperCase()}] {a.action} — {a.target} ({a.actor})</span>
              <span className="text-[var(--adm-ink-muted)]">{new Date(a.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export function ErrorMonitoringView({ data, onClear }: { data: BootstrapResponse; onClear: () => void }) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Error Monitoring"
        description="Runtime server errors captured across API routes."
        actions={
          <Button variant="danger" size="sm" onClick={onClear}>
            <Trash2 className="h-3.5 w-3.5" /> Clear Errors
          </Button>
        }
      />
      <Card>
        {data.errors.length === 0 ? (
          <EmptyState icon={<ShieldCheck className="h-8 w-8 text-emerald-500" />} title="Zero runtime errors logged" description="Everything is running cleanly." />
        ) : (
          <div className="divide-y divide-[var(--adm-line)]">
            {data.errors.map((err) => (
              <div key={err.id} className="py-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="danger">{err.route}</Badge>
                  <span className="adm-mono text-[11px] text-[var(--adm-ink-muted)]">{new Date(err.createdAt).toLocaleString()}</span>
                </div>
                <p className="adm-mono mt-1.5 text-xs text-[var(--adm-ink-soft)]">{err.message}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

export function OwnerProfileView({ config, saving, onSaveSection }: ConfigViewProps) {
  const [profile, setProfile] = useState(config.ownerProfile);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Owner Profile"
        description="Update owner display identity shown inside the Control Center."
        actions={<SaveButton saving={saving} onClick={() => onSaveSection('ownerProfile', profile)} />}
      />
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Display Name">
            <input className="adm-input" value={profile.displayName} onChange={(e) => setProfile({ ...profile, displayName: e.target.value })} />
          </Field>
          <Field label="Role Title">
            <input className="adm-input" value={profile.roleTitle} onChange={(e) => setProfile({ ...profile, roleTitle: e.target.value })} />
          </Field>
          <Field label="Contact Phone">
            <input className="adm-input" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Bio / Note">
              <textarea rows={2} className="adm-input" value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} />
            </Field>
          </div>
        </div>
      </Card>
    </div>
  );
}

export function SecuritySettingsView({ config, saving, onSaveSection }: ConfigViewProps) {
  const [sec, setSec] = useState(config.securitySettings);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security Settings"
        description="Configure session timeout, CSRF origin enforcement, and failed login monitoring."
        actions={<SaveButton saving={saving} onClick={() => onSaveSection('securitySettings', sec)} />}
      />
      <Card>
        <div className="space-y-4">
          <Field label={`Session Timeout (${sec.sessionTimeoutHours} hours)`}>
            <input
              type="range"
              min={1}
              max={72}
              value={sec.sessionTimeoutHours}
              onChange={(e) => setSec({ ...sec, sessionTimeoutHours: Number(e.target.value) })}
              className="w-full"
            />
          </Field>
          <Toggle
            checked={sec.strictOriginCheck}
            onChange={(v) => setSec({ ...sec, strictOriginCheck: v })}
            label="Strict Origin & CSRF Protection"
            description="Require custom header or matching origin on all state-changing admin requests."
          />
          <Toggle
            checked={sec.logFailedLogins}
            onChange={(v) => setSec({ ...sec, logFailedLogins: v })}
            label="Log Failed & Unauthorized Sign-Ins"
            description="Record rejected accounts and invalid tokens in Login History."
          />
          <Toggle
            checked={sec.allowEmailPasswordFallback}
            onChange={(v) => setSec({ ...sec, allowEmailPasswordFallback: v })}
            label="Allow Owner Email & Password Option"
            description="Disable once Google OAuth is active in Supabase if you want Google-only sign-in."
          />
        </div>
      </Card>
    </div>
  );
}

export function LoginHistoryView({ data, onClear }: { data: BootstrapResponse; onClear: () => void }) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Login History"
        description="Every successful owner sign-in and every blocked/unauthorized login attempt."
        actions={
          <Button variant="danger" size="sm" onClick={onClear}>
            <Trash2 className="h-3.5 w-3.5" /> Clear History
          </Button>
        }
      />
      <Card>
        {data.logins.length === 0 ? (
          <EmptyState icon={<History className="h-8 w-8" />} title="No login events recorded" description="Sign-in events appear here after authentication." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--adm-line)] text-xs text-[var(--adm-ink-muted)] uppercase">
                <tr>
                  <th className="pb-2">Result</th>
                  <th className="pb-2">Account</th>
                  <th className="pb-2">Reason</th>
                  <th className="pb-2">IP</th>
                  <th className="pb-2 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--adm-line)]">
                {data.logins.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2.5 pr-3">
                      <Badge tone={l.success ? 'success' : 'danger'}>{l.success ? 'Allowed' : 'Blocked'}</Badge>
                    </td>
                    <td className="adm-mono py-2.5 pr-3 text-xs">{l.email}</td>
                    <td className="py-2.5 pr-3 text-xs">{l.reason}</td>
                    <td className="adm-mono py-2.5 pr-3 text-xs text-[var(--adm-ink-muted)]">{l.ip}</td>
                    <td className="adm-mono py-2.5 text-right text-xs text-[var(--adm-ink-muted)]">{new Date(l.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

export function ActiveSessionsView({
  data,
  onChanged,
  onNotify,
}: {
  data: BootstrapResponse;
  onChanged: () => Promise<void>;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Active Sessions"
        description="View every active owner session and revoke any device immediately."
        actions={
          <Button
            variant="danger"
            size="sm"
            onClick={async () => {
              try {
                const res = await adminApi.revokeOtherSessions();
                await onChanged();
                onNotify('success', `Revoked ${res.removed} other session(s).`);
              } catch (err) {
                onNotify('error', err instanceof Error ? err.message : 'Failed to revoke sessions.');
              }
            }}
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out Other Devices
          </Button>
        }
      />
      <Card>
        <div className="divide-y divide-[var(--adm-line)]">
          {data.sessions.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="flex items-start gap-3">
                <Monitor className="mt-1 h-4 w-4 text-[var(--adm-accent)]" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{s.email}</span>
                    {s.isCurrent && <Badge tone="success">Current Session</Badge>}
                  </div>
                  <div className="adm-mono text-xs text-[var(--adm-ink-muted)]">
                    IP {s.ip} · Expires {new Date(s.expiresAt).toLocaleString()}
                  </div>
                  <div className="max-w-lg truncate text-[11px] text-[var(--adm-ink-muted)]">{s.userAgent}</div>
                </div>
              </div>
              {!s.isCurrent && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={async () => {
                    try {
                      await adminApi.revokeSession(s.id);
                      await onChanged();
                      onNotify('success', 'Session revoked.');
                    } catch (err) {
                      onNotify('error', err instanceof Error ? err.message : 'Revoke failed.');
                    }
                  }}
                >
                  Revoke
                </Button>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export function ChangePasswordView({ onNotify }: { onNotify: (type: 'success' | 'error' | 'info', message: string) => void }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 10) {
      onNotify('error', 'Password must be at least 10 characters long.');
      return;
    }
    if (password !== confirm) {
      onNotify('error', 'Passwords do not match.');
      return;
    }
    setSaving(true);
    try {
      await adminApi.changePassword(password);
      setPassword('');
      setConfirm('');
      onNotify('success', 'Owner account password updated in Supabase Auth.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Could not update password.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Change Password"
        description="Update your Supabase owner account password securely through the backend. (If using Google-only sign-in, manage your password inside Google Account settings.)"
      />
      <Card className="max-w-lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="New Password (min 10 characters)">
            <input type="password" required minLength={10} className="adm-input" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <Field label="Confirm New Password">
            <input type="password" required minLength={10} className="adm-input" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </Field>
          <Button type="submit" loading={saving}>
            <KeyRound className="h-4 w-4" /> Update Password
          </Button>
        </form>
      </Card>
    </div>
  );
}
