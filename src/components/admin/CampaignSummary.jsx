import React from "react";
import { Activity } from "lucide-react";
import { Link } from "react-router-dom";
import { useOps } from "../../services/useOps.js";



export function CampaignSummary() {
    const { s, stops, roadIssues, vehicles } = useOps();
    const items = [
        { name: "Waste Routing", note: "stops waiting", value: stops.length, path: "/waste-routes" },
        { name: "Fix Verification", note: "claims to review", value: s.review, path: "/review" },
        { name: "Smart Transit", note: "road issues on lines", value: roadIssues, path: "/transit" },
        { name: "Live Tracking", note: "crew vehicles known", value: vehicles.length, path: "/Admin/live-vehicle-track" },
    ];
    return (
        <div className="bg-[#0a0a0a] rounded-lg border border-gray-800 p-4 shadow-lg">
            <div className="flex items-center gap-2 mb-4">
                <Activity className="w-4 h-4 text-[#00ff9d]" />
                <h3 className="text-sm font-semibold text-white">Operations</h3>
            </div>
            <div className="space-y-3">
                {items.map((c) => (
                    <Link key={c.path} to={c.path} className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0 hover:bg-white/5">
                        <div>
                            <div className="text-xs font-medium text-white">{c.name}</div>
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full font-medium mt-1 inline-block bg-[#00ff9d]/15 text-[#00ff9d]">{c.note}</span>
                        </div>
                        <div className="text-sm font-mono font-semibold text-white">{c.value}</div>
                    </Link>
                ))}
            </div>
        </div>
    );
}