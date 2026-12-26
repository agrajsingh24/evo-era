import { useMemo, useState } from "react";
import { useCity } from "../../services/city.js";
import { planTrips, listOrderMetres, assignTrucks, directionsUrl, ROAD_FACTOR } from "../../lib/routing.js";
import { DEPOT, REPORT_KG, wasteStops } from "../../lib/waste.js";
import CityMap from "../../components/evo/CityMap.jsx";
import { Figure, km } from "../../components/evo/ui.jsx";

const COLORS = ["#0b4ea2", "#b4430c", "#11723a", "#7a2f8f", "#5a4a00"];
export default function WasteRoutes() {
  const { reports, pickups } = useCity();
  const [count, setCount] = useState(2);
  const [capacity, setCapacity] = useState(900);
  const stops = useMemo(() => wasteStops(reports, pickups), [reports, pickups]);
  const { trucks, planned, listed } = useMemo(() => {
    const trips = planTrips(DEPOT, stops, capacity);
    return { trucks: assignTrucks(trips, count), planned: trips.reduce((n, t) => n + t.metres, 0), listed: listOrderMetres(DEPOT, stops, capacity) };
  }, [stops, count, capacity]);
  const lines = useMemo(() => trucks.flatMap((t, i) => t.trips.map((trip, j) => ({ id: `${i}-${j}`, color: COLORS[i], points: [DEPOT, ...trip.stops, DEPOT], dashed: j > 0 }))), [trucks]);
  const markers = useMemo(() => [{ ...DEPOT, id: "depot", kind: "depot", title: DEPOT.name },
    ...trucks.flatMap((t, i) => { let n = 0; return t.trips.flatMap((trip, j) => trip.stops.map((s, k) => ({ id: `${i}${j}${k}`, lat: s.lat, lng: s.lng, kind: "stop", text: String(++n), title: s.name, lines: [`${s.kg} kg`, `${t.name}, stop ${n}`] }))); })], [trucks]);
  const fit = useMemo(() => [DEPOT, ...stops], [stops]);
  const saved = listed > 0 ? Math.max(0, Math.round((1 - planned / listed) * 100)) : 0;
  return (
    <div className="evo page">
      <h1>Waste routes</h1>
      <p>Built from open garbage reports and pickup requests. It updates when either changes.</p>
      <div className="figures"><Figure value={stops.length} label="stops waiting" /><Figure value={km(listed)} label="taking stops in the order received" /><Figure value={km(planned)} label="with this plan" tone="good" /><Figure value={`${saved}%`} label="less driving" tone="good" /></div>
      <div className="split">
        <div><div className="controls">
          <label>Trucks: {count}<input type="range" min="1" max="5" value={count} onChange={(e) => setCount(+e.target.value)} /></label>
          <label>Load per truck: {capacity} kg<input type="range" min="300" max="3000" step="100" value={capacity} onChange={(e) => setCapacity(+e.target.value)} /></label></div>
          <CityMap markers={markers} lines={lines} fit={fit} className="tall" name="Planned truck routes" /></div>
        <aside>{trucks.map((t, i) => <section key={t.name} className="truck" style={{ borderColor: COLORS[i] }}><h2>{t.name}</h2>
          <p>{t.trips.length ? `${t.trips.length} ${t.trips.length === 1 ? "trip" : "trips"}, ${t.kg} kg, ${km(t.metres)}` : "Not needed for this load"}</p>
          {t.trips.map((trip, j) => <div key={j}><ol start={1 + t.trips.slice(0, j).reduce((n, x) => n + x.stops.length, 0)}>{trip.stops.map((s, k) => <li key={k}>{s.name} <small>{s.kg} kg</small></li>)}</ol><a href={directionsUrl(DEPOT, trip.stops)} target="_blank" rel="noreferrer">Open trip {j + 1} in Google Maps</a></div>)}</section>)}</aside>
      </div>
      <p className="fine">Distances are straight lines times {ROAD_FACTOR}, to allow for roads. A garbage report without a weight is counted as {REPORT_KG} kg. The depot is a sample location.</p>
    </div>
  );
}
