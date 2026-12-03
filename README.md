# Yusuf Aslam · Portfolio

My personal portfolio site, live at **https://yusuf011-4023.github.io/**

A homepage and two case studies (Placement Tracker, Trading bot) in the "Cutaway" style: technical drawings that measure real results. Plain HTML, CSS and JavaScript with no build step; GitHub Pages publishes the `main` branch. The design brief is in `DESIGN.md` and the facts the site may use are in `PRODUCT.md`.

## Files

| File | What it is |
|---|---|
| `index.html` | Homepage: all its text |
| `placement-tracker/index.html`, `trading-bot/index.html` | The two case studies |
| `404.html` | "This page doesn't exist" page |
| `assets/css/site.css` | All styling; colours at the top |
| `assets/js/lib/repos-core.js` | Settings for the "Other code on GitHub" list |
| `assets/js/pipeline.js`, `bars.js`, `reveal.js` | Fig. 1 (pipeline), Fig. 2 (returns graph), the scroll reveals |
| `assets/js/site.js`, `motion-flag.js` | Light/dark toggle, cursor spotlight, reduced-motion switch |
| `assets/data/repos-fallback.json` | Snapshot of my repos, used when GitHub is down |
| `cv/Yusuf-Aslam-CV.pdf` | The CV people download |
| `tests/` | Automated checks (not published) |

## How to edit

- **Text:** edit the HTML file for that page. Every sentence is plain text in the HTML, in the order it appears on the page. Never use an em dash (the tests reject it), and keep facts to what `PRODUCT.md` allows.
- **Header and footer:** they are copied into four files (`index.html`, `placement-tracker/index.html`, `trading-bot/index.html`, `404.html`), each marked with a `Header:` / `Footer:` comment. Change all four.
- **Colours:** the two token blocks at the top of `assets/css/site.css` (light, then dark; the dark values appear twice, once for the toggle and once for visitors without JavaScript). Keep every text colour at 4.5:1 contrast or better. If you change `--ground`, change the browser's address-bar colour to match: `THEME_COLORS` in `assets/js/lib/theme.js`, the two colours in `assets/js/motion-flag.js`, and the two `theme-color` lines in each page's `<head>` (the tests check they all agree).
- **Contact links:** search the HTML files for `mailto:` and `linkedin.com` and replace every match.
- **Hide a repo or rename it in "Other code on GitHub":** edit `CONFIG` in `assets/js/lib/repos-core.js` (`hidden` and `displayNames`).
- **Refresh the "Other code" snapshot** whenever your public repos change (it is shown if GitHub is down or rate-limited):

  ```
  gh api "users/Yusuf011-4023/repos?per_page=100" --jq "[.[] | {name, description, language, html_url, fork, pushed_at}]" > assets/data/repos-fallback.json
  ```
- **The CV:** edit the source in the Obsidian vault (`Areas/Placements/CV/src/CV - Web (2026-12-02).html`, no phone number), then print it to the PDF. Replace `<repo>` with the full path of this folder and `<vault>` with the full path of the vault:

  ```
  & "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless --no-pdf-header-footer --print-to-pdf="<repo>\cv\Yusuf-Aslam-CV.pdf" "<vault>\Areas\Placements\CV\src\CV - Web (2026-12-02).html"
  ```

## Rules the code keeps

- **Strict Content Security Policy** on every page: no inline `<style>`, `style="..."` or inline `<script>`. In JavaScript, set styles with `el.style.setProperty(...)`, never `setAttribute("style", ...)`.
- **Reduced motion and no JavaScript** show every drawing finished, with the facts in the HTML.
- **Touch targets** are at least 44px.

## Check and preview

```
node --test "tests/*.test.mjs"
```

```
python -m http.server 5173 --bind 127.0.0.1
```

Then open http://localhost:5173/. Pushing to `main` updates the live site within a minute or two.
