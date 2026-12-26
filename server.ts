import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response, type NextFunction } from 'express';
import {
  UPLOAD_DIR,
  createDefaultConfig,
  createDefaultMedia,
  getPublicConfig,
  getSessionSecret,
  loadStore,
  logActivity,
  logError,
  pushNotification,
  saveStore,
  type AdminStoreData,
  type AnalyticsEventRecord,
  type StoredSession,
} from './server/store.ts';
import type {
  AnalyticsSummary,
  BookingEntry,
  ColorPalette,
  IntegrationItem,
  MessageEntry,
  SiteCmsConfig,
} from './src/admin/types.ts';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const ROOT_DIR = process.cwd();
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.resolve(ROOT_DIR, 'public');

const OWNER_EMAIL = String(process.env.OWNER_EMAIL || 'h8426479@gmail.com').trim().toLowerCase();
const DEMO_ADMIN_USER = String(process.env.DEMO_ADMIN_USER || '@admin').trim().toLowerCase();
const DEMO_ADMIN_PASSWORD = String(process.env.DEMO_ADMIN_PASSWORD || 'Admin123');
const SUPABASE_URL = String(process.env.SUPABASE_URL || 'https://ofbqnflccqqaskryytct.supabase.co').trim().replace(/\/+$/, '');
const SUPABASE_ANON_KEY = String(process.env.SUPABASE_ANON_KEY || 'sb_publishable_sYdTIMI4X7j9alI6PDxWOg_rSl_chMA').trim();
const SESSION_COOKIE = 'satw_owner_sid';
const ACCESS_DENIED_MESSAGE = 'Access Denied. This administration panel is restricted to the authorized website owner.';

function isAuthorizedAdminEmail(email: string): boolean {
  const e = String(email || '').trim().toLowerCase();
  return e === OWNER_EMAIL || e === DEMO_ADMIN_USER;
}

function timingSafeEqualsStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

// Ensure session secret helper is initialized once at boot
getSessionSecret();

interface AuthRequest extends Request {
  ownerSession?: StoredSession;
  rawSessionToken?: string;
}

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '6mb' }));

// Security response headers (avoid X-Frame-Options so preview iframe works cleanly)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=()');
  next();
});

function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const pair of header.split(';')) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const k = pair.slice(0, idx).trim();
    const v = pair.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function getClientIp(req: Request): string {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim().slice(0, 64);
  }
  return String(req.socket.remoteAddress || 'unknown').slice(0, 64);
}

function isHttpsRequest(req: Request): boolean {
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  return req.secure || proto === 'https';
}

function setSessionCookie(req: Request, res: Response, token: string, maxAgeSeconds: number): void {
  const secure = isHttpsRequest(req);
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${Math.max(60, Math.floor(maxAgeSeconds))}`,
  ];
  if (secure) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: Request, res: Response): void {
  const secure = isHttpsRequest(req);
  const parts = [
    `${SESSION_COOKIE}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
  ];
  if (secure) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return '***';
  const head = local.slice(0, Math.min(2, local.length));
  return `${head}${'*'.repeat(Math.max(3, local.length - head.length))}@${domain}`;
}

function safeHex(val: unknown, fallback: string): string {
  const s = String(val || '').trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(s) ? s : fallback;
}

function safeUrl(val: unknown, fallback = ''): string {
  const s = String(val || '').trim();
  if (!s) return fallback;
  if (s.startsWith('/') && !s.startsWith('//')) return s;
  if (/^(tel:[0-9+\-\s()]+|mailto:[^\s@]+@[^\s@]+\.[^\s@]+)$/i.test(s)) return s;
  try {
    const u = new URL(s);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.href;
  } catch {
    return fallback;
  }
  return fallback;
}

function classifySource(referrer: string): string {
  const ref = String(referrer || '').trim().toLowerCase();
  if (!ref) return 'Direct';
  try {
    const host = new URL(ref).hostname.toLowerCase();
    if (host.includes('google.')) return 'Google';
    if (host.includes('bing.') || host.includes('yahoo.') || host.includes('duckduckgo.')) return 'Search';
    if (host.includes('instagram.') || host.includes('facebook.') || host.includes('fb.') || host.includes('tiktok.') || host.includes('youtube.') || host.includes('whatsapp.') || host.includes('wa.me')) {
      return 'Social';
    }
    return 'Referral';
  } catch {
    return 'Referral';
  }
}

function sanitizePath(raw: unknown): string {
  const s = String(raw || '/').split('?')[0].split('#')[0].trim();
  if (!s.startsWith('/')) return '/';
  return s.replace(/\/{2,}/g, '/').slice(0, 120) || '/';
}

// Simple in-memory rate limiter for analytics & auth
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

function pruneExpiredSessions(store: AdminStoreData): boolean {
  const now = Date.now();
  const before = store.sessions.length;
  store.sessions = store.sessions.filter((s) => {
    const exp = Date.parse(s.expiresAt);
    return Number.isFinite(exp) && exp > now;
  });
  return store.sessions.length !== before;
}

function extractSessionToken(req: Request): string {
  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth.startsWith('Bearer ')) {
    const bearer = auth.slice(7).trim();
    if (bearer) return bearer;
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[SESSION_COOKIE] || '';
}

function isOriginAllowed(req: Request): boolean {
  const requestedWith = String(req.headers['x-requested-with'] || '').toLowerCase();
  if (requestedWith === 'satw-admin') return true;
  const origin = String(req.headers.origin || '').trim();
  if (!origin) return false;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const expectedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().toLowerCase();
    return Boolean(expectedHost && originHost === expectedHost);
  } catch {
    return false;
  }
}

function verifyCsrf(req: Request, res: Response, next: NextFunction): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }
  const store = loadStore();
  if (store.config.securitySettings.strictOriginCheck && !isOriginAllowed(req)) {
    res.status(403).json({ error: 'Blocked cross-origin request. Please reload the Admin Panel.' });
    return;
  }
  next();
}

function requireOwnerAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  const token = extractSessionToken(req);
  if (!token || token.length < 24) {
    res.status(401).json({ error: 'Authentication required. Please sign in as the authorized owner.' });
    return;
  }
  const store = loadStore();
  const pruned = pruneExpiredSessions(store);
  const tokenHash = hashToken(token);
  const session = store.sessions.find((s) => s.tokenHash === tokenHash);
  if (!session) {
    if (pruned) saveStore(store);
    res.status(401).json({ error: 'Session expired or revoked. Please sign in again.' });
    return;
  }
  if (!isAuthorizedAdminEmail(session.email)) {
    store.sessions = store.sessions.filter((s) => s.tokenHash !== tokenHash);
    saveStore(store);
    res.status(403).json({ error: ACCESS_DENIED_MESSAGE });
    return;
  }
  session.lastActiveAt = new Date().toISOString();
  req.ownerSession = session;
  req.rawSessionToken = token;
  if (pruned) saveStore(store);
  next();
}

async function verifySupabaseAccessToken(accessToken: string): Promise<{ email: string; emailVerified: boolean; id: string } | null> {
  if (!accessToken || accessToken.length < 20) return null;
  try {
    const resp = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      method: 'GET',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      id?: string;
      email?: string;
      email_confirmed_at?: string | null;
      user_metadata?: { email_verified?: boolean };
    };
    if (!data?.email || !data?.id) return null;
    return {
      id: data.id,
      email: String(data.email).trim().toLowerCase(),
      emailVerified: Boolean(data.email_confirmed_at || data.user_metadata?.email_verified),
    };
  } catch {
    return null;
  }
}

