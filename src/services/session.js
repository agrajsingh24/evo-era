// One session per tab, so a resident tab and a crew tab can be open side by side.
export const isDemo = import.meta.env.VITE_DATA_MODE !== "firebase";
const KEY = "evoera_loggedInUser";
export function getUser() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } }
export const saveUser = (user) => sessionStorage.setItem(KEY, JSON.stringify(user));
export const clearUser = () => sessionStorage.removeItem(KEY);
