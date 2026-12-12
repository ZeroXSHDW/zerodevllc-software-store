---
type: plan
scope: features
description: Complete i18n integration for ZeroDev LLC software store
estimated_effort: medium
---

# Implementation Plan: i18n Integration Completion

## Summary

The i18n module (`src/i18n.js`) and test suite (`test/i18n.unit.test.js`) are already implemented. This plan completes the remaining integration work: adding a language selector UI, wiring i18n into app initialization, adding `data-i18n` attributes to HTML elements, and creating additional locale files.

## Affected Components

- **Source Files**: `src/app.js` (wire i18n initialization), `index.html` (add language selector, add data-i18n attributes)
- **Configuration**: `config.json` (add default language preference)
- **Locales**: `locales/es.json`, `locales/fr.json`, `locales/de.json`, `locales/ja.json` (new locale files)
- **Skills**: `skills/tdd-workflow` (follow TDD for any new implementation), `skills/refactor-cleaner` (clean up hardcoded strings)

## Phases

### Phase 1: Language Selector UI (Index HTML)

#### 1.1 Add Language Selector to Header

- [ ] Add `<select id="lang-select">` in header with option values 'en', 'es', 'fr', 'de', 'ja'
- [ ] Add flag icons next to each language option
- [ ] Style with existing CSS variables
- [ ] Ensure accessibility (aria-label, keyboard navigation via tabindex)
- [ ] Add onchange handler that calls `i18n.setLanguage()`

#### 1.2 Add data-i18n Attributes to HTML Elements

- [ ] Add `data-i18n="header.brand"` to `<div class="brand">`
- [ ] Add `data-i18n="header.title"` to `<h1>` with `<span data-i18n="header.titleHighlight">`
- [ ] Add `data-i18n="header.subtitle"` to `<p class="sub">`
- [ ] Add `data-i18n="featured.badge"` to `<span class="badge">Featured</span>`
- [ ] Add `data-i18n="featured.name"` to `<h3>Mac Gaming Helper</h3>`
- [ ] Add `data-i18n="featured.description"` to `<p>` in featured card
- [ ] Add `data-i18n="card.viewGitHub"` to GitHub link text
- [ ] Add `data-i18n="card.supportBuy"` to Support/Buy link text
- [ ] Add `data-i18n="footer.copyright"` to copyright year
- [ ] Add `data-i18n="footer.github"` to GitHub link
- [ ] Add `data-i18n="footer.stripe"` to Stripe link

### Phase 2: App Initialization Wiring

#### 2.1 Wire i18n Initialization in src/app.js

- [ ] Import i18n at the top (already imported)
- [ ] Call `i18n.init()` on DOMContentLoaded
- [ ] Add language selector event listener to switch languages
- [ ] Persist language preference via i18n.setLanguage()

#### 2.2 Update createRepoCard to Use i18n

- [ ] Update `createRepoCard()` to accept locale or use i18n.t() for static text
- [ ] Replace hardcoded strings like "No description provided." with i18n.t('repo.noDescription')
- [ ] Replace "View on GitHub" with i18n.t('repo.viewGitHub')
- [ ] Replace "Support / Buy" with i18n.t('repo.supportBuy')

### Phase 3: New Locale Files

#### 3.1 Create Spanish Locale (locales/es.json)

- [ ] Translate all en.json keys to Spanish
- [ ] Maintain nested structure exactly matching en.json
- [ ] Test that loadLocale('es') fetches and caches correctly

#### 3.2 Create French Locale (locales/fr.json)

- [ ] Translate all en.json keys to French
- [ ] Maintain nested structure exactly matching en.json

#### 3.3 Create German Locale (locales/de.json)

- [ ] Translate all en.json keys to German
- [ ] Maintain nested structure exactly matching en.json

#### 3.4 Create Japanese Locale (locales/ja.json)

- [ ] Translate all en.json keys to Japanese
- [ ] Maintain nested structure exactly matching en.json
- [ ] Validate key structure matches en.json

#### 3.5 Validate Locale Structure

- [ ] Run script to verify all locales have same key structure as en.json
- [ ] Fix any missing keys or structure mismatches

### Phase 4: Documentation & Polish

#### 4.1 Update README.md

- [ ] Add i18n usage section
- [ ] Document how to add new languages
- [ ] Add contribution guidelines for locale files

#### 4.2 Update CONTRIBUTING.md

- [ ] Add i18n section to contributing guide
- [ ] Document locale file creation requirements

#### 4.3 Performance Optimization

- [ ] Preload default locale (English) in HTML via `<script type="import-map">` or inline fallback
- [ ] Lazy-load other locales on demand (already supported by i18n.loadLocale)
- [ ] Monitor bundle size impact

