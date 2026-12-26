import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, Loader2, Save, X } from 'lucide-react';

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="adm-display text-2xl font-bold tracking-tight text-[var(--adm-ink)] sm:text-[1.75rem]">
          {title}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[var(--adm-ink-muted)]">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Card({
  title,
  subtitle,
  action,
  className = '',
  children,
}: {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`adm-card p-5 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div>
            {title && <h2 className="adm-display text-base font-semibold text-[var(--adm-ink)]">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-[var(--adm-ink-muted)]">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md';
  loading?: boolean;
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';
  const sz = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm';
  const vars = {
    primary: 'bg-[var(--adm-accent)] text-white hover:bg-[var(--adm-accent-hover)] shadow-sm',
    secondary:
      'bg-[var(--adm-surface-solid)] text-[var(--adm-ink)] border border-[var(--adm-line)] hover:border-[var(--adm-accent)]',
    danger: 'bg-red-600/10 text-red-600 border border-red-600/25 hover:bg-red-600 hover:text-white',
    ghost: 'text-[var(--adm-ink-soft)] hover:bg-[var(--adm-bg-alt)]',
  };
  return (
    <button className={`${base} ${sz} ${vars[variant]} ${className}`} disabled={loading || props.disabled} {...props}>
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      {children}
    </button>
  );
}

export function SaveButton({ saving, onClick, label = 'Save Changes' }: { saving: boolean; onClick: () => void; label?: string }) {
  return (
    <Button variant="primary" loading={saving} onClick={onClick} type="button">
      {!saving && <Save className="h-4 w-4" />}
      {saving ? 'Saving…' : label}
    </Button>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-semibold tracking-wide text-[var(--adm-ink-soft)] uppercase">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-[var(--adm-ink-muted)]">{hint}</span>}
    </label>
  );
}

export function Badge({
  tone = 'neutral',
  children,
}: {
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'accent';
  children: ReactNode;
}) {
  const tones = {
    neutral: 'bg-[var(--adm-bg-alt)] text-[var(--adm-ink-soft)] border-[var(--adm-line)]',
    success: 'bg-emerald-500/12 text-emerald-700 border-emerald-500/25',
    warning: 'bg-amber-500/12 text-amber-700 border-amber-500/25',
    danger: 'bg-red-500/12 text-red-700 border-red-500/25',
    accent: 'bg-[var(--adm-accent-soft)] text-[var(--adm-accent)] border-[var(--adm-accent)]/25',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled = false,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-[var(--adm-line)] bg-[var(--adm-surface-solid)] px-3.5 py-3">
      <div>
        <div className="text-sm font-semibold text-[var(--adm-ink)]">{label}</div>
        {description && <div className="mt-0.5 text-xs text-[var(--adm-ink-muted)]">{description}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition cursor-pointer disabled:opacity-50 ${
          checked ? 'bg-[var(--adm-accent)]' : 'bg-[var(--adm-line)]'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--adm-line)] bg-[var(--adm-bg-alt)]/45 px-6 py-12 text-center">
      {icon && <div className="mb-3 text-[var(--adm-ink-muted)]">{icon}</div>}
      <h3 className="adm-display text-base font-semibold text-[var(--adm-ink)]">{title}</h3>
      <p className="mt-1 max-w-md text-xs text-[var(--adm-ink-muted)]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = true,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
      <div className="adm-card w-full max-w-md bg-[var(--adm-surface-solid)] p-6 shadow-2xl">
        <div className="flex items-start gap-3">
          <div className={`rounded-xl p-2 ${danger ? 'bg-red-500/12 text-red-600' : 'bg-[var(--adm-accent-soft)] text-[var(--adm-accent)]'}`}>
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h3 className="adm-display text-lg font-bold text-[var(--adm-ink)]">{title}</h3>
            <p className="mt-1 text-sm text-[var(--adm-ink-muted)]">{message}</p>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ToastBar({
  toast,
  onDismiss,
}: {
  toast: { type: 'success' | 'error' | 'info'; message: string } | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;
  const Icon = toast.type === 'success' ? CheckCircle2 : toast.type === 'error' ? AlertTriangle : Info;
  const color =
    toast.type === 'success'
      ? 'border-emerald-500/35 bg-emerald-950/95 text-emerald-50'
      : toast.type === 'error'
        ? 'border-red-500/40 bg-red-950/95 text-red-50'
        : 'border-white/20 bg-neutral-900/95 text-white';
  return (
    <div className="fixed right-4 bottom-4 z-[60] max-w-sm">
      <div className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-md ${color}`}>
        <Icon className="h-4 w-4 shrink-0" />
        <span className="flex-1">{toast.message}</span>
        <button type="button" onClick={onDismiss} className="opacity-70 hover:opacity-100 cursor-pointer" aria-label="Dismiss notification">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function safeImageSrc(url: string | undefined, fallback = '/logo-3d-hd.png'): string {
  const s = String(url || '').trim();
  if (!s) return fallback;
  if (s.startsWith('/') && !s.startsWith('//')) return s;
  try {
    const u = new URL(s);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.href;
  } catch {
    return fallback;
  }
  return fallback;
}
