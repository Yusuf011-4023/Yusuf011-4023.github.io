// Static guards for every page: CSP, no inline code, meta tags, real copy, working links.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKIP = new Set([".impeccable", "docs", "tests", "tools", "node_modules", ".git", ".claude", ".superpowers"]);
const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self' https://api.github.com; base-uri 'none'; form-action 'none'; object-src 'none'; upgrade-insecure-requests";
const SITE = "https://yusuf011-4023.github.io/";

// Files that later tasks create. Each task removes its entries; Task 8 asserts this list is empty.
export const PENDING = new Set([
]);

function walk(dir, ext, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, ext, out);
    else if (name.endsWith(ext)) out.push(full);
  }
  return out;
}
const rel = (f) => relative(ROOT, f).split(sep).join("/");
const pages = walk(ROOT, ".html").map((f) => ({ file: rel(f), html: readFileSync(f, "utf8") }));
const scripts = existsSync(join(ROOT, "assets/js")) ? walk(join(ROOT, "assets/js"), ".js") : [];
const meta = (html, attr, key) => {
  const tag = html.match(new RegExp(`<meta[^>]*${attr}="${key}"[^>]*>`, "i"));
  return tag && (tag[0].match(/content="([^"]*)"/i) || [])[1];
};

test("there are pages to check", () => assert.ok(pages.some((p) => p.file === "index.html")));

test("every page has the exact CSP", () => {
  for (const { file, html } of pages) assert.equal(meta(html, "http-equiv", "Content-Security-Policy"), CSP, file);
});

