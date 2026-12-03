# Portfolio Redesign (Cutaway) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the drawing-sheet portfolio with the approved "Cutaway" design: a homepage, two case-study pages, a web CV and a 404, matching the approved mockup, with scroll-driven drawings, light/dark themes and a live "other code" list.

**Architecture:** Plain static HTML/CSS/JS served by GitHub Pages from `main`; no build step of ours. Pure logic lives in small ES modules under `assets/js/lib/` that Node's built-in test runner imports directly; thin DOM modules under `assets/js/` wire them to the page. All drawings are SVG built in JS from data; all copy is static HTML so it exists without JS.

**Tech Stack:** HTML, CSS (custom properties), vanilla ES modules, `node --test` (Node 24, no npm packages), Chrome DevTools MCP for visual checks and Lighthouse, ffmpeg for images, headless Edge/Chrome for the CV PDF.

**Spec:** `DESIGN.md` (brief, §14 tokens, §15 motion) and `PRODUCT.md` (facts) in the repo root. **Approved mockup (the visual contract):** `.impeccable/mocks/directions/cutaway/index.html` + `style.css` + `tile.html`. Surface contract: `.impeccable/surfaces/index-html.md`.

## Global Constraints

- Branch `redesign-2026`, cut from `origin/main` (local `main` is behind and has rewritten history). Never commit to or push `main`; nothing is pushed without Yusuf's go-ahead.
- No build step, no npm dependencies shipped. Dev-only tests run with `node --test tests/`.
- Every HTML page carries exactly this CSP meta: `default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self' https://api.github.com; base-uri 'none'; form-action 'none'; object-src 'none'; upgrade-insecure-requests`
- Therefore: no inline `<script>` bodies, no inline `<style>`, no `style="..."` attributes in HTML, and no `setAttribute("style", ...)` in JS (use `el.style.setProperty`). Scripts load with `type="module"` except the one tiny head script `assets/js/motion-flag.js` (classic, synchronous).
- Fonts self-hosted from `assets/fonts/`: `schibsted-grotesk-latin.woff2` (variable 400–900) and `martian-mono-latin.woff2` (variable). Martian Mono is used only for measurements, dimension labels and callout numbers. Preload the Schibsted file.
- Tokens, scale, spacing, radii and colours exactly as DESIGN.md §14. Breakpoint 760px. Every target ≥ 44px.
- Copy comes only from PRODUCT.md / DESIGN.md and the mockup. No invented numbers, testimonials or skills. No em dashes in visible copy. No eyebrow labels, no `01/02` counters (the four "How I work" steps and Fig. numbers are real sequences and stay).
- Motion animates only `transform`, `opacity` and `stroke-dashoffset`. Reduced motion or no JS shows every drawing finished, no dots, final counter values, pipeline not pinned.
- Contact values: email `yusuf.aslam2006@gmail.com`; LinkedIn `https://www.linkedin.com/in/yusuf-aslam-77728322a/`; GitHub user `Yusuf011-4023`; CV path `/cv/Yusuf-Aslam-CV.pdf`.
- Reserve space for every JS-drawn SVG (CSS `aspect-ratio` on its container) so drawing it causes no layout shift.
- `_config.yml` excludes non-site files from GitHub Pages' Jekyll publish: `README.md, DESIGN.md, PRODUCT.md, docs, tests, tools`.

## Review Focus

1. **CSP silently breaking motion.** A `style` attribute or inline script blocked by the CSP fails with only a console error; the visitor sees a frozen drawing. Expected: zero CSP violations on every page. Pinned by Task 1's static test (`no inline styles or scripts`) and Task 9's console check.
2. **First visit while GitHub rate-limits, with no local cache.** Expected: the "other code" list renders from the committed `assets/data/repos-fallback.json`, never an error box or an empty section. Pinned in Task 5 (`falls back to the committed snapshot when the API fails and no cache exists`).
3. **Short or landscape desktop viewports** (1366×650, a laptop with the browser zoomed). The pinned stage is taller than the viewport, so it would pin half off-screen. Expected: pin only when the viewport is at least 760px wide and 720px tall; otherwise the figure plays unpinned like on phones. Pinned in Task 3 (`shouldPin`) and checked visually in Task 9.
4. **Visitor with JavaScript off, or a crawler.** Expected: every sentence, number, link and button is present in the HTML; only the SVG drawings are missing, and their figcaptions carry the facts. Pinned by Task 1's static test (`key copy is in the HTML, not generated`).
5. **Theme choice versus system setting.** A visitor on a dark system who picks light must stay on light on the case-study pages and on reload. Expected: a stored choice beats the system, and no flash of the wrong theme. Pinned in Task 2 (`resolveTheme`) and checked in Task 9.

