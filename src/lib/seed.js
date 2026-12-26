import * as cases from "./cases.js";

// Invented sample data for the demo. It passes through the same rules as real reports.
const HOUR = 3600_000;
export const DEMO_USERS = {
  citizen: { uid: "demo-citizen", role: "citizen", username: "Demo Citizen" },
  worker: { uid: "demo-worker", role: "worker", username: "Demo Crew", vehicleId: "UP-78-DEMO-1" },
};
export const DEMO_ACCOUNTS = [
  { uid: "demo-citizen", email: "test@gmail.com", password: "123456" },
  { uid: "demo-worker", email: "worker@gmail.com", password: "123456" },
  { uid: "demo-officer", email: "admin@gmail.com", password: "123456" },
];

const SCENES = {
  garbage: (fixed) => fixed ? "" : `<g fill="#6d5f4b"><path d="M95 190q35-70 80-45 50-35 85 45z"/></g><g><circle cx="140" cy="165" r="13" fill="#3b7dc4"/><rect x="172" y="150" width="28" height="22" fill="#e8e2d2" transform="rotate(14 186 161)"/><circle cx="222" cy="172" r="11" fill="#c8452f"/><rect x="118" y="174" width="24" height="12" fill="#f0c419"/></g>`,
  pothole: (fixed) => fixed ? `<path d="M110 196l110-8 22 24-134 6z" fill="#4c525a"/>` : `<ellipse cx="176" cy="203" rx="68" ry="17" fill="#26221f"/><ellipse cx="180" cy="206" rx="48" ry="9" fill="#6f8798"/>`,
  drain: (fixed) => fixed ? `<g fill="#8b9299"><rect x="60" y="176" width="70" height="14"/><rect x="134" y="176" width="70" height="14"/><rect x="208" y="176" width="70" height="14"/></g>` : `<path d="M40 178q60-14 120 0t130-4v34H40z" fill="#3f4a39"/><path d="M60 186q30-8 60 0m30 4q34-8 70 0" stroke="#8c9a7a" stroke-width="4" fill="none"/>`,
  streetlight: (fixed) => `<path d="M226 190V52h-46" stroke="#58616b" stroke-width="7" fill="none"/><rect x="160" y="48" width="30" height="10" fill="#444"/>${fixed ? `<path d="M160 58h30l44 132H116z" fill="#ffe27a" opacity=".55"/>` : ""}`,
  water: (fixed) => `<rect x="60" y="162" width="220" height="13" fill="#5c7f99"/>${fixed ? `<rect x="156" y="157" width="28" height="23" fill="#39556a"/>` : `<path d="M168 162q-24-44-48-40m48 40q2-50 14-56m-14 56q26-38 46-30" stroke="#8fd0f5" stroke-width="6" fill="none"/><ellipse cx="172" cy="206" rx="92" ry="13" fill="#7fb6d8"/>`}`,
};

