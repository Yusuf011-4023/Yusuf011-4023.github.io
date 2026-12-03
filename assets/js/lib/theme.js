// The light/dark toggle. The first-paint choice (stored choice, else the system setting)
// is made by assets/js/motion-flag.js, which stores under the same key.
export const STORAGE_KEY = "theme";

// The browser's address-bar colour for each theme: the --ground token in assets/css/site.css.
// motion-flag.js and the theme-color metas in every page repeat these values (tests/theme.test.mjs checks they agree).
export const THEME_COLORS = { light: "#F5F6F7", dark: "#121417" };

export function nextTheme(current) {
  return current === "dark" ? "light" : "dark";
}

// Points every theme-color meta at the chosen theme, so the address bar follows the toggle, not only the system.
export function paintThemeColor(doc, theme) {
  for (const meta of doc.querySelectorAll('meta[name="theme-color"]')) meta.setAttribute("content", THEME_COLORS[theme] || THEME_COLORS.light);
}
