// Demo stand-in for "firebase/firestore". vite.config.js swaps it in when VITE_DATA_MODE is not
// "firebase", so every page runs the same code but nothing leaves this browser.
import { seedDatabase } from "../lib/seed.js";

const KEY = "evoera_demo_db_v2";
const watchers = new Set();
let cache = null;

function load() {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY)); } catch { cache = null; }
  if (!cache) { cache = seedDatabase(Date.now()); try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* stays in memory */ } }
  return cache;
}
const notify = () => watchers.forEach((w) => w());
function save(name, id, data) {
  const next = { ...load(), [name]: { ...load()[name], [id]: JSON.parse(JSON.stringify(data)) } };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { throw new Error("The demo storage in this browser is full. Reset the demo and try again."); }
  cache = next;
  notify();
}
window.addEventListener("storage", (e) => { if (e.key === KEY) { cache = null; notify(); } });
export function resetDatabase() { localStorage.removeItem(KEY); cache = null; load(); notify(); }

export const getFirestore = () => ({ demo: true });
export const collection = (_db, name) => ({ name, filters: [] });
export const doc = (_db, name, id) => ({ name, id });
export const where = (field, op, value) => ({ field, op, value });
export const query = (source, ...filters) => ({ ...source, filters: [...source.filters, ...filters] });
export const increment = (by) => ({ __increment: by });

const copy = (v) => (v === undefined ? undefined : structuredClone(v));
const docSnap = (name, id) => { const d = load()[name]?.[id]; return { id, exists: () => d !== undefined, data: () => copy(d) }; };
const matches = (d, { field, op, value }) => {
  if (op === "==") return d[field] === value;
  if (op === "in") return value.includes(d[field]);
  throw new Error(`The demo database does not support "${op}".`);
};
function querySnap({ name, filters }) {
  const docs = Object.entries(load()[name] ?? {}).filter(([, d]) => filters.every((f) => matches(d, f))).map(([id]) => docSnap(name, id));
  return { docs, size: docs.length, empty: !docs.length, forEach: (fn) => docs.forEach(fn) };
}
const read = (t) => (t.id ? docSnap(t.name, t.id) : querySnap(t));
const merge = (old, patch) => {
  const out = { ...old };
  for (const [k, v] of Object.entries(patch)) out[k] = v?.__increment !== undefined ? (Number(old[k]) || 0) + v.__increment : v;
  return out;
};

export function onSnapshot(target, next) {
  let last;
  const run = () => {
    const now = JSON.stringify(target.id ? load()[target.name]?.[target.id] : load()[target.name]);
    if (now === last && last !== undefined) return;
    last = now ?? "";
    next(read(target));
  };
  watchers.add(run);
  queueMicrotask(() => { if (watchers.has(run)) run(); });
  return () => watchers.delete(run);
}
export const getDoc = async (ref) => read(ref);
export const getDocs = async (q) => read(q);
export const addDoc = async ({ name }, data) => { const id = Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase(); save(name, id, data); return { id }; };
export const setDoc = async (ref, data, options) => save(ref.name, ref.id, options?.merge ? merge(load()[ref.name]?.[ref.id] ?? {}, data) : data);
export const updateDoc = async (ref, data) => {
  const old = load()[ref.name]?.[ref.id];
  if (!old) throw new Error("This record no longer exists.");
  save(ref.name, ref.id, merge(old, data));
};
export const runTransaction = async (_db, fn) => fn({ get: async (ref) => read(ref), set: (ref, data) => save(ref.name, ref.id, data) });
