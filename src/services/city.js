import { useSyncExternalStore } from "react";
import { collection, onSnapshot, addDoc, doc, runTransaction } from "firebase/firestore";
import { db } from "../firebase";
import * as cases from "../lib/cases.js";
import { comparePhotos } from "./vision.js";

const REPORTS = "evoera_reports";
let state = { ready: false, error: "", reports: [], pickups: [], vehicles: [] };
const listeners = new Set();
const seen = new Set();
let started = false;
const publish = (next) => { state = { ...state, ...next }; listeners.forEach((l) => l()); };
function watch(name, key) {
  onSnapshot(collection(db, name), (snap) => {
    seen.add(key);
    publish({ [key]: snap.docs.map((d) => (key === "vehicles" ? { ...d.data(), docId: d.id } : { ...d.data(), id: d.id })), ready: seen.size === 3 });
  }, (e) => publish({ ready: true, error: `Live data is unavailable (${e.code}).` }));
}
export function useCity() {
  return useSyncExternalStore((l) => {
    listeners.add(l);
    if (!started) { started = true; watch(REPORTS, "reports"); watch("pickups", "pickups"); watch("workers", "vehicles"); }
    return () => listeners.delete(l);
  }, () => state);
}

const change = (id, fn) => runTransaction(db, async (tx) => {
  const ref = doc(db, REPORTS, id);
  const snap = await tx.get(ref);
  if (!snap.exists()) throw new Error("This report no longer exists.");
  tx.set(ref, fn({ ...snap.data(), id }));
});
export const addReport = async (input) => (await addDoc(collection(db, REPORTS), cases.createReport({ ...input, now: Date.now() }))).id;
export const joinReport = (id, user) => change(id, (r) => cases.joinReport(r, { user, now: Date.now() }));
export const decide = (id, input) => change(id, (r) => cases.officerDecision(r, { ...input, now: Date.now() }));
export const answer = (id, input) => change(id, (r) => cases.residentAnswer(r, { ...input, now: Date.now() }));
export async function submitFix(report, input) {
  const now = Date.now();
  const vision = await comparePhotos(report.before?.image, input.photo.image, report.category);
  let status;
  await change(report.id, (r) => {
    const next = cases.claimFix(r, { ...input, vision, now, others: state.reports });
    status = next.status;
    return next;
  });
  return status;
}
