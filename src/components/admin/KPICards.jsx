import React from "react";
import { ClipboardCheck, ShieldCheck, AlertTriangle, Clock, Truck, Bus } from "lucide-react";
import { useOps, percent, hours } from "../../services/useOps.js";


const statusStyles = {
    safe: { border: "border-[#00ff9d]/30", text: "text-[#00ff9d]" },
    warning: { border: "border-yellow-500/30", text: "text-yellow-500" },
    critical: { border: "border-red-500/30", text: "text-red-500" },
    ai: { border: "border-[#00ff9d]/30", text: "text-[#00ff9d]" },
};

export function KPICards() {
    const { s, spots, stops, roadIssues } = useOps();
    const kpis = [
        { label: "Marked Fixed", value: s.claimed, change: `${s.total} reports`, icon: ClipboardCheck, status: "warning" },
        { label: "Confirmed by Residents", value: s.verified, change: percent(s.verifiedRate), icon: ShieldCheck, status: "safe" },
        { label: "Doubtful Fixes", value: s.doubtful, change: `${s.reopened} reopened`, icon: AlertTriangle, status: "critical" },
        { label: "Median Verified Fix", value: hours(s.medianHours), change: `${s.late} late`, icon: Clock, status: "warning" },
        { label: "Waste Stops Waiting", value: stops.length, change: `${spots.length} hotspots`, icon: Truck, status: "ai" },
        { label: "Road Issues on Bus Lines", value: roadIssues, change: "2 lines", icon: Bus, status: "critical" },
    ];
    return (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
            {kpis.map((kpi) => {
                const style = statusStyles[kpi.status];
                const Icon = kpi.icon;

                return (
                    <div
                        key={kpi.label}
                        className={`bg-[#0a0a0a] rounded-lg p-4 space-y-2 border shadow-lg ${style.border}`}
                    >
                        <div className="flex items-center justify-between">
                            <Icon className={`w-4 h-4 ${style.text}`} />
                            <span className={`text-[10px] font-mono font-semibold ${style.text}`}>
                                {kpi.change}
                            </span>
                        </div>
                        <div>
                            <div className={`text-2xl font-bold font-mono ${style.text}`}>
                                {kpi.value}
                            </div>
                            <div className="text-[10px] text-gray-400 mt-0.5">{kpi.label}</div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}