import { useEffect, useMemo, useState } from "react";
import { classifyComplaint, evaluate, ROWS } from "../../lib/ml/classifier.js";
import { CATEGORIES } from "../../lib/categories.js";
import { visionReady } from "../../services/vision.js";
import { Figure, SampleNote } from "../../components/evo/ui.jsx";

const name = (k) => CATEGORIES[k]?.en ?? (k === "other" ? "Something else" : "Not sure");
const LEAVE_ONE_OUT = 76; // measured by test/core.test.js, which fails if it drops
export default function Models() {
  const [text, setText] = useState("sadak pe bada gaddha hai");
  const [connected, setConnected] = useState(null);
  const result = useMemo(() => evaluate(), []);
  const guess = classifyComplaint(text);
  useEffect(() => { visionReady().then(setConnected); }, []);
  return (
    <div className="evo page">
      <h1>AI models and how well they work</h1>
      <p>AI sorts, groups and flags. It never closes a case, and every suggestion can be overruled.</p>
      <section className="card">
        <h2>Complaint reader</h2>
        <p>Multinomial Naive Bayes on words and character pieces. It reads Hindi, English and Hinglish, and runs on the phone with no internet.</p>
        <label>Try a complaint<input value={text} maxLength={200} onChange={(e) => setText(e.target.value)} /></label>
        {guess.ranked.length ? <ul className="list">{guess.ranked.slice(0, 3).map((r) => <li key={r.label}><span>{name(r.label)}</span><span className="meter"><i style={{ width: `${Math.round(r.score * 100)}px` }} /><b>{Math.round(r.score * 100)}</b></span></li>)}</ul> : <p>Not enough known words to say.</p>}
        <p className="fine">Scores rank the options. They are not true probabilities.</p>
      </section>
      <section>
        <h2>Measured accuracy</h2>
        <div className="figures"><Figure value={`${result.right} of ${result.total}`} label="right on sentences kept out of training" tone="good" /><Figure value={`${LEAVE_ONE_OUT}%`} label="leave-one-out on the training sentences" /><Figure value={ROWS.length} label="training sentences" /></div>
        <SampleNote>All sentences were written for this project, so expect lower accuracy on real complaints. Retrain with real, consented data before any city uses it.</SampleNote>
        <div className="scroll"><table><thead><tr><th>Actual problem</th>{result.names.map((n) => <th key={n}>{name(n)}</th>)}<th>Not sure</th></tr></thead>
          <tbody>{result.names.map((a) => <tr key={a}><th scope="row">{name(a)}</th>{[...result.names, "unsure"].map((b) => <td key={b} className={a === b ? "is-verified" : result.matrix[a][b] ? "red" : ""}>{result.matrix[a][b]}</td>)}</tr>)}</tbody></table></div>
      </section>
      <div className="cards">
        <section className="card"><h2>Hotspot finder</h2><p>DBSCAN clustering on unresolved reports: 3 or more within 350 m. It needs no preset number of hotspots, and one-off reports are left out.</p><p className="fine">It shows where problems are now. It does not predict.</p></section>
        <section className="card"><h2>Telemetry anomalies</h2><p>Learns the normal battery drain and climb rate of each flight, then flags readings far outside it using median and MAD.</p><p className="fine">Needs at least 20 readings. Fixed safety limits are checked separately.</p></section>
        <section className="card"><h2>Photo reuse detector</h2><p>A 256-bit fingerprint of each photo catches the same picture sent for two repairs, even after resizing.</p><p className="fine">Image matching, not machine learning. A new photo of the wrong place needs the next check.</p></section>
        <section className="card"><h2>Photo opinion</h2><p>Gemini reads report photos and drone frames, and compares before with after.</p><p><b>{connected === null ? "Checking" : connected ? "Connected" : "Not connected. The app shows “Not checked”."}</b></p></section>
      </div>
      <p className="fine">Waste routing uses optimisation (Clarke-Wright and 2-opt), and bus spacing uses arithmetic. Neither is machine learning.</p>
    </div>
  );
}
