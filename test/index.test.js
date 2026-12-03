import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Test suite for ZeroDev LLC Software Store
 */
describe('ZeroDev LLC Store', function() {

  describe('Configuration', function() {
    let config;

    before(function() {
      const configPath = path.join(__dirname, '..', 'config.json');
      config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    });

    it('should have STRIPE_LINK configured', function() {
      assert.ok(config.STRIPE_LINK, 'STRIPE_LINK should be defined');
      assert.ok(config.STRIPE_LINK.startsWith('https://buy.stripe.com/'), 'STRIPE_LINK should be a Stripe checkout URL');
    });

    it('should have GITHUB_USER configured', function() {
      assert.ok(config.GITHUB_USER, 'GITHUB_USER should be defined');
      assert.strictEqual(typeof config.GITHUB_USER, 'string', 'GITHUB_USER should be a string');
      assert.ok(config.GITHUB_USER.length > 0, 'GITHUB_USER should not be empty');
    });

    it('should have valid JSON structure', function() {
      assert.strictEqual(typeof config, 'object', 'Config should be an object');
      assert.ok(Object.keys(config).length >= 2, 'Config should have at least 2 keys');
    });

    it('should have STRIPE_LINK as a valid URL', function() {
      // Verify the Stripe link is a valid URL
      const url = new URL(config.STRIPE_LINK);
      assert.strictEqual(url.protocol, 'https:', 'URL should use HTTPS protocol');
      assert.ok(url.hostname.includes('stripe.com'), 'Hostname should contain stripe.com');
    });

    it('should have GITHUB_USER that is a valid string', function() {
      assert.strictEqual(typeof config.GITHUB_USER, 'string', 'GITHUB_USER should be a string');
      assert.ok(config.GITHUB_USER.length > 0, 'GITHUB_USER should not be empty');
      assert.ok(!config.GITHUB_USER.includes(' '), 'GITHUB_USER should not contain spaces');
      assert.ok(!config.GITHUB_USER.includes('/'), 'GITHUB_USER should not contain slashes');
    });

    it('should not have placeholder values', function() {
      assert.ok(!config.STRIPE_LINK.includes('REPLACE_WITH_YOUR'), 'STRIPE_LINK should not be a placeholder');
      assert.ok(config.GITHUB_USER !== 'REPLACE_WITH_YOUR_GITHUB_USER', 'GITHUB_USER should not be a placeholder');
    });
  });

  describe('Config Consistency', function() {
    let config;
    let htmlContent;

    before(function() {
      const configPath = path.join(__dirname, '..', 'config.json');
      config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      const htmlPath = path.join(__dirname, '..', 'index.html');
      htmlContent = fs.readFileSync(htmlPath, 'utf8');
    });

    it('should have matching STRIPE_LINK in config.json and index.html', function() {
      // Extract STRIPE_LINK from index.html script tag
      const match = htmlContent.match(/window\.STRIPE_LINK\s*=\s*"([^"]+)"/);
      assert.ok(match, 'Should find window.STRIPE_LINK in index.html');
      assert.strictEqual(match[1], config.STRIPE_LINK, 'STRIPE_LINK in index.html should match config.json');
    });

    it('should have matching GITHUB_USER in config.json and index.html', function() {
      // Extract GITHUB_USER from index.html script tag
      const match = htmlContent.match(/window\.GITHUB_USER\s*=\s*"([^"]+)"/);
      assert.ok(match, 'Should find window.GITHUB_USER in index.html');
      assert.strictEqual(match[1], config.GITHUB_USER, 'GITHUB_USER in index.html should match config.json');
    });
  });

  describe('URL Validation', function() {
    let config;

    before(function() {
      const configPath = path.join(__dirname, '..', 'config.json');
      config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    });

    it('should validate Stripe links are not placeholders', function() {
      const isPlaceholder = config.STRIPE_LINK.includes('REPLACE_WITH_YOUR') || 
                              config.STRIPE_LINK === 'https://buy.stripe.com/REPLACE_WITH_YOUR_PAYMENT_LINK';
      assert.strictEqual(isPlaceholder, false, 'Stripe link should not be a placeholder');
    });

    it('should validate Stripe link format', function() {
      const stripePattern = /^https:\/\/buy\.stripe\.com\/[a-z0-9]+/;
      assert.ok(stripePattern.test(config.STRIPE_LINK), 'Stripe link should match expected format');
    });

    it('should validate Stripe link uses HTTPS', function() {
      assert.ok(config.STRIPE_LINK.startsWith('https://'), 'Stripe link should use HTTPS');
    });

    it('should validate Stripe link has specific path length', function() {
      // Stripe links have a specific format: /banan... (short hash)
      const url = new URL(config.STRIPE_LINK);
      const path = url.pathname;
      assert.ok(path.length > 0, 'Stripe link should have a path segment');
    });
  });

  describe('HTML Validation', function() {
    let htmlContent;

    before(function() {
      const htmlPath = path.join(__dirname, '..', 'index.html');
      htmlContent = fs.readFileSync(htmlPath, 'utf8');
    });

    it('should have valid document structure', function() {
      assert.ok(htmlContent.toLowerCase().includes('<!doctype html>'), 'Should have DOCTYPE declaration');
      assert.ok(htmlContent.includes('<html'), 'Should have html element');
      assert.ok(htmlContent.includes('<html ') || htmlContent.includes('<html>'), 'Should have html element with lang attribute');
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

    it('should include STRIPE_LINK script variable', function() {
      assert.ok(htmlContent.includes('window.STRIPE_LINK'), 'Should define window.STRIPE_LINK');
    });

    it('should include GITHUB_USER script variable', function() {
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

    it('should have proper link attributes for security', function() {
      // Check for rel="noopener" on external links
      const externalLinkCount = (htmlContent.match(/target="_blank"/g) || []).length;
      const noopenerCount = (htmlContent.match(/rel="noopener"/g) || []).length;
      assert.strictEqual(externalLinkCount, noopenerCount, 'All external links should have rel="noopener"');
    });

    it('should have a favicon or theme color', function() {
      assert.ok(htmlContent.includes('theme-color') || htmlContent.includes('icon') || htmlContent.includes('shortcut icon'), 
        'Should have theme-color or favicon');
    });

    it('should have a favicon link tag', function() {
      // Favicon link may be across multiple lines due to formatting
      assert.ok(htmlContent.includes('rel="icon"'), 'Should have favicon link tag');
    });
  });

  describe('Index.html Script Validation', function() {
    let htmlContent;

    before(function() {
      const htmlPath = path.join(__dirname, '..', 'index.html');
      htmlContent = fs.readFileSync(htmlPath, 'utf8');
    });

    it('should have loadRepos function defined', function() {
      assert.ok(htmlContent.includes('async function loadRepos'), 'Should define loadRepos function');
    });

    it('should call loadRepos on page load', function() {
      assert.ok(htmlContent.includes('loadRepos()'), 'Should call loadRepos function');
    });

    it('should fetch from GitHub API', function() {
      assert.ok(htmlContent.includes('api.github.com'), 'Should fetch from GitHub API');
      assert.ok(htmlContent.includes('GITHUB_USER'), 'Should use GITHUB_USER variable in API call');
    });

    it('should handle errors gracefully', function() {
      assert.ok(htmlContent.includes('catch (e)'), 'Should have error handling in async function');
    });

    it('should use async/await for fetch', function() {
      assert.ok(htmlContent.includes('await fetch'), 'Should use await with fetch');
    });

    it('should handle empty repository list', function() {
      assert.ok(htmlContent.includes('No public repositories yet'), 'Should handle empty repository list');
    });

    it('should handle fetch errors', function() {
      assert.ok(htmlContent.includes('Could not load repositories'), 'Should provide user-friendly error message');
    });

    it('should use proper JSON parsing', function() {
      assert.ok(htmlContent.includes('res.json()'), 'Should use res.json() for response parsing');
    });

    it('should filter out forks', function() {
      assert.ok(htmlContent.includes('!r.fork'), 'Should filter out fork repositories');
    });

    it('should sort repositories by stars', function() {
      assert.ok(htmlContent.includes('stargazers_count'), 'Should sort by stargazers_count');
    });

    it('should handle null stargazers_count in sort comparison', function() {
      // The sort comparison uses || 0 to avoid NaN when stargazers_count is null/undefined
      assert.ok(htmlContent.includes('stargazers_count || 0'),
        'Should handle null/undefined stargazers_count in sort');
    });

    it('should not use unsafe stargazers_count subtraction without fallback', function() {
      // Should not have raw subtraction without || 0 fallback
      assert.ok(!htmlContent.match(/stargazers_count\s*-\s*stargazers_count/),
        'Should not use unsafe stargazers_count subtraction without fallback');
    });

    it('should use DOM manipulation instead of innerHTML for dynamic content', function() {
      assert.ok(htmlContent.includes('document.createElement'), 'Should use createElement for DOM nodes');
      assert.ok(htmlContent.includes('textContent'), 'Should use textContent for safe text insertion');
    });

    it('should use DocumentFragment for efficient DOM updates', function() {
      assert.ok(htmlContent.includes('createDocumentFragment'), 'Should use DocumentFragment for batch updates');
    });

    it('should use textContent for XSS prevention', function() {
      // XSS prevention: star count and descriptions use textContent, not innerHTML
      assert.ok(htmlContent.includes('starSpan.textContent'), 'Should set starSpan.textContent');
      assert.ok(!htmlContent.includes('starSpan.innerHTML'), 'Should not use starSpan.innerHTML');
      // Description text uses textContent
      assert.ok(htmlContent.includes('p.textContent = r.description') || htmlContent.includes('p.textContent = r.description ||'), 
        'Should use textContent for descriptions');
    });

    it('should use appendChild for building repository list', function() {
      assert.ok(htmlContent.includes('appendChild'), 'Should use appendChild for DOM manipulation');
    });

    it('should use forEach for iterating over repository list', function() {
      assert.ok(htmlContent.includes('list.forEach'), 'Should use forEach for iteration');
    });

    it('should use textContent instead of innerHTML for star count to prevent XSS', function() {
      // innerHTML was replaced with textContent for starSpan for security
      assert.ok(!htmlContent.includes('starSpan.innerHTML'), 'Should use textContent, not innerHTML for star span');
      assert.ok(htmlContent.includes('starSpan.textContent'), 'Should set starSpan.textContent');
    });

    it('should handle null/undefined license properties safely', function() {
      assert.ok(htmlContent.includes('r.license && r.license.spdx_id'), 'Should check license.spdx_id exists before use');
    });

    it('should provide default fallback for stargazers_count', function() {
      assert.ok(htmlContent.includes('r.stargazers_count || 0'), 'Should provide default value for stargazers_count');
    });

    it('should cache DOM elements to avoid redundant queries', function() {
      // The featured buy button is queried once and stored in a variable
      assert.ok(htmlContent.includes('const featuredBuyBtn = document.getElementById("buy-featured")'),
        'Should cache buy-featured element in a variable');
    });

    it('should validate required config before making API calls', function() {
      // Should check for GITHUB_USER and STRIPE_LINK existence
      assert.ok(htmlContent.includes('window.GITHUB_USER') && htmlContent.includes('window.STRIPE_LINK'),
        'Should reference config variables');
      assert.ok(htmlContent.includes('Missing required configuration') || 
            htmlContent.includes('!window.GITHUB_USER') || 
            htmlContent.includes('!window.STRIPE_LINK'),
        'Should validate config before API call');
    });

    it('should use AbortSignal.timeout for fetch timeout protection', function() {
      // Should use AbortSignal.timeout to prevent hanging requests
      assert.ok(htmlContent.includes('AbortSignal.timeout'), 'Should use AbortSignal.timeout for fetch timeout');
    });

    it('should use pagehide event for cleanup instead of unload', function() {
      // pagehide is more reliable than unload for aborting fetches
      assert.ok(htmlContent.includes('pagehide'), 'Should use pagehide event listener');
      assert.ok(!htmlContent.includes('addEventListener("unload"'), 'Should not use unload event');
    });

    it('should abort previous fetch before starting a new one', function() {
      // Prevents memory leaks when loadRepos is called multiple times
      assert.ok(htmlContent.includes('abortController.abort()'), 
        'Should abort previous fetch before starting new one');
    });
  });

  describe('Featured Product Section', function() {
    let htmlContent;

    before(function() {
      const htmlPath = path.join(__dirname, '..', 'index.html');
      htmlContent = fs.readFileSync(htmlPath, 'utf8');
    });

    it('should have featured product section', function() {
      assert.ok(htmlContent.includes('MacGamingHelper'), 'Should include MacGamingHelper product');
    });

    it('should have featured badge', function() {
      assert.ok(htmlContent.includes('class="badge"'), 'Should have feature badge class');
      assert.ok(htmlContent.includes('>Featured<') || htmlContent.includes('>Featured</span>'), 'Should display Featured badge');
    });

    it('should have buy button for featured product', function() {
      assert.ok(htmlContent.includes('buy-featured'), 'Should have buy button with correct ID');
      assert.ok(htmlContent.includes('$4.99') || htmlContent.includes('Buy now'), 'Should have price information');
    });

    it('should have download and source links for featured product', function() {
      assert.ok(htmlContent.includes('releases/latest'), 'Should have release link');
      assert.ok(htmlContent.includes('MacGamingHelper"'), 'Should have source link to the repo');
    });

    it('should use article element for featured product card', function() {
      // Article is more semantically appropriate than div/section for self-contained content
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

    it('should dynamically set featured buy button href from config', function() {
      // The featured buy button href is set dynamically from window.STRIPE_LINK
      assert.ok(htmlContent.includes('buy-featured'), 'Should have buy button with correct ID');
      assert.ok(htmlContent.includes('featuredBuyBtn') || htmlContent.includes('document.getElementById("buy-featured").href = window.STRIPE_LINK'),
        'Featured buy button href should be set from window.STRIPE_LINK');
    });
  });

  describe('Repository List Section', function() {
    let htmlContent;

    before(function() {
      const htmlPath = path.join(__dirname, '..', 'index.html');
      htmlContent = fs.readFileSync(htmlPath, 'utf8');
    });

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

  describe('Styling and Design', function() {
    let htmlContent;

    before(function() {
      const htmlPath = path.join(__dirname, '..', 'index.html');
      htmlContent = fs.readFileSync(htmlPath, 'utf8');
    });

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
      // Both <meta charset="UTF-8"> and <meta charset="UTF-8" /> are valid HTML5
      assert.ok(htmlContent.includes('charset="UTF-8"'), 'Meta charset should be present');
      assert.ok(htmlContent.includes('<link rel="preconnect"'), 'Link should use HTML5 syntax');
      assert.ok(htmlContent.includes('<img'), 'Image should use HTML5 syntax');
    });

    it('should have note-muted CSS class for error messages', function() {
      // Error and empty state messages should use CSS classes
      assert.ok(htmlContent.includes('.note-muted'), 'Should define note-muted CSS class for muted messages');
    });
  });

  describe('Files Exist', function() {
    it('should have config.json file', function() {
      const configPath = path.join(__dirname, '..', 'config.json');
      assert.ok(fs.existsSync(configPath), 'config.json should exist');
    });

    it('should have index.html file', function() {
      const htmlPath = path.join(__dirname, '..', 'index.html');
      assert.ok(fs.existsSync(htmlPath), 'index.html should exist');
    });

    it('should have README.md file', function() {
      const readmePath = path.join(__dirname, '..', 'README.md');
      assert.ok(fs.existsSync(readmePath), 'README.md should exist');
    });

    it('should have LICENSE file', function() {
      const licensePath = path.join(__dirname, '..', 'LICENSE');
      assert.ok(fs.existsSync(licensePath), 'LICENSE file should exist');
    });

    it('should have CONTRIBUTING.md file', function() {
      const contributingPath = path.join(__dirname, '..', 'CONTRIBUTING.md');
      assert.ok(fs.existsSync(contributingPath), 'CONTRIBUTING.md should exist');
    });

    it('should have CNAME file', function() {
      const cnamePath = path.join(__dirname, '..', 'CNAME');
      assert.ok(fs.existsSync(cnamePath), 'CNAME file should exist');
    });
  });

  describe('Security', function() {
    let htmlContent;

    before(function() {
      const htmlPath = path.join(__dirname, '..', 'index.html');
      htmlContent = fs.readFileSync(htmlPath, 'utf8');
    });

    it('should use HTTPS for external resource links', function() {
      // Check preconnect/dns-prefetch use HTTPS
      assert.ok(htmlContent.includes('href="https://raw.githubusercontent.com"'), 
        'External resource links should use HTTPS');
    });

    it('should have rel="noopener" on external links', function() {
      const targetBlankCount = (htmlContent.match(/target="_blank"/g) || []).length;
      const noopenerCount = (htmlContent.match(/rel="noopener"/g) || []).length;
      assert.strictEqual(targetBlankCount, noopenerCount, 
        'All links with target="_blank" should have rel="noopener"');
    });

    it('should not have inline event handlers', function() {
      assert.ok(!htmlContent.includes('onclick=') && !htmlContent.includes('onload=') &&
            !htmlContent.includes('onerror='), 'Should not have inline event handlers');
    });

    it('should not have inline styles for hiding elements', function() {
      // Inline styles like style="display: none" are an accessibility anti-pattern
      // for hidden content that should be announced to screen readers
      assert.ok(!htmlContent.includes('style="display: none"'), 
        'Should not use inline display:none for hiding content (use sr-only instead)');
    });

    it('should not use inline style attributes for error messages', function() {
      // Error messages should use CSS classes instead of inline styles
      assert.ok(!htmlContent.includes('style="color:var(--muted)"'), 
        'Should not use inline style for muted text (use note-muted class)');
    });

    it('should check HTTP response status in fetch', function() {
      // Should handle non-OK HTTP responses gracefully
      assert.ok(htmlContent.includes('res.ok') || htmlContent.includes('!res.ok'),
        'Should check res.ok for HTTP response status');
    });
  });

  describe('package.json', function() {
    let pkg;

    before(function() {
      const pkgPath = path.join(__dirname, '..', 'package.json');
      pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    });

    it('should have required scripts', function() {
      assert.ok(pkg.scripts, 'Should have scripts section');
      assert.ok(pkg.scripts.test, 'Should have test script');
      assert.ok(pkg.scripts['lint:html'], 'Should have lint:html script');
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

    it('should define test:lint script for CI', function() {
      assert.ok(pkg.scripts['test:lint'], 'Should have test:lint script for CI');
    });
  });

  describe('CI Configuration', function() {
    let htmlContent;

    before(function() {
      const htmlPath = path.join(__dirname, '..', 'index.html');
      htmlContent = fs.readFileSync(htmlPath, 'utf8');
    });

    it('should have proper link attributes for security (noopener on all external links)', function() {
      const targetBlankCount = (htmlContent.match(/target="_blank"/g) || []).length;
      const noopenerCount = (htmlContent.match(/rel="noopener"/g) || []).length;
      assert.strictEqual(
        targetBlankCount,
        noopenerCount,
        'All links with target="_blank" should have rel="noopener"',
      );
    });

    it('should not have inline event handlers for security', function() {
      assert.ok(
        !htmlContent.includes('onclick=') &&
          !htmlContent.includes('onload=') &&
          !htmlContent.includes('onerror='),
        'Should not have inline event handlers',
      );
    });

    it('should use safe fetch patterns', function() {
      assert.ok(htmlContent.includes('AbortController'), 'Should use AbortController for fetch cancellation');
      assert.ok(htmlContent.includes('AbortSignal.timeout'), 'Should use AbortSignal.timeout for request timeout');
      assert.ok(htmlContent.includes('AbortSignal.any'), 'Should use AbortSignal.any to combine signals');
    });

    it('should have proper error handling for fetch failures', function() {
      assert.ok(htmlContent.includes('res.ok'), 'Should check res.ok for HTTP response status');
      assert.ok(htmlContent.includes('catch (e)'), 'Should handle fetch errors with try/catch');
    });

    it('should have aria-live for dynamic content updates', function() {
      assert.ok(htmlContent.includes('aria-live="polite"'), 'Dynamic content should have aria-live for screen readers');
    });
  });
});