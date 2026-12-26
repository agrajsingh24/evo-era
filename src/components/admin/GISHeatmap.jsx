import React, { useMemo, useState } from "react";
import { MapPin, Activity } from "lucide-react";
import { useCity } from "../../services/city.js";
import { CATEGORIES } from "../../lib/categories.js";
import { reportPins } from "../evo/pins.js";
import CityMap from "../evo/CityMap.jsx";

const layers = ["All", ...Object.keys(CATEGORIES)];
const layerName = (l) => CATEGORIES[l]?.en ?? l;
const LEGEND = [["verified", "✓", "Verified fixed / पुष्टि"], ["confirm", "?", "Fix claimed / दावा"], ["review", "!", "Doubtful / संदिग्ध"], ["open", "", "Waiting / लंबित"]];

export function GISHeatmap() {
  const [activeLayer, setActiveLayer] = useState("All");
  const { reports: liveReports, ready } = useCity();
  const loading = !ready;

  const pins = useMemo(() => reportPins(liveReports.filter((r) => activeLayer === "All" || r.category === activeLayer)), [liveReports, activeLayer]);
  const everywhere = useMemo(() => liveReports.map((r) => r.location), [liveReports]);

  return (
    <div className="bg-[#0a0a0a] rounded-lg border border-gray-800 overflow-hidden shadow-lg flex flex-col h-full">

      {/* 🌙 DARK MODE Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between px-4 py-3 border-b border-gray-800 gap-3 bg-[#0a0f1b]">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#00ff9d]" />
          <h3 className="text-sm font-semibold text-white">Kanpur Civic Map</h3>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {layers.map((l) => (
            <button
              key={l}
              onClick={() => setActiveLayer(l)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors ${activeLayer === l
                ? "bg-[#00ff9d]/20 text-[#00ff9d] border border-[#00ff9d]/40"
                : "bg-white/5 text-gray-400 border border-gray-700 hover:bg-white/10 hover:text-white"
                }`}
            >
              {layerName(l)}
            </button>
          ))}
        </div>
      </div>

      {/* Map */}
      <div className="relative h-80 sm:h-[550px] bg-[#020617] overflow-hidden z-0">

        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#020617]/80 z-50">
            <Activity className="text-[#00ff9d] animate-spin" size={32} />
          </div>
        )}

<CityMap markers={pins} fit={everywhere} className="fill" name="Kanpur civic map" />

        <ul className="absolute top-3 right-3 bg-[#0a0f1b]/95 p-3 sm:p-4 rounded-xl shadow-xl border border-gray-800 z-[460] space-y-1.5 text-xs sm:text-sm text-gray-300">
          {LEGEND.map(([kind, mark, label]) => (
            <li key={kind} className="flex items-center gap-2"><span className={`pin pin-${kind}`} style={{ width: 18, height: 18, fontSize: 11, borderWidth: 1 }}>{mark}</span>{label}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}