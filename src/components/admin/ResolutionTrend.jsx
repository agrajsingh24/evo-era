import React from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useOps } from "../../services/useOps.js";


export function ResolutionTrend() {
  const { reports, now } = useOps();
  const DAY = 86400000;
  const data = Array.from({ length: 7 }, (_, i) => {
    const end = now - (6 - i) * DAY;
    return { month: new Date(end).toLocaleDateString("en-GB", { day: "numeric", month: "short" }), time: reports.filter((r) => r.verifiedAt && r.verifiedAt <= end).length };
  });
  return (
    <div className="bg-[#0a0a0a] rounded-lg border border-gray-800 p-4 shadow-lg">
      <h3 className="text-sm font-semibold text-white mb-1">Verified Fixes, Running Total</h3>
      <p className="text-[10px] text-gray-400 mb-4">Confirmed by residents over the last 7 days</p>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="resGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00ff9d" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#00ff9d" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: "#050505", border: "1px solid #1f2937", borderRadius: 6, fontSize: 11 }}
              labelStyle={{ color: "#f3f4f6" }}
            />
            <Area type="monotone" dataKey="time" stroke="#00ff9d" fill="url(#resGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}