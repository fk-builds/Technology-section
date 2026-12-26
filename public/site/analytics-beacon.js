/* ==========================================================================
   Shehzad Auto Tuning Workshop — First-Party Privacy-Safe Analytics Beacon
   Records real page views, device class, referrer source, and contact clicks
   to /api/analytics/event (no cookies, no third-party trackers).
   ========================================================================== */
(function () {
  if (typeof window === 'undefined') return;
  var path = (window.location.pathname || '/').split('?')[0];
  if (path === '/admin' || path.indexOf('/admin/') === 0 || path === '/admin.html') return;

  function getVisitorId() {
    var key = 'satw_vid';
    try {
      var id = localStorage.getItem(key);
      if (id && /^[a-zA-Z0-9_-]{8,48}$/.test(id)) return id;
      id = 'v_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
      localStorage.setItem(key, id);
      return id;
    } catch (e) {
      return 'v_' + Math.random().toString(36).slice(2, 12);
    }
  }

  function getDeviceType() {
    var w = window.innerWidth || 1280;
    if (w < 640) return 'mobile';
    if (w < 1024) return 'tablet';
    return 'desktop';
  }

  function send(payload) {
    try {
      var body = JSON.stringify(payload);
      if (navigator.sendBeacon) {
        var blob = new Blob([body], { type: 'application/json' });
        if (navigator.sendBeacon('/api/analytics/event', blob)) return;
      }
      fetch('/api/analytics/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: body,
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }

  var visitorId = getVisitorId();
  send({
    type: 'pageview',
    path: path,
    visitorId: visitorId,
    referrer: document.referrer || '',
    device: getDeviceType()
  });

  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!a) return;
    var href = String(a.getAttribute('href') || '');
    if (/^tel:/i.test(href) || /wa\.me/i.test(href) || /maps\.app\.goo\.gl/i.test(href)) {
      var label = /^tel:/i.test(href) ? 'call_click' : (/wa\.me/i.test(href) ? 'whatsapp_click' : 'map_click');
      send({
        type: 'click',
        path: path,
        visitorId: visitorId,
        referrer: '',
        device: getDeviceType(),
        label: label
      });
    }
  }, { passive: true });
})();
