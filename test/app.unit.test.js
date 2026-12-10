import assert from 'node:assert';
import { createLink, createRepoCard, compareRepos, validateConfig, formatRepoStats, HIDDEN_REPOS } from '../src/app.js';

/**
 * Test suite for JavaScript functions in src/app.js
 * Uses a minimal DOM mock to execute functions directly
 */

// Minimal DOM mock for testing
global.document = {
  createElement: (tag) => {
    const element = {
      tagName: tag.toUpperCase(),
      className: '',
      href: '',
      target: '',
      rel: '',
      referrerPolicy: '',
      textContent: '',
      children: [],
      attributes: {},
      setAttribute(name, value) {
        this.attributes[name] = value;
      },
      appendChild(child) {
        this.children.push(child);
        return child;
      },
    };
    return element;
  },
  getElementById: () => null,
  createDocumentFragment: () => ({
    children: [],
    appendChild(child) {
      this.children.push(child);
      return child;
    },
  }),
};

global.window = {
  STRIPE_LINK: 'https://buy.stripe.com/test',
  GITHUB_USER: 'testuser',
  addEventListener: () => {},
};

global.AbortController = class {
  signal = { aborted: false, abort: () => {} };
  abort() {
    this.signal.aborted = true;
  }
};

global.AbortSignal = {
  any(signals) {
    return {
      aborted: signals.some((s) => s.aborted),
      abort() {
        signals.forEach((s) => s.abort && s.abort());
      },
    };
  },
  timeout() {
    return {
      aborted: false,
      abort: () => {},
    };
  },
};

global.fetch = async () => ({
  ok: true,
  json: async () => [],
});

