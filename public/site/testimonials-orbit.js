/* ==========================================================================
   Shehzad Auto Tuning Workshop — Orbiting Circles Spotlight Testimonials
   Mounts inside #satw-testimonials-orbit and syncs live with SATW_CMS.
   ========================================================================== */
(function () {
  var DEFAULT_ITEMS = [
    {
      name: 'Ahmad Khan',
      quote: "Excellent service! They diagnosed my car's issue accurately and provided the right solution. Highly recommended.",
      source: 'Workshop customer',
      rating: 5,
      avatar: '/site/assets/reviews/webp/avatar-ahmad.webp'
    },
    {
      name: 'Usman Ali',
      quote: 'Very professional and friendly staff. Great computerized car diagnostics service. Will definitely visit again.',
      source: 'Workshop customer',
      rating: 5,
      avatar: '/site/assets/reviews/webp/avatar-usman.webp'
    },
    {
      name: 'Bilal Ahmad',
      quote: 'Great experience! My car is running much better after injector cleaning. Good service and reasonable prices.',
      source: 'Workshop customer',
      rating: 5,
      avatar: '/site/assets/reviews/webp/avatar-bilal.webp'
    },
    {
      name: 'Hamza Shah',
      quote: 'Highly satisfied with their work. They explain problems clearly and provide professional service.',
      source: 'Workshop customer',
      rating: 5,
      avatar: '/site/assets/reviews/webp/avatar-hamza.webp'
    },
    {
      name: 'Faisal Khan',
      quote: 'One of the best places for computerized car diagnostics in Peshawar. Professional service and good customer care.',
      source: 'Workshop customer',
      rating: 5,
      avatar: '/site/assets/reviews/webp/avatar-faisal.webp'
    },
    {
      name: 'Zeeshan Ahmad',
      quote: 'Excellent workshop! Got my throttle body and spark plugs cleaned. Very happy with the service.',
      source: 'Workshop customer',
      rating: 5,
      avatar: '/site/assets/reviews/webp/avatar-zeeshan.webp'
    }
  ];

  var activeTimer = null;

  function safeUrl(v) {
    if (window.SATW_CMS && window.SATW_CMS.safeUrl) return window.SATW_CMS.safeUrl(v);
    var s = String(v || '').trim();
    if (!s) return '';
    if (s.charAt(0) === '/' && s.charAt(1) !== '/') return s;
    try {
      var u = new URL(s);
      if (u.protocol === 'https:' || u.protocol === 'http:') return u.href;
    } catch (e) {}
    return '';
  }

  function makeAvatarContent(item) {
    var src = safeUrl(item.avatar);
    if (src) {
      var img = document.createElement('img');
      img.src = src;
      img.alt = (item.name || 'Customer') + ' avatar';
      img.loading = 'lazy';
      return img;
    }
    var span = document.createElement('span');
    span.textContent = String(item.name || 'CU').trim().slice(0, 2).toUpperCase();
    return span;
  }

  function renderOrbit(rawItems) {
    var host = document.getElementById('satw-testimonials-orbit');
    if (!host) return;
    if (activeTimer) {
      clearInterval(activeTimer);
      activeTimer = null;
    }

    var items = (Array.isArray(rawItems) && rawItems.length ? rawItems : DEFAULT_ITEMS)
      .filter(function (x) { return x && x.published !== false && (x.quote || x.name); });
    if (!items.length) items = DEFAULT_ITEMS;

    host.replaceChildren();

    var root = document.createElement('div');
    root.className = 'satw-orbit-testimonials';

    var stage = document.createElement('div');
    stage.className = 'satw-orbit-stage';

    // Orbit ring SVG (updates radius automatically on mobile)
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'satw-orbit-ring-svg');
    svg.setAttribute('aria-hidden', 'true');
    var circle = document.createElementNS(svgNS, 'circle');
    circle.setAttribute('class', 'satw-orbit-ring-path');
    circle.setAttribute('cx', '50%');
    circle.setAttribute('cy', '50%');
    var outer = document.createElementNS(svgNS, 'circle');
    outer.setAttribute('class', 'satw-orbit-ring-outer');
    outer.setAttribute('cx', '50%');
    outer.setAttribute('cy', '50%');
    svg.appendChild(circle);
    svg.appendChild(outer);
    stage.appendChild(svg);

    function syncRadius() {
      var r = window.innerWidth <= 640 ? 138 : 188;
      root.style.setProperty('--satw-orbit-r', r + 'px');
      circle.setAttribute('r', String(r));
      outer.setAttribute('r', String(r + 24));
    }
    syncRadius();
    window.addEventListener('resize', syncRadius, { passive: true });

    // Center spotlight slides
    var center = document.createElement('div');
    center.className = 'satw-orbit-center';
    center.setAttribute('aria-live', 'polite');

    var slideEls = items.map(function (item, i) {
      var slide = document.createElement('div');
      slide.className = 'satw-orbit-slide' + (i === 0 ? ' is-active' : '');
      var av = document.createElement('div');
      av.className = 'satw-orbit-center-avatar';
      av.appendChild(makeAvatarContent(item));

      var ratingVal = Math.min(5, Math.max(1, Math.round(Number(item.rating) || 5)));
      var stars = document.createElement('div');
      stars.className = 'satw-orbit-stars';
      stars.setAttribute('aria-label', ratingVal + ' out of 5 stars');
      stars.textContent = '★★★★★'.slice(0, ratingVal);

      var quote = document.createElement('p');
      quote.className = 'satw-orbit-quote';
      quote.textContent = '“' + String(item.quote || '') + '”';

      var nm = document.createElement('p');
      nm.className = 'satw-orbit-name';
      nm.textContent = String(item.name || 'Workshop Customer');

      var src = document.createElement('p');
      src.className = 'satw-orbit-source';
      src.textContent = String(item.source || 'Workshop customer');

      slide.append(av, stars, quote, nm, src);
      center.appendChild(slide);
      return slide;
    });

    stage.appendChild(center);

    // Orbiting customer avatar nodes
    var nodeBtns = items.map(function (item, i) {
      var angle = (360 / items.length) * i;
      var wrap = document.createElement('div');
      wrap.className = 'satw-orbit-node';
      wrap.style.setProperty('--satw-angle', angle + 'deg');

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'satw-orbit-node-btn' + (i === 0 ? ' is-active' : '');
      btn.setAttribute('aria-label', 'Show testimonial from ' + (item.name || 'customer'));
      btn.appendChild(makeAvatarContent(item));
      btn.addEventListener('click', function () {
        setActive(i);
        restartAuto();
      });

      wrap.appendChild(btn);
      stage.appendChild(wrap);
      return btn;
    });

    // Accessible controls bar
    var controls = document.createElement('div');
    controls.className = 'satw-orbit-controls';

    var prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'satw-orbit-arrow';
    prevBtn.setAttribute('aria-label', 'Previous testimonial');
    prevBtn.textContent = '←';

    var dotsWrap = document.createElement('div');
    dotsWrap.className = 'satw-orbit-dots';
    var dotEls = items.map(function (item, i) {
      var d = document.createElement('button');
      d.type = 'button';
      d.className = 'satw-orbit-dot' + (i === 0 ? ' is-active' : '');
      d.setAttribute('aria-label', 'View testimonial ' + (i + 1) + ' from ' + (item.name || 'customer'));
      d.addEventListener('click', function () {
        setActive(i);
        restartAuto();
      });
      dotsWrap.appendChild(d);
      return d;
    });

    var nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'satw-orbit-arrow';
    nextBtn.setAttribute('aria-label', 'Next testimonial');
    nextBtn.textContent = '→';

    controls.append(prevBtn, dotsWrap, nextBtn);
    root.append(stage, controls);
    host.appendChild(root);

    var active = 0;
    var paused = false;

    function setActive(index) {
      active = (index + items.length) % items.length;
      slideEls.forEach(function (el, i) { el.classList.toggle('is-active', i === active); });
      nodeBtns.forEach(function (el, i) { el.classList.toggle('is-active', i === active); });
      dotEls.forEach(function (el, i) { el.classList.toggle('is-active', i === active); });
    }

    function restartAuto() {
      if (activeTimer) clearInterval(activeTimer);
      if (paused || items.length <= 1) return;
      activeTimer = setInterval(function () {
        setActive(active + 1);
      }, 3800);
    }

    prevBtn.addEventListener('click', function () {
      setActive(active - 1);
      restartAuto();
    });
    nextBtn.addEventListener('click', function () {
      setActive(active + 1);
      restartAuto();
    });

    stage.addEventListener('mouseenter', function () {
      paused = true;
      stage.classList.add('is-paused');
      if (activeTimer) { clearInterval(activeTimer); activeTimer = null; }
    });
    stage.addEventListener('mouseleave', function () {
      paused = false;
      stage.classList.remove('is-paused');
      restartAuto();
    });

    restartAuto();
  }

  window.SATW_RENDER_TESTIMONIALS_ORBIT = renderOrbit;

  function boot() {
    var cms = window.SATW_CMS && window.SATW_CMS.load ? window.SATW_CMS.load() : null;
    renderOrbit(cms && Array.isArray(cms.testimonials) ? cms.testimonials : DEFAULT_ITEMS);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
