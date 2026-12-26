import test from "node:test";
import assert from "node:assert/strict";
import { differenceHash, hashDistance, measureQuality } from "../src/lib/photo.js";
import { runChecks, statusAfterChecks } from "../src/lib/verification.js";
import * as cases from "../src/lib/cases.js";
import { summarise, hotspots, isUnanswered } from "../src/lib/insights.js";
import { median } from "../src/lib/stats.js";
import { planTrips, listOrderMetres, assignTrucks } from "../src/lib/routing.js";
import { analyseFlight, sampleFlight, readFlight, SAMPLE_FENCE, DRONE_COLUMNS } from "../src/lib/drone.js";
import * as transit from "../src/lib/transit.js";
import { classifyComplaint, evaluate, classify, train, ROWS } from "../src/lib/ml/classifier.js";
import { dbscan } from "../src/lib/ml/dbscan.js";
import { outliers } from "../src/lib/ml/anomaly.js";
import { TRAINING, HELD_OUT } from "../src/lib/ml/training.js";
import { seedDatabase, seedCity } from "../src/lib/seed.js";

const HOUR = 3600_000;
const now = 1_800_000_000_000;
const spot = { lat: 26.45, lng: 80.33, accuracy: 10 };
const north = (m) => ({ ...spot, lat: spot.lat + m / 111195 });
const hash = (c) => c.repeat(64);
const quality = { brightness: 120, detail: 20 };
const citizen = { uid: "c1", role: "citizen", username: "Asha" };
const worker = { uid: "w1", role: "worker", username: "Crew 1" };
const officer = { uid: "o1", role: "admin", username: "Officer" };
const report = (extra = {}) => cases.createReport({ id: "r1", category: "pothole", photo: { image: "x", hash: hash("0") }, location: spot, user: citizen, now, ...extra });
const fix = (r, extra = {}) => cases.claimFix(r, { photo: { image: "y", hash: hash("f"), quality }, location: north(5), capturedAt: now + HOUR, now: now + HOUR + 5000, user: worker, others: [], vision: null, ...extra });
const resultOf = (r, key) => r.claim.checks.find((c) => c.key === key).result;

