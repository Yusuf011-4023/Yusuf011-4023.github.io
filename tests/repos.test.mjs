import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CONFIG, prepareRepos, loadRepos, CACHE_KEY } from "../assets/js/lib/repos-core.js";

const repo = (name, extra = {}) => ({
  name, description: `${name} description`, language: "Python", html_url: `https://github.com/Yusuf011-4023/${name}`,
  fork: false, pushed_at: "2026-09-01T00:00:00Z", ...extra,
});
const RAW = [
  repo("forked-thing", { fork: true }),
  repo("testrepo"),
  repo("Placement-Tracker"),
  repo("Yusuf011-4023.github.io"),
  repo("Yusuf011-4023"),
  repo("github-final-project", { pushed_at: "2026-09-04T16:30:26Z", language: "Shell" }),
  repo("LogisticsShippinhRates", { pushed_at: "2026-09-05T15:27:21Z", description: null, language: null }),
];
const NOW = Date.parse("2026-12-02T12:00:00Z");

function fakeStorage(entries = {}, { throws = false } = {}) {
  const map = new Map(Object.entries(entries));
  return {
    getItem: (k) => { if (throws) throw new Error("blocked"); return map.has(k) ? map.get(k) : null; },
    setItem: (k, v) => { if (throws) throw new Error("blocked"); map.set(k, v); },
    map,
  };
}
const cached = (ageMinutes, repos) => ({ [CACHE_KEY]: JSON.stringify({ at: NOW - ageMinutes * 60000, repos }) });
const api = (data) => async (url) => {
  if (url.startsWith("https://api.github.com/")) return data;
  throw new Error(`unexpected ${url}`);
};

test("drops forks, hidden and profile repos", () => {
  const out = prepareRepos(RAW, CONFIG);
  assert.deepEqual(out.map((r) => r.name), ["LogisticsShippinhRates", "github-final-project"]);
});

test("uses display names and keeps the facts", () => {
  const [logistics, interest] = prepareRepos(RAW, CONFIG);
  assert.equal(logistics.title, "Logistics shipping rates");
  assert.equal(interest.title, "Simple interest calculator");
  assert.equal(interest.language, "Shell");
  assert.equal(interest.url, "https://github.com/Yusuf011-4023/github-final-project");
  assert.equal(logistics.description, "");
  assert.equal(logistics.language, "");
});

test("only GitHub links survive", () => {
  const out = prepareRepos([repo("ok"), repo("evil", { html_url: "javascript:alert(1)" })], { ...CONFIG, hidden: [] });
  assert.deepEqual(out.map((r) => r.name), ["ok"]);
});

test("serves fresh cache without calling the API", async () => {
  const storage = fakeStorage(cached(5, prepareRepos(RAW, CONFIG)));
  const res = await loadRepos({ fetchJson: async () => { throw new Error("should not be called"); }, storage, now: NOW, config: CONFIG });
  assert.equal(res.source, "cache");
  assert.equal(res.repos.length, 2);
});

test("fetches from the API when the cache is old, and caches the result", async () => {
  const storage = fakeStorage(cached(120, []));
  const res = await loadRepos({ fetchJson: api(RAW), storage, now: NOW, config: CONFIG });
  assert.equal(res.source, "api");
  assert.equal(res.repos.length, 2);
  assert.equal(JSON.parse(storage.map.get(CACHE_KEY)).at, NOW);
});

test("falls back to stale cache when the API fails", async () => {
  const storage = fakeStorage(cached(120, prepareRepos(RAW, CONFIG)));
  const res = await loadRepos({ fetchJson: async () => { throw { status: 403 }; }, storage, now: NOW, config: CONFIG });
  assert.equal(res.source, "stale-cache");
  assert.equal(res.repos.length, 2);
});

test("falls back to the committed snapshot when the API fails and no cache exists", async () => {
  const snapshot = JSON.parse(readFileSync(new URL("../assets/data/repos-fallback.json", import.meta.url), "utf8"));
  const fetchJson = async (url) => {
    if (url === CONFIG.snapshotUrl) return snapshot;
    throw { status: 403 };
  };
  const res = await loadRepos({ fetchJson, storage: fakeStorage(), now: NOW, config: CONFIG });
  assert.equal(res.source, "snapshot");
  assert.equal(res.repos.length, 2);
});

test("survives storage that throws", async () => {
  const res = await loadRepos({ fetchJson: api(RAW), storage: fakeStorage({}, { throws: true }), now: NOW, config: CONFIG });
  assert.equal(res.source, "api");
  assert.equal(res.repos.length, 2);
});

test("ignores a corrupt cache entry", async () => {
  const res = await loadRepos({ fetchJson: api(RAW), storage: fakeStorage({ [CACHE_KEY]: "{not json" }), now: NOW, config: CONFIG });
  assert.equal(res.source, "api");
});

test("cached repos are re-checked for GitHub links", async () => {
  const storage = fakeStorage(cached(5, [{ name: "x", title: "x", description: "", language: "", url: "javascript:alert(1)" }, { name: "ok", title: "ok", description: "", language: "", url: "https://github.com/Yusuf011-4023/ok" }]));
  const res = await loadRepos({ fetchJson: async () => { throw new Error("no"); }, storage, now: NOW, config: CONFIG });
  assert.deepEqual(res.repos.map((r) => r.name), ["ok"]);
});

test("a cache dated in the future is not treated as fresh", async () => {
  const storage = fakeStorage(cached(-60 * 24, []));
  const res = await loadRepos({ fetchJson: api(RAW), storage, now: NOW, config: CONFIG });
  assert.equal(res.source, "api");
});
