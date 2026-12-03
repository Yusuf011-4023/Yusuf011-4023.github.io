// Theme toggle and the hero's cursor spotlight.
import { nextTheme, paintThemeColor, STORAGE_KEY } from "./lib/theme.js";

const root = document.documentElement;

const toggles = [...document.querySelectorAll("[data-theme-toggle]")];
// Keeps the toggle's pressed state and the address-bar colour in step with the theme.
const sync = () => {
  toggles.forEach((btn) => btn.setAttribute("aria-pressed", String(root.dataset.theme === "dark")));
  paintThemeColor(document, root.dataset.theme);
};

for (const btn of toggles) {
  btn.addEventListener("click", () => {
    root.dataset.theme = nextTheme(root.dataset.theme);
    try { localStorage.setItem(STORAGE_KEY, root.dataset.theme); } catch { /* private mode: choice lasts this page only */ }
    sync();
  });
}
sync();

// A page restored by Back/Forward (or open in another tab) may predate the visitor's latest choice.
const reapply = () => {
  let stored = null;
  try { stored = localStorage.getItem(STORAGE_KEY); } catch { /* storage blocked */ }
  if (stored === "light" || stored === "dark") root.dataset.theme = stored;
  sync();
};
addEventListener("pageshow", (e) => { if (e.persisted) reapply(); });
addEventListener("storage", (e) => { if (e.key === STORAGE_KEY) reapply(); });

// Spotlight: desktop with a fine pointer, and only when motion is welcome.
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
if (fine && root.classList.contains("motion")) {
  for (const el of document.querySelectorAll("[data-spotlight]")) {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--x", `${e.clientX - r.left}px`);
      el.style.setProperty("--y", `${e.clientY - r.top}px`);
      el.classList.add("is-lit");
    });
    el.addEventListener("pointerleave", () => el.classList.remove("is-lit"));
  }
}
