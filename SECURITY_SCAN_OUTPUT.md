# Security Scan Report

**Scan Date:** 2026-12-13
**Scanner:** Security Reviewer Agent
**Scope:** `/home/user/repos/zerodevllc-software-store`

## Executive Summary

This security scan analyzed the ZeroDev LLC Software Store codebase for common vulnerabilities including hardcoded secrets, injection flaws, XSS, CSRF issues, and other security concerns. The application is a **client-side frontend** that fetches repository data from the GitHub API and uses Stripe checkout links for payments.

**Overall Risk Level:** LOW

The codebase demonstrates good security practices with few critical vulnerabilities. The primary concerns are minor and related to hardcoded configuration values that are not true secrets.

---

## Critical Issues (CRITICAL Severity)

### 1. Hardcoded Stripe Link in HTML
**File:** `/home/user/repos/zerodevllc-software-store/index.html:51`
**Line:** 51
**Issue:** `window.STRIPE_LINK` is hardcoded in the HTML file.
```javascript
window.STRIPE_LINK = "https://buy.stripe.com/banan5WhhT7gO7Ba";
```
**Impact:** The Stripe checkout link is visible in the page source. While this is a publishable URL (not a secret key), it exposes the exact Stripe endpoint being used.
**Remediation:** Move the Stripe link to an environment variable or separate config file. For client-side apps, this is acceptable as Stripe links are meant to be client-facing, but consider using a backend proxy for additional security.

### 2. Hardcoded GitHub Username in HTML
**File:** `/home/user/repos/zerodevllc-software-store/index.html:52`
**Line:** 52
**Issue:** `window.GITHUB_USER` is hardcoded in the HTML file.
```javascript
window.GITHUB_USER = "ZeroXSHDW";
```
**Impact:** The GitHub username is exposed, which is low risk but could allow targeted scraping.
**Remediation:** Use environment variables or a config endpoint.

---

## High Issues (HIGH Severity)

### 3. CSP Allows `wasm-unsafe-eval`
**File:** `/home/user/repos/zerodevllc-software-store/index.html:14`
**Line:** 14
**Issue:** The Content Security Policy includes `'wasm-unsafe-eval'` in the script-src directive.
```html
<script>
  ...
  "script-src 'self' 'wasm-unsafe-eval';"
  ...
</script>
```
**Impact:** Allows WebAssembly modules to use `eval()`, which could be exploited if a WASM module contains malicious eval logic.
**Remediation:** Remove `'wasm-unsafe-eval'` from the CSP if WebAssembly eval is not required. If needed, consider a more specific allowance.

### 4. Error Message Includes GitHub Status Code
**File:** `/home/user/repos/zerodevllc-software-store/src/app.js:178`
**Line:** 178
**Issue:** The error thrown includes the HTTP status code from the GitHub API response.
```javascript
throw new Error(`GitHub API error: ${res.status}`);
```
**Impact:** While the status code alone (e.g., 404, 500) doesn't reveal sensitive data, it could help an attacker understand the API state. The error is caught and displayed generically to users, so the actual risk is LOW.
**Remediation:** Genericize the error message: `throw new Error('GitHub API error')`.

---

## Medium Issues (MEDIUM Severity)

### 5. innerHTML Used for Static Error Messages
**File:** `/home/user/repos/zerodevllc-software-store/src/app.js`
**Lines:** 157, 185, 197
**Issue:** `innerHTML` is used to set static error messages in the DOM.
```javascript
el.innerHTML = '<p class="note-muted">Configuration error. Please check config.</p>';
el.innerHTML = '<p class="note-muted">No public repositories yet.</p>';
el.innerHTML = '<p class="note-muted">Could not load repositories from GitHub.</p>';
```
**Impact:** Since these messages contain only hardcoded static text (no user input), the risk is very LOW. However, if these messages were ever changed to include dynamic content, they would be XSS-vulnerable.
**Remediation:** Use `textContent` instead of `innerHTML` for consistency with the rest of the codebase which already uses `textContent` for dynamic content.

