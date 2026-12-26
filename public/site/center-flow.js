/* ==========================================================================
   Shehzad Auto Tuning Workshop — Center Flow Interactive Hub (v2)
   Responsive curved Bezier connectors with glowing traveling pulses on
   BOTH desktop (horizontal) and mobile (vertical converging tree).
   Includes Full Tuning & Custom Tuning + live Admin CMS config sync.
   ========================================================================== */
(function () {
  var DEFAULT_CONFIG = {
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
        iconSrc: '/site/icons3d/icon_3d_dashboard.png'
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
        iconSrc: '/site/icons3d/icon_3d_settings.png'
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
        iconSrc: '/site/icons3d/icon_3d_wrench.png'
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
        iconSrc: '/site/icons3d/icon_3d_palette.png'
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
        iconSrc: '/site/icons3d/icon_3d_pricing.png'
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
        iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/></svg>'
      }
    ]
  };

  var currentCleanup = null;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function safeUrl(url, fallback) {
    var s = String(url || '').trim();
    if (!s) return fallback;
    if (/^(https?:\/\/|\/|mailto:|tel:|#)/i.test(s)) return s;
    return fallback;
  }

  function createSvgEl(tag) {
    return document.createElementNS('http://www.w3.org/2000/svg', tag);
  }

  function renderIcon(node) {
    if (node.iconSrc) {
      return '<img src="' + esc(safeUrl(node.iconSrc, '/site/icons3d/icon_3d_wrench.png')) + '" alt="" loading="lazy" referrerpolicy="no-referrer">';
    }
    return node.iconSvg || '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/></svg>';
  }

  function normalizeConfig(override) {
    var cfg = override && typeof override === 'object' ? override : {};
    var nodes = Array.isArray(cfg.nodes) && cfg.nodes.length >= 2
      ? cfg.nodes.map(function (n, idx) {
          return {
            id: String(n.id || ('node-' + idx)),
            side: n.side === 'right' ? 'right' : (n.side === 'left' ? 'left' : (idx < Math.ceil(cfg.nodes.length / 2) ? 'left' : 'right')),
            title: String(n.title || 'Workshop Node'),
            sub: String(n.sub || ''),
            tag: String(n.tag || 'Workshop'),
            desc: String(n.desc || ''),
            href: safeUrl(n.href, '/services/'),
            cta: String(n.cta || 'Open'),
            iconSrc: n.iconSrc ? safeUrl(n.iconSrc, '') : '',
            iconSvg: !n.iconSrc ? (n.iconSvg || DEFAULT_CONFIG.nodes[5].iconSvg) : ''
          };
        })
      : DEFAULT_CONFIG.nodes;

    return {
      hubLabel: String(cfg.hubLabel || DEFAULT_CONFIG.hubLabel),
      hubCaption: String(cfg.hubCaption || DEFAULT_CONFIG.hubCaption),
      hubLogo: safeUrl(cfg.hubLogo, DEFAULT_CONFIG.hubLogo),
      accentColor: /^#[0-9a-fA-F]{3,8}$/.test(String(cfg.accentColor || '')) ? String(cfg.accentColor) : DEFAULT_CONFIG.accentColor,
      nodes: nodes
    };
  }

  function initCenterFlow(overrideCfg) {
    var mount = document.getElementById('satw-center-flow');
    if (!mount) return;

    if (typeof currentCleanup === 'function') {
      currentCleanup();
      currentCleanup = null;
    }

    var cfg = normalizeConfig(overrideCfg || window.SATW_CENTER_FLOW_CONFIG);
    var NODES = cfg.nodes;
    var reducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    mount.style.setProperty('--satw-cf-accent', cfg.accentColor);

    var leftNodes = NODES.filter(function (n) { return n.side === 'left'; });
    var rightNodes = NODES.filter(function (n) { return n.side === 'right'; });

    function nodeMarkup(n) {
      return (
        '<button type="button" class="satw-cf-node" data-cf-id="' + esc(n.id) + '" data-side="' + esc(n.side) + '" aria-pressed="false">' +
          '<span class="satw-cf-port" aria-hidden="true"></span>' +
          '<span class="satw-cf-icon">' + renderIcon(n) + '</span>' +
          '<span class="satw-cf-node-text">' +
            '<span class="satw-cf-node-title">' + esc(n.title) + '</span>' +
            (n.sub ? '<span class="satw-cf-node-sub">' + esc(n.sub) + '</span>' : '') +
          '</span>' +
        '</button>'
      );
    }

    mount.innerHTML =
      '<div class="satw-cf-root">' +
        '<div class="satw-cf-stage" data-cf-stage>' +
          '<svg class="satw-cf-svg" data-cf-svg aria-hidden="true">' +
            '<defs>' +
              '<filter id="satw-cf-glow" x="-120%" y="-120%" width="340%" height="340%">' +
                '<feGaussianBlur stdDeviation="4.5" result="blur"/>' +
                '<feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>' +
              '</filter>' +
            '</defs>' +
            '<g data-cf-paths-base></g>' +
            '<g data-cf-paths-flow></g>' +
            '<g data-cf-pulses></g>' +
          '</svg>' +
          '<div class="satw-cf-col">' + leftNodes.map(nodeMarkup).join('') + '</div>' +
          '<div class="satw-cf-hub-wrap">' +
            '<div class="satw-cf-hub-halo" aria-hidden="true"></div>' +
            '<div class="satw-cf-hub" data-cf-hub>' +
              '<img class="satw-cf-hub-logo" src="' + esc(cfg.hubLogo) + '" alt="' + esc(cfg.hubLabel) + '" referrerpolicy="no-referrer">' +
              '<div class="satw-cf-hub-label">' + esc(cfg.hubLabel) + '</div>' +
              '<div class="satw-cf-hub-caption">' + esc(cfg.hubCaption) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="satw-cf-col">' + rightNodes.map(nodeMarkup).join('') + '</div>' +
        '</div>' +
        '<div class="satw-cf-detail" aria-live="polite">' +
          '<div class="satw-cf-detail-copy">' +
            '<div class="satw-cf-detail-tag" data-cf-tag></div>' +
            '<div class="satw-cf-detail-title" data-cf-title></div>' +
            '<p class="satw-cf-detail-desc" data-cf-desc></p>' +
          '</div>' +
          '<a class="g-btn contact-btn satw-cf-detail-cta" data-cf-cta href="/services/">' +
            '<span data-cf-cta-text>Explore</span>' +
            '<span aria-hidden="true">→</span>' +
          '</a>' +
        '</div>' +
      '</div>';

    var stage = mount.querySelector('[data-cf-stage]');
    var svg = mount.querySelector('[data-cf-svg]');
    var baseGroup = mount.querySelector('[data-cf-paths-base]');
    var flowGroup = mount.querySelector('[data-cf-paths-flow]');
    var pulsesGroup = mount.querySelector('[data-cf-pulses]');
    var hubEl = mount.querySelector('[data-cf-hub]');
    var tagEl = mount.querySelector('[data-cf-tag]');
    var titleEl = mount.querySelector('[data-cf-title]');
    var descEl = mount.querySelector('[data-cf-desc]');
    var ctaEl = mount.querySelector('[data-cf-cta]');
    var ctaTextEl = mount.querySelector('[data-cf-cta-text]');
    var buttons = Array.prototype.slice.call(mount.querySelectorAll('.satw-cf-node'));

    var baseMap = {};
    var flowMap = {};
    var activeId = NODES[0].id;
    var hoveredId = null;
    var pulses = [];
    var hubGlow = 0;
    var autoIndex = 0;
    var rafId = 0;
    var running = false;
    var destroyed = false;

    NODES.forEach(function (n) {
      var pb = createSvgEl('path');
      pb.setAttribute('class', 'satw-cf-path-base');
      baseGroup.appendChild(pb);
      baseMap[n.id] = pb;

      var pf = createSvgEl('path');
      pf.setAttribute('class', 'satw-cf-path-flow');
      flowGroup.appendChild(pf);
      flowMap[n.id] = pf;
    });

    function syncPathHighlights() {
      NODES.forEach(function (n) {
        var active = n.id === activeId || n.id === hoveredId;
        if (baseMap[n.id]) baseMap[n.id].classList.toggle('is-active', active);
        if (flowMap[n.id]) flowMap[n.id].classList.toggle('is-active', active);
      });
    }

    function updateDetail(id) {
      var node = NODES.find(function (n) { return n.id === id; }) || NODES[0];
      tagEl.textContent = node.tag || 'Workshop';
      titleEl.textContent = node.title;
      descEl.textContent = node.desc;
      ctaEl.setAttribute('href', node.href);
      ctaTextEl.textContent = node.cta;

      buttons.forEach(function (btn) {
        var isCurrent = btn.getAttribute('data-cf-id') === node.id;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
      });

      syncPathHighlights();
    }

    function layoutPaths() {
      if (destroyed) return;
      var sRect = stage.getBoundingClientRect();
      if (sRect.width < 10 || sRect.height < 10) return;

      svg.setAttribute('viewBox', '0 0 ' + sRect.width + ' ' + sRect.height);
      svg.setAttribute('width', String(sRect.width));
      svg.setAttribute('height', String(sRect.height));

      var hRect = hubEl.getBoundingClientRect();
      var hubCx = hRect.left - sRect.left + hRect.width / 2;
      var hubCy = hRect.top - sRect.top + hRect.height / 2;
      var hubRx = hRect.width / 2;
      var hubRy = hRect.height / 2;
      var isMobile = window.innerWidth <= 900;

      buttons.forEach(function (btn) {
        var id = btn.getAttribute('data-cf-id');
        var node = NODES.find(function (n) { return n.id === id; });
        var pb = baseMap[id];
        var pf = flowMap[id];
        if (!node || !pb || !pf) return;

        var bRect = btn.getBoundingClientRect();
        var isLeft = node.side === 'left';
        var d;

        if (isMobile) {
          var sx = bRect.left - sRect.left + bRect.width / 2;
          var sy = isLeft ? bRect.bottom - sRect.top : bRect.top - sRect.top;
          var ex = hubCx;
          var ey = isLeft ? hubCy - hubRy + 4 : hubCy + hubRy - 4;
          var dy = ey - sy;
          d =
            'M ' + sx.toFixed(1) + ' ' + sy.toFixed(1) +
            ' C ' + sx.toFixed(1) + ' ' + (sy + dy * 0.55).toFixed(1) + ', ' +
            ex.toFixed(1) + ' ' + (ey - dy * 0.45).toFixed(1) + ', ' +
            ex.toFixed(1) + ' ' + ey.toFixed(1);
        } else {
          var sx2 = isLeft ? bRect.right - sRect.left : bRect.left - sRect.left;
          var sy2 = bRect.top - sRect.top + bRect.height / 2;
          var ex2 = isLeft ? hubCx - hubRx + 4 : hubCx + hubRx - 4;
          var ey2 = hubCy;
          var dx2 = ex2 - sx2;
          d =
            'M ' + sx2.toFixed(1) + ' ' + sy2.toFixed(1) +
            ' C ' + (sx2 + dx2 * 0.52).toFixed(1) + ' ' + sy2.toFixed(1) + ', ' +
            (ex2 - dx2 * 0.52).toFixed(1) + ' ' + ey2.toFixed(1) + ', ' +
            ex2.toFixed(1) + ' ' + ey2.toFixed(1);
        }

        pb.setAttribute('d', d);
        pf.setAttribute('d', d);
      });
    }

    function spawnPulse(id) {
      if (destroyed || reducedMotion) return;
      var pathEl = baseMap[id];
      if (!pathEl || !pathEl.getAttribute('d')) return;

      var halo = createSvgEl('circle');
      halo.setAttribute('class', 'satw-cf-pulse-halo');
      halo.setAttribute('r', '10');
      halo.setAttribute('filter', 'url(#satw-cf-glow)');
      halo.setAttribute('opacity', '0');

      var core = createSvgEl('circle');
      core.setAttribute('class', 'satw-cf-pulse-core');
      core.setAttribute('r', '4.2');
      core.setAttribute('opacity', '0');

      pulsesGroup.appendChild(halo);
      pulsesGroup.appendChild(core);

      pulses.push({
        halo: halo,
        core: core,
        path: pathEl,
        start: performance.now(),
        duration: 1380
      });

      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(step);
      }
    }

    function step(now) {
      if (destroyed) return;
      var alive = [];
      for (var i = 0; i < pulses.length; i++) {
        var p = pulses[i];
        var t = (now - p.start) / p.duration;
        if (t >= 1) {
          if (p.halo.parentNode) p.halo.parentNode.removeChild(p.halo);
          if (p.core.parentNode) p.core.parentNode.removeChild(p.core);
          hubGlow = Math.min(1, hubGlow + 0.72);
          continue;
        }
        var eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        var len = p.path.getTotalLength();
        if (len > 0) {
          var pt = p.path.getPointAtLength(eased * len);
          var op = Math.max(0, Math.min(1, Math.sin(t * Math.PI) * 1.18)).toFixed(2);
          p.halo.setAttribute('cx', pt.x.toFixed(1));
          p.halo.setAttribute('cy', pt.y.toFixed(1));
          p.halo.setAttribute('opacity', (Number(op) * 0.42).toFixed(2));
          p.core.setAttribute('cx', pt.x.toFixed(1));
          p.core.setAttribute('cy', pt.y.toFixed(1));
          p.core.setAttribute('opacity', op);
        }
        alive.push(p);
      }
      pulses = alive;

      if (hubGlow > 0.01) {
        hubGlow *= 0.91;
        hubEl.style.transform = 'scale(' + (1 + hubGlow * 0.05).toFixed(3) + ')';
        hubEl.style.boxShadow =
          '0 24px 54px -20px rgba(18, 19, 22, 0.34), ' +
          '0 0 ' + Math.round(22 + hubGlow * 48) + 'px rgba(217, 56, 30, ' + (0.1 + hubGlow * 0.34).toFixed(2) + '), ' +
          'inset 0 2px 2px rgba(255, 255, 255, 1)';
      } else {
        hubGlow = 0;
        hubEl.style.transform = '';
        hubEl.style.boxShadow = '';
      }

      if (pulses.length > 0 || hubGlow > 0.01) {
        rafId = window.requestAnimationFrame(step);
      } else {
        running = false;
      }
    }

    buttons.forEach(function (btn) {
      var id = btn.getAttribute('data-cf-id');
      btn.addEventListener('mouseenter', function () {
        hoveredId = id;
        syncPathHighlights();
        spawnPulse(id);
      });
      btn.addEventListener('mouseleave', function () {
        hoveredId = null;
        syncPathHighlights();
      });
      btn.addEventListener('focus', function () {
        hoveredId = id;
        syncPathHighlights();
      });
      btn.addEventListener('blur', function () {
        hoveredId = null;
        syncPathHighlights();
      });
      btn.addEventListener('click', function () {
        activeId = id;
        updateDetail(id);
        spawnPulse(id);
      });
    });

    updateDetail(activeId);
    layoutPaths();

    var ro = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(function () { layoutPaths(); });
      ro.observe(stage);
    } else {
      window.addEventListener('resize', layoutPaths);
    }

    window.addEventListener('load', layoutPaths);
    var t1 = window.setTimeout(layoutPaths, 260);
    var t2 = window.setTimeout(function () { spawnPulse(NODES[0].id); }, 420);

    var intervalId = 0;
    if (!reducedMotion) {
      intervalId = window.setInterval(function () {
        if (destroyed || document.hidden) return;
        var rect = mount.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        var node = NODES[autoIndex % NODES.length];
        autoIndex = (autoIndex + 1) % NODES.length;
        spawnPulse(node.id);
      }, 1050);
    }

    currentCleanup = function () {
      destroyed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (intervalId) window.clearInterval(intervalId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', layoutPaths);
      window.removeEventListener('load', layoutPaths);
    };
  }

  window.SATW_REINIT_CENTER_FLOW = initCenterFlow;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { initCenterFlow(); });
  } else {
    initCenterFlow();
  }
})();
