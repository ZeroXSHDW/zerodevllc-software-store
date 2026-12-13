// Repositories hidden from the list (this storefront repo itself)
const HIDDEN_REPOS = ["zerodevllc-store"];

// Import i18n instance for localization
import { i18n } from "./i18n.js";

// Detect browser environment (guards against Node.js test imports)
const isBrowser =
  typeof document !== "undefined" && typeof window !== "undefined";

// Ensure the featured buy button uses the Stripe link from config
if (isBrowser) {
  const featuredBuyBtn = document.getElementById("buy-featured");
  if (featuredBuyBtn && window.STRIPE_LINK) {
    featuredBuyBtn.href = window.STRIPE_LINK;
  }
}

// Abort controller for cleanup between loads and on page unload
let abortController;

/**
 * Safely extract repository name with null-fallback.
 * @param {any} repo - Repository object
 * @returns {string} - Repository name or empty string
 */
function getRepoName(repo) {
  return repo?.name !== undefined && repo?.name !== null
    ? String(repo.name)
    : "";
}

/**
 * Safely extract repository star count with null-fallback.
 * Pattern: repo.stargazers_count || 0 (handles null/undefined)
 * @param {any} repo - Repository object
 * @returns {number} - Star count or 0
 */
function getRepoStars(repo) {
  return repo?.stargazers_count || 0;
}

// Create a new-tab link with safe rel attributes and referrer policy
function createLink(className, href, text) {
  const link = document.createElement("a");
  link.className = className;
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener";
  link.referrerPolicy = "no-referrer";
  link.textContent = text;
  return link;
}

// Build one repository card entirely via DOM APIs (no innerHTML for content)
function createRepoCard(repo) {
  const card = document.createElement("div");
  card.className = "card";

  const h3 = document.createElement("h3");
  h3.textContent = repo.name.replace(/[-_]/g, " ");
  card.appendChild(h3);

  const p = document.createElement("p");
  p.textContent = repo.description || i18n.t("repo.noDescription");
  card.appendChild(p);

  // Meta line: language, star count (with fallback), optional license
  const meta = document.createElement("div");
  meta.className = "meta";
  const metaValues = [
    repo.language,
    `★ ${getRepoStars(repo)}`,
    repo.license?.spdx_id,
  ];
  for (const value of metaValues) {
    if (!value) {
      continue;
    }
    const span = document.createElement("span");
    span.textContent = value;
    meta.appendChild(span);
  }
  card.appendChild(meta);

  const row = document.createElement("div");
  row.className = "row";
  row.appendChild(
    createLink("btn ghost", repo.html_url, i18n.t("repo.viewGitHub")),
  );
  row.appendChild(
    createLink("btn primary", window.STRIPE_LINK, i18n.t("repo.supportBuy")),
  );
  card.appendChild(row);

  return card;
}

/**
 * Compare two repositories for sorting.
 * MacGamingHelper is always featured (first). Otherwise sort by star count descending.
 * @param repoA - First repository object
 * @param repoB - Second repository object
 * @returns -1 if repoA should come first, 1 if repoB should come first, 0 otherwise
 */
function compareRepos(repoA, repoB) {
  const nameA = getRepoName(repoA);
  const nameB = getRepoName(repoB);

  if (nameA === "MacGamingHelper") {
    return -1;
  }
  if (nameB === "MacGamingHelper") {
    return 1;
  }

  return getRepoStars(repoB) - getRepoStars(repoA);
}

/**
 * Validate that required GitHub configuration is present.
 * @param githubUser - GitHub username to validate
 * @param stripeLink - Stripe checkout link to validate
 * @returns Validation result object with valid flag and optional error message
 */
function validateConfig(githubUser, stripeLink) {
  if (githubUser === null) {
    return { valid: false, error: "Missing GITHUB_USER" };
  }
  if (typeof githubUser !== "string") {
    return { valid: false, error: "Missing or invalid GITHUB_USER" };
  }
  if (!githubUser.trim()) {
    return { valid: false, error: "GITHUB_USER cannot be empty" };
  }
  if (stripeLink === null) {
    return { valid: false, error: "Missing STRIPE_LINK" };
  }
  if (typeof stripeLink !== "string") {
    return { valid: false, error: "Missing or invalid STRIPE_LINK" };
  }
  if (!stripeLink.startsWith("https://buy.stripe.com/")) {
    return { valid: false, error: "STRIPE_LINK must be a Stripe checkout URL" };
  }
  return { valid: true };
}

async function loadRepos() {
  // Abort any previous fetch before starting a new one
  if (abortController) {
    abortController.abort();
  }

  const el = document.getElementById("repos");
  if (!el) {
    console.error("Repos container not found");
    return;
  }

  // Validate config before making the request
  const configValid = validateConfig(window.GITHUB_USER, window.STRIPE_LINK);
  if (!configValid.valid) {
    console.error("Missing required configuration:", configValid.error);
    el.innerHTML =
      '<p class="note-muted">Configuration error. Please check config.</p>';
    return;
  }

  // New controller per load; 15s timeout guards against hanging requests
  abortController = new AbortController();
  try {
    const res = await fetch(
      `https://api.github.com/users/${window.GITHUB_USER}/repos?per_page=100&sort=updated`,
      {
        headers: {
          Accept: "application/vnd.github+json",
        },
        signal: AbortSignal.any([
          abortController.signal,
          AbortSignal.timeout(15000),
        ]),
      },
    );
    if (!res.ok) {
      throw new Error(`GitHub API error: ${res.status}`);
    }
    const repos = await res.json();
    const list = repos
      .filter((repo) => !repo.fork && !HIDDEN_REPOS.includes(repo.name))
      .sort(compareRepos);
    if (!list.length) {
      el.innerHTML = '<p class="note-muted">No public repositories yet.</p>';
      return;
    }
    // Build all cards in a fragment, then paint the DOM once
    const fragment = document.createDocumentFragment();
    list.forEach((repo) => fragment.appendChild(createRepoCard(repo)));
    el.appendChild(fragment);
  } catch (e) {
    if (e.name === "AbortError") {
      console.log("Fetch aborted");
      return;
    }
    el.innerHTML =
      '<p class="note-muted">Could not load repositories from GitHub.</p>';
  }
}

// Stop in-flight fetches when the page is hidden (pagehide beats unload)
if (isBrowser) {
  window.addEventListener("pagehide", () => {
    if (abortController) {
      abortController.abort();
    }
  });
}

/**
 * Format repository stats into a readable string.
 * @param repo - Repository object with name, description, and stargazers_count
 * @returns Formatted string: "name - description (stars stars)"
 */
function formatRepoStats(repo) {
  const name = getRepoName(repo);
  const description = repo.description || "No description provided.";
  const stars = getRepoStars(repo);
  return `${name} - ${description} (${stars} stars)`;
}

// Export functions for testing and external use
export {
  createLink,
  createRepoCard,
  compareRepos,
  loadRepos,
  formatRepoStats,
  validateConfig,
  HIDDEN_REPOS,
  getRepoName,
  getRepoStars,
};

// Initial load (browser only; skipped under Node.js test imports)
if (isBrowser) {
  loadRepos();
}
