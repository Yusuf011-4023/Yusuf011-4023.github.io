// Formats the returns graph's count-up: a share f (0..1) of the final value, with its sign.
export const formatPct = (value, f) => {
  const v = (value * f).toFixed(1);
  return v.startsWith("-") ? `${v}%` : `+${v}%`;
};
