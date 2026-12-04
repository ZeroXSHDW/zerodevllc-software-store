# zerodevllc-store — OpenCode Automation Plan

**Project**: ZeroDev LLC Software Store (static HTML/JS site)
**Current Version**: 1.0.0 (MIT licensed)
**Auto-improvement**: This project is designed for continuous automated upgrades via OpenCode + FreeLLMAPI.

---

## ✅ Current State (as of v1.0.0)

| Category | Status |
|----------|--------|
| **Tests** | 90/90 passing |
| **HTML validation** | `html-validate` passes with recommended config |
| **CI** | GitHub Actions: `quality` + `link-check` jobs |
| **Linting** | ESLint + Prettier configured |
| **Security** | `rel="noopener"` on all `target="_blank"` links; `AbortController`/`AbortSignal.timeout` for fetch safety; no inline event handlers |
| **Accessibility** | `skip-link`, `sr-only` CSS class, `aria-live="polite"`, `aria-label` on featured card, `role="contentinfo"` |
| **Responsive** | Media queries for ≤640px; CSS Grid + Flexbox layout |
| **Config consistency** | `config.json` ↔ `index.html` `window.STRIPE_LINK` / `window.GITHUB_USER` validated in tests |
| **Test coverage areas** | Configuration, HTML structure, Accessibility, Security, Script logic, Featured product, Repository list, Styling, Files, CI checks |

---

## 🎯 Recommended Next Automation Areas

The following areas are natural targets for future OpenCode + FreeLLMAPI runs. They are ordered by impact/risk, with low-hanging fruit first.

### 1. Dependency Updates & Compatibility
- **Action**: Run `npm audit` and update devDependencies to latest compatible versions
- **Why**: ESLint 10, prettier 3, html-validate 10, mocha 12 — all recently major-released; verify no breaking changes
- **OpenCode trigger**: `npm audit --production` + `npm ls` → update `package.json` overrides if needed
- **Risk**: Low (dry-run first; auto-reject if tests break)

### 2. Extend Test Suite with Visual Regression / Screenshot Checks
- **Action**: Add a test that snapshots the rendered HTML or uses `jsdom` to verify key DOM states
- **Why**: Current tests are all logic/structure assertions; visual regression catches HTML/CSS drift
- **OpenCode trigger**: Add 2-3 new `describe` blocks in `test/index.test.js` (e.g., "Responsive layout breakpoints", "Badge visibility states")
- **Risk**: Very low — pure assertions, no external deps

### 3. Enhance Coverage Report with Lint/HTMLValidate Integration
- **Action**: Modify `scripts/coverage-report.js` to also run `npm run lint` and `npx html-validate index.html` and include results in the JSON report
- **Why**: The coverage report currently focuses on structural markers; adding lint/validate status gives a fuller health picture
- **OpenCode trigger**: Update the report generator script
- **Risk**: Low — existing script, just adds more checks

### 4. Add a "Support" Section or News/Blog Feed
- **Action**: Extend `index.html` with a small section below the repo list (e.g., "What's new" with 1-2 bullet items)
- **Why**: The site currently only shows static "Featured" + "All repos"; a minimal news area adds perceived activity
- **OpenCode trigger**: Edit `index.html` adding a `<section>` with `<ul>` and some `li` items; update test assertions accordingly
- **Risk**: Medium — requires updating both HTML and test file; but the pattern is well-established

### 5. Migrate Inline Script Config to `<script type="module">` + External JS File
- **Action**: Move the `<script>` block at the bottom of `index.html` into a separate `src/app.js` (or similar), referenced via `<script type="module" src="..."></script>`
- **Why**: Separation of concerns; makes the HTML cleaner; enables module caching; aligns with the `type: "module"` in `package.json`
- **OpenCode trigger**: Create `src/app.js` with the `loadRepos` logic; replace the inline script in `index.html` with `<script type="module" src="/app.js"></script>`; update tests to fetch from the new path
- **Risk**: Medium — requires coordinated changes to HTML + tests, but the test patterns already target the script content

### 6. Add i18n / Localization Skeleton
- **Action**: Add a `i18n/` folder with JSON locale files (e.g., `en.json`) and a small helper to swap text direction/strings; optionally add a `lang` attribute switcher in the UI
- **Why**: ZeroDev LLC may want to expand to other languages; the site currently hardcodes English
- **OpenCode trigger**: Create `locales/en.json` with key strings used in `index.html`; add a tiny JS initializer; add 1-2 test assertions verifying the locale loads
- **Risk**: Low — additive only; no breaking changes

### 7. CI: Add `perf` Budget Check
- **Action**: Add a step in `.github/workflows/ci.yml` that checks the page `index.html` size < some threshold (e.g., < 100KB gzipped) using `curl` + `gzip-size`
- **Why**: Prevents unintended bloat as features are added
- **OpenCode trigger**: Append a job step to the existing CI workflow
- **Risk**: Very low — just adds a size check step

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
4. npm test       (90 assertions)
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

- [ ] `npm test` → all 90 passing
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