#### 4.4 Accessibility Review

- [ ] Verify language selector is keyboard accessible (tabindex, arrow keys)
- [ ] Ensure `lang` attribute updates on language change (already in i18n.setLanguage)
- [ ] Test with screen readers
- [ ] Verify RTL language support considerations (document for future)

### Phase 5: Final Verification

#### 5.1 Run Full Test Suite

- [ ] Run `npm test` - all 130+ tests should pass
- [ ] Confirm 80%+ test coverage maintained
- [ ] Run security audit: `npm audit`

#### 5.2 Manual Testing

- [ ] Test language switching in browser
- [ ] Verify DOM updates when language changes
- [ ] Verify localStorage persistence across reloads
- [ ] Verify fallback to English for missing translations

#### 5.3 CSP Compliance

- [ ] Verify CSP allows locale file fetching (currently: `connect-src 'self' https://api.github.com`)
- [ ] May need to add `connect-src https://raw.githubusercontent.com` or use data: URIs
- [ ] Test that locale files load correctly in production CSP environment

## Success Criteria

- [ ] Language selector UI added to header and functional
- [ ] All user-facing text has `data-i18n` attribute
- [ ] Language switching works without page reload
- [ ] All 4 additional locale files created with matching structure
- [ `i18n.init()` runs on page load and restores saved language
- [ ] localStorage persistence works across sessions
- [ ] Fallback to English for missing translations
- [ ] All existing tests pass (130+)
- [ ] 80%+ test coverage maintained
- [ ] No security vulnerabilities introduced
- [ ] Performance budget maintained

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Locale files not loading due to CSP | Medium | High | Add locale fetching to CSP or use preload; validate in CI |
| Missing translation keys in new locales | High | Medium | Validate locale files in CI; show key name as fallback in dev |
| Breaking existing tests | Low | High | TDD approach - verify all pass before refactor |
| Performance regression | Low | Medium | Lazy-load locales; preload only default; monitor bundle size |
| Language selector accessibility issues | Medium | Medium | Test with keyboard navigation, screen readers; use established pattern |
| CSP blocking locale fetches | Medium | High | Add appropriate CSP directive or inline fallback translations |

## Technical Details

### i18n Module API (already implemented)

```javascript
class I18n {
  async loadLocale(lang)        // fetch and cache locale JSON
  t(key, params = {})           // translate with interpolation
  async setLanguage(lang)       // switch language, update DOM
  getLanguage()                 // get current language
  subscribe(fn)                 // notify subscribers on change
  init()                        // initialize from localStorage
  applyTranslations(root)       // apply translations to data-i18n elements
}
```

### Locale File Structure (example en.json)

```json
{
  "header": { "brand": "...", "title": "...", "subtitle": "..." },
  "hero": { "alt": "...", "title": "..." },
  "featured": { "badge": "...", "name": "...", "description": "...", "meta": {...}, "buttons": {...} },
  "repo": { "viewGitHub": "...", "supportBuy": "...", "noDescription": "..." },
  "repos": { "heading": "...", "loading": "...", "empty": "...", "error": "..." },
  "news": { "heading": "..." },
  "footer": { "github": "...", "stripe": "..." },
  "accessibility": { "skipLink": "..." },
  "buttons": { "buy": "...", "download": "...", "source": "...", "viewGitHub": "..." }
}
```

### HTML Data Attributes Pattern

```html
<!-- Before: hardcoded -->
<h1>Software that makes your Mac</h1>

<!-- After: i18n-enabled -->
<h1 data-i18n="header.title"><span class="grad" data-i18n="header.titleHighlight">play harder</span></h1>
```

### Language Selector HTML

```html
<select id="lang-select" aria-label="Select language">
  <option value="en" data-icon="🇺🇸">English</option>
  <option value="es" data-icon="🇪🇸">Español</option>
  <option value="fr" data-icon="🇫🇷">Français</option>
  <option value="de" data-icon="🇩🇪">Deutsch</option>
  <option value="ja" data-icon="🇯🇵">日本語</option>
</select>
```

## Implementation Order (TDD)

1. **Test**: Verify current test suite passes
2. **Implement**: Add language selector to index.html
3. **Implement**: Add data-i18n attributes to HTML elements
4. **Implement**: Wire i18n.init() in src/app.js
5. **Implement**: Update createRepoCard to use i18n.t()
6. **Implement**: Create new locale files (es, fr, de, ja)
7. **Verify**: Run full test suite, check coverage
8. **Refactor**: Clean up any remaining hardcoded strings