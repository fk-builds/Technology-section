export interface ColorPalette {
  id: string;
  name: string;
  description: string;
  mode: 'light' | 'dark';
  builtIn?: boolean;
  bg: string;
  bgAlt: string;
  surface: string;
  ink: string;
  inkSoft: string;
  inkMuted: string;
  line: string;
  accent: string;
  notchBg: string;
  footerBg: string;
  wave: string;
}

export interface BrandConfig {
  name: string;
  shortName: string;
  tagline: string;
  logo: string;
  logoHd: string;
  favicon: string;
  address: string;
  hours: string;
  phone1: string;
  phone1Label: string;
  wa1: string;
  phone2: string;
  phone2Label: string;
  wa2: string;
  email: string;
  mapUrl: string;
  mapQuery: string;
}

export interface SocialLink {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
}

export interface NavItem {
  key: string;
  label: string;
  href: string;
  spa: string;
  enabled: boolean;
}

export interface WaveCard {
  src: string;
  alt: string;
  label: string;
  href: string;
  kind: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  category: string;
  desc: string;
  points: string[];
  detailHref: string;
  img: string;
  isPhoto: boolean;
  published: boolean;
}

export interface PricingPackage {
  id: string;
  title: string;
  price: string;
  per: string;
  featured: boolean;
  ctaLabel: string;
  ctaHref: string;
  features: string[];
  published: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  src: string;
  href: string;
  category: string;
  published: boolean;
}

export interface TestimonialItem {
  id: string;
  name: string;
  quote: string;
  source: string;
  rating: number;
  avatar: string;
  published: boolean;
}

export interface SpecialistItem {
  id: string;
  name: string;
  role: string;
  bio: string;
  phone: string;
  wa: string;
  img: string;
}

export interface HeroSlideItem {
  id: string;
  word: string;
  title: string;
  subtitle: string;
}

export interface PageRecord {
  id: string;
  slug: string;
  title: string;
  description: string;
  status: 'published' | 'draft';
  updatedAt: string;
  inNav: boolean;
}

export interface SectionRecord {
  id: string;
  order: number;
  eyebrow: string;
  title: string;
  subtitle: string;
  visible: boolean;
  type: string;
}

export interface SeoRecord {
  slug: string;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  robots: string;
  canonical: string;
}

export interface CustomScript {
  id: string;
  name: string;
  placement: 'head' | 'body_end';
  code: string;
  enabled: boolean;
  updatedAt: string;
}

export interface TypographyConfig {
  displayFont: string;
  bodyFont: string;
  monoFont: string;
  baseSize: number;
  headingScale: number;
  letterSpacing: string;
}

export interface LayoutConfig {
  containerWidth: number;
  cardRadius: number;
  sectionGap: number;
  glassBlur: number;
  stickyNavbar: boolean;
  waveFooterEnabled: boolean;
  motionEnabled: boolean;
}

export interface ResponsiveConfig {
  desktop: { columns: number; navMode: string; heroHeight: string; paddingX: number };
  tablet: { columns: number; navMode: string; heroHeight: string; paddingX: number };
  mobile: { columns: number; navMode: string; heroHeight: string; paddingX: number; showBottomBar: boolean };
}

export interface ComponentToggle {
  id: string;
  name: string;
  location: string;
  enabled: boolean;
  protected?: boolean;
  note: string;
}

export interface GeneralSettings {
  siteStatus: 'online' | 'maintenance';
  maintenanceMessage: string;
  timezone: string;
  currency: string;
  language: string;
  analyticsEnabled: boolean;
  cookieNoticeEnabled: boolean;
}

export interface EmailConfig {
  provider: string;
  fromName: string;
  fromEmail: string;
  replyTo: string;
  notifyOnBooking: boolean;
  notifyOnInquiry: boolean;
  smtpConfigured: boolean;
}

export interface IntegrationItem {
  id: string;
  name: string;
  status: 'connected' | 'requires_setup' | 'local_active';
  detail: string;
  configurable?: boolean;
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'cutout' | 'icon' | 'logo';
  sizeBytes?: number;
  source: 'local' | 'uploaded' | 'external';
  createdAt: string;
}

