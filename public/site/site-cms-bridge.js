/* ==========================================================================
   Shehzad Auto Tuning Workshop — Shared Live Theme & CMS Bridge
   Applies active color palette + workshop content across the entire website
   from localStorage['satw_cms_v1'] with safe DOM rendering and URL checks.
   NOTE: Pricing page .uiverse-wallet & [data-uiverse-receipt] stay untouched.
   ========================================================================== */
(function () {
  var STORAGE_KEY = 'satw_cms_v1';
  var LEGACY_CONTENT_KEY = 'sa_content';

  var BUILTIN_PALETTES = [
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
      wave: '#ff5a36'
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
      wave: '#ff5a36'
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
      wave: '#2563eb'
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
      wave: '#1f8a58'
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
      wave: '#d17830'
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
      wave: '#e09124'
    }
  ];

  var DEFAULT_CMS = {
    version: 1,
    activePaletteId: 'motorsport-concrete',
    palettes: BUILTIN_PALETTES,
    brand: {
      name: 'Shehzad Auto Tuning Workshop',
      shortName: 'Shehzad',
      tagline: 'Tuning Today — Better Tomorrow',
      logo: '/logo-3d-nav.png',
      logoHd: '/logo-3d-hd.png',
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
      mapQuery: 'Shehzad Auto Tuning Workshop Tool Plaza Peshawar Ring Road Hayatabad Peshawar'
    },
    socials: [
      { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/', enabled: true },
      { id: 'facebook', name: 'Facebook', url: 'https://www.facebook.com/', enabled: true },
      { id: 'tiktok', name: 'TikTok', url: 'https://www.tiktok.com/', enabled: true },
      { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com/', enabled: true }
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
        { key: 'contact', label: 'Contact', href: '/contact/', spa: '', enabled: true }
      ]
    },
    footer: {
      copyrightName: 'Shehzad Auto Tuning Workshop',
      note: 'All rights reserved.',
      showAdminLink: true,
      waveCards: [
        { src: '/src/assets/images/cutout_throttle.webp', alt: 'Throttle Body Tuning', label: 'Throttle', href: '/services/throttle-injector-cleaning/', kind: 'is-light-card is-landscape' },
        { src: '/imgs/tech1.jpg', alt: 'EFI Specialist Shehzad', label: 'Diagnostics', href: '/about/', kind: '' },
        { src: '/src/assets/images/cutout_engine.webp', alt: 'Full Engine Tuning', label: 'Engine Tune', href: '/services/computer-engine-tuning/', kind: 'is-light-card' },
        { src: '/imgs/hero.jpg', alt: 'Workshop Bay', label: 'Gallery', href: '/work/', kind: '' }
      ]
    },
    services: [
      {
        id: 'svc-full-tuning',
        title: 'Full Engine Tuning',
        category: 'tuning',
        desc: 'Complete mechanical and computerized engine tuning covering throttle body, ultrasonic injectors, spark plugs, tappets, and final scan verification.',
        points: ['Full OBD-II pre- & post-service scan', 'Throttle, injectors & spark plugs serviced', 'Target idle RPM relearn & road test'],
        detailHref: '/services/computer-engine-tuning/',
        img: '/src/assets/images/cutout_engine.webp',
        isPhoto: false
      },
      {
        id: 'svc-custom-tuning',
        title: 'Custom Tuning',
        category: 'tuning',
        desc: 'Tailored setup tuned specifically for your car make, engine setup, and driving style — from smoother city mileage to sharper throttle response.',
        points: ['Custom air-fuel & throttle response setup', 'JDM, Hybrid & local vehicle calibrations', 'Built to owner preferences with live data'],
        detailHref: '/book-appointment?service=Custom%20Tuning',
        img: '/imgs/car.jpg',
        isPhoto: true
      },
      {
        id: 'svc-obd',
        title: 'Computerized OBD-II Diagnostics',
        category: 'diagnostics',
        desc: 'Live ECU scanning to isolate check-engine lights, sensor drifts, and intermittent electrical faults accurately.',
        points: ['Full DTC fault code scan, analysis & reset', 'Live fuel trim, O2 & MAF sensor graphs', 'ABS, transmission & body ECU inspection'],
        detailHref: '/services/obd-diagnostics/',
        img: '/src/assets/images/diagnostic_scanner_cutout.webp',
        isPhoto: false
      },
      {
        id: 'svc-tune',
        title: 'Computer Engine Tuning',
        category: 'performance',
        desc: 'Complete air-fuel, ignition, and idle calibration tailored to restore crisp throttle response and smooth power.',
        points: ['Target idle RPM & ECU adaptation relearn', 'Air filter, intake & breathing inspection', 'Post-service road check'],
        detailHref: '/services/computer-engine-tuning/',
        img: '/src/assets/images/cutout_engine.webp',
        isPhoto: false
      },
      {
        id: 'svc-throttle',
        title: 'Throttle Body Cleaning',
        category: 'cleaning',
        desc: 'Safe carbon decoking and electronic actuator calibration to cure rough idling, stalling, and hesitation.',
        points: ['Butterfly valve & bore decoking', 'MAF & MAP airflow sensor cleaning', 'Computerized throttle position relearn'],
        detailHref: '/services/throttle-injector-cleaning/',
        img: '/src/assets/images/cutout_throttle.webp',
        isPhoto: false
      },
      {
        id: 'svc-injectors',
        title: 'Fuel Injector Cleaning',
        category: 'cleaning',
        desc: 'Ultrasonic bath and flow-bench spray balancing to recover atomization, cold starts, and fuel economy.',
        points: ['Ultrasonic carbon & varnish removal', 'Spray pattern, leak & flow-balance test', 'Fuel rail pressure & O-ring check'],
        detailHref: '/services/throttle-injector-cleaning/',
        img: '/src/assets/images/cutout_injectors.webp',
        isPhoto: false
      },
      {
        id: 'svc-plugs',
        title: 'Spark Plugs & Missing Solutions',
        category: 'performance',
        desc: 'Targeted ignition testing and misfire isolation to stop jerking under load, vibration, and hard morning starts.',
        points: ['Spark plug cleaning & precision re-gap', 'Ignition coil pack resistance testing', 'Cylinder-by-cylinder misfire diagnosis'],
        detailHref: '/services/engine-missing-solutions/',
        img: '/src/assets/images/cutout_sparkplugs.webp',
        isPhoto: false
      },
      {
        id: 'svc-efi',
        title: 'EFI Repair & Sensor Calibration',
        category: 'diagnostics',
        desc: 'Pinpoint troubleshooting for Japanese JDM, hybrid, and local EFI systems including intermittent wiring faults.',
        points: ['ECU communication & ground checks', 'TPS, crank, cam & coolant sensor testing', 'Fuel pump relay & harness repair'],
        detailHref: '/services/efi-repair/',
        img: '/imgs/tech1.jpg',
        isPhoto: true
      },
      {
        id: 'svc-mileage',
        title: 'Fuel Average & Mileage Boost',
        category: 'performance',
        desc: 'Efficiency recovery targeting rich mixtures, sluggish O2 feedback, and carbon-restricted airflow.',
        points: ['Short- & long-term fuel trim check', 'Air filter, PCV & intake leak inspection', 'Catalytic converter flow check'],
        detailHref: '/services/fuel-average-boost/',
        img: '/src/assets/images/injector_machine_cutout.webp',
        isPhoto: false
      },
      {
        id: 'svc-tappet',
        title: 'Tappet, Valve & Silencer Service',
        category: 'cleaning',
        desc: 'Mechanical valve clearance adjustment and exhaust cleaning for quieter, freer-revving engines.',
        points: ['Tappet clearance & noise adjustment', 'Catalytic & silencer carbon cleaning', 'Compression health & gasket check'],
        detailHref: '/contact/',
        img: '/imgs/hero.jpg',
        isPhoto: true
      }
    ],
    pricing: [
      {
        id: 'pkg-1',
        title: 'Basic Computer Scan',
        price: '1,000',
        per: '/ inspection',
        featured: false,
        ctaLabel: 'Book Scan',
        ctaHref: '/book/',
        features: [
          'Full OBD-II ECU system scan',
          'Fault code reading & reset',
          'Check engine light diagnosis',
          'Live sensor health review'
        ]
      },
      {
        id: 'pkg-2',
        title: 'Complete EFI & Throttle Service',
        price: '2,500',
        per: '/ vehicle',
        featured: false,
        ctaLabel: 'Book EFI Service',
        ctaHref: '/book/',
        features: [
          'Everything in Basic Computer Scan',
          'Ultrasonic fuel injector cleaning',
          'Electronic throttle body cleaning',
          'MAF & MAP sensor cleaning',
          'Target idle RPM computer relearn'
        ]
      },
      {
        id: 'pkg-3',
        title: '7-Step Signature Master Package',
        price: '4,000',
        per: '/ comprehensive',
        featured: true,
        ctaLabel: 'Book Master Package',
        ctaHref: '/book/',
        features: [
          'Complete EFI & throttle service',
          'Spark plugs inspection, clean & re-gap',
          'Catalytic converter cleaning',
          'Fuel pressure & pump check',
          'Road test with Shehzad'
        ]
      }
    ],
    gallery: [
      { id: 'gal-1', title: 'Customer Vehicle Bay', caption: 'Workshop vehicle ready for tuning', src: '/imgs/car.jpg', href: '/work/' },
      { id: 'gal-2', title: 'Main Workshop Floor', caption: 'Hayatabad Ring Rd. tuning bay', src: '/imgs/hero.jpg', href: '/work/' },
      { id: 'gal-3', title: 'Diagnostic Station', caption: 'Lead specialist Shehzad at work', src: '/imgs/tech1.jpg', href: '/work/' },
      { id: 'gal-4', title: 'Mechanical Bench', caption: 'Tuner Asif servicing intake & plugs', src: '/imgs/tech2.jpg', href: '/work/' }
    ],
    testimonials: [
      { id: 'rev-1', name: 'Ahmad Khan', quote: "Excellent service! They diagnosed my car's issue accurately and provided the right solution. Highly recommended.", source: 'Workshop customer', avatar: '/site/assets/reviews/webp/avatar-ahmad.webp' },
      { id: 'rev-2', name: 'Usman Ali', quote: 'Very professional and friendly staff. Great computerized car diagnostics service. Will definitely visit again.', source: 'Workshop customer', avatar: '/site/assets/reviews/webp/avatar-usman.webp' },
      { id: 'rev-3', name: 'Bilal Ahmad', quote: 'Great experience! My car is running much better after injector cleaning. Good service and reasonable prices.', source: 'Workshop customer', avatar: '/site/assets/reviews/webp/avatar-bilal.webp' },
      { id: 'rev-4', name: 'Hamza Shah', quote: 'Highly satisfied with their work. They explain problems clearly and provide professional service.', source: 'Workshop customer', avatar: '/site/assets/reviews/webp/avatar-hamza.webp' },
      { id: 'rev-5', name: 'Faisal Khan', quote: 'One of the best places for computerized car diagnostics in Peshawar. Professional service and good customer care.', source: 'Workshop customer', avatar: '/site/assets/reviews/webp/avatar-faisal.webp' },
      { id: 'rev-6', name: 'Zeeshan Ahmad', quote: 'Excellent workshop! Got my throttle body and spark plugs cleaned. Very happy with the service.', source: 'Workshop customer', avatar: '/site/assets/reviews/webp/avatar-zeeshan.webp' }
    ],
    specialists: [
      {
        id: 'sp-1',
        name: 'Shehzad',
        role: 'Lead Diagnostician',
        bio: 'Specializing in Japanese JDM & Hybrid EFI systems, ECU communication, fuel trim recovery, and intermittent faults.',
        phone: '0305-9386182',
        wa: '923059386182',
        img: '/imgs/tech1.jpg'
      },
      {
        id: 'sp-2',
        name: 'Asif',
        role: 'Mechanical Tuner',
        bio: 'Specialist in throttle assemblies, intake manifold cleaning, spark plug gap indexing, and valvetrain tuning.',
        phone: '0345-9387412',
        wa: '923459387412',
        img: '/imgs/tech2.jpg'
      }
    ],
    heroSlides: [
      { id: 'hs-1', word: 'THROTTLE', title: 'Throttle Body Cleaning', subtitle: 'Carbon buildup removal, butterfly valve inspection & smooth idle relearn' },
      { id: 'hs-2', word: 'INJECTORS', title: 'Fuel Injector Service', subtitle: 'Ultrasonic cleaning basin, spray pattern balance & leak pressure testing' },
      { id: 'hs-3', word: 'IGNITION', title: 'Spark Plugs & Ignition', subtitle: 'Iridium plug testing, electrode gap inspection & coil check' },
      { id: 'hs-4', word: 'ENGINE', title: 'Full Engine & Tappet Tuning', subtitle: 'Valve clearance setting, camshaft inspection & live OBD scan' }
    ],
    inbox: {
      bookings: [],
      messages: []
    }
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function safeHex(value, fallback) {
    var s = String(value || '').trim();
    return /^#[0-9a-fA-F]{3,8}$/.test(s) ? s : fallback;
  }

  function safeUrl(value, allowHash) {
    var text = String(value || '').trim();
    if (!text) return '';
    if (allowHash && text.charAt(0) === '#') return text;
    if (text.charAt(0) === '/' && text.charAt(1) !== '/') return text;
    if (/^(tel:[0-9+\-\s()]+|mailto:[^\s@]+@[^\s@]+\.[^\s@]+)$/i.test(text)) return text;
    try {
      var u = new URL(text, window.location.origin);
      if (u.protocol === 'https:' || u.protocol === 'http:') return u.href;
    } catch (e) {}
    return '';
  }

  function hexToRgba(hex, alpha) {
    var h = safeHex(hex, '#101114').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16) || 0;
    var g = parseInt(h.slice(2, 4), 16) || 0;
    var b = parseInt(h.slice(4, 6), 16) || 0;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  function hexLuminance(hex) {
    var h = safeHex(hex, '#f4f2ee').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = (parseInt(h.slice(0, 2), 16) || 0) / 255;
    var g = (parseInt(h.slice(2, 4), 16) || 0) / 255;
    var b = (parseInt(h.slice(4, 6), 16) || 0) / 255;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function mergeDefaults(raw) {
    var base = deepClone(DEFAULT_CMS);
    if (!raw || typeof raw !== 'object') return base;
    if (typeof raw.activePaletteId === 'string') base.activePaletteId = raw.activePaletteId;
    if (Array.isArray(raw.palettes) && raw.palettes.length) base.palettes = raw.palettes;
    if (raw.brand && typeof raw.brand === 'object') {
      Object.keys(base.brand).forEach(function (k) {
        if (typeof raw.brand[k] === 'string') base.brand[k] = raw.brand[k];
      });
    }
    if (Array.isArray(raw.socials)) base.socials = raw.socials;
    if (raw.nav && typeof raw.nav === 'object') {
      if (typeof raw.nav.ctaLabel === 'string') base.nav.ctaLabel = raw.nav.ctaLabel;
      if (typeof raw.nav.ctaHref === 'string') base.nav.ctaHref = raw.nav.ctaHref;
      if (Array.isArray(raw.nav.items) && raw.nav.items.length) base.nav.items = raw.nav.items;
    }
    if (raw.footer && typeof raw.footer === 'object') {
      if (typeof raw.footer.copyrightName === 'string') base.footer.copyrightName = raw.footer.copyrightName;
      if (typeof raw.footer.note === 'string') base.footer.note = raw.footer.note;
      if (typeof raw.footer.showAdminLink === 'boolean') base.footer.showAdminLink = raw.footer.showAdminLink;
      if (Array.isArray(raw.footer.waveCards) && raw.footer.waveCards.length) base.footer.waveCards = raw.footer.waveCards;
    }
    ['services', 'pricing', 'gallery', 'testimonials', 'specialists', 'heroSlides'].forEach(function (key) {
      if (Array.isArray(raw[key])) base[key] = raw[key];
    });
    if (raw.inbox && typeof raw.inbox === 'object') {
      if (Array.isArray(raw.inbox.bookings)) base.inbox.bookings = raw.inbox.bookings;
      if (Array.isArray(raw.inbox.messages)) base.inbox.messages = raw.inbox.messages;
    }
    return base;
  }

  function load() {
    try {
      var str = localStorage.getItem(STORAGE_KEY);
      if (str) return mergeDefaults(JSON.parse(str));
    } catch (e) {}
    return deepClone(DEFAULT_CMS);
  }

  function syncLegacyContent(data) {
    try {
      var legacy = {};
      try {
        var existing = localStorage.getItem(LEGACY_CONTENT_KEY);
        if (existing) legacy = JSON.parse(existing) || {};
      } catch (e) {}
      var b = data.brand || {};
      legacy.brand_top = b.shortName || b.name || 'Shehzad';
      legacy.brand_sub = 'Auto Tuning Workshop';
      legacy.c_email = b.email || '';
      legacy.c_addr = b.address || '';
      legacy.c_hours = b.hours || '';
      legacy.m1_phone = b.phone1 || '';
      legacy.m2_phone = b.phone2 || '';
      legacy.m1_wa = b.wa1 || '';
      legacy.m2_wa = b.wa2 || '';
      legacy.map_link = b.mapUrl || '';
      legacy.foot_tagline = b.tagline || '';

      var pkgs = data.pricing || [];
      if (pkgs[0]) {
        legacy.pkg1_t = pkgs[0].title || '';
        legacy.pkg1_price = pkgs[0].price || '';
        legacy.pkg1_per = pkgs[0].per || '';
        legacy.pkg1_f = (pkgs[0].features || []).join('\n');
      }
      if (pkgs[1]) {
        legacy.pkg2_t = pkgs[1].title || '';
        legacy.pkg2_price = pkgs[1].price || '';
        legacy.pkg2_per = pkgs[1].per || '';
        legacy.pkg2_f = (pkgs[1].features || []).join('\n');
      }
      if (pkgs[2]) {
        legacy.pkg3_t = pkgs[2].title || '';
        legacy.pkg3_price = pkgs[2].price || '';
        legacy.pkg3_per = pkgs[2].per || '';
        legacy.pkg3_f = (pkgs[2].features || []).join('\n');
      }
      if (Array.isArray(data.specialists)) {
        if (data.specialists[0]) {
          legacy.m1_name = data.specialists[0].name || '';
          legacy.m1_role = data.specialists[0].role || '';
          legacy.m1_bio = data.specialists[0].bio || '';
          if (data.specialists[0].img) legacy.m1_image = data.specialists[0].img;
        }
        if (data.specialists[1]) {
          legacy.m2_name = data.specialists[1].name || '';
          legacy.m2_role = data.specialists[1].role || '';
          legacy.m2_bio = data.specialists[1].bio || '';
          if (data.specialists[1].img) legacy.m2_image = data.specialists[1].img;
        }
      }
      if (Array.isArray(data.gallery) && data.gallery.length) {
        legacy.gallery = data.gallery.map(function (g) { return g.src; }).filter(Boolean);
      }
      if (Array.isArray(data.testimonials)) {
        legacy.reviews = data.testimonials.map(function (r) {
          return {
            name: r.name || '',
            quote: r.quote || '',
            source_type: 'workshop-provided',
            source_label: r.source || 'Workshop customer',
            avatar_url: r.avatar || ''
          };
        });
      }
      if (Array.isArray(data.socials)) {
        data.socials.forEach(function (s) {
          if (s.id === 'instagram') legacy.ig_link = s.url;
          if (s.id === 'facebook') legacy.fb_link = s.url;
          if (s.id === 'youtube') legacy.yt_link = s.url;
          if (s.id === 'tiktok') legacy.tt_link = s.url;
        });
      }
      localStorage.setItem(LEGACY_CONTENT_KEY, JSON.stringify(legacy));
    } catch (e) {}
  }

  function save(next) {
    var clean = mergeDefaults(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch (e) {
      return false;
    }
    syncLegacyContent(clean);
    applyPalette(clean);
    return true;
  }

  function reset() {
    var def = deepClone(DEFAULT_CMS);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(LEGACY_CONTENT_KEY);
    } catch (e) {}
    applyPalette(def);
    return def;
  }

  function getActivePalette(data) {
    var list = (data && Array.isArray(data.palettes) && data.palettes.length) ? data.palettes : BUILTIN_PALETTES;
    var found = list.find(function (p) { return p && p.id === (data && data.activePaletteId); });
    return found || list[0] || BUILTIN_PALETTES[0];
  }

  function applyPalette(data) {
    var p = getActivePalette(data || load());
    if (!p) return;
    var bg = safeHex(p.bg, '#f4f2ee');
    var bgAlt = safeHex(p.bgAlt, '#ebe7df');
    var surface = safeHex(p.surface, '#ffffff');
    var ink = safeHex(p.ink, '#121316');
    var inkSoft = safeHex(p.inkSoft, '#3a3c42');
    var inkMuted = safeHex(p.inkMuted, '#666870');
    var line = safeHex(p.line, '#dedad2');
    var accent = safeHex(p.accent, '#d9381e');
    var notchBg = safeHex(p.notchBg, '#101114');
    var footerBg = safeHex(p.footerBg, '#111214');
    var wave = safeHex(p.wave, accent);
    var isDark = p.mode === 'dark' || hexLuminance(bg) < 0.32;

    var root = document.documentElement;
    root.setAttribute('data-satw-palette', p.id || 'custom');
    root.setAttribute('data-satw-mode', isDark ? 'dark' : 'light');

    // Inject dynamic theme override stylesheet (Pricing wallet & receipt printer excluded)
    var styleId = 'satw-dynamic-palette-css';
    var styleEl = document.getElementById(styleId);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      (document.head || document.documentElement).appendChild(styleEl);
    }

    var css =
      ':root{' +
      '--sh-bg-inner:' + bg + ';' +
      '--sh-bg-mid:' + bg + ';' +
      '--sh-bg-outer:' + bgAlt + ';' +
      '--sh-surface:' + surface + ';' +
      '--sh-surface-strong:' + surface + ';' +
      '--sh-surface-warm:' + bgAlt + ';' +
      '--sh-ink:' + ink + ';' +
      '--sh-ink-soft:' + inkSoft + ';' +
      '--sh-ink-muted:' + inkMuted + ';' +
      '--sh-hairline:' + line + ';' +
      '--sh-hairline-strong:' + line + ';' +
      '--sh-glass-border:' + line + ';' +
      '--sh-accent:' + ink + ';' +
      '--sh-coral:' + accent + ';' +
      '--sh-bronze:' + accent + ';' +
      '--bg:' + bg + ';' +
      '--bg2:' + bgAlt + ';' +
      '--paper:' + bg + ';' +
      '--bone:' + bgAlt + ';' +
      '--card:' + surface + ';' +
      '--ink:' + ink + ';' +
      '--copy:' + inkSoft + ';' +
      '--muted:' + inkMuted + ';' +
      '--line:' + line + ';' +
      '--red:' + accent + ';' +
      '--satw-wave:' + wave + ';' +
      '--satw-wave-glow:' + hexToRgba(wave, 0.42) + ';' +
      '--satw-foot-bg:' + footerBg + ';' +
      '--satw-notch-solid:' + notchBg + ';' +
      '}' +
      'html,body:not(.satw-admin-body){background:' + bg + ' !important;color:' + inkSoft + ' !important;color-scheme:' + (isDark ? 'dark' : 'light') + ';}' +
      '.satw-notch{background:linear-gradient(180deg,' + hexToRgba(notchBg, 0.56) + ' 0%,' + hexToRgba(notchBg, 0.68) + ' 100%) !important;}' +
      '.satw-notch::before{background:radial-gradient(circle at 0 100%,transparent 21.2px,' + hexToRgba(notchBg, 0.58) + ' 22px) !important;}' +
      '.satw-notch::after{background:radial-gradient(circle at 100% 100%,transparent 21.2px,' + hexToRgba(notchBg, 0.58) + ' 22px) !important;}' +
      '.satw-wave-ribbon{fill:' + wave + ' !important;}' +
      '.satw-ag-footer{background:' + footerBg + ' !important;}' +
      // Apply light/dark canvas cleanly only when user switches away from default or uses dark mode
      (p.id !== 'motorsport-concrete'
        ? 'html body:not(.satw-admin-body) :is(.tuning-suite-glass,.equip-card,.home-process-glass,.home-inquiry-glass,.srv-card,.srv-step,.srv-cta,.svc,.hcell,.master,.review-card,.pkg-card,.tech-member-card,.home-loc-info,.uiverse-package-detail,.uiverse-pricing-note,.faq-list details,.form-card,.srv-filter-bar):not(.uiverse-wallet *):not([data-uiverse-receipt] *){background:' + surface + ' !important;border-color:' + line + ' !important;color:' + inkSoft + ' !important;}' +
          'html body:not(.satw-admin-body) :is(.page-hero,.srv-hero){background:linear-gradient(180deg,' + surface + ' 0%,' + bgAlt + ' 100%) !important;border-bottom-color:' + line + ' !important;}' +
          'html body:not(.satw-admin-body) :is(.home-section-title,.equip-title,.tuning-item-title,.pkg-title,.pkg-price,.tech-member-name,.srv-card-title,.review-name,.home-loc-val,.uiverse-pricing-heading,.process-step-title,h1,h2,h3):not(.uiverse-wallet *):not([data-uiverse-receipt] *):not(.satw-ag-wordmark):not(.showroom-word){color:' + ink + ' !important;}' +
          'html body:not(.satw-admin-body) :is(.home-section-sub,.review-quote,.pkg-list li,.tuning-item-desc,.equip-desc,.tech-member-bio,.process-step-desc,.srv-card-desc,.srv-card-points li,.home-loc-label,.review-src):not(.uiverse-wallet *):not([data-uiverse-receipt] *){color:' + inkSoft + ' !important;}' +
          'html body:not(.satw-admin-body) :is(.home-section-eyebrow,.srv-hero-kicker,.srv-step-num,.pkg-card.featured .pkg-title,.tech-member-role,.section-number,.tuning-item-num,.process-num):not(.uiverse-wallet *):not([data-uiverse-receipt] *){color:' + accent + ' !important;}' +
          'html body:not(.satw-admin-body) :is(.tuning-item,.home-loc-row,.srv-filter-btn:not(.is-active)):not(.uiverse-wallet *):not([data-uiverse-receipt] *){background:' + bgAlt + ' !important;border-color:' + line + ' !important;color:' + inkSoft + ' !important;}' +
          'html body:not(.satw-admin-body) :is(input:not([type="checkbox"]):not([type="radio"]):not([type="color"]),select,textarea):not(.uiverse-wallet *):not([data-uiverse-receipt] *){background:' + bgAlt + ' !important;border-color:' + line + ' !important;color:' + ink + ' !important;}' +
          'html body:not(.satw-admin-body) :is(.pkg-card.featured){border-color:' + accent + ' !important;}' +
          'html body:not(.satw-admin-body) :is(.srv-card-book,.contact-btn,.tech-action-btn,a.btn.btn-red,button.btn.btn-red,.satw-map-btn-primary,.srv-filter-btn.is-active):not(.uiverse-wallet *):not([data-uiverse-receipt] *){background:' + accent + ' !important;border-color:' + accent + ' !important;color:#ffffff !important;-webkit-text-fill-color:#ffffff !important;}' +
          (isDark ? 'html body:not(.satw-admin-body) :is(.home-cta-secondary,.g-btn:not(.contact-btn):not(.tech-action-btn),.srv-card-link,.satw-map-badge):not(.uiverse-wallet *):not([data-uiverse-receipt] *){background:' + bgAlt + ' !important;border-color:' + line + ' !important;color:' + ink + ' !important;}' : '')
        : '');

    styleEl.textContent = css;
  }

  function applyHomeDOM(data) {
    var path = (window.location.pathname || '/').replace(/\/+$/, '') || '/';
    if (path !== '/' && path !== '/index.html') return;

    var b = data.brand || {};

    // Update Hero slide headlines if customized
    if (Array.isArray(data.heroSlides)) {
      var slideEls = document.querySelectorAll('.showroom-slide');
      data.heroSlides.forEach(function (sl, i) {
        var el = slideEls[i];
        if (!el) return;
        var word = el.querySelector('.showroom-word');
        var title = el.querySelector('.showroom-meta-title');
        var sub = el.querySelector('.showroom-meta-sub');
        if (word && sl.word) word.textContent = sl.word;
        if (title && sl.title) title.textContent = sl.title;
        if (sub && sl.subtitle) sub.textContent = sl.subtitle;
      });
    }

    // Update Pricing cards on Landing Page
    var pkgWrap = document.querySelector('#home-pricing .pricing-grid');
    if (pkgWrap && Array.isArray(data.pricing) && data.pricing.length) {
      pkgWrap.replaceChildren();
      data.pricing.forEach(function (pkg) {
        var card = document.createElement('div');
        card.className = 'pkg-card' + (pkg.featured ? ' featured' : '');

        var titleWrap = document.createElement('div');
        var titleEl = document.createElement('div');
        titleEl.className = 'pkg-title';
        titleEl.textContent = pkg.title || 'Workshop Package';
        titleWrap.appendChild(titleEl);

        var priceRow = document.createElement('div');
        priceRow.className = 'pkg-price-row';
        var priceEl = document.createElement('span');
        priceEl.className = 'pkg-price';
        priceEl.textContent = 'Rs. ' + (pkg.price || '0');
        var perEl = document.createElement('span');
        perEl.className = 'pkg-per';
        perEl.textContent = pkg.per || '/ vehicle';
        priceRow.append(priceEl, perEl);

        var ul = document.createElement('ul');
        ul.className = 'pkg-list';
        (pkg.features || []).forEach(function (feat) {
          var li = document.createElement('li');
          li.textContent = feat;
          ul.appendChild(li);
        });

        var btn = document.createElement('a');
        btn.href = safeUrl(pkg.ctaHref || '/book/') || '/book/';
        btn.className = 'g-btn pkg-btn' + (pkg.featured ? ' contact-btn' : '');
        btn.textContent = pkg.ctaLabel || 'Book Package';

        card.append(titleWrap, priceRow, ul, btn);
        pkgWrap.appendChild(card);
      });
    }

    // Update Specialists on Landing Page
    var teamWrap = document.querySelector('.team-grid');
    if (teamWrap && Array.isArray(data.specialists) && data.specialists.length) {
      teamWrap.replaceChildren();
      data.specialists.forEach(function (sp) {
        var card = document.createElement('div');
        card.className = 'tech-member-card';

        var media = document.createElement('div');
        media.className = 'tech-member-media';
        var img = document.createElement('img');
        img.src = safeUrl(sp.img || '/imgs/tech1.jpg') || '/imgs/tech1.jpg';
        img.alt = (sp.name || 'Specialist') + ' - ' + (sp.role || 'Technician');
        img.loading = 'lazy';
        media.appendChild(img);

        var body = document.createElement('div');
        body.className = 'tech-member-body';
        var role = document.createElement('div');
        role.className = 'tech-member-role';
        role.textContent = sp.role || 'Technician';
        var name = document.createElement('div');
        name.className = 'tech-member-name';
        name.textContent = sp.name || '';
        var bio = document.createElement('p');
        bio.className = 'tech-member-bio';
        bio.textContent = sp.bio || '';

        var actions = document.createElement('div');
        actions.className = 'tech-member-actions';
        if (sp.phone) {
          var telBtn = document.createElement('a');
          telBtn.href = 'tel:' + String(sp.phone).replace(/[^0-9+]/g, '');
          telBtn.className = 'g-btn contact-btn tech-call-btn';
          telBtn.textContent = sp.phone;
          actions.appendChild(telBtn);
        }
        if (sp.wa) {
          var waBtn = document.createElement('a');
          waBtn.href = 'https://wa.me/' + String(sp.wa).replace(/[^0-9]/g, '');
          waBtn.target = '_blank';
          waBtn.rel = 'noopener noreferrer';
          waBtn.className = 'g-btn tech-call-btn';
          waBtn.textContent = 'WhatsApp';
          actions.appendChild(waBtn);
        }

        body.append(role, name, bio, actions);
        card.append(media, body);
        teamWrap.appendChild(card);
      });
    }

    // Update Gallery Preview on Landing Page
    var galWrap = document.querySelector('.repo-gallery-grid');
    if (galWrap && Array.isArray(data.gallery) && data.gallery.length) {
      galWrap.replaceChildren();
      data.gallery.forEach(function (item) {
        var a = document.createElement('a');
        a.href = safeUrl(item.href || '/work/') || '/work/';
        a.className = 'repo-gallery-card';
        var img = document.createElement('img');
        img.src = safeUrl(item.src || '/imgs/hero.jpg') || '/imgs/hero.jpg';
        img.alt = item.title || item.caption || 'Workshop photo';
        img.loading = 'lazy';
        a.appendChild(img);
        galWrap.appendChild(a);
      });
    }

    // Update Testimonials on Landing Page (Orbiting Circles Spotlight or legacy grid)
    var orbitHost = document.getElementById('satw-testimonials-orbit');
    if (orbitHost && typeof window.SATW_RENDER_TESTIMONIALS_ORBIT === 'function' && Array.isArray(data.testimonials)) {
      window.SATW_RENDER_TESTIMONIALS_ORBIT(data.testimonials);
    }
    var revWrap = document.querySelector('#home-testimonials .reviews-grid');
    if (revWrap && Array.isArray(data.testimonials) && data.testimonials.length) {
      revWrap.replaceChildren();
      data.testimonials.forEach(function (r) {
        var card = document.createElement('div');
        card.className = 'review-card';

        var q = document.createElement('p');
        q.className = 'review-quote';
        q.textContent = '“' + (r.quote || '') + '”';

        var author = document.createElement('div');
        author.className = 'review-author';
        if (r.avatar && safeUrl(r.avatar)) {
          var av = document.createElement('img');
          av.className = 'review-avatar';
          av.src = safeUrl(r.avatar);
          av.alt = (r.name || 'Customer') + ' avatar';
          av.loading = 'lazy';
          author.appendChild(av);
        }
        var meta = document.createElement('div');
        var nm = document.createElement('div');
        nm.className = 'review-name';
        nm.textContent = r.name || 'Customer';
        var src = document.createElement('div');
        src.className = 'review-src';
        src.textContent = r.source || 'Workshop customer';
        meta.append(nm, src);
        author.appendChild(meta);

        card.append(q, author);
        revWrap.appendChild(card);
      });
    }

    // Update Location & Contact info card on Landing Page
    var locSection = document.getElementById('home-location');
    if (locSection) {
      var locLogo = locSection.querySelector('.home-loc-info img[src*="logo-3d"]');
      if (locLogo && safeUrl(b.logo)) locLogo.src = safeUrl(b.logo);
      var locTitle = locSection.querySelector('.home-loc-info div[style*="Bricolage"]');
      if (locTitle && b.name) {
        locTitle.textContent = b.name;
        locTitle.style.color = '';
      }
      var rows = locSection.querySelectorAll('.home-loc-row .home-loc-val');
      if (rows[0] && b.address) rows[0].textContent = b.address;
      if (rows[1] && b.hours) rows[1].textContent = b.hours;
      if (rows[2]) {
        rows[2].replaceChildren();
        var a1 = document.createElement('a');
        a1.href = 'tel:' + String(b.phone1 || '').replace(/[^0-9+]/g, '');
        a1.style.cssText = 'color:inherit;text-decoration:none;';
        a1.textContent = (b.phone1Label || 'Shehzad') + ': ' + (b.phone1 || '');
        var sep = document.createTextNode(' · ');
        var a2 = document.createElement('a');
        a2.href = 'tel:' + String(b.phone2 || '').replace(/[^0-9+]/g, '');
        a2.style.cssText = 'color:inherit;text-decoration:none;';
        a2.textContent = (b.phone2Label || 'Asif') + ': ' + (b.phone2 || '');
        rows[2].append(a1, sep, a2);
      }
      if (rows[3] && rows[3].tagName === 'A' && b.email) {
        rows[3].href = 'mailto:' + b.email;
        rows[3].textContent = b.email;
      }
      var mapBtn = locSection.querySelector('.home-loc-actions a[target="_blank"]');
      if (mapBtn && safeUrl(b.mapUrl)) mapBtn.href = safeUrl(b.mapUrl);
      var waBtn2 = locSection.querySelectorAll('.home-loc-actions a')[1];
      if (waBtn2 && b.wa1) {
        waBtn2.href = 'https://wa.me/' + String(b.wa1).replace(/[^0-9]/g, '');
        waBtn2.textContent = 'WhatsApp ' + (b.phone1Label || 'Workshop');
      }
      var callBtn = locSection.querySelectorAll('.home-loc-actions a')[2];
      if (callBtn && b.phone1) callBtn.href = 'tel:' + String(b.phone1).replace(/[^0-9+]/g, '');
    }
  }

  function applyServicesPageDOM(data) {
    var grid = document.getElementById('srv-grid');
    if (!grid || !Array.isArray(data.services) || !data.services.length) return;
    grid.replaceChildren();
    data.services.forEach(function (svc, idx) {
      var art = document.createElement('article');
      art.className = 'srv-card';
      art.setAttribute('data-category', svc.category || 'diagnostics');

      var body = document.createElement('div');
      body.className = 'srv-card-body';

      var meta = document.createElement('div');
      meta.className = 'srv-card-meta';
      var n = document.createElement('span');
      n.textContent = String(idx + 1).padStart(2, '0');
      var dot = document.createElement('span');
      dot.className = 'sep';
      dot.textContent = '·';
      var cat = document.createElement('span');
      cat.textContent = svc.category === 'cleaning' ? 'Cleaning & Flow' : (svc.category === 'performance' ? 'Performance & Tune' : 'Diagnostics & EFI');
      meta.append(n, dot, cat);

      var h3 = document.createElement('h3');
      h3.className = 'srv-card-title';
      h3.textContent = svc.title || 'Workshop Service';

      var desc = document.createElement('p');
      desc.className = 'srv-card-desc';
      desc.textContent = svc.desc || '';

      var ul = document.createElement('ul');
      ul.className = 'srv-card-points';
      (svc.points || []).forEach(function (pt) {
        var li = document.createElement('li');
        li.textContent = pt;
        ul.appendChild(li);
      });

      var actions = document.createElement('div');
      actions.className = 'srv-card-actions';
      var book = document.createElement('a');
      book.className = 'srv-card-book';
      book.href = '/book-appointment?service=' + encodeURIComponent(svc.title || '');
      book.textContent = 'Book Service';
      var det = document.createElement('a');
      det.className = 'srv-card-link';
      det.href = safeUrl(svc.detailHref || '/contact/') || '/contact/';
      det.textContent = 'Details →';
      actions.append(book, det);

      body.append(meta, h3, desc, ul, actions);

      var media = document.createElement('div');
      media.className = 'srv-card-media' + (svc.isPhoto ? ' is-photo' : '');
      var img = document.createElement('img');
      img.src = safeUrl(svc.img || '/src/assets/images/cutout_engine.webp') || '/src/assets/images/cutout_engine.webp';
      img.alt = svc.title || 'Workshop service';
      img.loading = 'lazy';
      img.referrerPolicy = 'no-referrer';
      media.appendChild(img);

      art.append(body, media);
      grid.appendChild(art);
    });
  }

  function recordLocalSubmission(kind, entry) {
    try {
      var data = load();
      var target = kind === 'booking' ? data.inbox.bookings : data.inbox.messages;
      target.unshift(Object.assign({
        id: 'local-' + Date.now() + '-' + Math.floor(Math.random() * 999),
        status: 'new',
        created_at: new Date().toISOString()
      }, entry));
      save(data);
    } catch (e) {}
  }

  window.SATW_CMS = {
    STORAGE_KEY: STORAGE_KEY,
    BUILTIN_PALETTES: BUILTIN_PALETTES,
    DEFAULT_CMS: DEFAULT_CMS,
    load: load,
    save: save,
    reset: reset,
    getActivePalette: getActivePalette,
    applyPalette: applyPalette,
    safeUrl: safeUrl,
    safeHex: safeHex,
    recordLocalSubmission: recordLocalSubmission,
    syncLegacyContent: syncLegacyContent
  };

  function applyDesignAndMeta(data) {
    if (!data || typeof data !== 'object') return;
    if (document.body && document.body.classList.contains('satw-admin-body')) return;

    // Typography & Layout CSS variables
    var t = data.typography || {};
    var l = data.layout || {};
    var root = document.documentElement;
    if (t.displayFont) root.style.setProperty('--font-display', '"' + String(t.displayFont).replace(/["\\]/g, '') + '", system-ui, sans-serif');
    if (t.bodyFont) root.style.setProperty('--font-body', '"' + String(t.bodyFont).replace(/["\\]/g, '') + '", system-ui, sans-serif');
    if (t.monoFont) root.style.setProperty('--font-mono', '"' + String(t.monoFont).replace(/["\\]/g, '') + '", ui-monospace, monospace');
    if (Number.isFinite(Number(l.containerWidth))) root.style.setProperty('--satw-container-w', Number(l.containerWidth) + 'px');
    if (Number.isFinite(Number(l.cardRadius))) root.style.setProperty('--satw-card-radius', Number(l.cardRadius) + 'px');
    if (Number.isFinite(Number(l.glassBlur))) root.style.setProperty('--satw-glass-blur', Number(l.glassBlur) + 'px');

    // SEO metadata & favicon matching current pathname
    if (data.brand && data.brand.favicon && safeUrl(data.brand.favicon)) {
      var fav = document.querySelector('link[rel="icon"]');
      if (fav) fav.setAttribute('href', safeUrl(data.brand.favicon));
    }
    if (Array.isArray(data.seo)) {
      var curPath = (window.location.pathname || '/').replace(/\/+$/, '') || '/';
      var match = data.seo.find(function (s) {
        var sp = String(s.slug || '/').replace(/\/+$/, '') || '/';
        return sp === curPath;
      });
      if (match) {
        if (match.title) document.title = match.title;
        if (match.description) {
          var metaDesc = document.querySelector('meta[name="description"]');
          if (metaDesc) metaDesc.setAttribute('content', match.description);
        }
        if (match.ogTitle) {
          var ogT = document.querySelector('meta[property="og:title"]');
          if (ogT) ogT.setAttribute('content', match.ogTitle);
        }
        if (match.ogDescription) {
          var ogD = document.querySelector('meta[property="og:description"]');
          if (ogD) ogD.setAttribute('content', match.ogDescription);
        }
        if (match.robots) {
          var rob = document.querySelector('meta[name="robots"]');
          if (!rob && document.head) {
            rob = document.createElement('meta');
            rob.setAttribute('name', 'robots');
            document.head.appendChild(rob);
          }
          if (rob) rob.setAttribute('content', match.robots);
        }
      }
    }

    // Apply landing page section visibility & headings from Sections Management
    if (Array.isArray(data.sections)) {
      var secMap = {
        'sec-services': '#home-services',
        'sec-tech': '#home-technology, #technologies',
        'sec-pricing': '#home-pricing',
        'sec-specialists': '#home-specialists, #home-team',
        'sec-gallery': '#home-gallery',
        'sec-testimonials': '#home-testimonials',
        'sec-location': '#home-location'
      };
      data.sections.forEach(function (sec) {
        var sel = secMap[sec.id];
        if (!sel) return;
        var el = document.querySelector(sel);
        if (!el) return;
        el.style.display = sec.visible === false ? 'none' : '';
        var eye = el.querySelector('.home-section-eyebrow');
        var ttl = el.querySelector('.home-section-title');
        var sub = el.querySelector('.home-section-sub');
        if (eye && sec.eyebrow) eye.textContent = sec.eyebrow;
        if (ttl && sec.title) ttl.textContent = sec.title;
        if (sub && sec.subtitle) sub.textContent = sec.subtitle;
      });
    }

    // Maintenance mode banner (non-blocking strip at bottom so owner & phone links stay reachable)
    var bannerId = 'satw-maintenance-banner';
    var existingBanner = document.getElementById(bannerId);
    if (data.general && data.general.siteStatus === 'maintenance') {
      if (!existingBanner && document.body) {
        existingBanner = document.createElement('div');
        existingBanner.id = bannerId;
        existingBanner.setAttribute('role', 'status');
        existingBanner.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9990;background:#141519;color:#fff;border:1px solid rgba(255,90,54,.6);border-radius:14px;padding:10px 16px;font:600 13px/1.4 "Plus Jakarta Sans",system-ui,sans-serif;text-align:center;box-shadow:0 12px 32px rgba(0,0,0,.4);';
        existingBanner.textContent = data.general.maintenanceMessage || 'Workshop maintenance in progress. Call us directly for urgent bookings.';
        document.body.appendChild(existingBanner);
      }
    } else if (existingBanner) {
      existingBanner.remove();
    }

    // Optional privacy notice strip controlled from General Settings
    var privacyId = 'satw-privacy-strip';
    var existingPrivacy = document.getElementById(privacyId);
    var dismissed = false;
    try { dismissed = localStorage.getItem('satw_privacy_ok') === '1'; } catch (e) {}
    if (data.general && data.general.cookieNoticeEnabled && !dismissed && document.body) {
      if (!existingPrivacy) {
        existingPrivacy = document.createElement('div');
        existingPrivacy.id = privacyId;
        existingPrivacy.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:9980;max-width:340px;background:#111318;color:#f3f4f6;border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:12px 14px;font:500 12px/1.45 "Plus Jakarta Sans",system-ui,sans-serif;box-shadow:0 14px 36px rgba(0,0,0,.35);display:flex;align-items:center;gap:12px;';
        var pTxt = document.createElement('span');
        pTxt.textContent = 'We use first-party analytics only — no ad cookies.';
        var pBtn = document.createElement('button');
        pBtn.type = 'button';
        pBtn.textContent = 'Got it';
        pBtn.style.cssText = 'background:#d9381e;color:#fff;border:0;border-radius:8px;padding:6px 10px;font-weight:700;font-size:11px;cursor:pointer;white-space:nowrap;';
        pBtn.addEventListener('click', function () {
          try { localStorage.setItem('satw_privacy_ok', '1'); } catch (e) {}
          existingPrivacy.remove();
        });
        existingPrivacy.append(pTxt, pBtn);
        document.body.appendChild(existingPrivacy);
      }
    } else if (existingPrivacy) {
      existingPrivacy.remove();
    }

    // Optional component visibility toggles (never touches wallet or receipt printer)
    if (Array.isArray(data.components)) {
      var map = {};
      data.components.forEach(function (c) { map[c.id] = c.enabled !== false; });
      var revSec = document.getElementById('home-testimonials');
      if (revSec && map['cmp-testimonials'] === false) revSec.style.display = 'none';
      var waveFoot = document.querySelector('.satw-ag-footer');
      if (waveFoot && map['cmp-wave-footer'] === false) waveFoot.style.display = 'none';
      else if (waveFoot && map['cmp-wave-footer'] === true) waveFoot.style.display = '';
      var notchNav = document.querySelector('.satw-notch-wrap');
      if (notchNav && map['cmp-notch'] === false) notchNav.style.display = 'none';
      else if (notchNav && map['cmp-notch'] === true) notchNav.style.display = '';
      var mapWrap = document.querySelector('.satw-3d-map-shell, #workshop-3d-map, [data-workshop-map]');
      if (mapWrap && map['cmp-map3d'] === false) mapWrap.style.display = 'none';
      else if (mapWrap && map['cmp-map3d'] === true) mapWrap.style.display = '';
    }

    // Live sync Center Flow Hub (Home) & TeamReel Showcase (/services/)
    if (data.centerFlow && typeof data.centerFlow === 'object') {
      window.SATW_CENTER_FLOW_CONFIG = data.centerFlow;
      if (typeof window.SATW_REINIT_CENTER_FLOW === 'function') {
        window.SATW_REINIT_CENTER_FLOW(data.centerFlow);
      }
    }
    if (data.teamReel || Array.isArray(data.services) || Array.isArray(data.categories)) {
      var trCfg = Object.assign({}, data.teamReel || {}, {
        services: Array.isArray(data.services) ? data.services : undefined,
        categories: Array.isArray(data.categories) ? data.categories : undefined
      });
      window.SATW_TEAM_REEL_CONFIG = trCfg;
      if (typeof window.SATW_REINIT_TEAM_REEL === 'function') {
        window.SATW_REINIT_TEAM_REEL(trCfg);
      }
    }
  }

  // Instant palette paint (prevents flash of wrong theme)
  var initialData = load();
  applyPalette(initialData);

  function hydratePage() {
    var current = load();
    // Skip public DOM patching inside the Admin Panel itself
    if (document.body && document.body.classList.contains('satw-admin-body')) return;
    applyDesignAndMeta(current);
    applyHomeDOM(current);
    applyServicesPageDOM(current);
  }

  function syncFromServer() {
    if (document.body && document.body.classList.contains('satw-admin-body')) return;
    fetch('/api/public/site-config', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (remote) {
        if (!remote || typeof remote !== 'object') return;
        var merged = mergeDefaults(remote);
        // Preserve extra server-only fields (typography, layout, seo, general, components, centerFlow, teamReel)
        ['typography', 'layout', 'responsive', 'sections', 'seo', 'general', 'components', 'customScripts', 'centerFlow', 'teamReel', 'categories'].forEach(function (k) {
          if (remote[k] !== undefined) merged[k] = remote[k];
        });
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(merged)); } catch (e) {}
        applyPalette(merged);
        applyDesignAndMeta(merged);
        applyHomeDOM(merged);
        applyServicesPageDOM(merged);
      })
      .catch(function () {});
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      hydratePage();
      syncFromServer();
    });
  } else {
    hydratePage();
    syncFromServer();
  }

  // Live cross-tab update when Admin Panel saves changes in another tab!
  window.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY) {
      var updated = load();
      applyPalette(updated);
      hydratePage();
    }
  });
})();
