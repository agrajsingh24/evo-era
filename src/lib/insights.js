import { CATEGORIES } from "./categories.js";
import { dbscan } from "./ml/dbscan.js";
import { median } from "./stats.js";

const HOUR = 3600_000;
export const ANSWER_WINDOW_HOURS = 72;


export const isLate = (r, now) => r.status === "open" && now - r.createdAt > CATEGORIES[r.category].targetHours * HOUR;
export const isUnanswered = (r, now) => r.status === "confirm" && now - r.updatedAt > ANSWER_WINDOW_HOURS * HOUR;
export const isDoubtful = (r) => r.status === "review" || (r.status === "open" && r.reopened > 0);

export function summarise(reports, now) {
  const claimed = reports.filter((r) => r.claims > 0);
  const verified = reports.filter((r) => r.status === "verified");
  return {
    total: reports.length,
    open: reports.filter((r) => r.status === "open").length,
    late: reports.filter((r) => isLate(r, now)).length,
    claimed: claimed.length,
    verified: verified.length,
    waiting: reports.filter((r) => r.status === "confirm").length,
    unanswered: reports.filter((r) => isUnanswered(r, now)).length,
    review: reports.filter((r) => r.status === "review").length,
    doubtful: reports.filter(isDoubtful).length,
    reopened: reports.filter((r) => r.reopened > 0).length,
    verifiedRate: claimed.length ? verified.length / claimed.length : null,
    medianHours: median(verified.map((r) => (r.verifiedAt - r.createdAt) / HOUR)),
  };
}

export function groupBy(reports, key, now) {
  const groups = Map.groupBy ? Map.groupBy(reports, (r) => r[key]) : reports.reduce((m, r) => m.set(r[key], [...(m.get(r[key]) || []), r]), new Map());
  return [...groups].map(([name, list]) => ({ name, ...summarise(list, now) })).sort((a, b) => b.total - a.total);
}

// DBSCAN groups unresolved reports by density and leaves one-off reports out as noise.
export function hotspots(reports, radius = 350, minimum = 3) {
  const left = reports.filter((r) => r.status !== "verified");
  const labels = dbscan(left.map((r) => r.location), radius, minimum);
  return [...new Set(labels.filter((l) => l >= 0))].map((l) => {
    const group = left.filter((_, i) => labels[i] === l);
    const mean = (k) => group.reduce((s, r) => s + r.location[k], 0) / group.length;
    return { lat: mean("lat"), lng: mean("lng"), place: group[0].place, count: group.length, radius };
  }).sort((a, b) => b.count - a.count);
}
