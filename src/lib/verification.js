import { distance } from "./geo.js";
import { hashDistance } from "./photo.js";

export const LIMITS = {
  minTolerance: 30,        // metres; ordinary phone GPS drift
  maxTolerance: 100,       // metres; proof from further away is never accepted automatically
  maxAccuracy: 100,        // metres; a vaguer GPS fix cannot show the worker was there
  sameImageBits: 12,       // of 256; at or below this, two photos count as one image
  minBrightness: 22,       // 0 to 255
  minDetail: 3,
  cameraSessionMs: 3 * 60 * 1000,
};

const SECOND_OPINION = { yes: "pass", no: "fail" };

// Each check returns pass, fail or unknown with the numbers behind it. "unknown" is never shown as a pass.
export function runChecks({ before, after, earlierPhotos = [], vision = null }) {
  const metres = Math.round(distance(before, after));
  const allowed = Math.round(Math.min(LIMITS.maxTolerance,
    Math.max(LIMITS.minTolerance, (before.accuracy || 0) + (after.accuracy || 0))));
  const vague = !(after.accuracy <= LIMITS.maxAccuracy);
  const reused = earlierPhotos.find((p) => hashDistance(p.hash, after.hash) <= LIMITS.sameImageBits);
  const taken = after.submittedAt - after.capturedAt;

  return [
    { key: "location", result: vague ? "unknown" : metres <= allowed ? "pass" : "fail", metres, allowed },
    { key: "fresh", result: taken >= 0 && taken <= LIMITS.cameraSessionMs ? "pass" : "fail" },
    { key: "clear", result: after.quality.brightness >= LIMITS.minBrightness && after.quality.detail >= LIMITS.minDetail ? "pass" : "fail" },
    { key: "changed", result: !before.hash ? "unknown" : hashDistance(before.hash, after.hash) <= LIMITS.sameImageBits ? "fail" : "pass" },
    { key: "unique", result: reused ? "fail" : "pass", ...(reused ? { reportId: reused.reportId } : {}) },
    { key: "samePlace", result: SECOND_OPINION[vision?.samePlace] ?? "unknown", ...(vision?.reason ? { reason: vision.reason } : {}) },
    { key: "looksFixed", result: SECOND_OPINION[vision?.fixed] ?? "unknown", ...(vision?.reason ? { reason: vision.reason } : {}) },
  ];
}

// Checks can hold a claim back for an officer. They can never mark one verified.
export function statusAfterChecks(checks) {
  const stop = checks.some((c) => c.result === "fail")
    || checks.some((c) => c.key === "location" && c.result === "unknown");
  return stop ? "review" : "confirm";
}