---

### Task 1: Branch, scaffold, fonts and the static guard test

**Files:**
- Create: `tests/static.test.mjs`, `_config.yml`, `assets/fonts/schibsted-grotesk-latin.woff2`, `assets/fonts/martian-mono-latin.woff2` (copy from `.impeccable/mocks/directions/fonts/`), `.gitignore` additions
- Delete: `app.js`, `scrollcraft.js`, `scrollcraft.css`
- Commit as-is: `DESIGN.md`, `PRODUCT.md`, `.impeccable/config.json`, `.impeccable/surfaces/`, `.impeccable/critique/` (snapshots ignore themselves), `docs/superpowers/plans/`
- Leave untracked: `portfolio_website.txt` (Yusuf's file), `.claude/`, `.impeccable/config.local.json`

**Interfaces:**
- Produces: `tests/static.test.mjs` exporting nothing; it globs every `*.html` under the repo root except `.impeccable/`, `docs/`, `tests/`, `tools/`, `node_modules/`.

- [ ] **Step 1: Create the branch**

Run: `git fetch origin; git switch -c redesign-2026 origin/main`
Expected: `Switched to a new branch 'redesign-2026'`; untracked files (DESIGN.md, PRODUCT.md, .impeccable/, docs/) still present.

- [ ] **Step 2: Write the failing static test**

`tests/static.test.mjs` uses `node:test`, `node:assert/strict`, `node:fs`. Tests, one `test()` each, looping over every page:
- `every page has the exact CSP` — the meta `content` equals the Global Constraints string.
- `no inline styles or scripts` — no `<style`, no ` style="`, no `<script>` without `src`; and no `setAttribute("style"` / `setAttribute('style'` in any `assets/js/**/*.js`.
- `every page has title, description, lang, canonical and Open Graph` — `<html lang="en">`, non-empty `<title>`, `meta[name=description]`, `link[rel=canonical]` starting `https://yusuf011-4023.github.io/`, `og:title`, `og:description`, `og:image` = `https://yusuf011-4023.github.io/assets/img/og.png`, `twitter:card` = `summary_large_image`.
- `key copy is in the HTML, not generated` — `index.html` contains `I build software, then I try to prove it wrong.`, `2,200`, `13 applications`, `948`, `+25.1%`, `+64.9%`, `President, Aston Snow Club` or `Leading people`, `mailto:yusuf.aslam2006@gmail.com`, `/cv/Yusuf-Aslam-CV.pdf`.
- `no em dashes in visible copy` — no `—` in any page.
- `every local href and src resolves` — each `href`/`src` starting with `/` or relative (not `#`, `mailto:`, `https:`) points to an existing file (directories resolve to `index.html`).

- [ ] **Step 3: Run it to verify it fails**

Run: `node --test tests/`
Expected: FAIL (index.html still the old page: CSP string differs, inline `<style>` present).

- [ ] **Step 4: Scaffold**

Delete the three old files; add the fonts; write `_config.yml` with the `exclude:` list from Global Constraints; add `.impeccable/config.local.json` and `node_modules/` to `.gitignore`. Replace `index.html` with a minimal valid page that satisfies every test except the copy test (copy arrives in Task 2), so the failure narrows.

- [ ] **Step 5: Run the test again**

Run: `node --test tests/`
Expected: only `key copy is in the HTML, not generated` fails.

- [ ] **Step 6: Commit**

```bash
git add -A ':!portfolio_website.txt' ':!.claude'
git commit -m "chore: start Cutaway redesign: scaffold, fonts, static guard test, brief"
```

---

### Task 2: Tokens, base layout, header, theme and the homepage copy

**Files:**
- Create: `assets/css/site.css`, `assets/js/motion-flag.js`, `assets/js/lib/theme.js`, `assets/js/site.js`, `tests/theme.test.mjs`, `assets/img/tracker-light.webp`, `assets/img/tracker-dark.webp`
- Modify: `index.html` (full static markup of every section)

**Interfaces:**
- Produces: `resolveTheme(stored: "light"|"dark"|null, systemDark: boolean) => "light"|"dark"`; `nextTheme(current) => "light"|"dark"`; storage key `"theme"`; `<html data-theme="light|dark">`; class `motion` on `<html>` when reduced motion is not requested (set by `motion-flag.js`, which also applies the resolved theme before first paint to avoid a flash).
- CSS class names reused by Tasks 3–5 exactly as in the mockup: `.hero`, `.scrolly`, `.stage`, `.fig`, `.key`, `.bars`, `.flow`, `.plan`, `.deeds`, `.steps`, `.repos`, `.close`, `.btn`, `.btn--solid`, `.textlink`, `.num`, `[data-reveal]`, `[data-spotlight]`, `.in`, `.on`.

- [ ] **Step 1: Write the failing test** `tests/theme.test.mjs`

```js
assert.equal(resolveTheme(null, false), "light");
assert.equal(resolveTheme(null, true), "dark");
assert.equal(resolveTheme("light", true), "light");
assert.equal(resolveTheme("dark", false), "dark");
assert.equal(resolveTheme("purple", true), "dark"); // junk in storage is ignored
assert.equal(nextTheme("light"), "dark");
```

- [ ] **Step 2: Run to verify it fails** — `node --test tests/theme.test.mjs` → FAIL, module not found.
- [ ] **Step 3: Implement** `assets/js/lib/theme.js` (pure, no DOM) and `assets/js/motion-flag.js` (classic script, reads `localStorage.theme` in a try/catch, sets `data-theme` and the `motion` class). `site.js` (module): theme toggle button with `aria-pressed` and `aria-label` "Switch to dark theme"/"Switch to light theme", stores the choice; cursor spotlight on `[data-spotlight]` only when `(hover: hover) and (pointer: fine)` and motion allowed, setting `--x`/`--y` via `style.setProperty`.
- [ ] **Step 4: Port the CSS** from the mockup's `cutaway/style.css` into `assets/css/site.css` with tokens per DESIGN.md §14, `@font-face` for the two self-hosted fonts, themed `::selection`, focus ring, scrollbar colour, and `aspect-ratio` reservations for `.fig svg` (wide 860/330, tall 340/650) and `.bars svg` (760/250). Drop mockup-only rules (`.agent`, `.lead-people`).
- [ ] **Step 5: Write `index.html`** with every section's final static copy from the mockup (hero, Fig. 1 figure shell with the five key items as static `<li>`s, Placement Tracker, Trading bot with the placeholder, AI flow, How I work, Leading people, Other code shell, contact, footer). The AI section's "How the set-up works" link becomes a `<details id="agent">` under the flow with three short paragraphs from PRODUCT.md only: hooks load his notes at the start of each session and save every transcript; two custom skills (inbox sorting, weekly review) always propose changes and wait for his approval; nothing is changed without his yes. Then add real links per Global Constraints, `<link rel="preload">` for the Schibsted font, and the screenshot as `<picture>` swapping light/dark webp via a CSS class (not inline style). Convert screenshots: `ffmpeg -i <png> -c:v libwebp -quality 82 assets/img/tracker-light.webp` (and dark).
- [ ] **Step 6: Run all tests** — `node --test tests/` → PASS.
- [ ] **Step 7: Visual check** — serve the repo root (`python -m http.server 5173 --bind 127.0.0.1`), capture `/` at 1440×900 and 390×844 in both themes with Chrome DevTools; compare against the mockup captures in `.impeccable/mocks/directions/shots/`. Expected: same layout, type and colours (drawings empty until Task 3).
- [ ] **Step 8: Commit** — `feat: homepage structure, tokens, theme toggle and spotlight`.

---

### Task 3: The pipeline drawing and its scroll run

**Files:**
- Create: `assets/js/lib/pipeline-core.js`, `assets/js/pipeline.js`, `tests/pipeline.test.mjs`
- Modify: `index.html` (add `<script type="module" src="/assets/js/pipeline.js">`)

**Interfaces:**
- Produces (pure, in `pipeline-core.js`):
  - `STAGES = ["Gmail", "Pre-filter", "Claude", "Rules", "SQLite"]`
  - `makeDots(seed = 7) => Dot[]` — 84 dots; `{ fate: "keep"|1|2, rec: 0..12, o: number, sp: number, lane0: number, lane: number }`; indices 0–29 keep (rec = i % 13), 30–67 drop at stage 1 (pre-filter), 68–83 drop at stage 2 (Claude); `o = rnd()*0.34`, `sp = 0.5 + rnd()*0.06` with the Park-Miller generator from the mockup.
  - `dotState(dot, p, geo) => { main, cross, opacity, arrived: boolean }` — the mockup's `render` maths for one dot; `geo = { start, centre, stages: number[5], outs: {main, cross}[13], spread, lane, fall }`.
  - `frameState(dots, p, geo) => { reached: -1..4, lit: boolean[13], allLit: boolean }`
  - `scrollProgress({ scrollY, top, height, stageHeight, stickTop, viewport }) => 0..1` (the mockup's `progress()` with numbers passed in).
  - `shouldPin(width, height) => width >= 760 && height >= 720`
- DOM (`pipeline.js`): builds wide and tall SVGs exactly as the mockup's `pipeline()` (same coordinates, classes `call`, `out`, `out-label`, `dotm`), writes `cx`/`cy` attributes and `style.opacity` via `style.setProperty`, toggles `.on` on callouts, outputs and the static key `<li>`s, and adds class `pinned` to `.scrolly` when `shouldPin` is true. Without the `motion` class: draws the final state, no dots.

- [ ] **Step 1: Write failing tests** `tests/pipeline.test.mjs`

```js
const dots = makeDots();
assert.equal(dots.length, 84);
assert.equal(dots.filter(d => d.fate === "keep").length, 30);
assert.deepEqual(makeDots(), dots);                           // deterministic
assert.equal(frameState(dots, 0, GEO).reached, -1);           // nothing moves at the top
assert.equal(frameState(dots, 0.9, GEO).allLit, true);        // run completes by 90%
assert.equal(frameState(dots, 0.5, GEO).allLit, false);
const dropped = dots.find(d => d.fate === 1);
assert.equal(dotState(dropped, 1, GEO).opacity, 0);           // dropped dots are gone at the end
assert.equal(scrollProgress({ scrollY: 0, top: 500, height: 2070, stageHeight: 520, stickTop: 200, viewport: 900 }), 0);
assert.equal(shouldPin(1440, 900), true);
assert.equal(shouldPin(1366, 650), false);
assert.equal(shouldPin(390, 844), false);
```
`GEO` is the wide geometry from the mockup (start 20, centre 193, stages x 178/318/458/598/738, outs at x 810.5, y 148.5 + i*7.2).

- [ ] **Step 2: Run** `node --test tests/pipeline.test.mjs` → FAIL, module not found.
- [ ] **Step 3: Implement** `pipeline-core.js` by lifting the mockup maths into the pure functions above; implement `pipeline.js` DOM wiring with one passive scroll listener throttled by `requestAnimationFrame`, and only the visible SVG updated. CSS: `.scrolly.pinned { height: 230vh }`, `.scrolly.pinned .stage { position: sticky; top: max(72px, calc(50vh - 250px)) }`, unpinned otherwise.
- [ ] **Step 4: Run** `node --test tests/` → PASS.
- [ ] **Step 5: Scroll check** — with Chrome DevTools at 1440×900, capture the hero at scroll progress 0, 0.25, 0.5, 0.75, 0.95 (compute positions from `.scrolly` like the mockup check). Expected: dots flowing; callouts light in order; at 0.95 all 13 records filled and "13 applications out" at full strength. Repeat at 390×844 (unpinned, vertical) and 1366×650 (unpinned). Console: no errors, no CSP violations.
- [ ] **Step 6: Commit** — `feat: scroll-driven pipeline drawing for the Placement Tracker`.

---

### Task 4: Reveals: trading-bot graph, AI flow, leadership schedule

**Files:**
- Create: `assets/js/lib/count.js`, `assets/js/reveal.js`, `assets/js/bars.js`, `tests/count.test.mjs`
- Modify: `index.html` (module script tags), `assets/css/site.css` (reveal rules)

**Interfaces:**
- Produces: `formatPct(value: number, f: number) => string` returning `"+" + (value*f).toFixed(1) + "%"`; `RETURNS = [{label:"Buy-and-hold SPY", value:64.9, kind:"bench"}, {label:"My breakout strategy", value:25.1, kind:"mine"}, {label:"With news sentiment", value:28.4, kind:"ghost", note:"didn't hold up, left off"}]` exported from `bars.js`.
- `reveal.js`: one `IntersectionObserver` (threshold 0.35) adding `.in` once to each `[data-reveal]`, and counting up `tspan[data-to]` over 1100ms with cubic ease-out; without `motion`, adds `.in` immediately and writes final values.

- [ ] **Step 1: Failing test** — `assert.equal(formatPct(25.1, 1), "+25.1%"); assert.equal(formatPct(64.9, 0), "+0.0%"); assert.equal(formatPct(28.4, 0.5), "+14.2%");`
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** `count.js`; `bars.js` builds the Fig. 2 SVG exactly as the mockup (x0 190, k 7.6, rows y 20/102/158, axis `grow-line`, dimension path with class `draw-line` and the label "39.8 points behind"); move the AI flow and leadership timeline reveal CSS from the mockup, using `:not(.in)` for the phone overrides and **classes, not `[pathLength]` selectors**, for animated lines (DESIGN.md §15 note).
- [ ] **Step 4: Run** `node --test tests/` → PASS.
- [ ] **Step 5: Visual check** at 1440 and 390: each block captured 2.6s after scrolling into view shows its finished state; capture once with `prefersReducedMotion: reduce` and confirm finished states with no movement.
- [ ] **Step 6: Commit** — `feat: reveal animations for returns graph, AI flow and leadership schedule`.

---

### Task 5: "Other code on GitHub" with cache and committed fallback

**Files:**
- Create: `assets/js/lib/repos-core.js`, `assets/js/repos.js`, `assets/data/repos-fallback.json`, `tests/repos.test.mjs`

**Interfaces:**
- Produces: `CONFIG = { githubUsername: "Yusuf011-4023", hidden: ["testrepo", "placement-tracker", "Yusuf011-4023.github.io"], displayNames: { "github-final-project": "Simple interest calculator", "LogisticsShippinhRates": "Logistics shipping rates" }, cacheMinutes: 15 }` (exported from `repos-core.js`, the one place Yusuf edits);
  `prepareRepos(raw: ApiRepo[], config) => { name, title, description, language, url }[]` (drops forks, hidden names case-insensitively, the profile repo; maps display names; sorts by `pushed_at` newest first);
  `loadRepos({ fetchJson, storage, now, config }) => Promise<{ repos, source: "cache"|"api"|"stale-cache"|"snapshot" }>`;
  `escapeHtml(s) => string`.
- `repos.js` renders `<li>` rows into `.repos` with `textContent` (no HTML strings), each link to the repo's `html_url`; shows a "Loading from GitHub" row only until the first source resolves.

- [ ] **Step 1: Failing tests** `tests/repos.test.mjs`
  - `drops forks, hidden and profile repos` — input with a fork, `testrepo`, `placement-tracker`, `Yusuf011-4023.github.io` and two real repos → 2 results.
  - `uses display names` — `LogisticsShippinhRates` → title `Logistics shipping rates`.
  - `serves fresh cache without calling the API` — fake storage with a 5-minute-old entry, `fetchJson` that throws → `source === "cache"`.
  - `falls back to stale cache when the API fails` — 2-hour-old entry, `fetchJson` rejects with `{ status: 403 }` → `source === "stale-cache"`.
  - `falls back to the committed snapshot when the API fails and no cache exists` — empty storage, API rejects, snapshot fetch returns the JSON → `source === "snapshot"`, 2 repos.
  - `survives storage that throws` — storage whose `getItem`/`setItem` throw (private mode) → still returns API data.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** with a 10s `AbortController` timeout on the API call; API URL `https://api.github.com/users/Yusuf011-4023/repos?per_page=100&sort=pushed`; snapshot fetched from `/assets/data/repos-fallback.json`; cache key `repos-v3:Yusuf011-4023`. Generate the snapshot now with `gh api "users/Yusuf011-4023/repos?per_page=100" --jq "[.[] | {name, description, language, html_url, fork, pushed_at}]" > assets/data/repos-fallback.json` and note in README to refresh it when repos change.
- [ ] **Step 4: Run** `node --test tests/` → PASS.
- [ ] **Step 5: Browser check** — normal load lists the two repos; with DevTools network blocking `api.github.com` and storage cleared, the list still shows from the snapshot; console has no uncaught errors.
- [ ] **Step 6: Commit** — `feat: live other-code list with cache and committed fallback`.

---

### Task 6: Case-study pages

**Files:**
- Create: `placement-tracker/index.html`, `trading-bot/index.html`
- Modify: `assets/css/site.css` (case-study layout: long-form measure ≤ 65ch, section rhythm), `tests/static.test.mjs` (add both pages' key copy)

**Interfaces:**
- Consumes: header, footer, theme and tokens from Task 2 (header/footer markup copied; README notes the three places to edit them).
- Section order on both pages, as `<h2>`s: **The problem**, **What I decided**, **What broke on real data**, **The numbers**, **What I'd do differently**, **How it was built** (stack, and "built with Claude Code: I wrote the design and plan, made the decisions, reviewed and tested; the agent wrote much of the code"), then links. Copy only from PRODUCT.md and DESIGN.md §8.

- [ ] **Step 1: Failing test** — extend `key copy` checks: tracker page contains `Please check`, `about 2,200 emails`, `13`, `40+`, `labelled sample`, `one month of mail`; bot page contains `+25.1%`, `+64.9%`, `948`, `£200`, `15%`, `split-adjusted`, `survivorship`, `Code available on request`.
- [ ] **Step 2: Run** → FAIL (pages missing).
- [ ] **Step 3: Write both pages.** Tracker reuses Fig. 1 statically (final state) and the screenshot; bot page reuses Fig. 2 and lists the budget and risk rules (PRODUCT.md), the sentiment result and why it stays off, and the three do-differently items plus the kept holdout. Bot page keeps the dashboard placeholder until Task 7.
- [ ] **Step 4: Run** `node --test tests/` → PASS.
- [ ] **Step 5: Visual check** both pages at 1440 and 390, both themes.
- [ ] **Step 6: Commit** — `feat: Placement Tracker and Trading bot case studies`.

---

### Task 7: Trading-bot dashboard image (gated)

**Files:**
- Create: `assets/img/bot-dashboard.webp` (only after the checks pass)
- Modify: `index.html`, `trading-bot/index.html` (replace the placeholder with `<img>` + alt text)

- [ ] **Step 1: Capture.** In `C:\Users\yusuf\trading-bot` run `uv run bot dashboard` (read-only, 127.0.0.1:8501), capture at 1440 wide with Chrome DevTools, then stop it. Never run any other `bot` command.
- [ ] **Step 2: Blur.** With ffmpeg `boxblur` regions, blur every account identifier, balance, equity, cash, position size, P&L figure, order ID, date-stamped trade row and anything personal. Keep labels and chart shapes.
- [ ] **Step 3: Independent check.** Dispatch a fresh subagent with only the blurred image and this brief: "List anything readable that identifies an account, a person, a balance, a position size or a trade." Expected: "nothing readable". Re-blur and re-check until it says so.
- [ ] **Step 4: Show Yusuf** the before/after and the checker's report; publish only on his yes.
- [ ] **Step 5: Commit** — `feat: blurred trading-bot dashboard image`.

---

### Task 8: Web CV, social preview, SEO files and 404

**Files:**
- Create: `cv/Yusuf-Aslam-CV.pdf`, `assets/img/og.png` (1200×630), `favicon.svg`, `robots.txt`, `sitemap.xml`, `404.html`
- Vault: `Areas/Placements/CV/src/CV - Web (2026-12-02).html` and a row in `CV versions.md`

- [ ] **Step 1: Failing test** — extend `tests/static.test.mjs`: `robots.txt` contains `Sitemap: https://yusuf011-4023.github.io/sitemap.xml`; `sitemap.xml` lists `/`, `/placement-tracker/`, `/trading-bot/`; `cv/Yusuf-Aslam-CV.pdf` and `assets/img/og.png` exist; `404.html` passes the page checks.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: CV.** Copy the Instil CV source to the new vault file; remove the phone number; change "over 500 automated tests" to "948 automated tests, phases 1–7 built test-first" (PRODUCT.md); print to PDF with `msedge --headless --print-to-pdf="cv/Yusuf-Aslam-CV.pdf" --no-pdf-header-footer <file>`. Read the PDF back to confirm one A4 page and no phone number. **Show Yusuf before commit.**
- [ ] **Step 4: Social preview.** Build a 1200×630 card (name, headline, the red "2,200 emails in, 13 applications out" dimension line, Cutaway colours) as a throwaway HTML file under `.impeccable/mocks/og/` (not shipped), capture with Chrome DevTools at 1200×630 into `assets/img/og.png`.
- [ ] **Step 5: SEO files and 404.** `robots.txt` allows all and names the sitemap; `404.html` in the page shell: "This page doesn't exist." with links Home, Placement Tracker, Trading bot.
- [ ] **Step 6: Run** `node --test tests/` → PASS.
- [ ] **Step 7: Commit** — `feat: web CV, social preview, robots, sitemap and 404`.

---

### Task 9: Verify, review and document (DESIGN.md Step 6)

**Files:**
- Modify: `README.md` (how to edit), `DESIGN.md` (anything the build changed), vault `Projects/Portfolio website.md`

- [ ] **Step 1: README "How to edit"** — text (which file, which section), colours (the token table in `site.css`), contact links and pinned/hidden repos (`CONFIG` in `assets/js/lib/repos-core.js`), refreshing `repos-fallback.json`, the CV (vault source → PDF command), header/footer copies on three pages, running tests (`node --test tests/`) and previewing (`python -m http.server`).
- [ ] **Step 2: Side-by-side with the mockup** at 390, 768 and 1440, both themes, plus the hero at five scroll positions; send Yusuf the pairs; fix drift.
- [ ] **Step 3: Chrome DevTools** — Lighthouse mobile and desktop (target 95+ in Accessibility, Best Practices, SEO; Performance via trace: LCP below the 2,059 ms baseline on Slow 4G with 4× CPU, CLS ≤ 0.05), console errors and CSP violations zero, no failed requests, reduced-motion pass.
- [ ] **Step 4: Reviews in order:** `impeccable` polish/audit and `impeccable detect --json --changed`, `security-review`, `code-review` on the branch, then `simplify`; fix findings and re-run `node --test tests/`.
- [ ] **Step 5: Before/after report** against the Step 1 baseline (Lighthouse table, LCP, critique score) in the vault note.
- [ ] **Step 6: Commit** — `docs: how-to-edit guide and verification fixes`.
- [ ] **Step 7: Stop.** Show the final preview and a summary of changes; push, PR and merge only on Yusuf's explicit go-ahead (DESIGN.md Step 7).
