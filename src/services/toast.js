import { useSyncExternalStore } from "react";
let list = [];
let next = 1;
const listeners = new Set();
const set = (v) => { list = v; listeners.forEach((l) => l()); };
export const dismiss = (id) => set(list.filter((t) => t.id !== id));
export function toast(text, tone = "good") {
  const id = next++;
  set([...list.filter((t) => t.text !== text), { id, text, tone }].slice(-3));
  setTimeout(() => dismiss(id), tone === "bad" ? 8000 : 4500);
}
export const useToasts = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => list);
