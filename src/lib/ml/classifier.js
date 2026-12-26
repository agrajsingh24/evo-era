// Multinomial Naive Bayes over words and character n-grams. Character pieces let it cope with
// spelling variants such as "gadda", "gaddha" and "गड्ढे". It is small enough to run on a phone.
import { TRAINING, HELD_OUT } from "./training.js";

// Grammar words carry no sign of the problem and drown out the ones that do.
const STOP = new Set(("a an the is are was be been has have had and or of on in at to for from by with my our this that it its here there near every very not no since after so please day days week "
  + "hai hain ho hota raha rahi rahe gaya gayi gaye ka ki ke ko se me mein par pe ne bhi aur kai bahut nahi hua hui hue kar karo do din yahan wala "
  + "है हैं हो होता रहा रही रहे गया गई गए का की के को से में पर ने भी और कई बहुत नहीं हुआ हुई हुए कर दो दिन यहां कोई").split(" "));
const variants = (t) => t.replace(/\u093c/g, "").replace(/([a-z])\1+/g, "$1").replace(/aa/g, "a").replace(/ph/g, "f");
const STOP_WORDS = new Set([...STOP].map((w) => variants(w.normalize("NFKD"))));

export function features(text) {
  const clean = variants(text.normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")).trim();
  if (!clean) return [];
  const out = [];
  for (const word of clean.split(" ")) {
    if (STOP_WORDS.has(word)) continue;
    out.push(`w:${word}`);
    const chars = [...`_${word}_`];
    for (const n of [3, 4]) for (let i = 0; i + n <= chars.length; i++) out.push(chars.slice(i, i + n).join(""));
  }
  return out;
}

export function train(rows, alpha = 0.3) {
  const labels = {};
  const vocabulary = new Set();
  for (const { text, label } of rows) {
    const m = (labels[label] ??= { docs: 0, total: 0, counts: new Map() });
    m.docs++;
    for (const f of features(text)) { m.counts.set(f, (m.counts.get(f) ?? 0) + 1); m.total++; vocabulary.add(f); }
  }
  return { labels, vocabulary, docs: rows.length, alpha };
}

export function classify(model, text) {
  const known = features(text).filter((f) => model.vocabulary.has(f));
  const words = features(text).filter((f) => f.startsWith("w:")).length;
  if (known.length < 3) return { label: null, score: 0, ranked: [], words };
  const raw = Object.entries(model.labels).map(([label, m]) => ({
    label,
    log: Math.log(m.docs / model.docs) + known.reduce((s, f) => s + Math.log(((m.counts.get(f) ?? 0) + model.alpha) / (m.total + model.alpha * model.vocabulary.size)), 0),
  }));
  // Naive Bayes is overconfident because features overlap, so scores are softened by length.
  const heat = Math.max(1, known.length / 6);
  const top = Math.max(...raw.map((r) => r.log));
  const sum = raw.reduce((s, r) => s + Math.exp((r.log - top) / heat), 0);
  const ranked = raw.map((r) => ({ label: r.label, score: Math.exp((r.log - top) / heat) / sum })).sort((a, b) => b.score - a.score);
  return { label: ranked[0].score >= MIN_SCORE ? ranked[0].label : null, score: ranked[0].score, ranked, words };
}
export const MIN_SCORE = 0.45;

export const ROWS = Object.entries(TRAINING).flatMap(([label, list]) => list.map((text) => ({ text, label })));
let ready;
export const classifyComplaint = (text) => classify((ready ??= train(ROWS)), text);

const TEST = Object.entries(HELD_OUT).flatMap(([label, list]) => list.map((text) => ({ text, label })));

// Scored on sentences the model was never trained on.
export function evaluate(rows = TEST) {
  const model = (ready ??= train(ROWS));
  const names = [...new Set(rows.map((r) => r.label))];
  const matrix = Object.fromEntries(names.map((a) => [a, Object.fromEntries([...names, "unsure"].map((b) => [b, 0]))]));
  let right = 0, answered = 0;
  rows.forEach((row) => {
    const { label } = classify(model, row.text);
    matrix[row.label][label ?? "unsure"]++;
    if (label) answered++;
    if (label === row.label) right++;
  });
  return { names, matrix, total: rows.length, answered, right, accuracy: right / rows.length, precision: answered ? right / answered : null };
}
