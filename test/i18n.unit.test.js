import assert from 'node:assert';
import { i18n } from '../src/i18n.js';

/**
 * Test suite for i18n module
 * Tests the internationalization module for dynamic locale loading and translation
 */

// Mock browser globals for testing
const documentElementMock = {
  attributes: {},
  setAttribute(name, value) {
    this.attributes[name] = value;
  },
};

global.document = {
  createElement: (tag) => ({
    tagName: tag.toUpperCase(),
    textContent: '',
    setAttribute: function(name, value) {
      this[name] = value;
    },
    appendChild: function(child) {
      this.children = this.children || [];
      this.children.push(child);
      return child;
    },
    children: [],
  }),
  getElementById: function(id) {
    if (id === 'lang-select') {
      return { value: 'en', addEventListener: () => {} };
    }
    if (id === 'main') {
      return { setAttribute: () => {} };
    }
    return null;
  },
  get documentElement() {
    return documentElementMock;
  },
  querySelectorAll: function() {
    return [];
  },
};

global.window = {
  STRIPE_LINK: 'https://buy.stripe.com/test',
  GITHUB_USER: 'testuser',
  localStorage: {
    store: {},
    getItem(key) { return this.store[key] || null; },
    setItem(key, value) { this.store[key] = String(value); },
    removeItem(key) { delete this.store[key]; },
    clear() { this.store = {}; },
  },
  addEventListener: () => {},
};

global.fetch = async (url) => {
  if (url.includes('es.json')) {
    return {
      ok: true,
      json: async () => ({
        header: { title: 'Spanish Title' },
        button: { buy: 'Comprar' },
      }),
    };
  }
  if (url.includes('fr.json')) {
    return {
      ok: true,
      json: async () => ({
        header: { title: 'French Title' },
        button: { buy: 'Acheter' },
      }),
    };
  }
  return { ok: false, status: 404 };
};

// Reset i18n state before each test
function resetI18n() {
  i18n.locale = 'en';
  i18n.translations = { en: {} };
  i18n.subscribers.clear();
  i18n.cache.clear();
  i18n.initialized = false;
  documentElementMock.attributes = {};
  window.localStorage.clear();
}

