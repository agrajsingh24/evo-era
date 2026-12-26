import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useOps } from "../../services/useOps.js";


export default function GraphSection() {
  const { reports, now } = useOps();
  const data = Array.from({ length: 8 }, (_, i) => {
    const end = now - (7 - i) * 86400000;
    return {
      name: new Date(end).toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
      Claimed: reports.filter((r) => r.timeline.some((e) => e.type === "claimed" && e.at <= end)).length,
      Verified: reports.filter((r) => r.verifiedAt && r.verifiedAt <= end).length,
    };
  });
  return (
    <section
      id="grievances"
      className="mx-auto px-6 py-20 
      bg-[#080e0a] text-white relative overflow-hidden"
    >
      {/* BG Glow — subtle + aesthetic (not scary) */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-green-500/20 blur-[140px] rounded-full"></div>

      <div className="relative z-10 max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12">

        {/* LEFT DESCRIPTION */}
        <div className="md:w-1/2">
          <h3 className="text-4xl font-bold mb-6 text-green-400">
            Marked fixed is not the same as fixed
          </h3>

          <p className="text-gray-300 leading-relaxed mb-6 text-lg">
            The upper line counts repairs that crews marked as done. The lower
            line counts repairs that a resident went back and confirmed.
          </p>

          <p className="text-gray-400 leading-relaxed text-md">
            The gap between them is what a city cannot see today. Evo-Era checks
            place, time and photos, then asks the person who reported it.
          </p>
        </div>

        {/* RIGHT SIDE — GRAPH */}
        <div
          className="md:w-1/2 rounded-2xl bg-white/10 p-6 
          border border-white/10 shadow-2xl animate-fadeIn"
        >
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <AreaChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="evoeraGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22c55e" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <XAxis dataKey="name" stroke="#cbd5e1" />
                <YAxis stroke="#cbd5e1" />
                <Tooltip
                  contentStyle={{
                    background: "rgba(20, 40, 20, 0.8)",
                    border: "1px solid #14532d",
                    color: "white",
                  }}
                />

                <Area type="monotone" dataKey="Claimed" stroke="#eab308" strokeWidth={3} fill="none" />
                <Area type="monotone" dataKey="Verified" stroke="#22c55e" strokeWidth={3} fill="url(#evoeraGradient)" />
                <Legend />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </section>
  );
}
