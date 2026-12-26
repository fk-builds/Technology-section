/* ==========================================================================
   Shehzad Auto Tuning Workshop — Unified Notch Navbar & Agenciex Wave Footer
   Mounts identically on Home (/) and every single sub-page.
   Zero dependencies, 60fps compositor-only animations, prefers-reduced-motion safe.
   ========================================================================== */
(function () {
  if (window.__SATW_SHELL_LOADED__) return;
  window.__SATW_SHELL_LOADED__ = true;

  var path = (window.location.pathname || '/').replace(/\/+$/, '') || '/';
  var isHome = path === '/' || path === '/index.html';

  var cmsApi = window.SATW_CMS || null;
  var cms = cmsApi && cmsApi.load ? cmsApi.load() : null;

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }

  function safeUrl(v, allowHash) {
    if (cmsApi && cmsApi.safeUrl) return cmsApi.safeUrl(v, allowHash);
    var t = String(v || '').trim();
    if (!t) return '';
    if (allowHash && t.charAt(0) === '#') return t;
    if (t.charAt(0) === '/' && t.charAt(1) !== '/') return t;
    if (/^(tel:[0-9+\-\s()]+|mailto:[^\s@]+@[^\s@]+\.[^\s@]+)$/i.test(t)) return t;
    try {
      var u = new URL(t, window.location.origin);
      if (u.protocol === 'https:' || u.protocol === 'http:') return u.href;
    } catch (e) {}
    return '';
  }

  var BRAND = (cms && cms.brand) || {};
  var BRAND_NAME = BRAND.name || 'Shehzad Auto Tuning Workshop';
  var BRAND_LOGO = safeUrl(BRAND.logo || '/logo-3d-nav.png') || '/logo-3d-nav.png';
  var PHONE1 = BRAND.phone1 || '0305-9386182';
  var PHONE1_LABEL = BRAND.phone1Label || 'Shehzad';
  var PHONE1_TEL = String(PHONE1).replace(/[^0-9+]/g, '');
  var WA1 = String(BRAND.wa1 || '923059386182').replace(/[^0-9]/g, '');
  var PHONE2 = BRAND.phone2 || '0345-9387412';
  var PHONE2_TEL = String(PHONE2).replace(/[^0-9+]/g, '');
  var ADDRESS_SHORT = BRAND.address ? String(BRAND.address) : 'Tool Plaza, Peshawar Ring Rd., Hayatabad, Peshawar';
  var HOURS_SHORT = BRAND.hours ? String(BRAND.hours) : 'Daily 9:30 AM–7:00 PM';
  var MAP_URL = safeUrl(BRAND.mapUrl || 'https://maps.app.goo.gl/RnmqTyRBX7smSXh58') || 'https://maps.app.goo.gl/RnmqTyRBX7smSXh58';

  var DEFAULT_NAV_ITEMS = [
    { href: '/', label: 'Home', key: 'home', spa: 'home', enabled: true },
    { href: '/#technologies', label: 'Technology', key: 'tech', spa: 'tech', enabled: true },
    { href: '/services/', label: 'Services', key: 'services', enabled: true },
    { href: '/pricing/', label: 'Pricing', key: 'pricing', enabled: true },
    { href: '/work/', label: 'Gallery', key: 'gallery', enabled: true },
    { href: '/about/', label: 'About', key: 'about', enabled: true },
    { href: '/contact/', label: 'Contact', key: 'contact', enabled: true }
  ];

  var NAV_ITEMS = ((cms && cms.nav && Array.isArray(cms.nav.items) && cms.nav.items.length) ? cms.nav.items : DEFAULT_NAV_ITEMS)
    .filter(function (item) { return item && item.enabled !== false && item.label; });

  var CTA_LABEL = (cms && cms.nav && cms.nav.ctaLabel) || 'Book Now';
  var CTA_HREF = safeUrl((cms && cms.nav && cms.nav.ctaHref) || '/book-appointment') || '/book-appointment';

  // Keep mobile expanded sheet identical to desktop — zero duplicate buttons
  var SHEET_ITEMS = NAV_ITEMS.slice();

  var SOCIAL_SVGS = {
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.43.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.43.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.72 3.72 0 0 1-1.38-.9 3.72 3.72 0 0 1-.9-1.38c-.16-.43-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.43-.16 1.06-.36 2.23-.41 1.27-.06 1.65-.07 4.85-.07Zm0 1.8c-3.15 0-3.52.01-4.76.07-.95.04-1.46.2-1.8.33-.45.18-.77.38-1.11.72-.34.34-.54.66-.72 1.11-.13.34-.29.85-.33 1.8-.06 1.24-.07 1.61-.07 4.76s.01 3.52.07 4.76c.04.95.2 1.46.33 1.8.18.45.38.77.72 1.11.34.34.66.54 1.11.72.34.13.85.29 1.8.33 1.24.06 1.61.07 4.76.07s3.52-.01 4.76-.07c.95-.04 1.46-.2 1.8-.33.45-.18.77-.38 1.11-.72.34-.34.54-.66.72-1.11.13-.34.29-.85.33-1.8.06-1.24.07-1.61.07-4.76s-.01-3.52-.07-4.76c-.04-.95-.2-1.46-.33-1.8-.18-.45-.38-.77-.72-1.11a2.1 2.1 0 0 0-1.11-.72c-.34-.13-.85-.29-1.8-.33-1.24-.06-1.61-.07-4.76-.07Zm0 3.07a4.97 4.97 0 1 1 0 9.94 4.97 4.97 0 0 1 0-9.94Zm0 1.8a3.17 3.17 0 1 0 0 6.34 3.17 3.17 0 0 0 0-6.34Zm6.33-2.08a1.16 1.16 0 1 1-2.32 0 1.16 1.16 0 0 1 2.32 0Z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21.9v-8.6h2.9l.44-3.36H13.5V7.8c0-.97.27-1.63 1.66-1.63h1.78V3.16c-.31-.04-1.36-.13-2.59-.13-2.56 0-4.32 1.56-4.32 4.44v2.47H7.13v3.36h2.9v8.6h3.47Z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.43 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.58 7.19a2.51 2.51 0 0 0-1.77-1.78C18.25 5 12 5 12 5s-6.25 0-7.81.41A2.51 2.51 0 0 0 2.42 7.2 26.2 26.2 0 0 0 2 12a26.2 26.2 0 0 0 .42 4.81 2.51 2.51 0 0 0 1.77 1.78C5.75 19 12 19 12 19s6.25 0 7.81-.41a2.51 2.51 0 0 0 1.77-1.78A26.2 26.2 0 0 0 22 12a26.2 26.2 0 0 0-.42-4.81ZM10 15.02V8.98L15.2 12 10 15.02Z"/></svg>',
    default: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm6.93 9h-3.09a15.3 15.3 0 0 0-1.2-5 8 8 0 0 1 4.29 5ZM12 4.08A13.1 13.1 0 0 1 13.84 11h-3.68A13.1 13.1 0 0 1 12 4.08ZM4.26 13H7.4a15.2 15.2 0 0 0 1.15 4.86A8 8 0 0 1 4.26 13Zm3.14-2H4.26a8 8 0 0 1 4.29-5A15.3 15.3 0 0 0 7.4 11Zm4.6 8.92A13.1 13.1 0 0 1 10.16 13h3.68A13.1 13.1 0 0 1 12 19.92ZM15.45 17.86A15.2 15.2 0 0 0 16.6 13h3.14a8 8 0 0 1-4.29 4.86Z"/></svg>'
  };

  var DEFAULT_SOCIALS = [
    { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/', enabled: true },
    { id: 'facebook', name: 'Facebook', url: 'https://www.facebook.com/', enabled: true },
    { id: 'tiktok', name: 'TikTok', url: 'https://www.tiktok.com/', enabled: true },
    { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com/', enabled: true }
  ];

  var SOCIAL_LINKS = ((cms && Array.isArray(cms.socials)) ? cms.socials : DEFAULT_SOCIALS)
    .filter(function (s) { return s && s.enabled !== false && safeUrl(s.url || s.href); })
    .map(function (s) {
      var idKey = String(s.id || s.name || '').toLowerCase();
      var svgKey = SOCIAL_SVGS[idKey] ? idKey : (idKey.indexOf('insta') !== -1 ? 'instagram' : idKey.indexOf('face') !== -1 ? 'facebook' : idKey.indexOf('tik') !== -1 ? 'tiktok' : idKey.indexOf('you') !== -1 ? 'youtube' : 'default');
      return {
        name: s.name || idKey || 'Social',
        href: safeUrl(s.url || s.href),
        svg: SOCIAL_SVGS[svgKey]
      };
    });

  function detectActive() {
    if (isHome) return window.location.hash === '#technologies' ? 'tech' : 'home';
    if (path.indexOf('/services') === 0) return 'services';
    if (path.indexOf('/pricing') === 0 || path.indexOf('/packages') === 0) return 'pricing';
    if (path.indexOf('/technology') === 0 || path.indexOf('/machinery') === 0) return 'tech';
    if (path.indexOf('/work') === 0 || path.indexOf('/gallery') === 0 || path.indexOf('/projects') === 0) return 'gallery';
    if (path.indexOf('/about') === 0) return 'about';
    if (path.indexOf('/contact') === 0 || path.indexOf('/faq') === 0) return 'contact';
    return '';
  }

  var activeKey = detectActive();

  function buildNotch() {
    var backdrop = document.createElement('div');
    backdrop.className = 'satw-notch-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');

    var wrap = document.createElement('div');
    wrap.className = 'satw-notch-wrap';

    var desktopLinks = NAV_ITEMS.map(function (item) {
      var cls = 'satw-notch-link' + (item.key === activeKey ? ' is-active' : '');
      var spaAttr = isHome && item.spa ? ' data-go-page="' + esc(item.spa) + '"' : '';
      var curAttr = item.key === activeKey ? ' aria-current="page"' : '';
      var href = isHome && item.spa ? (item.spa === 'home' ? '#home' : '#technologies') : (safeUrl(item.href, true) || '/');
      return '<a href="' + esc(href) + '" class="' + cls + '" data-satw-key="' + esc(item.key || '') + '"' + spaAttr + curAttr + '>' + esc(item.label) + '</a>';
    }).join('');

    var sheetLinks = SHEET_ITEMS.map(function (item) {
      var cls = 'satw-sheet-link' + (item.key === activeKey ? ' is-active' : '');
      var spaAttr = isHome && item.spa ? ' data-go-page="' + esc(item.spa) + '"' : '';
      var href = isHome && item.spa ? (item.spa === 'home' ? '#home' : '#technologies') : (safeUrl(item.href, true) || '/');
      return '<a href="' + esc(href) + '" class="' + cls + '" data-satw-key="' + esc(item.key || '') + '"' + spaAttr + '><span>' + esc(item.label) + '</span><span class="satw-sheet-link-dot" aria-hidden="true"></span></a>';
    }).join('');

    var homeHref = isHome ? '#home' : '/';
    var homeSpa = isHome ? ' data-go-page="home"' : '';

    wrap.innerHTML =
      '<nav class="satw-notch" id="satw-notch" aria-label="Primary navigation">' +
        '<div class="satw-notch-bar">' +
          '<a href="' + homeHref + '" class="satw-notch-brand"' + homeSpa + ' aria-label="' + esc(BRAND_NAME) + ' home">' +
            '<span class="satw-notch-logo"><img src="' + esc(BRAND_LOGO) + '" alt="' + esc(BRAND_NAME) + ' 3D logo"></span>' +
            '<span class="satw-notch-brand-text">' + esc(BRAND_NAME) + '</span>' +
          '</a>' +
          '<div class="satw-notch-links">' + desktopLinks + '</div>' +
          '<div class="satw-notch-actions">' +
            '<a href="' + esc(CTA_HREF) + '" class="satw-notch-cta">' + esc(CTA_LABEL) + '</a>' +
            '<button type="button" class="satw-notch-toggle" id="satw-notch-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="satw-notch-sheet">' +
              '<span class="satw-burger-lines" aria-hidden="true"><span></span><span></span><span></span></span>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="satw-notch-sheet" id="satw-notch-sheet" aria-hidden="true">' +
          '<div class="satw-notch-sheet-inner">' +
            '<div class="satw-sheet-nav">' + sheetLinks + '</div>' +
            '<a href="' + esc(CTA_HREF) + '" class="satw-sheet-cta">' + esc(CTA_LABEL) + '</a>' +
            '<div class="satw-sheet-util-row" aria-label="Quick actions">' +
              '<a href="/admin" class="satw-sheet-util-btn satw-sheet-admin-btn">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>' +
                '<span>Admin Panel</span>' +
              '</a>' +
              '<button type="button" class="satw-sheet-util-btn satw-sheet-install-btn" id="satw-install-app-btn">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>' +
                '<span id="satw-install-label">Install App</span>' +
              '</button>' +
            '</div>' +
            '<div class="satw-install-hint" id="satw-install-hint" role="status" aria-live="polite"></div>' +
            '<div class="satw-sheet-meta">' +
              '<a href="tel:' + esc(PHONE1_TEL) + '">' + esc(PHONE1_LABEL) + ': ' + esc(PHONE1) + '</a>' +
              '<a href="https://wa.me/' + esc(WA1) + '" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>' +
              '<span>Hayatabad, Peshawar</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</nav>';

    document.body.prepend(wrap);
    document.body.prepend(backdrop);

    var notch = wrap.querySelector('#satw-notch');
    var toggle = wrap.querySelector('#satw-notch-toggle');
    var sheet = wrap.querySelector('#satw-notch-sheet');
    var open = false;

    function setOpen(next) {
      open = !!next;
      notch.classList.toggle('is-open', open);
      backdrop.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      sheet.setAttribute('aria-hidden', open ? 'false' : 'true');
      document.body.style.overflow = open ? 'hidden' : '';
    }

    toggle.addEventListener('click', function () {
      setOpen(!open);
    });

    backdrop.addEventListener('click', function () {
      setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && open) setOpen(false);
    });

    wrap.querySelectorAll('.satw-sheet-link, .satw-sheet-cta, .satw-sheet-admin-btn').forEach(function (el) {
      el.addEventListener('click', function () {
        setOpen(false);
      });
    });

    // Real Install App action (no floating popup — only triggered by the menu button)
    var installBtn = wrap.querySelector('#satw-install-app-btn');
    var installLabel = wrap.querySelector('#satw-install-label');
    var installHint = wrap.querySelector('#satw-install-hint');
    var deferredPrompt = window.__SATW_INSTALL_PROMPT__ || null;

    function isStandalone() {
      return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
    }

    function markInstalled() {
      if (installBtn) installBtn.classList.add('is-installed');
      if (installLabel) installLabel.textContent = 'Installed ✓';
      if (installHint) installHint.classList.remove('is-show');
    }

    if (isStandalone()) markInstalled();

    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
      navigator.serviceWorker.register('/service-worker.js', { scope: '/' }).catch(function () {});
    }

    window.addEventListener('beforeinstallprompt', function (event) {
      event.preventDefault();
      deferredPrompt = event;
      window.__SATW_INSTALL_PROMPT__ = event;
    });

    window.addEventListener('appinstalled', function () {
      deferredPrompt = null;
      window.__SATW_INSTALL_PROMPT__ = null;
      markInstalled();
    });

    if (installBtn) {
      installBtn.addEventListener('click', function () {
        if (isStandalone()) {
          if (installHint) {
            installHint.textContent = 'Shehzad Auto Tuning Workshop is already installed on your device.';
            installHint.classList.add('is-show');
          }
          return;
        }
        var activePrompt = deferredPrompt || window.__SATW_INSTALL_PROMPT__;
        if (activePrompt && typeof activePrompt.prompt === 'function') {
          activePrompt.prompt();
          activePrompt.userChoice.then(function (choice) {
            if (choice && choice.outcome === 'accepted') markInstalled();
            deferredPrompt = null;
            window.__SATW_INSTALL_PROMPT__ = null;
          }).catch(function () {});
          return;
        }
        var ua = navigator.userAgent || '';
        var isIOS = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
        if (installHint) {
          installHint.textContent = isIOS
            ? 'Safari Share button tap karein phir "Add to Home Screen" choose karein.'
            : 'Browser menu (⋮) kholein aur "Install app" ya "Add to Home screen" par tap karein.';
          installHint.classList.add('is-show');
        }
      });
    }

    // Keep active highlight synced on Home SPA switch (#home <-> #technologies)
    if (isHome) {
      function syncHomeActive(key) {
        wrap.querySelectorAll('[data-satw-key]').forEach(function (link) {
          var isAct = link.getAttribute('data-satw-key') === key;
          link.classList.toggle('is-active', isAct);
          if (link.classList.contains('satw-notch-link')) {
            if (isAct) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
          }
        });
      }
      wrap.querySelectorAll('[data-go-page]').forEach(function (el) {
        el.addEventListener('click', function () {
          syncHomeActive(el.getAttribute('data-go-page'));
        });
      });
      window.addEventListener('hashchange', function () {
        syncHomeActive(window.location.hash === '#technologies' ? 'tech' : 'home');
      });
    }

    // Subtle scrolled shadow state
    function onScroll() {
      notch.classList.toggle('is-scrolled', window.scrollY > 18);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* --------------------------------------------------------------------------
     Agenciex-Style Flowing Coral Sine-Wave Ribbon & Tilted Workshop Cards
     -------------------------------------------------------------------------- */
  var DEFAULT_WAVE_CARDS = [
    { src: '/src/assets/images/cutout_throttle.webp', alt: 'Throttle Body Tuning', label: 'Throttle', href: '/services/throttle-injector-cleaning/', kind: 'is-light-card is-landscape' },
    { src: '/imgs/tech1.jpg', alt: 'EFI Specialist Shehzad', label: 'Diagnostics', href: '/about/', kind: '' },
    { src: '/src/assets/images/cutout_engine.webp', alt: 'Full Engine Tuning', label: 'Engine Tune', href: '/services/computer-engine-tuning/', kind: 'is-light-card' },
    { src: '/imgs/hero.jpg', alt: 'Workshop Bay', label: 'Gallery', href: '/work/', kind: '' }
  ];

  var WAVE_CARDS = (cms && cms.footer && Array.isArray(cms.footer.waveCards) && cms.footer.waveCards.length)
    ? cms.footer.waveCards
    : DEFAULT_WAVE_CARDS;

  var FOOTER_COPY_NAME = (cms && cms.footer && cms.footer.copyrightName) || BRAND_NAME;
  var FOOTER_NOTE = (cms && cms.footer && cms.footer.note) || 'All rights reserved.';
  var SHOW_ADMIN_LINK = !(cms && cms.footer && cms.footer.showAdminLink === false);

  function buildFooter() {
    var footer = document.createElement('footer');
    footer.className = 'satw-ag-footer';
    footer.setAttribute('aria-label', 'Site footer');

    var cardsHtml = WAVE_CARDS.map(function (c) {
      var cHref = safeUrl(c.href || '/', true) || '/';
      var cSrc = safeUrl(c.src || '/imgs/hero.jpg') || '/imgs/hero.jpg';
      var cKind = String(c.kind || '').replace(/[^a-zA-Z0-9\s\-_]/g, '');
      return (
        '<a href="' + esc(cHref) + '" class="satw-wave-card ' + esc(cKind) + '" aria-label="' + esc(c.alt || c.label || 'Workshop') + '">' +
          '<img src="' + esc(cSrc) + '" alt="' + esc(c.alt || c.label || 'Workshop') + '" loading="lazy" referrerPolicy="no-referrer">' +
          '<span class="satw-wave-card-label">' + esc(c.label || '') + '</span>' +
        '</a>'
      );
    }).join('');

    var socialsHtml = SOCIAL_LINKS.map(function (s) {
      return (
        '<a href="' + esc(s.href) + '" class="satw-ag-social" target="_blank" rel="noopener noreferrer" aria-label="' + esc(s.name) + '" title="' + esc(s.name) + '">' +
          s.svg +
        '</a>'
      );
    }).join('');

    var footerLinksHtml = NAV_ITEMS.filter(function (item) { return item.key !== 'home'; }).map(function (item) {
      var href = safeUrl(item.href, true) || '/';
      return '<a href="' + esc(href) + '">' + esc(item.label) + '</a>';
    }).join('');
    if (SHOW_ADMIN_LINK) {
      footerLinksHtml += '<a href="/admin">Admin</a>';
    }

    var year = new Date().getFullYear();

    function buildWavePath(p) {
      var svgW = 1440;
      var svgH = 320;
      var steps = 56;
      var topPts = [];
      var botPts = [];
      for (var i = 0; i <= steps; i++) {
        var nx = i / steps;
        var x = nx * svgW;
        var waveNorm = Math.sin(nx * Math.PI * 2 + p);
        var centerY = svgH * 0.54 - waveNorm * (svgH * 0.25) - Math.sin(nx * Math.PI + p * 0.5) * (svgH * 0.04);
        // Bold tapered coral-orange stripe matching the Agenciex reference weight
        var halfThick = 14 + (waveNorm * 0.5 + 0.5) * 26;
        topPts.push((i === 0 ? 'M' : 'L') + x.toFixed(1) + ',' + (centerY - halfThick).toFixed(1));
        botPts.unshift('L' + x.toFixed(1) + ',' + (centerY + halfThick).toFixed(1));
      }
      return topPts.join(' ') + ' ' + botPts.join(' ') + ' Z';
    }

    var initialWaveD = buildWavePath(0);

    footer.innerHTML =
      '<div class="satw-wave-stage">' +
        '<svg class="satw-wave-svg" viewBox="0 0 1440 320" preserveAspectRatio="none" aria-hidden="true">' +
          '<path class="satw-wave-ribbon" fill="#e84824" d="' + initialWaveD + '"></path>' +
        '</svg>' +
        '<div class="satw-wave-track">' + cardsHtml + '</div>' +
      '</div>' +
      '<div class="satw-ag-brand-row">' +
        '<span class="satw-ag-copy-mark" aria-hidden="true">' +
          '<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round">' +
            '<circle cx="60" cy="60" r="49"/>' +
            '<path d="M79 44.5A24 24 0 1 0 79 75.5"/>' +
          '</svg>' +
        '</span>' +
        '<h2 class="satw-ag-wordmark">' + year + ' ' + esc(FOOTER_COPY_NAME) + '</h2>' +
      '</div>' +
      '<div class="satw-ag-divider" aria-hidden="true"></div>' +
      '<div class="satw-ag-bottom">' +
        '<p class="satw-ag-copyline">© ' + year + ' ' + esc(FOOTER_COPY_NAME) + '. ' + esc(FOOTER_NOTE) + '</p>' +
        '<nav class="satw-ag-links" aria-label="Footer navigation">' + footerLinksHtml + '</nav>' +
        '<div class="satw-ag-socials" aria-label="Social media">' + socialsHtml + '</div>' +
        '<p class="satw-ag-workshop-line">' +
          '<span>' + esc(ADDRESS_SHORT) + '</span>' +
          '<span aria-hidden="true">·</span>' +
          '<a href="tel:' + esc(PHONE1_TEL) + '">' + esc(PHONE1) + '</a>' +
          '<span aria-hidden="true">·</span>' +
          '<a href="tel:' + esc(PHONE2_TEL) + '">' + esc(PHONE2) + '</a>' +
          '<span aria-hidden="true">·</span>' +
          '<span>' + esc(HOURS_SHORT) + '</span>' +
          '<span aria-hidden="true">·</span>' +
          '<a href="' + esc(MAP_URL) + '" target="_blank" rel="noopener noreferrer">Google Maps ↗</a>' +
        '</p>' +
      '</div>';

    document.body.appendChild(footer);

    // Smooth continuous sine-wave ribbon + cards riding the wave
    var stage = footer.querySelector('.satw-wave-stage');
    var ribbonPath = footer.querySelector('.satw-wave-ribbon');
    var cardEls = Array.prototype.slice.call(footer.querySelectorAll('.satw-wave-card'));
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var hovered = false;
    var visible = true;
    var phase = 0;
    var lastTime = performance.now();

    stage.addEventListener('pointerenter', function () { hovered = true; });
    stage.addEventListener('pointerleave', function () { hovered = false; });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        visible = entries[0] ? entries[0].isIntersecting : true;
      }, { rootMargin: '120px' });
      io.observe(footer);
    }

    function waveY(nx, p, H) {
      // Elegant double-harmonic arch echoing the Agenciex reference screenshot
      var mid = H * 0.54;
      var amp = H * 0.25;
      return mid - Math.sin(nx * Math.PI * 2 + p) * amp - Math.sin(nx * Math.PI + p * 0.5) * (H * 0.04);
    }

    function renderFrame(p) {
      var w = stage.clientWidth || window.innerWidth || 1280;
      var h = stage.clientHeight || 300;
      ribbonPath.setAttribute('d', buildWavePath(p));

      var count = cardEls.length;
      var travelSpeed = p * 0.065;
      for (var c = 0; c < count; c++) {
        var el = cardEls[c];
        // Spread cards smoothly edge-to-edge across the entire wave loop
        var t = (c / count + travelSpeed) % 1;
        if (t < 0) t += 1;
        // Map t from -0.10 to 1.10 so cards glide gracefully off/on screen
        var nxCard = -0.10 + t * 1.20;
        var px = nxCard * w;
        var py = waveY(nxCard, p, h);
        // Natural tangent tilt along the wave slope + slight organic personality
        var slope = (waveY(nxCard + 0.015, p, h) - waveY(nxCard - 0.015, p, h)) / (0.03 * w);
        var deg = Math.atan(slope) * (180 / Math.PI) * 0.72;
        var cw = el.offsetWidth || 120;
        var ch = el.offsetHeight || 150;
        // Slight scale emphasis near center crest
        var centerDist = Math.abs(nxCard - 0.5);
        var scale = 1.08 - Math.min(centerDist * 0.38, 0.22);
        el.style.zIndex = String(Math.round(scale * 10));
        el.style.transform =
          'translate3d(' + (px - cw / 2).toFixed(1) + 'px,' + (py - ch / 2).toFixed(1) + 'px,0) ' +
          'rotate(' + deg.toFixed(2) + 'deg) scale(' + scale.toFixed(3) + ')';
      }
    }

    function tick(now) {
      var dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (visible && !hovered && !reduced) {
        phase += dt * 0.68;
      }
      renderFrame(phase);
      if (!reduced) requestAnimationFrame(tick);
    }

    window.addEventListener('resize', function () {
      renderFrame(phase);
    }, { passive: true });

    window.addEventListener('load', function () {
      renderFrame(phase);
    }, { once: true });

    renderFrame(phase);
    setTimeout(function () { renderFrame(phase); }, 120);
    if (!reduced) requestAnimationFrame(tick);
  }

  function init() {
    document.body.classList.add('has-satw-shell');
    if (isHome) document.body.classList.add('satw-home-page');
    if (path.indexOf('/work') === 0 || path.indexOf('/gallery') === 0) {
      document.body.classList.add('satw-work-page');
    }
    buildNotch();
    buildFooter();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
