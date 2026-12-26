import { CATEGORIES } from "../../lib/categories.js";
export const stateOf = (r) => (r.status === "open" && r.reopened ? "reopened" : r.status);
export const STATE_WORDS = { open: "Waiting for a crew", reopened: "Reopened by a resident", review: "Claimed fixed, officer checking", confirm: "Claimed fixed, waiting for the resident", verified: "Verified fixed" };
export const reportPins = (reports) => reports.map((r) => ({ id: r.id, lat: r.location.lat, lng: r.location.lng, kind: stateOf(r), title: `${CATEGORIES[r.category].en}, ${r.place}`, lines: [STATE_WORDS[stateOf(r)]] }));