export interface BookingEntry {
  id: string;
  customer_name: string;
  phone: string;
  package_name: string;
  preferred_date: string | null;
  preferred_time: string | null;
  notes: string | null;
  status: 'new' | 'confirmed' | 'completed' | 'cancelled';
  created_at: string;
  source: 'supabase' | 'local';
}

export interface MessageEntry {
  id: string;
  customer_name: string;
  phone: string | null;
  email: string | null;
  subject: string | null;
  message: string;
  status: 'new' | 'read' | 'replied' | 'archived';
  created_at: string;
  source: 'supabase' | 'local';
}

export interface ActivityEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  severity: 'info' | 'success' | 'warning' | 'danger';
  createdAt: string;
}

export interface NotificationEntry {
  id: string;
  title: string;
  body: string;
  category: 'booking' | 'inquiry' | 'security' | 'system';
  read: boolean;
  createdAt: string;
}

export interface LoginEvent {
  id: string;
  email: string;
  success: boolean;
  reason: string;
  ip: string;
  userAgent: string;
  createdAt: string;
}

export interface ErrorEvent {
  id: string;
  route: string;
  message: string;
  level: 'error' | 'warn';
  createdAt: string;
}

export interface SessionInfo {
  id: string;
  email: string;
  ip: string;
  userAgent: string;
  createdAt: string;
  lastActiveAt: string;
  expiresAt: string;
  isCurrent?: boolean;
}

export interface CenterFlowNode {
  id: string;
  side: 'left' | 'right';
  title: string;
  sub: string;
  tag: string;
  desc: string;
  href: string;
  cta: string;
  iconSrc?: string;
}

export interface CenterFlowConfig {
  hubLabel: string;
  hubCaption: string;
  hubLogo: string;
  accentColor: string;
  nodes: CenterFlowNode[];
}

export interface TeamReelConfig {
  eyebrow: string;
  title: string;
  allLabel: string;
  autoplay: boolean;
}

export interface SiteCmsConfig {
  version: number;
  updatedAt: string;
  activePaletteId: string;
  palettes: ColorPalette[];
  general: GeneralSettings;
  brand: BrandConfig;
  socials: SocialLink[];
  nav: {
    ctaLabel: string;
    ctaHref: string;
    items: NavItem[];
  };
  footer: {
    copyrightName: string;
    note: string;
    showAdminLink: boolean;
    waveCards: WaveCard[];
  };
  categories: ServiceCategory[];
  services: ServiceItem[];
  pricing: PricingPackage[];
  gallery: GalleryItem[];
  testimonials: TestimonialItem[];
  specialists: SpecialistItem[];
  heroSlides: HeroSlideItem[];
  centerFlow?: CenterFlowConfig;
  teamReel?: TeamReelConfig;
  pages: PageRecord[];
  sections: SectionRecord[];
  seo: SeoRecord[];
  customScripts: CustomScript[];
  typography: TypographyConfig;
  layout: LayoutConfig;
  responsive: ResponsiveConfig;
  components: ComponentToggle[];
  email: EmailConfig;
  ownerProfile: {
    displayName: string;
    roleTitle: string;
    phone: string;
    bio: string;
  };
  securitySettings: {
    sessionTimeoutHours: number;
    strictOriginCheck: boolean;
    logFailedLogins: boolean;
    allowEmailPasswordFallback: boolean;
  };
}

export interface AnalyticsSummary {
  range: string;
  from: string;
  to: string;
  trackingStartedAt: string | null;
  totalVisitors: number;
  uniqueVisitors: number;
  pageViews: number;
  conversions: number;
  conversionRate: number;
  totalBookings: number;
  pendingBookings: number;
  totalInquiries: number;
  newInquiries: number;
  series: Array<{ date: string; visitors: number; pageViews: number; leads: number }>;
  trafficSources: Array<{ name: string; value: number }>;
  topPages: Array<{ path: string; views: number; unique: number }>;
  devices: Array<{ name: string; value: number }>;
  servicesPerformance: Array<{ name: string; bookings: number; views: number }>;
}
