import assert from "node:assert";
import {
  createLink,
  createRepoCard,
  compareRepos,
  validateConfig,
  formatRepoStats,
} from "../src/app.js";
import { i18n } from "../src/i18n.js";

// Minimal DOM mock for testing
global.document = {
  createElement: (tag) => {
    const element = {
      tagName: tag.toUpperCase(),
      className: "",
      href: "",
      target: "",
      rel: "",
      referrerPolicy: "",
      textContent: "",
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
  STRIPE_LINK: "https://buy.stripe.com/test",
  GITHUB_USER: "testuser",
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
        signals.forEach((s) => s.aborted && s.abort());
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

// Reset i18n state before each test
function resetI18n() {
  i18n.locale = "en";
  i18n.translations = { en: {} };
  i18n.subscribers.clear();
  i18n.cache.clear();
  i18n.initialized = false;
}

// Configure i18n with English translations matching locales/en.json
function setupI18nEn() {
  i18n.translations = {
    en: {
      repo: {
        viewGitHub: "View on GitHub",
        supportBuy: "Support / Buy",
        noDescription: "No description provided.",
      },
      buttons: {
        viewGitHub: "View on GitHub",
        supportBuy: "Support / Buy",
        buy: "Buy now",
        download: "Download",
        source: "Source",
      },
    },
  };
}

describe("JavaScript Unit Tests with i18n Integration", function () {
  beforeEach(function () {
    resetI18n();
    setupI18nEn();
  });

  describe("createLink function", function () {
    it("should use i18n.t for button text", function () {
      // The createLink function should use i18n.t for localized text
      // This test verifies the integration with i18n
      const link = createLink(
        "btn primary",
        "https://buy.stripe.com/test",
        i18n.t("repo.supportBuy"),
      );

      assert.strictEqual(
        link.textContent,
        "Support / Buy",
        "Should use translated text",
      );
    });

    it("should use i18n.t for view GitHub text", function () {
      const link = createLink(
        "btn ghost",
        "https://github.com",
        i18n.t("repo.viewGitHub"),
      );

      assert.strictEqual(
        link.textContent,
        "View on GitHub",
        "Should use translated text",
      );
    });
  });

  describe("createRepoCard function", function () {
    it("should use i18n.t for no description text", function () {
      const card = createRepoCard({
        name: "test-repo",
        description: null,
      });

      const p = card.children[1];
      assert.strictEqual(
        p.textContent,
        "No description provided.",
        "Should use i18n translated text for no description",
      );
    });

    it("should format repo name with spaces", function () {
      const card = createRepoCard({
        name: "my-test_repo",
        description: "A test repo",
      });

      assert.strictEqual(
        card.children[0].textContent,
        "my test repo",
        "Should replace hyphens and underscores with spaces",
      );
    });
  });

  describe("compareRepos function", function () {
    it("should prioritize MacGamingHelper as featured", function () {
      const result = compareRepos(
        { name: "MacGamingHelper", stargazers_count: 50 },
        { name: "other-repo", stargazers_count: 100 },
      );

      assert.strictEqual(
        result,
        -1,
        "MacGamingHelper should be first (return -1)",
      );
    });
  });

  describe("validateConfig function", function () {
    it("should detect missing GITHUB_USER", function () {
      const result1 = validateConfig(null, "https://buy.stripe.com/test");
      const result2 = validateConfig(
        "validuser",
        "https://buy.stripe.com/test",
      );

      assert.strictEqual(
        result1.valid,
        false,
        "Should fail for null GITHUB_USER",
      );
      assert.strictEqual(
        result1.error,
        "Missing GITHUB_USER",
        "Should report correct error",
      );
      assert.strictEqual(
        result2.valid,
        true,
        "Should pass for valid GITHUB_USER",
      );
    });
  });

  describe("formatRepoStats function", function () {
    it("should format repo name, description, and star count", function () {
      const repo = {
        name: "my-repo",
        description: "A test repo",
        stargazers_count: 5,
      };
      const result = formatRepoStats(repo);
      assert.strictEqual(result, "my-repo - A test repo (5 stars)");
    });

    it("should handle missing description with fallback", function () {
      const repo = { name: "my-repo", stargazers_count: 10 };
      const result = formatRepoStats(repo);
      assert.strictEqual(
        result,
        "my-repo - No description provided. (10 stars)",
      );
    });

    it("should handle undefined stargazers_count with fallback to 0", function () {
      const repo = { name: "my-repo", description: "A repo" };
      const result = formatRepoStats(repo);
      assert.strictEqual(result, "my-repo - A repo (0 stars)");
    });

    it("should handle null stargazers_count with fallback to 0", function () {
      const repo = {
        name: "my-repo",
        description: "A repo",
        stargazers_count: null,
      };
      const result = formatRepoStats(repo);
      assert.strictEqual(result, "my-repo - A repo (0 stars)");
    });

    it("should handle empty string description with fallback", function () {
      const repo = { name: "my-repo", description: "", stargazers_count: 3 };
      const result = formatRepoStats(repo);
      assert.strictEqual(
        result,
        "my-repo - No description provided. (3 stars)",
      );
    });
  });
});
