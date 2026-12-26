import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  ActivityEntry,
  BookingEntry,
  ColorPalette,
  ErrorEvent,
  LoginEvent,
  MediaAsset,
  MessageEntry,
  NotificationEntry,
  SiteCmsConfig,
} from '../src/admin/types.ts';

export interface AnalyticsEventRecord {
  id: string;
  type: 'pageview' | 'conversion' | 'click';
  path: string;
  visitorId: string;
  referrer: string;
  source: string;
  device: 'desktop' | 'tablet' | 'mobile';
  label?: string;
  createdAt: string;
}

export interface StoredSession {
  tokenHash: string;
  id: string;
  email: string;
  supabaseAccessToken?: string;
  ip: string;
  userAgent: string;
  createdAt: string;
  lastActiveAt: string;
  expiresAt: string;
}

export interface AdminStoreData {
  config: SiteCmsConfig;
  media: MediaAsset[];
  bookings: BookingEntry[];
  messages: MessageEntry[];
  activities: ActivityEntry[];
  notifications: NotificationEntry[];
  logins: LoginEvent[];
  errors: ErrorEvent[];
  analytics: AnalyticsEventRecord[];
  sessions: StoredSession[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.join(DATA_DIR, 'admin-store.json');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

function ensureDirs(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

let ephemeralSessionSecret = '';
export function getSessionSecret(): string {
  const fromEnv = (process.env.SESSION_SECRET || '').trim();
  if (fromEnv.length >= 24) return fromEnv;
  if (!ephemeralSessionSecret) {
    ephemeralSessionSecret = crypto.randomBytes(48).toString('hex');
  }
  return ephemeralSessionSecret;
}

export const BUILTIN_PALETTES: ColorPalette[] = [
  {
    id: 'motorsport-concrete',
    name: 'Motorsport Concrete',
    description: 'Warm alabaster paper, matte white cards, asphalt ink, and signal vermilion.',
    mode: 'light',
    builtIn: true,
    bg: '#f4f2ee',
    bgAlt: '#ebe7df',
    surface: '#ffffff',
    ink: '#121316',
    inkSoft: '#3a3c42',
    inkMuted: '#666870',
    line: '#dedad2',
    accent: '#d9381e',
    notchBg: '#101114',
    footerBg: '#111214',
    wave: '#ff5a36',
  },
  {
    id: 'obsidian-garage',
    name: 'Obsidian Garage',
    description: 'Deep dark workshop slate with crisp white ink and racing orange accent.',
    mode: 'dark',
    builtIn: true,
    bg: '#0e1013',
    bgAlt: '#15181d',
    surface: '#191c22',
    ink: '#f4f5f7',
    inkSoft: '#c5c9d2',
    inkMuted: '#8d93a1',
    line: '#2a2f3a',
    accent: '#ff5a36',
    notchBg: '#090a0c',
    footerBg: '#08090b',
    wave: '#ff5a36',
  },
  {
    id: 'brushed-titanium',
    name: 'Brushed Titanium',
    description: 'Precision cool steel canvas with deep navy ink and cobalt blue accents.',
    mode: 'light',
    builtIn: true,
    bg: '#edf0f4',
    bgAlt: '#e2e7ee',
    surface: '#ffffff',
    ink: '#0f172a',
    inkSoft: '#334155',
    inkMuted: '#64748b',
    line: '#cfd7e3',
    accent: '#1d4ed8',
    notchBg: '#0f172a',
    footerBg: '#0c1220',
    wave: '#2563eb',
  },
  {
    id: 'british-racing',
    name: 'British Racing',
    description: 'Heritage parchment with deep forest green accents and charcoal trim.',
    mode: 'light',
    builtIn: true,
    bg: '#f2f1ec',
    bgAlt: '#e5e3da',
    surface: '#ffffff',
    ink: '#122019',
    inkSoft: '#35453c',
    inkMuted: '#607067',
    line: '#d3d1c6',
    accent: '#15603e',
    notchBg: '#0f1c15',
    footerBg: '#0d1712',
    wave: '#1f8a58',
  },
  {
    id: 'warm-showroom',
    name: 'Warm Showroom',
    description: 'Stone linen tones with espresso ink and brushed bronze hardware.',
    mode: 'light',
    builtIn: true,
    bg: '#f6f1ea',
    bgAlt: '#eae2d6',
    surface: '#fffdfa',
    ink: '#1d1714',
    inkSoft: '#493f39',
    inkMuted: '#756860',
    line: '#ded4c6',
    accent: '#a65d24',
    notchBg: '#191310',
    footerBg: '#14100d',
    wave: '#d17830',
  },
  {
    id: 'midnight-amber',
    name: 'Midnight Amber',
    description: 'Dark graphite studio with warm amber-gold precision instruments.',
    mode: 'dark',
    builtIn: true,
    bg: '#101216',
    bgAlt: '#171b22',
    surface: '#1b2029',
    ink: '#f5f4f0',
    inkSoft: '#c9c8c2',
    inkMuted: '#9296a0',
    line: '#2e3440',
    accent: '#e09124',
    notchBg: '#0b0d10',
    footerBg: '#090b0e',
    wave: '#e09124',
  },
];

export function createDefaultConfig(): SiteCmsConfig {
  const now = new Date().toISOString();
  return {
    version: 3,
    updatedAt: now,
    activePaletteId: 'motorsport-concrete',
    palettes: structuredClone(BUILTIN_PALETTES),
    general: {
      siteStatus: 'online',
      maintenanceMessage: 'Scheduled workshop maintenance in progress. Call us directly for urgent bookings.',
      timezone: 'Asia/Karachi',
      currency: 'PKR',
      language: 'en',
      analyticsEnabled: true,
      cookieNoticeEnabled: false,
    },
    brand: {
      name: 'Shehzad Auto Tuning Workshop',
      shortName: 'Shehzad',
      tagline: 'Tuning Today — Better Tomorrow',
      logo: '/logo-3d-nav.png',
      logoHd: '/logo-3d-hd.png',
      favicon: '/logo-3d-nav.png',
      address: 'Tool Plaza, Peshawar Ring Rd., near Al Haj Sher Tower, Hayatabad, Peshawar',
      hours: 'Daily · 9:30 AM – 7:00 PM',
      phone1: '0305-9386182',
      phone1Label: 'Shehzad',
      wa1: '923059386182',
      phone2: '0345-9387412',
      phone2Label: 'Asif',
      wa2: '923459387412',
      email: 'shehzadautotuningworkshop@gmail.com',
      mapUrl: 'https://maps.app.goo.gl/RnmqTyRBX7smSXh58',
      mapQuery: 'Shehzad Auto Tuning Workshop Tool Plaza Peshawar Ring Road Hayatabad Peshawar',
    },
    socials: [
      { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/', enabled: true },
      { id: 'facebook', name: 'Facebook', url: 'https://www.facebook.com/', enabled: true },
      { id: 'tiktok', name: 'TikTok', url: 'https://www.tiktok.com/', enabled: true },
      { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com/', enabled: true },
    ],
    nav: {
      ctaLabel: 'Book Now',
      ctaHref: '/book-appointment',
      items: [
        { key: 'home', label: 'Home', href: '/', spa: 'home', enabled: true },
        { key: 'tech', label: 'Technology', href: '/#technologies', spa: 'tech', enabled: true },
        { key: 'services', label: 'Services', href: '/services/', spa: '', enabled: true },
        { key: 'pricing', label: 'Pricing', href: '/pricing/', spa: '', enabled: true },
        { key: 'gallery', label: 'Gallery', href: '/work/', spa: '', enabled: true },
        { key: 'about', label: 'About', href: '/about/', spa: '', enabled: true },
        { key: 'contact', label: 'Contact', href: '/contact/', spa: '', enabled: true },
      ],
    },
    footer: {
      copyrightName: 'Shehzad Auto Tuning Workshop',
      note: 'All rights reserved.',
      showAdminLink: true,
      waveCards: [
        { src: '/src/assets/images/cutout_throttle.webp', alt: 'Throttle Body Tuning', label: 'Throttle', href: '/services/throttle-injector-cleaning/', kind: 'is-light-card is-landscape' },
        { src: '/imgs/tech1.jpg', alt: 'EFI Specialist Shehzad', label: 'Diagnostics', href: '/about/', kind: '' },
        { src: '/src/assets/images/cutout_engine.webp', alt: 'Full Engine Tuning', label: 'Engine Tune', href: '/services/computer-engine-tuning/', kind: 'is-light-card' },
        { src: '/imgs/hero.jpg', alt: 'Workshop Bay', label: 'Gallery', href: '/work/', kind: '' },
      ],
    },
    categories: [
      { id: 'cat-tuning', name: 'Full & Custom Tuning', slug: 'tuning', description: 'Complete engine tune-ups and custom setups tailored to your car.' },
      { id: 'cat-diagnostics', name: 'Diagnostics & EFI', slug: 'diagnostics', description: 'Computerized scanning, ECU faults, and sensor diagnostics.' },
      { id: 'cat-performance', name: 'Performance & Tune', slug: 'performance', description: 'Engine tuning, spark plugs, misfire repair, and fuel economy.' },
      { id: 'cat-cleaning', name: 'Cleaning & Flow', slug: 'cleaning', description: 'Throttle body, ultrasonic fuel injector, valve & silencer cleaning.' },
    ],
    services: [
      { id: 'svc-full-tuning', title: 'Full Engine Tuning', category: 'tuning', desc: 'Complete mechanical and computerized engine tuning covering throttle body, ultrasonic injectors, spark plugs, tappets, and final scan verification.', points: ['Full OBD-II pre- & post-service scan', 'Throttle, injectors & spark plugs serviced', 'Target idle RPM relearn & road test'], detailHref: '/services/computer-engine-tuning/', img: '/src/assets/images/cutout_engine.webp', isPhoto: false, published: true },
      { id: 'svc-custom-tuning', title: 'Custom Tuning', category: 'tuning', desc: 'Tailored setup tuned specifically for your car make, engine setup, and driving style — from smoother city mileage to sharper throttle response.', points: ['Custom air-fuel & throttle response setup', 'JDM, Hybrid & local vehicle calibrations', 'Built to owner preferences with live data'], detailHref: '/book-appointment?service=Custom%20Tuning', img: '/imgs/car.jpg', isPhoto: true, published: true },
      { id: 'svc-obd', title: 'Computerized OBD-II Diagnostics', category: 'diagnostics', desc: 'Live ECU scanning to isolate check-engine lights, sensor drifts, and intermittent electrical faults accurately.', points: ['Full DTC fault code scan, analysis & reset', 'Live fuel trim, O2 & MAF sensor graphs', 'ABS, transmission & body ECU inspection'], detailHref: '/services/obd-diagnostics/', img: '/src/assets/images/diagnostic_scanner_cutout.webp', isPhoto: false, published: true },
      { id: 'svc-tune', title: 'Computer Engine Tuning', category: 'performance', desc: 'Complete air-fuel, ignition, and idle calibration tailored to restore crisp throttle response and smooth power.', points: ['Target idle RPM & ECU adaptation relearn', 'Air filter, intake & breathing inspection', 'Post-service road check'], detailHref: '/services/computer-engine-tuning/', img: '/src/assets/images/cutout_engine.webp', isPhoto: false, published: true },
      { id: 'svc-throttle', title: 'Throttle Body Cleaning', category: 'cleaning', desc: 'Safe carbon decoking and electronic actuator calibration to cure rough idling, stalling, and hesitation.', points: ['Butterfly valve & bore decoking', 'MAF & MAP sensor cleaning', 'Computerized throttle position relearn'], detailHref: '/services/throttle-injector-cleaning/', img: '/src/assets/images/cutout_throttle.webp', isPhoto: false, published: true },
      { id: 'svc-injectors', title: 'Fuel Injector Cleaning', category: 'cleaning', desc: 'Ultrasonic bath and flow-bench spray balancing to recover atomization, cold starts, and fuel economy.', points: ['Ultrasonic carbon & varnish removal', 'Spray pattern, leak & flow-balance test', 'Fuel rail pressure & O-ring check'], detailHref: '/services/throttle-injector-cleaning/', img: '/src/assets/images/cutout_injectors.webp', isPhoto: false, published: true },
      { id: 'svc-plugs', title: 'Spark Plugs & Missing Solutions', category: 'performance', desc: 'Targeted ignition testing and misfire isolation to stop jerking under load, vibration, and hard morning starts.', points: ['Spark plug cleaning & precision re-gap', 'Ignition coil pack resistance testing', 'Cylinder-by-cylinder misfire diagnosis'], detailHref: '/services/engine-missing-solutions/', img: '/src/assets/images/cutout_sparkplugs.webp', isPhoto: false, published: true },
      { id: 'svc-efi', title: 'EFI Repair & Sensor Calibration', category: 'diagnostics', desc: 'Pinpoint troubleshooting for Japanese JDM, hybrid, and local EFI systems including intermittent wiring faults.', points: ['ECU communication & ground checks', 'TPS, crank, cam & coolant sensor testing', 'Fuel pump relay & harness repair'], detailHref: '/services/efi-repair/', img: '/imgs/tech1.jpg', isPhoto: true, published: true },
      { id: 'svc-mileage', title: 'Fuel Average & Mileage Boost', category: 'performance', desc: 'Efficiency recovery targeting rich mixtures, sluggish O2 feedback, and carbon-restricted airflow.', points: ['Short- & long-term fuel trim check', 'Air filter, PCV & intake leak inspection', 'Catalytic converter flow check'], detailHref: '/services/fuel-average-boost/', img: '/src/assets/images/injector_machine_cutout.webp', isPhoto: false, published: true },
      { id: 'svc-tappet', title: 'Tappet, Valve & Silencer Service', category: 'cleaning', desc: 'Mechanical valve clearance adjustment and exhaust cleaning for quieter, freer-revving engines.', points: ['Tappet clearance & noise adjustment', 'Catalytic & silencer carbon cleaning', 'Compression health & gasket check'], detailHref: '/contact/', img: '/imgs/hero.jpg', isPhoto: true, published: true },
    ],
    pricing: [
      { id: 'pkg-1', title: 'Basic Computer Scan', price: '1,000', per: '/ inspection', featured: false, ctaLabel: 'Book Scan', ctaHref: '/book/', features: ['Full OBD-II ECU system scan', 'DTC fault code reading & erase', 'Engine check light diagnosis', 'Live sensor health consultation'], published: true },
      { id: 'pkg-2', title: 'Complete EFI & Throttle Service', price: '2,500', per: '/ vehicle', featured: false, ctaLabel: 'Book EFI Service', ctaHref: '/book/', features: ['All basic computer scan features', 'Ultrasonic fuel injector bath', 'Electronic throttle body decoking', 'MAF & MAP sensor chemical cleansing', 'Target idle RPM computer relearn'], published: true },
      { id: 'pkg-3', title: '7-Step Signature Master Package', price: '4,000', per: '/ comprehensive', featured: true, ctaLabel: 'Book Master Package', ctaHref: '/book/', features: ['Full complete EFI & throttle overhaul', 'Spark plugs inspection, clean & re-gap', 'Catalytic converter chemical backwash', 'Fuel pressure regulator & pump check', 'Final road validation with Shehzad'], published: true },
    ],
    gallery: [
      { id: 'gal-1', title: 'Customer Vehicle Bay', caption: 'Workshop vehicle ready for tuning', src: '/imgs/car.jpg', href: '/work/', category: 'Workshop', published: true },
      { id: 'gal-2', title: 'Main Workshop Floor', caption: 'Hayatabad Ring Rd. tuning bay', src: '/imgs/hero.jpg', href: '/work/', category: 'Workshop', published: true },
      { id: 'gal-3', title: 'Diagnostic Station', caption: 'Lead specialist Shehzad at work', src: '/imgs/tech1.jpg', href: '/work/', category: 'Team', published: true },
      { id: 'gal-4', title: 'Mechanical Bench', caption: 'Tuner Asif servicing intake & plugs', src: '/imgs/tech2.jpg', href: '/work/', category: 'Team', published: true },
    ],
    testimonials: [
      { id: 'rev-1', name: 'Ahmad Khan', quote: "Excellent service! They diagnosed my car's issue accurately and provided the right solution. Highly recommended.", source: 'Workshop customer', rating: 5, avatar: '/site/assets/reviews/webp/avatar-ahmad.webp', published: true },
      { id: 'rev-2', name: 'Usman Ali', quote: 'Very professional and friendly staff. Great computerized car diagnostics service. Will definitely visit again.', source: 'Workshop customer', rating: 5, avatar: '/site/assets/reviews/webp/avatar-usman.webp', published: true },
      { id: 'rev-3', name: 'Bilal Ahmad', quote: 'Great experience! My car is running much better after injector cleaning. Good service and reasonable prices.', source: 'Workshop customer', rating: 5, avatar: '/site/assets/reviews/webp/avatar-bilal.webp', published: true },
      { id: 'rev-4', name: 'Hamza Shah', quote: 'Highly satisfied with their work. They explain problems clearly and provide professional service.', source: 'Workshop customer', rating: 5, avatar: '/site/assets/reviews/webp/avatar-hamza.webp', published: true },
      { id: 'rev-5', name: 'Faisal Khan', quote: 'One of the best places for computerized car diagnostics in Peshawar. Professional service and good customer care.', source: 'Workshop customer', rating: 5, avatar: '/site/assets/reviews/webp/avatar-faisal.webp', published: true },
      { id: 'rev-6', name: 'Zeeshan Ahmad', quote: 'Excellent workshop! Got my throttle body and spark plugs cleaned. Very happy with the service.', source: 'Workshop customer', rating: 5, avatar: '/site/assets/reviews/webp/avatar-zeeshan.webp', published: true },
    ],
    specialists: [
      { id: 'sp-1', name: 'Shehzad', role: 'Lead Diagnostician', bio: 'Specializing in Japanese JDM & Hybrid EFI systems, ECU communication, fuel trim recovery, and intermittent faults.', phone: '0305-9386182', wa: '923059386182', img: '/imgs/tech1.jpg' },
      { id: 'sp-2', name: 'Asif', role: 'Mechanical Tuner', bio: 'Specialist in throttle assemblies, intake manifold cleaning, spark plug gap indexing, and valvetrain tuning.', phone: '0345-9387412', wa: '923459387412', img: '/imgs/tech2.jpg' },
    ],
    heroSlides: [
      { id: 'hs-1', word: 'THROTTLE', title: 'Throttle Body Cleaning', subtitle: 'Carbon buildup removal, butterfly valve inspection & smooth idle relearn' },
      { id: 'hs-2', word: 'INJECTORS', title: 'Fuel Injector Service', subtitle: 'Ultrasonic cleaning basin, spray pattern balance & leak pressure testing' },
      { id: 'hs-3', word: 'IGNITION', title: 'Spark Plugs & Ignition', subtitle: 'Iridium plug testing, electrode gap inspection & coil check' },
      { id: 'hs-4', word: 'ENGINE', title: 'Full Engine & Tappet Tuning', subtitle: 'Valve clearance setting, camshaft inspection & live OBD scan' },
    ],
    centerFlow: {
      hubLabel: 'Shehzad Tuning',
      hubCaption: 'Full & Custom Hub',
      hubLogo: '/logo-3d-hd.png',
      accentColor: '#d9381e',
      nodes: [
        {
          id: 'obd',
          side: 'left',
          title: 'OBD-II Diagnostics',
          sub: 'Live scan & codes',
          tag: 'Diagnostics',
          desc: 'Connect the Launch X431 scanner to read engine fault codes, fuel trims, and live sensor readings before work begins.',
          href: '/services/obd-diagnostics/',
          cta: 'View Diagnostics',
          iconSrc: '/site/icons3d/icon_3d_dashboard.png',
        },
        {
          id: 'injectors',
          side: 'left',
          title: 'Injectors & Plugs',
          sub: 'Ultrasonic clean',
          tag: 'Fuel & Ignition',
          desc: 'Clean fuel injectors in an ultrasonic bath, compare spray balance across four glass cylinders, and inspect spark plugs.',
          href: '/services/throttle-injector-cleaning/',
          cta: 'View Service',
          iconSrc: '/site/icons3d/icon_3d_settings.png',
        },
        {
          id: 'full-tuning',
          side: 'left',
          title: 'Full Engine Tuning',
          sub: 'Complete tune-up',
          tag: 'Full Tuning',
          desc: 'Complete mechanical and computerized engine tuning: throttle body, injectors, spark plugs, tappet clearance, and final scan.',
          href: '/services/computer-engine-tuning/',
          cta: 'Explore Full Tuning',
          iconSrc: '/site/icons3d/icon_3d_wrench.png',
        },
        {
          id: 'custom-tuning',
          side: 'right',
          title: 'Custom Tuning',
          sub: 'Built to your car',
          tag: 'Custom Tuning',
          desc: 'Tailored air-fuel, throttle response, idle, and performance tuning set up specifically for your vehicle make, model, and driving style.',
          href: '/services/#catalog',
          cta: 'Request Custom Tune',
          iconSrc: '/site/icons3d/icon_3d_palette.png',
        },
        {
          id: 'pricing',
          side: 'right',
          title: 'Packages & Rates',
          sub: 'Rs. 1,000 – 4,000',
          tag: 'Transparent Pricing',
          desc: 'Clear upfront rates covering basic computer scans, complete EFI service, full 7-step tuning, and custom job quotes.',
          href: '/pricing/',
          cta: 'See Pricing',
          iconSrc: '/site/icons3d/icon_3d_pricing.png',
        },
        {
          id: 'book',
          side: 'right',
          title: 'Book a Visit',
          sub: '9:30 AM – 7:00 PM',
          tag: 'Direct Booking',
          desc: 'Send an appointment request online or call Shehzad directly to confirm a bay slot before visiting Hayatabad.',
          href: '/book-appointment',
          cta: 'Book Appointment',
        },
      ],
    },
    teamReel: {
      eyebrow: 'Full & Custom Tuning',
      title: 'Precision Services.\nBuilt for Your Car.',
      allLabel: 'All Services',
      autoplay: false,
    },
    pages: [
      { id: 'pg-home', slug: '/', title: 'Home', description: 'Main showroom landing page with services, technology, pricing, gallery, testimonials, and 3D map.', status: 'published', updatedAt: now, inNav: true },
      { id: 'pg-tech', slug: '/technology/', title: 'Technology', description: 'Interactive 3D scanner & ultrasonic injector bench showcase.', status: 'published', updatedAt: now, inNav: true },
      { id: 'pg-services', slug: '/services/', title: 'Services', description: 'Full catalog of diagnostics, engine tuning, and cleaning services.', status: 'published', updatedAt: now, inNav: true },
      { id: 'pg-pricing', slug: '/pricing/', title: 'Pricing', description: 'Protected wallet cards & interactive receipt printer pricing showcase.', status: 'published', updatedAt: now, inNav: true },
      { id: 'pg-work', slug: '/work/', title: 'Gallery', description: 'Workshop bay photography and tuning media library.', status: 'published', updatedAt: now, inNav: true },
      { id: 'pg-about', slug: '/about/', title: 'About', description: 'Meet Lead Diagnostician Shehzad and Mechanical Tuner Asif.', status: 'published', updatedAt: now, inNav: true },
      { id: 'pg-contact', slug: '/contact/', title: 'Contact', description: 'Direct phone, WhatsApp, inquiry form, and 3D Google Map pin.', status: 'published', updatedAt: now, inNav: true },
      { id: 'pg-book', slug: '/book-appointment/', title: 'Book Appointment', description: 'Customer service booking request form.', status: 'published', updatedAt: now, inNav: false },
      { id: 'pg-faq', slug: '/faq/', title: 'FAQ', description: 'Frequently asked questions about diagnostics & tuning.', status: 'published', updatedAt: now, inNav: false },
      { id: 'pg-privacy', slug: '/privacy/', title: 'Privacy Policy', description: 'Data privacy and form submission notice.', status: 'published', updatedAt: now, inNav: false },
      { id: 'pg-terms', slug: '/terms/', title: 'Terms', description: 'Service availability and booking terms.', status: 'published', updatedAt: now, inNav: false },
    ],
    sections: [
      { id: 'sec-services', order: 1, eyebrow: '01 / Services', title: 'Complete Engine Tuning', subtitle: 'Six core mechanical and electronic checks covered in a full tune-up.', visible: true, type: 'services' },
      { id: 'sec-tech', order: 2, eyebrow: '02 / Technology', title: 'How We Service Fuel & Ignition', subtitle: 'Electronic scanning and benchtop hardware testing from intake through final verification.', visible: true, type: 'technology' },
      { id: 'sec-pricing', order: 3, eyebrow: '03 / Pricing', title: 'Packages & Pricing', subtitle: 'Clear upfront rates with pre-inspection check and final computer scan.', visible: true, type: 'pricing' },
      { id: 'sec-specialists', order: 4, eyebrow: '04 / Specialists', title: 'Workshop Specialists', subtitle: 'Speak directly with the technicians who work on your car — clear quotes before we start.', visible: true, type: 'specialists' },
      { id: 'sec-gallery', order: 5, eyebrow: '05 / Gallery', title: 'Inside the Workshop', subtitle: 'Real photos from our tuning bay in Hayatabad, Peshawar.', visible: true, type: 'gallery' },
      { id: 'sec-testimonials', order: 6, eyebrow: '06 / Testimonials', title: 'What Drivers Say', subtitle: 'Real customer feedback shared with Shehzad Auto Tuning Workshop in Peshawar.', visible: true, type: 'testimonials' },
      { id: 'sec-location', order: 7, eyebrow: '07 / Location & Contact', title: 'Visit the Workshop', subtitle: 'Interactive 3D map with smooth tilt, rotation, and one-tap directions straight to our tuning bay.', visible: true, type: 'location' },
    ],
    seo: [
      { slug: '/', title: 'Shehzad Auto Tuning Workshop | Precision Engine Technology', description: 'Computerized diagnostics, EFI repair, throttle body & ultrasonic fuel injector cleaning in Hayatabad, Peshawar.', ogTitle: 'Shehzad Auto Tuning Workshop', ogDescription: 'Precision automotive diagnostics and engine tuning in Peshawar.', robots: 'index,follow', canonical: '/' },
      { slug: '/services/', title: 'Services — Shehzad Auto Tuning Workshop', description: 'OBD-II diagnostics, engine tuning, throttle body cleaning, fuel injector service, and spark plug maintenance.', ogTitle: 'Workshop Services — Shehzad Auto Tuning', ogDescription: 'Explore all workshop tuning & diagnostic services.', robots: 'index,follow', canonical: '/services/' },
      { slug: '/pricing/', title: 'Pricing & Packages — Shehzad Auto Tuning Workshop', description: 'Transparent PKR rates for computer scanning, EFI & throttle service, and 7-step signature tuning.', ogTitle: 'Workshop Pricing — Shehzad Auto Tuning', ogDescription: 'Clear upfront service packages in Hayatabad, Peshawar.', robots: 'index,follow', canonical: '/pricing/' },
      { slug: '/contact/', title: 'Contact & 3D Map — Shehzad Auto Tuning Workshop', description: 'Visit Tool Plaza, Peshawar Ring Rd., Hayatabad or call Shehzad (0305-9386182) and Asif (0345-9387412).', ogTitle: 'Contact Shehzad Auto Tuning Workshop', ogDescription: 'Directions, live map pin, and direct technician contact.', robots: 'index,follow', canonical: '/contact/' },
    ],
    customScripts: [],
    typography: {
      displayFont: 'Bricolage Grotesque',
      bodyFont: 'Plus Jakarta Sans',
      monoFont: 'JetBrains Mono',
      baseSize: 15,
      headingScale: 1.0,
      letterSpacing: '-0.02em',
    },
    layout: {
      containerWidth: 1260,
      cardRadius: 24,
      sectionGap: 36,
      glassBlur: 32,
      stickyNavbar: true,
      waveFooterEnabled: true,
      motionEnabled: true,
    },
    responsive: {
      desktop: { columns: 3, navMode: 'notch-inline', heroHeight: '100dvh', paddingX: 40 },
      tablet: { columns: 2, navMode: 'notch-drawer', heroHeight: '92dvh', paddingX: 24 },
      mobile: { columns: 1, navMode: 'notch-drawer', heroHeight: '88dvh', paddingX: 16, showBottomBar: true },
    },
    components: [
      { id: 'cmp-notch', name: 'Supaste Glass Notch Navbar', location: 'All pages', enabled: true, note: 'Floating dark glass header with mobile sheet, Admin & Install buttons.' },
      { id: 'cmp-wave-footer', name: 'Agenciex Wave Ribbon Footer', location: 'All pages', enabled: true, note: 'Moving orange sine-wave cards, copyright mark & social icons.' },
      { id: 'cmp-wallet', name: 'Pricing Wallet & Cards', location: '/pricing/', enabled: true, protected: true, note: 'Protected component — preserved untouched.' },
      { id: 'cmp-receipt', name: 'Pricing Receipt Printer', location: '/pricing/', enabled: true, protected: true, note: 'Protected component — preserved untouched.' },
      { id: 'cmp-map3d', name: 'Google Maps 3D Widget', location: 'Home & /contact/', enabled: true, note: 'Interactive 3D map centered on Tool Plaza, Hayatabad.' },
      { id: 'cmp-testimonials', name: 'Landing Testimonials', location: 'Home (#home-testimonials)', enabled: true, note: 'Displayed on landing page (hidden from top navigation).' },
      { id: 'cmp-analytics', name: 'First-Party Analytics Beacon', location: 'All pages', enabled: true, note: 'Records real visitors, page views, referrers & conversions.' },
    ],
    email: {
      provider: 'SMTP',
      fromName: 'Shehzad Auto Tuning Workshop',
      fromEmail: 'shehzadautotuningworkshop@gmail.com',
      replyTo: 'shehzadautotuningworkshop@gmail.com',
      notifyOnBooking: true,
      notifyOnInquiry: true,
      smtpConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS),
    },
    ownerProfile: {
      displayName: 'Shehzad (Owner)',
      roleTitle: 'Workshop Owner & Lead Diagnostician',
      phone: '0305-9386182',
      bio: 'Authorized owner of Shehzad Auto Tuning Workshop, Hayatabad, Peshawar.',
    },
    securitySettings: {
      sessionTimeoutHours: 12,
      strictOriginCheck: true,
      logFailedLogins: true,
      allowEmailPasswordFallback: true,
    },
  };
}

export function createDefaultMedia(): MediaAsset[] {
  const now = new Date().toISOString();
  return [
    { id: 'm-logo-hd', name: '3D Logo HD (Frameless)', url: '/logo-3d-hd.png', type: 'logo', source: 'local', createdAt: now },
    { id: 'm-logo-nav', name: '3D Logo Nav', url: '/logo-3d-nav.png', type: 'logo', source: 'local', createdAt: now },
    { id: 'm-engine', name: 'Engine Cutout', url: '/src/assets/images/cutout_engine.webp', type: 'cutout', source: 'local', createdAt: now },
    { id: 'm-throttle', name: 'Throttle Body Cutout', url: '/src/assets/images/cutout_throttle.webp', type: 'cutout', source: 'local', createdAt: now },
    { id: 'm-injectors', name: 'Fuel Injectors Cutout', url: '/src/assets/images/cutout_injectors.webp', type: 'cutout', source: 'local', createdAt: now },
    { id: 'm-plugs', name: 'Spark Plugs Cutout', url: '/src/assets/images/cutout_sparkplugs.webp', type: 'cutout', source: 'local', createdAt: now },
    { id: 'm-scanner', name: 'Diagnostic Scanner Cutout', url: '/src/assets/images/diagnostic_scanner_cutout.webp', type: 'cutout', source: 'local', createdAt: now },
    { id: 'm-bench', name: 'Injector Cleaning Bench', url: '/src/assets/images/injector_machine_cutout.webp', type: 'cutout', source: 'local', createdAt: now },
    { id: 'm-hero', name: 'Workshop Bay Photo', url: '/imgs/hero.jpg', type: 'image', source: 'local', createdAt: now },
    { id: 'm-car', name: 'Customer Car Bay', url: '/imgs/car.jpg', type: 'image', source: 'local', createdAt: now },
    { id: 'm-tech1', name: 'Shehzad Portrait', url: '/imgs/tech1.jpg', type: 'image', source: 'local', createdAt: now },
    { id: 'm-tech2', name: 'Asif Portrait', url: '/imgs/tech2.jpg', type: 'image', source: 'local', createdAt: now },
  ];
}

function createInitialStore(): AdminStoreData {
  const now = new Date().toISOString();
  return {
    config: createDefaultConfig(),
    media: createDefaultMedia(),
    bookings: [],
    messages: [],
    activities: [
      { id: 'act-init', actor: 'system', action: 'Control Center initialized', target: 'Owner security active', severity: 'info', createdAt: now },
    ],
    notifications: [
      { id: 'ntf-rls', title: 'Apply Supabase RLS SQL', body: 'Run supabase/owner_rls_policies.sql in your Supabase SQL Editor to lock down direct database access to h8426479@gmail.com.', category: 'security', read: false, createdAt: now },
    ],
    logins: [],
    errors: [],
    analytics: [],
    sessions: [],
  };
}

let cachedStore: AdminStoreData | null = null;

export function loadStore(): AdminStoreData {
  if (cachedStore) return cachedStore;
  ensureDirs();
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = JSON.parse(fs.readFileSync(STORE_PATH, 'utf-8')) as Partial<AdminStoreData>;
      const def = createInitialStore();
      const mergedConfig: SiteCmsConfig = {
        ...def.config,
        ...(raw.config || {}),
        centerFlow: raw.config?.centerFlow || def.config.centerFlow,
        teamReel: raw.config?.teamReel || def.config.teamReel,
      };
      let migrated = false;
      if ((raw.config?.version || 0) < 3) {
        if (!mergedConfig.categories.some((c) => c.slug === 'tuning')) {
          mergedConfig.categories = [def.config.categories[0], ...mergedConfig.categories];
        }
        const toPrepend = def.config.services.filter(
          (ds) =>
            (ds.id === 'svc-full-tuning' || ds.id === 'svc-custom-tuning') &&
            !mergedConfig.services.some((s) => s.id === ds.id),
        );
        if (toPrepend.length) {
          mergedConfig.services = [...toPrepend, ...mergedConfig.services];
        }
        mergedConfig.version = 3;
        migrated = true;
      }
      cachedStore = {
        config: mergedConfig,
        media: Array.isArray(raw.media) && raw.media.length ? raw.media : def.media,
        bookings: Array.isArray(raw.bookings) ? raw.bookings : [],
        messages: Array.isArray(raw.messages) ? raw.messages : [],
        activities: Array.isArray(raw.activities) ? raw.activities : def.activities,
        notifications: Array.isArray(raw.notifications) ? raw.notifications : def.notifications,
        logins: Array.isArray(raw.logins) ? raw.logins : [],
        errors: Array.isArray(raw.errors) ? raw.errors : [],
        analytics: Array.isArray(raw.analytics) ? raw.analytics : [],
        sessions: Array.isArray(raw.sessions) ? raw.sessions : [],
      };
      if (migrated) saveStore(cachedStore);
      return cachedStore;
    }
  } catch (err) {
    console.warn('Admin store read fallback:', err);
  }
  cachedStore = createInitialStore();
  saveStore(cachedStore);
  return cachedStore;
}

export function saveStore(data: AdminStoreData): void {
  ensureDirs();
  const tmp = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, STORE_PATH);
  cachedStore = data;
}

export function logActivity(store: AdminStoreData, actor: string, action: string, target: string, severity: ActivityEntry['severity'] = 'info'): void {
  store.activities.unshift({
    id: `act-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    actor,
    action: action.slice(0, 120),
    target: target.slice(0, 180),
    severity,
    createdAt: new Date().toISOString(),
  });
  if (store.activities.length > 300) store.activities.length = 300;
}

export function pushNotification(store: AdminStoreData, title: string, body: string, category: NotificationEntry['category']): void {
  store.notifications.unshift({
    id: `ntf-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    title: title.slice(0, 100),
    body: body.slice(0, 320),
    category,
    read: false,
    createdAt: new Date().toISOString(),
  });
  if (store.notifications.length > 150) store.notifications.length = 150;
}

export function logError(store: AdminStoreData, route: string, message: string, level: 'error' | 'warn' = 'error'): void {
  store.errors.unshift({
    id: `err-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    route: route.slice(0, 120),
    message: message.slice(0, 400),
    level,
    createdAt: new Date().toISOString(),
  });
  if (store.errors.length > 200) store.errors.length = 200;
}

export function getPublicConfig(config: SiteCmsConfig) {
  return {
    version: config.version,
    updatedAt: config.updatedAt,
    activePaletteId: config.activePaletteId,
    palettes: config.palettes,
    brand: config.brand,
    socials: config.socials,
    nav: config.nav,
    footer: config.footer,
    categories: config.categories,
    services: config.services.filter((s) => s.published !== false),
    pricing: config.pricing.filter((p) => p.published !== false),
    gallery: config.gallery.filter((g) => g.published !== false),
    testimonials: config.testimonials.filter((t) => t.published !== false),
    specialists: config.specialists,
    heroSlides: config.heroSlides,
    centerFlow: config.centerFlow,
    teamReel: config.teamReel,
    sections: config.sections,
    seo: config.seo,
    typography: config.typography,
    layout: config.layout,
    responsive: config.responsive,
    components: config.components.map((c) => ({ id: c.id, enabled: c.enabled })),
    customScripts: config.customScripts
      .filter((s) => s.enabled)
      .map((s) => ({ id: s.id, name: s.name, placement: s.placement, code: s.code })),
    general: {
      siteStatus: config.general.siteStatus,
      maintenanceMessage: config.general.maintenanceMessage,
      analyticsEnabled: config.general.analyticsEnabled,
      cookieNoticeEnabled: config.general.cookieNoticeEnabled,
      currency: config.general.currency,
    },
  };
}
