const ask = async (body) => {
  try {
    const res = await fetch("/api/vision", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return res.ok ? await res.json() : null;
  } catch { return null; }
};
export const visionReady = () => fetch("/api/vision").then((r) => r.json()).then((d) => d.ready === true).catch(() => false);
// Both return null when there is no opinion. Callers must say so, never fill the gap.
export const comparePhotos = async (before, after, category) => (before?.startsWith("data:image/jpeg") ? ask({ before, after, category }) : null);
export const readReport = (photo, text) => ask({ task: "read", photo, text });
