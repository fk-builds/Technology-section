import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, KeyRound, Loader2, LockKeyhole, ShieldAlert, ShieldCheck, Sparkles } from 'lucide-react';
import { adminApi, getSupabaseClient, type AuthConfigResponse, type AuthSessionSummary } from '../api.ts';
import type { SiteCmsConfig } from '../types.ts';
import { Button, Field } from './ui.tsx';

export function LoginScreen({
  onAuthenticated,
}: {
  onAuthenticated: (session: AuthSessionSummary, ownerProfile: SiteCmsConfig['ownerProfile']) => void;
}) {
  const [authConfig, setAuthConfig] = useState<AuthConfigResponse | null>(null);
  const [demoUser, setDemoUser] = useState('@admin');
  const [demoPass, setDemoPass] = useState('Admin123');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingOAuth, setCheckingOAuth] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAdvancedAuth, setShowAdvancedAuth] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const cfg = await adminApi.getAuthConfig();
        if (!active) return;
        setAuthConfig(cfg);
        // Only auto-resume OAuth session if user actually returned from OAuth
        const sb = getSupabaseClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
        if (sb && (window.location.hash.includes('access_token') || window.location.search.includes('code='))) {
          const { data } = await sb.auth.getSession();
          const token = data.session?.access_token;
          if (token) {
            try {
              const res = await adminApi.createSession(token);
              if (!active) return;
              onAuthenticated(res.session, res.ownerProfile);
              return;
            } catch (err) {
              await sb.auth.signOut().catch(() => {});
              if (!active) return;
              setError(err instanceof Error ? err.message : 'Access Denied.');
            }
          }
        }
      } catch {
        // Demo login still works even if remote OAuth config check fails
      } finally {
        if (active) setCheckingOAuth(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [onAuthenticated]);

  async function handleDemoLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await adminApi.demoLogin(demoUser.trim(), demoPass);
      onAuthenticated(res.session, res.ownerProfile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in with demo credentials.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError(null);
    if (!authConfig) return;
    const sb = getSupabaseClient(authConfig.supabaseUrl, authConfig.supabaseAnonKey);
    if (!sb) {
      setError('Google auth library is still loading. Please try again.');
      return;
    }
    setLoading(true);
    try {
      const { error: oauthErr } = await sb.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/admin`,
          queryParams: { prompt: 'select_account' },
        },
      });
      if (oauthErr) setError(oauthErr.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start Google sign-in.');
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!authConfig) return;
    const sb = getSupabaseClient(authConfig.supabaseUrl, authConfig.supabaseAnonKey);
    if (!sb) {
      setError('Supabase library is unavailable.');
      return;
    }
    setLoading(true);
    try {
      const { data, error: signErr } = await sb.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signErr || !data.session?.access_token) {
        setError(signErr?.message || 'Invalid email or password.');
        return;
      }
      try {
        const res = await adminApi.createSession(data.session.access_token);
        onAuthenticated(res.session, res.ownerProfile);
      } catch (serverErr) {
        await sb.auth.signOut().catch(() => {});
        setError(serverErr instanceof Error ? serverErr.message : 'Access Denied.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080a0f] p-4 text-white">
      <div className="pointer-events-none absolute -top-36 -left-32 h-[440px] w-[440px] rounded-full bg-[#d9381e]/28 blur-[130px]" />
      <div className="pointer-events-none absolute -right-32 -bottom-36 h-[460px] w-[460px] rounded-full bg-[#2563eb]/22 blur-[140px]" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff5a36]/12 blur-[120px]" />

      <div className="adm-view-enter relative w-full max-w-md rounded-[28px] border border-white/18 bg-white/[0.06] p-7 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.28)] backdrop-blur-[42px] saturate-150 sm:p-8">
        <div className="mb-6 flex items-center gap-3.5">
          <img
            src="/logo-3d-hd.png"
            alt="Shehzad Auto Tuning Workshop"
            className="adm-icon-3d h-16 w-16 shrink-0"
          />
          <div>
            <div className="adm-display text-lg font-bold tracking-tight text-white">
              Shehzad Auto Tuning Workshop
            </div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-300">
              <LockKeyhole className="h-3.5 w-3.5 text-[#ff5a36]" />
              Control Center
            </div>
          </div>
        </div>

        <h1 className="adm-display text-2xl font-bold tracking-tight text-white">Admin Sign In</h1>
        <p className="mt-1.5 text-sm text-neutral-400">
          Use the demo credentials below to manage tuning, services, pricing, and website design.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-500/40 bg-red-500/12 p-3.5 text-sm text-red-100"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {checkingOAuth ? (
          <div className="mt-8 flex items-center justify-center gap-2 py-8 text-sm text-neutral-400">
            <Loader2 className="h-4 w-4 animate-spin text-[#ff5a36]" />
            Loading Admin Panel…
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            <form onSubmit={handleDemoLogin} className="space-y-3.5">
              <div className="flex items-center gap-2 rounded-xl border border-[#ff5a36]/30 bg-[#ff5a36]/10 px-3 py-2 text-xs text-orange-100">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#ff7352]" />
                <span>
                  Demo Login — <strong className="font-semibold text-white">@admin</strong> / <strong className="font-semibold text-white">Admin123</strong>
                </span>
              </div>

              <Field label="Username">
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={demoUser}
                  onChange={(e) => setDemoUser(e.target.value)}
                  placeholder="@admin"
                  className="w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-[#ff5a36] focus:outline-none"
                />
              </Field>
              <Field label="Password">
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={demoPass}
                  onChange={(e) => setDemoPass(e.target.value)}
                  placeholder="Admin123"
                  className="w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-[#ff5a36] focus:outline-none"
                />
              </Field>
              <Button type="submit" loading={loading} className="w-full py-2.5">
                Enter Admin Dashboard
              </Button>
            </form>

            <div className="border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => setShowAdvancedAuth((v) => !v)}
                className="flex w-full cursor-pointer items-center justify-between text-xs font-medium text-neutral-400 transition hover:text-white"
              >
                <span>Use Google OAuth / Supabase Account</span>
                {showAdvancedAuth ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>

              {showAdvancedAuth && (
                <div className="mt-4 space-y-4">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleGoogleLogin}
                    className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-neutral-900 shadow-md transition hover:bg-neutral-100 disabled:opacity-60"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                      <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                    </svg>
                    Continue with Google (Owner Gmail)
                  </button>

                  {authConfig?.allowEmailPasswordFallback !== false && (
                    <form onSubmit={handlePasswordLogin} className="space-y-3">
                      <Field label="Owner Email">
                        <input
                          type="email"
                          required
                          autoComplete="username"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="h8426479@gmail.com"
                          className="w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2 text-sm text-white placeholder:text-neutral-500 focus:border-[#ff5a36] focus:outline-none"
                        />
                      </Field>
                      <Field label="Supabase Password">
                        <input
                          type="password"
                          required
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter account password"
                          className="w-full rounded-xl border border-white/15 bg-black/35 px-3.5 py-2 text-sm text-white placeholder:text-neutral-500 focus:border-[#ff5a36] focus:outline-none"
                        />
                      </Field>
                      <Button type="submit" variant="secondary" loading={loading} className="w-full border-white/15 bg-white/10 text-white hover:bg-white/15">
                        <KeyRound className="h-4 w-4" />
                        Sign in with Supabase
                      </Button>
                    </form>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/8 px-3 py-2 text-xs text-emerald-200">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
              Server-verified session cookie · All admin API endpoints stay protected.
            </div>
          </div>
        )}

        <div className="mt-6 border-t border-white/10 pt-4">
          <a
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to live website
          </a>
        </div>
      </div>
    </div>
  );
}