async function supabaseRest(
  accessToken: string | undefined,
  method: string,
  pathAndQuery: string,
  body?: unknown,
): Promise<{ ok: boolean; status: number; data: unknown }> {
  if (!accessToken) return { ok: false, status: 401, data: null };
  try {
    const headers: Record<string, string> = {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    };
    if (method === 'POST' || method === 'PATCH') {
      headers.Prefer = 'return=representation';
    }
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/${pathAndQuery}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await resp.text();
    let parsed: unknown = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = text;
    }
    return { ok: resp.ok, status: resp.status, data: parsed };
  } catch (err) {
    return { ok: false, status: 0, data: String(err) };
  }
}

function buildLegacyContentFromConfig(config: SiteCmsConfig): Record<string, unknown> {
  const b = config.brand;
  const pkgs = config.pricing;
  const out: Record<string, unknown> = {
    brand_top: b.shortName || b.name,
    brand_sub: 'Auto Tuning Workshop',
    c_email: b.email,
    c_addr: b.address,
    c_hours: b.hours,
    m1_phone: b.phone1,
    m2_phone: b.phone2,
    m1_wa: b.wa1,
    m2_wa: b.wa2,
    map_link: b.mapUrl,
    foot_tagline: b.tagline,
    gallery: config.gallery.map((g) => g.src).filter(Boolean),
    reviews: config.testimonials.map((r) => ({
      name: r.name,
      quote: r.quote,
      source_type: 'workshop-provided',
      source_label: r.source,
      avatar_url: r.avatar,
    })),
  };
  pkgs.slice(0, 3).forEach((pkg, idx) => {
    const n = idx + 1;
    out[`pkg${n}_t`] = pkg.title;
    out[`pkg${n}_price`] = pkg.price;
    out[`pkg${n}_per`] = pkg.per;
    out[`pkg${n}_f`] = (pkg.features || []).join('\n');
  });
  config.specialists.slice(0, 2).forEach((sp, idx) => {
    const n = idx + 1;
    out[`m${n}_name`] = sp.name;
    out[`m${n}_role`] = sp.role;
    out[`m${n}_bio`] = sp.bio;
    out[`m${n}_image`] = sp.img;
  });
  for (const s of config.socials) {
    if (s.id === 'instagram') out.ig_link = s.url;
    if (s.id === 'facebook') out.fb_link = s.url;
    if (s.id === 'youtube') out.yt_link = s.url;
    if (s.id === 'tiktok') out.tt_link = s.url;
  }
  return out;
}

function buildIntegrations(config: SiteCmsConfig): IntegrationItem[] {
  const hasMapsKey = Boolean((process.env.VITE_GOOGLE_MAPS_API_KEY || '').trim());
  const smtpReady = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
  return [
    {
      id: 'supabase',
      name: 'Supabase Auth & Database',
      status: 'connected',
      detail: `Endpoint configured (${new URL(SUPABASE_URL).hostname}). Apply owner RLS SQL & enable Google provider in Supabase Dashboard.`,
    },
    {
      id: 'google-oauth',
      name: 'Google OAuth (Owner Sign-In)',
      status: 'requires_setup',
      detail: `Enable Google Provider inside Supabase Authentication → Providers and whitelist your app's /admin redirect URL for ${maskEmail(OWNER_EMAIL)}.`,
    },
    {
      id: 'google-maps',
      name: 'Google Maps 3D Platform',
      status: hasMapsKey ? 'connected' : 'requires_setup',
      detail: hasMapsKey
        ? 'API key loaded on server and served securely to /gmp-config.js.'
        : 'Add VITE_GOOGLE_MAPS_API_KEY in environment secrets to enable live 3D map tiles.',
    },
    {
      id: 'analytics',
      name: 'First-Party Analytics Beacon',
      status: config.general.analyticsEnabled ? 'local_active' : 'requires_setup',
      detail: config.general.analyticsEnabled
        ? 'Real page views, referrers, devices, and conversions are stored locally on the server.'
        : 'Analytics collection is currently paused in General Settings.',
    },
    {
      id: 'smtp',
      name: 'SMTP Email Notifications',
      status: smtpReady ? 'connected' : 'requires_setup',
      detail: smtpReady
        ? `SMTP configured via ${process.env.SMTP_HOST}.`
        : 'Configure SMTP_HOST, SMTP_USER, SMTP_PASS in server secrets to send automatic booking email alerts.',
      configurable: true,
    },
  ];
}

function enforceProtectedComponents(config: SiteCmsConfig): SiteCmsConfig {
  const protectedIds = new Set(['cmp-wallet', 'cmp-receipt']);
  config.components = (config.components || []).map((c) => {
    if (protectedIds.has(c.id)) {
      return { ...c, enabled: true, protected: true };
    }
    return c;
  });
  return config;
}

function sanitizePalette(p: Partial<ColorPalette>, fallbackId: string): ColorPalette {
  return {
    id: String(p.id || fallbackId).toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 48) || fallbackId,
    name: String(p.name || 'Custom Palette').trim().slice(0, 60),
    description: String(p.description || '').trim().slice(0, 160),
    mode: p.mode === 'dark' ? 'dark' : 'light',
    builtIn: Boolean(p.builtIn),
    bg: safeHex(p.bg, '#f4f2ee'),
    bgAlt: safeHex(p.bgAlt, '#ebe7df'),
    surface: safeHex(p.surface, '#ffffff'),
    ink: safeHex(p.ink, '#121316'),
    inkSoft: safeHex(p.inkSoft, '#3a3c42'),
    inkMuted: safeHex(p.inkMuted, '#666870'),
    line: safeHex(p.line, '#dedad2'),
    accent: safeHex(p.accent, '#d9381e'),
    notchBg: safeHex(p.notchBg, '#101114'),
    footerBg: safeHex(p.footerBg, '#111214'),
    wave: safeHex(p.wave, '#ff5a36'),
  };
}

