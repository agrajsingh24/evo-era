import { useState } from "react";
import { OFFICER } from "../../lib/roles.js";
import { useCity, decide } from "../../services/city.js";
import { CATEGORIES } from "../../lib/categories.js";
import { BeforeAfter, Checks, Notice, Plate, useAction, ago } from "../../components/evo/ui.jsx";

function Claim({ report }) {
  const [note, setNote] = useState("");
  const { busy, error, run } = useAction();
  const go = (decision) => run(() => decide(report.id, { decision, note, user: OFFICER }));
  return (
    <article className="claim">
      <header><Plate id={report.id} /><h2>{CATEGORIES[report.category].en}, {report.place}</h2><span>{report.claim.worker}, {ago(report.claim.at)}</span></header>
      <BeforeAfter report={report} />
      <Checks checks={report.claim.checks} />
      <div><label>Note to the crew<input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} placeholder="What is missing?" /></label>
        <Notice tone="bad">{error}</Notice>
        <div className="row"><button className="btn bad" disabled={busy} onClick={() => go("send_back")}>Send back to crew</button><button className="btn" disabled={busy} onClick={() => go("ask_resident")}>Looks genuine, ask the resident</button></div></div>
    </article>
  );
}
export default function Review() {
  const { reports } = useCity();
  const queue = reports.filter((r) => r.status === "review").sort((a, b) => a.updatedAt - b.updatedAt);
  return <div className="evo page"><h1>Claims to review</h1><p>A check stopped these. You can send them back or ask the resident. Only the resident can mark a report verified.</p>
    {queue.map((r) => <Claim key={r.id} report={r} />)}{!queue.length && <p>No claims are waiting. New ones appear here when a check fails.</p>}</div>;
}
