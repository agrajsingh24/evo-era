import { useState } from "react";
import { stateOf } from "./pins.js";
import { Check, HelpCircle, X, AlertTriangle, Clock, Wrench } from "lucide-react";
import { useText } from "../../services/language.js";
import { CATEGORIES } from "../../lib/categories.js";

const ICONS = { open: Wrench, review: AlertTriangle, reopened: AlertTriangle, confirm: Clock, verified: Check };

export function Status({ report }) {
  const { t } = useText();
  const s = stateOf(report);
  const Icon = ICONS[s];
  return <span className={`status is-${s}`}><Icon size={15} aria-hidden /> {t(`s_${s}`)}</span>;
}

// Shaped like the enamel number plates on Indian houses: every case has an address of its own.
export const Plate = ({ id }) => <span className="plate">{String(id).slice(-6)}</span>;

const CHECKS = {
  location: ["Crew was at the spot", (c) => c.result === "unknown" ? "Phone location was too vague" : `${c.metres.toLocaleString("en-IN")} m away, ${c.allowed} m allowed`],
  fresh: ["Photo was just taken", (c) => c.result === "pass" ? "Taken in the app camera" : "Camera session was too old"],
  clear: ["Photo is clear", (c) => c.result === "pass" ? "Bright and sharp enough" : "Too dark, blurred or blank"],
  changed: ["Photo differs from the original", (c) => ({ pass: "A new image", fail: "Same image as the report", unknown: "No original photo to compare" })[c.result]],
  unique: ["Photo not used before", (c) => c.result === "pass" ? "No match in other reports" : `Matches report ${String(c.reportId).slice(-6)}`],
  samePlace: ["Same place (AI opinion)", (c) => c.reason || "Not checked"],
  looksFixed: ["Looks fixed (AI opinion)", (c) => c.reason || "Not checked"],
};
const MARK = { pass: [Check, "Passed"], fail: [X, "Failed"], unknown: [HelpCircle, "Not known"] };
export const Checks = ({ checks }) => (
  <ul className="checks">
    {checks.map((c) => {
      const [Icon, word] = MARK[c.result];
      const [title, detail] = CHECKS[c.key];
      return <li key={c.key} className={`is-${c.result}`}><Icon size={18} aria-label={word} /><span><b>{title}</b><small>{detail(c)}</small></span></li>;
    })}
  </ul>
);

export function BeforeAfter({ report }) {
  const { t } = useText();
  const shots = [[t("before"), report.before?.image], [t("after"), report.claim?.image]].filter(([, src]) => src);
  return <div className="shots">{shots.map(([label, src]) => <figure key={label}><img src={src} alt={`${label}: ${CATEGORIES[report.category].en}, ${report.place}`} /><figcaption>{label}{report.sample && " (sample drawing)"}</figcaption></figure>)}</div>;
}

export const Figure = ({ value, label, tone = "" }) => <div className={`figure ${tone}`}><strong>{value}</strong><span>{label}</span></div>;
export const Notice = ({ children, tone = "info" }) => children ? <p className={`notice ${tone}`} role={tone === "bad" ? "alert" : "status"}>{children}</p> : null;
export const SampleNote = ({ children }) => <p className="sample">{children}</p>;

export const ago = (at) => {
  const h = (Date.now() - at) / 3600_000;
  return h < 1 ? "under an hour ago" : h < 48 ? `${Math.round(h)} hours ago` : `${Math.round(h / 24)} days ago`;
};
export const km = (metres) => `${(metres / 1000).toFixed(1)} km`;

// Runs an async action once at a time and shows what went wrong.
export function useAction() {
  const [state, setState] = useState({ busy: false, error: "" });
  const run = async (fn) => {
    setState({ busy: true, error: "" });
    try { const out = await fn(); setState({ busy: false, error: "" }); return out; }
    catch (e) { setState({ busy: false, error: e.message }); return undefined; }
  };
  return { ...state, run };
}
