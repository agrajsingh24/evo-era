import { distance } from "./geo.js";

// Roads are longer than straight lines. 1.3 is a common planning factor, not a measurement.
export const ROAD_FACTOR = 1.3;

const tripMetres = (depot, stops) => {
  if (!stops.length) return 0;
  let total = distance(depot, stops[0]) + distance(stops.at(-1), depot);
  for (let i = 1; i < stops.length; i++) total += distance(stops[i - 1], stops[i]);
  return total;
};

// A stop bigger than one truck becomes several full loads.
const splitLoads = (stops, capacity) => stops.flatMap((s) => {
  const parts = Math.ceil(s.kg / capacity);
  return Array.from({ length: parts }, (_, i) => ({ ...s, kg: i < parts - 1 ? capacity : s.kg - capacity * (parts - 1) }));
});

function improveOrder(depot, stops) {
  let best = stops;
  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 0; i < best.length - 1; i++) {
      for (let j = i + 1; j < best.length; j++) {
        const next = [...best.slice(0, i), ...best.slice(i, j + 1).reverse(), ...best.slice(j + 1)];
        if (tripMetres(depot, next) < tripMetres(depot, best) - 0.01) { best = next; improved = true; }
      }
    }
  }
  return best;
}

// Clarke-Wright savings under a capacity limit, then 2-opt inside every trip.
export function planTrips(depot, rawStops, capacity) {
  if (!(capacity > 0)) throw new Error("Truck capacity must be more than zero.");
  const stops = splitLoads(rawStops.filter((s) => s.kg > 0), capacity);
  let trips = stops.map((s) => [s]);
  const load = (t) => t.reduce((n, s) => n + s.kg, 0);
  const savings = [];
  for (let i = 0; i < stops.length; i++) {
    for (let j = i + 1; j < stops.length; j++) {
      savings.push([distance(depot, stops[i]) + distance(depot, stops[j]) - distance(stops[i], stops[j]), stops[i], stops[j]]);
    }
  }
  savings.sort((a, b) => b[0] - a[0]);
  for (const [gain, a, b] of savings) {
    if (gain <= 0) break;
    const ta = trips.find((t) => t.includes(a));
    const tb = trips.find((t) => t.includes(b));
    if (ta === tb || load(ta) + load(tb) > capacity) continue;
    const endA = ta[0] === a || ta.at(-1) === a;
    const endB = tb[0] === b || tb.at(-1) === b;
    if (!endA || !endB) continue;
    const left = ta.at(-1) === a ? ta : [...ta].reverse();
    const right = tb[0] === b ? tb : [...tb].reverse();
    trips = [...trips.filter((t) => t !== ta && t !== tb), [...left, ...right]];
  }
  return trips.map((t) => {
    const ordered = improveOrder(depot, t);
    return { stops: ordered, kg: load(ordered), metres: tripMetres(depot, ordered) * ROAD_FACTOR };
  });
}

// What happens today if a truck simply works down the list and tips when it is full.
export function listOrderMetres(depot, rawStops, capacity) {
  let total = 0, trip = [], kg = 0;
  for (const s of splitLoads(rawStops.filter((x) => x.kg > 0), capacity)) {
    if (kg + s.kg > capacity) { total += tripMetres(depot, trip); trip = []; kg = 0; }
    trip.push(s); kg += s.kg;
  }
  return (total + tripMetres(depot, trip)) * ROAD_FACTOR;
}

// Longest trip first, always to the truck with the least distance so far.
export function assignTrucks(trips, count) {
  const trucks = Array.from({ length: count }, (_, i) => ({ name: `Truck ${i + 1}`, trips: [], metres: 0, kg: 0 }));
  for (const trip of [...trips].sort((a, b) => b.metres - a.metres)) {
    const t = trucks.reduce((m, x) => (x.metres < m.metres ? x : m));
    t.trips.push(trip); t.metres += trip.metres; t.kg += trip.kg;
  }
  return trucks;
}

export const directionsUrl = (depot, stops) => {
  const at = (p) => `${p.lat},${p.lng}`;
  const q = new URLSearchParams({ api: "1", origin: at(depot), destination: at(depot), waypoints: stops.slice(0, 9).map(at).join("|"), travelmode: "driving" });
  return `https://www.google.com/maps/dir/?${q}`;
};
