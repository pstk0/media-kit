(function () {
  'use strict';

  var cfg = window.MEDIA_KIT_CONFIG;
  if (!cfg) {
    document.getElementById('main').textContent = 'Missing data/config.js';
    return;
  }

  /* ==========================================================
     1. CONSTANTS AND STATE
     ========================================================== */
  // The theme key must match the inline script in <head> (index.html)
  var STORAGE = { lang: 'media-kit-lang', theme: 'media-kit-theme' };

  var langCfg = cfg.languages || {};
  var LANG_LABELS = langCfg.labels || { 'pt-BR': 'PT-BR', 'en-US': 'EN-US' };
  var LANG_CODES = Object.keys(LANG_LABELS);
  var DEFAULT_LANG = LANG_LABELS[langCfg.default] ? langCfg.default : LANG_CODES[0];
  var currentLang = DEFAULT_LANG;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var instant = reduceMotion || !('IntersectionObserver' in window); // skip animations entirely
  var revealedStats = {};   // stat cards already shown, so a language switch doesn't replay the count-up
  var io = null;

  // localStorage can throw (private mode, blocked storage), so every access is wrapped
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  };

  /* ==========================================================
     2. DOM HELPERS
     ========================================================== */
  function $(sel) { return document.querySelector(sel); }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'class') node.className = attrs[k];
      else if (k === 'text') node.textContent = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) {
      if (c == null) return;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  }

  function clear(node) { if (node) node.textContent = ''; }

  /* ==========================================================
     3. TRANSLATION HELPERS
     ========================================================== */

  // t(key, vars): interface text from cfg.i18n. Falls back to the default language,
  // then to the key itself (with a console warning). {name} placeholders come from vars.
  function t(key, vars) {
    var dict = cfg.i18n || {};
    var text = (dict[currentLang] || {})[key];
    if (text === undefined) text = (dict[DEFAULT_LANG] || {})[key];
    if (text === undefined) {
      console.warn('[Media Kit] Missing translation key:', key);
      return key;
    }
    return text.replace(/\{(\w+)\}/g, function (m, name) {
      return vars && name in vars ? vars[name] : m;
    });
  }

  // loc(value): picks the right language from a content field.
  // A plain string is returned as is; an object like {"pt-BR": "...", "en-US": "..."} is resolved.
  function loc(value) {
    if (value == null) return '';
    if (typeof value !== 'object') return String(value);
    if (value[currentLang] != null) return value[currentLang];
    if (value[DEFAULT_LANG] != null) return value[DEFAULT_LANG];
    var keys = Object.keys(value);
    return keys.length ? value[keys[0]] : '';
  }

  // Updates the static HTML:
  //   data-i18n="key"                               -> sets textContent
  //   data-i18n-attr="aria-label:key;content:key2"  -> sets those attributes
  // textContent (never innerHTML) is used on purpose, so translations can't inject markup.
  function applyTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(function (node) {
      node.textContent = t(node.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-attr]').forEach(function (node) {
      node.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var parts = pair.split(':');
        var attr = (parts[0] || '').trim();
        var key = (parts[1] || '').trim();
        if (attr && key) node.setAttribute(attr, t(key));
      });
    });
  }

  /* ==========================================================
     4. NUMBER FORMATTING (follows the active language)
     ========================================================== */
  function nf(n, minDigits, maxDigits) {
    return new Intl.NumberFormat(currentLang, { minimumFractionDigits: minDigits, maximumFractionDigits: maxDigits }).format(n);
  }

  function compact(n) {
    var a = Math.abs(n);
    if (a >= 1e6) return nf(n / 1e6, 0, 1) + 'M';
    if (a >= 1e3) return nf(n / 1e3, 0, a >= 1e5 ? 0 : 1) + 'K';
    return nf(Math.round(n), 0, 0);
  }

  function formatValue(type, n) {
    return type === 'percent' ? nf(n, 1, 1) + '%' : compact(n);
  }

  /* ==========================================================
     5. BRAND COLOUR (from config; text colour chosen for contrast)
     ========================================================== */
  function hexToRgb(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    var n = parseInt(h, 16);
    if (isNaN(n) || h.length !== 6) return null;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function luminance(rgb) {
    var c = rgb.map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  function applyPrimaryColor() {
    var color = (cfg.theme && cfg.theme.primaryColor) || '#0f766e';
    var rgb = hexToRgb(color);
    if (!rgb) return;
    var root = document.documentElement.style;
    root.setProperty('--primary', color);
    var L = luminance(rgb);
    var contrastWhite = 1.05 / (L + 0.05);
    var contrastDark = (L + 0.05) / (luminance([22, 32, 42]) + 0.05);
    root.setProperty('--on-primary', contrastWhite >= contrastDark ? '#ffffff' : '#16202a');
  }

  /* ==========================================================
     6. ICONS (simple inline SVG; markup comes from this constant, never from config)
     ========================================================== */
  var ICONS = {
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".8" fill="currentColor"/>',
    x: '<path d="M4 4l16 16M20 4L4 20"/>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>',
    tiktok: '<path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 4c.5 2.5 2.2 4 5 4.2"/>',
    pinterest: '<circle cx="12" cy="12" r="9"/><path d="M10.5 20l1.8-7.5"/><path d="M9.5 12.5c-.5-3 1.5-5 3.5-5s3 1.5 3 3.2-1.2 3.8-3 3.8c-.8 0-1.4-.4-1.7-.9"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'
  };

  // Platform names are brand names, so they are not translated
  var PLATFORM_NAMES = { instagram: 'Instagram', x: 'X (Twitter)', youtube: 'YouTube', tiktok: 'TikTok', pinterest: 'Pinterest' };

  function icon(name, cls) {
    var wrap = el('span', { class: cls || 'icon-badge', 'aria-hidden': 'true' });
    wrap.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">' + (ICONS[name] || ICONS.link) + '</svg>';
    return wrap;
  }

  function platformName(p) { return PLATFORM_NAMES[p] || (p ? p.charAt(0).toUpperCase() + p.slice(1) : 'Link'); }

  function initials(name) {
    return (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0].toUpperCase(); }).join('');
  }

  /* ==========================================================
     7. RENDER FUNCTIONS
        Each one rebuilds its own section, so they can all be re-run on a language change.
     ========================================================== */

  /* ----- header ----- */
  function renderHeaderText() {
    var p = cfg.profile || {};
    var m = cfg.meta || {};
    var updated = loc(m.updated);

    document.title = loc(m.pageTitle) || ((p.name || '') + ' | ' + t('hero.eyebrow'));
    var desc = document.querySelector('meta[name="description"]');
    if (desc && m.description) desc.setAttribute('content', loc(m.description));

    $('#name').textContent = p.name || '';
    $('#tagline').textContent = loc(p.tagline);
    $('#eyebrow').textContent = t('hero.eyebrow') + (updated ? ' · ' + t('hero.updated', { date: updated }) : '');  
  }
 function renderFooter() {
    var footer = $('#footer-text');
    var m = cfg.meta || {};
    var credit = m.credit || {};
    var text = loc(m.footer);
    clear(footer);

    // No placeholder or no credit name: show the text as is
    if (!credit.name || text.indexOf('{credit}') === -1) {
      footer.textContent = text.replace('{credit}', credit.name || '');
      return;
    }

    // With a URL the name becomes a link; without one it stays plain text
    var creditNode = credit.url
      ? el('a', {
          href: credit.url, target: '_blank', rel: 'noopener noreferrer',
          'aria-label': credit.name + ' (GitHub) ' + t('social.opensNewTab'),
          text: credit.name
        })
      : document.createTextNode(credit.name);

    var parts = text.split('{credit}');
    footer.appendChild(document.createTextNode(parts[0]));
    footer.appendChild(creditNode);
    footer.appendChild(document.createTextNode(parts.slice(1).join('')));
  }
  function avatarAlt() {
    var p = cfg.profile || {};
    return loc(p.imageAlt) || t('profile.altDefault', { name: p.name || '' });
  }

  // Built once (so the photo doesn't reload on a language change); only its alt text is refreshed
  function initAvatar() {
    var p = cfg.profile || {};
    var avatar = $('#avatar');
    function showFallback() {
      clear(avatar);
      avatar.appendChild(el('div', { class: 'avatar-fallback', role: 'img', 'aria-label': avatarAlt(), text: initials(p.name) }));
    }
    if (p.image) {
      var img = el('img', { src: p.image, alt: avatarAlt(), width: '168', height: '168' });
      img.addEventListener('error', showFallback);
      avatar.appendChild(img);
    } else {
      showFallback();
    }
  }

  function refreshAvatarAlt() {
    var img = $('#avatar img');
    if (img) img.setAttribute('alt', avatarAlt());
    var fb = $('#avatar .avatar-fallback');
    if (fb) fb.setAttribute('aria-label', avatarAlt());
  }

  /* ----- about ----- */
  function renderAbout() {
    var a = cfg.about || {};
    var bio = loc(a.bio);
    var max = a.maxChars || 400;
    if (bio.length > max) {
      console.warn('[Media Kit] Bio is ' + bio.length + ' characters; the limit is ' + max + '. It has been shortened. Edit data/config.js to fix.');
      bio = bio.slice(0, max - 1).trimEnd() + '…';
    }
    $('#bio').textContent = bio;
  }

  /* ----- social links ----- */
  function renderSocials() {
    var list = $('#social-list');
    clear(list);
    (cfg.socials || []).forEach(function (s) {
      var a = el('a', {
        class: 'social-link', href: s.url, target: '_blank', rel: 'noopener noreferrer',
        'aria-label': platformName(s.platform) + ' ' + s.handle + ' ' + t('social.opensNewTab')
      }, [
        icon(s.platform),
        el('span', {}, [
          el('span', { class: 'social-name', text: platformName(s.platform) }),
          el('span', { class: 'social-handle', text: s.handle })
        ])
      ]);
      list.appendChild(el('li', {}, [a]));
    });
  }

  /* ----- stats ----- */
  var METRICS = [
    { key: 'followers', type: 'compact', labelKey: function (p) { return p === 'youtube' ? 'stats.subscribers' : 'stats.followers'; } },
    { key: 'avgViews', type: 'compact', labelKey: function () { return 'stats.avgViews'; } },
    { key: 'engagementRate', type: 'percent', labelKey: function () { return 'stats.engagement'; } },
    { key: 'avgLikes', type: 'compact', labelKey: function () { return 'stats.avgLikes'; } },
    { key: 'avgComments', type: 'compact', labelKey: function () { return 'stats.avgComments'; } }
  ];

  function renderStats() {
    var root = $('#stats-groups');
    clear(root);
    (cfg.stats || []).forEach(function (s) {
      var grid = el('div', { class: 'stat-grid' });
      METRICS.forEach(function (m) {
        var v = s[m.key];
        if (typeof v !== 'number') return;

        var id = s.platform + ':' + m.key;
        var shown = instant || revealedStats[id];   // already counted up (or no animation): show the final value
        var finalText = formatValue(m.type, v);

        // Visible number animates (hidden from screen readers); the final value is read instead
        var num = el('span', { 'aria-hidden': 'true', 'data-count': String(v), 'data-type': m.type, text: shown ? finalText : formatValue(m.type, 0) });
        var sr = el('span', { class: 'visually-hidden', text: finalText });
        grid.appendChild(el('div', { class: 'stat-card reveal' + (shown ? ' in-view' : ''), 'data-stat-id': id }, [
          el('p', { class: 'stat-value' }, [num, sr]),
          el('p', { class: 'stat-label', text: t(m.labelKey(s.platform)) })
        ]));
      });
      root.appendChild(el('div', { class: 'stat-group' }, [
        el('h3', {}, [icon(s.platform), platformName(s.platform)]),
        grid
      ]));
    });
  }

  /* ----- audience ----- */
  function barCard(title, rows) {
    var card = el('div', { class: 'card audience-card' }, [el('h3', { text: title })]);
    (rows || []).forEach(function (r) {
      var fill = el('div', { class: 'bar-fill' });
      fill.style.setProperty('--w', Math.max(0, Math.min(100, r.value)) + '%');
      card.appendChild(el('div', { class: 'bar-row' }, [
        el('div', { class: 'bar-head' }, [el('span', { text: loc(r.label) }), el('span', { text: r.value + '%' })]),
        el('div', { class: 'bar-track', 'aria-hidden': 'true' }, [fill])
      ]));
    });
    return card;
  }

  function renderAudience() {
    var grid = $('#audience-grid');
    if (!grid) return;                       // section disabled in config
    var a = cfg.audience || {};
    clear(grid);
    grid.appendChild(barCard(t('audience.age'), a.ageRanges));
    grid.appendChild(barCard(t('audience.gender'), a.gender));
    grid.appendChild(barCard(t('audience.locations'), a.locations));
  }

  /* ----- collaborations ----- */
  function renderCollabs() {
    var grid = $('#collabs-grid');
    if (!grid) return;
    clear(grid);
    ((cfg.collaborations && cfg.collaborations.items) || []).forEach(function (c) {
      var title = loc(c.title);
      var media = el('div', { class: 'collab-media' });
      function fallback() {
        clear(media);
        media.appendChild(el('div', { class: 'collab-fallback', 'aria-hidden': 'true', text: (c.brand || '?').charAt(0).toUpperCase() }));
      }
      if (c.image) {
        var img = el('img', { src: c.image, alt: c.brand + (title ? ': ' + title : ''), loading: 'lazy' });
        img.addEventListener('error', fallback);
        media.appendChild(img);
      } else {
        fallback();
      }
      var body = el('div', { class: 'collab-body' }, [
        el('p', { class: 'collab-brand', text: c.brand }),
        el('p', { class: 'collab-title', text: title })
      ]);
      var node;
      if (c.link) node = el('a', { class: 'card collab', href: c.link, target: '_blank', rel: 'noopener noreferrer' }, [media, body]);
      else node = el('article', { class: 'card collab' }, [media, body]);
      grid.appendChild(node);
    });
  }

  /* ----- rates ----- */
  function renderRates() {
    var grid = $('#rates-grid');
    if (!grid) return;
    var r = cfg.rates || {};
    clear(grid);
    (r.items || []).forEach(function (it) {
      grid.appendChild(el('article', { class: 'card rate' + (it.featured ? ' featured' : '') }, [
        it.featured ? el('span', { class: 'badge', text: t('rates.popular') }) : null,
        el('h3', { class: 'rate-name', text: loc(it.name) }),
        el('p', { class: 'rate-from', text: t('rates.from') }),
        el('p', { class: 'rate-price', text: (r.currency || '') + Number(it.price).toLocaleString(currentLang) }),
        el('p', { class: 'rate-desc', text: loc(it.description) })
      ]));
    });
    $('#rates-note').textContent = loc(r.note);
  }

  /* ----- contact ----- */
  function renderContact() {
    var c = cfg.contact || {};
    var list = $('#contact-list');
    clear(list);

    function item(ic, label, content) {
      list.appendChild(el('li', {}, [icon(ic), el('span', {}, [el('span', { class: 'contact-label', text: label }), content])]));
    }

    if (c.email) item('mail', t('contact.email'), el('a', { href: 'mailto:' + c.email, text: c.email }));
    if (c.phone) item('phone', t('contact.phone'), el('a', { href: 'tel:' + c.phone.replace(/[^\d+]/g, ''), text: c.phone }));
    if (c.location) item('pin', t('contact.location'), el('span', { text: loc(c.location) }));
    if (c.availability) item('clock', t('contact.availability'), el('span', { text: loc(c.availability) }));

    if (c.email) $('#cta').setAttribute('href', 'mailto:' + c.email);
  }

  /* ----- navigation (built once; its labels use data-i18n so applyTranslations handles them) ----- */
  function buildNav() {
    var ids = ['about', 'social', 'stats', 'audience', 'collabs', 'rates', 'contact'];
    var list = $('#nav-list');
    ids.forEach(function (id) {
      if (!document.getElementById(id)) return;      // skips sections disabled in config
      list.appendChild(el('li', {}, [el('a', { href: '#' + id, 'data-i18n': 'nav.' + id })]));
    });
  }

  function pruneSections() {
    function remove(id) { var s = document.getElementById(id); if (s) s.remove(); }
    if (!(cfg.audience && cfg.audience.enabled)) remove('audience');
    if (!(cfg.collaborations && cfg.collaborations.enabled)) remove('collabs');
    if (!(cfg.rates && cfg.rates.enabled)) remove('rates');
  }

  /* Re-renders everything that depends on the language */
  function renderAll() {
    renderHeaderText();
    renderFooter();
    refreshAvatarAlt();
    renderAbout();
    renderSocials();
    renderStats();
    renderAudience();
    renderCollabs();
    renderRates();
    renderContact();
    observeReveals(document);    // picks up newly created elements; already observed ones are ignored
  }

  /* ==========================================================
     8. SCROLL ANIMATIONS (fade-in + count-up)
     ========================================================== */
  function animateCount(node) {
    var target = parseFloat(node.getAttribute('data-count'));
    var type = node.getAttribute('data-type');
    var duration = 1300;
    var start = null;
    function tick(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      node.textContent = formatValue(type, target * eased);   // uses the CURRENT language every frame
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function onReveal(entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var node = e.target;
      node.classList.add('in-view');
      if (node.getAttribute('data-stat-id')) revealedStats[node.getAttribute('data-stat-id')] = true;
      node.querySelectorAll('[data-count]').forEach(animateCount);
      io.unobserve(node);
    });
  }

  function observeReveals(root) {
    var pending = root.querySelectorAll('.reveal:not(.in-view)');
    if (instant) {
      pending.forEach(function (n) { n.classList.add('in-view'); });
      return;
    }
    pending.forEach(function (n) { io.observe(n); });
  }

  /* ==========================================================
     9. LANGUAGE SWITCHER
     ========================================================== */

  // The language the next button press switches to (cycles, so a third language also works)
  function nextLang() {
    return LANG_CODES[(LANG_CODES.indexOf(currentLang) + 1) % LANG_CODES.length];
  }

  // Shows the current language on the button, with a descriptive accessible name
  function updateLangButton() {
    $('#lang-current').textContent = LANG_LABELS[currentLang];
    $('#lang-toggle').setAttribute('aria-label', t('lang.switchLabel', {
      current: LANG_LABELS[currentLang],
      target: LANG_LABELS[nextLang()]
    }));
  }

  // Switches language: <html lang>, static text, dynamic sections, button, and (optionally) storage
  function setLanguage(lang, opts) {
    var persist = !opts || opts.persist !== false;
    if (!LANG_LABELS[lang]) lang = DEFAULT_LANG;
    currentLang = lang;
    document.documentElement.lang = lang;
    applyTranslations();
    renderAll();
    updateLangButton();
    if (persist) store.set(STORAGE.lang, lang);
  }

  function toggleLanguage() { setLanguage(nextLang()); }

  // Saved choice -> browser language (if offered) -> default
  function getInitialLanguage() {
    var saved = store.get(STORAGE.lang);
    if (LANG_LABELS[saved]) return saved;
    var browser = ((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase();
    var match = LANG_CODES.filter(function (code) { return code.toLowerCase() === browser; })[0] ||
                LANG_CODES.filter(function (code) { return code.toLowerCase().split('-')[0] === browser.split('-')[0]; })[0];
    return match || DEFAULT_LANG;
  }

  /* ==========================================================
     10. DARK MODE
     ========================================================== */
  var osDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function getSavedTheme() {
    var saved = store.get(STORAGE.theme);
    return saved === 'light' || saved === 'dark' ? saved : null;
  }

  function getCurrentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  // Applies the theme through data-theme (the CSS variables do the rest) and syncs the button
  function setTheme(theme, opts) {
    var persist = !opts || opts.persist !== false;
    document.documentElement.setAttribute('data-theme', theme);
    $('#theme-toggle').setAttribute('aria-pressed', String(theme === 'dark'));
    if (persist) store.set(STORAGE.theme, theme);
  }

  function toggleTheme() { setTheme(getCurrentTheme() === 'dark' ? 'light' : 'dark'); }

  function initTheme() {
    // The <head> script already set data-theme; this syncs the button state
    setTheme(getSavedTheme() || (osDarkQuery.matches ? 'dark' : 'light'), { persist: false });
    // Until the visitor makes a choice, follow live OS changes
    osDarkQuery.addEventListener('change', function (e) {
      if (!getSavedTheme()) setTheme(e.matches ? 'dark' : 'light', { persist: false });
    });
  }

  /* ==========================================================
     11. INIT
     ========================================================== */
  if (!instant) io = new IntersectionObserver(onReveal, { threshold: 0.15 });

  applyPrimaryColor();
  pruneSections();
  buildNav();
  initTheme();

  currentLang = getInitialLanguage();
  initAvatar();
  setLanguage(currentLang, { persist: false });   // don't save a guessed language

  $('#lang-toggle').addEventListener('click', toggleLanguage);
  $('#theme-toggle').addEventListener('click', toggleTheme);
  $('#print-btn').addEventListener('click', function () { window.print(); });
})();