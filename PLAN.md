# zerodevllc-store — OpenCode Automation Plan

**Project**: ZeroDev LLC Software Store (static HTML/JS site)
**Current Version**: 1.0.1 (MIT licensed)
**Auto-improvement**: This project is designed for continuous automated upgrades via OpenCode + FreeLLMAPI.

---

## ✅ Current State (as of v1.0.1, verified 2026-12-07)

| Category | Status |
|----------|--------|
| **Tests** | 87/87 passing across 14 suites |
| **HTML validation** | `html-validate` passes with recommended config |
| **CI** | GitHub Actions: `quality` + `link-check` jobs (Node 20, `npm ci`) |
| **Linting** | ESLint + Prettier configured; `npm run lint` clean |
| **Security** | CSP meta tag ✅, `rel="noopener"` + `referrerpolicy="no-referrer"` on all `target="_blank"` links ✅, `AbortController` + `AbortSignal.any`/`AbortSignal.timeout` for fetch safety ✅, `crossorigin="anonymous"` on external images ✅, no inline event handlers ✅, `npm audit` → 0 vulnerabilities |
| **Script architecture** | Runtime logic lives in `src/app.js`, loaded via `<script type="module" src="src/app.js">`; only the tiny `window.STRIPE_LINK` / `window.GITHUB_USER` config block stays inline in `index.html` so it executes before the module |
| **Accessibility** | `skip-link`, `sr-only` CSS class, `aria-live="polite"`, `aria-label` on featured card, `role="contentinfo"` |
| **Responsive** | Media queries for ≤640px; CSS Grid + Flexbox layout |
| **Config consistency** | `config.json` ↔ `index.html` `window.STRIPE_LINK` / `window.GITHUB_USER` validated in tests; no placeholders |
| **Dependencies** | 5 devDependencies after the 2026-12-06 refactor-clean sweep (`c8`, `jsdom` removed — see `DELETION_LOG.md`) |
| **Test coverage areas** | Configuration, HTML structure, Accessibility, Security (8 assertions), Script logic, Featured product, Repository list, Styling, Files, CI checks |
| **Coverage report** | `scripts/coverage-report.js` → `coverage-summary.json` + HTML report; overall 100%, status `pass` |

---

## 🎯 Recommended Next Automation Areas

The following areas are natural targets for future OpenCode + FreeLLMAPI runs. They are ordered by impact/risk, with low-hanging fruit first. Retired from this revision (verified done 2026-12-06): **CI perf budget check** (present in `.github/workflows/ci.yml`) and **inline script migration to `src/app.js`** (commit `fec51c4`). Also fixed in this revision: the duplicated "What's New" entry that carried the script-migration text by mistake.

### 1. SEO & Social Meta Tags ✅ DONE
- **Action**: Add Open Graph tags (`og:title`, `og:description`, `og:image`, `og:url`), Twitter card meta, `<link rel="canonical">`, and `theme-color` to the `<head>` of `index.html`
- **Why**: This is a storefront — link previews and search visibility are the cheapest high-impact win; purely additive, no behavior change
- **OpenCode trigger**: Edit the `<head>` of `index.html`; add 1-2 test assertions that the meta tags exist (the HTML-structure test pattern is already established)
- **Risk**: Low — additive only; no JS changes
- **Result**: Added 4 new tests (og:title, og:description, og:image, og:url, twitter:card, twitter:title, twitter:description, canonical link). All 86 tests pass.

### 2. Add a "What's New" Section ✅ DONE
- **Action**: Extend `index.html` with a small section below the repo list (e.g., "What's new" with 2-3 bullet items); either static `<li>` items or a tiny `news.json` fetched by `src/app.js`
- **Why**: The site currently only shows static "Featured" + "All repos"; a minimal news area adds perceived activity
- **OpenCode trigger**: Edit `index.html` adding a `<section>` with `<ul>`; update test assertions accordingly
- **Risk**: Low-Medium — requires updating both HTML and test file; but the pattern is well-established
- **Result**: Added What's New section with 3 bullet items and sr-only heading. All 89 tests pass.

### 3. JSON-LD Structured Data for the Featured Product ✅ DONE
- **Action**: Add a `<script type="application/ld+json">` block with `Product` schema (name, description, image, offers URL) for the featured game
- **Why**: Search-engine rich results (price/availability cards) are directly valuable for a store; pairs with item 1
- **OpenCode trigger**: Add the JSON-LD block to `index.html`; add a test that the block exists and `JSON.parse`s cleanly
- **Risk**: Low — static JSON; guarded by a parsing test
- **Result**: Added JSON-LD Product schema with name, description, image, and offers (price $4.99 USD, InStock). All 87 tests pass.

### 4. Add i18n / Localization Skeleton ✅ DONE
- **Action**: Add a `locales/` folder with JSON locale files (e.g., `en.json`) and a small helper to swap text direction/strings; optionally add a `lang` attribute switcher in the UI
- **Why**: ZeroDev LLC may want to expand to other languages; the site currently hardcodes English
- **OpenCode trigger**: Create `locales/en.json` with key strings used in `index.html`; add a tiny JS initializer in `src/app.js`; add 1-2 test assertions verifying the locale loads
- **Risk**: Low — additive only; no breaking changes
- **Result**: Created locales/en.json with appName, copyright, description, and footerText keys. Added tests for locale file structure and content. All 91 tests pass.

