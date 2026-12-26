import React, { lazy, Suspense } from "react";

// Updated import paths pointing to your components/admin folder
import { KPICards } from "../../components/admin/KPICards";
import { RiskRadar } from "../../components/admin/RiskRadar";
import { GISHeatmap } from "../../components/admin/GISHeatmap";
import { CampaignSummary } from "../../components/admin/CampaignSummary";

const DepartmentPerformance = lazy(() => import("../../components/admin/DepartmentPerformance").then((m) => ({ default: m.DepartmentPerformance })));
const ResolutionTrend = lazy(() => import("../../components/admin/ResolutionTrend").then((m) => ({ default: m.ResolutionTrend })));
const Waiting = () => <div className="h-64 rounded-lg border border-gray-800 bg-[#0a0a0a]" />;

const AdminDashboard = () => {
    return (
        <div className="space-y-6 pb-8">
            {/* Page Title */}
            <div>
                <h1 className="text-2xl font-bold text-white tracking-tight">Kanpur Executive Overview</h1>
                <p className="text-xs text-gray-500 mt-1">
                    Reports, repairs, waste, drones and buses in one place
                </p>
            </div>

            {/* KPI Cards */}
            <div>
                <KPICards />
            </div>

            {/* Main Grid: Heatmap + Risk Radar */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2">
                    <GISHeatmap />
                </div>
                <div className="h-full min-h-[400px]">
                    <RiskRadar />
                </div>
            </div>

            {/* Bottom Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                <div>
                    <Suspense fallback={<Waiting />}><DepartmentPerformance /></Suspense>
                </div>
                <div>
                    <Suspense fallback={<Waiting />}><ResolutionTrend /></Suspense>
                </div>
                <div>
                    <CampaignSummary />
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;