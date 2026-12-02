// Theme toggle and the hero's cursor spotlight.
import { resolveTheme, nextTheme, STORAGE_KEY } from "./lib/theme.js";

const root = document.documentElement;

function readStored() {
  try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
}

for (const btn of document.querySelectorAll("[data-theme-toggle]")) {
  const sync = () => {
    const dark = root.dataset.theme === "dark";
    btn.setAttribute("aria-pressed", String(dark));
    btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  };
  root.dataset.theme ||= resolveTheme(readStored(), matchMedia("(prefers-color-scheme: dark)").matches);
  sync();
  btn.addEventListener("click", () => {
    root.dataset.theme = nextTheme(root.dataset.theme);
    try { localStorage.setItem(STORAGE_KEY, root.dataset.theme); } catch { /* private mode: choice lasts this page only */ }
    sync();
  });
}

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