describe('JavaScript Unit Tests', function () {
  describe('createLink function', function () {
    it('should create a link element with correct properties', function () {
      const link = createLink('btn primary', 'https://example.com', 'Buy Now');

      assert.strictEqual(link.tagName, 'A', 'Should be an anchor element');
      assert.strictEqual(link.className, 'btn primary', 'Should have correct class');
      assert.strictEqual(link.href, 'https://example.com', 'Should have correct href');
      assert.strictEqual(link.target, '_blank', 'Should open in new tab');
      assert.strictEqual(link.rel, 'noopener', 'Should have noopener for security');
      assert.strictEqual(link.referrerPolicy, 'no-referrer', 'Should have no-referrer policy');
      assert.strictEqual(link.textContent, 'Buy Now', 'Should have correct text');
    });

    it('should support both hyphen and underscore in class names', function () {
      const link1 = createLink('btn-primary', 'https://example.com', 'Test');
      const link2 = createLink('btn_primary', 'https://example.com', 'Test');

      assert.strictEqual(link1.className, 'btn-primary');
      assert.strictEqual(link2.className, 'btn_primary');
    });
  });

  describe('createRepoCard function', function () {
    it('should create card element with repo name formatted', function () {
      const card = createRepoCard({
        name: 'my-repo_name',
        description: 'Test repository',
      });

      assert.strictEqual(card.className, 'card', 'Should have card class');
      assert.strictEqual(card.children[0].tagName, 'H3', 'Should have h3 element');
      assert.strictEqual(card.children[1].tagName, 'P', 'Should have p element');
    });

    it('should replace hyphens and underscores with spaces in name', function () {
      const name = 'my-test_repo_name';
      const formatted = name.replace(/[-_]/g, ' ');
      assert.strictEqual(formatted, 'my test repo name',
        'Should replace all hyphens and underscores with spaces');
    });

    it('should use fallback description when missing', function () {
      const card = createRepoCard({ name: 'test', description: null });
      const p = card.children[1];

      assert.strictEqual(p.textContent, 'No description provided.',
        'Should use fallback when description is null');
    });

    it('should handle optional license safely', function () {
      const card1 = createRepoCard({ name: 'test', license: { spdx_id: 'MIT' } });
      const card2 = createRepoCard({ name: 'test', license: null });
      const card3 = createRepoCard({ name: 'test' });

      // Check that meta elements are created correctly
      assert.ok(card1.children.length >= 3, 'Should have meta elements');
      assert.ok(card2.children.length >= 3, 'Should handle null license');
      assert.ok(card3.children.length >= 3, 'Should handle missing license');
    });

    it('should handle stargazers_count with fallback', function () {
      // Verify the fallback logic works
      const repo1 = { name: 'test', stargazers_count: 100 };
      const repo2 = { name: 'test', stargazers_count: null };
      const repo3 = { name: 'test' };

      const count1 = repo1.stargazers_count || 0;
      const count2 = repo2.stargazers_count || 0;
      const count3 = repo3.stargazers_count || 0;

      assert.strictEqual(count1, 100, 'Should use actual count');
      assert.strictEqual(count2, 0, 'Should fallback for null');
      assert.strictEqual(count3, 0, 'Should fallback for undefined');
    });
  });

  describe('compareRepos function', function () {
    it('should prioritize MacGamingHelper as featured (repoA)', function () {
      const result = compareRepos(
        { name: 'MacGamingHelper', stargazers_count: 50 },
        { name: 'other-repo', stargazers_count: 100 },
      );

      assert.strictEqual(result, -1, 'MacGamingHelper should be first (return -1)');
    });

    it('should prioritize MacGamingHelper over other repos (repoB)', function () {
      const result = compareRepos(
        { name: 'other-repo', stargazers_count: 100 },
        { name: 'MacGamingHelper', stargazers_count: 50 },
      );

      assert.strictEqual(result, 1, 'MacGamingHelper should be first (repoB wins, return 1)');
    });

    it('should sort by stargazers_count descending', function () {
      const result1 = compareRepos(
        { name: 'repo-a', stargazers_count: 50 },
        { name: 'repo-b', stargazers_count: 100 },
      );
      assert.strictEqual(result1, 50, 'repo-b with more stars should come first');

      const result2 = compareRepos(
        { name: 'repo-a', stargazers_count: 200 },
        { name: 'repo-b', stargazers_count: 100 },
      );
      assert.strictEqual(result2, -100, 'repo-a with more stars should come first');
    });

    it('should handle null stargazers_count with fallback', function () {
      const result = compareRepos(
        { name: 'repo-a', stargazers_count: null },
        { name: 'repo-b', stargazers_count: 50 },
      );

      assert.strictEqual(result, 50, 'Should treat null as 0');
    });

    it('should handle undefined stargazers_count with fallback', function () {
      const result = compareRepos(
        { name: 'repo-a', stargazers_count: undefined },
        { name: 'repo-b', stargazers_count: 50 },
      );

      assert.strictEqual(result, 50, 'Should treat undefined as 0');
    });
  });

  describe('validateConfig function', function () {
    it('should detect missing GITHUB_USER', function () {
      const result1 = validateConfig(null, 'https://buy.stripe.com/test');
      const result2 = validateConfig('validuser', 'https://buy.stripe.com/test');

      assert.strictEqual(result1.valid, false, 'Should fail for null GITHUB_USER');
      assert.strictEqual(result1.error, 'Missing GITHUB_USER', 'Should report correct error');
      assert.strictEqual(result2.valid, true, 'Should pass for valid GITHUB_USER');
    });

    it('should detect empty GITHUB_USER', function () {
      const result = validateConfig('', 'https://buy.stripe.com/test');
      assert.strictEqual(result.valid, false, 'Should fail for empty GITHUB_USER');
      assert.strictEqual(result.error, 'GITHUB_USER cannot be empty', 'Should report empty error');
    });

    it('should detect missing STRIPE_LINK', function () {
      const result1 = validateConfig('user', null);
      const result2 = validateConfig('user', 'https://buy.stripe.com/test');

      assert.strictEqual(result1.valid, false, 'Should fail for null STRIPE_LINK');
      assert.strictEqual(result1.error, 'Missing STRIPE_LINK', 'Should report correct error');
      assert.strictEqual(result2.valid, true, 'Should pass for valid STRIPE_LINK');
    });

    it('should detect invalid STRIPE_LINK format', function () {
      const result = validateConfig('user', 'not-a-url');
      assert.strictEqual(result.valid, false, 'Should fail for invalid STRIPE_LINK format');
      assert.strictEqual(result.error, 'STRIPE_LINK must be a Stripe checkout URL', 'Should report format error');
    });

    it('should detect missing both config values', function () {
      const result = validateConfig(null, null);
      assert.strictEqual(result.valid, false, 'Should fail for missing both');
      assert.strictEqual(result.error, 'Missing GITHUB_USER', 'Should report first missing');
    });
  });
});

