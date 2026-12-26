import { useState } from "react";
import { useCity, answer } from "../../services/city.js";
import { getUser } from "../../services/session.js";
import { useText, setLanguage } from "../../services/language.js";
import { canAnswer } from "../../lib/cases.js";
import { BeforeAfter, Notice, Plate, useAction } from "./ui.jsx";

function Question({ report, user }) {
  const { t, cat } = useText();
  const [note, setNote] = useState("");
  const { busy, error, run } = useAction();
  const say = (fixed) => run(() => answer(report.id, { fixed, note, user }));
  return (
    <article className="card ask">
      <header><Plate id={report.id} /><h3>{cat(report.category)}, {report.place}</h3></header>
      <BeforeAfter report={report} />
      <h4>{t("fixedQ")}</h4>
      <label>{t("whatWrong")}<input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} /></label>
      <Notice tone="bad">{error}</Notice>
      <div className="row"><button className="btn primary" disabled={busy} onClick={() => say(true)}>{t("yesFixed")}</button><button className="btn bad" disabled={busy} onClick={() => say(false)}>{t("noFixed")}</button></div>
    </article>
  );
}
export default function ConfirmFix() {
  const { reports } = useCity();
  const { t, lang } = useText();
  const session = getUser();
  const user = session && { ...session, role: session.role ?? "citizen" };
  const asking = reports.filter((r) => canAnswer(r, user)).sort((a, b) => a.updatedAt - b.updatedAt);
  if (!asking.length) return null;
  return (
    <div className="evo page">
      <div className="head"><h2>{t("toAnswer")} ({asking.length})</h2><button className="link" onClick={() => setLanguage(lang === "hi" ? "en" : "hi")}>{lang === "hi" ? "English" : "हिन्दी"}</button></div>
      <div className="cards">{asking.map((r) => <Question key={r.id} report={r} user={user} />)}</div>
    </div>
  );
}
