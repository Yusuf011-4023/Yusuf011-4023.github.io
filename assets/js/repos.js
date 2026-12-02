// Fills "Other code on GitHub" from the live API (cached 15 minutes), falling back to the
// committed snapshot. The HTML already lists the snapshot, so nothing is lost without JavaScript.
import { CONFIG, loadRepos } from "./lib/repos-core.js";

async function fetchJson(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: "application/vnd.github+json" } });
    if (!res.ok) throw { status: res.status };
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function row(repo) {
  const li = document.createElement("li");
  const text = document.createElement("div");
  const a = document.createElement("a");
  a.href = repo.url;
  a.textContent = repo.title;
  text.append(a);
  if (repo.description) {
    const desc = document.createElement("span");
    desc.textContent = repo.description;
    text.append(document.createElement("br"), desc);
  }
  const lang = document.createElement("span");
  lang.className = "num";
  lang.textContent = repo.language;
  li.append(text, lang);
  return li;
}

const list = document.getElementById("repos");
if (list) {
  let storage;
  try { storage = localStorage; } catch { storage = { getItem: () => null, setItem: () => {} }; }
  loadRepos({ fetchJson, storage, now: Date.now(), config: CONFIG }).then(({ repos }) => {
    if (repos.length) list.replaceChildren(...repos.map(row));
  });
}
