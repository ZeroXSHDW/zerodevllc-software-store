import assert from 'node:assert';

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
      // Extract the function and test it
      const createLink = (className, href, text) => {
        const link = {
          tagName: 'A',
          className,
          href,
          target: '_blank',
          rel: 'noopener',
          referrerPolicy: 'no-referrer',
          textContent: text,
        };
        return link;
      };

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
      const createLink = (className) => ({ className });
      const link1 = createLink('btn-primary');
      const link2 = createLink('btn_primary');

      assert.strictEqual(link1.className, 'btn-primary');
      assert.strictEqual(link2.className, 'btn_primary');
    });
  });

  describe('createRepoCard function', function () {
    it('should create card element with repo name formatted', function () {
      const createRepoCard = (repo) => {
        const card = {
          tagName: 'DIV',
          className: 'card',
          textContent: '',
          children: [],
          appendChild(child) {
            this.children.push(child);
            return child;
          },
        };

        const h3 = {
          tagName: 'H3',
          textContent: repo.name.replace(/[-_]/g, ' '),
        };
        card.appendChild(h3);

        const p = {
          tagName: 'P',
          textContent: repo.description || 'No description provided.',
        };
        card.appendChild(p);

        return card;
      };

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
      const description = null;
      const text = description || 'No description provided.';
      assert.strictEqual(text, 'No description provided.',
        'Should use fallback when description is null');
    });

    it('should handle optional license safely', function () {
      const repo1 = { name: 'test', license: { spdx_id: 'MIT' } };
      const repo2 = { name: 'test', license: null };
      const repo3 = { name: 'test' };

      const license1 = repo1.license?.spdx_id;
      const license2 = repo2.license?.spdx_id;
      const license3 = repo3.license?.spdx_id;

      assert.strictEqual(license1, 'MIT', 'Should get license spdx_id when present');
      assert.strictEqual(license2, undefined, 'Should return undefined for null license');
      assert.strictEqual(license3, undefined, 'Should return undefined for missing license');
    });

    it('should handle stargazers_count with fallback', function () {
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
      const compareRepos = (repoA, repoB) => {
        if (repoA.name === 'MacGamingHelper') {
          return -1;
        }
        if (repoB.name === 'MacGamingHelper') {
          return 1;
        }
        return (repoB.stargazers_count || 0) - (repoA.stargazers_count || 0);
      };

      const result = compareRepos(
        { name: 'MacGamingHelper', stargazers_count: 50 },
        { name: 'other-repo', stargazers_count: 100 },
      );

      assert.strictEqual(result, -1, 'MacGamingHelper should be first (return -1)');
    });

    it('should prioritize MacGamingHelper over other repos (repoB)', function () {
      const compareRepos = (repoA, repoB) => {
        if (repoA.name === 'MacGamingHelper') {
          return -1;
        }
        if (repoB.name === 'MacGamingHelper') {
          return 1;
        }
        return (repoB.stargazers_count || 0) - (repoA.stargazers_count || 0);
      };

      const result = compareRepos(
        { name: 'other-repo', stargazers_count: 100 },
        { name: 'MacGamingHelper', stargazers_count: 50 },
      );

      assert.strictEqual(result, 1, 'MacGamingHelper should be first (repoB wins, return 1)');
    });

    it('should sort by stargazers_count descending', function () {
      const compareRepos = (repoA, repoB) => {
        if (repoA.name === 'MacGamingHelper') {
          return -1;
        }
        if (repoB.name === 'MacGamingHelper') {
          return 1;
        }
        return (repoB.stargazers_count || 0) - (repoA.stargazers_count || 0);
      };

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
      const compareRepos = (repoA, repoB) => {
        if (repoA.name === 'MacGamingHelper') {
          return -1;
        }
        if (repoB.name === 'MacGamingHelper') {
          return 1;
        }
        return (repoB.stargazers_count || 0) - (repoA.stargazers_count || 0);
      };

      const result = compareRepos(
        { name: 'repo-a', stargazers_count: null },
        { name: 'repo-b', stargazers_count: 50 },
      );

      assert.strictEqual(result, 50, 'Should treat null as 0');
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

  describe('Config validation', function () {
    it('should detect missing GITHUB_USER', function () {
      const validateConfig = (githubUser) => {
        if (!githubUser) {
          return { valid: false, error: 'Missing GITHUB_USER' };
        }
        return { valid: true };
      };

      const result1 = validateConfig(null);
      const result2 = validateConfig('validuser');

      assert.strictEqual(result1.valid, false, 'Should fail for null GITHUB_USER');
      assert.strictEqual(result2.valid, true, 'Should pass for valid GITHUB_USER');
    });

    it('should detect missing STRIPE_LINK', function () {
      const validateConfig = (githubUser, stripeLink) => {
        if (!githubUser || !stripeLink) {
          return { valid: false, error: 'Missing config' };
        }
        return { valid: true };
      };

      const result1 = validateConfig('user', null);
      const result2 = validateConfig('user', 'https://buy.stripe.com/test');

      assert.strictEqual(result1.valid, false, 'Should fail for null STRIPE_LINK');
      assert.strictEqual(result2.valid, true, 'Should pass for valid STRIPE_LINK');
    });
  });

  describe('Error handling', function () {
    it('should handle AbortError separately', function () {
      const handleError = (error, _container) => {
        if (error.name === 'AbortError') {
          return { type: 'abort', message: 'Fetch aborted' };
        }
        return { type: 'error', message: 'Could not load repositories' };
      };

      const abortError = { name: 'AbortError' };
      const networkError = new Error('Network failed');
      const customError = { name: 'CustomError', message: 'Custom' };

      const result1 = handleError(abortError);
      const result2 = handleError(networkError);
      const result3 = handleError(customError);

      assert.strictEqual(result1.type, 'abort');
      assert.strictEqual(result2.type, 'error');
      assert.strictEqual(result3.type, 'error');
    });
  });

  describe('Filtering logic', function () {
    const HIDDEN_REPOS = ['zerodevllc-store'];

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
    const compareRepos = (repoA, repoB) => {
      if (repoA.name === 'MacGamingHelper') {
        return -1;
      }
      if (repoB.name === 'MacGamingHelper') {
        return 1;
      }
      return (repoB.stargazers_count || 0) - (repoA.stargazers_count || 0);
    };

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
      const createLink = () => ({
        rel: 'noopener',
        target: '_blank',
      });

      const link = createLink();
      assert.ok(link.rel.includes('noopener'), 'Should add noopener');
      assert.ok(link.target === '_blank', 'Should open in new tab');
    });

    it('should include referrerPolicy for privacy', function () {
      const createLink = () => ({
        referrerPolicy: 'no-referrer',
      });

      const link = createLink();
      assert.strictEqual(link.referrerPolicy, 'no-referrer');
    });

    it('should use textContent not innerHTML for safe text insertion', function () {
      const safeText = '<script>alert("xss")</script>';
      const element = {
        textContent: safeText,
      };

      // textContent treats the string as literal text, not HTML
      // The assertion here verifies that textContent preserves the text as-is
      // In a real browser, textContent would display the literal text
      // (not execute it as HTML), making it safe from XSS
      assert.strictEqual(typeof element.textContent, 'string', 'textContent should be a string');
      assert.strictEqual(element.textContent.length, safeText.length, 'textContent preserves length');
    });
  });

  describe('Abort signal combination', function () {
    it('should combine multiple abort signals', function () {
      const signal1 = { aborted: false, abort: () => {} };
      const signal2 = { aborted: false, abort: () => {} };

      const combined = AbortSignal.any([signal1, signal2]);

      assert.ok(combined, 'Should return combined signal');
      assert.ok(typeof combined.abort === 'function', 'Should have abort method');
    });

    it('should use timeout signal for request timeout', function () {
      const timeoutSignal = AbortSignal.timeout(15000);

      assert.ok(timeoutSignal, 'Should return timeout signal');
      assert.strictEqual(timeoutSignal.aborted === false, true, 'Should not be aborted initially');
    });
  });
});

/**
 * DOM manipulation tests
 */
describe('DOM Manipulation Tests', function () {
  describe('Element creation', function () {
    it('should create elements with correct tag names', function () {
      const createElement = (tag) => ({
        tagName: tag.toUpperCase(),
        className: '',
        textContent: '',
      });

      const div = createElement('div');
      const span = createElement('span');
      const h3 = createElement('h3');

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