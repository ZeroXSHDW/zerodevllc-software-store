import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');

/**
 * Test suite for ZeroDev LLC Software Store.
 * All file contents are loaded once in the root before() hook and shared
 * across the nested suites below.
 */
describe('ZeroDev LLC Store', function() {
  let config;
  let pkg;
  let htmlContent;
  let jsContent;

  before(function() {
    config = JSON.parse(fs.readFileSync(path.join(rootDir, 'config.json'), 'utf8'));
    pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
    htmlContent = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
    jsContent = fs.readFileSync(path.join(rootDir, 'src/app.js'), 'utf8');
  });

  function countMatches(pattern) {
    return (htmlContent.match(pattern) || []).length;
  }

  describe('Configuration', function() {
    it('should have STRIPE_LINK configured', function() {
      assert.ok(config.STRIPE_LINK, 'STRIPE_LINK should be defined');
      assert.ok(config.STRIPE_LINK.startsWith('https://buy.stripe.com/'), 'STRIPE_LINK should be a Stripe checkout URL');
    });

    it('should have a valid GITHUB_USER', function() {
      assert.strictEqual(typeof config.GITHUB_USER, 'string', 'GITHUB_USER should be a string');
      assert.ok(config.GITHUB_USER.length > 0, 'GITHUB_USER should not be empty');
      assert.ok(!config.GITHUB_USER.includes(' '), 'GITHUB_USER should not contain spaces');
      assert.ok(!config.GITHUB_USER.includes('/'), 'GITHUB_USER should not contain slashes');
    });

    it('should have valid JSON structure', function() {
      assert.strictEqual(typeof config, 'object', 'Config should be an object');
      assert.ok(Object.keys(config).length >= 2, 'Config should have at least 2 keys');
    });

    it('should not have placeholder values', function() {
      assert.ok(!config.STRIPE_LINK.includes('REPLACE_WITH_YOUR'), 'STRIPE_LINK should not be a placeholder');
      assert.ok(config.GITHUB_USER !== 'REPLACE_WITH_YOUR_GITHUB_USER', 'GITHUB_USER should not be a placeholder');
    });
  });

  describe('URL Validation', function() {
    it('should have STRIPE_LINK as a valid HTTPS Stripe URL', function() {
      const url = new URL(config.STRIPE_LINK);
      assert.strictEqual(url.protocol, 'https:', 'URL should use HTTPS protocol');
      assert.ok(url.hostname.includes('stripe.com'), 'Hostname should contain stripe.com');
    });

    it('should validate Stripe link format', function() {
      const stripePattern = /^https:\/\/buy\.stripe\.com\/[a-z0-9]+/;
      assert.ok(stripePattern.test(config.STRIPE_LINK), 'Stripe link should match expected format');
    });

    it('should not be a placeholder', function() {
      const isPlaceholder = config.STRIPE_LINK.includes('REPLACE_WITH_YOUR') ||
                            config.STRIPE_LINK === 'https://buy.stripe.com/REPLACE_WITH_YOUR_PAYMENT_LINK';
      assert.strictEqual(isPlaceholder, false, 'Stripe link should not be a placeholder');
    });

    it('should have a non-empty path segment', function() {
      const url = new URL(config.STRIPE_LINK);
      assert.ok(url.pathname.length > 0, 'Stripe link should have a path segment');
    });
  });

  describe('Config Consistency', function() {
    it('should have matching STRIPE_LINK in config.json and index.html', function() {
      const match = htmlContent.match(/window\.STRIPE_LINK\s*=\s*"([^"]+)"/);
      assert.ok(match, 'Should find window.STRIPE_LINK in index.html');
      assert.strictEqual(match[1], config.STRIPE_LINK, 'STRIPE_LINK in index.html should match config.json');
    });

    it('should have matching GITHUB_USER in config.json and index.html', function() {
      const match = htmlContent.match(/window\.GITHUB_USER\s*=\s*"([^"]+)"/);
      assert.ok(match, 'Should find window.GITHUB_USER in index.html');
      assert.strictEqual(match[1], config.GITHUB_USER, 'GITHUB_USER in index.html should match config.json');
    });
  });

  describe('HTML Validation', function() {
    it('should have valid document structure', function() {
      assert.ok(htmlContent.toLowerCase().includes('<!doctype html>'), 'Should have DOCTYPE declaration');
      assert.ok(htmlContent.includes('<html '), 'Should have html element with attributes');
      assert.ok(htmlContent.includes('</html>'), 'Should have closing html tag');
    });

    it('should contain required meta tags', function() {
      assert.ok(htmlContent.includes('charset="UTF-8"'), 'Should have charset meta tag');
      assert.ok(htmlContent.includes('viewport'), 'Should have viewport meta tag');
    });

    it('should have accessibility attributes', function() {
      assert.ok(htmlContent.includes('aria-labelledby'), 'Should have aria-labelledby attributes');
      assert.ok(htmlContent.includes('aria-label'), 'Should have aria-label attributes');
      assert.ok(htmlContent.includes('aria-live'), 'Should have aria-live attribute for dynamic content');
    });

    it('should have skip to content link for accessibility', function() {
      assert.ok(htmlContent.includes('skip-link'), 'Should have skip link for accessibility');
    });

    it('should not contain placeholder content', function() {
      assert.strictEqual(htmlContent.includes('REPLACE_WITH_YOUR'), false, 'Should not contain placeholder content');
    });

    it('should define config script variables', function() {
      assert.ok(htmlContent.includes('window.STRIPE_LINK'), 'Should define window.STRIPE_LINK');
      assert.ok(htmlContent.includes('window.GITHUB_USER'), 'Should define window.GITHUB_USER');
    });

    it('should have valid lang attribute on html', function() {
      assert.ok(htmlContent.includes('lang="en"') || htmlContent.includes("lang='en'"), 'Should have lang attribute on html element');
    });

    it('should have a title element', function() {
      assert.ok(htmlContent.includes('<title>'), 'Should have title element');
      assert.ok(htmlContent.includes('</title>'), 'Should have closing title tag');
    });

    it('should have a main content area', function() {
      assert.ok(htmlContent.includes('<main'), 'Should have main element');
      assert.ok(htmlContent.includes('role="contentinfo"'), 'Should have footer with contentinfo role');
    });

    it('should have favicon and theme color', function() {
      assert.ok(htmlContent.includes('rel="icon"'), 'Should have favicon link tag');
      assert.ok(htmlContent.includes('theme-color'), 'Should have theme-color meta');
    });

    it('should have Open Graph meta tags for social sharing', function() {
      assert.ok(htmlContent.includes('og:title'), 'Should have og:title meta tag');
      assert.ok(htmlContent.includes('og:description'), 'Should have og:description meta tag');
      assert.ok(htmlContent.includes('og:image'), 'Should have og:image meta tag');
      assert.ok(htmlContent.includes('og:url'), 'Should have og:url meta tag');
    });

    it('should have Twitter card meta tags', function() {
      assert.ok(htmlContent.includes('twitter:card'), 'Should have twitter:card meta tag');
      assert.ok(htmlContent.includes('twitter:title'), 'Should have twitter:title meta tag');
      assert.ok(htmlContent.includes('twitter:description'), 'Should have twitter:description meta tag');
    });

    it('should have canonical link tag', function() {
      assert.ok(htmlContent.includes('rel="canonical"'), 'Should have canonical link tag');
    });

    it('should have JSON-LD structured data for featured product', function() {
      assert.ok(htmlContent.includes('application/ld+json'), 'Should have JSON-LD script tag');
      assert.ok(htmlContent.includes('"@context"'), 'Should have @context in JSON-LD');
      assert.ok(htmlContent.includes('"@type"'), 'Should have @type in JSON-LD');
      assert.ok(htmlContent.includes('"Mac Gaming Helper"'), 'Should have product name in JSON-LD');
    });
  });

  describe('Script Validation', function() {
    it('should have loadRepos function defined', function() {
      assert.ok(jsContent.includes('async function loadRepos'), 'Should define loadRepos function');
    });

    it('should call loadRepos on page load', function() {
      assert.ok(jsContent.includes('loadRepos()'), 'Should call loadRepos function');
    });

    it('should fetch from GitHub API', function() {
      assert.ok(jsContent.includes('api.github.com'), 'Should fetch from GitHub API');
      assert.ok(htmlContent.includes('GITHUB_USER'), 'Should use GITHUB_USER variable in API call');
    });

    it('should use async/await for fetch', function() {
      assert.ok(jsContent.includes('await fetch'), 'Should use await with fetch');
    });

    it('should check HTTP response status in fetch', function() {
      assert.ok(jsContent.includes('res.ok') || jsContent.includes('!res.ok'),
        'Should check res.ok for HTTP response status');
    });

    it('should handle errors gracefully', function() {
      assert.ok(jsContent.includes('catch (e)'), 'Should have error handling in async function');
    });

    it('should use proper JSON parsing', function() {
      assert.ok(jsContent.includes('res.json()'), 'Should use res.json() for response parsing');
    });

    it('should handle empty repository list', function() {
      assert.ok(jsContent.includes('No public repositories yet'), 'Should handle empty repository list');
    });

    it('should handle fetch errors', function() {
      assert.ok(jsContent.includes('Could not load repositories'), 'Should provide user-friendly error message');
    });

    it('should filter out forks and hidden repos', function() {
      assert.ok(jsContent.includes('!repo.fork'), 'Should filter out fork repositories');
      assert.ok(jsContent.includes('HIDDEN_REPOS'), 'Should filter hidden repositories via constant');
    });

    it('should sort repositories by stars', function() {
      assert.ok(jsContent.includes('stargazers_count'), 'Should sort by stargazers_count');
    });

    it('should handle null/undefined stargazers_count with fallback', function() {
      assert.ok(jsContent.includes('repo.stargazers_count || 0'),
        'Should handle null/undefined stargazers_count in sort and display');
    });

    it('should not use unsafe stargazers_count subtraction without fallback', function() {
      assert.ok(!jsContent.match(/stargazers_count\s*-\s*stargazers_count/),
        'Should not use unsafe stargazers_count subtraction without fallback');
    });

    it('should use DOM manipulation for dynamic content', function() {
      assert.ok(jsContent.includes('document.createElement'), 'Should use createElement for DOM nodes');
      assert.ok(jsContent.includes('textContent'), 'Should use textContent for safe text insertion');
    });

    it('should use DocumentFragment for efficient DOM updates', function() {
      assert.ok(jsContent.includes('createDocumentFragment'), 'Should use DocumentFragment for batch updates');
    });

    it('should set card text via textContent', function() {
      assert.ok(jsContent.includes('p.textContent = repo.description ||'),
        'Should use textContent for descriptions');
      assert.ok(jsContent.includes('span.textContent'), 'Should set meta span text via textContent');
    });

    it('should not use innerHTML for dynamic spans', function() {
      assert.ok(!jsContent.includes('span.innerHTML'), 'Should use textContent, not innerHTML for spans');
    });

    it('should use appendChild for building repository list', function() {
      assert.ok(jsContent.includes('appendChild'), 'Should use appendChild for DOM manipulation');
    });

    it('should use forEach for iterating over repository list', function() {
      assert.ok(jsContent.includes('list.forEach'), 'Should use forEach for iteration');
    });

    it('should handle null/undefined license properties safely', function() {
      assert.ok(jsContent.includes('repo.license?.spdx_id'), 'Should use optional chaining for license.spdx_id');
    });

    it('should cache DOM elements to avoid redundant queries', function() {
      assert.ok(jsContent.includes('const featuredBuyBtn = document.getElementById("buy-featured")'),
        'Should cache buy-featured element in a variable');
    });

    it('should validate required config before making API calls', function() {
      assert.ok(jsContent.includes('validateConfig(window.GITHUB_USER, window.STRIPE_LINK)') ||
                jsContent.includes('!window.GITHUB_USER') ||
                jsContent.includes('!window.STRIPE_LINK'),
        'Should validate config before API call');
    });

    it('should use safe fetch cancellation signals', function() {
      assert.ok(jsContent.includes('AbortController'), 'Should use AbortController for fetch cancellation');
      assert.ok(jsContent.includes('AbortSignal.any'), 'Should use AbortSignal.any to combine signals');
    });

    it('should use AbortSignal.timeout for fetch timeout protection', function() {
      assert.ok(jsContent.includes('AbortSignal.timeout'), 'Should use AbortSignal.timeout for fetch timeout');
    });

    it('should use pagehide event for cleanup instead of unload', function() {
      assert.ok(jsContent.includes('pagehide'), 'Should use pagehide event listener');
      assert.ok(!jsContent.includes('addEventListener("unload"'), 'Should not use unload event');
    });

    it('should abort previous fetch before starting a new one', function() {
      assert.ok(jsContent.includes('abortController.abort()'),
        'Should abort previous fetch before starting new one');
    });
  });

  describe('Featured Product Section', function() {
    it('should have featured product section', function() {
      assert.ok(htmlContent.includes('MacGamingHelper'), 'Should include MacGamingHelper product');
    });

    it('should have featured badge', function() {
      assert.ok(htmlContent.includes('class="badge"'), 'Should have feature badge class');
      assert.ok(htmlContent.includes('>Featured</span>'), 'Should display Featured badge');
    });

    it('should have buy button with price and config-driven href', function() {
      assert.ok(htmlContent.includes('buy-featured'), 'Should have buy button with correct ID');
      assert.ok(htmlContent.includes('$4.99') || htmlContent.includes('Buy now'), 'Should have price information');
      assert.ok(jsContent.includes('featuredBuyBtn.href = window.STRIPE_LINK'),
        'Featured buy button href should be set from window.STRIPE_LINK');
    });

    it('should have download and source links for featured product', function() {
      assert.ok(htmlContent.includes('releases/latest'), 'Should have release link');
      assert.ok(htmlContent.includes('MacGamingHelper"'), 'Should have source link to the repo');
    });

    it('should use article element for featured product card', function() {
      assert.ok(htmlContent.includes('<article'), 'Should use article element for featured product');
      assert.ok(htmlContent.includes('class="card featured"'), 'Should have card featured class');
    });

    it('should have screen-reader only text for accessibility', function() {
      assert.ok(htmlContent.includes('.sr-only'), 'Should have sr-only CSS class');
      assert.ok(htmlContent.includes('sr-only'), 'Should use sr-only utility class');
    });

    it('should have aria-label on featured article for improved accessibility', function() {
      assert.ok(htmlContent.includes('aria-label="Featured:'), 'Should have aria-label on featured article');
    });
  });

  describe('Repository List Section', function() {
    it('should have placeholder for dynamic content', function() {
      assert.ok(htmlContent.includes('Loading repositories'), 'Should show loading message');
    });

    it('should have container for repositories', function() {
      assert.ok(htmlContent.includes('id="repos"'), 'Should have repos container with ID');
    });

    it('should include all software heading', function() {
      assert.ok(htmlContent.includes('all-software-heading'), 'Should have all software section heading');
    });
  });

  describe('What\'s New Section', function() {
    it('should have a what\'s new section below the repo list', function() {
      assert.ok(htmlContent.includes('What') || htmlContent.includes('news'),
        'Should have a what\'s new section');
    });

    it('should have news items with bullet points', function() {
      assert.ok(htmlContent.includes('<li>'), 'Should have list items for news');
    });
  });

  describe('Styling and Design', function() {
    it('should have embedded stylesheet', function() {
      assert.ok(htmlContent.includes('<style>'), 'Should have embedded stylesheet');
      assert.ok(htmlContent.includes('</style>'), 'Should have closing style tag');
    });

    it('should use CSS custom properties', function() {
      assert.ok(htmlContent.includes('--bg'), 'Should define --bg color variable');
      assert.ok(htmlContent.includes('--accent'), 'Should define --accent color variable');
      assert.ok(htmlContent.includes('--green'), 'Should define --green color variable');
    });

    it('should have responsive design', function() {
      assert.ok(htmlContent.includes('@media'), 'Should have media queries for responsiveness');
    });

    it('should have flexbox layout', function() {
      assert.ok(htmlContent.includes('display: flex') || htmlContent.includes('display:flex'), 'Should use flexbox');
    });

    it('should have grid layout', function() {
      assert.ok(htmlContent.includes('grid-template-columns'), 'Should use CSS grid');
    });

    it('should use valid HTML5 void element syntax', function() {
      assert.ok(htmlContent.includes('<link rel="preconnect"'), 'Link should use HTML5 syntax');
      assert.ok(htmlContent.includes('<img'), 'Image should use HTML5 syntax');
    });

    it('should have note-muted CSS class for error messages', function() {
      assert.ok(htmlContent.includes('.note-muted'), 'Should define note-muted CSS class for muted messages');
    });
  });

  describe('Internationalization', function() {
    it('should have locale file structure', function() {
      assert.ok(fs.existsSync(path.join(rootDir, 'locales', 'en.json')),
        'Should have locales/en.json file');
    });

    it('should have English locale strings', function() {
      const locale = JSON.parse(fs.readFileSync(path.join(rootDir, 'locales', 'en.json'), 'utf8'));
      assert.strictEqual(locale.appName, 'ZeroDev LLC Software Store',
        'Should have appName in English locale');
      assert.strictEqual(locale.copyright, '© 2026 ZeroDev LLC',
        'Should have copyright in English locale');
    });
  });

  describe('Files Exist', function() {
    const requiredFiles = [
      'config.json',
      'index.html',
      'README.md',
      'LICENSE',
      'CONTRIBUTING.md',
      'CNAME',
    ];

    for (const file of requiredFiles) {
      it(`should have ${file}`, function() {
        assert.ok(fs.existsSync(path.join(rootDir, file)), `${file} should exist`);
      });
    }
  });

  describe('Security', function() {
    it('should use HTTPS for external resource links', function() {
      assert.ok(htmlContent.includes('href="https://raw.githubusercontent.com"'),
        'External resource links should use HTTPS');
    });

    it('should have rel="noopener" on all external links', function() {
      const targetBlankCount = countMatches(/target="_blank"/g);
      const noopenerCount = countMatches(/rel="noopener"/g);
      assert.strictEqual(targetBlankCount, noopenerCount,
        'All links with target="_blank" should have rel="noopener"');
    });

    it('should have referrerpolicy="no-referrer" on all external links', function() {
      const targetBlankCount = countMatches(/target="_blank"/g);
      const referrerPolicyCount = countMatches(/referrerpolicy="no-referrer"/g);
      assert.strictEqual(targetBlankCount, referrerPolicyCount,
        'All links with target="_blank" should have referrerpolicy="no-referrer"');
    });

    it('should have Content-Security-Policy meta tag', function() {
      assert.ok(htmlContent.includes('http-equiv="Content-Security-Policy"'),
        'Should have Content-Security-Policy meta tag');
      assert.ok(htmlContent.includes("default-src 'self'"),
        'CSP should include default-src directive');
      assert.ok(htmlContent.includes("connect-src 'self' https://api.github.com"),
        'CSP should allow GitHub API connections');
    });

    it('should have crossorigin="anonymous" on external images', function() {
      assert.ok(htmlContent.includes('crossorigin="anonymous"'),
        'External images should have crossorigin="anonymous"');
    });

    it('should not have inline event handlers', function() {
      assert.ok(!htmlContent.includes('onclick=') && !htmlContent.includes('onload=') &&
            !htmlContent.includes('onerror='), 'Should not have inline event handlers');
    });

    it('should not use inline styles for hiding elements', function() {
      assert.ok(!htmlContent.includes('style="display: none"'),
        'Should not use inline display:none for hiding content (use sr-only instead)');
    });

    it('should not use inline styles for muted text', function() {
      assert.ok(!htmlContent.includes('style="color:var(--muted)"'),
        'Should not use inline style for muted text (use note-muted class)');
    });
  });

  describe('package.json', function() {
    it('should have required scripts', function() {
      assert.ok(pkg.scripts, 'Should have scripts section');
      assert.ok(pkg.scripts.test, 'Should have test script');
      assert.ok(pkg.scripts['lint:html'], 'Should have lint:html script');
      assert.ok(pkg.scripts['test:lint'], 'Should have test:lint script for CI');
    });

    it('should have dev dependencies', function() {
      assert.ok(pkg.devDependencies, 'Should have devDependencies');
      assert.ok(pkg.devDependencies.mocha, 'Should have mocha as dev dependency');
      assert.ok(pkg.devDependencies.eslint, 'Should have eslint as dev dependency');
      assert.ok(pkg.devDependencies.prettier, 'Should have prettier as dev dependency');
      assert.ok(pkg.devDependencies['html-validate'], 'Should have html-validate as dev dependency');
    });

    it('should be marked as private', function() {
      assert.strictEqual(pkg.private, true, 'Package should be marked as private');
    });

    it('should have ES module type configured', function() {
      assert.strictEqual(pkg.type, 'module', 'Package should be ES module type');
    });
  });

  describe('CI Workflow', function() {
    let ciYaml;

    before(function() {
      ciYaml = fs.readFileSync(path.join(rootDir, '.github/workflows/ci.yml'), 'utf8');
    });

    it('should have quality job with lint and test steps', function() {
      assert.ok(ciYaml.includes('quality:'), 'Should have quality job');
      assert.ok(ciYaml.includes('npm test'), 'Should run npm test');
    });

    it('should have link-check job', function() {
      assert.ok(ciYaml.includes('link-check:'), 'Should have link-check job');
    });

    it('should have performance budget check', function() {
      assert.ok(ciYaml.includes('Performance budget check'), 'Should have performance budget check step');
      assert.ok(ciYaml.includes('RAW_SIZE'), 'Should track raw file size');
      assert.ok(ciYaml.includes('GZ_SIZE'), 'Should track gzipped file size');
      assert.ok(ciYaml.includes('100000'), 'Should have 100KB raw size threshold');
      assert.ok(ciYaml.includes('25000'), 'Should have 25KB gzipped size threshold');
    });

    it('should validate HTML and check for placeholders', function() {
      assert.ok(ciYaml.includes('html-validate'), 'Should run html-validate');
      assert.ok(ciYaml.includes('REPLACE_WITH_YOUR'), 'Should check for placeholder content');
    });

    it('should use Node.js 20', function() {
      assert.ok(ciYaml.includes('node-version'), 'Should specify Node version');
      assert.ok(ciYaml.includes("'20'"), 'Should use Node 20');
    });
  });
});
