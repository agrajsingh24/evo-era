// Demo stand-in for "firebase/auth". Three ready accounts, plus any you create in this tab.
import { DEMO_ACCOUNTS } from "../lib/seed.js";

const KEY = "evoera_demo_accounts";
const made = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) ?? []; } catch { return []; } };
const accounts = new Map([...DEMO_ACCOUNTS, ...made()].map((a) => [a.email, a]));
const scramble = async (email, password) => {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${email}\n${password}`));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
};
const auth = { currentUser: null };
const fail = (code) => Object.assign(new Error(code), { code });

export const getAuth = () => auth;
export async function signInWithEmailAndPassword(_auth, email, password) {
  const found = accounts.get(email.trim().toLowerCase());
  const right = found && (found.hash ? found.hash === await scramble(found.email, password) : found.password === password);
  if (!right) throw fail("auth/invalid-credential");
  auth.currentUser = { uid: found.uid, email: found.email };
  return { user: auth.currentUser };
}
export async function createUserWithEmailAndPassword(_auth, email, password) {
  const key = email.trim().toLowerCase();
  if (accounts.has(key)) throw fail("auth/email-already-in-use");
  if (password.length < 6) throw fail("auth/weak-password");
  const account = { uid: `demo-${Date.now().toString(36)}`, email: key, hash: await scramble(key, password) };
  accounts.set(key, account);
  sessionStorage.setItem(KEY, JSON.stringify([...made(), account]));
  auth.currentUser = { uid: account.uid, email: key };
  return { user: auth.currentUser };
}
export const signOut = async () => { auth.currentUser = null; };
