// Runs before first paint (classic script in <head>): applies the theme so there is no flash,
// and turns motion on only when the visitor has not asked for reduced motion.
// Keep the theme rule in step with assets/js/lib/theme.js.
(function () {
  var root = document.documentElement, stored = null;
  try { stored = localStorage.getItem("theme"); } catch (e) { /* storage blocked: follow the system */ }
  var systemDark = matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = stored === "light" || stored === "dark" ? stored : systemDark ? "dark" : "light";
  root.classList.add("js");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) root.classList.add("motion");
})();
