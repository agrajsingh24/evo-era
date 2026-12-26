import test from "node:test";
import assert from "node:assert/strict";
import { groupPins } from "../src/lib/clusters.js";
import handler from "../api/vision.js";

test("map: overlapping pins join, distant ones stay, none are lost", () => {
  const pins = [[0, 0, "verified"], [10, 0, "review"], [200, 0, "open"], [203, 4, "open"], [500, 500, "confirm"]].map(([lat, lng, kind], id) => ({ id, lat, lng, kind }));
  const out = groupPins(pins, (p) => ({ x: p.lat, y: p.lng }));
  assert.equal(out.length, 3);
  assert.equal(out.reduce((n, p) => n + (p.members?.length ?? 1), 0), pins.length);
  assert.equal(out.find((p) => p.members?.some((m) => m.id === 1)).kind, "review", "a group shows its worst state");
  assert.deepEqual(groupPins([], () => ({ x: 0, y: 0 })), []);
});

const call = async (req) => {
  const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(b) { this.body = JSON.parse(b); } };
  await handler({ method: "POST", headers: { host: "app.test", origin: "https://app.test" }, socket: { remoteAddress: "1.1.1.1" }, ...req }, res);
  return res;
};
const jpg = "data:image/jpeg;base64,AAAA";
test("photo AI endpoint: refuses other sites, bad input and floods", async () => {
  delete process.env.GEMINI_API_KEY;
  assert.equal((await call({ headers: { host: "app.test", origin: "https://evil.test" } })).statusCode, 403);
  assert.equal((await call({ headers: { host: "app.test" } })).statusCode, 403);
  assert.equal((await call({ method: "PUT" })).statusCode, 405);
  assert.equal((await call({ body: {} })).statusCode, 503);
  process.env.GEMINI_API_KEY = "secret-key";
  const good = { before: jpg, after: jpg, category: "pothole" };
  for (const body of [undefined, {}, { ...good, category: "x" }, { ...good, before: "https://evil.test/a.jpg" }, { ...good, after: `data:image/jpeg;base64,${"A".repeat(1_600_000)}` }]) {
    assert.equal((await call({ body, socket: { remoteAddress: "2.2.2.2" } })).statusCode, 400);
  }
  let last;
  for (let i = 0; i < 25; i++) last = await call({ body: {}, socket: { remoteAddress: "3.3.3.3" } });
  assert.equal(last.statusCode, 429);
});
test("photo AI endpoint: keeps the key private and never invents an answer", async (t) => {
  process.env.GEMINI_API_KEY = "secret-key";
  const body = { before: jpg, after: jpg, category: "pothole" };
  const reply = (text, ok = true) => t.mock.method(globalThis, "fetch", async (url, init) => { assert.ok(!String(url).includes("secret-key")); assert.equal(init.headers["x-goog-api-key"], "secret-key"); return { ok, status: 500, json: async () => ({ candidates: [{ content: { parts: [{ text }] } }] }) }; });
  t.mock.method(console, "error", () => {});
  reply('{"same_place":"yes","issue_fixed":"certainly","reason":"ok"}');
  assert.deepEqual((await call({ body, socket: { remoteAddress: "4" } })).body, { samePlace: "yes", fixed: "unsure", reason: "ok" });
  reply("not json");
  assert.equal((await call({ body, socket: { remoteAddress: "4" } })).statusCode, 502);
  reply("{}", false);
  const failed = await call({ body, socket: { remoteAddress: "4" } });
  assert.equal(failed.statusCode, 502);
  assert.ok(!JSON.stringify(failed.body).includes("secret"));
  delete process.env.GEMINI_API_KEY;
});
