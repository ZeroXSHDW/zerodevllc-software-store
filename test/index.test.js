const assert = require('assert');

// Test suite for ZeroDev LLC Software Store
describe('ZeroDev LLC Store', function() {
  
  describe('Configuration', function() {
    it('should have STRIPE_LINK configured', function() {
      const config = require('../config.json');
      assert.ok(config.STRIPE_LINK, 'STRIPE_LINK should be defined');
      assert.ok(config.STRIPE_LINK.startsWith('https://buy.stripe.com/'), 'STRIPE_LINK should be a Stripe checkout URL');
    });

    it('should have GITHUB_USER configured', function() {
      const config = require('../config.json');
      assert.ok(config.GITHUB_USER, 'GITHUB_USER should be defined');
    });
  });

  describe('URL Validation', function() {
    it('should validate Stripe links are not placeholders', function() {
      const config = require('../config.json');
      const isPlaceholder = config.STRIPE_LINK.includes('REPLACE_WITH_YOUR') || 
                            config.STRIPE_LINK === 'https://buy.stripe.com/REPLACE_WITH_YOUR_PAYMENT_LINK';
      assert.strictEqual(isPlaceholder, false, 'Stripe link should not be a placeholder');
    });
  });
});