function detectImageExtension(buffer: Buffer): string | null {
  if (buffer.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return 'png';
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';
  // GIF: GIF87a / GIF89a
  if (buffer.slice(0, 3).toString('ascii') === 'GIF') return 'gif';
  // WEBP: RIFF....WEBP
  if (buffer.slice(0, 4).toString('ascii') === 'RIFF' && buffer.slice(8, 12).toString('ascii') === 'WEBP') return 'webp';
  return null;
}

// ---------- Serve dynamic /gmp-config.js ----------
app.get('/gmp-config.js', (_req, res) => {
  const mapsApiKey = process.env.VITE_GOOGLE_MAPS_API_KEY || '';
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(`window.__GMP_CONFIG__ = ${JSON.stringify({ apiKey: mapsApiKey })};\n`);
});

// ---------- Safely serve uploaded media ----------
const UPLOAD_MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

app.get('/uploads/:filename', (req, res) => {
  const safeName = path.basename(String(req.params.filename || ''));
  if (!safeName || safeName !== req.params.filename || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
    res.status(400).end('Invalid filename');
    return;
  }
  const ext = path.extname(safeName).toLowerCase();
  const mime = UPLOAD_MIME[ext];
  if (!mime) {
    res.status(404).end('Not found');
    return;
  }
  const resolved = path.resolve(UPLOAD_DIR, safeName);
  const baseWithSep = path.resolve(UPLOAD_DIR) + path.sep;
  if (!resolved.startsWith(baseWithSep) || !fs.existsSync(resolved)) {
    res.status(404).end('Not found');
    return;
  }
  res.setHeader('Content-Type', mime);
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.sendFile(resolved);
});

// ---------- Public API ----------
app.get('/api/health', (_req, res) => {
  const store = loadStore();
  res.json({
    ok: true,
    siteStatus: store.config.general.siteStatus,
    serverStore: 'ready',
    supabaseConfigured: Boolean(SUPABASE_URL),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/public/site-config', (_req, res) => {
  const store = loadStore();
  res.setHeader('Cache-Control', 'no-store');
  res.json(getPublicConfig(store.config));
});

app.post('/api/analytics/event', (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(`analytics:${ip}`, 90, 60_000)) {
    res.status(429).json({ ok: false });
    return;
  }
  const store = loadStore();
  if (!store.config.general.analyticsEnabled) {
    res.json({ ok: true, skipped: true });
    return;
  }
  const body = req.body as Record<string, unknown>;
  const type = body?.type === 'conversion' || body?.type === 'click' ? body.type : 'pageview';
  const rawPath = sanitizePath(body?.path);
  // Skip tracking admin panel visits inside public analytics
  if (rawPath === '/admin' || rawPath.startsWith('/admin/') || rawPath === '/admin.html') {
    res.json({ ok: true, skipped: true });
    return;
  }
  const visitorId = String(body?.visitorId || 'anon').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || 'anon';
  const referrer = String(body?.referrer || '').slice(0, 240);
  const deviceRaw = String(body?.device || '').toLowerCase();
  const device: AnalyticsEventRecord['device'] =
    deviceRaw === 'mobile' ? 'mobile' : deviceRaw === 'tablet' ? 'tablet' : 'desktop';
  const event: AnalyticsEventRecord = {
    id: `ev-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    type,
    path: rawPath,
    visitorId,
    referrer,
    source: classifySource(referrer),
    device,
    label: body?.label ? String(body.label).slice(0, 80) : undefined,
    createdAt: new Date().toISOString(),
  };
  store.analytics.push(event);
  if (store.analytics.length > 10_000) {
    store.analytics.splice(0, store.analytics.length - 10_000);
  }
  saveStore(store);
  res.json({ ok: true });
});

app.post('/api/public/submit', (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(`submit:${ip}`, 15, 60_000)) {
    res.status(429).json({ error: 'Too many requests. Please wait a minute or call the workshop.' });
    return;
  }
  const body = req.body as Record<string, unknown>;
  const kind = body?.kind === 'booking' ? 'booking' : body?.kind === 'contact' ? 'contact' : null;
  if (!kind) {
    res.status(400).json({ error: 'Invalid submission type.' });
    return;
  }
  const customerName = String(body?.customer_name || '').trim().slice(0, 120);
  const phone = String(body?.phone || '').trim().slice(0, 32);
  if (customerName.length < 2 || phone.length < 7) {
    res.status(400).json({ error: 'Please provide your name and a valid phone number.' });
    return;
  }
  const store = loadStore();
  const now = new Date().toISOString();

  if (kind === 'booking') {
    const entry: BookingEntry = {
      id: `bk-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      customer_name: customerName,
      phone,
      package_name: String(body?.package_name || 'Workshop appointment').trim().slice(0, 120),
      preferred_date: body?.preferred_date ? String(body.preferred_date).slice(0, 32) : null,
      preferred_time: body?.preferred_time ? String(body.preferred_time).slice(0, 32) : null,
      notes: body?.notes ? String(body.notes).slice(0, 2000) : null,
      status: 'new',
      created_at: now,
      source: 'local',
    };
    store.bookings.unshift(entry);
    if (store.bookings.length > 500) store.bookings.length = 500;
    store.analytics.push({
      id: `ev-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      type: 'conversion',
      path: sanitizePath(body?.path || '/book-appointment'),
      visitorId: String(body?.visitorId || 'form').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || 'form',
      referrer: '',
      source: 'Direct',
      device: 'desktop',
      label: 'booking',
      createdAt: now,
    });
    logActivity(store, 'visitor', 'New booking request', `${entry.customer_name} · ${entry.package_name}`, 'success');
    pushNotification(store, 'New Booking Request', `${entry.customer_name} (${entry.phone}) requested ${entry.package_name}.`, 'booking');
    saveStore(store);
    res.json({ ok: true, id: entry.id });
    return;
  }

  const messageText = String(body?.message || '').trim().slice(0, 5000);
  if (!messageText) {
    res.status(400).json({ error: 'Please enter a message.' });
    return;
  }
  const msgEntry: MessageEntry = {
    id: `msg-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    customer_name: customerName,
    phone: phone || null,
    email: body?.email ? String(body.email).trim().slice(0, 254) : null,
    subject: body?.subject ? String(body.subject).trim().slice(0, 140) : null,
    message: messageText,
    status: 'new',
    created_at: now,
    source: 'local',
  };
  store.messages.unshift(msgEntry);
  if (store.messages.length > 500) store.messages.length = 500;
  store.analytics.push({
    id: `ev-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    type: 'conversion',
    path: sanitizePath(body?.path || '/contact/'),
    visitorId: String(body?.visitorId || 'form').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || 'form',
    referrer: '',
    source: 'Direct',
    device: 'desktop',
    label: 'inquiry',
    createdAt: now,
  });
  logActivity(store, 'visitor', 'New customer inquiry', `${msgEntry.customer_name}`, 'info');
  pushNotification(store, 'New Customer Inquiry', `${msgEntry.customer_name} sent a message: ${messageText.slice(0, 90)}`, 'inquiry');
  saveStore(store);
  res.json({ ok: true, id: msgEntry.id });
});

// ---------- Admin Auth Endpoints ----------
app.get('/api/admin/auth/config', (_req, res) => {
  const store = loadStore();
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    ownerEmailMasked: maskEmail(OWNER_EMAIL),
    supabaseUrl: SUPABASE_URL,
    supabaseAnonKey: SUPABASE_ANON_KEY,
    sessionTimeoutHours: store.config.securitySettings.sessionTimeoutHours,
    allowEmailPasswordFallback: store.config.securitySettings.allowEmailPasswordFallback,
  });
});

app.get('/api/admin/auth/me', (req: AuthRequest, res) => {
  const token = extractSessionToken(req);
  if (!token) {
    res.json({ authenticated: false });
    return;
  }
  const store = loadStore();
  const pruned = pruneExpiredSessions(store);
  const session = store.sessions.find((s) => s.tokenHash === hashToken(token));
  if (!session || !isAuthorizedAdminEmail(session.email)) {
    if (pruned) saveStore(store);
    clearSessionCookie(req, res);
    res.json({ authenticated: false });
    return;
  }
  if (pruned) saveStore(store);
  res.json({
    authenticated: true,
    session: {
      id: session.id,
      email: session.email,
      ip: session.ip,
      createdAt: session.createdAt,
      expiresAt: session.expiresAt,
      hasSupabaseSync: Boolean(session.supabaseAccessToken),
    },
    ownerProfile: store.config.ownerProfile,
  });
});

app.post('/api/admin/auth/session', verifyCsrf, async (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(`auth:${ip}`, 20, 10 * 60_000)) {
    res.status(429).json({ error: 'Too many sign-in attempts. Please wait a few minutes.' });
    return;
  }
  const accessToken = String((req.body as { accessToken?: string })?.accessToken || '').trim();
  if (!accessToken) {
    res.status(400).json({ error: 'Missing authentication token.' });
    return;
  }

  const store = loadStore();
  const verified = await verifySupabaseAccessToken(accessToken);
  const userAgent = String(req.headers['user-agent'] || '').slice(0, 180);
  const now = new Date().toISOString();

  if (!verified) {
    if (store.config.securitySettings.logFailedLogins) {
      store.logins.unshift({
        id: `log-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        email: 'unverified',
        success: false,
        reason: 'Invalid or expired authentication token',
        ip,
        userAgent,
        createdAt: now,
      });
      if (store.logins.length > 200) store.logins.length = 200;
      saveStore(store);
    }
    res.status(401).json({ error: 'Could not verify your Google or email sign-in token. Please try again.' });
    return;
  }

  if (verified.email !== OWNER_EMAIL) {
    store.logins.unshift({
      id: `log-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      email: verified.email,
      success: false,
      reason: 'Unauthorized account rejected',
      ip,
      userAgent,
      createdAt: now,
    });
    if (store.logins.length > 200) store.logins.length = 200;
    logActivity(store, verified.email, 'Unauthorized login blocked', `IP ${ip}`, 'danger');
    pushNotification(store, 'Unauthorized Login Blocked', `${verified.email} attempted to access the Owner Admin Panel from ${ip}.`, 'security');
    saveStore(store);
    res.status(403).json({ error: ACCESS_DENIED_MESSAGE });
    return;
  }

  // Enforce verified email on owner login
  if (!verified.emailVerified) {
    res.status(403).json({ error: 'Please verify your Gmail address before accessing the Owner Admin Panel.' });
    return;
  }

  pruneExpiredSessions(store);
  const timeoutHours = Math.max(1, Math.min(72, Number(store.config.securitySettings.sessionTimeoutHours) || 12));
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + timeoutHours * 3600_000).toISOString();
  const session: StoredSession = {
    tokenHash: hashToken(rawToken),
    id: `sid-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    email: verified.email,
    supabaseAccessToken: accessToken,
    ip,
    userAgent,
    createdAt: now,
    lastActiveAt: now,
    expiresAt,
  };
  store.sessions.unshift(session);
  if (store.sessions.length > 25) store.sessions.length = 25;

  store.logins.unshift({
    id: `log-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    email: verified.email,
    success: true,
    reason: 'Owner session verified',
    ip,
    userAgent,
    createdAt: now,
  });
  if (store.logins.length > 200) store.logins.length = 200;
  logActivity(store, verified.email, 'Owner signed in', `Session ${session.id}`, 'success');
  saveStore(store);

  setSessionCookie(req, res, rawToken, timeoutHours * 3600);
  res.json({
    ok: true,
    session: {
      id: session.id,
      email: session.email,
      ip: session.ip,
      createdAt: session.createdAt,
      expiresAt: session.expiresAt,
      hasSupabaseSync: true,
    },
    ownerProfile: store.config.ownerProfile,
  });
});

app.post('/api/admin/auth/demo', verifyCsrf, (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(`demo-auth:${ip}`, 25, 10 * 60_000)) {
    res.status(429).json({ error: 'Too many sign-in attempts. Please wait a few minutes.' });
    return;
  }
  const body = (req.body || {}) as { username?: string; password?: string };
  const username = String(body.username || '').trim().toLowerCase();
  const password = String(body.password || '');
  const store = loadStore();
  const userAgent = String(req.headers['user-agent'] || '').slice(0, 180);
  const now = new Date().toISOString();

  const userOk = timingSafeEqualsStr(username, DEMO_ADMIN_USER);
  const passOk = timingSafeEqualsStr(password, DEMO_ADMIN_PASSWORD);

  if (!userOk || !passOk) {
    if (store.config.securitySettings.logFailedLogins) {
      store.logins.unshift({
        id: `log-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        email: username || 'unknown',
        success: false,
        reason: 'Invalid demo admin credentials',
        ip,
        userAgent,
        createdAt: now,
      });
      if (store.logins.length > 200) store.logins.length = 200;
      saveStore(store);
    }
    res.status(401).json({ error: 'Invalid username or password. Use @admin and Admin123.' });
    return;
  }

  pruneExpiredSessions(store);
  const timeoutHours = Math.max(1, Math.min(72, Number(store.config.securitySettings.sessionTimeoutHours) || 12));
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + timeoutHours * 3600_000).toISOString();
  const session: StoredSession = {
    tokenHash: hashToken(rawToken),
    id: `sid-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    email: DEMO_ADMIN_USER,
    ip,
    userAgent,
    createdAt: now,
    lastActiveAt: now,
    expiresAt,
  };
  store.sessions.unshift(session);
  if (store.sessions.length > 25) store.sessions.length = 25;

  store.logins.unshift({
    id: `log-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    email: DEMO_ADMIN_USER,
    success: true,
    reason: 'Demo admin session verified',
    ip,
    userAgent,
    createdAt: now,
  });
  if (store.logins.length > 200) store.logins.length = 200;
  logActivity(store, DEMO_ADMIN_USER, 'Demo admin signed in', `Session ${session.id}`, 'success');
  saveStore(store);

  setSessionCookie(req, res, rawToken, timeoutHours * 3600);
  res.json({
    ok: true,
    session: {
      id: session.id,
      email: session.email,
      ip: session.ip,
      createdAt: session.createdAt,
      expiresAt: session.expiresAt,
      hasSupabaseSync: false,
    },
    ownerProfile: store.config.ownerProfile,
  });
});

