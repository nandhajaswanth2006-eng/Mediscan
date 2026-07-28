// ===== i18n Language Engine =====
// Lightweight localization engine without external dependencies

class I18n {
  constructor() {
    this.currentLang = localStorage.getItem('mediscan_lang') || 'en';
    this.translations = {};
    this.loaded = {};
  }

  async load(lang) {
    if (this.loaded[lang]) return this.translations[lang];
    try {
      if (window.localesData && window.localesData[lang]) {
        this.translations[lang] = window.localesData[lang];
      } else {
        const response = await fetch(`locales/${lang}.json`);
        this.translations[lang] = await response.json();
      }
      this.loaded[lang] = true;
      return this.translations[lang];
    } catch (e) {
      console.error(`Failed to load locale: ${lang}`, e);
      return {};
    }
  }

  async setLanguage(lang) {
    await this.load(lang);
    this.currentLang = lang;
    localStorage.setItem('mediscan_lang', lang);
    this.applyTranslations();
    this.updateHtmlLang(lang);
  }

  t(key) {
    const dict = this.translations[this.currentLang] || {};
    return dict[key] || key;
  }

  applyTranslations() {
    const dict = this.translations[this.currentLang] || {};

    // Animate the language switch
    document.body.classList.add('lang-transition');
    setTimeout(() => document.body.classList.remove('lang-transition'), 400);

    // Apply to all elements with data-i18n
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
          el.placeholder = dict[key];
        } else {
          el.innerHTML = dict[key];
        }
      }
    });

    // Apply to placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key]) el.placeholder = dict[key];
    });

    // Update document title
    if (dict['title']) document.title = dict['title'] + ' — AI Health Assistant';
  }

  updateHtmlLang(lang) {
    const langMap = { en: 'en', ta: 'ta', hi: 'hi', ml: 'ml', kn: 'kn', te: 'te' };
    document.documentElement.lang = langMap[lang] || 'en';
  }
}

window.i18n = new I18n();
