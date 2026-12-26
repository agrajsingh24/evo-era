import { distance, pathLength, isPoint } from "./geo.js";
import { readCsv } from "./csv.js";
import { outliers } from "./ml/anomaly.js";

export const DRONE_COLUMNS = ["time_s", "lat", "lng", "alt_m", "speed_ms", "battery_pct", "satellites"];
export const DRONE_LIMITS = { maxAltitude: 120, lowBattery: 25, minSatellites: 8, maxGapSeconds: 5 };

export function readFlight(csv) {
  const rows = readCsv(csv, DRONE_COLUMNS).sort((a, b) => a.time_s - b.time_s);
  const bad = rows.findIndex((r) => !isPoint(r));
  if (bad >= 0) throw new Error(`Row ${bad + 2}: the position is not valid.`);
  return rows;
}

// Turns raw telemetry into the moments a pilot or officer has to know about.
export function analyseFlight(points, fence) {
  const rules = [
    ["altitude", (p) => p.alt_m > DRONE_LIMITS.maxAltitude, (p) => `${Math.round(p.alt_m)} m, limit ${DRONE_LIMITS.maxAltitude} m`],
    ["battery", (p) => p.battery_pct <= DRONE_LIMITS.lowBattery, (p) => `${Math.round(p.battery_pct)}% left`],
    ["fence", (p) => distance(p, fence) > fence.radius, (p) => `${Math.round(distance(p, fence) - fence.radius)} m outside`],
    ["gps", (p) => p.satellites < DRONE_LIMITS.minSatellites, (p) => `${p.satellites} satellites`],
  ];
  const alerts = [];
  const active = new Set();
  points.forEach((p, i) => {
    const gap = i ? p.time_s - points[i - 1].time_s : 0;
    if (gap > DRONE_LIMITS.maxGapSeconds) alerts.push({ type: "link", at: p.time_s, detail: `no data for ${Math.round(gap)} s`, index: i });
    for (const [type, test, detail] of rules) {
      if (!test(p)) active.delete(type);
      else if (!active.has(type)) { active.add(type); alerts.push({ type, at: p.time_s, detail: detail(p), index: i }); }
    }
  });
  alerts.push(...unusualMoments(points));
  alerts.sort((a, b) => a.at - b.at);
  return {
    alerts,
    metres: pathLength(points),
    seconds: points.length ? points.at(-1).time_s - points[0].time_s : 0,
    topAltitude: Math.max(...points.map((p) => p.alt_m)),
    batteryUsed: points.length ? points[0].battery_pct - points.at(-1).battery_pct : 0,
  };
}

// Learns what is normal for this flight and flags readings far outside it, with no fixed limit.
function unusualMoments(points) {
  if (points.length < 20) return [];
  const rate = (key) => points.slice(1).map((p, i) => (p[key] - points[i][key]) / Math.max(0.1, p.time_s - points[i].time_s));
  const describe = [["drain", rate("battery_pct"), 0.02, (o) => `${Math.abs(o.value).toFixed(1)}% per second, usually ${Math.abs(o.typical).toFixed(1)}`],
    ["climb", rate("alt_m"), 0.5, (o) => `${Math.abs(o.value).toFixed(0)} m per second, usually ${Math.abs(o.typical).toFixed(0)}`]];
  return describe.flatMap(([type, values, floor, detail]) => outliers(values, { floor }).map((o) => ({ type, at: points[o.index + 1].time_s, detail: detail(o), index: o.index + 1, learned: true })));
}

// A made-up survey over a drain in Jajmau, with faults placed on purpose to exercise the alerts.
export const SAMPLE_FENCE = { lat: 26.431, lng: 80.407, radius: 455 };
export function sampleFlight() {
  const points = [];
  let t = 0;
  for (let row = 0; row < 8; row++) {
    for (let step = 0; step <= 20; step++) {
      const x = row % 2 ? 20 - step : step;
      if (row === 5 && step > 8 && step < 13) { t += 3; continue; }
      points.push({
        time_s: t,
        lat: +(26.4286 + row * 0.0007).toFixed(6),
        lng: +(80.4035 + x * 0.00034 + (row === 3 && step === 0 ? 0.0024 : 0)).toFixed(6),
        alt_m: row === 2 && step > 6 && step < 11 ? 126 : 60 + (step % 3),
        speed_ms: 8 + (step % 4) * 0.4,
        battery_pct: +(98 - t * 0.145 - (row > 4 || (row === 4 && step > 10) ? 5 : 0)).toFixed(1),
        satellites: row === 6 && step < 5 ? 6 : 14,
      });
      t += 3;
    }
  }
  return points;
}
