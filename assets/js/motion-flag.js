// Runs before first paint (classic script in <head>): applies the theme so there is no flash,
// and turns motion on only when the visitor has not asked for reduced motion.
// tests/theme.test.mjs runs this file against a fake page.
(function () {
  var root = document.documentElement, stored = null;
  try { stored = localStorage.getItem("theme"); } catch (e) { /* storage blocked: follow the system */ }
  var systemDark = matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = stored === "light" || stored === "dark" ? stored : systemDark ? "dark" : "light";
  // Address-bar colour follows the chosen theme (same values as THEME_COLORS in lib/theme.js).
  var color = root.dataset.theme === "dark" ? "#121417" : "#F5F6F7";
  var metas = document.querySelectorAll('meta[name="theme-color"]');
  for (var i = 0; i < metas.length; i++) metas[i].setAttribute("content", color);
  root.classList.add("js");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) root.classList.add("motion");
})();
