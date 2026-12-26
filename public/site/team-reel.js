/* ==========================================================================
   Shehzad Auto Tuning Workshop — Services TeamReel Showcase
   Faithfully implements the Framer TeamReel interaction pattern:
   - Filter pills with live counts (incl. Full & Custom Tuning)
   - Pointer/touch draggable horizontal reel with spring easing
   - Click-to-expand side detail panel (vertical expand on mobile)
   - Floating desktop cursor pill, progress bars, counter & arrow controls
   - Live Admin CMS sync via window.SATW_TEAM_REEL_CONFIG
   ========================================================================== */
(function () {
  var DEFAULT_CATEGORIES = [
    { slug: 'diagnostics', name: 'Diagnostics & EFI' },
    { slug: 'tuning', name: 'Full & Custom Tuning' },
    { slug: 'cleaning', name: 'Cleaning & Flow' },
    { slug: 'performance', name: 'Performance & Mileage' }
  ];

  var DEFAULT_SERVICES = [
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
      title: 'OBD-II Diagnostics',
      category: 'diagnostics',
      desc: 'Live Launch X431 ECU scanning to isolate check-engine lights, sensor drifts, and intermittent wiring faults clearly.',
      points: ['Full fault code scan, analysis & reset', 'Live fuel trim, O2 & MAF sensor graphs', 'ABS, transmission & body ECU check'],
      detailHref: '/services/obd-diagnostics/',
      img: '/src/assets/images/diagnostic_scanner_cutout.webp',
      isPhoto: false
    },
    {
      id: 'svc-throttle',
      title: 'Throttle Body Cleaning',
      category: 'cleaning',
      desc: 'Safe carbon cleaning and electronic actuator calibration to cure rough idling, stalling, and sluggish acceleration.',
      points: ['Butterfly valve & bore cleaning', 'MAF & MAP airflow sensor cleaning', 'Computerized throttle position relearn'],
      detailHref: '/services/throttle-injector-cleaning/',
      img: '/src/assets/images/cutout_throttle.webp',
      isPhoto: false
    },
    {
      id: 'svc-injectors',
      title: 'Fuel Injector Cleaning',
      category: 'cleaning',
      desc: 'Ultrasonic bath and flow-bench spray balancing to restore atomization, cold starts, and clean fuel delivery.',
      points: ['Deep ultrasonic carbon removal', 'Spray pattern, leak & flow-balance test', 'Fuel rail pressure & O-ring check'],
      detailHref: '/services/throttle-injector-cleaning/',
      img: '/src/assets/images/cutout_injectors.webp',
      isPhoto: false
    },
    {
      id: 'svc-plugs',
      title: 'Spark Plugs & Misfires',
      category: 'performance',
      desc: 'Targeted ignition testing and misfire isolation to stop jerking under load, vibration, and hard morning starts.',
      points: ['Spark plug cleaning & precision re-gap', 'Ignition coil pack resistance testing', 'Cylinder-by-cylinder misfire diagnosis'],
      detailHref: '/services/engine-missing-solutions/',
      img: '/src/assets/images/cutout_sparkplugs.webp',
      isPhoto: false
    },
    {
      id: 'svc-efi',
      title: 'EFI Repair & Sensors',
      category: 'diagnostics',
      desc: 'Pinpoint troubleshooting for Japanese JDM, hybrid, and local EFI systems including intermittent electrical faults.',
      points: ['ECU communication & ground checks', 'TPS, crank, cam & coolant sensor tests', 'Fuel pump relay & harness repair'],
      detailHref: '/services/efi-repair/',
      img: '/imgs/tech1.jpg',
      isPhoto: true
    },
    {
      id: 'svc-mileage',
      title: 'Fuel Average Boost',
      category: 'performance',
      desc: 'Efficiency recovery targeting rich mixtures, sluggish O2 feedback, and carbon-restricted airflow.',
      points: ['Short- & long-term fuel trim restoration', 'Air filter, PCV & intake leak check', 'Catalytic converter flow check'],
      detailHref: '/services/fuel-average-boost/',
      img: '/src/assets/images/injector_machine_cutout.webp',
      isPhoto: false
    },
    {
      id: 'svc-tappet',
      title: 'Tappet & Silencer Care',
      category: 'cleaning',
      desc: 'Mechanical valve clearance adjustment and exhaust cleaning for quieter, smoother, freer-revving engines.',
      points: ['Tappet clearance & noise adjustment', 'Catalytic & silencer carbon cleaning', 'Compression health & gasket check'],
      detailHref: '/contact/',
      img: '/imgs/hero.jpg',
      isPhoto: true
    }
  ];

  var DEFAULT_META = {
    eyebrow: 'Full & Custom Tuning',
    title: 'Precision Services.\nBuilt for Your Car.',
    allLabel: 'All Services',
    autoplay: false
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function safeUrl(u, fallback) {
    var s = String(u || '').trim();
    if (!s) return fallback;
    if (/^(https?:\/\/|\/|mailto:|tel:|#)/i.test(s)) return s;
    return fallback;
  }

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function initTeamReel(override) {
    var mount = document.getElementById('satw-services-reel');
    if (!mount) return;

    var cfg = override || window.SATW_TEAM_REEL_CONFIG || {};
    var meta = {
      eyebrow: String(cfg.eyebrow || DEFAULT_META.eyebrow),
      title: String(cfg.title || DEFAULT_META.title),
      allLabel: String(cfg.allLabel || DEFAULT_META.allLabel),
      autoplay: Boolean(cfg.autoplay)
    };
    var cats = Array.isArray(cfg.categories) && cfg.categories.length ? cfg.categories : DEFAULT_CATEGORIES;
    var catNameMap = {};
    cats.forEach(function (c) { catNameMap[c.slug] = c.name; });

    var allServices = (Array.isArray(cfg.services) && cfg.services.length ? cfg.services : DEFAULT_SERVICES)
      .filter(function (s) { return s.published !== false; });

    var groupsMap = {};
    allServices.forEach(function (s) {
      var slug = s.category || 'tuning';
      groupsMap[slug] = (groupsMap[slug] || 0) + 1;
    });
    var groups = Object.keys(groupsMap).map(function (slug) {
      return { slug: slug, label: catNameMap[slug] || slug, count: groupsMap[slug] };
    });

    var filter = '__all';
    var index = 0;
    var openIdx = null;
    var dragging = false;
    var moved = false;
    var startX = 0;
    var baseTx = 0;
    var curTx = 0;

    function getList() {
      return filter === '__all'
        ? allServices
        : allServices.filter(function (s) { return (s.category || 'tuning') === filter; });
    }

    function getStep() {
      var track = mount.querySelector('[data-tr-track]');
      if (!track || !track.children.length) return 318;
      var first = track.children[0];
      var rect = first.getBoundingClientRect();
      var gap = parseFloat(window.getComputedStyle(track).gap) || 18;
      return Math.max(200, Math.round(rect.width + gap));
    }

    function render() {
      var list = getList();
      var maxIdx = Math.max(0, list.length - 1);
      index = clamp(index, 0, maxIdx);
      if (openIdx !== null && openIdx > maxIdx) openIdx = null;

      var filtersHtml =
        '<button type="button" class="satw-tr-filter' + (filter === '__all' ? ' is-active' : '') + '" data-tr-filter="__all" role="tab" aria-selected="' + (filter === '__all') + '">' +
          esc(meta.allLabel) + '<span class="satw-tr-filter-count">' + allServices.length + '</span>' +
        '</button>' +
        groups.map(function (g) {
          var on = filter === g.slug;
          return (
            '<button type="button" class="satw-tr-filter' + (on ? ' is-active' : '') + '" data-tr-filter="' + esc(g.slug) + '" role="tab" aria-selected="' + on + '">' +
              esc(g.label) + '<span class="satw-tr-filter-count">' + g.count + '</span>' +
            '</button>'
          );
        }).join('');

      var slidesHtml = list.map(function (s, i) {
        var catLabel = catNameMap[s.category] || s.category || 'Service';
        var isOpen = openIdx === i;
        var isActive = (openIdx !== null ? openIdx : index) === i;
        var pts = Array.isArray(s.points) ? s.points.slice(0, 4) : [];
        var bookHref = '/book-appointment?service=' + encodeURIComponent(s.title);
        var mediaCls = 'satw-tr-media' + (s.isPhoto ? '' : ' is-cutout');

        return (
          '<div class="satw-tr-slide' + (isActive ? ' is-active' : '') + '" data-tr-slide="' + i + '">' +
            '<div class="satw-tr-card' + (isOpen ? ' is-open' : '') + '" role="button" tabindex="0" aria-expanded="' + isOpen + '" data-tr-card="' + i + '">' +
              '<div class="' + mediaCls + '">' +
                '<img src="' + esc(safeUrl(s.img, '/src/assets/images/cutout_engine.webp')) + '" alt="' + esc(s.title) + '" loading="lazy" draggable="false" referrerpolicy="no-referrer">' +
                '<span class="satw-tr-media-badge">' + esc(catLabel) + '</span>' +
                '<span class="satw-tr-media-hint" aria-hidden="true">+</span>' +
              '</div>' +
              '<div class="satw-tr-panel">' +
                '<div class="satw-tr-panel-top">' +
                  '<div class="satw-tr-panel-cat">' + esc(catLabel) + ' · ' + pad2(i + 1) + '</div>' +
                  '<h3 class="satw-tr-panel-title">' + esc(s.title) + '</h3>' +
                  '<p class="satw-tr-panel-desc">' + esc(s.desc || '') + '</p>' +
                  (pts.length ? '<ul class="satw-tr-panel-points">' + pts.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '') +
                '</div>' +
                '<div class="satw-tr-panel-actions">' +
                  '<a class="satw-tr-book-btn" href="' + esc(bookHref) + '">Book Now →</a>' +
                  (s.detailHref && s.detailHref !== '/contact/' ? '<a class="satw-tr-detail-link" href="' + esc(safeUrl(s.detailHref, '/services/')) + '">Details</a>' : '') +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="satw-tr-meta">' +
              '<div class="satw-tr-meta-row">' +
                '<span class="satw-tr-name">' + esc(s.title) + '</span>' +
                '<span class="satw-tr-num">' + pad2(i + 1) + '</span>' +
              '</div>' +
              '<span class="satw-tr-role">' + esc(catLabel) + '</span>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      var dotsHtml = list.map(function (s, i) {
        var on = (openIdx !== null ? openIdx : index) === i;
        return '<button type="button" class="satw-tr-dot' + (on ? ' is-active' : '') + '" data-tr-dot="' + i + '" aria-label="Go to ' + esc(s.title) + '"></button>';
      }).join('');

      mount.innerHTML =
        '<div class="satw-tr-root" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Workshop services reel">' +
          '<div class="satw-tr-header">' +
            '<div class="satw-tr-eyebrow"><span class="satw-tr-eyebrow-dot" aria-hidden="true"></span>' + esc(meta.eyebrow) + '</div>' +
            '<h2 class="satw-tr-title">' + esc(meta.title) + '</h2>' +
            '<div class="satw-tr-filters" role="tablist" aria-label="Filter workshop services">' + filtersHtml + '</div>' +
          '</div>' +
          '<div class="satw-tr-viewport" data-tr-viewport>' +
            '<div class="satw-tr-track" data-tr-track>' + slidesHtml + '</div>' +
            '<div class="satw-tr-cursor" data-tr-cursor aria-hidden="true">View</div>' +
          '</div>' +
          '<div class="satw-tr-controls">' +
            '<div class="satw-tr-progress">' + dotsHtml + '</div>' +
            '<div class="satw-tr-nav-group">' +
              '<div class="satw-tr-counter">' + pad2(Math.min((openIdx !== null ? openIdx : index) + 1, list.length)) + ' <span>/ ' + pad2(list.length) + '</span></div>' +
              '<div class="satw-tr-arrows">' +
                '<button type="button" class="satw-tr-arrow" data-tr-prev aria-label="Previous service"' + (index <= 0 ? ' disabled' : '') + '>' +
                  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>' +
                '</button>' +
                '<button type="button" class="satw-tr-arrow is-next" data-tr-next aria-label="Next service"' + (index >= maxIdx ? ' disabled' : '') + '>' +
                  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>' +
                '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      applyTransform(false);
      bindEvents(list, maxIdx);
    }

    function applyTransform(isDrag) {
      var track = mount.querySelector('[data-tr-track]');
      if (!track) return;
      var tx = isDrag ? curTx : -index * getStep();
      curTx = tx;
      track.classList.toggle('is-dragging', Boolean(isDrag));
      track.style.transform = 'translate3d(' + tx.toFixed(1) + 'px, 0, 0)';
    }

    function bindEvents(list, maxIdx) {
      var root = mount.querySelector('.satw-tr-root');
      var viewport = mount.querySelector('[data-tr-viewport]');
      var cursor = mount.querySelector('[data-tr-cursor]');

      mount.querySelectorAll('[data-tr-filter]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          filter = btn.getAttribute('data-tr-filter') || '__all';
          index = 0;
          openIdx = null;
          render();
        });
      });

      mount.querySelectorAll('[data-tr-dot]').forEach(function (dot) {
        dot.addEventListener('click', function () {
          index = Number(dot.getAttribute('data-tr-dot')) || 0;
          openIdx = null;
          render();
        });
      });

      var prev = mount.querySelector('[data-tr-prev]');
      var next = mount.querySelector('[data-tr-next]');
      if (prev) prev.addEventListener('click', function () { openIdx = null; index = clamp(index - 1, 0, maxIdx); render(); });
      if (next) next.addEventListener('click', function () { openIdx = null; index = clamp(index + 1, 0, maxIdx); render(); });

      mount.querySelectorAll('[data-tr-card]').forEach(function (card) {
        var i = Number(card.getAttribute('data-tr-card'));
        function toggle(ev) {
          if (ev.target && ev.target.closest && ev.target.closest('a')) return;
          if (moved) return;
          if (openIdx === i) {
            openIdx = null;
          } else {
            openIdx = i;
            index = i;
          }
          render();
        }
        card.addEventListener('click', toggle);
        card.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggle(e);
          }
        });
        card.addEventListener('pointerenter', function () {
          if (cursor) {
            cursor.textContent = openIdx === i ? 'Close' : 'View';
            cursor.classList.add('is-visible');
          }
        });
        card.addEventListener('pointerleave', function () {
          if (cursor) cursor.classList.remove('is-visible');
        });
      });

      if (root) {
        root.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowRight') { e.preventDefault(); openIdx = null; index = clamp(index + 1, 0, maxIdx); render(); }
          if (e.key === 'ArrowLeft') { e.preventDefault(); openIdx = null; index = clamp(index - 1, 0, maxIdx); render(); }
          if (e.key === 'Escape' && openIdx !== null) { openIdx = null; render(); }
        });
      }

      if (viewport) {
        viewport.addEventListener('pointermove', function (e) {
          if (cursor && e.pointerType === 'mouse') {
            var r = viewport.getBoundingClientRect();
            cursor.style.left = (e.clientX - r.left) + 'px';
            cursor.style.top = (e.clientY - r.top) + 'px';
          }
          if (!dragging) return;
          var dx = e.clientX - startX;
          if (Math.abs(dx) > 6) moved = true;
          var step = getStep();
          var minTx = -maxIdx * step;
          var raw = baseTx + dx;
          curTx = raw > 0 ? raw * 0.28 : (raw < minTx ? minTx + (raw - minTx) * 0.28 : raw);
          applyTransform(true);
        });

        viewport.addEventListener('pointerdown', function (e) {
          if (e.target && e.target.closest && e.target.closest('a,button')) return;
          dragging = true;
          moved = false;
          startX = e.clientX;
          baseTx = -index * getStep();
          viewport.classList.add('is-dragging');
          if (cursor) { cursor.textContent = 'Drag'; cursor.classList.add('is-drag'); }
        });

        function endDrag() {
          if (!dragging) return;
          dragging = false;
          viewport.classList.remove('is-dragging');
          if (cursor) cursor.classList.remove('is-drag');
          if (moved) {
            var step = getStep();
            index = clamp(Math.round(-curTx / step), 0, maxIdx);
            if (openIdx !== null && openIdx !== index) openIdx = null;
            render();
            window.setTimeout(function () { moved = false; }, 60);
          } else {
            applyTransform(false);
          }
        }

        viewport.addEventListener('pointerup', endDrag);
        viewport.addEventListener('pointercancel', endDrag);
        viewport.addEventListener('pointerleave', endDrag);
      }
    }

    render();
    window.addEventListener('resize', function () { applyTransform(false); });
  }

  window.SATW_REINIT_TEAM_REEL = initTeamReel;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { initTeamReel(); });
  } else {
    initTeamReel();
  }
})();
