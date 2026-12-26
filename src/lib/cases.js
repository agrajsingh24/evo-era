import { isCategory, CATEGORIES } from "./categories.js";
import { distance, isPoint, placeName } from "./geo.js";
import { runChecks, statusAfterChecks } from "./verification.js";

// open     -> a crew has to act
// review   -> a fix was claimed, a check failed, an officer decides
// confirm  -> a fix was claimed, the resident decides
// verified -> a resident confirmed it. Nothing else can set this.
export const STATUSES = ["open", "review", "confirm", "verified"];

const log = (at, by, type, extra = {}) => ({ at, by, type, ...extra });
const need = (ok, message) => { if (!ok) throw new Error(message); };

export function createReport({ category, text = "", photo, location, source = "citizen", severity = "Medium", user, now, id = null }) {
  need(isCategory(category), "Choose what the problem is.");
  need(isPoint(location), "Set the location first.");
  need(source === "citizen" ? user?.role === "citizen" : source === "drone" && user?.role === "admin", "This account cannot file this kind of report.");
  need(photo?.image || source === "drone", "Add a photo of the problem.");
  return {
    ...(id ? { id } : {}),
    category,
    text: text.trim().slice(0, 500),
    location: { lat: location.lat, lng: location.lng, accuracy: Math.max(0, location.accuracy || 0) },
    place: placeName(location),
    severity: ["Low", "Medium", "High", "Critical"].includes(severity) ? severity : "Medium",
    source,
    status: "open",
    createdAt: now,
    updatedAt: now,
    citizenId: source === "citizen" ? user.uid : null,
    followers: source === "citizen" ? [user.uid] : [],
    before: photo ? { image: photo.image, hash: photo.hash } : null,
    claim: null,
    claims: 0,
    reopened: 0,
    verifiedAt: null,
    timeline: [log(now, source === "drone" ? "drone survey" : "resident", "reported")],
  };
}

export function findDuplicates(reports, category, location) {
  return reports
    .filter((r) => r.category === category && r.status === "open")
    .map((r) => ({ report: r, metres: Math.round(distance(r.location, location)) }))
    .filter((d) => d.metres <= CATEGORIES[category].joinRadius)
    .sort((a, b) => a.metres - b.metres);
}

// Joining closes once a fix is claimed, so nobody can join afterwards just to confirm it.
export function joinReport(report, { user, now }) {
  need(report.status === "open", "A fix has already been claimed for this report.");
  if (report.followers.includes(user.uid)) return report;
  return { ...report, updatedAt: now, followers: [...report.followers, user.uid], timeline: [...report.timeline, log(now, "resident", "joined")] };
}

export function claimFix(report, { photo, location, capturedAt, user, others, vision, now }) {
  need(user.role === "worker", "Only field staff can submit a fix.");
  need(report.status === "open", "This report is not waiting for a fix.");
  need(photo?.image && isPoint(location), "A camera photo and a location are both needed.");
  const checks = runChecks({
    before: { ...report.location, hash: report.before?.hash },
    after: { ...location, hash: photo.hash, quality: photo.quality, capturedAt, submittedAt: now },
    earlierPhotos: others.flatMap((r) => [
      r.id !== report.id && r.before ? { reportId: r.id, hash: r.before.hash } : null,
      r.id !== report.id && r.claim ? { reportId: r.id, hash: r.claim.hash } : null,
    ]).filter(Boolean),
    vision,
  });
  const status = statusAfterChecks(checks);
  return {
    ...report,
    status,
    updatedAt: now,
    claims: report.claims + 1,
    claim: {
      image: photo.image, hash: photo.hash, at: now, workerId: user.uid, worker: user.username,
      location: { lat: location.lat, lng: location.lng, accuracy: location.accuracy }, checks,
    },
    timeline: [...report.timeline, log(now, user.username, "claimed", { result: status })],
  };
}

export function officerDecision(report, { decision, note = "", user, now }) {
  need(user.role === "admin", "Only an officer can decide this.");
  need(report.status === "review", "This report is not waiting for an officer.");
  need(["ask_resident", "send_back"].includes(decision), "Unknown decision.");
  need(decision === "ask_resident" || note.trim(), "Tell the crew what is missing.");
  return {
    ...report,
    status: decision === "ask_resident" ? "confirm" : "open",
    updatedAt: now,
    timeline: [...report.timeline, log(now, "officer", decision, { note: note.trim().slice(0, 300) })],
  };
}

export const canAnswer = (report, user) => report.status === "confirm" && !!user
  && user.role === "citizen" && user.uid !== report.claim?.workerId
  && (report.followers.includes(user.uid) || report.source === "drone");

export function residentAnswer(report, { fixed, note = "", user, now }) {
  need(canAnswer(report, user), "Only a resident following this report can answer.");
  return {
    ...report,
    status: fixed ? "verified" : "open",
    updatedAt: now,
    verifiedAt: fixed ? now : null,
    reopened: report.reopened + (fixed ? 0 : 1),
    timeline: [...report.timeline, log(now, "resident", fixed ? "confirmed" : "reopened", { note: note.trim().slice(0, 300) })],
  };
}
