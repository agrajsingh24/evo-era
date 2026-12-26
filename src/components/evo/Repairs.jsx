import { useEffect, useRef, useState } from "react";
import { useCity, submitFix } from "../../services/city.js";
import { useText, setLanguage } from "../../services/language.js";
import { getPosition } from "../../services/device.js";
import { isLate } from "../../lib/insights.js";
import { getUser, isDemo } from "../../services/session.js";
import { SAMPLES, sampleProof } from "../../demo/sampleProof.js";
import Camera from "./Camera.jsx";
import { Checks, Notice, Plate, useAction, ago } from "./ui.jsx";

function Proof({ report, onDone, onBack }) {
  const { t, cat } = useText();
  const [shot, setShot] = useState(null);
  const { busy, error, run } = useAction();
  const send = () => run(async () => {
    const location = await getPosition();
    onDone(report.id, await submitFix(report, { photo: shot.photo, capturedAt: shot.at, location, user: getUser() }));
  });
  return (
    <section className="card proof">
      <button className="link" onClick={onBack}>{t("jobs")}</button>
      <h2>{cat(report.category)}, {report.place}</h2>
      <p>{t("proofHelp")}</p>
      {report.before && <img className="thumb" src={report.before.image} alt={t("before")} />}
      <Camera photo={shot?.photo} onPhoto={(photo, at) => setShot(photo && { photo, at })} />
      <Notice tone="bad">{error}</Notice>
      <button className="btn primary" disabled={!shot || busy} onClick={send}>{t("sendProof")}</button>
      {isDemo && <div className="sample"><p><b>Demo only.</b> No camera, or not in Kanpur? Send a sample claim and see what the checks do.</p>
        <div className="row">{SAMPLES.filter(([k]) => k !== "old" || report.before).map(([k, label]) => <button key={k} className="btn" disabled={busy} onClick={() => run(async () => onDone(report.id, await submitFix(report, { ...(await sampleProof(k, report)), user: getUser() })))}>{label}</button>)}</div></div>}
    </section>
  );
}

export default function Repairs() {
  const { reports } = useCity();
  const { t, cat, lang } = useText();
  const [job, setJob] = useState(null);
  const [result, setResult] = useState(null);
  const [now] = useState(() => Date.now());
  const resultBox = useRef(null);
  useEffect(() => { if (result) resultBox.current?.scrollIntoView({ block: "center", behavior: "instant" }); }, [result]);
  const open = reports.filter((r) => r.status === "open");
  const active = job && open.find((r) => r.id === job);
  if (active) return <div className="evo"><Proof report={active} onBack={() => setJob(null)} onDone={(id, status) => { setJob(null); setResult({ id, status }); }} /></div>;
  const list = [...open].sort((a, b) => (b.reopened > 0) - (a.reopened > 0) || isLate(b, now) - isLate(a, now) || a.createdAt - b.createdAt);
  const sent = result && reports.find((r) => r.id === result.id);
  return (
    <div className="evo page">
      {sent?.claim && <section className="card" ref={resultBox}><Notice tone={result.status === "review" ? "warn" : "good"}>{t(result.status === "review" ? "sentReview" : "sentConfirm")}</Notice><Checks checks={sent.claim.checks} /></section>}
      <div className="head"><h2>{t("repairs")} ({list.length})</h2><button className="link" onClick={() => setLanguage(lang === "hi" ? "en" : "hi")}>{lang === "hi" ? "English" : "हिन्दी"}</button></div>
      {list.length ? <div className="cards">{list.map((r) => {
        const last = r.timeline.at(-1);
        return (
          <article className="card" key={r.id}>
            {r.before ? <img className="thumb" src={r.before.image} alt="" /> : <div className="thumb none">Found by drone, no photo</div>}
            <header><Plate id={r.id} /><h3>{cat(r.category)}, {r.place}</h3></header>
            <p>{r.text}</p>
            <p className="fine">{r.reopened > 0 && <b className="red">{t("s_reopened")}. </b>}{isLate(r, now) && <b className="red">Late. </b>}{ago(r.createdAt)}</p>
            {["reopened", "send_back"].includes(last.type) && last.note && <p className="quote">{last.note}</p>}
            <div className="row"><button className="btn primary" onClick={() => setJob(r.id)}>{t("proveFix")}</button><a className="btn" href={`https://www.google.com/maps/dir/?api=1&destination=${r.location.lat},${r.location.lng}`} target="_blank" rel="noreferrer">{t("directions")}</a></div>
          </article>);
      })}</div> : <p>{t("noJobs")}</p>}
    </div>
  );
}
