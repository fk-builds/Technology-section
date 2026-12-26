/* Static shell only: never cache booking/contact POSTs, CMS data, or admin responses. */
const CACHE_NAME = 'shehzad-shell-v25';
const SHELL = [
  '/offline.html',
  '/manifest.webmanifest',
  '/site/style.css',
  '/site/design-system.css',
  '/site/page-compositions.css',
  '/site/home-editorial.css',
  '/site/landing-refinement.css',
  '/site/plasma-workshop.css',
  '/site/plasma-page-details.css',
  '/site/plasma-reference.css',
  '/site/uiverse-play-button.css',
  '/site/uiverse-menu-checkbox.css',
  '/site/uiverse-send-button.css',
  '/site/uiverse-pricing-cards.css',
  '/site/uiverse-team-cards.css',
  '/site/uiverse-print-receipt.css',
  '/site/common.js',
  '/site/review-arc.js',
  '/site/google-reviews.js',
  '/site/experience.js',
  '/site/icons/app-icon.svg',
  '/site/icons/app-icon-192.png',
  '/site/icons/app-icon-512.png',
  '/site/generated/workshop-gallery.js',
  '/site/generated/style.css',
  '/logo2.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('shehzad-shell-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => (await caches.match('/offline.html')) || Response.error()));
    return;
  }

  if (SHELL.includes(url.pathname)) {
    event.respondWith(caches.match(request).then(cached => {
      const fresh = fetch(request).then(response => {
        if (response.ok) caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
        return response;
      });
      return cached || fresh;
    }));
  }
});
