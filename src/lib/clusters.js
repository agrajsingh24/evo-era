// Joins pins that would overlap on screen. `project` turns a pin into pixels at the current zoom.
const WORST = ["review", "reopened", "confirm", "open", "verified"];
export function groupPins(pins, project, reach = 26) {
  const left = pins.map((pin) => ({ pin, at: project(pin) }));
  const out = [];
  while (left.length) {
    const seed = left.shift();
    const members = [seed.pin];
    for (let i = left.length - 1; i >= 0; i--) {
      if (Math.hypot(left[i].at.x - seed.at.x, left[i].at.y - seed.at.y) < reach) members.push(left.splice(i, 1)[0].pin);
    }
    if (members.length === 1) { out.push(seed.pin); continue; }
    const mean = (k) => members.reduce((s, m) => s + m[k], 0) / members.length;
    out.push({ id: `group-${members.map((m) => m.id).sort().join("-")}`, lat: mean("lat"), lng: mean("lng"), kind: WORST.find((k) => members.some((m) => m.kind === k)), title: `${members.length} reports here`, members });
  }
  return out;
}
