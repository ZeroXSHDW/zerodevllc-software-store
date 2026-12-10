---
type: plan
scope: features
description: Add multi-language/i18n support to ZeroDev LLC software store
estimated_effort: medium
---

# Implementation Plan: Multi-language/i18n Support

## Summary

Add internationalization (i18n) support to the ZeroDev LLC software store frontend. The project already has a `locales/en.json` file with basic strings, but no i18n runtime. This plan implements a lightweight, client-side i18n system that:

- Loads locale files dynamically based on user preference
- Supports language switching without page reload
- Maintains 80%+ test coverage
- Follows security-first and TDD principles

## Affected Components

- **Source Files**: `src/i18n.js` (new i18n module), `src/app.js` (wire i18n), `index.html` (add language selector, update text nodes)
- **Configuration**: `config.json` (add default language), `locales/en.json` (expand), new locale files
- **Tests**: `test/i18n.unit.test.js` (add i18n unit tests), `test/index.test.js` (add integration tests)
- **Skills**: `skills/tdd-workflow` (follow TDD), `skills/refactor-cleaner` (clean up hardcoded strings)

## Phases

### Phase 1: Foundation (Core i18n Implementation)

#### 1.1 Create i18n Module (`src/i18n.js`)

- [ ] Write failing tests first (TDD)
- [ ] Implement `I18n` class with:
  - `loadLocale(lang)` - fetch and cache locale JSON
  - `t(key, params?)` - translate with interpolation
  - `setLanguage(lang)` - switch language, update DOM
  - `getLanguage()` - get current language
  - `subscribe(callback)` - notify subscribers of language changes
- [ ] Support fallback to English for missing keys
- [ ] Export singleton instance

#### 1.2 Expand English Locale (`locales/en.json`)

- [ ] Extract all hardcoded strings from `index.html` and `src/app.js`
- [ ] Add keys for: header, hero, featured product, repo cards, footer, error messages, loading states
- [ ] Use nested structure for organization (e.g., `header.title`, `footer.copyright`)

#### 1.3 Add Language Selector to HTML

- [ ] Add `<select id="lang-select">` in header with flag icons
- [ ] Style with existing CSS variables
- [ ] Ensure accessibility (aria-label, keyboard navigation)

#### 1.4 Wire i18n into App Initialization

- [ ] Import i18n in `src/app.js`
- [ ] Initialize on DOMContentLoaded
- [ ] Apply translations to static HTML elements
- [ ] Update dynamic content (repo cards) to use i18n
- [ ] Persist language preference in localStorage

### Phase 2: Integration & Testing

#### 2.1 Unit Tests for i18n Module

- [ ] Test `loadLocale()` fetches and caches correctly
- [ ] Test `t()` returns correct translations
- [ ] Test `t()` with interpolation params
- [ ] Test fallback to English for missing keys
- [ ] Test `setLanguage()` updates internal state
- [ ] Test `subscribe()` notifies on language change
- [ ] Test localStorage persistence

#### 2.2 Integration Tests

- [ ] Test language selector changes UI text
- [ ] Test repo cards use translated strings
- [ ] Test error/loading messages are translated
- [ ] Test localStorage persistence across reloads
- [ ] Test fallback when locale file fails to load
- [ ] Test CSP allows locale file fetching

#### 2.3 Add New Locale Files

- [ ] Create `locales/es.json` (Spanish)
- [ ] Create `locales/fr.json` (French)
- [ ] Create `locales/de.json` (German)
- [ ] Create `locales/ja.json` (Japanese)
- [ ] Validate all keys match English structure

### Phase 3: Documentation & Polish

#### 3.1 Update Documentation

- [ ] Update `README.md` with i18n usage instructions
- [ ] Document how to add new languages
- [ ] Add i18n section to `CONTRIBRIBUTING.md`

#### 3.2 Performance Optimization

- [ ] Preload default locale (English) in HTML
- [ ] Lazy-load other locales on demand
- [ ] Add cache headers for locale files
- [ ] Minimize bundle size impact

#### 3.3 Accessibility Review

- [ ] Verify language selector is keyboard accessible
- [ ] Ensure `lang` attribute updates on language change
- [ ] Test with screen readers
- [ ] Verify RTL language support (future)

### Phase 4: Release Preparation

#### 4.1 Final Verification

