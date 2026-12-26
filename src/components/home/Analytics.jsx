import React from "react";
import { useOps } from "../../services/useOps.js";
import { isDemo } from "../../services/session.js";



export default function Analytics() {
  const { s, spots } = useOps();
  const stats = [
    { val: s.total, label: "Reports on the map" },
    { val: s.claimed, label: "Marked fixed" },
    { val: s.verified, label: "Confirmed by residents" },
    { val: spots.length, label: "Hotspots found" },
  ];

  return (
    <section id="analytics" className="mx-auto px-6 py-20 relative">
      <div className="absolute inset-0 bg-linear-to-tl bg-black/90 to-transparent "></div>

      <h3 className="relative z-10 text-3xl font-bold mb-10 text-white">
        {isDemo ? "The Demo City in Numbers" : "The City in Numbers"}
      </h3>

      <div className="relative z-10 grid md:grid-cols-4 gap-6">
        {stats.map((stat, i) => {
          return (
            <div
              key={i}
              className="rounded-2xl p-8 text-center
              bg-white/10
              border border-white/10
              shadow-xl 
              hover:bg-white/20 hover:-translate-y-1 hover:shadow-2xl
              transition-all duration-300"
            >
              <div className="text-4xl md:text-5xl font-extrabold text-green-400 drop-shadow-sm">
                {stat.val}
              </div>

              <div className="mt-2 text-gray-300">{stat.label}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
