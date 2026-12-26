import { useMemo, useState } from "react";
import { useCity } from "./city.js";
import { summarise, hotspots, groupBy } from "../lib/insights.js";
import { wasteStops } from "../lib/waste.js";
import { LINES, roadIssuesOnLine } from "../lib/transit.js";

// Every number on the overview screens comes from here, so they always agree.
export function useOps() {
  const city = useCity();
  const [now] = useState(() => Date.now());
  return useMemo(() => {
    const roadIssues = new Set(LINES.flatMap((l) => roadIssuesOnLine(l, city.reports).map((x) => x.report.id))).size;
    return { ...city, now, s: summarise(city.reports, now), spots: hotspots(city.reports), stops: wasteStops(city.reports, city.pickups), roadIssues, byCategory: groupBy(city.reports, "category", now) };
  }, [city, now]);
}
export const percent = (x) => (x === null ? "–" : `${Math.round(x * 100)}%`);
export const hours = (x) => (x === null ? "–" : `${Math.round(x)}h`);
