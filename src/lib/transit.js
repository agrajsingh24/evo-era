import { distance, isPoint } from "./geo.js";
import { readCsv } from "./csv.js";

// Two illustrative corridors with approximate stop positions, not a published city timetable.
export const LINES = [
  { id: "A", name: "Kalyanpur to Civil Lines", headway: 10, stops: [
    { name: "Kalyanpur", lat: 26.499, lng: 80.252 }, { name: "Rawatpur", lat: 26.486, lng: 80.281 },
    { name: "Kakadeo", lat: 26.478, lng: 80.298 }, { name: "Swaroop Nagar", lat: 26.482, lng: 80.318 },
    { name: "Civil Lines", lat: 26.471, lng: 80.352 }] },
  { id: "B", name: "Barra to Jajmau", headway: 12, stops: [
    { name: "Barra", lat: 26.424, lng: 80.287 }, { name: "Govind Nagar", lat: 26.44, lng: 80.308 },
    { name: "Kidwai Nagar", lat: 26.432, lng: 80.33 }, { name: "Naubasta Road", lat: 26.426, lng: 80.362 },
    { name: "Jajmau", lat: 26.43, lng: 80.41 }] },
];
export const CRUISE = 5; // metres per second, about 18 km/h in city traffic
const MAX_OFF_ROUTE = 300;

export function measureLine(line) {
  let sum = 0;
  return line.stops.map((s, i) => { if (i) sum += distance(line.stops[i - 1], s); return { ...s, along: sum }; });
}
export const lineLength = (line) => measureLine(line).at(-1).along;

export function pointAt(line, along) {
  const stops = measureLine(line);
  const i = Math.max(1, stops.findIndex((s) => s.along >= along));
  const [a, b] = [stops[i - 1], stops[i]];
  const f = Math.min(1, Math.max(0, (along - a.along) / (b.along - a.along)));
  return { lat: a.lat + (b.lat - a.lat) * f, lng: a.lng + (b.lng - a.lng) * f };
}

// Nearest point on the line: how far along it is, and how far off the line the bus is.
export function snapToLine(line, p) {
  const stops = measureLine(line);
  const kx = Math.cos((p.lat * Math.PI) / 180);
  let best = { off: Infinity, along: 0 };
  for (let i = 1; i < stops.length; i++) {
    const [a, b] = [stops[i - 1], stops[i]];
    const dx = (b.lng - a.lng) * kx, dy = b.lat - a.lat;
    const f = Math.min(1, Math.max(0, ((p.lng - a.lng) * kx * dx + (p.lat - a.lat) * dy) / (dx * dx + dy * dy)));
    const q = { lat: a.lat + dy * f, lng: a.lng + (b.lng - a.lng) * f };
    const off = distance(p, q);
    if (off < best.off) best = { off, along: a.along + f * (b.along - a.along) };
  }
  return best;
}

export function sampleBuses(line, seconds) {
  const drift = { A: [0, 500, 90, 0], B: [0, 560, 60, 0] }[line.id];
  const length = lineLength(line);
  return drift.map((late, i) => {
    const along = (seconds * CRUISE + length - i * line.headway * 60 * CRUISE - late * CRUISE + 4 * length) % length;
    return { id: `${line.id}${i + 1}`, line: line.id, along, ...pointAt(line, along) };
  });
}

export function readBuses(csv) {
  const latest = new Map();
  readCsv(csv, ["bus_id", "line", "lat", "lng"], ["bus_id", "line"]).forEach((r, i) => {
    const line = LINES.find((l) => l.id === r.line.toUpperCase());
    if (!line) throw new Error(`Row ${i + 2}: line must be ${LINES.map((l) => l.id).join(" or ")}.`);
    if (!r.bus_id || !isPoint(r)) throw new Error(`Row ${i + 2}: a bus id and a valid position are needed.`);
    const at = snapToLine(line, r);
    latest.set(r.bus_id, { id: r.bus_id, line: line.id, lat: r.lat, lng: r.lng, along: at.along, offRoute: at.off > MAX_OFF_ROUTE });
  });
  return [...latest.values()];
}

// Gap between neighbouring buses, in minutes at cruising speed, compared with the plan.
export function headways(line, buses) {
  const order = buses.filter((b) => b.line === line.id && !b.offRoute).sort((a, b) => b.along - a.along);
  return order.slice(1).map((bus, i) => {
    const minutes = (order[i].along - bus.along) / CRUISE / 60;
    return { ahead: order[i].id, behind: bus.id, minutes, state: minutes < line.headway * 0.5 ? "bunched" : minutes > line.headway * 1.6 ? "gap" : "ok" };
  });
}

export function arrivals(line, buses, stopName) {
  const stop = measureLine(line).find((s) => s.name === stopName);
  return buses.filter((b) => b.line === line.id && !b.offRoute && b.along <= stop.along)
    .map((b) => ({ id: b.id, minutes: (stop.along - b.along) / CRUISE / 60 })).sort((a, b) => a.minutes - b.minutes);
}

// Unresolved potholes, drains and leaks close enough to a line to slow buses down.
export const roadIssuesOnLine = (line, reports, within = 250) => reports
  .filter((r) => ["pothole", "drain", "water"].includes(r.category) && r.status !== "verified")
  .map((r) => ({ report: r, metres: Math.round(snapToLine(line, r.location).off) }))
  .filter((x) => x.metres <= within).sort((a, b) => a.metres - b.metres);