test("a good claim goes to the resident, never straight to verified", () => {
  const r = fix(report(), { vision: { samePlace: "yes", fixed: "yes" } });
  assert.equal(r.status, "confirm");
  assert.ok(r.claim.checks.every((c) => c.result === "pass"));
});
test("a missing photo comparison is unknown, not a pass", () => {
  const r = fix(report());
  assert.equal(resultOf(r, "samePlace"), "unknown");
  assert.equal(r.status, "confirm");
});
for (const [name, key, extra] of [
  ["proof from 400 m away", "location", { location: north(400) }],
  ["the original photo sent back", "changed", { photo: { image: "x", hash: hash("0"), quality } }],
  ["a photo used on another report", "unique", { others: [{ ...report({ id: "r2" }), before: { hash: hash("f") } }] }],
  ["a black photo", "clear", { photo: { image: "y", hash: hash("f"), quality: { brightness: 3, detail: 0 } } }],
  ["an old camera session", "fresh", { capturedAt: now }],
  ["the model seeing it unfixed", "looksFixed", { vision: { samePlace: "yes", fixed: "no" } }],
]) test(`${name} is held for an officer`, () => {
  const r = fix(report(), extra);
  assert.equal(resultOf(r, key), "fail");
  assert.equal(r.status, "review");
});
test("vague GPS is held, and accuracy cannot stretch tolerance past 100 m", () => {
  assert.equal(fix(report(), { location: { ...north(5), accuracy: 900 } }).status, "review");
  const r = fix(report({ location: { ...spot, accuracy: 5000 } }), { location: north(300) });
  assert.equal(resultOf(r, "location"), "fail");
});
test("missing accuracy is not treated as precise", () => {
  assert.equal(statusAfterChecks(runChecks({ before: spot, after: { lat: spot.lat, lng: spot.lng, hash: hash("f"), quality, capturedAt: 0, submittedAt: 1 } })), "review");
});
test("only a follower can confirm; the worker and strangers cannot", () => {
  const r = fix(report());
  for (const user of [worker, officer, { uid: "c2", role: "citizen" }, null]) assert.throws(() => cases.residentAnswer(r, { fixed: true, user, now }));
  assert.equal(cases.residentAnswer(r, { fixed: true, user: citizen, now: now + 2 * HOUR }).status, "verified");
});
test("nobody can join after a fix is claimed", () => {
  assert.throws(() => cases.joinReport(fix(report()), { user: { uid: "c2" }, now }));
});
test("a resident saying no reopens the report and it can be fixed again", () => {
  const r = cases.residentAnswer(fix(report()), { fixed: false, note: "Still there", user: citizen, now });
  assert.deepEqual([r.status, r.reopened], ["open", 1]);
  assert.equal(fix(r).claims, 2);
});
test("an officer must give a reason to send a job back and cannot verify", () => {
  const r = fix(report(), { location: north(400) });
  assert.throws(() => cases.officerDecision(r, { decision: "send_back", user: officer, now }));
  assert.throws(() => cases.officerDecision(r, { decision: "verified", user: officer, now }));
  assert.equal(cases.officerDecision(r, { decision: "ask_resident", user: officer, now }).status, "confirm");
});
test("duplicates: same category, open and close by", () => {
  assert.equal(cases.findDuplicates([report()], "pothole", north(10)).length, 1);
  assert.equal(cases.findDuplicates([report()], "pothole", north(90)).length, 0);
  assert.equal(cases.findDuplicates([report()], "garbage", north(10)).length, 0);
});
test("photo hash ignores brightness and sees a different scene", () => {
  const a = Array.from({ length: 272 }, (_, i) => (i * 37) % 200);
  assert.equal(hashDistance(differenceHash(a), differenceHash(a.map((v) => v + 20))), 0);
  assert.ok(hashDistance(differenceHash(a), differenceHash(a.map((_, i) => (i * 91) % 200))) > 40);
  assert.equal(measureQuality(new Array(100).fill(0), 10, 10).detail, 0);
});
test("figures count only confirmed fixes as verified", () => {
  const done = cases.residentAnswer(fix(report()), { fixed: true, user: citizen, now: now + 4 * HOUR });
  const s = summarise([done, fix(report({ id: "r2" })), report({ id: "r3" })], now);
  assert.deepEqual([s.claimed, s.verified, s.verifiedRate, s.medianHours], [2, 1, 0.5, 4]);
  assert.equal(isUnanswered(fix(report()), now + 100 * HOUR), true);
  assert.equal(median([]), null);
  const near = [0, 50, 90].map((m, i) => report({ id: `h${i}`, location: north(m) }));
  assert.deepEqual(hotspots([...near, report({ location: north(5000) })]).map((h) => h.count), [3]);
});
test("routing serves every kilogram, respects capacity and beats list order", () => {
  const depot = { lat: 26.47, lng: 80.24 };
  let x = 7;
  const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 40; n++) {
    const stops = Array.from({ length: 1 + (n % 18) }, (_, i) => ({ id: i, lat: 26.42 + rnd() * 0.08, lng: 80.26 + rnd() * 0.15, kg: 50 + Math.round(rnd() * 1400) }));
    const trips = planTrips(depot, stops, 900);
    assert.ok(trips.every((t) => t.kg <= 900));
    assert.equal(trips.reduce((s, t) => s + t.kg, 0), stops.reduce((s, t) => s + t.kg, 0));
    if (stops.length > 7) assert.ok(trips.reduce((s, t) => s + t.metres, 0) <= listOrderMetres(depot, stops, 900) + 1);
    assert.equal(assignTrucks(trips, 3).flatMap((t) => t.trips).length, trips.length);
  }
  assert.deepEqual(planTrips(depot, [], 900), []);
});
test("the sample flight raises every kind of alert once per episode", () => {
  const { alerts } = analyseFlight(sampleFlight(), SAMPLE_FENCE);
  for (const type of ["altitude", "battery", "gps", "link", "fence", "drain"]) assert.ok(alerts.some((a) => a.type === type), type);
  assert.equal(alerts.filter((a) => a.type === "altitude").length, 1);
});
test("flight files are validated and round-trip", () => {
  const csv = [DRONE_COLUMNS.join(","), ...sampleFlight().map((p) => DRONE_COLUMNS.map((c) => p[c]).join(","))].join("\n");
  assert.deepEqual(readFlight(csv), sampleFlight());
  assert.throws(() => readFlight("a,b\n1,2"), /missing/);
  assert.throws(() => readFlight(`${DRONE_COLUMNS.join(",")}\n1,abc,80,1,1,1,9`), /Row 2/);
});
test("transit finds bunching, gaps, off-route buses and arrivals", () => {
  const [line] = transit.LINES;
  const at = (id, along) => ({ id, line: "A", along });
  const h = transit.headways(line, [at("x", 9000), at("y", 8700), at("z", 1000)]);
  assert.deepEqual(h.map((g) => g.state), ["bunched", "gap"]);
  assert.ok(Math.abs(transit.snapToLine(line, transit.pointAt(line, 4000)).along - 4000) < 5);
  const buses = transit.readBuses("bus_id,line,lat,lng\nB1,A,26.486,80.281\nB2,A,26.40,80.20");
  assert.deepEqual(buses.map((b) => b.offRoute), [false, true]);
  assert.equal(transit.arrivals(line, buses, "Civil Lines").length, 1);
  assert.throws(() => transit.readBuses("bus_id,line,lat,lng\nB1,Z,26.4,80.2"), /line must be/);
});
test("complaint reader: held-out and leave-one-out accuracy do not drop", () => {
  const e = evaluate();
  assert.ok(e.right / e.total >= 0.85, `held-out ${e.right}/${e.total}`);
  const loo = ROWS.filter((x, i) => classify(train(ROWS.filter((_, j) => j !== i)), x.text).label === x.label).length / ROWS.length;
  assert.equal(Math.round(loo * 100), 76, "update LEAVE_ONE_OUT in Models.jsx");
  const seen = new Set(Object.values(TRAINING).flat());
  assert.ok(Object.values(HELD_OUT).flat().every((t) => !seen.has(t)), "test sentences must not be trained on");
});
test("complaint reader handles three ways of writing and admits not knowing", () => {
  for (const t of ["सड़क पर बड़ा गड्ढा है", "big pothole on the road", "sadak pe gaddha"]) assert.equal(classifyComplaint(t).label, "pothole");
  for (const t of ["", "  ", "xyz", "12345"]) assert.equal(classifyComplaint(t).label, null);
});
test("DBSCAN separates clusters and noise", () => {
  const pts = [0, 40, 80, 3000, 3040, 3080, 9000].map(north);
  assert.deepEqual(dbscan(pts, 100, 3), [0, 0, 0, 1, 1, 1, -1]);
});
test("anomaly detection finds the odd reading and nothing in steady data", () => {
  assert.deepEqual(outliers([1, 1.1, 0.9, 1, 9, 1.05, 0.95]).map((o) => o.index), [4]);
  assert.equal(outliers([1, 1.1, 0.9, 1, 1.05]).length, 0);
  assert.equal(outliers([]).length, 0);
});
test("sample city contains every state and follows the same rules", () => {
  const { reports } = seedCity(now);
  for (const s of cases.STATUSES) assert.ok(reports.some((r) => r.status === s), s);
  assert.ok(reports.every((r) => r.createdAt < now && r.updatedAt <= now && r.sample));
  assert.equal(new Set(reports.map((r) => r.id)).size, reports.length);
});
test("waste stops ignore finished pickups and bad positions", async () => {
  const { wasteStops } = await import("../src/lib/waste.js");
  const at = new Date(now).toISOString();
  const stops = wasteStops([], [
    { id: "a", status: "Completed", location: spot, timestamp: at }, { id: "b", status: "Pending", location: { lat: 0, lng: 0 }, timestamp: at },
    { id: "c", status: "Assigned", location: spot, timestamp: at }]);
  assert.deepEqual(stops.map((s) => [s.id, s.kg]), [["c", 60]]);
  assert.equal(Object.keys(seedDatabase(now).pickups).length, 7);
});
