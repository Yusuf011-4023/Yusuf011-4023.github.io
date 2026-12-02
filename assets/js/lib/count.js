// Count-up helpers for the returns graph.
export const easeOut = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
export const formatPct = (value, f) => {
  const v = (value * f).toFixed(1);
  return v.startsWith("-") ? `${v}%` : `+${v}%`;
};