export function scene(category, fixed, i) {
  const wall = ["#d9c7a4", "#c9d3d8", "#dcb8a0", "#cdd6b8"][i % 4];
  const night = category === "streetlight";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><rect width="320" height="240" fill="${night ? "#1d2a44" : "#bcd9ea"}"/><rect x="${-20 + (i % 3) * 22}" y="62" width="150" height="112" fill="${wall}"/><rect x="${30 + (i % 3) * 22}" y="104" width="34" height="70" fill="#54606c"/><rect x="190" y="88" width="150" height="86" fill="${night ? "#39455e" : "#e9e2d0"}"/><rect y="174" width="320" height="66" fill="#7b8087"/>${SCENES[category](fixed)}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

// Sample drawings get fixed random fingerprints, so they never collide by accident.
function fingerprint(seed) {
  let x = seed * 7919 + 13;
  return Array.from({ length: 64 }, () => { x = (x * 48271) % 2147483647; return (x % 16).toString(16); }).join("");
}

// [category, lat, lng, hours ago, what happened next, words]
const ROWS = [
  ["garbage", 26.4782, 80.2991, 70, "verified", "Pile beside the coaching centre gate"],
  ["pothole", 26.4771, 80.2969, 150, "far", "Deep pit on the turn, bikes slip at night"],
  ["drain", 26.4791, 80.3002, 20, "open", "Drain water on the road since morning"],
  ["garbage", 26.4843, 80.3179, 90, "verified", "Bin not emptied for days"],
  ["streetlight", 26.4829, 80.3195, 130, "reopened", "Three poles dark near the park"],
  ["pothole", 26.4474, 80.3071, 200, "unanswered", "Broken road by the market"],
  ["garbage", 26.4462, 80.3089, 16, "open", "Dumping behind the vegetable market"],
  ["water", 26.4455, 80.3102, 12, "waiting", "Pipe leaking on the footpath"],
  ["garbage", 26.4321, 80.3308, 110, "reused", "Waste heap near the crossing"],
  ["pothole", 26.4334, 80.3289, 96, "verified", "Pothole in front of the school"],
  ["drain", 26.4302, 80.4085, 60, "same", "Choked drain, bad smell"],
  ["garbage", 26.4311, 80.4102, 40, "open", "Mixed waste along the drain"],
  ["garbage", 26.4293, 80.4071, 30, "open", "Open dumping by the boundary wall"],
  ["streetlight", 26.4243, 80.2875, 65, "verified", "Lamp not working outside the clinic"],
  ["water", 26.4236, 80.2862, 34, "open", "Water wasted near the tank"],
  ["pothole", 26.4982, 80.2532, 100, "waiting", "Pit beside the bus stop"],
  ["garbage", 26.4996, 80.2511, 9, "open", "Overflowing container"],
  ["drain", 26.4712, 80.3515, 120, "verified", "Drain cover missing"],
];

export function seedCity(now) {
  const { citizen, worker } = DEMO_USERS;
  const reports = [];
  ROWS.forEach(([category, lat, lng, age, next, text], i) => {
    const born = now - age * HOUR;
    let r = cases.createReport({ id: `S${101 + i}`, category, text, location: { lat, lng, accuracy: 12 }, user: citizen, now: born,
      photo: { image: scene(category, false, i), hash: fingerprint(i + 1) } });
    const claim = (delay, extra = {}) => {
      const at = Math.min(born + delay * HOUR, now - HOUR / 2);
      r = cases.claimFix(r, {
        user: worker, others: reports, vision: null, now: at, capturedAt: at - 20_000,
        location: { lat: lat + 0.00006, lng: lng + 0.00005, accuracy: 14, ...extra.location },
        photo: { image: extra.image ?? scene(category, true, i), hash: extra.hash ?? fingerprint(i + 500), quality: { brightness: 130, detail: 24 } },
      });
    };
    const answer = (delay, fixed, note) => { r = cases.residentAnswer(r, { fixed, note, user: citizen, now: born + delay * HOUR }); };
    if (next === "verified") { claim(age * 0.4); answer(age * 0.5, true); }
    if (next === "waiting") claim(age * 0.8);
    if (next === "unanswered") claim(age * 0.3);
    if (next === "reopened") { claim(age * 0.4); answer(age * 0.6, false, "Only one of the three lamps works"); }
    if (next === "far") claim(age * 0.9, { location: { lat: lat + 0.0061, accuracy: 15 } });
    if (next === "reused") claim(age * 0.9, { image: reports[3].claim.image, hash: reports[3].claim.hash });
    if (next === "same") claim(age * 0.9, { image: scene(category, false, i), hash: fingerprint(i + 1) });
    reports.push({ ...r, sample: true });
  });
  const pickups = [
    ["Kakadeo market", 26.4768, 80.3012, 320], ["Swaroop Nagar lane 2", 26.4852, 80.3163, 180], ["Govind Nagar block C", 26.4487, 80.3056, 410],
    ["Kidwai Nagar site", 26.4309, 80.3327, 260], ["Barra 6", 26.4251, 80.2851, 350], ["Jajmau gate", 26.4319, 80.4119, 520], ["Civil Lines office", 26.4702, 80.3541, 150],
  ].map(([address, lat, lng, kg], i) => ({
    id: `P${i + 1}`, citizenId: citizen.uid, citizenName: citizen.username, type: i % 3 ? "Scheduled" : "Instant",
    wasteType: ["organic", "recyclable", "mixed"][i % 3], date: "Next round", timeSlot: "Morning (7:00 AM - 11:00 AM)",
    address, location: { lat, lng }, kg, status: i % 3 ? "Scheduled" : "Pending", timestamp: new Date(now - (i + 2) * HOUR).toISOString(), sample: true,
  }));
  return { reports, pickups };
}

const keyed = (list) => Object.fromEntries(list.map(({ id, ...rest }) => [id, rest]));
export function seedDatabase(now) {
  const { reports, pickups } = seedCity(now);
  const { citizen, worker } = DEMO_USERS;
  const vehicle = (id, driver, lat, lng) => [id, { id: driver[1], driver: driver[0], role: "worker", status: "Idle", speed: "0 km/h", location: { lat, lng }, lastUpdated: new Date(now).toISOString(), totalRewards: 0, sample: true }];
  return {
    evoera_reports: keyed(reports),
    pickups: keyed(pickups),
    users: { [citizen.uid]: { uid: citizen.uid, username: citizen.username, role: "citizen", ecoCoins: 0, zone: "Kanpur, Uttar Pradesh" } },
    workers: Object.fromEntries([vehicle(worker.uid, [worker.username, worker.vehicleId], 26.4702, 80.3009), vehicle("demo-worker-2", ["Sample Crew 2", "UP-78-DEMO-2"], 26.4405, 80.3251)]),
    admins: { "demo-officer": { username: "Demo Officer" } },
  };
}
