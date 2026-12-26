/* Lightweight public-site motion and accessibility helpers. No WebGL, 3D models, or car/engine scene code. */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

function initializeScrollStory() {
  const section = document.querySelector('.horizontal-story');
  const rail = section?.querySelector('.story-rail');
  if (!section || !rail || reduceMotion) return;
  let busy = false;
  function update() {
    busy = false;
    if (innerWidth <= 720) { rail.style.transform = ''; return; }
    const rect = section.getBoundingClientRect();
    const travel = Math.max(1, section.offsetHeight - innerHeight);
    const progress = clamp(-rect.top / travel, 0, 1);
    const max = Math.max(0, rail.scrollWidth - innerWidth);
    rail.style.transform = `translateX(${-max * progress}px)`;
    section.style.setProperty('--story-progress', progress.toFixed(3));
  }
  function request() { if (!busy) { busy = true; requestAnimationFrame(update); } }
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  update();
}

function initializeReveals() {
  const pageItems = document.querySelectorAll('main .sec, main .detail-hero, main .tech-route, main .work-media-wrap, main .booking-route, main .legal-copy, main .reviews-section');
  pageItems.forEach(el => el.classList.add('editorial-reveal'));
  const items = document.querySelectorAll('.reveal-section,.editorial-reveal');
  if (!('IntersectionObserver' in window) || reduceMotion) { items.forEach(el => el.classList.add('is-visible')); return; }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
  items.forEach(el => observer.observe(el));
}

function initializeGlobalMotion() {
  const bar = document.querySelector('.scroll-progress');
  const nav = document.querySelector('.nav');
  let pending = false;
  function measure() {
    pending = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`;
    if (nav) nav.classList.toggle('is-scrolled', scrollY > 24);
  }
  addEventListener('scroll', () => { if (!pending) { pending = true; requestAnimationFrame(measure); } }, { passive: true });
  measure();
  if (!reduceMotion && matchMedia('(pointer:fine)').matches) {
    document.querySelectorAll('.magnetic').forEach(el => {
      el.addEventListener('pointermove', event => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(event.clientX-r.left-r.width/2)*0.045}px,${(event.clientY-r.top-r.height/2)*0.045}px)`; });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }
}

function initializeGallery() {
  const dialog = document.createElement('dialog');
  dialog.className = 'gallery-lightbox';
  dialog.setAttribute('aria-label', 'Workshop media image viewer');
  dialog.innerHTML = '<button type="button" class="lightbox-close" aria-label="Close image viewer">×</button><img alt=""><p></p>';
  document.body.append(dialog);
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  document.addEventListener('click', e => {
    const button = e.target.closest('[data-gallery-open]'); if (!button) return;
    const image = dialog.querySelector('img'); image.src = button.dataset.src; image.alt = button.dataset.alt || 'Workshop media image';
    dialog.querySelector('p').textContent = button.dataset.caption || 'Workshop media library';
    if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
  });
}

function addPageTransition() { document.body.classList.add('page-entered'); }

document.addEventListener('DOMContentLoaded', () => {
  initializeScrollStory();
  initializeReveals();
  initializeGlobalMotion();
  initializeGallery();
  addPageTransition();
});
