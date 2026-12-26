import { isDemo } from "./session.js";
const REASONS = { 1: "Location is blocked. Allow it for this site in the browser settings.", 2: "The phone could not find its location. Move into the open and try again.", 3: "Finding the location took too long. Try again." };
export const DEMO_PLACE = { lat: 26.4697, lng: 80.3405, accuracy: 15, sample: true };

export const getPosition = () => new Promise((resolve, reject) => {
  if (!navigator.geolocation) return reject(new Error("This device cannot share its location."));
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy }),
    (e) => reject(new Error(REASONS[e.code] ?? "The location is not available.")),
    { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
  );
});
// For citizens only: the demo falls back to a marked sample place so it can be tried anywhere.
// Repair proof never uses this.
export const findPlace = async () => {
  try { return await getPosition(); } catch (e) { if (isDemo) return DEMO_PLACE; throw e; }
};

export const speechAvailable = () => !import.meta.env.VITE_PREVIEW && ("webkitSpeechRecognition" in window || "SpeechRecognition" in window);
export function listen(lang) {
  const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
  return new Promise((resolve, reject) => {
    const r = new Recognition();
    r.lang = lang === "hi" ? "hi-IN" : "en-IN";
    let heard = "";
    r.onresult = (e) => { heard = e.results[0][0].transcript; };
    r.onerror = (e) => reject(new Error(e.error === "not-allowed" ? "The microphone is blocked. Allow it or type instead." : "Nothing was heard. Try again or type instead."));
    r.onend = () => resolve(heard);
    try { r.start(); } catch { reject(new Error("Voice input is not available here. Type instead.")); }
  });
}
