/* ==========================================================================
   Shehzad Auto Tuning Workshop — Full A-to-Z Admin Panel Controller
   Live theme/palette manager (built-in + custom create/edit/delete),
   full CRUD for every website section, JSON backup/import, and optional sync.
   ========================================================================== */
(function () {
  if (!window.SATW_CMS) return;

  var CMS = window.SATW_CMS;
  var state = CMS.load();
  var activeTab = 'dash';
  var editingPaletteId = null;
  var toastTimer = null;

  var MEDIA_PRESETS = [
    { label: 'Engine', path: '/src/assets/images/cutout_engine.webp' },
    { label: 'Injectors', path: '/src/assets/images/cutout_injectors.webp' },
    { label: 'Throttle', path: '/src/assets/images/cutout_throttle.webp' },
    { label: 'Spark Plugs', path: '/src/assets/images/cutout_sparkplugs.webp' },
    { label: 'OBD Scanner', path: '/src/assets/images/diagnostic_scanner_cutout.webp' },
    { label: 'Injector Bench', path: '/src/assets/images/injector_machine_cutout.webp' },
    { label: 'Workshop Bay', path: '/imgs/hero.jpg' },
    { label: 'Car Photo', path: '/imgs/car.jpg' },
    { label: 'Shehzad', path: '/imgs/tech1.jpg' },
    { label: 'Asif', path: '/imgs/tech2.jpg' }
  ];

  var COLOR_KEYS = [
    ['bg', 'Canvas Background'],
    ['bgAlt', 'Alt Surface'],
    ['surface', 'Card Surface'],
    ['ink', 'Heading Ink'],
    ['inkSoft', 'Body Ink'],
    ['inkMuted', 'Muted Text'],
    ['line', 'Border Hairline'],
    ['accent', 'Primary Accent'],
    ['notchBg', 'Navbar Glass'],
    ['footerBg', 'Footer Dark Bg'],
    ['wave', 'Footer Wave Color']
  ];

  function $(id) { return document.getElementById(id); }

  function toast(msg) {
    var el = $('adm-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-show'); }, 2400);
  }

  function persist(msg) {
    if (CMS.save(state)) {
      updateNavCounts();
      if (msg) toast(msg);
    } else {
      toast('Storage limit reached — use shorter image links.');
    }
  }

  function makeEl(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = String(text);
    return el;
  }

  function makeBtn(label, cls, onClick) {
    var b = makeEl('button', cls || 'adm-btn adm-btn-sm', label);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }

  function makeField(label, inputEl, full) {
    var wrap = makeEl('div', 'adm-field' + (full ? ' full' : ''));
    var lab = makeEl('label', '', label);
    wrap.append(lab, inputEl);
    return wrap;
  }

  function makeInput(value, type, placeholder, onChange) {
    var inp = document.createElement('input');
    inp.type = type || 'text';
    inp.className = 'adm-input';
    inp.value = value == null ? '' : String(value);
    if (placeholder) inp.placeholder = placeholder;
    inp.addEventListener('change', function () { onChange(inp.value.trim()); });
    return inp;
  }

  function makeTextarea(value, placeholder, rows, onChange) {
    var ta = document.createElement('textarea');
    ta.className = 'adm-textarea';
    ta.rows = rows || 3;
    ta.value = value == null ? '' : String(value);
    if (placeholder) ta.placeholder = placeholder;
    ta.addEventListener('change', function () { onChange(ta.value); });
    return ta;
  }

  function updateNavCounts() {
    var map = {
      'cnt-palettes': (state.palettes || []).length,
      'cnt-services': (state.services || []).length,
      'cnt-pricing': (state.pricing || []).length,
      'cnt-gallery': (state.gallery || []).length,
      'cnt-reviews': (state.testimonials || []).length,
      'cnt-team': (state.specialists || []).length,
      'cnt-inbox': (state.inbox.bookings || []).length + (state.inbox.messages || []).length
    };
    Object.keys(map).forEach(function (id) {
      var el = $(id);
      if (el) el.textContent = String(map[id]);
    });
  }

  /* ---------- Navigation & Drawer ---------- */
  var TAB_TITLES = {
    dash: 'Dashboard Overview',
    themes: 'Theme & Color Palettes',
    brand: 'Brand & Contact Details',
    socials: 'Social Media Links',
    services: 'Services Manager',
    pricing: 'Pricing Packages',
    gallery: 'Workshop Gallery',
    testimonials: 'Customer Testimonials',
    team: 'Specialists & Hero Slides',
    navfoot: 'Navbar & Footer',
    inbox: 'Bookings & Messages',
    backup: 'Backup, Reset & Sync'
  };

  function setDrawer(open) {
    var side = $('adm-sidebar');
    var bd = $('adm-drawer-backdrop');
    if (side) side.classList.toggle('is-open', open);
    if (bd) bd.classList.toggle('is-open', open);
  }

  function setTab(tab) {
    activeTab = tab;
    document.querySelectorAll('.adm-nav-btn[data-tab]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-tab') === tab);
    });
    document.querySelectorAll('.adm-pane').forEach(function (p) {
      p.classList.toggle('is-active', p.id === 'pane-' + tab);
    });
    var crumb = $('adm-crumb');
    if (crumb) crumb.textContent = TAB_TITLES[tab] || 'Admin Panel';
    setDrawer(false);

    if (tab === 'dash') renderDash();
    if (tab === 'themes') renderThemes();
    if (tab === 'brand') renderBrand();
    if (tab === 'socials') renderSocials();
    if (tab === 'services') renderServices();
    if (tab === 'pricing') renderPricing();
    if (tab === 'gallery') renderGallery();
    if (tab === 'testimonials') renderTestimonials();
    if (tab === 'team') renderTeamAndHero();
    if (tab === 'navfoot') renderNavFooter();
    if (tab === 'inbox') renderInbox();
    if (tab === 'backup') renderBackup();
  }

  /* ---------- Smooth 3D Glass Card Tilt ---------- */
  function init3DTilt() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches) return;
    document.addEventListener('pointermove', function (e) {
      // Subtle depth backdrop parallax
      var nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * -18;
      var ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * -18;
      document.documentElement.style.setProperty('--bg-px', nx.toFixed(1) + 'px');
      document.documentElement.style.setProperty('--bg-py', ny.toFixed(1) + 'px');

      var card = e.target.closest && e.target.closest('.adm-tilt');
      document.querySelectorAll('.adm-tilt.is-tilted').forEach(function (c) {
        if (c !== card) {
          c.classList.remove('is-tilted');
          c.style.transform = '';
        }
      });
      if (!card) return;
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      card.classList.add('is-tilted');
      card.style.transform = 'perspective(900px) rotateX(' + (-py * 5.5).toFixed(2) + 'deg) rotateY(' + (px * 6.5).toFixed(2) + 'deg) translateY(-2px)';
    }, { passive: true });
    document.addEventListener('pointerleave', function () {
      document.querySelectorAll('.adm-tilt.is-tilted').forEach(function (c) {
        c.classList.remove('is-tilted');
        c.style.transform = '';
      });
    });
  }

  /* ---------- 1. Dashboard Overview ---------- */
  function renderDash() {
    var activePal = CMS.getActivePalette(state);
    var host = $('dash-content');
    if (!host) return;
    host.replaceChildren();

    // KPI Row
    var kpis = makeEl('div', 'adm-kpis');
    var stats = [
      { label: 'Services', val: (state.services || []).length, icon: '/site/icons3d/icon_3d_wrench.png', tab: 'services' },
      { label: 'Packages', val: (state.pricing || []).length, icon: '/site/icons3d/icon_3d_pricing.png', tab: 'pricing' },
      { label: 'Gallery Photos', val: (state.gallery || []).length, icon: '/site/icons3d/icon_3d_gallery.png', tab: 'gallery' },
      { label: 'Color Palettes', val: (state.palettes || []).length, icon: '/site/icons3d/icon_3d_palette.png', tab: 'themes' }
    ];
    stats.forEach(function (s) {
      var card = makeEl('div', 'adm-card adm-kpi adm-tilt');
      var left = makeEl('div');
      left.append(makeEl('div', 'adm-kpi-label', s.label), makeEl('div', 'adm-kpi-val', s.val));
      var img = document.createElement('img');
      img.className = 'adm-kpi-icon';
      img.src = s.icon;
      img.alt = s.label;
      card.append(left, img);
      card.addEventListener('click', function () { setTab(s.tab); });
      kpis.appendChild(card);
    });
    host.appendChild(kpis);

    // 2-col: Active Theme Card + Quick Control Shortcuts
    var row = makeEl('div', 'adm-grid-2');

    var themeCard = makeEl('div', 'adm-card adm-tilt');
    themeCard.append(makeEl('h3', 'adm-card-title', 'Active Website Palette'));
    themeCard.append(makeEl('p', 'adm-card-sub', activePal.name + ' — ' + activePal.description));
    themeCard.appendChild(buildPalettePreview(activePal));
    var tAct = makeEl('div', 'adm-hero-actions');
    tAct.append(
      makeBtn('Change Palette', 'adm-btn adm-btn-primary', function () { setTab('themes'); }),
      makeBtn('Open Website', 'adm-btn', function () { window.location.href = '/'; })
    );
    themeCard.appendChild(tAct);

    var quickCard = makeEl('div', 'adm-card');
    quickCard.append(makeEl('h3', 'adm-card-title', 'Quick Workshop Control'));
    quickCard.append(makeEl('p', 'adm-card-sub', 'Jump directly to any section of Shehzad Auto Tuning Workshop.'));
    var sc = makeEl('div', 'adm-shortcuts');
    [
      ['Brand & Map', 'brand'],
      ['Social Links', 'socials'],
      ['Services', 'services'],
      ['Pricing', 'pricing'],
      ['Gallery', 'gallery'],
      ['Testimonials', 'testimonials'],
      ['Specialists', 'team'],
      ['Menu & Footer', 'navfoot'],
      ['Backup JSON', 'backup']
    ].forEach(function (pair) {
      var btn = makeEl('button', 'adm-shortcut');
      btn.type = 'button';
      btn.append(makeEl('span', '', pair[0]), makeEl('span', '', '→'));
      btn.addEventListener('click', function () { setTab(pair[1]); });
      sc.appendChild(btn);
    });
    quickCard.appendChild(sc);

    row.append(themeCard, quickCard);
    host.appendChild(row);

    // Live Snapshot Row
    var snap = makeEl('div', 'adm-card');
    snap.append(makeEl('h3', 'adm-card-title', 'Website Snapshot'));
    snap.append(makeEl('p', 'adm-card-sub', 'Changes saved here immediately sync to every page of the website.'));
    var tbWrap = makeEl('div', 'adm-table-wrap');
    var tb = makeEl('table', 'adm-table');
    tb.innerHTML = '<thead><tr><th>Field</th><th>Current Live Value</th><th>Action</th></tr></thead>';
    var tbody = document.createElement('tbody');
    [
      ['Workshop Name', state.brand.name, 'brand'],
      ['Primary Phone', state.brand.phone1Label + ': ' + state.brand.phone1, 'brand'],
      ['Map Pin URL', state.brand.mapUrl, 'brand'],
      ['Testimonials', (state.testimonials || []).length + ' reviews on Landing Page', 'testimonials'],
      ['Inbox Requests', (state.inbox.bookings || []).length + ' bookings · ' + (state.inbox.messages || []).length + ' messages', 'inbox']
    ].forEach(function (r) {
      var tr = document.createElement('tr');
      tr.append(makeEl('td', '', r[0]));
      var tdV = makeEl('td');
      tdV.append(makeEl('strong', '', r[1]));
      tr.append(tdV);
      var tdA = makeEl('td');
      tdA.append(makeBtn('Edit', 'adm-btn adm-btn-sm', function () { setTab(r[2]); }));
      tr.append(tdA);
      tbody.appendChild(tr);
    });
    tb.appendChild(tbody);
    tbWrap.appendChild(tb);
    snap.appendChild(tbWrap);
    host.appendChild(snap);
  }

  /* ---------- 2. Theme & Color Palettes Manager ---------- */
  function buildPalettePreview(p) {
    var pv = makeEl('div', 'adm-pal-preview');
    pv.style.background = p.bg;

    var top = makeEl('div', 'adm-pal-pv-top');
    top.style.background = p.notchBg;
    top.append(makeEl('span', '', 'SATW'), makeEl('span', '', p.mode === 'dark' ? 'DARK' : 'LIGHT'));

    var mid = makeEl('div', 'adm-pal-pv-mid');
    var c1 = makeEl('div', 'adm-pal-pv-card', 'Card');
    c1.style.background = p.surface;
    c1.style.color = p.ink;
    c1.style.border = '1px solid ' + p.line;
    var btn = makeEl('div', 'adm-pal-pv-btn', 'Book');
    btn.style.background = p.accent;
    mid.append(c1, btn);

    var foot = makeEl('div', 'adm-pal-pv-foot');
    foot.style.background = p.footerBg;
    var wv = makeEl('div', 'adm-pal-pv-wave');
    wv.style.background = p.wave || p.accent;
    foot.appendChild(wv);

    pv.append(top, mid, foot);
    return pv;
  }

  function renderThemes() {
    var host = $('themes-content');
    if (!host) return;
    host.replaceChildren();

    // Palette Cards Grid
    var grid = makeEl('div', 'adm-palette-grid');
    (state.palettes || []).forEach(function (pal) {
      var isAct = pal.id === state.activePaletteId;
      var card = makeEl('div', 'adm-pal-card adm-tilt' + (isAct ? ' is-active' : ''));
      card.appendChild(buildPalettePreview(pal));

      var swRow = makeEl('div', 'adm-pal-swatches');
      [pal.bg, pal.surface, pal.ink, pal.accent, pal.footerBg, pal.wave].forEach(function (col) {
        var sw = makeEl('span', 'adm-pal-sw');
        sw.style.background = col;
        sw.title = col;
        swRow.appendChild(sw);
      });
      card.appendChild(swRow);

      var info = makeEl('div');
      info.append(
        makeEl('div', 'adm-pal-name', pal.name + (isAct ? ' · Active' : '')),
        makeEl('p', 'adm-pal-desc', pal.description || (pal.builtIn ? 'Built-in palette' : 'Custom palette'))
      );
      card.appendChild(info);

      var acts = makeEl('div', 'adm-pal-actions');
      if (!isAct) {
        acts.appendChild(makeBtn('Apply Live', 'adm-btn adm-btn-sm adm-btn-primary', function () {
          state.activePaletteId = pal.id;
          persist('Applied palette: ' + pal.name);
          renderThemes();
        }));
      } else {
        var applied = makeBtn('Active Theme', 'adm-btn adm-btn-sm', function () {});
        applied.disabled = true;
        applied.style.opacity = '0.7';
        acts.appendChild(applied);
      }
      acts.appendChild(makeBtn('Edit / Clone', 'adm-btn adm-btn-sm', function () {
        editingPaletteId = pal.builtIn ? null : pal.id;
        renderPaletteBuilder(pal, pal.builtIn);
      }));
      if (!pal.builtIn) {
        acts.appendChild(makeBtn('Delete', 'adm-btn adm-btn-sm adm-btn-danger', function () {
          if (!confirm('Delete custom palette "' + pal.name + '"?')) return;
          state.palettes = state.palettes.filter(function (x) { return x.id !== pal.id; });
          if (state.activePaletteId === pal.id) state.activePaletteId = 'motorsport-concrete';
          persist('Deleted palette: ' + pal.name);
          renderThemes();
        }));
      }
      card.appendChild(acts);
      grid.appendChild(card);
    });
    host.appendChild(grid);

    // Custom Palette Builder Card
    var builderWrap = makeEl('div', '', '');
    builderWrap.id = 'pal-builder-wrap';
    host.appendChild(builderWrap);
    renderPaletteBuilder(null, false);
  }

  function renderPaletteBuilder(source, isClone) {
    var wrap = $('pal-builder-wrap');
    if (!wrap) return;
    wrap.replaceChildren();

    var draft = source
      ? Object.assign({}, source, {
          name: isClone ? source.name + ' Custom' : source.name,
          builtIn: false
        })
      : {
          name: 'My Custom Palette',
          description: 'Custom workshop theme colors.',
          mode: 'light',
          builtIn: false,
          bg: '#f2f4f7',
          bgAlt: '#e4e8ef',
          surface: '#ffffff',
          ink: '#10141c',
          inkSoft: '#364152',
          inkMuted: '#667085',
          line: '#d0d5dd',
          accent: '#e84824',
          notchBg: '#10141c',
          footerBg: '#0d1016',
          wave: '#e84824'
        };

    var card = makeEl('div', 'adm-card');
    card.append(
      makeEl('h3', 'adm-card-title', editingPaletteId ? 'Edit Custom Palette' : 'Create New Color Palette'),
      makeEl('p', 'adm-card-sub', 'Pick your exact colors below. Preview updates live — then save & apply to the entire website.')
    );

    var pvSlot = makeEl('div', '', '');
    pvSlot.style.marginBottom = '16px';
    function refreshPv() {
      pvSlot.replaceChildren(buildPalettePreview(draft));
    }
    refreshPv();
    card.appendChild(pvSlot);

    var meta = makeEl('div', 'adm-form-grid');
    meta.style.marginBottom = '14px';
    var nameInp = makeInput(draft.name, 'text', 'Palette name', function (v) { draft.name = v; });
    nameInp.addEventListener('input', function () { draft.name = nameInp.value; });
    var descInp = makeInput(draft.description, 'text', 'Short description', function (v) { draft.description = v; });
    descInp.addEventListener('input', function () { draft.description = descInp.value; });
    var modeSel = document.createElement('select');
    modeSel.className = 'adm-select';
    [['light', 'Light Mode'], ['dark', 'Dark Mode']].forEach(function (opt) {
      var o = document.createElement('option');
      o.value = opt[0];
      o.textContent = opt[1];
      if (draft.mode === opt[0]) o.selected = true;
      modeSel.appendChild(o);
    });
    modeSel.addEventListener('change', function () { draft.mode = modeSel.value; refreshPv(); });
    meta.append(makeField('Palette Name', nameInp), makeField('Theme Polarity', modeSel), makeField('Description', descInp, true));
    card.appendChild(meta);

    var cGrid = makeEl('div', 'adm-color-grid');
    COLOR_KEYS.forEach(function (pair) {
      var key = pair[0], label = pair[1];
      var f = makeEl('div', 'adm-color-field');
      f.appendChild(makeEl('label', '', label));
      var row = makeEl('div', 'adm-color-row');
      var pick = document.createElement('input');
      pick.type = 'color';
      pick.value = CMS.safeHex(draft[key], '#000000').slice(0, 7);
      var hex = document.createElement('input');
      hex.type = 'text';
      hex.value = draft[key];
      pick.addEventListener('input', function () {
        draft[key] = pick.value;
        hex.value = pick.value;
        refreshPv();
      });
      hex.addEventListener('input', function () {
        var clean = CMS.safeHex(hex.value, '');
        if (clean) {
          draft[key] = clean;
          if (clean.length === 7) pick.value = clean;
          refreshPv();
        }
      });
      row.append(pick, hex);
      f.appendChild(row);
      cGrid.appendChild(f);
    });
    card.appendChild(cGrid);

    var acts = makeEl('div', 'adm-hero-actions');
    acts.appendChild(makeBtn(editingPaletteId ? 'Update & Apply Palette' : 'Save & Apply New Palette', 'adm-btn adm-btn-primary', function () {
      var finalName = (draft.name || '').trim() || 'Custom Palette';
      draft.name = finalName;
      if (editingPaletteId) {
        var idx = state.palettes.findIndex(function (x) { return x.id === editingPaletteId; });
        if (idx >= 0) {
          draft.id = editingPaletteId;
          state.palettes[idx] = Object.assign({}, draft);
          state.activePaletteId = editingPaletteId;
        }
        editingPaletteId = null;
      } else {
        var newId = 'custom-' + Date.now();
        draft.id = newId;
        state.palettes.push(Object.assign({}, draft));
        state.activePaletteId = newId;
      }
      persist('Saved & applied palette: ' + finalName);
      renderThemes();
    }));
    if (editingPaletteId) {
      acts.appendChild(makeBtn('Cancel Edit', 'adm-btn', function () {
        editingPaletteId = null;
        renderPaletteBuilder(null, false);
      }));
    }
    card.appendChild(acts);
    wrap.appendChild(card);
  }

  /* ---------- 3. Brand & Contact Info ---------- */
  function renderBrand() {
    var host = $('brand-content');
    if (!host) return;
    host.replaceChildren();
    var b = state.brand;

    var card = makeEl('div', 'adm-card');
    card.append(makeEl('h3', 'adm-card-title', 'Workshop Identity & Location'));
    card.append(makeEl('p', 'adm-card-sub', 'These details power the Navbar, Footer, Landing Page contact block, and Google Maps link.'));

    var fg = makeEl('div', 'adm-form-grid');
    fg.append(
      makeField('Full Workshop Name', makeInput(b.name, 'text', '', function (v) { b.name = v; persist('Saved name'); })),
      makeField('Short Brand Name', makeInput(b.shortName, 'text', '', function (v) { b.shortName = v; persist('Saved short name'); })),
      makeField('Tagline', makeInput(b.tagline, 'text', '', function (v) { b.tagline = v; persist('Saved tagline'); }), true),
      makeField('Workshop Address', makeTextarea(b.address, '', 2, function (v) { b.address = v.trim(); persist('Saved address'); }), true),
      makeField('Opening Hours', makeInput(b.hours, 'text', '', function (v) { b.hours = v; persist('Saved hours'); })),
      makeField('Email Address', makeInput(b.email, 'email', '', function (v) { b.email = v; persist('Saved email'); })),
      makeField('Primary Technician Label', makeInput(b.phone1Label, 'text', '', function (v) { b.phone1Label = v; persist('Saved'); })),
      makeField('Primary Phone', makeInput(b.phone1, 'text', '', function (v) { b.phone1 = v; persist('Saved phone'); })),
      makeField('Primary WhatsApp (digits e.g. 92305...)', makeInput(b.wa1, 'text', '', function (v) { b.wa1 = v; persist('Saved WhatsApp'); })),
      makeField('Second Technician Label', makeInput(b.phone2Label, 'text', '', function (v) { b.phone2Label = v; persist('Saved'); })),
      makeField('Second Phone', makeInput(b.phone2, 'text', '', function (v) { b.phone2 = v; persist('Saved phone'); })),
      makeField('Second WhatsApp (digits)', makeInput(b.wa2, 'text', '', function (v) { b.wa2 = v; persist('Saved WhatsApp'); })),
      makeField('Google Maps Pin URL', makeInput(b.mapUrl, 'url', 'https://maps.app.goo.gl/...', function (v) {
        if (!CMS.safeUrl(v)) { toast('Enter a valid https:// Google Maps link'); return; }
        b.mapUrl = v;
        persist('Saved map link');
      }), true),
      makeField('3D Map Search Query', makeInput(b.mapQuery, 'text', '', function (v) { b.mapQuery = v; persist('Saved map query'); }), true)
    );
    card.appendChild(fg);

    var logoBox = makeEl('div', 'adm-item-card');
    logoBox.style.marginTop = '16px';
    logoBox.style.display = 'flex';
    logoBox.style.alignItems = 'center';
    logoBox.style.gap = '18px';
    var lImg = document.createElement('img');
    lImg.src = CMS.safeUrl(b.logoHd || '/logo-3d-hd.png') || '/logo-3d-hd.png';
    lImg.alt = b.name;
    lImg.style.cssText = 'width:84px;height:auto;object-fit:contain;filter:drop-shadow(0 10px 20px rgba(0,0,0,0.65));';
    var lInfo = makeEl('div');
    lInfo.append(
      makeEl('div', 'adm-item-title', 'Frameless 3D HD Workshop Logo'),
      makeEl('p', 'adm-card-sub', 'Current transparent 3D emblem rendered without any box or frame across Navbar, Footer, and Admin.')
    );
    logoBox.append(lImg, lInfo);
    card.appendChild(logoBox);

    host.appendChild(card);
  }

  /* ---------- 4. Social Media Links ---------- */
  function renderSocials() {
    var host = $('socials-content');
    if (!host) return;
    host.replaceChildren();

    var card = makeEl('div', 'adm-card');
    card.append(makeEl('h3', 'adm-card-title', 'Footer Social Icons & URLs'));
    card.append(makeEl('p', 'adm-card-sub', 'Update your real Instagram, Facebook, TikTok, and YouTube links. They sync directly to every page footer.'));

    var list = makeEl('div', 'adm-item-list');
    (state.socials || []).forEach(function (s, idx) {
      var item = makeEl('div', 'adm-item-card');
      var head = makeEl('div', 'adm-item-head');
      head.appendChild(makeEl('div', 'adm-item-title', s.name || 'Social Link'));
      var btns = makeEl('div', 'adm-item-btns');
      var tog = makeEl('label', 'adm-check');
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = s.enabled !== false;
      cb.addEventListener('change', function () { s.enabled = cb.checked; persist('Updated social visibility'); });
      tog.append(cb, makeEl('span', '', 'Show'));
      btns.append(tog);
      head.appendChild(btns);
      item.appendChild(head);

      var fg = makeEl('div', 'adm-form-grid');
      fg.append(
        makeField('Platform Name', makeInput(s.name, 'text', '', function (v) { s.name = v; persist('Saved'); })),
        makeField('Profile URL', makeInput(s.url, 'url', 'https://...', function (v) {
          if (v && !CMS.safeUrl(v)) { toast('Enter a valid https:// URL'); return; }
          s.url = v;
          persist('Saved ' + s.name + ' link');
        }))
      );
      item.appendChild(fg);
      list.appendChild(item);
    });
    card.appendChild(list);
    host.appendChild(card);
  }

  /* ---------- 5. Services Manager ---------- */
  function renderServices() {
    var host = $('services-content');
    if (!host) return;
    host.replaceChildren();

    var card = makeEl('div', 'adm-card');
    var top = makeEl('div', 'adm-item-head');
    var info = makeEl('div');
    info.append(makeEl('h3', 'adm-card-title', 'Workshop Services (' + state.services.length + ')'));
    info.append(makeEl('p', 'adm-card-sub', 'Add, edit, reorder, or remove services shown on the Services page.'));
    top.append(info, makeBtn('+ Add Service', 'adm-btn adm-btn-primary', function () {
      state.services.push({
        id: 'svc-' + Date.now(),
        title: 'New Tuning Service',
        category: 'performance',
        desc: 'Describe what this service solves for the vehicle.',
        points: ['Inspection & diagnosis', 'Service & calibration', 'Final verification'],
        detailHref: '/contact/',
        img: '/src/assets/images/cutout_engine.webp',
        isPhoto: false
      });
      persist('Added new service');
      renderServices();
    }));
    card.appendChild(top);

    var list = makeEl('div', 'adm-item-list');
    state.services.forEach(function (svc, i) {
      var item = makeEl('div', 'adm-item-card');
      var head = makeEl('div', 'adm-item-head');
      head.appendChild(makeEl('div', 'adm-item-title', String(i + 1).padStart(2, '0') + '. ' + (svc.title || 'Service')));
      var btns = makeEl('div', 'adm-item-btns');
      btns.append(
        makeBtn('↑', 'adm-btn adm-btn-sm', function () { if (i > 0) { var t = state.services[i - 1]; state.services[i - 1] = svc; state.services[i] = t; persist('Reordered'); renderServices(); } }),
        makeBtn('↓', 'adm-btn adm-btn-sm', function () { if (i < state.services.length - 1) { var t = state.services[i + 1]; state.services[i + 1] = svc; state.services[i] = t; persist('Reordered'); renderServices(); } }),
        makeBtn('Delete', 'adm-btn adm-btn-sm adm-btn-danger', function () {
          if (!confirm('Remove "' + svc.title + '"?')) return;
          state.services.splice(i, 1);
          persist('Removed service');
          renderServices();
        })
      );
      head.appendChild(btns);
      item.appendChild(head);

      var catSel = document.createElement('select');
      catSel.className = 'adm-select';
      [['diagnostics', 'Diagnostics & EFI'], ['cleaning', 'Cleaning & Flow'], ['performance', 'Performance & Tune']].forEach(function (pair) {
        var o = document.createElement('option');
        o.value = pair[0];
        o.textContent = pair[1];
        if (svc.category === pair[0]) o.selected = true;
        catSel.appendChild(o);
      });
      catSel.addEventListener('change', function () { svc.category = catSel.value; persist('Saved category'); });

      var photoCheck = makeEl('label', 'adm-check');
      var pcb = document.createElement('input');
      pcb.type = 'checkbox';
      pcb.checked = !!svc.isPhoto;
      pcb.addEventListener('change', function () { svc.isPhoto = pcb.checked; persist('Updated image mode'); });
      photoCheck.append(pcb, makeEl('span', '', 'Full photo crop (uncheck for transparent 3D cutout)'));

      var fg = makeEl('div', 'adm-form-grid');
      fg.append(
        makeField('Service Title', makeInput(svc.title, 'text', '', function (v) { svc.title = v; persist('Saved service'); })),
        makeField('Category', catSel),
        makeField('Short Description', makeTextarea(svc.desc, '', 2, function (v) { svc.desc = v.trim(); persist('Saved'); }), true),
        makeField('Key Points (one per line)', makeTextarea((svc.points || []).join('\n'), '', 3, function (v) {
          svc.points = v.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
          persist('Saved points');
        }), true),
        makeField('Image URL / Asset Path', makeInput(svc.img, 'text', '/src/assets/images/...', function (v) {
          if (!CMS.safeUrl(v)) { toast('Invalid image URL'); return; }
          svc.img = v;
          persist('Saved image');
        })),
        makeField('Detail Page Link', makeInput(svc.detailHref, 'text', '/services/...', function (v) { svc.detailHref = v; persist('Saved link'); })),
        makeField('Display Mode', photoCheck, true)
      );
      item.appendChild(fg);
      list.appendChild(item);
    });
    card.appendChild(list);
    host.appendChild(card);
  }

  /* ---------- 6. Pricing Packages ---------- */
  function renderPricing() {
    var host = $('pricing-content');
    if (!host) return;
    host.replaceChildren();

    var card = makeEl('div', 'adm-card');
    var top = makeEl('div', 'adm-item-head');
    var info = makeEl('div');
    info.append(makeEl('h3', 'adm-card-title', 'Pricing Packages (PKR)'));
    info.append(makeEl('p', 'adm-card-sub', 'Syncs to Landing Page cards AND the Pricing page wallet/receipt preview while keeping its animation untouched.'));
    top.append(info, makeBtn('+ Add Package', 'adm-btn adm-btn-primary', function () {
      state.pricing.push({
        id: 'pkg-' + Date.now(),
        title: 'Custom Tune Package',
        price: '3,500',
        per: '/ vehicle',
        featured: false,
        ctaLabel: 'Book Package',
        ctaHref: '/book/',
        features: ['Computer scan', 'Throttle & idle check']
      });
      persist('Added package');
      renderPricing();
    }));
    card.appendChild(top);

    var list = makeEl('div', 'adm-item-list');
    state.pricing.forEach(function (pkg, i) {
      var item = makeEl('div', 'adm-item-card');
      var head = makeEl('div', 'adm-item-head');
      head.appendChild(makeEl('div', 'adm-item-title', 'Package ' + (i + 1) + ' — ' + pkg.title + ' (Rs. ' + pkg.price + ')'));
      head.appendChild(makeBtn('Delete', 'adm-btn adm-btn-sm adm-btn-danger', function () {
        if (!confirm('Delete "' + pkg.title + '"?')) return;
        state.pricing.splice(i, 1);
        persist('Deleted package');
        renderPricing();
      }));
      item.appendChild(head);

      var featWrap = makeEl('label', 'adm-check');
      var fcb = document.createElement('input');
      fcb.type = 'checkbox';
      fcb.checked = !!pkg.featured;
      fcb.addEventListener('change', function () { pkg.featured = fcb.checked; persist('Updated highlight'); });
      featWrap.append(fcb, makeEl('span', '', 'Highlight as featured package'));

      var fg = makeEl('div', 'adm-form-grid');
      fg.append(
        makeField('Package Title', makeInput(pkg.title, 'text', '', function (v) { pkg.title = v; persist('Saved'); })),
        makeField('Price (PKR e.g. 2,500)', makeInput(pkg.price, 'text', '', function (v) { pkg.price = v; persist('Saved price'); })),
        makeField('Unit Label', makeInput(pkg.per, 'text', '/ vehicle', function (v) { pkg.per = v; persist('Saved'); })),
        makeField('Button Label', makeInput(pkg.ctaLabel, 'text', 'Book Now', function (v) { pkg.ctaLabel = v; persist('Saved'); })),
        makeField('Included Features (one per line)', makeTextarea((pkg.features || []).join('\n'), '', 4, function (v) {
          pkg.features = v.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
          persist('Saved features');
        }), true),
        makeField('Featured Status', featWrap, true)
      );
      item.appendChild(fg);
      list.appendChild(item);
    });
    card.appendChild(list);
    host.appendChild(card);
  }

  /* ---------- 7. Gallery Manager ---------- */
  function renderGallery() {
    var host = $('gallery-content');
    if (!host) return;
    host.replaceChildren();

    var card = makeEl('div', 'adm-card');
    var top = makeEl('div', 'adm-item-head');
    var info = makeEl('div');
    info.append(makeEl('h3', 'adm-card-title', 'Workshop Gallery (' + state.gallery.length + ')'));
    info.append(makeEl('p', 'adm-card-sub', 'Add, reorder, or remove photos. Use direct URLs or tap quick workshop assets below.'));
    top.append(info, makeBtn('+ Add Photo', 'adm-btn adm-btn-primary', function () {
      state.gallery.push({
        id: 'gal-' + Date.now(),
        title: 'Workshop Photo',
        caption: 'Shehzad Auto Tuning Workshop',
        src: '/imgs/hero.jpg',
        href: '/work/'
      });
      persist('Added gallery photo');
      renderGallery();
    }));
    card.appendChild(top);

    var grid = makeEl('div', 'adm-gal-grid');
    state.gallery.forEach(function (g, i) {
      var item = makeEl('div', 'adm-item-card');
      var img = document.createElement('img');
      img.className = 'adm-gal-thumb';
      img.src = CMS.safeUrl(g.src) || '/imgs/hero.jpg';
      img.alt = g.title || 'Gallery photo';
      item.appendChild(img);

      var fg = makeEl('div', 'adm-form-grid');
      fg.append(
        makeField('Title', makeInput(g.title, 'text', '', function (v) { g.title = v; persist('Saved'); })),
        makeField('Caption', makeInput(g.caption, 'text', '', function (v) { g.caption = v; persist('Saved'); })),
        makeField('Image URL / Path', makeInput(g.src, 'text', '/imgs/... or https://...', function (v) {
          if (!CMS.safeUrl(v)) { toast('Enter a valid image URL or /path'); return; }
          g.src = v;
          img.src = v;
          persist('Updated image');
        }), true)
      );
      item.appendChild(fg);

      var presets = makeEl('div', 'adm-preset-row');
      MEDIA_PRESETS.slice(0, 6).forEach(function (pr) {
        presets.appendChild(makeBtn(pr.label, 'adm-btn adm-btn-sm', function () {
          g.src = pr.path;
          persist('Set photo: ' + pr.label);
          renderGallery();
        }));
      });
      item.appendChild(presets);

      var acts = makeEl('div', 'adm-hero-actions');
      acts.append(
        makeBtn('↑ Move', 'adm-btn adm-btn-sm', function () { if (i > 0) { var t = state.gallery[i - 1]; state.gallery[i - 1] = g; state.gallery[i] = t; persist('Reordered'); renderGallery(); } }),
        makeBtn('Remove', 'adm-btn adm-btn-sm adm-btn-danger', function () {
          state.gallery.splice(i, 1);
          persist('Removed photo');
          renderGallery();
        })
      );
      item.appendChild(acts);
      grid.appendChild(item);
    });
    card.appendChild(grid);
    host.appendChild(card);
  }

  /* ---------- 8. Testimonials Manager ---------- */
  function renderTestimonials() {
    var host = $('testimonials-content');
    if (!host) return;
    host.replaceChildren();

    var card = makeEl('div', 'adm-card');
    var top = makeEl('div', 'adm-item-head');
    var info = makeEl('div');
    info.append(makeEl('h3', 'adm-card-title', 'Customer Testimonials (' + state.testimonials.length + ')'));
    info.append(makeEl('p', 'adm-card-sub', 'Displayed inside the Landing Page Testimonials section (not in the top menu).'));
    top.append(info, makeBtn('+ Add Testimonial', 'adm-btn adm-btn-primary', function () {
      state.testimonials.push({
        id: 'rev-' + Date.now(),
        name: 'Customer Name',
        quote: 'Share verified customer feedback here.',
        source: 'Workshop customer',
        avatar: '/site/assets/reviews/webp/avatar-ahmad.webp'
      });
      persist('Added testimonial');
      renderTestimonials();
    }));
    card.appendChild(top);

    var list = makeEl('div', 'adm-item-list');
    state.testimonials.forEach(function (r, i) {
      var item = makeEl('div', 'adm-item-card');
      var head = makeEl('div', 'adm-item-head');
      head.appendChild(makeEl('div', 'adm-item-title', r.name || 'Customer ' + (i + 1)));
      head.appendChild(makeBtn('Delete', 'adm-btn adm-btn-sm adm-btn-danger', function () {
        state.testimonials.splice(i, 1);
        persist('Deleted testimonial');
        renderTestimonials();
      }));
      item.appendChild(head);

      var fg = makeEl('div', 'adm-form-grid');
      fg.append(
        makeField('Customer Name', makeInput(r.name, 'text', '', function (v) { r.name = v; persist('Saved'); })),
        makeField('Source Label', makeInput(r.source, 'text', 'Workshop customer', function (v) { r.source = v; persist('Saved'); })),
        makeField('Quote', makeTextarea(r.quote, '', 2, function (v) { r.quote = v.trim(); persist('Saved quote'); }), true),
        makeField('Avatar Path (optional)', makeInput(r.avatar, 'text', '/site/assets/reviews/webp/...', function (v) { r.avatar = v; persist('Saved avatar'); }), true)
      );
      item.appendChild(fg);
      list.appendChild(item);
    });
    card.appendChild(list);
    host.appendChild(card);
  }

  /* ---------- 9. Specialists & Hero Slides ---------- */
  function renderTeamAndHero() {
    var host = $('team-content');
    if (!host) return;
    host.replaceChildren();

    var teamCard = makeEl('div', 'adm-card');
    var top = makeEl('div', 'adm-item-head');
    var info = makeEl('div');
    info.append(makeEl('h3', 'adm-card-title', 'Workshop Specialists'));
    info.append(makeEl('p', 'adm-card-sub', 'Manage technicians displayed on Landing Page and About page.'));
    top.append(info, makeBtn('+ Add Specialist', 'adm-btn adm-btn-primary', function () {
      state.specialists.push({
        id: 'sp-' + Date.now(),
        name: 'Technician Name',
        role: 'Diagnostic Specialist',
        bio: 'Short factual description of specialization.',
        phone: '',
        wa: '',
        img: '/imgs/tech1.jpg'
      });
      persist('Added specialist');
      renderTeamAndHero();
    }));
    teamCard.appendChild(top);

    var list = makeEl('div', 'adm-item-list');
    state.specialists.forEach(function (sp, i) {
      var item = makeEl('div', 'adm-item-card');
      var head = makeEl('div', 'adm-item-head');
      head.appendChild(makeEl('div', 'adm-item-title', sp.name + ' — ' + sp.role));
      head.appendChild(makeBtn('Delete', 'adm-btn adm-btn-sm adm-btn-danger', function () {
        state.specialists.splice(i, 1);
        persist('Removed specialist');
        renderTeamAndHero();
      }));
      item.appendChild(head);

      var fg = makeEl('div', 'adm-form-grid');
      fg.append(
        makeField('Name', makeInput(sp.name, 'text', '', function (v) { sp.name = v; persist('Saved'); })),
        makeField('Role', makeInput(sp.role, 'text', '', function (v) { sp.role = v; persist('Saved'); })),
        makeField('Phone', makeInput(sp.phone, 'text', '', function (v) { sp.phone = v; persist('Saved'); })),
        makeField('WhatsApp Digits', makeInput(sp.wa, 'text', '92305...', function (v) { sp.wa = v; persist('Saved'); })),
        makeField('Photo Path', makeInput(sp.img, 'text', '/imgs/tech1.jpg', function (v) { sp.img = v; persist('Saved'); }), true),
        makeField('Short Bio', makeTextarea(sp.bio, '', 2, function (v) { sp.bio = v.trim(); persist('Saved'); }), true)
      );
      item.appendChild(fg);
      list.appendChild(item);
    });
    teamCard.appendChild(list);
    host.appendChild(teamCard);

    // Hero Showroom Slides Copy Editor
    var heroCard = makeEl('div', 'adm-card');
    heroCard.append(makeEl('h3', 'adm-card-title', 'Landing Hero Slides Copy'));
    heroCard.append(makeEl('p', 'adm-card-sub', 'Edit the large title word, heading, and subtitle across the 4 hero slides.'));
    var hList = makeEl('div', 'adm-item-list');
    (state.heroSlides || []).forEach(function (sl, i) {
      var item = makeEl('div', 'adm-item-card');
      item.appendChild(makeEl('div', 'adm-item-title', 'Slide ' + (i + 1) + ' — ' + sl.word));
      var fg = makeEl('div', 'adm-form-grid');
      fg.style.marginTop = '10px';
      fg.append(
        makeField('Big Background Word', makeInput(sl.word, 'text', '', function (v) { sl.word = v.toUpperCase(); persist('Saved slide'); })),
        makeField('Slide Title', makeInput(sl.title, 'text', '', function (v) { sl.title = v; persist('Saved slide'); })),
        makeField('Slide Subtitle', makeInput(sl.subtitle, 'text', '', function (v) { sl.subtitle = v; persist('Saved slide'); }), true)
      );
      item.appendChild(fg);
      hList.appendChild(item);
    });
    heroCard.appendChild(hList);
    host.appendChild(heroCard);
  }

  /* ---------- 10. Navbar & Footer Manager ---------- */
  function renderNavFooter() {
    var host = $('navfoot-content');
    if (!host) return;
    host.replaceChildren();

    var navCard = makeEl('div', 'adm-card');
    navCard.append(makeEl('h3', 'adm-card-title', 'Glass Notch Navbar Control'));
    navCard.append(makeEl('p', 'adm-card-sub', 'Rename, hide/show, or reorder navigation links across all 30 website pages.'));

    var ctaGrid = makeEl('div', 'adm-form-grid');
    ctaGrid.style.marginBottom = '14px';
    ctaGrid.append(
      makeField('Primary Button Label', makeInput(state.nav.ctaLabel, 'text', 'Book Now', function (v) { state.nav.ctaLabel = v; persist('Saved CTA'); })),
      makeField('Primary Button Link', makeInput(state.nav.ctaHref, 'text', '/book-appointment', function (v) { state.nav.ctaHref = v; persist('Saved CTA link'); }))
    );
    navCard.appendChild(ctaGrid);

    var nList = makeEl('div', 'adm-item-list');
    (state.nav.items || []).forEach(function (it, i) {
      var item = makeEl('div', 'adm-item-card');
      var row = makeEl('div', 'adm-item-head');
      row.style.marginBottom = '8px';
      var tog = makeEl('label', 'adm-check');
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = it.enabled !== false;
      cb.addEventListener('change', function () { it.enabled = cb.checked; persist('Updated menu'); });
      tog.append(cb, makeEl('span', '', it.label));
      var btns = makeEl('div', 'adm-item-btns');
      btns.append(
        makeBtn('↑', 'adm-btn adm-btn-sm', function () { if (i > 0) { var t = state.nav.items[i - 1]; state.nav.items[i - 1] = it; state.nav.items[i] = t; persist('Reordered nav'); renderNavFooter(); } }),
        makeBtn('↓', 'adm-btn adm-btn-sm', function () { if (i < state.nav.items.length - 1) { var t = state.nav.items[i + 1]; state.nav.items[i + 1] = it; state.nav.items[i] = t; persist('Reordered nav'); renderNavFooter(); } })
      );
      row.append(tog, btns);
      item.appendChild(row);
      var fg = makeEl('div', 'adm-form-grid');
      fg.append(
        makeField('Label', makeInput(it.label, 'text', '', function (v) { it.label = v; persist('Saved label'); })),
        makeField('Link URL', makeInput(it.href, 'text', '', function (v) { it.href = v; persist('Saved link'); }))
      );
      item.appendChild(fg);
      nList.appendChild(item);
    });
    navCard.appendChild(nList);
    host.appendChild(navCard);

    // Footer & Wave Cards Control
    var footCard = makeEl('div', 'adm-card');
    footCard.append(makeEl('h3', 'adm-card-title', 'Wave Footer Settings & Cards'));
    footCard.append(makeEl('p', 'adm-card-sub', 'Edit the monumental footer title and the cards riding along the animated wave ribbon.'));
    var fg2 = makeEl('div', 'adm-form-grid');
    fg2.style.marginBottom = '14px';
    var admTog = makeEl('label', 'adm-check');
    var acb = document.createElement('input');
    acb.type = 'checkbox';
    acb.checked = state.footer.showAdminLink !== false;
    acb.addEventListener('change', function () { state.footer.showAdminLink = acb.checked; persist('Updated footer'); });
    admTog.append(acb, makeEl('span', '', 'Show quiet "Admin" link in footer'));
    fg2.append(
      makeField('Footer Brand Title', makeInput(state.footer.copyrightName, 'text', '', function (v) { state.footer.copyrightName = v; persist('Saved'); })),
      makeField('Copyright Suffix', makeInput(state.footer.note, 'text', 'All rights reserved.', function (v) { state.footer.note = v; persist('Saved'); })),
      makeField('Admin Shortcut', admTog, true)
    );
    footCard.appendChild(fg2);

    var wcList = makeEl('div', 'adm-item-list');
    (state.footer.waveCards || []).forEach(function (wc, idx) {
      var item = makeEl('div', 'adm-item-card');
      var head = makeEl('div', 'adm-item-head');
      head.appendChild(makeEl('div', 'adm-item-title', 'Wave Card ' + (idx + 1) + ' — ' + wc.label));
      head.appendChild(makeBtn('Delete', 'adm-btn adm-btn-sm adm-btn-danger', function () {
        state.footer.waveCards.splice(idx, 1);
        persist('Removed wave card');
        renderNavFooter();
      }));
      item.appendChild(head);
      var f = makeEl('div', 'adm-form-grid');
      f.append(
        makeField('Label', makeInput(wc.label, 'text', '', function (v) { wc.label = v; persist('Saved'); })),
        makeField('Link', makeInput(wc.href, 'text', '/services/', function (v) { wc.href = v; persist('Saved'); })),
        makeField('Image Path / URL', makeInput(wc.src, 'text', '', function (v) {
          if (!CMS.safeUrl(v)) { toast('Invalid image URL'); return; }
          wc.src = v;
          persist('Saved');
        }), true)
      );
      item.appendChild(f);
      wcList.appendChild(item);
    });
    footCard.appendChild(wcList);
    var addWc = makeEl('div', 'adm-hero-actions');
    addWc.appendChild(makeBtn('+ Add Wave Card', 'adm-btn adm-btn-primary', function () {
      state.footer.waveCards.push({
        src: '/imgs/hero.jpg',
        alt: 'Workshop Showcase',
        label: 'Showcase',
        href: '/work/',
        kind: ''
      });
      persist('Added wave card');
      renderNavFooter();
    }));
    footCard.appendChild(addWc);
    host.appendChild(footCard);
  }

  /* ---------- 11. Bookings & Messages Inbox ---------- */
  function exportCsv(rows, name, cols) {
    if (!rows.length) { toast('Nothing to export yet'); return; }
    function cell(v) {
      var s = String(v == null ? '' : v);
      if (/^[=+@-]/.test(s)) s = "'" + s;
      return '"' + s.replace(/"/g, '""') + '"';
    }
    var csv = [cols.map(cell).join(',')].concat(rows.map(function (r) {
      return cols.map(function (k) { return cell(r[k]); }).join(',');
    })).join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = name + '-' + new Date().toISOString().slice(0, 10) + '.csv';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  function renderInbox() {
    var host = $('inbox-content');
    if (!host) return;
    host.replaceChildren();

    var bookings = state.inbox.bookings || [];
    var messages = state.inbox.messages || [];

    var bCard = makeEl('div', 'adm-card');
    var bHead = makeEl('div', 'adm-item-head');
    bHead.append(
      makeEl('h3', 'adm-card-title', 'Appointments (' + bookings.length + ')'),
      makeBtn('Export CSV', 'adm-btn adm-btn-sm', function () {
        exportCsv(bookings, 'satw-bookings', ['customer_name', 'phone', 'package_name', 'preferred_date', 'notes', 'status', 'created_at']);
      })
    );
    bCard.appendChild(bHead);
    if (!bookings.length) {
      bCard.appendChild(makeEl('div', 'adm-empty', 'No local booking entries yet. New website submissions appear here automatically.'));
    } else {
      var w = makeEl('div', 'adm-table-wrap');
      var t = makeEl('table', 'adm-table');
      t.innerHTML = '<thead><tr><th>Customer</th><th>Phone</th><th>Service</th><th>Notes</th><th>Status</th><th></th></tr></thead>';
      var tb = document.createElement('tbody');
      bookings.forEach(function (row, idx) {
        var tr = document.createElement('tr');
        var tdN = makeEl('td'); tdN.append(makeEl('strong', '', row.customer_name || '—'));
        var sel = document.createElement('select');
        sel.className = 'adm-select';
        sel.style.minWidth = '118px';
        ['new', 'confirmed', 'completed', 'cancelled'].forEach(function (st) {
          var o = document.createElement('option');
          o.value = st; o.textContent = st;
          if (row.status === st) o.selected = true;
          sel.appendChild(o);
        });
        sel.addEventListener('change', function () { row.status = sel.value; persist('Status updated'); });
        var tdS = makeEl('td'); tdS.appendChild(sel);
        var tdD = makeEl('td'); tdD.appendChild(makeBtn('Delete', 'adm-btn adm-btn-sm adm-btn-danger', function () {
          state.inbox.bookings.splice(idx, 1); persist('Deleted booking'); renderInbox();
        }));
        tr.append(tdN, makeEl('td', '', row.phone || '—'), makeEl('td', '', row.package_name || '—'), makeEl('td', '', row.notes || '—'), tdS, tdD);
        tb.appendChild(tr);
      });
      t.appendChild(tb); w.appendChild(t); bCard.appendChild(w);
    }
    host.appendChild(bCard);

    var mCard = makeEl('div', 'adm-card');
    var mHead = makeEl('div', 'adm-item-head');
    mHead.append(
      makeEl('h3', 'adm-card-title', 'Contact Messages (' + messages.length + ')'),
      makeBtn('Export CSV', 'adm-btn adm-btn-sm', function () {
        exportCsv(messages, 'satw-messages', ['customer_name', 'phone', 'email', 'message', 'status', 'created_at']);
      })
    );
    mCard.appendChild(mHead);
    if (!messages.length) {
      mCard.appendChild(makeEl('div', 'adm-empty', 'No local messages yet. Enquiries submitted from the Contact page appear here.'));
    } else {
      var mw = makeEl('div', 'adm-table-wrap');
      var mt = makeEl('table', 'adm-table');
      mt.innerHTML = '<thead><tr><th>Name</th><th>Phone</th><th>Message</th><th>Status</th><th></th></tr></thead>';
      var mtb = document.createElement('tbody');
      messages.forEach(function (row, idx) {
        var tr = document.createElement('tr');
        var tdN = makeEl('td'); tdN.append(makeEl('strong', '', row.customer_name || '—'));
        var sel = document.createElement('select');
        sel.className = 'adm-select';
        ['new', 'read', 'replied', 'archived'].forEach(function (st) {
          var o = document.createElement('option');
          o.value = st; o.textContent = st;
          if (row.status === st) o.selected = true;
          sel.appendChild(o);
        });
        sel.addEventListener('change', function () { row.status = sel.value; persist('Status updated'); });
        var tdS = makeEl('td'); tdS.appendChild(sel);
        var tdD = makeEl('td'); tdD.appendChild(makeBtn('Delete', 'adm-btn adm-btn-sm adm-btn-danger', function () {
          state.inbox.messages.splice(idx, 1); persist('Deleted message'); renderInbox();
        }));
        tr.append(tdN, makeEl('td', '', row.phone || '—'), makeEl('td', '', row.message || '—'), tdS, tdD);
        mtb.appendChild(tr);
      });
      mt.appendChild(mtb); mw.appendChild(mt); mCard.appendChild(mw);
    }
    host.appendChild(mCard);
  }

  /* ---------- 12. Backup, Import, Reset & Optional Cloud Sync ---------- */
  function renderBackup() {
    var host = $('backup-content');
    if (!host) return;
    host.replaceChildren();

    var card = makeEl('div', 'adm-card');
    card.append(makeEl('h3', 'adm-card-title', 'Export & Import Website Configuration'));
    card.append(makeEl('p', 'adm-card-sub', 'Download a full backup of your themes, custom palettes, services, pricing, gallery, testimonials, and links.'));

    var fileInp = document.createElement('input');
    fileInp.type = 'file';
    fileInp.accept = 'application/json,.json';
    fileInp.hidden = true;
    fileInp.addEventListener('change', function () {
      var file = fileInp.files && fileInp.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result || '{}'));
          if (!parsed || typeof parsed !== 'object') throw new Error('bad');
          CMS.save(parsed);
          state = CMS.load();
          updateNavCounts();
          toast('Backup imported & applied live!');
          renderBackup();
        } catch (e) {
          toast('Invalid JSON backup file');
        }
      };
      reader.readAsText(file);
    });

    var acts = makeEl('div', 'adm-hero-actions');
    acts.append(
      makeBtn('Download JSON Backup', 'adm-btn adm-btn-primary', function () {
        var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'shehzad-auto-config-' + new Date().toISOString().slice(0, 10) + '.json';
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
        toast('Backup downloaded');
      }),
      makeBtn('Import JSON Backup', 'adm-btn', function () { fileInp.click(); }),
      fileInp
    );
    card.appendChild(acts);
    host.appendChild(card);

    var danger = makeEl('div', 'adm-card');
    danger.style.borderColor = 'rgba(239,68,68,0.34)';
    danger.append(makeEl('h3', 'adm-card-title', 'Reset to Factory Defaults'));
    danger.append(makeEl('p', 'adm-card-sub', 'Restores original Motorsport Concrete palette, default services, pricing, gallery, testimonials, and links.'));
    danger.appendChild(makeBtn('Reset Entire Website Config', 'adm-btn adm-btn-danger', function () {
      if (!confirm('Reset all themes and website edits back to defaults?')) return;
      state = CMS.reset();
      updateNavCounts();
      toast('Website config reset to defaults');
      setTab('dash');
    }));
    host.appendChild(danger);
  }

  function ensureSidebarItems() {
    var scroll = document.querySelector('.adm-nav-scroll');
    if (!scroll || scroll.querySelectorAll('.adm-nav-btn[data-tab]').length >= 12) return;
    scroll.replaceChildren();
    var groups = [
      { label: 'Overview', items: [
        { tab: 'dash', title: 'Dashboard', icon: '/site/icons3d/icon_3d_dashboard.png' },
        { tab: 'themes', title: 'Theme & Palettes', icon: '/site/icons3d/icon_3d_palette.png', countId: 'cnt-palettes' }
      ]},
      { label: 'Website Content', items: [
        { tab: 'brand', title: 'Brand & Contact', svg: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>' },
        { tab: 'socials', title: 'Social Links', svg: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>' },
        { tab: 'services', title: 'Services', icon: '/site/icons3d/icon_3d_wrench.png', countId: 'cnt-services' },
        { tab: 'pricing', title: 'Pricing', icon: '/site/icons3d/icon_3d_pricing.png', countId: 'cnt-pricing' },
        { tab: 'gallery', title: 'Gallery', icon: '/site/icons3d/icon_3d_gallery.png', countId: 'cnt-gallery' },
        { tab: 'testimonials', title: 'Testimonials', svg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>', countId: 'cnt-reviews' },
        { tab: 'team', title: 'Specialists & Hero', svg: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>', countId: 'cnt-team' },
        { tab: 'navfoot', title: 'Navbar & Footer', svg: '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/>' }
      ]},
      { label: 'Inbox & System', items: [
        { tab: 'inbox', title: 'Bookings & Messages', svg: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', countId: 'cnt-inbox' },
        { tab: 'backup', title: 'Backup & Reset', icon: '/site/icons3d/icon_3d_settings.png' }
      ]}
    ];
    groups.forEach(function (g) {
      scroll.appendChild(makeEl('div', 'adm-nav-group', g.label));
      g.items.forEach(function (it) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'adm-nav-btn' + (it.tab === activeTab ? ' is-active' : '');
        btn.setAttribute('data-tab', it.tab);
        if (it.icon) {
          var im = document.createElement('img');
          im.className = 'adm-nav-icon3d';
          im.src = it.icon;
          im.alt = '';
          btn.appendChild(im);
        } else {
          var sp = document.createElement('span');
          sp.className = 'adm-nav-svg';
          sp.style.display = 'inline-flex';
          sp.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + it.svg + '</svg>';
          btn.appendChild(sp);
        }
        btn.appendChild(makeEl('span', '', it.title));
        if (it.countId) {
          var c = makeEl('span', 'adm-nav-count', '0');
          c.id = it.countId;
          btn.appendChild(c);
        }
        scroll.appendChild(btn);
      });
    });
  }

  /* ---------- Init ---------- */
  function init() {
    ensureSidebarItems();
    document.querySelectorAll('.adm-nav-btn[data-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        setTab(b.getAttribute('data-tab'));
      });
    });
    var menuBtn = $('adm-menu-btn');
    var closeBtn = $('adm-side-close');
    var bd = $('adm-drawer-backdrop');
    if (menuBtn) menuBtn.addEventListener('click', function () {
      var side = $('adm-sidebar');
      var open = !(side && side.classList.contains('is-open'));
      setDrawer(open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    if (closeBtn) closeBtn.addEventListener('click', function () {
      setDrawer(false);
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    });
    if (bd) bd.addEventListener('click', function () {
      setDrawer(false);
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        setDrawer(false);
        if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
      }
    });

    document.querySelectorAll('[data-jump-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () { setTab(btn.getAttribute('data-jump-tab')); });
    });

    updateNavCounts();
    init3DTilt();
    setTab('dash');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