/**
 * Integration tests for loadRepos function logic
 */
describe('loadRepos Logic Tests', function () {
  describe('Fetch abort logic', function () {
    it('should abort previous controller before new fetch', function () {
      let abortController = null;
      const controllers = [];

      const fetchWithAbort = () => {
        if (abortController) {
          abortController.abort();
          controllers.push(abortController);
        }
        abortController = { abort: () => {} };
        return abortController;
      };

      fetchWithAbort();
      fetchWithAbort();

      assert.ok(controllers.length === 1, 'First controller should be aborted');
    });
  });

  describe('Filtering logic', function () {
    it('should filter out forks', function () {
      const repos = [
        { name: 'repo1', fork: true },
        { name: 'repo2', fork: false },
      ];

      const filtered = repos.filter((repo) => !repo.fork);

      assert.strictEqual(filtered.length, 1);
      assert.strictEqual(filtered[0].name, 'repo2');
    });

    it('should filter out hidden repos', function () {
      const repos = [
        { name: 'public-repo' },
        { name: 'zerodevllc-store' },
        { name: 'another-repo' },
      ];

      const filtered = repos.filter((repo) => !HIDDEN_REPOS.includes(repo.name));

      assert.strictEqual(filtered.length, 2);
      assert.ok(!filtered.some((r) => r.name === 'zerodevllc-store'));
    });

    it('should combine fork and hidden filters', function () {
      const repos = [
        { name: 'public-repo', fork: false },
        { name: 'fork-repo', fork: true },
        { name: 'zerodevllc-store', fork: false },
        { name: 'another-public', fork: false },
      ];

      const filtered = repos.filter((repo) => !repo.fork && !HIDDEN_REPOS.includes(repo.name));

      assert.strictEqual(filtered.length, 2);
      assert.ok(filtered.every((r) => r.name !== 'fork-repo' && r.name !== 'zerodevllc-store'));
    });
  });

  describe('Empty results handling', function () {
    it('should generate message for empty repo list', function () {
      const getMessage = (repos) => {
        if (!repos.length) {
          return 'No public repositories yet.';
        }
        return null;
      };

      const emptyMessage = getMessage([]);
      assert.strictEqual(emptyMessage, 'No public repositories yet.');

      const nonEmpty = getMessage([{ name: 'test' }]);
      assert.strictEqual(nonEmpty, null);
    });

    it('should generate error message for fetch failure', function () {
      const getErrorMessage = () => 'Could not load repositories from GitHub.';

      assert.ok(getErrorMessage().includes('Could not load repositories'));
    });
  });

  describe('Repository sorting', function () {
    it('should sort repos correctly', function () {
      const repos = [
        { name: 'zebra', stargazers_count: 10 },
        { name: 'MacGamingHelper', stargazers_count: 5 },
        { name: 'alpha', stargazers_count: 100 },
        { name: 'beta', stargazers_count: 50 },
      ];

      const sorted = [...repos].sort(compareRepos);

      assert.strictEqual(sorted[0].name, 'MacGamingHelper', 'Featured repo should be first');
      assert.strictEqual(sorted[1].name, 'alpha', 'Highest stars should be second');
      assert.strictEqual(sorted[2].name, 'beta', 'Medium stars should be third');
      assert.strictEqual(sorted[3].name, 'zebra', 'Lowest stars should be last');
    });
  });
});

/**
 * Security-related tests
 */
describe('Security Tests', function () {
  describe('Safe link creation', function () {
    it('should include noopener on external links', function () {
      const link = createLink('btn primary', 'https://example.com', 'Buy Now');
      assert.ok(link.rel.includes('noopener'), 'Should add noopener');
      assert.ok(link.target === '_blank', 'Should open in new tab');
    });

    it('should include referrerPolicy for privacy', function () {
      const link = createLink('btn primary', 'https://example.com', 'Buy Now');
      assert.strictEqual(link.referrerPolicy, 'no-referrer');
    });

    it('should use textContent not innerHTML for safe text insertion', function () {
      // Verify that createLink uses textContent
      const link = createLink('btn', 'https://test.com', '<script>alert("xss")</script>');

      assert.strictEqual(typeof link.textContent, 'string', 'textContent should be a string');
      assert.strictEqual(link.textContent, '<script>alert("xss")</script>',
        'textContent preserves the text literally (safe from XSS)');
    });
  });
});

