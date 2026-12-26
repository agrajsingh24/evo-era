import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { KANPUR, LOCALITIES, distance } from "../../lib/geo.js";
import { groupPins } from "../../lib/clusters.js";

const GLYPH = { open: "", review: "!", reopened: "!", confirm: "?", verified: "✓", stop: "", depot: "D", bus: "B", drone: "▲", truck: "T", alert: "!" };
const CLUSTERED = new Set(["open", "review", "reopened", "confirm", "verified"]);
const LONG_JUMP = 1500; // metres; a marker that moves further than this jumps instead of gliding

const pinIcon = (kind, extra = "") => L.divIcon({ className: "pin-box", html: `<span class="pin pin-${kind} ${extra}"></span>`, iconSize: [26, 26], iconAnchor: [13, 13], popupAnchor: [0, -14] });
function card(title, lines = []) {
  const box = document.createElement("div");
  const head = document.createElement("b");
  head.textContent = title;
  box.append(head, ...lines.filter(Boolean).map((l) => { const p = document.createElement("div"); p.textContent = l; return p; }));
  return box;
}
const same = (a, b) => a.length === b.length && a.every((p, i) => p.lat === b[i].lat && p.lng === b[i].lng);

/* markers: {id, lat, lng, kind, title, lines, text, top, moving}
   lines: {id, points, color, dashed, weight}   circles: {id, lat, lng, radius, color, dashed} */
