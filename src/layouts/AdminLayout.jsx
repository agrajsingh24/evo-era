import React, { useState } from "react";
import { Outlet, useLocation, Navigate } from "react-router-dom";
import { SidebarNav } from "../components/admin/AdminSidebarNav";
import { TopBar } from "../components/admin/AdminTopBar";
import { AIAdvisorPanel } from "../components/admin/AIAdvisorPanel";

export default function AdminLayout() {
  const location = useLocation();

  // State for toggles
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => window.innerWidth < 900);
  const [isAIPanelOpen, setIsAIPanelOpen] = useState(false);

  // Hide the entire admin shell if we are on the login screen
  const isLoginPage = location.pathname === "/AdminLogin";

  if (isLoginPage) {
    return (
      <div className="min-h-screen bg-[#020617]">
        <Outlet />
      </div>
    );
  }

  if (sessionStorage.getItem("adminLoggedIn") !== "true") return <Navigate to="/AdminLogin" replace />;

  return (
    <div className="flex h-screen w-full bg-[#020617] overflow-hidden font-inter text-white">

      {/* 1. Left Sidebar */}
      <SidebarNav
        collapsed={isSidebarCollapsed}
        onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      {/* 2. Right Side Wrapper (Top Nav + Content + AI Panel) */}
      <div className="flex-1 flex flex-col overflow-hidden relative">

        {/* Top Navigation */}
        <TopBar
          aiPanelOpen={isAIPanelOpen}
          onToggleAI={() => setIsAIPanelOpen(!isAIPanelOpen)}
        />

        {/* Container for Main Content and AI Panel */}
        <div className="flex-1 flex overflow-hidden relative">

          {/* Main Dashboard Content Area */}
          <main key={location.pathname} className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 transition-all duration-300">
            <div className="max-w-7xl mx-auto">
              <div className="page-in"><Outlet /></div>
            </div>
          </main>

          {/* AI Advisor Panel (Conditionally rendered to the right) */}
          {isAIPanelOpen && (
            <aside className="absolute inset-y-0 right-0 z-[500] w-80 max-w-full xl:static flex-shrink-0 border-l border-gray-800 bg-[#0a0a0a] shadow-2xl animate-in slide-in-from-right duration-300">
              <AIAdvisorPanel />
            </aside>
          )}

        </div>
      </div>

    </div>
  );
}