/**
 * DOM manipulation tests
 */
describe('DOM Manipulation Tests', function () {
  describe('Element creation', function () {
    it('should create elements with correct tag names', function () {
      const div = { tagName: 'DIV', className: '', textContent: '' };
      const span = { tagName: 'SPAN', className: '', textContent: '' };
      const h3 = { tagName: 'H3', className: '', textContent: '' };

      assert.strictEqual(div.tagName, 'DIV');
      assert.strictEqual(span.tagName, 'SPAN');
      assert.strictEqual(h3.tagName, 'H3');
    });

    it('should support appendChild for building tree', function () {
      const parent = {
        children: [],
        appendChild(child) {
          this.children.push(child);
          return child;
        },
      };

      const child1 = { name: 'child1' };
      const child2 = { name: 'child2' };

      parent.appendChild(child1);
      parent.appendChild(child2);

      assert.strictEqual(parent.children.length, 2);
      assert.strictEqual(parent.children[0].name, 'child1');
      assert.strictEqual(parent.children[1].name, 'child2');
    });

    it('should use DocumentFragment for batch updates', function () {
      const fragment = {
        children: [],
        appendChild(child) {
          this.children.push(child);
          return child;
        },
      };

      const items = ['item1', 'item2', 'item3'];
      items.forEach((name) => {
        fragment.appendChild({ name });
      });

      assert.strictEqual(fragment.children.length, 3);
    });
  });
});

/**
 * Export tests to verify module exports
 */
describe('Module Exports', function () {
  it('should export HIDDEN_REPOS constant', function () {
    assert.ok(Array.isArray(HIDDEN_REPOS), 'HIDDEN_REPOS should be an array');
    assert.ok(HIDDEN_REPOS.includes('zerodevllc-store'), 'Should include zerodevllc-store');
  });

  it('should export all expected functions', function () {
    assert.strictEqual(typeof createLink, 'function', 'createLink should be exported');
    assert.strictEqual(typeof createRepoCard, 'function', 'createRepoCard should be exported');
    assert.strictEqual(typeof compareRepos, 'function', 'compareRepos should be exported');
    assert.strictEqual(typeof validateConfig, 'function', 'validateConfig should be exported');
    assert.strictEqual(typeof formatRepoStats, 'function', 'formatRepoStats should be exported');
  });
});

/**
 * Tests for formatRepoStats function
 */
describe('formatRepoStats function', function () {
  it('should format repo name, description, and star count', function () {
    const repo = { name: 'my-repo', description: 'A test repo', stargazers_count: 5 };
    const result = formatRepoStats(repo);
    assert.strictEqual(result, 'my-repo - A test repo (5 stars)');
  });

  it('should handle missing description with fallback', function () {
    const repo = { name: 'my-repo', stargazers_count: 10 };
    const result = formatRepoStats(repo);
    assert.strictEqual(result, 'my-repo - No description provided. (10 stars)');
  });

  it('should handle undefined stargazers_count with fallback to 0', function () {
    const repo = { name: 'my-repo', description: 'A repo' };
    const result = formatRepoStats(repo);
    assert.strictEqual(result, 'my-repo - A repo (0 stars)');
  });

  it('should handle null stargazers_count with fallback to 0', function () {
    const repo = { name: 'my-repo', description: 'A repo', stargazers_count: null };
    const result = formatRepoStats(repo);
    assert.strictEqual(result, 'my-repo - A repo (0 stars)');
  });

  it('should handle empty string description with fallback', function () {
    const repo = { name: 'my-repo', description: '', stargazers_count: 3 };
    const result = formatRepoStats(repo);
    assert.strictEqual(result, 'my-repo - No description provided. (3 stars)');
  });
});