export default function CityMap({ markers = [], lines = [], circles = [], fit, onSelect, className = "", name = "City map" }) {
  const box = useRef(null);
  const kit = useRef(null);
  const select = useRef(onSelect);
  const [zoom, setZoom] = useState(12);
  const [plain, setPlain] = useState(false);
  useEffect(() => { select.current = onSelect; });

  useEffect(() => {
    const element = box.current;
    // Leaflet focuses the map on press. Without this the page jumps and the click is lost.
    element.focus = () => HTMLElement.prototype.focus.call(element, { preventScroll: true });
    const map = L.map(element, { scrollWheelZoom: false, zoomSnap: 0.5, wheelPxPerZoomLevel: 90, maxZoom: 19, minZoom: 9 }).setView([KANPUR.lat, KANPUR.lng], 12);
    const tiles = import.meta.env.VITE_PREVIEW ? null : L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, keepBuffer: 4, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors' }).addTo(map);
    const names = L.layerGroup(LOCALITIES.map((l) => L.marker([l.lat, l.lng], { interactive: false, keyboard: false, icon: L.divIcon({ className: "place-name", html: l.name, iconSize: [120, 18], iconAnchor: [60, -16] }) })));
    let loaded = false, failed = 0;
    if (!tiles) { names.addTo(map); queueMicrotask(() => setPlain(true)); }
    tiles?.on("tileload", () => { if (!loaded) { loaded = true; names.remove(); setPlain(false); } });
    tiles?.on("tileerror", () => { if (!loaded && ++failed === 3) { names.addTo(map); setPlain(true); } });
    map.on("zoomstart", () => element.classList.add("zooming"));
    map.on("zoomend", () => { setZoom(map.getZoom()); requestAnimationFrame(() => element.classList.remove("zooming")); });
    // The wheel scrolls the page until the map is clicked, so a page scroll never gets stuck here.
    map.on("click focus", () => map.scrollWheelZoom.enable());
    const leave = () => map.scrollWheelZoom.disable();
    element.addEventListener("mouseleave", leave);
    kit.current = { map, pins: new Map(), lines: new Map(), circles: new Map() };
    let frame;
    const watch = new ResizeObserver(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => map.invalidateSize({ animate: false })); });
    watch.observe(element);
    return () => { watch.disconnect(); cancelAnimationFrame(frame); element.removeEventListener("mouseleave", leave); map.off(); map.stop(); map.remove(); kit.current = null; };
  }, []);

  // Pins are updated in place, so an open popup stays open and moving ones glide.
  useEffect(() => {
    const { map, pins } = kit.current;
    const loose = markers.filter((m) => !CLUSTERED.has(m.kind));
    const grouped = groupPins(markers.filter((m) => CLUSTERED.has(m.kind)), (m) => map.project([m.lat, m.lng], zoom));
    const wanted = new Map([...grouped, ...loose].map((m) => [m.id, m]));
    for (const [id, pin] of pins) if (!wanted.has(id)) { pin.remove(); pins.delete(id); }
    for (const [id, m] of wanted) {
      const text = m.members ? String(m.members.length) : m.text ?? GLYPH[m.kind] ?? "";
      const look = `${m.kind}|${text}|${m.title}|${(m.lines ?? []).join("|")}|${m.members?.map((x) => x.id).join() ?? ""}|${m.selected ?? ""}`;
      let pin = pins.get(id);
      if (!pin) { pin = L.marker([m.lat, m.lng], { icon: pinIcon(m.kind), keyboard: true, autoPanOnFocus: false }).addTo(map); pins.set(id, pin); }
      else {
        const from = pin.getLatLng();
        if (from.lat !== m.lat || from.lng !== m.lng) {
          pin.getElement()?.classList.toggle("glide", Boolean(m.moving) && distance(from, m) < LONG_JUMP);
          pin.setLatLng([m.lat, m.lng]);
        }
      }
      if (pin.look === look) continue;
      pin.look = look;
      pin.setIcon(pinIcon(m.kind, `${m.members ? "pin-group" : ""} ${m.selected ? "pin-selected" : ""}`));
      pin.setZIndexOffset(m.top ? 1000 : m.members ? 500 : 0);
      const node = pin.getElement();
      node.querySelector(".pin").textContent = text;
      node.setAttribute("aria-label", m.title);
      node.title = m.title;
      pin.off("click").unbindPopup();
      if (m.members) {
        const points = m.members.map((x) => [x.lat, x.lng]);
        pin.on("click", () => (map.getZoom() >= 17 ? pin.bindPopup(card(m.title, m.members.map((x) => `${x.title}: ${x.lines?.[0] ?? ""}`))).openPopup() : map.flyToBounds(points, { padding: [60, 60], maxZoom: 17, duration: 0.6 })));
      } else {
        pin.bindPopup(card(m.title, m.lines));
        pin.on("click", () => select.current?.(m.id));
      }
    }
  }, [markers, zoom]);

  useEffect(() => {
    const { map, lines: drawn } = kit.current;
    const wanted = new Map(lines.map((l) => [l.id, l]));
    for (const [id, line] of drawn) if (!wanted.has(id)) { line.remove(); drawn.delete(id); }
    for (const [id, l] of wanted) {
      let line = drawn.get(id);
      if (!line) { line = L.polyline([], {}).addTo(map); drawn.set(id, line); }
      if (!line.points || !same(line.points, l.points)) { line.setLatLngs(l.points.map((p) => [p.lat, p.lng])); line.points = l.points; }
      line.setStyle({ color: l.color, weight: l.weight ?? 5, opacity: 0.9, dashArray: l.dashed ? "4 8" : null, interactive: false });
    }
  }, [lines]);

  useEffect(() => {
    const { map, circles: drawn } = kit.current;
    const wanted = new Map(circles.map((c) => [c.id, c]));
    for (const [id, c] of drawn) if (!wanted.has(id)) { c.remove(); drawn.delete(id); }
    for (const [id, c] of wanted) {
      let shape = drawn.get(id);
      if (!shape) { shape = L.circle([c.lat, c.lng], { radius: c.radius, interactive: false }).addTo(map); drawn.set(id, shape); }
      shape.setLatLng([c.lat, c.lng]).setRadius(c.radius).setStyle({ color: c.color, weight: 2, fillOpacity: 0.12, dashArray: c.dashed ? "6 6" : null });
    }
  }, [circles]);

  const key = fit?.length ? fit.map((p) => `${p.lat.toFixed(4)},${p.lng.toFixed(4)}`).join("|") : "";
  const showAll = (animate) => {
    const points = key.split("|").map((p) => p.split(",").map(Number));
    if (points.length === 1) kit.current.map.setView(points[0], 16, { animate });
    else kit.current.map[animate ? "flyToBounds" : "fitBounds"](points, { padding: [40, 40], maxZoom: 16, ...(animate ? { duration: 0.6 } : { animate: false }) });
  };
  const first = useRef(true);
  useEffect(() => {
    if (!key) return;
    kit.current.map.invalidateSize({ animate: false });
    showAll(!first.current && !matchMedia("(prefers-reduced-motion: reduce)").matches);
    first.current = false;
    // showAll only reads the key and the map, which never changes after mounting
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return (
    <div className={`city-map ${plain ? "plain" : ""} ${className}`}>
      <div ref={box} className="city-map-canvas" role="region" aria-label={name} />
      {key && <button type="button" className="city-map-fit" onClick={() => showAll(true)}>Show all</button>}
      {plain && <p className="city-map-note">Street map is unavailable here. Pin positions are unchanged.</p>}
    </div>
  );
}
