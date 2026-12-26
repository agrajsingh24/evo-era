export const KANPUR = { lat: 26.4499, lng: 80.3319 };
const EARTH_RADIUS = 6371000;
const rad = (deg) => (deg * Math.PI) / 180;

export function distance(a, b) {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2
    + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * EARTH_RADIUS * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function pathLength(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += distance(points[i - 1], points[i]);
  return total;
}

export const isPoint = (p) => Number.isFinite(p?.lat) && Number.isFinite(p?.lng)
  && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180 && !(p.lat === 0 && p.lng === 0);

// Approximate locality centres, for readable labels only. These are not official ward boundaries.
export const LOCALITIES = [
  { name: "Kalyanpur", lat: 26.499, lng: 80.252 },
  { name: "Kakadeo", lat: 26.478, lng: 80.298 },
  { name: "Swaroop Nagar", lat: 26.484, lng: 80.318 },
  { name: "Civil Lines", lat: 26.471, lng: 80.352 },
  { name: "Govind Nagar", lat: 26.447, lng: 80.308 },
  { name: "Kidwai Nagar", lat: 26.432, lng: 80.33 },
  { name: "Barra", lat: 26.424, lng: 80.287 },
  { name: "Jajmau", lat: 26.43, lng: 80.41 },
];

export function placeName(point) {
  const near = LOCALITIES.map((l) => ({ name: l.name, d: distance(point, l) })).sort((a, b) => a.d - b.d)[0];
  return near.d < 4000 ? near.name : `${point.lat.toFixed(3)}, ${point.lng.toFixed(3)}`;
}
