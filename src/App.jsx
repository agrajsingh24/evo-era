import { lazy, Suspense } from "react";
import { BrowserRouter, MemoryRouter, Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";

import Home from "./pages/home/Home";

import Boundary from './components/evo/Boundary.jsx';
import DemoBar from './components/evo/DemoBar';
import Toaster from './components/evo/Toaster';

// The hosted preview has no address bar of its own, so it keeps the current page in memory.
const Router = import.meta.env.VITE_PREVIEW ? MemoryRouter : BrowserRouter;

const CitizenProfile = lazy(() => import('./pages/citizen/CitizenProfile'));
const AdminLayout = lazy(() => import("./layouts/AdminLayout"));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const LiveVehicleTrack = lazy(() => import('./pages/admin/LiveVehicleTrack'));
const Grievances = lazy(() => import('./pages/modules/Grievances'));
const Review = lazy(() => import('./pages/modules/Review'));
const WasteRoutes = lazy(() => import('./pages/modules/WasteRoutes'));
const Drone = lazy(() => import('./pages/modules/Drone'));
const Transit = lazy(() => import('./pages/modules/Transit'));
const Models = lazy(() => import('./pages/modules/Models'));
const WorkerDashboard = lazy(() => import('./pages/worker/WorkerDashboard'));
const CitizenLayout = lazy(() => import("./layouts/CitizenLayout"));
const CivicFlowLayout = lazy(() => import("./layouts/CivicFlowLayout"));
const WorkerLayout = lazy(() => import("./layouts/WorkerLayout"));
const CitizenHome = lazy(() => import('./pages/citizen/CitizenHome'));
const CitizenAgreement = lazy(() => import("./pages/citizen/CitizenAgreement"));
const CitizenLogin = lazy(() => import("./pages/citizen/CitizenLogin"));
const CitizenSignup = lazy(() => import('./pages/citizen/CitizenSignup'));
const CitizenAbout = lazy(() => import('./pages/citizen/CitizenAbout'));
const CivicBook = lazy(() => import('./pages/citizen/CivicBook'));
const CivicFlow = lazy(() => import('./pages/citizen/civic-flow/CivicFlow'));
const CitizenDashboard = lazy(() => import('./pages/citizen/civic-flow/CitizenDashboard'));
const Report = lazy(() => import('./pages/citizen/civic-flow/Report'));
const SchedulePickup = lazy(() => import('./pages/citizen/civic-flow/SchedulePickup'));
const InstantGarbagePickup = lazy(() => import('./pages/citizen/civic-flow/InstantGarbagePickup'));
const TrackReport = lazy(() => import('./pages/citizen/civic-flow/TrackReport'));
const WorkerAgreement = lazy(() => import('./pages/worker/WorkerAgreement'));
const WorkerSignup = lazy(() => import('./pages/worker/WorkerSignup'));
const WorkerLogin = lazy(() => import('./pages/worker/WorkerLogin'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));

function App() {
  return (
    <div className="font-sans text-slate-800">
      <Router>
        <Boundary>
        <Suspense fallback={<div className="min-h-screen bg-[#020617] text-gray-400 p-10">Loading</div>}>
        <Routes>

          {/* ------------------------------------------------------------- */}
          {/* MAIN LANDING PAGE (Uses MainLayout: HomeNavbar + MainFooter)  */}
          {/* ------------------------------------------------------------- */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
          </Route>

          {/* ------------------------------------------------------------- */}
          {/* CITIZEN ROUTES (Uses CitizenLayout: CitizenNavbar)            */}
          {/* ------------------------------------------------------------- */}
          <Route element={<CitizenLayout />}>
            <Route path="/CitizenAgreement" element={<CitizenAgreement />} />
            <Route path="/CitizenLogin" element={<CitizenLogin />} />
            <Route path="/CitizenSignup" element={<CitizenSignup />} />
            <Route path="/CitizenProfile" element={<CitizenProfile />} />
            <Route path="/CitizenHome" element={<CitizenHome />} />
            <Route path="/CitizenAbout" element={<CitizenAbout />} />
            <Route path="/CivicBook" element={<CivicBook />} />
          </Route>

          <Route element={<CivicFlowLayout />}>
            {/* CivicFlow System */}
            <Route path="/civicflow" element={<CivicFlow />} />
            <Route path="/CitizenDashboard" element={<CitizenDashboard />} />
            <Route path="/Report" element={<Report />} />
            <Route path="/SchedulePickup" element={<SchedulePickup />} />
            <Route path="/InstantGarbagePickup" element={<InstantGarbagePickup />} />
            <Route path="/TrackReport" element={<TrackReport />} />
          </Route>

          {/* ------------------------------------------------------------- */}
          {/* WORKER ROUTES (Uses WorkerLayout: WorkerNavbar)               */}
          {/* ------------------------------------------------------------- */}
          <Route element={<WorkerLayout />}>
            <Route path="/WorkerAgreement" element={<WorkerAgreement />} />
            <Route path="/WorkerSignup" element={<WorkerSignup />} />
            <Route path="/WorkerLogin" element={<WorkerLogin />} />
            <Route path="/WorkerDashboard" element={<WorkerDashboard />} />
          </Route>

          {/* ------------------------------------------------------------- */}
          {/* ADMIN ROUTES (Uses AdminLayout: AdminNavbar)                  */}
          {/* ------------------------------------------------------------- */}
          <Route element={<AdminLayout />}>
            <Route path="/AdminLogin" element={<AdminLogin />} />
            <Route path="/AdminDashboard" element={<AdminDashboard />} />
            <Route path="/grievances" element={<Grievances />} />
            <Route path="/review" element={<Review />} />
            <Route path="/waste-routes" element={<WasteRoutes />} />
            <Route path="/drone" element={<Drone />} />
            <Route path="/transit" element={<Transit />} />
            <Route path="/models" element={<Models />} />
            <Route path="/Admin/live-vehicle-track" element={<LiveVehicleTrack />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
        </Boundary>
        <DemoBar />
        <Toaster />
      </Router>
    </div>
  );
}

export default App;