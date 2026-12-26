import { useEffect, useMemo, useState } from "react";
import { OFFICER } from "../../lib/roles.js";
import { useCity, addReport } from "../../services/city.js";
import { analyseFlight, readFlight, sampleFlight, SAMPLE_FENCE, DRONE_COLUMNS } from "../../lib/drone.js";
import { readReport } from "../../services/vision.js";
import { CATEGORIES } from "../../lib/categories.js";
import { distance } from "../../lib/geo.js";
import { photoFromFile } from "../../lib/photo.js";
import CityMap from "../../components/evo/CityMap.jsx";
import { Figure, Notice, SampleNote, useAction, km } from "../../components/evo/ui.jsx";
import { reportPins } from "../../components/evo/pins.js";

const NAMES = { altitude: "Too high", battery: "Low battery", fence: "Left the survey area", gps: "Weak GPS", link: "Signal lost", drain: "Unusual battery drop", climb: "Unusual height change" };
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const centre = (pts) => { const lat = pts.reduce((n, p) => n + p.lat, 0) / pts.length; const lng = pts.reduce((n, p) => n + p.lng, 0) / pts.length; return { lat, lng, radius: 500 }; };

export default function Drone() {
  const { reports } = useCity();
  const [flight, setFlight] = useState(() => ({ points: sampleFlight(), fence: SAMPLE_FENCE, name: null }));
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [filed, setFiled] = useState("");
  const [category, setCategory] = useState("garbage");
  const [opinion, setOpinion] = useState("");
  const { busy, error, run } = useAction();
  const { points, fence } = flight;
  const last = points.length - 1;
  const p = points[i];
  const result = useMemo(() => analyseFlight(points, fence), [points, fence]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setI((n) => Math.min(last, n + 1)), 140);
    return () => clearInterval(timer);
  }, [playing, last]);
  const running = playing && i < last;

  const near = useMemo(() => reportPins(reports.filter((r) => r.status !== "verified" && distance(r.location, fence) < fence.radius + 100)), [reports, fence]);
  const markers = useMemo(() => [...near, ...result.alerts.map((a, n) => ({ id: `a${n}`, lat: points[a.index].lat, lng: points[a.index].lng, kind: "alert", title: NAMES[a.type], lines: [`${clock(a.at)}, ${a.detail}`] })), { id: "drone", lat: p.lat, lng: p.lng, kind: "drone", title: "Drone", top: true }], [near, result, points, p]);
  const lines = useMemo(() => [{ id: "all", points, color: "#8a97a8", weight: 3, dashed: true }, { id: "done", points: points.slice(0, i + 1), color: "#0b4ea2", weight: 4 }], [points, i]);
  const circles = useMemo(() => [{ id: "fence", ...fence, color: "#a67c00", dashed: true }], [fence]);

  const open = (e) => { const file = e.target.files[0]; e.target.value = ""; if (file) run(async () => {
    const rows = readFlight(await file.text());
    setFlight({ points: rows, fence: centre(rows), name: file.name }); setI(0); setPlaying(false); setFiled("");
  }); };
  const file = () => run(async () => {
    await addReport({ category, text: `${CATEGORIES[category].en} seen by drone at ${clock(p.time_s)} into the survey`, photo, source: "drone", user: OFFICER, location: { lat: p.lat, lng: p.lng, accuracy: 15 } });
    setFiled(`Report filed at ${clock(p.time_s)}. It is now in the crew's jobs${category === "garbage" ? " and the waste route plan" : ""}.`); setPhoto(null); setOpinion("");
  });
  return (
    <div className="evo page">
      <div className="head"><h1>Drone telemetry</h1><label className="btn">Open a flight log (CSV)<input type="file" accept=".csv,text/csv" onChange={open} /></label></div>
      {flight.name ? <p>Showing {flight.name}. The survey area is set to 500 m around the middle of the flight.</p> : <SampleNote>Simulated flight over Jajmau with faults added on purpose, so the alerts can be seen. Open a real log to analyse your own flight.</SampleNote>}
      <Notice tone="bad">{error}</Notice><Notice tone="good">{filed}</Notice>
      <div className="figures"><Figure value={clock(result.seconds)} label="flight time" /><Figure value={km(result.metres)} label="flown" /><Figure value={`${Math.round(result.topAltitude)} m`} label="highest point" tone={result.topAltitude > 120 ? "bad" : ""} /><Figure value={`${Math.round(result.batteryUsed)}%`} label="battery used" /></div>
      <div className="split">
        <div><CityMap markers={markers} lines={lines} circles={circles} fit={points} className="tall" name="Drone flight path" />
          <div className="player"><button className="btn primary" onClick={() => { if (i >= last) setI(0); setPlaying(!running); }}>{running ? "Pause" : "Play"}</button><input type="range" min="0" max={last} value={i} aria-label="Position in the flight" onChange={(e) => { setPlaying(false); setI(+e.target.value); }} /><output>{clock(p.time_s)}</output></div></div>
        <aside><h2>At {clock(p.time_s)}</h2>
          <dl className="readings"><div><dt>Height</dt><dd>{p.alt_m} m</dd></div><div><dt>Speed</dt><dd>{p.speed_ms.toFixed(1)} m/s</dd></div><div><dt>Battery</dt><dd>{Math.round(p.battery_pct)}%</dd></div><div><dt>Satellites</dt><dd>{p.satellites}</dd></div></dl>
          <h2>Alerts</h2><ul className="alerts">{result.alerts.map((a, n) => <li key={n}><button onClick={() => { setPlaying(false); setI(a.index); }}><b>{NAMES[a.type]}</b> {clock(a.at)}, {a.detail}{a.learned && <small> (found by anomaly detection)</small>}</button></li>)}</ul>{!result.alerts.length && <p>No faults in this flight.</p>}
          <h2>Problem here?</h2><p>Pause over the spot and file it. A frame can be read by the AI. You decide.</p>
          <label>Problem<select value={category} onChange={(e) => setCategory(e.target.value)}>{Object.entries(CATEGORIES).map(([k, c]) => <option key={k} value={k}>{c.en}</option>)}</select></label>
          {opinion && <p className="fine">{opinion}</p>}
          <div className="row"><label className="btn quiet">{photo ? "Photo added" : "Add a frame (optional)"}<input type="file" accept="image/*" onChange={(e) => { const f = e.target.files[0]; if (f) run(async () => {
              const shot = await photoFromFile(f);
              setPhoto(shot);
              const seen = await readReport(shot.image, "");
              if (seen?.category) setCategory(seen.category);
              setOpinion(seen ? `AI opinion: ${seen.description || "nothing clear"}` : "The AI is not connected, so choose the problem yourself.");
            }); }} /></label><button className="btn primary" disabled={busy || running} onClick={file}>File a report here</button></div></aside>
      </div>
      <p className="fine">Log columns: {DRONE_COLUMNS.join(", ")}. Height limit used: 120 m above ground. Check the airspace rules for the exact area before flying.</p>
    </div>
  );
}
