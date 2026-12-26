import { useEffect, useMemo, useState } from "react";
import { useCity } from "../../services/city.js";
import { LINES, CRUISE, lineLength, arrivals, headways, readBuses, roadIssuesOnLine, sampleBuses } from "../../lib/transit.js";
import { CATEGORIES } from "../../lib/categories.js";
import CityMap from "../../components/evo/CityMap.jsx";
import { Figure, Notice, SampleNote, Plate, useAction } from "../../components/evo/ui.jsx";
import { reportPins } from "../../components/evo/pins.js";

const WORDS = { bunched: "Bunched", gap: "Long gap", ok: "On plan" };
export default function Transit() {
  const { reports } = useCity();
  const [lineId, setLineId] = useState("A");
  const [seconds, setSeconds] = useState(() => Math.round((lineLength(LINES[0]) * 0.8) / CRUISE));
  const [feed, setFeed] = useState(null);
  const line = LINES.find((l) => l.id === lineId);
  const [stop, setStop] = useState("Civil Lines");
  const { error, run } = useAction();
  useEffect(() => { if (feed) return; const timer = setInterval(() => setSeconds((s) => s + 4), 1000); return () => clearInterval(timer); }, [feed]);

  const buses = useMemo(() => (feed ? feed.buses.filter((b) => b.line === lineId) : sampleBuses(line, seconds)), [feed, line, lineId, seconds]);
  const gaps = headways(line, buses);
  const issues = useMemo(() => roadIssuesOnLine(line, reports), [line, reports]);
  const markers = useMemo(() => [...line.stops.map((s) => ({ ...s, id: s.name, kind: "stop", title: s.name })), ...reportPins(issues.map((x) => x.report)), ...buses.map((b) => ({ id: b.id, lat: b.lat, lng: b.lng, kind: b.offRoute ? "alert" : "bus", moving: true, title: `Bus ${b.id}`, lines: b.offRoute ? ["Off its route"] : [], top: true }))], [line, buses, issues]);
  const lines = useMemo(() => [{ id: line.id, points: line.stops, color: "#0b4ea2" }], [line]);
  const next = arrivals(line, buses, stop);
  const choose = (id) => { setLineId(id); setStop(LINES.find((l) => l.id === id).stops.at(-1).name); };
  const open = (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) run(async () => setFeed({ name: f.name, buses: readBuses(await f.text()) })); };
  return (
    <div className="evo page">
      <div className="head"><h1>Bus corridors</h1><label className="btn">Open bus positions (CSV)<input type="file" accept=".csv,text/csv" onChange={open} /></label></div>
      {feed ? <p>Showing {feed.name}. <button className="link" onClick={() => setFeed(null)}>Go back to the simulation</button></p> : <SampleNote>Simulated buses on two illustrative lines, running four times faster than real time. This is not a live city feed.</SampleNote>}
      <Notice tone="bad">{error}</Notice>
      <div className="tabs" role="group" aria-label="Choose a line">{LINES.map((l) => <button key={l.id} aria-pressed={l.id === lineId} onClick={() => choose(l.id)}>{l.name}</button>)}</div>
      <div className="figures"><Figure value={buses.length} label="buses on the line" /><Figure value={gaps.filter((g) => g.state === "bunched").length} label="bunched pairs" tone="bad" /><Figure value={gaps.filter((g) => g.state === "gap").length} label="long gaps" tone="bad" /><Figure value={issues.length} label="open road problems on the line" /></div>
      <div className="split">
        <CityMap markers={markers} lines={lines} fit={line.stops} className="tall" name="Bus line" />
        <aside><h2>Spacing, planned {line.headway} min</h2>
          <ul className="list">{gaps.map((g) => <li key={g.behind}><span>{g.ahead} then {g.behind}</span><span>{Math.round(g.minutes)} min</span><b className={g.state === "ok" ? "" : "red"}>{WORDS[g.state]}</b></li>)}</ul>{!gaps.length && <p>At least two buses on the line are needed.</p>}
          <h2>Next buses</h2><label>Stop<select value={stop} onChange={(e) => setStop(e.target.value)}>{line.stops.map((s) => <option key={s.name}>{s.name}</option>)}</select></label>
          <p>{next.length ? next.slice(0, 3).map((n) => `${n.id} in ${Math.round(n.minutes)} min`).join(", ") : "No bus is approaching this stop."}</p>
          <h2>Fix these first</h2><ul className="list">{issues.map(({ report, metres }) => <li key={report.id}><Plate id={report.id} /><span>{CATEGORIES[report.category].en}, {report.place}</span><span>{metres} m from the line</span></li>)}</ul>{!issues.length && <p>No open road problems within 250 m.</p>}</aside>
      </div>
      <p className="fine">File columns: bus_id, line (A or B), lat, lng. Times assume {Math.round(CRUISE * 3.6)} km/h between straight-line stops.</p>
    </div>
  );
}
