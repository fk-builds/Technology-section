/* ==========================================================================
   Shehzad Auto Tuning Workshop — Smooth Interactive 3D Google Workshop Map
   - Uses official Google Maps JS API dynamic loader (importLibrary)
   - Vector Map with DEMO_MAP_ID, 3D tilt (45°), smooth rotate/recenter controls
   - Live place lookup via Places API (New) Place.searchByText (zero hardcoded coords)
   - Lazy-initialized via IntersectionObserver so page scrolling never lags/hangs
   - Includes two-tier Demo Key quota protection banner
   ========================================================================== */
(function () {
  if (window.__SATW_MAP_LOADED__) return;
  window.__SATW_MAP_LOADED__ = true;

  var WORKSHOP_QUERY = 'Shehzad Auto Tuning Workshop Tool Plaza Peshawar Ring Road Hayatabad Peshawar';
  var FALLBACK_AREA_QUERY = 'Tool Plaza Hayatabad Peshawar Pakistan';
  var MAPS_URL = 'https://maps.app.goo.gl/RnmqTyRBX7smSXh58';
  var ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

  var quotaBannerShown = false;

  // Tier 1: Global auth / quota listeners
  function showQuotaBanner() {
    if (quotaBannerShown) return;
    quotaBannerShown = true;
    var bar = document.createElement('div');
    bar.className = 'satw-gmp-quota-banner';
    bar.setAttribute('role', 'status');
    bar.style.cssText =
      'position:sticky;top:0;z-index:999;background:#fffbeb;border-bottom:1px solid #fde68a;color:#78350f;padding:10px 16px;font-size:13px;text-align:center;font-family:Plus Jakarta Sans,system-ui,sans-serif;box-shadow:0 4px 12px rgba(0,0,0,0.06);';
    bar.innerHTML =
      'Google Maps Platform quota reached. If you are the app owner, visit ' +
      '<a href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:700;color:#451a03;">maps developer site</a> ' +
      'for instructions to update your account.';
    document.body.prepend(bar);
  }

  window.addEventListener('gmp-quota-exceeded', showQuotaBanner);

  var prevAuthFail = window.gm_authFailure;
  window.gm_authFailure = function () {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    if (typeof prevAuthFail === 'function') prevAuthFail();
  };

  if (!window.__SATW_CONSOLE_TAP__) {
    window.__SATW_CONSOLE_TAP__ = true;
    var origError = console.error;
    console.error = function () {
      origError.apply(console, arguments);
      var msg = '';
      for (var i = 0; i < arguments.length; i++) {
        msg += String(arguments[i]) + ' ';
      }
      if (msg.indexOf('OverQuotaMapError') !== -1 || msg.indexOf('QuotaExceededError') !== -1) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
    };
  }

  var loaderPromise = null;
  function loadGoogleMaps(apiKey) {
    if (loaderPromise) return loaderPromise;
    loaderPromise = new Promise(function (resolve, reject) {
      if (window.google && window.google.maps && window.google.maps.importLibrary) {
        resolve(window.google.maps);
        return;
      }
      // Official dynamic bootstrap loader pattern
      (function (g) {
        var h, a, k, p = 'The Google Maps JavaScript API', c = 'google', l = 'importLibrary', q = '__ib__', m = document, b = window;
        b = b[c] || (b[c] = {});
        var d = b.maps || (b.maps = {}), r = new Set(), e = new URLSearchParams();
        var u = function () {
          return h || (h = new Promise(function (res, rej) {
            a = m.createElement('script');
            e.set('libraries', Array.from(r).join(','));
            for (k in g) {
              if (Object.prototype.hasOwnProperty.call(g, k)) {
                e.set(k.replace(/[A-Z]/g, function (t) { return '_' + t[0].toLowerCase(); }), g[k]);
              }
            }
            e.set('callback', c + '.maps.' + q);
            a.src = 'https://maps.' + c + 'apis.com/maps/api/js?' + e.toString();
            a.async = true;
            d[q] = res;
            a.onerror = function () { h = rej(new Error(p + ' could not load.')); };
            a.nonce = (m.querySelector('script[nonce]') && m.querySelector('script[nonce]').nonce) || '';
            m.head.appendChild(a);
          }));
        };
        if (d[l]) {
          resolve(d);
        } else {
          d[l] = function (f) {
            var args = Array.prototype.slice.call(arguments, 1);
            r.add(f);
            return u().then(function () { return d[l].apply(d, [f].concat(args)); });
          };
          resolve(d);
        }
      })({ key: apiKey, v: 'weekly', language: 'en', region: 'PK' });
    });
    return loaderPromise;
  }

  function renderFallback(container, note) {
    container.innerHTML =
      '<div class="satw-map-fallback">' +
        '<div class="satw-map-fallback-top">' +
          '<span class="satw-map-eyebrow">HAYATABAD · PESHAWAR</span>' +
          '<h3>Shehzad Auto Tuning Workshop</h3>' +
          '<p>Tool Plaza, Peshawar Ring Rd., near Al Haj Sher Tower, Hayatabad, Peshawar</p>' +
          (note ? '<p class="satw-map-note">' + note + '</p>' : '') +
        '</div>' +
        '<div class="satw-map-fallback-actions">' +
          '<a href="' + MAPS_URL + '" target="_blank" rel="noopener noreferrer" class="satw-map-btn satw-map-btn-primary">Open in Google Maps ↗</a>' +
          '<a href="tel:03059386182" class="satw-map-btn">Call 0305-9386182</a>' +
        '</div>' +
      '</div>';
  }

  async function mountMapWidget(container) {
    if (container.dataset.satwMapInit === '1') return;
    container.dataset.satwMapInit = '1';

    var cfg = window.__GMP_CONFIG__ || {};
    var apiKey = cfg.apiKey || '';
    if (!apiKey) {
      renderFallback(container, 'Tap below for live turn-by-turn directions to the workshop.');
      return;
    }

    container.innerHTML =
      '<div class="satw-map-shell">' +
        '<div class="satw-map-canvas" data-map-canvas></div>' +
        '<div class="satw-map-controls" role="group" aria-label="Map view controls">' +
          '<button type="button" class="satw-map-ctrl is-active" data-map-tilt aria-pressed="true" title="Toggle 3D tilt">3D</button>' +
          '<button type="button" class="satw-map-ctrl" data-map-rotate title="Rotate view">↻</button>' +
          '<button type="button" class="satw-map-ctrl" data-map-center title="Recenter workshop">⌖</button>' +
        '</div>' +
        '<div class="satw-map-badge" data-map-badge>' +
          '<span class="satw-map-badge-title">Shehzad Auto Tuning Workshop</span>' +
          '<span class="satw-map-badge-sub" data-map-sub>Locating via Google Maps…</span>' +
          '<a href="' + MAPS_URL + '" target="_blank" rel="noopener noreferrer" class="satw-map-badge-link">Directions ↗</a>' +
        '</div>' +
      '</div>';

    var canvas = container.querySelector('[data-map-canvas]');
    var tiltBtn = container.querySelector('[data-map-tilt]');
    var rotateBtn = container.querySelector('[data-map-rotate]');
    var centerBtn = container.querySelector('[data-map-center]');
    var subEl = container.querySelector('[data-map-sub]');
    var linkEl = container.querySelector('.satw-map-badge-link');

    try {
      await loadGoogleMaps(apiKey);
      var libs = await Promise.all([
        window.google.maps.importLibrary('maps'),
        window.google.maps.importLibrary('places'),
        window.google.maps.importLibrary('marker')
      ]);
      var MapCtor = libs[0].Map;
      var InfoWindowCtor = libs[0].InfoWindow;
      var Place = libs[1].Place;
      var AdvancedMarkerElement = libs[2].AdvancedMarkerElement;

      // Resolve live coordinates & metadata from Places API (New) — never hardcoded
      var place = null;
      try {
        var res1 = await Place.searchByText({
          textQuery: WORKSHOP_QUERY,
          fields: ['displayName', 'formattedAddress', 'location', 'rating', 'userRatingCount', 'googleMapsURI'],
          language: 'en',
          region: 'PK',
          maxResultCount: 1
        });
        place = (res1 && res1.places && res1.places[0]) || null;
      } catch (err) {
        if (err && (err.status === 'RESOURCE_EXHAUSTED' || String(err).indexOf('OVER_QUERY_LIMIT') !== -1 || String(err).indexOf('429') !== -1)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      }

      if (!place || !place.location) {
        try {
          var res2 = await Place.searchByText({
            textQuery: FALLBACK_AREA_QUERY,
            fields: ['displayName', 'formattedAddress', 'location', 'googleMapsURI'],
            language: 'en',
            region: 'PK',
            maxResultCount: 1
          });
          place = (res2 && res2.places && res2.places[0]) || null;
        } catch (err2) {
          // handled below
        }
      }

      if (!place || !place.location) {
        renderFallback(container, 'Open Google Maps directly for live pin and directions.');
        return;
      }

      var targetPos = place.location;
      var is3D = true;
      var heading = 22;

      var map = new MapCtor(canvas, {
        center: targetPos,
        zoom: 17,
        tilt: 45,
        heading: heading,
        mapId: 'DEMO_MAP_ID',
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        gestureHandling: 'cooperative',
        internalUsageAttributionIds: [ATTRIBUTION_ID]
      });

      // Custom crisp racing-vermilion workshop pin
      var pinEl = document.createElement('div');
      pinEl.className = 'satw-map-pin';
      pinEl.innerHTML =
        '<div class="satw-map-pin-pulse"></div>' +
        '<div class="satw-map-pin-head">' +
          '<img src="/logo-3d-nav.png" alt="Shehzad Auto Tuning Workshop">' +
        '</div>';

      var marker = new AdvancedMarkerElement({
        map: map,
        position: targetPos,
        title: place.displayName || 'Shehzad Auto Tuning Workshop'
      });
      marker.append(pinEl);

      var infoContent = document.createElement('div');
      infoContent.style.cssText = 'font-family:Plus Jakarta Sans,system-ui,sans-serif;padding:4px 2px;max-width:230px;color:#121316;';
      var safeTitle = document.createElement('strong');
      safeTitle.style.cssText = 'display:block;font-size:13px;font-weight:700;margin-bottom:4px;';
      safeTitle.textContent = place.displayName || 'Shehzad Auto Tuning Workshop';
      infoContent.appendChild(safeTitle);
      if (place.formattedAddress) {
        var safeAddr = document.createElement('span');
        safeAddr.style.cssText = 'display:block;font-size:11.5px;color:#4d4f56;line-height:1.45;margin-bottom:6px;';
        safeAddr.textContent = place.formattedAddress;
        infoContent.appendChild(safeAddr);
      }
      var dirLink = document.createElement('a');
      dirLink.href = place.googleMapsURI || MAPS_URL;
      dirLink.target = '_blank';
      dirLink.rel = 'noopener noreferrer';
      dirLink.style.cssText = 'font-size:11.5px;font-weight:700;color:#d9381e;text-decoration:none;';
      dirLink.textContent = 'Get Directions ↗';
      infoContent.appendChild(dirLink);

      var iw = new InfoWindowCtor({ content: infoContent });
      pinEl.addEventListener('click', function () {
        iw.open({ map: map, anchor: marker, shouldFocus: false });
      });

      if (place.rating && place.userRatingCount) {
        subEl.textContent = place.rating.toFixed(1) + ' ★ (' + place.userRatingCount + ' Google reviews)';
      } else if (place.formattedAddress) {
        subEl.textContent = place.formattedAddress;
      } else {
        subEl.textContent = 'Tool Plaza, Hayatabad, Peshawar';
      }
      if (place.googleMapsURI) {
        linkEl.href = place.googleMapsURI;
      }

      tiltBtn.addEventListener('click', function () {
        is3D = !is3D;
        tiltBtn.classList.toggle('is-active', is3D);
        tiltBtn.setAttribute('aria-pressed', is3D ? 'true' : 'false');
        map.setTilt(is3D ? 45 : 0);
        map.setZoom(is3D ? 17 : 16);
      });

      rotateBtn.addEventListener('click', function () {
        heading = (heading + 45) % 360;
        if (!is3D) {
          is3D = true;
          tiltBtn.classList.add('is-active');
          map.setTilt(45);
        }
        map.setHeading(heading);
      });

      centerBtn.addEventListener('click', function () {
        map.panTo(targetPos);
        map.setZoom(is3D ? 17 : 16);
        map.setTilt(is3D ? 45 : 0);
      });
    } catch (e) {
      renderFallback(container, 'Interactive 3D map unavailable on this browser. Open Google Maps for live directions.');
    }
  }

  function initAll() {
    var containers = Array.prototype.slice.call(document.querySelectorAll('[data-satw-3d-map]'));
    if (!containers.length) return;
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            io.unobserve(entry.target);
            mountMapWidget(entry.target);
          }
        });
      }, { rootMargin: '280px' });
      containers.forEach(function (c) { io.observe(c); });
    } else {
      containers.forEach(mountMapWidget);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
