import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { nextTheme, paintThemeColor, STORAGE_KEY, THEME_COLORS } from "../assets/js/lib/theme.js";

// Runs the real head script (assets/js/motion-flag.js) against a fake page.
const SOURCE = readFileSync(new URL("../assets/js/motion-flag.js", import.meta.url), "utf8");
function boot({ stored = null, systemDark = false, reduced = false, storageThrows = false } = {}) {
  const classes = new Set();
  const root = { dataset: {}, classList: { add: (c) => classes.add(c) } };
  const metas = fakeMetas();
  const localStorage = { getItem: (k) => { if (storageThrows) throw new Error("blocked"); return k === "theme" ? stored : null; } };
  const matchMedia = (q) => ({ matches: q.includes("prefers-color-scheme: dark") ? systemDark : q.includes("prefers-reduced-motion") ? reduced : false });
  runInNewContext(SOURCE, { document: { documentElement: root, querySelectorAll: metas.query }, localStorage, matchMedia });
  return { theme: root.dataset.theme, classes, colors: metas.list.map((m) => m.content) };
}
// The two theme-color metas every page carries (light, then dark), as the head script sees them.
function fakeMetas() {
  const list = [THEME_COLORS.light, THEME_COLORS.dark].map((content) => ({ content, setAttribute(k, v) { if (k === "content") this.content = v; } }));
  return { list, query: (sel) => (sel === 'meta[name="theme-color"]' ? list : []) };
}

test("follows the system when nothing is stored", () => {
  assert.equal(boot({ systemDark: false }).theme, "light");
  assert.equal(boot({ systemDark: true }).theme, "dark");
});

test("a stored choice beats the system", () => {
  assert.equal(boot({ stored: "light", systemDark: true }).theme, "light");
  assert.equal(boot({ stored: "dark", systemDark: false }).theme, "dark");
});

test("junk or blocked storage falls back to the system", () => {
  assert.equal(boot({ stored: "purple", systemDark: true }).theme, "dark");
  assert.equal(boot({ storageThrows: true, systemDark: false }).theme, "light");
});

test("motion is on unless reduced motion is requested", () => {
  assert.ok(boot().classes.has("motion"));
  assert.ok(!boot({ reduced: true }).classes.has("motion"));
  assert.ok(boot({ reduced: true }).classes.has("js"));
});

test("nextTheme flips and the storage key matches the head script", () => {
  assert.equal(nextTheme("light"), "dark");
  assert.equal(nextTheme("dark"), "light");
  assert.equal(STORAGE_KEY, "theme");
  assert.ok(SOURCE.includes(`getItem("${STORAGE_KEY}")`));
});

test("the address-bar colour follows the chosen theme, not only the system", () => {
  assert.deepEqual(boot({ stored: "dark", systemDark: false }).colors, [THEME_COLORS.dark, THEME_COLORS.dark]);
  assert.deepEqual(boot({ stored: "light", systemDark: true }).colors, [THEME_COLORS.light, THEME_COLORS.light]);
  assert.deepEqual(boot({ systemDark: true }).colors, [THEME_COLORS.dark, THEME_COLORS.dark]);
  // The toggle (site.js) repaints through the same helper.
  const metas = fakeMetas();
  paintThemeColor({ querySelectorAll: metas.query }, "dark");
  assert.deepEqual(metas.list.map((m) => m.content), [THEME_COLORS.dark, THEME_COLORS.dark]);
  paintThemeColor({ querySelectorAll: metas.query }, "light");
  assert.deepEqual(metas.list.map((m) => m.content), [THEME_COLORS.light, THEME_COLORS.light]);
});

test("theme colours agree across the CSS tokens, the head script and every page's metas", () => {
  const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
  const css = read("assets/css/site.css");
  const ground = (block) => (css.match(new RegExp(`${block}\\s*\\{[^}]*--ground:\\s*(#[0-9A-Fa-f]{6})`)) || [])[1];
  assert.equal(ground(":root"), THEME_COLORS.light, "light --ground");
  assert.equal(ground('\\[data-theme="dark"\\]'), THEME_COLORS.dark, "dark --ground");
  assert.ok(SOURCE.includes(`"${THEME_COLORS.dark}"`) && SOURCE.includes(`"${THEME_COLORS.light}"`), "motion-flag.js colours");
  for (const page of ["index.html", "placement-tracker/index.html", "trading-bot/index.html", "404.html"]) {
    const html = read(page);
    assert.ok(html.includes(`<meta name="theme-color" content="${THEME_COLORS.light}" media="(prefers-color-scheme: light)">`), `${page}: light meta`);
    assert.ok(html.includes(`<meta name="theme-color" content="${THEME_COLORS.dark}" media="(prefers-color-scheme: dark)">`), `${page}: dark meta`);
    assert.ok(html.indexOf('name="theme-color"') < html.indexOf("motion-flag.js"), `${page}: metas come before the head script`);
  }
});
