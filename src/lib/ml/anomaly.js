import { median } from "../stats.js";

// Robust outliers: how far each value sits from the median, in units of typical spread (MAD).
// Unlike a mean and standard deviation, one extreme reading cannot hide the others.
export function outliers(values, { threshold = 6, floor = 1e-6 } = {}) {
  const mid = median(values);
  if (mid === null) return [];
  const spread = Math.max(floor, 1.4826 * median(values.map((v) => Math.abs(v - mid))));
  return values.flatMap((v, index) => { const score = Math.abs(v - mid) / spread; return score > threshold ? [{ index, value: v, typical: mid, score }] : []; });
}
