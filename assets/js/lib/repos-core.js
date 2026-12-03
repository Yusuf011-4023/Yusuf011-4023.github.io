// "Other code on GitHub": which repos to show and where the list comes from.
// Edit CONFIG to hide a repo or give it a friendlier name.
export const CONFIG = {
  githubUsername: "Yusuf011-4023",
  // Never listed (case doesn't matter). The flagship and this site's own repo have their own places.
  hidden: ["testrepo", "placement-tracker", "Yusuf011-4023.github.io"],
  displayNames: {
    "github-final-project": "Simple interest calculator",
    "LogisticsShippinhRates": "Logistics shipping rates",
  },
  cacheMinutes: 15,
  get apiUrl() { return `https://api.github.com/users/${this.githubUsername}/repos?per_page=100&sort=pushed`; },
  // Committed copy used when GitHub is down or rate-limited. Refresh it when repos change (see README).
  snapshotUrl: "/assets/data/repos-fallback.json",
};

export const CACHE_KEY = `repos-v3:${CONFIG.githubUsername}`;

export function prepareRepos(raw, config) {
  const hidden = new Set(config.hidden.map((n) => n.toLowerCase()));
  const profile = config.githubUsername.toLowerCase();
  return (Array.isArray(raw) ? raw : [])
    .filter((r) => r && !r.fork && typeof r.name === "string")
    .filter((r) => !hidden.has(r.name.toLowerCase()) && r.name.toLowerCase() !== profile)
    .filter((r) => typeof r.html_url === "string" && r.html_url.startsWith("https://github.com/"))
    .sort((a, b) => String(b.pushed_at).localeCompare(String(a.pushed_at)))
    .map((r) => ({
      name: r.name,
      title: config.displayNames[r.name] || r.name,
      description: r.description || "",
      language: r.language || "",
      url: r.html_url,
    }));
}

function readCache(storage) {
  try {
    const entry = JSON.parse(storage.getItem(CACHE_KEY));
    return entry && Array.isArray(entry.repos) && typeof entry.at === "number" ? entry : null;
  } catch {
    return null; // blocked storage or a corrupt entry
  }
}

// Fresh cache, then the API, then stale cache, then the committed snapshot. Never throws.
export async function loadRepos({ fetchJson, storage, now, config }) {
  const cache = readCache(storage);
  if (cache) cache.repos = cache.repos.filter((r) => r && typeof r.url === "string" && r.url.startsWith("https://github.com/"));
  const age = cache ? now - cache.at : -1;
  if (cache && age >= 0 && age < config.cacheMinutes * 60000) return { repos: cache.repos, source: "cache" };
  try {
    const repos = prepareRepos(await fetchJson(config.apiUrl), config);
    try { storage.setItem(CACHE_KEY, JSON.stringify({ at: now, repos })); } catch { /* storage full or blocked */ }
    return { repos, source: "api" };
  } catch {
    if (cache) return { repos: cache.repos, source: "stale-cache" };
    try {
      return { repos: prepareRepos(await fetchJson(config.snapshotUrl), config), source: "snapshot" };
    } catch {
      return { repos: [], source: "snapshot" };
    }
  }
}