### 7. Security Hardening ✅ DONE (NEW)
- **Action**: Implement security best practices: CSP meta tag, `referrerpolicy="no-referrer"` on external links, `crossorigin="anonymous"` on external images, update `createLink()` helper
- **Why**: Defense-in-depth for a storefront site that handles payments; CSP provides browser-layer XSS protection; referrer policy prevents privacy leaks
- **OpenCode trigger**: Add CSP meta tag to `<head>`, add `referrerpolicy` and `crossorigin` attributes, update `src/app.js` `createLink()` function, add security tests
- **Risk**: Low — additive security features; no breaking changes
- **Result**: 
  - Added Content-Security-Policy meta tag with restrictive `default-src 'self'` and GitHub API allowlist
  - Added `referrerpolicy="no-referrer"` to all `target="_blank"` links in HTML
  - Added `crossorigin="anonymous"` to external hero image for SRI readiness
  - Updated `createLink()` in `src/app.js` to set `referrerPolicy` property
  - Added 3 new security tests (referrerPolicy, CSP, crossorigin)
  - All 87 tests pass, SECURITY_SCAN.md updated with current findings

### 5. CI: Lighthouse Budgets (stretch goal)
- **Action**: Add a Lighthouse CI step to the `quality` job asserting performance/accessibility/SEO scores ≥ a lenient threshold (e.g., 90/95/90)
- **Why**: Converts the site's quality claims into enforced budgets, following the perf-size-budget precedent
- **OpenCode trigger**: Add a Lighthouse CI config + workflow step; start lenient and tighten in later runs
- **Risk**: Medium — Lighthouse can be flaky in CI; only enable with non-blocking/lenient thresholds first

### 6. Dependency Freshness Sweep (recurring)
- **Action**: Run `npm outdated` + `npm audit` and bump devDependencies to latest compatible versions
- **Why**: ESLint 10, prettier 3, html-validate 10, mocha 12 are all major-recent; `npm audit` is currently clean (0 vulnerabilities, verified 2026-12-06) — keep it that way
- **OpenCode trigger**: `npm audit` + `npm outdated` → update `package.json` overrides if needed
- **Risk**: Low (dry-run first; auto-reject if tests break)

---

## 📋 Automation Workflow Pattern

Each OpenCode automation run follows this pattern (as demonstrated by the git history):

1. **`chore: automated improvements via opencode+freellmapi`** — general sweep
2. **`chore: ECC /refactor-clean via opencode+freellmapi`** — ESLint/code cleanliness
3. **`chore: test-coverage via opencode+freellmapi`** — test additions or coverage report tweaks
4. **`chore: apply pending eslint config via OpenCode+FreeLLMAPI`** — config sync
5. **`chore: branded README + stabilized v1.0.0 via OpenCode+FreeLLMAPI`** — release branding

**Typical run sequence**:
```
1. npm install / npm ci
2. npm run lint   (ESLint + Prettier on HTML)
3. npx html-validate index.html
4. npm test       (83 assertions)
5. scripts/coverage-report.js   (generates coverage-summary.json + HTML)
6. git add / git commit / git push
```

If any step fails, the automation stops and reports back — this repo is designed for **zero-downtime automated refactoring**: if the checks don't pass, no changes are committed.

---

## 🛠️ How to Add a New Automation Run

To schedule a new OpenCode + FreeLLMAPI run, use the automation tool:

```json
{
  "type": "cron",
  "cron": "0 9 * * 1",  // Every Monday at 09:00 UTC
  "action": {
    "type": "code",
    "code": "// Your automation script here\n// Typical pattern:\n// 1. fetch latest deps\n// 2. run lint/tests/validate\n// 3. if all pass, commit any improvements\n// 4. if any fail, report and stop",
    "args": {}
  }
}
```

Or use the `every` trigger for intervals:
```json
{
  "type": "every",
  "every": "6 hours",
  "action": { "type": "code", "code": "..." }
}
```

---

## 📦 Release Readiness Checklist

Before tagging a new minor/patch release, verify:

- [ ] `npm test` → all 83 passing
- [ ] `npm run lint` → no errors
- [ ] `npx html-validate index.html` → no errors
- [ ] `scripts/coverage-report.js` → `overallCoverage >= 90%` and `testPassRate >= 95%`
- [ ] `config.json` ↔ `index.html` variables match (tests verify this)
- [ ] No `REPLACE_WITH_YOUR` placeholder strings anywhere
- [ ] GitHub Actions CI passes on push/PR
- [ ] `package.json` version bumped (patch for bugfix, minor for feature, major for breaking change)
- [ ] `README.md` reflects any new features
- [ ] `CHANGELOG.md` (if present) updated — this repo uses git commit messages as the change log

---
*This plan is live and will be updated by future OpenCode + FreeLLMAPI automation runs.*
