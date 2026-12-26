import { useState } from "react";
import { useCity } from "../../services/city.js";
import { summarise, groupBy, isLate, isUnanswered } from "../../lib/insights.js";
import { CATEGORIES } from "../../lib/categories.js";
import { Figure, Plate, Status, ago } from "../../components/evo/ui.jsx";

const FILTERS = [["late", "Past target time", isLate], ["silent", "No answer in 72 hours", isUnanswered], ["again", "Reopened", (r) => r.reopened > 0], ["all", "Everything", () => true]];
function Table({ title, rows }) {
  return (
    <section><h2>{title}</h2><div className="scroll"><table>
      <thead><tr><th>Name</th><th>Reports</th><th>Claimed fixed</th><th>Verified fixed</th><th>Verified share of claims</th></tr></thead>
      <tbody>{rows.map((r) => <tr key={r.name}><th scope="row">{r.name}</th><td>{r.total}</td><td>{r.claimed}</td><td>{r.verified}</td>
        <td>{r.verifiedRate === null ? "No claims yet" : <span className="meter"><i style={{ width: `${r.verifiedRate * 100}px` }} /><b>{Math.round(r.verifiedRate * 100)}%</b></span>}</td></tr>)}</tbody>
    </table></div></section>
  );
}
export default function Grievances() {
  const { reports } = useCity();
  const [filter, setFilter] = useState("late");
  const now = Date.now();
  const s = summarise(reports, now);
  const test = FILTERS.find(([k]) => k === filter)[2];
  const shown = reports.filter((r) => test(r, now)).sort((a, b) => a.createdAt - b.createdAt);
  return (
    <div className="evo page">
      <h1>Grievance telemetry</h1>
      <p>Every figure is counted from the reports below. A fix counts as verified only after a resident confirms it.</p>
      <div className="figures">
        <Figure value={s.verifiedRate === null ? "–" : `${Math.round(s.verifiedRate * 100)}%`} label="of claimed fixes verified" tone="good" />
        <Figure value={s.medianHours === null ? "–" : `${Math.round(s.medianHours)} h`} label="median time to a verified fix" />
        <Figure value={s.reopened} label="reopened by residents" tone="bad" /><Figure value={s.unanswered} label="no answer in 72 hours" />
      </div>
      <Table title="By problem" rows={groupBy(reports, "category", now).map((g) => ({ ...g, name: CATEGORIES[g.name].en }))} />
      <Table title="By locality" rows={groupBy(reports, "place", now)} />
      <section><div className="head"><h2>Reports</h2><div className="tabs" role="group" aria-label="Filter reports">{FILTERS.map(([k, label]) => <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)}>{label}</button>)}</div></div>
        <ul className="list">{shown.map((r) => <li key={r.id}><Plate id={r.id} /><span><b>{CATEGORIES[r.category].en}, {r.place}</b><br />{r.text || "No description"}</span><span>{ago(r.createdAt)}</span><Status report={r} /></li>)}</ul>
        {!shown.length && <p>Nothing here right now.</p>}</section>
      <p className="fine">Target times are working assumptions: {Object.values(CATEGORIES).map((c) => `${c.en.toLowerCase()} ${c.targetHours} h`).join(", ")}. Localities are approximate, not ward boundaries.</p>
    </div>
  );
}