test("no inline styles or scripts", () => {
  for (const { file, html } of pages) {
    assert.doesNotMatch(html, /<style/i, `${file}: <style>`);
    assert.doesNotMatch(html, /\sstyle=["']/i, `${file}: style attribute`);
    for (const tag of html.match(/<script\b[^>]*>/gi) || []) assert.match(tag, /\ssrc=/i, `${file}: inline script ${tag}`);
    assert.doesNotMatch(html, /\son[a-z]+=["']/i, `${file}: inline event handler`);
  }
  for (const f of scripts) assert.doesNotMatch(readFileSync(f, "utf8"), /setAttribute\(\s*["']style["']/, rel(f));
});

test("every page has title, description, lang, canonical and Open Graph", () => {
  for (const { file, html } of pages) {
    assert.match(html, /<html lang="en"/, `${file}: lang`);
    assert.match(html, /<title>[^<]+<\/title>/, `${file}: title`);
    assert.ok(meta(html, "name", "description"), `${file}: description`);
    const canon = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
    assert.ok(canon && canon.startsWith(SITE), `${file}: canonical`);
    assert.ok(meta(html, "property", "og:title"), `${file}: og:title`);
    assert.ok(meta(html, "property", "og:description"), `${file}: og:description`);
    assert.equal(meta(html, "property", "og:image"), `${SITE}assets/img/og.png`, `${file}: og:image`);
    assert.equal(meta(html, "name", "twitter:card"), "summary_large_image", `${file}: twitter:card`);
  }
});

const KEY_COPY = {
  "index.html": [
    "I build software, then I try to prove it wrong.", "2,200", "13 applications", "948", "+25.1%", "+64.9%",
    "Leading people", "mailto:yusuf.aslam2006@gmail.com", "/cv/Yusuf-Aslam-CV.pdf",
  ],
  "placement-tracker/index.html": ["Please check", "about 2,200 emails", "13 tracked applications", "40+", "labelled sample", "one month of mail", "Claude Code"],
  "trading-bot/index.html": [
    "+25.1%", "+64.9%", "948", "£200", "15%", "split-adjusted", "survivorship", "Code available on request", "Claude Code",
  ],
};

// The page's <body>, so a phrase that only appears in a <meta> or the <title> doesn't count as on the page.
export const bodyOf = (html) => (html.match(/<body\b[^>]*>([\s\S]*)<\/body>/i) || [])[1] ?? "";

test("key copy is in the page body, not generated", () => {
  for (const [file, phrases] of Object.entries(KEY_COPY)) {
    const page = pages.find((p) => p.file === file);
    assert.ok(page, `${file} exists`);
    const body = bodyOf(page.html);
    assert.ok(body.length > 0, `${file} has a <body>`);
    for (const s of phrases) assert.ok(body.includes(s), `${file} body contains "${s}"`);
  }
});

test("the key-copy check ignores the <head>", () => {
  const html = '<html><head><meta name="description" content="13 applications"><title>13 applications</title></head><body><p>2,200</p></body></html>';
  assert.ok(!bodyOf(html).includes("13 applications"));
  assert.ok(bodyOf(html).includes("2,200"));
});

// Copy built in JavaScript (Fig. 1 and Fig. 2 labels, stage names) is visible too.
const EM_DASH = /—|\\u2014|&mdash;|&#8212;|&#x2014;/i;
test("no em dashes in visible copy, in the HTML or in text built by the scripts", () => {
  for (const { file, html } of pages) assert.doesNotMatch(html, EM_DASH, file);
  assert.ok(scripts.some((f) => rel(f) === "assets/js/bars.js") && scripts.some((f) => rel(f) === "assets/js/lib/pipeline-core.js"), "scripts are scanned");
  for (const f of scripts) assert.doesNotMatch(readFileSync(f, "utf8"), EM_DASH, rel(f));
  assert.match("A — B", EM_DASH);
  assert.match(String.raw`"A — B"`, EM_DASH);
});

// Screen readers should hear each caption once: the figure takes its name from its own figcaption,
// and drawings inside it are hidden because the caption, key and caption fallback already say what they show.
test("every figure has exactly one accessible name, from its own caption", () => {
  for (const { file, html } of pages) {
    const refs = [...html.matchAll(/aria-labelledby="([^"]+)"/g)].map((m) => m[1]);
    for (const id of new Set(refs)) assert.equal(refs.filter((r) => r === id).length, 1, `${file}: #${id} names more than one element`);
    for (const [fig] of html.matchAll(/<figure\b[\s\S]*?<\/figure>/g)) {
      const open = fig.match(/^<figure\b[^>]*>/)[0];
      const named = (open.match(/aria-labelledby="([^"]+)"/) || [])[1];
      assert.ok(named, `${file}: ${open} has no aria-labelledby`);
      assert.match(fig, new RegExp(`<figcaption\\b[^>]*id="${named}"`), `${file}: ${open} is not named by its own figcaption`);
      for (const [svg] of fig.matchAll(/<svg\b[^>]*>/g)) {
        assert.match(svg, /aria-hidden="true"/, `${file}: ${svg} should be hidden`);
        assert.doesNotMatch(svg, /role="img"|aria-label/, `${file}: ${svg} gives the figure a second name`);
      }
    }
  }
  for (const f of ["assets/js/bars.js", "assets/js/pipeline.js"]) assert.doesNotMatch(readFileSync(join(ROOT, f), "utf8"), /el\("title"/, `${f} adds a <title> to a hidden drawing`);
});

test("the README has no personal file paths", () => {
  assert.doesNotMatch(readFileSync(join(ROOT, "README.md"), "utf8"), /[A-Z]:\\Users\\|\/Users\//i);
});

test("every local href and src resolves", () => {
  for (const { file, html } of pages) {
    for (const [, url] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      if (/^(#|mailto:|https?:|data:)/.test(url)) continue;
      const path = url.split(/[?#]/)[0];
      let target = path.startsWith("/") ? path.slice(1) : rel(join(ROOT, dirname(file), path));
      if (target === "" || target.endsWith("/")) target += "index.html";
      if (PENDING.has(target)) continue;
      assert.ok(existsSync(join(ROOT, target)), `${file}: ${url} -> ${target}`);
    }
  }
});

test("SEO files, social preview and CV exist", () => {
  const read = (f) => readFileSync(join(ROOT, f), "utf8");
  assert.match(read("robots.txt"), /^Sitemap: https:\/\/yusuf011-4023\.github\.io\/sitemap\.xml$/m);
  const sitemap = read("sitemap.xml");
  for (const path of ["", "placement-tracker/", "trading-bot/"]) assert.ok(sitemap.includes(`<loc>${SITE}${path}</loc>`), `sitemap lists /${path}`);
  for (const f of ["cv/Yusuf-Aslam-CV.pdf", "assets/img/og.png", "favicon.svg", "404.html"]) assert.ok(existsSync(join(ROOT, f)), f);
});

test("every planned file now exists", () => assert.deepEqual([...PENDING], []));
