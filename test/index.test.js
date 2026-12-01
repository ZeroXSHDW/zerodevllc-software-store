const assert = require('assert');
const fs = require('fs');
const path = require('path');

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
  });

  describe('HTML Validation', function() {
    let htmlContent;

    before(function() {
      const htmlPath = path.join(__dirname, '..', 'index.html');
      htmlContent = fs.readFileSync(htmlPath, 'utf8');
    });

    it('should have valid document structure', function() {
      assert.ok(htmlContent.includes('<!DOCTYPE html>'), 'Should have DOCTYPE declaration');
      assert.ok(htmlContent.includes('<html'), 'Should have html element');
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
  });
});