app.post('/api/admin/auth/logout', verifyCsrf, (req: AuthRequest, res) => {
  const token = extractSessionToken(req);
  if (token) {
    const store = loadStore();
    const tokenHash = hashToken(token);
    const found = store.sessions.find((s) => s.tokenHash === tokenHash);
    store.sessions = store.sessions.filter((s) => s.tokenHash !== tokenHash);
    if (found) logActivity(store, found.email, 'Owner signed out', `Session ${found.id}`, 'info');
    saveStore(store);
  }
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

// ---------- Protected Admin Routes ----------
const adminRouter = express.Router();
adminRouter.use(requireOwnerAuth);
adminRouter.use(verifyCsrf);

adminRouter.get('/bootstrap', async (req: AuthRequest, res) => {
  const store = loadStore();
  let bookings: BookingEntry[] = store.bookings.map((b) => ({ ...b }));
  let messages: MessageEntry[] = store.messages.map((m) => ({ ...m }));
  let supabaseDbState: 'connected' | 'requires_rls_or_session' | 'error' = 'requires_rls_or_session';

  const token = req.ownerSession?.supabaseAccessToken;
  if (token) {
    const [bRes, mRes] = await Promise.all([
      supabaseRest(token, 'GET', 'site_bookings?select=*&order=created_at.desc&limit=100'),
      supabaseRest(token, 'GET', 'site_messages?select=*&order=created_at.desc&limit=100'),
    ]);
    if (bRes.ok && Array.isArray(bRes.data)) {
      supabaseDbState = 'connected';
      const seen = new Set(bookings.map((x) => x.id));
      for (const row of bRes.data as Array<Record<string, unknown>>) {
        const id = String(row.id || '');
        if (!id || seen.has(id)) continue;
        bookings.push({
          id,
          customer_name: String(row.customer_name || ''),
          phone: String(row.phone || ''),
          package_name: String(row.package_name || ''),
          preferred_date: row.preferred_date ? String(row.preferred_date) : null,
          preferred_time: row.preferred_time ? String(row.preferred_time) : null,
          notes: row.notes ? String(row.notes) : null,
          status: (['new', 'confirmed', 'completed', 'cancelled'].includes(String(row.status)) ? row.status : 'new') as BookingEntry['status'],
          created_at: String(row.created_at || new Date().toISOString()),
          source: 'supabase',
        });
      }
      bookings.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
    } else if (bRes.status === 401 || bRes.status === 403) {
      supabaseDbState = 'requires_rls_or_session';
    } else {
      supabaseDbState = 'error';
    }

    if (mRes.ok && Array.isArray(mRes.data)) {
      const seen = new Set(messages.map((x) => x.id));
      for (const row of mRes.data as Array<Record<string, unknown>>) {
        const id = String(row.id || '');
        if (!id || seen.has(id)) continue;
        messages.push({
          id,
          customer_name: String(row.customer_name || ''),
          phone: row.phone ? String(row.phone) : null,
          email: row.email ? String(row.email) : null,
          subject: row.subject ? String(row.subject) : null,
          message: String(row.message || ''),
          status: (['new', 'read', 'replied', 'archived'].includes(String(row.status)) ? row.status : 'new') as MessageEntry['status'],
          created_at: String(row.created_at || new Date().toISOString()),
          source: 'supabase',
        });
      }
      messages.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
    }
  }

  const currentHash = req.ownerSession?.tokenHash;
  const sessions = store.sessions.map((s) => ({
    id: s.id,
    email: s.email,
    ip: s.ip,
    userAgent: s.userAgent,
    createdAt: s.createdAt,
    lastActiveAt: s.lastActiveAt,
    expiresAt: s.expiresAt,
    isCurrent: s.tokenHash === currentHash,
  }));

  res.json({
    config: store.config,
    media: store.media,
    bookings,
    messages,
    activities: store.activities,
    notifications: store.notifications,
    logins: store.logins,
    errors: store.errors,
    sessions,
    integrations: buildIntegrations(store.config),
    dbStatus: {
      serverStore: 'connected',
      serverStoreEvents: store.analytics.length,
      serverStoreSizeKb: Math.round(JSON.stringify(store).length / 1024),
      supabase: supabaseDbState,
      supabaseHost: new URL(SUPABASE_URL).hostname,
      ownerEmail: OWNER_EMAIL,
    },
    health: {
      siteStatus: store.config.general.siteStatus,
      uptimeSeconds: Math.round(process.uptime()),
      nodeVersion: process.version,
      memoryMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
      analyticsEnabled: store.config.general.analyticsEnabled,
      publishedServices: store.config.services.filter((s) => s.published).length,
      publishedPages: store.config.pages.filter((p) => p.status === 'published').length,
      seoConfiguredPages: store.config.seo.length,
    },
  });
});

adminRouter.get('/analytics', (req, res) => {
  const store = loadStore();
  const range = String(req.query.range || '7d');
  const now = new Date();
  let start = new Date(now);
  let end = new Date(now);
  end.setHours(23, 59, 59, 999);

  if (range === 'today') {
    start.setHours(0, 0, 0, 0);
  } else if (range === '30d') {
    start.setDate(start.getDate() - 29);
    start.setHours(0, 0, 0, 0);
  } else if (range === '90d') {
    start.setDate(start.getDate() - 89);
    start.setHours(0, 0, 0, 0);
  } else if (range === 'custom') {
    const qFrom = Date.parse(String(req.query.from || ''));
    const qTo = Date.parse(String(req.query.to || ''));
    if (Number.isFinite(qFrom)) start = new Date(qFrom);
    else start.setDate(start.getDate() - 6);
    if (Number.isFinite(qTo)) {
      end = new Date(qTo);
      end.setHours(23, 59, 59, 999);
    }
  } else {
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
  }

  const startMs = start.getTime();
  const endMs = end.getTime();
  const filtered = store.analytics.filter((ev) => {
    const t = Date.parse(ev.createdAt);
    return t >= startMs && t <= endMs;
  });

  const pageViewsEvents = filtered.filter((e) => e.type === 'pageview');
  const conversionsEvents = filtered.filter((e) => e.type === 'conversion');
  const uniqueSet = new Set(pageViewsEvents.map((e) => e.visitorId));

  // Build daily buckets
  const buckets = new Map<string, { visitors: Set<string>; pageViews: number; leads: number }>();
  const dayCursor = new Date(start);
  let safety = 0;
  while (dayCursor.getTime() <= endMs && safety < 180) {
    const key = dayCursor.toISOString().slice(0, 10);
    buckets.set(key, { visitors: new Set(), pageViews: 0, leads: 0 });
    dayCursor.setDate(dayCursor.getDate() + 1);
    safety += 1;
  }

  const sourceMap = new Map<string, number>();
  const pageMap = new Map<string, { views: number; visitors: Set<string> }>();
  const deviceMap = new Map<string, number>();

  for (const ev of pageViewsEvents) {
    const dayKey = ev.createdAt.slice(0, 10);
    const b = buckets.get(dayKey);
    if (b) {
      b.pageViews += 1;
      b.visitors.add(ev.visitorId);
    }
    sourceMap.set(ev.source, (sourceMap.get(ev.source) || 0) + 1);
    const p = pageMap.get(ev.path) || { views: 0, visitors: new Set() };
    p.views += 1;
    p.visitors.add(ev.visitorId);
    pageMap.set(ev.path, p);
    const devLabel = ev.device.charAt(0).toUpperCase() + ev.device.slice(1);
    deviceMap.set(devLabel, (deviceMap.get(devLabel) || 0) + 1);
  }

  for (const ev of conversionsEvents) {
    const dayKey = ev.createdAt.slice(0, 10);
    const b = buckets.get(dayKey);
    if (b) b.leads += 1;
  }

  const bookingsInRange = store.bookings.filter((b) => {
    const t = Date.parse(b.created_at);
    return t >= startMs && t <= endMs;
  });
  const messagesInRange = store.messages.filter((m) => {
    const t = Date.parse(m.created_at);
    return t >= startMs && t <= endMs;
  });

  const series = Array.from(buckets.entries()).map(([date, val]) => ({
    date: date.slice(5),
    visitors: val.visitors.size,
    pageViews: val.pageViews,
    leads: val.leads,
  }));

  const totalConversions = Math.max(conversionsEvents.length, bookingsInRange.length + messagesInRange.length);
  const serviceBookings = new Map<string, number>();
  for (const bk of store.bookings) {
    const name = bk.package_name || 'Workshop appointment';
    serviceBookings.set(name, (serviceBookings.get(name) || 0) + 1);
  }
  const servicesPerformance = store.config.services.map((svc) => {
    const slug = svc.detailHref.replace(/\/+$/, '');
    const views = pageViewsEvents.filter((e) => e.path.replace(/\/+$/, '') === slug).length;
    const bookings = Array.from(serviceBookings.entries()).reduce(
      (sum, [name, count]) => (name.toLowerCase().includes(svc.title.toLowerCase().slice(0, 10)) ? sum + count : sum),
      0,
    );
    return { name: svc.title, bookings, views };
  });

  const summary: AnalyticsSummary = {
    range,
    from: start.toISOString().slice(0, 10),
    to: end.toISOString().slice(0, 10),
    trackingStartedAt: store.analytics.length ? store.analytics[0].createdAt : null,
    totalVisitors: uniqueSet.size,
    uniqueVisitors: uniqueSet.size,
    pageViews: pageViewsEvents.length,
    conversions: totalConversions,
    conversionRate: uniqueSet.size > 0 ? Number(((totalConversions / uniqueSet.size) * 100).toFixed(1)) : 0,
    totalBookings: store.bookings.length,
    pendingBookings: store.bookings.filter((b) => b.status === 'new' || b.status === 'confirmed').length,
    totalInquiries: store.messages.length,
    newInquiries: store.messages.filter((m) => m.status === 'new').length,
    series,
    trafficSources: Array.from(sourceMap.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value),
    topPages: Array.from(pageMap.entries())
      .map(([p, info]) => ({ path: p, views: info.views, unique: info.visitors.size }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 12),
    devices: Array.from(deviceMap.entries()).map(([name, value]) => ({ name, value })),
    servicesPerformance,
  };

  res.json(summary);
});

adminRouter.put('/config', async (req: AuthRequest, res) => {
  const store = loadStore();
  const incoming = req.body as Partial<SiteCmsConfig>;
  if (!incoming || typeof incoming !== 'object') {
    res.status(400).json({ error: 'Invalid configuration payload.' });
    return;
  }

  const next: SiteCmsConfig = {
    ...store.config,
    ...incoming,
    version: store.config.version + 1,
    updatedAt: new Date().toISOString(),
  };

  // Sanitize palettes & ensure at least one exists
  if (Array.isArray(next.palettes) && next.palettes.length) {
    next.palettes = next.palettes.map((p, i) => sanitizePalette(p, `palette-${i + 1}`));
  } else {
    next.palettes = store.config.palettes;
  }
  if (!next.palettes.some((p) => p.id === next.activePaletteId)) {
    next.activePaletteId = next.palettes[0].id;
  }

  // Sanitize brand URLs
  next.brand = {
    ...next.brand,
    logo: safeUrl(next.brand.logo, '/logo-3d-nav.png'),
    logoHd: safeUrl(next.brand.logoHd, '/logo-3d-hd.png'),
    favicon: safeUrl(next.brand.favicon, '/logo-3d-nav.png'),
    mapUrl: safeUrl(next.brand.mapUrl, 'https://maps.app.goo.gl/RnmqTyRBX7smSXh58'),
  };

  // Preserve protected components (pricing wallet + receipt printer)
  enforceProtectedComponents(next);

  // Sync SMTP config badge strictly from real server env vars
  next.email.smtpConfigured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

  store.config = next;
  const label = String(req.headers['x-audit-section'] || 'Website configuration').slice(0, 80);
  logActivity(store, req.ownerSession?.email || OWNER_EMAIL, 'Saved changes', label, 'success');
  saveStore(store);

  // Best-effort sync to Supabase site_content when owner session token exists
  let supabaseSynced = false;
  if (req.ownerSession?.supabaseAccessToken) {
    const syncPayload = buildLegacyContentFromConfig(next);
    const syncRes = await supabaseRest(
      req.ownerSession.supabaseAccessToken,
      'PATCH',
      'site_content?id=eq.1',
      { content: syncPayload, updated_at: next.updatedAt },
    );
    supabaseSynced = syncRes.ok;
  }

  res.json({ ok: true, config: next, supabaseSynced });
});

adminRouter.patch('/config/:section', async (req: AuthRequest, res) => {
  const section = String(req.params.section || '');
  const allowedSections = new Set([
    'activePaletteId',
    'palettes',
    'general',
    'brand',
    'socials',
    'nav',
    'footer',
    'categories',
    'services',
    'pricing',
    'gallery',
    'testimonials',
    'specialists',
    'heroSlides',
    'centerFlow',
    'teamReel',
    'pages',
    'sections',
    'seo',
    'customScripts',
    'typography',
    'layout',
    'responsive',
    'components',
    'email',
    'ownerProfile',
    'securitySettings',
  ]);
  if (!allowedSections.has(section)) {
    res.status(400).json({ error: `Unknown settings section: ${section}` });
    return;
  }
  const store = loadStore();
  const payload = (req.body as { value: unknown })?.value;
  const next = { ...store.config, version: store.config.version + 1, updatedAt: new Date().toISOString() };
  (next as Record<string, unknown>)[section] = payload;

  if (section === 'palettes' && Array.isArray(next.palettes)) {
    next.palettes = next.palettes.map((p, i) => sanitizePalette(p, `palette-${i + 1}`));
  }
  if (section === 'brand') {
    next.brand = {
      ...next.brand,
      logo: safeUrl(next.brand.logo, '/logo-3d-nav.png'),
      logoHd: safeUrl(next.brand.logoHd, '/logo-3d-hd.png'),
      favicon: safeUrl(next.brand.favicon, '/logo-3d-nav.png'),
      mapUrl: safeUrl(next.brand.mapUrl, 'https://maps.app.goo.gl/RnmqTyRBX7smSXh58'),
    };
  }
  if (section === 'centerFlow' && next.centerFlow && typeof next.centerFlow === 'object') {
    next.centerFlow = {
      hubLabel: String(next.centerFlow.hubLabel || 'Shehzad Tuning').slice(0, 60),
      hubCaption: String(next.centerFlow.hubCaption || 'Full & Custom Hub').slice(0, 60),
      hubLogo: safeUrl(next.centerFlow.hubLogo, '/logo-3d-hd.png'),
      accentColor: safeHex(next.centerFlow.accentColor, '#d9381e'),
      nodes: Array.isArray(next.centerFlow.nodes)
        ? next.centerFlow.nodes.slice(0, 12).map((n, i) => ({
            id: String(n.id || `node-${i + 1}`).slice(0, 40),
            side: n.side === 'right' ? 'right' : 'left',
            title: String(n.title || 'Workshop Node').slice(0, 60),
            sub: String(n.sub || '').slice(0, 60),
            tag: String(n.tag || 'Tuning').slice(0, 40),
            desc: String(n.desc || '').slice(0, 400),
            href: safeUrl(n.href, '/services/'),
            cta: String(n.cta || 'Learn More').slice(0, 40),
            iconSrc: n.iconSrc ? safeUrl(n.iconSrc, '') : undefined,
          }))
        : [],
    };
  }
  if (section === 'teamReel' && next.teamReel && typeof next.teamReel === 'object') {
    next.teamReel = {
      eyebrow: String(next.teamReel.eyebrow || 'Full & Custom Tuning').slice(0, 60),
      title: String(next.teamReel.title || 'Precision Services.\nBuilt for Your Car.').slice(0, 120),
      allLabel: String(next.teamReel.allLabel || 'All Services').slice(0, 40),
      autoplay: Boolean(next.teamReel.autoplay),
    };
  }
  if (section === 'components') {
    enforceProtectedComponents(next);
  }
  if (section === 'email') {
    next.email.smtpConfigured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
  }
  store.config = next;
  logActivity(store, req.ownerSession?.email || OWNER_EMAIL, 'Updated section', section, 'success');
  saveStore(store);

  let supabaseSynced = false;
  if (req.ownerSession?.supabaseAccessToken && ['brand', 'socials', 'pricing', 'gallery', 'testimonials', 'specialists'].includes(section)) {
    const syncRes = await supabaseRest(
      req.ownerSession.supabaseAccessToken,
      'PATCH',
      'site_content?id=eq.1',
      { content: buildLegacyContentFromConfig(next), updated_at: next.updatedAt },
    );
    supabaseSynced = syncRes.ok;
  }

  res.json({ ok: true, config: next, supabaseSynced });
});

// ---------- Media Library ----------
adminRouter.post('/media/upload', (req: AuthRequest, res) => {
  const { name, dataUrl, type } = (req.body || {}) as { name?: string; dataUrl?: string; type?: string };
  if (!dataUrl || typeof dataUrl !== 'string') {
    res.status(400).json({ error: 'Missing image data.' });
    return;
  }
  const match = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    res.status(400).json({ error: 'Only PNG, JPG, WEBP, and GIF images are accepted (SVG is blocked for safety).' });
    return;
  }
  const buf = Buffer.from(match[2], 'base64');
  if (buf.length === 0 || buf.length > 3.5 * 1024 * 1024) {
    res.status(400).json({ error: 'Image must be between 1 byte and 3.5 MB.' });
    return;
  }
  const ext = detectImageExtension(buf);
  if (!ext) {
    res.status(400).json({ error: 'File content does not match a supported image format.' });
    return;
  }
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const fileName = `${crypto.randomUUID()}.${ext}`;
  const target = path.resolve(UPLOAD_DIR, fileName);
  if (!target.startsWith(path.resolve(UPLOAD_DIR) + path.sep)) {
    res.status(400).json({ error: 'Invalid upload destination.' });
    return;
  }
  fs.writeFileSync(target, buf);

  const store = loadStore();
  const asset = {
    id: `m-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    name: String(name || `Upload.${ext}`).trim().slice(0, 80),
    url: `/uploads/${fileName}`,
    type: (['image', 'cutout', 'icon', 'logo'].includes(String(type)) ? type : 'image') as 'image' | 'cutout' | 'icon' | 'logo',
    sizeBytes: buf.length,
    source: 'uploaded' as const,
    createdAt: new Date().toISOString(),
  };
  store.media.unshift(asset);
  logActivity(store, req.ownerSession?.email || OWNER_EMAIL, 'Uploaded media', asset.name, 'success');
  saveStore(store);
  res.json({ ok: true, asset });
});

adminRouter.post('/media/link', (req: AuthRequest, res) => {
  const { name, url, type } = (req.body || {}) as { name?: string; url?: string; type?: string };
  const cleanUrl = safeUrl(url);
  if (!cleanUrl) {
    res.status(400).json({ error: 'Please enter a valid http://, https://, or /path URL.' });
    return;
  }
  const store = loadStore();
  const asset = {
    id: `m-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    name: String(name || 'External Image').trim().slice(0, 80),
    url: cleanUrl,
    type: (['image', 'cutout', 'icon', 'logo'].includes(String(type)) ? type : 'image') as 'image' | 'cutout' | 'icon' | 'logo',
    source: 'external' as const,
    createdAt: new Date().toISOString(),
  };
  store.media.unshift(asset);
  logActivity(store, req.ownerSession?.email || OWNER_EMAIL, 'Added media link', asset.name, 'info');
  saveStore(store);
  res.json({ ok: true, asset });
});

adminRouter.delete('/media/:id', (req: AuthRequest, res) => {
  const store = loadStore();
  const id = String(req.params.id || '');
  const idx = store.media.findIndex((m) => m.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Media asset not found.' });
    return;
  }
  const asset = store.media[idx];
  if (asset.source === 'uploaded' && asset.url.startsWith('/uploads/')) {
    const fileName = path.basename(asset.url);
    const resolved = path.resolve(UPLOAD_DIR, fileName);
    if (resolved.startsWith(path.resolve(UPLOAD_DIR) + path.sep) && fs.existsSync(resolved)) {
      fs.unlinkSync(resolved);
    }
  }
  store.media.splice(idx, 1);
  logActivity(store, req.ownerSession?.email || OWNER_EMAIL, 'Deleted media', asset.name, 'warning');
  saveStore(store);
  res.json({ ok: true });
});

// ---------- Bookings & Messages ----------
adminRouter.patch('/bookings/:id', async (req: AuthRequest, res) => {
  const id = String(req.params.id || '');
  const status = String((req.body as { status?: string })?.status || '');
  if (!['new', 'confirmed', 'completed', 'cancelled'].includes(status)) {
    res.status(400).json({ error: 'Invalid booking status.' });
    return;
  }
  const store = loadStore();
  const found = store.bookings.find((b) => b.id === id);
  if (found) {
    found.status = status as BookingEntry['status'];
    logActivity(store, req.ownerSession?.email || OWNER_EMAIL, 'Updated booking status', `${found.customer_name} → ${status}`, 'info');
    saveStore(store);
  } else if (req.ownerSession?.supabaseAccessToken && !id.startsWith('bk-')) {
    const result = await supabaseRest(
      req.ownerSession.supabaseAccessToken,
      'PATCH',
      `site_bookings?id=eq.${encodeURIComponent(id)}`,
      { status },
    );
    if (!result.ok) {
      res.status(502).json({ error: 'Could not update Supabase booking record. Verify owner RLS SQL is applied.' });
      return;
    }
    logActivity(store, req.ownerSession.email, 'Updated Supabase booking', `${id} → ${status}`, 'info');
    saveStore(store);
  }
  res.json({ ok: true });
});

adminRouter.delete('/bookings/:id', async (req: AuthRequest, res) => {
  const id = String(req.params.id || '');
  const store = loadStore();
  const before = store.bookings.length;
  store.bookings = store.bookings.filter((b) => b.id !== id);
  if (store.bookings.length !== before) {
    logActivity(store, req.ownerSession?.email || OWNER_EMAIL, 'Deleted booking', id, 'warning');
    saveStore(store);
  } else if (req.ownerSession?.supabaseAccessToken && !id.startsWith('bk-')) {
    const result = await supabaseRest(
      req.ownerSession.supabaseAccessToken,
      'DELETE',
      `site_bookings?id=eq.${encodeURIComponent(id)}`,
    );
    if (!result.ok) {
      res.status(502).json({ error: 'Could not delete Supabase booking record.' });
      return;
    }
    logActivity(store, req.ownerSession.email, 'Deleted Supabase booking', id, 'warning');
    saveStore(store);
  }
  res.json({ ok: true });
});

adminRouter.patch('/messages/:id', async (req: AuthRequest, res) => {
  const id = String(req.params.id || '');
  const status = String((req.body as { status?: string })?.status || '');
  if (!['new', 'read', 'replied', 'archived'].includes(status)) {
    res.status(400).json({ error: 'Invalid inquiry status.' });
    return;
  }
  const store = loadStore();
  const found = store.messages.find((m) => m.id === id);
  if (found) {
    found.status = status as MessageEntry['status'];
    logActivity(store, req.ownerSession?.email || OWNER_EMAIL, 'Updated inquiry status', `${found.customer_name} → ${status}`, 'info');
    saveStore(store);
  } else if (req.ownerSession?.supabaseAccessToken && !id.startsWith('msg-')) {
    const result = await supabaseRest(
      req.ownerSession.supabaseAccessToken,
      'PATCH',
      `site_messages?id=eq.${encodeURIComponent(id)}`,
      { status },
    );
    if (!result.ok) {
      res.status(502).json({ error: 'Could not update Supabase message record.' });
      return;
    }
    logActivity(store, req.ownerSession.email, 'Updated Supabase inquiry', `${id} → ${status}`, 'info');
    saveStore(store);
  }
  res.json({ ok: true });
});

adminRouter.delete('/messages/:id', async (req: AuthRequest, res) => {
  const id = String(req.params.id || '');
  const store = loadStore();
  const before = store.messages.length;
  store.messages = store.messages.filter((m) => m.id !== id);
  if (store.messages.length !== before) {
    logActivity(store, req.ownerSession?.email || OWNER_EMAIL, 'Deleted inquiry', id, 'warning');
    saveStore(store);
  } else if (req.ownerSession?.supabaseAccessToken && !id.startsWith('msg-')) {
    const result = await supabaseRest(
      req.ownerSession.supabaseAccessToken,
      'DELETE',
      `site_messages?id=eq.${encodeURIComponent(id)}`,
    );
    if (!result.ok) {
      res.status(502).json({ error: 'Could not delete Supabase message record.' });
      return;
    }
    logActivity(store, req.ownerSession.email, 'Deleted Supabase inquiry', id, 'warning');
    saveStore(store);
  }
  res.json({ ok: true });
});

// ---------- Notifications ----------
adminRouter.post('/notifications/read-all', (_req, res) => {
  const store = loadStore();
  store.notifications.forEach((n) => {
    n.read = true;
  });
  saveStore(store);
  res.json({ ok: true });
});

adminRouter.delete('/notifications/:id', (req, res) => {
  const store = loadStore();
  store.notifications = store.notifications.filter((n) => n.id !== req.params.id);
  saveStore(store);
  res.json({ ok: true });
});

// ---------- Sessions & Security ----------
adminRouter.delete('/sessions/:id', (req: AuthRequest, res) => {
  const store = loadStore();
  const id = String(req.params.id || '');
  store.sessions = store.sessions.filter((s) => s.id !== id);
  logActivity(store, req.ownerSession?.email || OWNER_EMAIL, 'Revoked session', id, 'warning');
  saveStore(store);
  res.json({ ok: true });
});

adminRouter.post('/sessions/revoke-others', (req: AuthRequest, res) => {
  const store = loadStore();
  const currentHash = req.ownerSession?.tokenHash;
  const before = store.sessions.length;
  store.sessions = store.sessions.filter((s) => s.tokenHash === currentHash);
  const removed = before - store.sessions.length;
  logActivity(store, req.ownerSession?.email || OWNER_EMAIL, 'Revoked other sessions', `${removed} session(s) signed out`, 'warning');
  saveStore(store);
  res.json({ ok: true, removed });
});

adminRouter.post('/password', async (req: AuthRequest, res) => {
  const newPassword = String((req.body as { newPassword?: string })?.newPassword || '');
  if (newPassword.length < 10) {
    res.status(400).json({ error: 'New password must be at least 10 characters long.' });
    return;
  }
  const token = req.ownerSession?.supabaseAccessToken;
  if (!token) {
    res.status(400).json({ error: 'Please sign in freshly with your owner account before changing your password.' });
    return;
  }
  try {
    const resp = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      method: 'PUT',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ password: newPassword }),
    });
    if (!resp.ok) {
      res.status(400).json({ error: 'Supabase rejected password update. Re-authenticate and try again.' });
      return;
    }
    const store = loadStore();
    logActivity(store, req.ownerSession?.email || OWNER_EMAIL, 'Updated owner password', 'Supabase Auth', 'warning');
    saveStore(store);
    res.json({ ok: true });
  } catch {
    res.status(500).json({ error: 'Network error while updating password.' });
  }
});

