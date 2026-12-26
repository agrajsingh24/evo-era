import React from "react";
import { BrainCircuit, AlertTriangle, TrendingUp, Activity, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useOps } from "../../services/useOps.js";


const typeStyles = {
    urgent: "border-l-red-500",
    risk: "border-l-yellow-500",
    budget: "border-l-[#00ff9d]",
    policy: "border-l-blue-400",
    anomaly: "border-l-yellow-500",
};

const iconStyles = {
    urgent: "text-red-500",
    risk: "text-yellow-500",
    budget: "text-[#00ff9d]",
    policy: "text-blue-400",
    anomaly: "text-yellow-500",
};

export function AIAdvisorPanel() {
    const navigate = useNavigate();
    const { s, spots, stops, roadIssues, reports } = useOps();
    const insights = [
        s.review > 0 && { type: "urgent", icon: AlertTriangle, title: `${s.review} claimed fixes failed a check`, description: "Look at the photos and location, then send them back or ask the resident.", action: "Review Fixes", path: "/review" },
        s.late > 0 && { type: "risk", icon: Activity, title: `${s.late} reports are past their target time`, description: "Oldest first is a good place to start.", action: "Open Grievances", path: "/grievances" },
        spots[0] && { type: "anomaly", icon: Zap, title: `${spots[0].place} has the densest cluster`, description: `${spots[0].count} unresolved reports sit within ${spots[0].radius} m. One crew visit could cover them.`, action: "Open Grievances", path: "/grievances" },
        stops.length > 0 && { type: "policy", icon: TrendingUp, title: `${stops.length} waste stops need a truck`, description: "Group them into trips before sending vehicles out.", action: "Plan Routes", path: "/waste-routes" },
        roadIssues > 0 && { type: "budget", icon: AlertTriangle, title: `${roadIssues} road problems sit on bus lines`, description: "Fixing these first helps both buses and residents.", action: "Open Transit", path: "/transit" },
    ].filter(Boolean);
    return (
        <div className="p-4 space-y-4 bg-[#0a0a0a] h-full overflow-y-auto no-scrollbar border-l border-gray-800">

            {/* Header */}
            <div className="flex items-center gap-3 pb-4 border-b border-gray-800">
                <div className="w-8 h-8 rounded-lg bg-[#00ff9d]/10 border border-[#00ff9d]/30 flex items-center justify-center shadow-[0_0_10px_rgba(0,255,153,0.2)]">
                    <BrainCircuit className="w-4 h-4 text-[#00ff9d]" />
                </div>
                <div>
                    <h3 className="text-sm font-bold text-white tracking-wide">City Advisor</h3>
                    <p className="text-[10px] text-gray-500">Rules applied to live reports</p>
                </div>
            </div>

            {/* Status */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-[#00ff9d]/5 border border-[#00ff9d]/20">
                <div className="w-1.5 h-1.5 rounded-full bg-[#00ff9d] animate-pulse" />
                <span className="text-[11px] text-[#00ff9d] font-mono tracking-wide">Watching {reports.length} reports</span>
            </div>

            {/* Insights */}
            <div className="space-y-3">
                {insights.map((insight, i) => {
                    const InsightIcon = insight.icon;
                    return (
                        <div
                            key={i}
                            className={`border-l-2 rounded-r-md bg-[#050505] border-y border-r border-gray-800 p-3 space-y-2 hover:bg-white/5 transition-colors ${typeStyles[insight.type]}`}
                        >
                            <div className="flex items-start gap-2">
                                <InsightIcon className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${iconStyles[insight.type]}`} />
                                <div className="space-y-1 min-w-0">
                                    <h4 className="text-xs font-bold text-white">{insight.title}</h4>
                                    <p className="text-[11px] text-gray-400 leading-relaxed">{insight.description}</p>
                                </div>
                            </div>
                            <button onClick={() => navigate(insight.path)} className="w-full py-1.5 mt-2 rounded text-[10px] font-bold bg-white/5 hover:bg-white/10 text-white transition-colors border border-gray-700 hover:border-gray-500">
                                {insight.action}
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}