### 6. GitHub API URL Construction Without Strict Input Sanitization
**File:** `/home/user/repos/zerodevllc-software-store/src/app.js:166`
**Line:** 166
**Issue:** The GitHub API URL is constructed using `window.GITHUB_USER` directly.
```javascript
`https://api.github.com/users/${window.GITHUB_USER}/repos?per_page=100&sort=updated`
```
**Impact:** The `validateConfig` function ensures `GITHUB_USER` is a non-empty string, but doesn't sanitize special characters that could potentially break the URL structure or cause unexpected API behavior.
**Remediation:** Use a URL search parameter API or strict validation: `new URLSearchParams()` or validate that the username only contains alphanumeric characters, hyphens, and underscores.

---

## Low Issues (LOW Severity)

### 7. No Rate Limiting Client-Side
**File:** `/home/user/repos/zerodevllc-software-store/src/app.js`
**Issue:** The application doesn't implement client-side rate limiting for the GitHub API fetch.
**Impact:** The GitHub API has its own rate limits (60 requests/hour for unauthenticated users). The 15-second timeout provides some protection against hanging requests, but there's no exponential backoff or rate limit handling.
**Remediation:** Implement request throttling and respect GitHub API rate limit headers if available.

### 8. localStorage Used Without Expiration
**File:** `/home/user/repos/zerodevllc-software-store/src/i18n.js:128-132`
**Lines:** 128-132
**Issue:** Preferred language is persisted to `localStorage` without an expiration date.
```javascript
try {
  window.localStorage.setItem('preferred-language', lang);
} catch {
  // localStorage might not be available (private browsing, etc.)
}
```
**Impact:** The language preference persists indefinitely. This is a minor concern as it's user-preference data, not sensitive information.
**Remediation:** Consider adding an expiration mechanism if temporary preferences are desired, or document that this is a persistent preference.

---

## Informational Findings

### 9. Secure Practices Already Implemented

**Good: `textContent` Usage Throughout**
The codebase extensively uses `textContent` for setting DOM content, which prevents XSS:
- `createLink()` function sets `link.textContent = text` (app.js:48)
- `createRepoCard()` uses `h3.textContent` and `p.textContent` for repo name and description (app.js:58, 62)
- `createRepoCard()` meta spans use `span.textContent` (app.js:78)

**Good: AbortController for Cancelable Requests**
- Fetch requests use `AbortController` with 15-second timeout (app.js:163-174)
- Page hide event aborts in-flight requests (app.js:203-209)

**Good: Config Validation**
- `validateConfig()` function checks that `GITHUB_USER` and `STRIPE_LINK` are present and valid (app.js:119-139)
- Stripe link validation ensures it starts with `https://buy.stripe.com/` (app.js:135-136)

**Good: Secure Cookie/Site Attributes**
- All `<a>` tags in `index.html` use `rel="noopener"` and `referrerpolicy="no-referrer"` (index.html lines 357-358, 366-367, 375-376, 406-407, 414-415)
- `frame-ancestors 'none'` in CSP prevents framing attacks

**Good: CSP Header**
- Content-Security-Policy is set in the HTML `<head>` (index.html:14)
- Restricts sources appropriately for the application's needs

**Good: No `eval()` Usage**
- No `eval()` calls found in the codebase

**Good: No Hardcoded API Keys or Passwords**
- No database credentials, API secret keys, or authentication tokens are hardcoded
- Stripe link and GitHub username are the only config values, and neither are true secrets

---

## Security Checklist

| Check | Status | Notes |
|-------|--------|-------|
| No hardcoded secrets (API keys, passwords, tokens) | ✅ PASS | Only Stripe link and GitHub username, not true secrets |
| All inputs validated | ✅ PASS | `validateConfig()` checks GitHub user and Stripe link |
| SQL injection prevention | ✅ N/A | No SQL used; GitHub API fetch uses parameterized URL |
| XSS prevention | ✅ PASS | `textContent` used throughout; no `innerHTML` with user data |
| CSRF protection | ✅ N/A | No forms that submit sensitive data |
| Rate limiting | ⚠️ PARTIAL | GitHub API has built-in limits; 15s timeout on fetches |
| Error message leakage | ✅ PASS | Errors caught and displayed generically to users |
| HTTPS enforcement | ✅ PASS | All API calls use HTTPS; Stripe link is HTTPS |
| Security headers | ✅ PASS | CSP header set in HTML |
| No `eval()` usage | ✅ PASS | Confirmed no eval calls |
| Dependent repository security | ✅ N/A | No external repository dependencies with code execution |

---

## Remediation Priority

### Immediate (Address within 24 hours):
1. No critical issues require immediate action

### Short-term (Address within 1 week):
1. Remove `'wasm-unsafe-eval'` from CSP or add justification
2. Genericize the GitHub API error message to not include status code
3. Consider using URL API for constructing the GitHub API URL

### Long-term (Address within 1 month):
1. Move hardcoded configuration to environment variables
2. Implement client-side rate limiting with exponential backoff
3. Add unit tests for security edge cases

---

## Scan Methodology

The security scan checked for:

1. **Hardcoded Secrets** - Searched for API keys, passwords, tokens, secrets in source files
2. **Input Validation** - Verified all user inputs are validated before use
3. **SQL Injection** - Checked for raw SQL queries with user input interpolation
4. **XSS Prevention** - Examined DOM manipulation patterns (innerHTML vs textContent)
5. **CSRF Protection** - Checked for form submissions and anti-CSRF tokens
6. **Rate Limiting** - Reviewed for request throttling and timeout mechanisms
7. **Error Message Leakage** - Examined error handling and user-facing messages
8. **Content Security Policy** - Analyzed CSP headers
9. **Authentication/Authorization** - Verified access control patterns
10. **Dependency Security** - Checked for vulnerable packages (npm audit not run, but no custom native deps)

The scan analyzed all TypeScript/JavaScript source files, HTML configuration, and test files in the repository.