// ---------- Backup, Restore, Logs & RLS SQL ----------
adminRouter.get('/backup', (_req, res) => {
  const store = loadStore();
  res.setHeader('Content-Disposition', `attachment; filename="satw-backup-${new Date().toISOString().slice(0, 10)}.json"`);
  res.json({
    exportedAt: new Date().toISOString(),
    config: store.config,
    media: store.media,
    bookings: store.bookings,
    messages: store.messages,
  });
});

adminRouter.post('/restore', (req: AuthRequest, res) => {
  const payload = req.body as {
    config?: SiteCmsConfig;
    media?: AdminStoreData['media'];
    bookings?: BookingEntry[];
    messages?: MessageEntry[];
  };
  if (!payload?.config || typeof payload.config !== 'object') {
    res.status(400).json({ error: 'Invalid backup file: missing config object.' });
    return;
  }
  const store = loadStore();
  store.config = enforceProtectedComponents({
    ...createDefaultConfig(),
    ...payload.config,
    updatedAt: new Date().toISOString(),
  });
  if (Array.isArray(payload.media)) store.media = payload.media;
  if (Array.isArray(payload.bookings)) store.bookings = payload.bookings;
  if (Array.isArray(payload.messages)) store.messages = payload.messages;
  logActivity(store, req.ownerSession?.email || OWNER_EMAIL, 'Restored backup', 'Configuration & records updated', 'warning');
  saveStore(store);
  res.json({ ok: true, config: store.config });
});

