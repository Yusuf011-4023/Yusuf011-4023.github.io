// The light/dark toggle. The first-paint choice (stored choice, else the system setting)
// is made by assets/js/motion-flag.js, which stores under the same key.
export const STORAGE_KEY = "theme";

export function nextTheme(current) {
  return current === "dark" ? "light" : "dark";
}
