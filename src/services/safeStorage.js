// Some browsers and embedded pages block storage. The app then keeps working from memory.
for (const name of ["localStorage", "sessionStorage"]) {
  try { window[name].setItem("evoera_probe", "1"); window[name].removeItem("evoera_probe"); } catch {
    const data = new Map();
    const memory = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)), removeItem: (k) => data.delete(k), clear: () => data.clear() };
    try { Object.defineProperty(window, name, { value: memory, configurable: true }); } catch { /* the page still renders with sample data */ }
  }
}
