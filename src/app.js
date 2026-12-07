// Repositories hidden from the list (this storefront repo itself)
const HIDDEN_REPOS = ["zerodevllc-store"];

// Ensure the featured buy button uses the Stripe link from config
const featuredBuyBtn = document.getElementById("buy-featured");
if (featuredBuyBtn && window.STRIPE_LINK) {
  featuredBuyBtn.href = window.STRIPE_LINK;
}

// Abort controller for cleanup between loads and on page unload
let abortController;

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
  p.textContent = repo.description || "No description provided.";
  card.appendChild(p);

  // Meta line: language, star count (with fallback), optional license
  const meta = document.createElement("div");
  meta.className = "meta";
  const metaValues = [
    repo.language,
    `★ ${repo.stargazers_count || 0}`,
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
  row.appendChild(createLink("btn ghost", repo.html_url, "View on GitHub"));
  row.appendChild(createLink("btn primary", window.STRIPE_LINK, "Support / Buy"));
  card.appendChild(row);

  return card;
}

// Featured repo first, then by star count (null-safe fallback to 0)
function compareRepos(repoA, repoB) {
  if (repoA.name === "MacGamingHelper") {
    return -1;
  }
  if (repoB.name === "MacGamingHelper") {
    return 1;
  }
  return (repoB.stargazers_count || 0) - (repoA.stargazers_count || 0);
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
  if (!window.GITHUB_USER || !window.STRIPE_LINK) {
    console.error("Missing required configuration (GITHUB_USER or STRIPE_LINK)");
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
window.addEventListener("pagehide", () => {
  if (abortController) {
    abortController.abort();
  }
});

// Initial load
loadRepos();