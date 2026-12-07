(function () {
  'use strict';

  /* ==========================================================
     1. TRANSLATIONS: all visible text, keyed by ID, per language
     ========================================================== */
  const TRANSLATIONS = {
    'pt-BR': {
      'meta.title': 'Meu Site',
      'meta.description': 'Um site de exemplo com troca de idioma e modo escuro.',
      'controls.group': 'Preferências',
      'theme.toggle': 'Modo escuro',
      'lang.switchLabel': 'Idioma atual: {current}. Mudar para {target}.',
      'hero.title': 'Bem-vinda ao meu site',
      'hero.subtitle': 'Troque o idioma e o tema com os botões no topo da página.',
      'hero.cta': 'Ver recursos',
      'features.title': 'Recursos',
      'features.one.title': 'Dois idiomas',
      'features.one.text': 'Alterne entre português e inglês sem recarregar a página.',
      'features.two.title': 'Modo escuro',
      'features.two.text': 'Segue a preferência do sistema até você escolher o seu tema.',
      'features.three.title': 'Memória',
      'features.three.text': 'Suas escolhas ficam salvas neste navegador.',
      'footer.text': 'Todos os direitos reservados.'
    },
    'en-US': {
      'meta.title': 'My Site',
      'meta.description': 'A sample site with a language switcher and dark mode.',
      'controls.group': 'Preferences',
      'theme.toggle': 'Dark mode',
      'lang.switchLabel': 'Current language: {current}. Switch to {target}.',
      'hero.title': 'Welcome to my site',
      'hero.subtitle': 'Change the language and theme with the buttons at the top of the page.',
      'hero.cta': 'See features',
      'features.title': 'Features',
      'features.one.title': 'Two languages',
      'features.one.text': 'Switch between Portuguese and English without reloading the page.',
      'features.two.title': 'Dark mode',
      'features.two.text': 'Follows your system preference until you pick a theme.',
      'features.three.title': 'Memory',
      'features.three.text': 'Your choices are saved in this browser.',
      'footer.text': 'All rights reserved.'
    }
  };

  // Display info per language. The key order is the order used when toggling.
  const LANGS = {
    'pt-BR': { short: 'PT-BR' },
    'en-US': { short: 'EN-US' }
  };

  const DEFAULT_LANG = 'pt-BR';
  const STORAGE = { lang: 'site-lang', theme: 'site-theme' }; // theme key must match the <head> script

  let currentLang = DEFAULT_LANG;

  /* ==========================================================
     2. STORAGE: localStorage can throw (private mode, blocked cookies)
     ========================================================== */
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* ignore */ } }
  };

  /* ==========================================================
     3. LANGUAGE
     ========================================================== */

  // Returns the translated string for a key, with {placeholder} replacement.
  // Falls back to the default language, then to the key itself (and warns).
  function t(key, vars = {}) {
    const text = TRANSLATIONS[currentLang][key] ?? TRANSLATIONS[DEFAULT_LANG][key];
    if (text === undefined) {
      console.warn('[i18n] Missing translation key:', key);
      return key;
    }
    return text.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? vars[name] : match));
  }

  // Updates every translatable element in the DOM:
  //   data-i18n="key"                              -> sets textContent
  //   data-i18n-attr="aria-label:key;content:key2" -> sets those attributes
  // textContent (not innerHTML) is used on purpose, so translations can never inject markup.
  function applyTranslations(root = document) {
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      el.dataset.i18nAttr.split(';').forEach((pair) => {
        const [attr, key] = pair.split(':').map((s) => s.trim());
        if (attr && key) el.setAttribute(attr, t(key));
      });
    });
  }

  // The language of the next toggle press (cycles, so a third language also works)
  function nextLang() {
    const codes = Object.keys(LANGS);
    return codes[(codes.indexOf(currentLang) + 1) % codes.length];
  }

  // Shows the current language on the button and gives it a descriptive accessible name
  function updateLangButton() {
    const button = document.getElementById('lang-toggle');
    document.getElementById('lang-current').textContent = LANGS[currentLang].short;
    button.setAttribute('aria-label', t('lang.switchLabel', {
      current: LANGS[currentLang].short,
      target: LANGS[nextLang()].short
    }));
  }

  // Switches language: updates <html lang>, the DOM text and the button, and optionally saves it
  function setLanguage(lang, { persist = true } = {}) {
    if (!LANGS[lang]) lang = DEFAULT_LANG;
    currentLang = lang;
    document.documentElement.lang = lang;
    applyTranslations();
    updateLangButton();
    if (persist) store.set(STORAGE.lang, lang);
  }

  function toggleLanguage() { setLanguage(nextLang()); }

  // Saved choice -> browser language (Portuguese or English) -> default
  function getInitialLanguage() {
    const saved = store.get(STORAGE.lang);
    if (LANGS[saved]) return saved;
    const browser = (navigator.languages && navigator.languages[0]) || navigator.language || '';
    return browser.toLowerCase().startsWith('en') ? 'en-US' : DEFAULT_LANG;
  }

  /* ==========================================================
     4. THEME
     ========================================================== */
  const osDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function getSavedTheme() {
    const saved = store.get(STORAGE.theme);
    return saved === 'light' || saved === 'dark' ? saved : null;
  }

  function getCurrentTheme() {
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  }

  // Applies the theme via data-theme (CSS variables do the rest) and syncs the button state
  function setTheme(theme, { persist = true } = {}) {
    document.documentElement.setAttribute('data-theme', theme);
    document.getElementById('theme-toggle').setAttribute('aria-pressed', String(theme === 'dark'));
    if (persist) store.set(STORAGE.theme, theme);
  }

  function toggleTheme() { setTheme(getCurrentTheme() === 'dark' ? 'light' : 'dark'); }

  function initTheme() {
    // The <head> script already set data-theme; here we only sync the button
    // (and set the theme if that script was somehow missing).
    setTheme(getSavedTheme() || (osDarkQuery.matches ? 'dark' : 'light'), { persist: false });

    // While the user hasn't chosen a theme, follow live OS changes
    osDarkQuery.addEventListener('change', (e) => {
      if (!getSavedTheme()) setTheme(e.matches ? 'dark' : 'light', { persist: false });
    });
  }

  /* ==========================================================
     5. INIT
     ========================================================== */
  initTheme();
  setLanguage(getInitialLanguage(), { persist: false }); // don't save a guessed language
  document.getElementById('lang-toggle').addEventListener('click', toggleLanguage);
  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
})();