adminRouter.post('/reset', (req: AuthRequest, res) => {
  const mode = String((req.body as { mode?: string })?.mode || 'config');
  const store = loadStore();
  if (mode === 'config') {
    store.config = createDefaultConfig();
    store.media = createDefaultMedia();
    logActivity(store, req.ownerSession?.email || OWNER_EMAIL, 'Reset website config', 'Restored defaults', 'warning');
    saveStore(store);
    res.json({ ok: true, config: store.config });
    return;
  }
  res.status(400).json({ error: 'Unsupported reset mode.' });
});

adminRouter.delete('/logs/clear', (req: AuthRequest, res) => {
  const target = String(req.query.target || 'errors');
  const store = loadStore();
  if (target === 'activities') store.activities = [];
  else if (target === 'logins') store.logins = [];
  else store.errors = [];
  logActivity(store, req.ownerSession?.email || OWNER_EMAIL, 'Cleared logs', target, 'info');
  saveStore(store);
  res.json({ ok: true });
});

adminRouter.get('/rls-sql', (_req, res) => {
  const sqlPath = path.resolve(ROOT_DIR, 'supabase', 'owner_rls_policies.sql');
  if (!fs.existsSync(sqlPath)) {
    res.status(404).json({ error: 'RLS SQL file not found.' });
    return;
  }
  res.json({ sql: fs.readFileSync(sqlPath, 'utf-8') });
});

