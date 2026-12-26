import { isPoint, placeName } from "./geo.js";
// Sample depot in west Kanpur; replace with the real transfer station.
export const DEPOT = { lat: 26.466, lng: 80.243, name: "Panki side depot (sample)" };
export const REPORT_KG = 150; // assumed load for a street garbage report with no weight
export const PICKUP_KG = 60; // assumed load for a household pickup with no weight

export const wasteStops = (reports, pickups) => [
  ...reports.filter((r) => r.category === "garbage" && r.status === "open").map((r) => ({ id: r.id, name: `Report, ${r.place}`, lat: r.location.lat, lng: r.location.lng, kg: REPORT_KG, at: r.createdAt })),
  ...pickups.filter((p) => p.status !== "Completed" && isPoint(p.location)).map((p) => ({ id: p.id, name: `Pickup, ${p.sample ? p.address : placeName(p.location)}`, lat: p.location.lat, lng: p.location.lng, kg: p.kg || PICKUP_KG, at: Date.parse(p.timestamp) || 0 })),
].sort((a, b) => a.at - b.at);
