/**
 * Internationalization (i18n) module for ZeroDev LLC Software Store
 * Provides lightweight client-side translation with dynamic locale loading
 */

class I18n {
  constructor() {
    this.locale = "en";
    this.translations = { en: {} };
    this.subscribers = new Set();
    this.cache = new Map();
    this.initialized = false;
  }

  /**
   * Load a locale file from the server
   * @param {string} lang - Language code (e.g., 'es', 'fr')
   * @returns {Promise<boolean>} - Success status
   */
  async loadLocale(lang) {
    if (this.cache.has(lang)) {
      this.translations[lang] = this.cache.get(lang);
      return true;
    }

    try {
      const response = await fetch(`/locales/${lang}.json`, {
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Failed to load locale: ${response.status}`);
      }

      const translations = await response.json();
      this.translations[lang] = translations;
      this.cache.set(lang, translations);
      return true;
    } catch (error) {
      console.error(`Failed to load locale ${lang}:`, error);
      return false;
    }
  }

  /**
   * Resolve a translation value from locale data using dot-notation keys.
   * @param {Object} localeData - Translation locale data object
   * @param {string} key - Translation key (dot notation)
   * @returns {any} - Resolved value (or key as fallback)
   */
  _resolveTranslation(localeData, key) {
    const keys = key.split(".");
    let value = localeData;

    for (const k of keys) {
      if (value && typeof value === "object" && k in value) {
        value = value[k];
      } else {
        return key; // Key not found, return as fallback
      }
    }

    return value;
  }

  /**
   * Translate a key with optional interpolation
   * @param {string} key - Translation key (dot notation)
   * @param {Object} params - Interpolation parameters
   * @returns {string} - Translated string
   */
  t(key, params = {}) {
    const localeData = this.translations[this.locale] || this.translations.en;
    const value = this._resolveTranslation(localeData, key);

    if (typeof value !== "string") {
      // Fallback to English if current locale doesn't have the key
      if (this.locale !== "en") {
        const enValue = this._resolveTranslation(this.translations.en, key);
        if (typeof enValue === "string") {
          return enValue.replace(/\{\{(\w+)\}\}/g, (match, param) => {
            return params[param] !== undefined ? String(params[param]) : match;
          });
        }
        return key;
      }
      return key; // Return key as fallback
    }

    // Interpolate parameters
    return value.replace(/\{\{(\w+)\}\}/g, (match, param) => {
      return params[param] !== undefined ? String(params[param]) : match;
    });
  }

  /**
   * Translate from English fallback
   * @param {string} key - Translation key
   * @param {Object} params - Interpolation parameters
   * @returns {string} - Translated string or key
   */
  _translateFromFallback(key, params = {}) {
    const value = this._resolveTranslation(this.translations.en, key);

    if (typeof value !== "string") {
      return key;
    }

    return value.replace(/\{\{(\w+)\}\}/g, (match, param) => {
      return params[param] !== undefined ? String(params[param]) : match;
    });
  }

  /**
   * Set the current language
   * @param {string} lang - Language code
   * @returns {Promise<boolean>} - Success status
   */
  async setLanguage(lang) {
    if (lang === this.locale && this.translations[lang]) {
      return true;
    }

    const success = await this.loadLocale(lang);
    if (!success) {
      // Fallback to English
      if (lang !== "en") {
        return this.setLanguage("en");
      }
      return false;
    }

    this.locale = lang;

    // Persist to localStorage
    try {
      window.localStorage.setItem("preferred-language", lang);
    } catch {
      // localStorage might not be available (private browsing, etc.)
    }

    // Update HTML lang attribute
    document.documentElement.setAttribute("lang", lang);

    // Notify subscribers
    this._notifySubscribers(lang);

    return true;
  }

  /**
   * Get current language
   * @returns {string} - Current language code
   */
  getLanguage() {
    return this.locale;
  }

  /**
   * Subscribe to language changes
   * @param {Function} callback - Function to call on language change
   * @returns {Function} - Unsubscribe function
   */
  subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  /**
   * Notify all subscribers of language change
   * @param {string} lang - New language code
   */
  _notifySubscribers(lang) {
    this.subscribers.forEach((callback) => {
      try {
        callback(lang);
      } catch (error) {
        console.error("i18n subscriber error:", error);
      }
    });
  }

  /**
   * Initialize i18n from localStorage or default to English
   * @returns {Promise<void>}
   */
  async init() {
    // Try to load preferred language from localStorage
    let savedLang = "en";
    try {
      const stored = window.localStorage.getItem("preferred-language");
      savedLang = stored || "en";
    } catch {
      // localStorage not available
    }

    // Load the locale if not already loaded
    if (!this.translations[savedLang] && savedLang !== "en") {
      await this.loadLocale(savedLang);
    }

    this.locale = savedLang;
    document.documentElement.setAttribute("lang", savedLang);
  }

  /**
   * Apply translations to all elements with data-i18n attribute
   * @param {Element} root - Root element to search (default: document)
   */
  applyTranslations(root = document) {
    const elements = root.querySelectorAll("[data-i18n]");
    elements.forEach((element) => {
      const key = element.getAttribute("data-i18n");
      if (key) {
        const translation = this.t(key);
        // Only set textContent if different to avoid unnecessary DOM updates
        if (element.textContent !== translation) {
          element.textContent = translation;
        }
      }
    });
  }
}

// Export singleton instance
export const i18n = new I18n();
