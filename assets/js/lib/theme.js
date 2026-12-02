// Theme choice: a stored choice beats the system setting; anything else in storage is ignored.
export const STORAGE_KEY = "theme";

export function resolveTheme(stored, systemDark) {
  if (stored === "light" || stored === "dark") return stored;
  return systemDark ? "dark" : "light";
}

export function nextTheme(current) {
  return current === "dark" ? "light" : "dark";
}
