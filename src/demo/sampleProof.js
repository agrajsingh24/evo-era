// Three ready-made repair claims, so the checks can be tried without a camera or a trip to Kanpur.
import { scene } from "../lib/seed.js";
import { processPhoto } from "../lib/photo.js";

const draw = (url) => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(processPhoto(img, 640, 480));
  img.onerror = () => reject(new Error("The sample photo could not be drawn."));
  img.src = url;
});
const near = (r) => ({ lat: r.location.lat + 0.00005, lng: r.location.lng, accuracy: 12 });
export const SAMPLES = [
  ["good", "A genuine fix"],
  ["far", "A photo from 1 km away"],
  ["old", "The old photo sent again"],
];
export async function sampleProof(kind, report) {
  const shift = [...report.id].reduce((n, c) => n + c.charCodeAt(0), 0);
  const photo = await draw(scene(report.category, true, shift));
  const location = near(report);
  if (kind === "far") location.lat += 0.009;
  if (kind === "old" && report.before) { photo.image = report.before.image; photo.hash = report.before.hash; }
  if (kind === "good") photo.hash = photo.hash.split("").map((c, i) => (parseInt(c, 16) ^ ((shift * (i + 3)) % 16)).toString(16)).join("");
  return { photo, location, capturedAt: Date.now() };
}