- [ ] Run full test suite: `npm run verify`
- [ ] Confirm 80%+ test coverage maintained
- [ ] Run security audit: `npm audit`
- [ ] Test in multiple browsers (Chrome, Firefox, Safari)

#### 4.2 Version Bump & Changelog

- [ ] Update version in `package.json`
- [ ] Update `CHANGELOG.md` with i18n feature
- [ ] Tag release

## Success Criteria

- [ ] All 129+ existing tests pass
- [ ] New i18n tests achieve 80%+ coverage
- [ ] Language switching works without page reload
- [ ] All user-facing text is translatable
- [ ] localStorage persistence works
- [ ] Fallback to English for missing translations
- [ ] No security vulnerabilities introduced
- [ ] Performance budget maintained (<100KB raw, <25KB gzipped)
- [ ] CSP allows locale file loading
- [ ] Accessibility standards met (WCAG 2.2 AA)

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Locale files not loading due to CSP | Medium | High | Add locale file fetching to CSP `connect-src` directive |
| Missing translation keys in new locales | High | Medium | Validate locale files in CI; show key name as fallback in dev |
| Breaking existing tests | Low | High | TDD approach - write tests first, ensure all pass before refactor |
| Performance regression | Low | Medium | Lazy-load locales; preload only default; monitor bundle size |
| RTL language layout issues | Low | Low | Defer RTL support to future phase; document known limitation |

## Technical Details

### i18n Module API Design

```javascript
// src/i18n.js
class I18n {
  constructor() {
    this.locale = 'en';
    this.translations = { en: {} };
    this.subscribers = new Set();
    this.cache = new Map();
  }

  async loadLocale(lang) { /* fetch + cache */ }
  t(key, params = {}) { /* translate with interpolation */ }
  async setLanguage(lang) { /* load + notify subscribers */ }
  getLanguage() { return this.locale; }
  subscribe(fn) { /* return unsubscribe fn */ }
}

export const i18n = new I18n();
```

### Locale File Structure

```json
{
  "header": {
    "brand": "ZeroDev LLC · macOS software",
    "title": "Software that makes your Mac",
    "titleHighlight": "play harder",
    "subtitle": "Small, focused, offline-friendly macOS tools — built by ZeroDev LLC, sold with a simple one-time Stripe checkout."
  },
  "hero": {
    "alt": "Mac Gaming Helper app - real-time performance overlay with controller mapping UI"
  },
  "featured": {
    "badge": "Featured",
    "name": "Mac Gaming Helper",
    "description": "Turn a PlayStation DualSense or DualShock 4 into a first-class Mac controller...",
    "meta": {
      "os": "macOS 14+",
      "arch": "Apple silicon",
      "license": "one-time · lifetime updates"
    },
    "buttons": {
      "buy": "Buy now — $4.99",
      "download": "Download",
      "source": "Source"
    }
  },
  "allSoftware": {
    "heading": "All software",
    "loading": "Loading repositories…",
    "empty": "No public repositories yet.",
    "error": "Could not load repositories from GitHub."
  },
  "card": {
    "viewGitHub": "View on GitHub",
    "supportBuy": "Support / Buy",
    "noDescription": "No description provided."
  },
  "meta": {
    "stars": "★ {{count}}"
  },
  "news": {
    "heading": "What's New"
  },
  "footer": {
    "copyright": "© 2026 ZeroDev LLC",
    "github": "GitHub",
    "stripe": "Payments processed securely by Stripe"
  },
  "accessibility": {
    "skipLink": "Skip to main content"
  }
}
```

### HTML Data Attributes for Translation

```html
<!-- Static elements -->
<h1 data-i18n="header.title"><span class="grad" data-i18n="header.titleHighlight">play harder</span></h1>
<p class="sub" data-i18n="header.subtitle"></p>

<!-- Dynamic elements (repo cards) use i18n.t() in JS -->
```

## Implementation Order (TDD)

1. **Test**: Write `test/i18n.unit.test.js` with all unit test cases
2. **Implement**: Create `src/i18n.js` to pass tests
3. **Test**: Add integration tests to `test/index.test.js`
4. **Implement**: Wire i18n into `src/app.js` and `index.html`
5. **Test**: Add locale files and test language switching
6. **Refactor**: Clean up hardcoded strings, optimize
7. **Verify**: Run full test suite, check coverage