// Unknown admin API route → JSON 404 (never fall through to HTML)
adminRouter.use((_req, res) => {
  res.status(404).json({ error: 'Admin endpoint not found.' });
});

app.use('/api/admin', adminRouter);

// Error capture middleware
app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
  try {
    const store = loadStore();
    logError(store, req.originalUrl || req.url, err?.message || 'Server error', 'error');
    saveStore(store);
  } catch {
    // noop
  }
  if (!res.headersSent) {
    res.status(500).json({ error: 'An unexpected server error occurred.' });
  }
});

// ---------- Clean Routes & Vite / Static Serving ----------
async function startServer(): Promise<void> {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });

    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      const rawUrl = (req.url || '/').split('?')[0];
      if (rawUrl.startsWith('/api/')) return next();

      // Serve Admin Control Center cleanly at /admin & /admin/
      if (rawUrl === '/admin' || rawUrl === '/admin/') {
        const htmlPath = path.resolve(ROOT_DIR, 'admin.html');
        if (fs.existsSync(htmlPath)) {
          const template = fs.readFileSync(htmlPath, 'utf-8');
          vite
            .transformIndexHtml('/admin.html', template)
            .then((html) => {
              res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').end(html);
            })
            .catch(next);
          return;
        }
      }

      // Serve main root HTML through Vite
      if (rawUrl === '/' || rawUrl === '/index.html') {
        const htmlPath = path.resolve(ROOT_DIR, 'index.html');
        const template = fs.readFileSync(htmlPath, 'utf-8');
        vite
          .transformIndexHtml('/index.html', template)
          .then((html) => {
            res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').end(html);
          })
          .catch(next);
        return;
      }

      // Map clean multi-page routes (/pricing, /services, /work, /contact, etc.)
      if (!path.extname(rawUrl)) {
        const rel = rawUrl.replace(/^\/+/, '').replace(/\/+$/, '');
        if (rel) {
          const candidate = path.resolve(PUBLIC_DIR, rel, 'index.html');
          if (candidate.startsWith(PUBLIC_DIR + path.sep) && fs.existsSync(candidate)) {
            res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').sendFile(candidate);
            return;
          }
        }
      }

      next();
    });

    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR, { index: 'index.html' }));

    app.get(['/admin', '/admin/'], (_req, res) => {
      const adminFile = path.resolve(DIST_DIR, 'admin.html');
      if (fs.existsSync(adminFile)) {
        res.sendFile(adminFile);
        return;
      }
      res.status(404).end('Admin build not found.');
    });

    app.get('*', (req, res) => {
      const rawUrl = (req.url || '/').split('?')[0];
      if (rawUrl.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found.' });
        return;
      }
      if (!path.extname(rawUrl)) {
        const rel = rawUrl.replace(/^\/+/, '').replace(/\/+$/, '');
        if (rel) {
          const candidate = path.resolve(DIST_DIR, rel, 'index.html');
          if (candidate.startsWith(DIST_DIR + path.sep) && fs.existsSync(candidate)) {
            res.sendFile(candidate);
            return;
          }
        }
      }
      res.sendFile(path.resolve(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Shehzad Auto Tuning Workshop server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