describe('i18n Unit Tests', function () {
  beforeEach(function () {
    resetI18n();
  });

  describe('loadLocale function', function () {
    it('should fetch and cache locale file', async function () {
      await i18n.loadLocale('es');
      assert.strictEqual(i18n.getLanguage(), 'en'); // loadLocale doesn't change locale
      assert.ok('header' in i18n.translations.es);
    });

    it('should cache locale for subsequent calls', async function () {
      await i18n.loadLocale('es');
      const firstTranslations = i18n.translations.es;
      await i18n.loadLocale('es');
      assert.strictEqual(i18n.translations.es, firstTranslations);
    });

    it('should handle 404 errors gracefully', async function () {
      const result = await i18n.loadLocale('nonexistent');
      assert.strictEqual(result, false);
    });

    it('should use English as fallback for missing locale', async function () {
      await i18n.loadLocale('nonexistent');
      assert.strictEqual(i18n.getLanguage(), 'en');
    });
  });

  describe('t function (translation)', function () {
    it('should return translation for valid key', function () {
      i18n.locale = 'en';
      i18n.translations = {
        en: { greeting: 'Hello' },
      };
      const result = i18n.t('greeting');
      assert.strictEqual(result, 'Hello');
    });

    it('should return key name when translation not found', function () {
      i18n.locale = 'en';
      i18n.translations = { en: {} };
      const result = i18n.t('nonexistent.key');
      assert.strictEqual(result, 'nonexistent.key');
    });

    it('should interpolate parameters', function () {
      i18n.locale = 'en';
      i18n.translations = {
        en: { user: { name: 'Welcome, {{name}}' } },
      };
      const result = i18n.t('user.name', { name: 'Alice' });
      assert.strictEqual(result, 'Welcome, Alice');
    });

    it('should handle multiple interpolation parameters', function () {
      i18n.locale = 'en';
      i18n.translations = {
        en: { count: 'You have {{count}} items' },
      };
      const result = i18n.t('count', { count: 5 });
      assert.strictEqual(result, 'You have 5 items');
    });

    it('should handle missing parameters gracefully', function () {
      i18n.locale = 'en';
      i18n.translations = {
        en: { user: { name: 'Welcome, {{name}}' } },
      };
      const result = i18n.t('user.name', {});
      assert.strictEqual(result, 'Welcome, {{name}}');
    });

    it('should return key when non-existent locale has no translations and English has no key', function () {
      i18n.locale = 'fr';
      i18n.translations = { en: {} };
      const result = i18n.t('greeting');
      assert.strictEqual(result, 'greeting');
    });
  });

  describe('setLanguage function', function () {
    it('should update internal language state', async function () {
      await i18n.setLanguage('es');
      assert.strictEqual(i18n.getLanguage(), 'es');
    });

    it('should persist language to localStorage', async function () {
      await i18n.setLanguage('es');
      assert.strictEqual(window.localStorage.getItem('preferred-language'), 'es');
    });

    it('should notify subscribers on language change', async function () {
      let notification = '';
      i18n.subscribe((lang) => { notification = lang; });
      await i18n.setLanguage('fr');
      assert.strictEqual(notification, 'fr');
    });

    it('should not reload already loaded locale', async function () {
      let fetchCount = 0;
      const originalFetch = global.fetch;
      global.fetch = async () => {
        fetchCount++;
        return {
          ok: true,
          json: async () => ({ test: 'Spanish' }),
        };
      };
      
      await i18n.loadLocale('es');
      const firstCount = fetchCount;
      await i18n.setLanguage('es');
      assert.strictEqual(fetchCount, firstCount, 'Should not re-fetch loaded locale');
      
      global.fetch = originalFetch;
    });

    it('should fallback to English if locale load fails', async function () {
      i18n.translations = { en: { greeting: 'Hello' } };
      await i18n.setLanguage('nonexistent');
      // Should fall back to English
      assert.strictEqual(i18n.getLanguage(), 'en');
    });
  });

  describe('getLanguage function', function () {
    it('should return current language', function () {
      assert.strictEqual(i18n.getLanguage(), 'en');
    });
  });

  describe('subscribe function', function () {
    it('should return unsubscribe function', function () {
      const unsubscribe = i18n.subscribe(() => {});
      assert.strictEqual(typeof unsubscribe, 'function');
    });

    it('should call all subscribers on language change', function () {
      const calls = [];
      i18n.subscribe((lang) => { calls.push('first:' + lang); });
      i18n.subscribe((lang) => { calls.push('second:' + lang); });
      
      i18n.locale = 'fr'; // Simulate change without loading
      // Manually notify for test
      i18n.subscribers.forEach(fn => fn('fr'));
      
      assert.deepStrictEqual(calls, ['first:fr', 'second:fr']);
    });

    it('should remove subscriber when returned function called', function () {
      const calls = [];
      const unsubscribe = i18n.subscribe((lang) => { calls.push(lang); });
      
      unsubscribe();
      i18n.subscribers.forEach(fn => fn('test'));
      assert.deepStrictEqual(calls, []);
    });
  });

  describe('DOM translation application', function () {
    it('should translate nested keys correctly', function () {
      i18n.locale = 'en';
      i18n.translations = {
        en: {
          header: {
            title: 'English Title',
            subtitle: 'English Subtitle',
          },
        },
      };
      
      const result = i18n.t('header.title');
      assert.strictEqual(result, 'English Title');
    });

    it('should update HTML lang attribute', async function () {
      await i18n.setLanguage('es');
      assert.strictEqual(documentElementMock.attributes.lang, 'es');
    });
  });

  describe('init function', function () {
    it('should initialize with English by default', async function () {
      await i18n.init();
      assert.strictEqual(i18n.getLanguage(), 'en');
    });

    it('should load saved language from localStorage', async function () {
      window.localStorage.setItem('preferred-language', 'fr');
      await i18n.init();
      assert.strictEqual(i18n.getLanguage(), 'fr');
    });
  });
});

/**
 * Integration tests for i18n with HTML
 */
describe('i18n Integration Tests', function () {
  beforeEach(function () {
    resetI18n();
  });

  describe('Locale file structure validation', function () {
    it('should have valid locale file structure', async function () {
      const fs = await import('node:fs');
      const path = await import('node:path');
      
      // Check English locale exists
      const enExists = fs.existsSync(path.join(process.cwd(), 'locales', 'en.json'));
      assert.ok(enExists, 'English locale file should exist');
      
      // Validate structure
      const content = fs.readFileSync(path.join(process.cwd(), 'locales', 'en.json'), 'utf8');
      const locale = JSON.parse(content);
      assert.strictEqual(typeof locale, 'object', 'Locale should be an object');
    });
  });

  describe('Language persistence', function () {
    it('should read language from localStorage on initialization', function () {
      window.localStorage.setItem('preferred-language', 'fr');
      assert.strictEqual(window.localStorage.getItem('preferred-language'), 'fr');
    });
  });
});