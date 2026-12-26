import { Navigate, useLocation } from "react-router-dom";
import PageFrame from "../components/evo/PageFrame.jsx";
import { getUser } from "../services/session.js";
import CivicFlowNavbar from "../components/citizen/civic-flow/CivicFlowNavbar";
import CitizenFooter from "../components/citizen/CitizenFooter";

export default function CivicFlowLayout() {
    const { pathname } = useLocation();
    const user = getUser();
    if (pathname !== "/civicflow" && (!user?.uid || user.role === "worker")) return <Navigate to="/CitizenLogin" replace />;
    return (
        <div className="flex flex-col min-h-screen bg-[#020617]">
            <CivicFlowNavbar />

            <main className="flex-grow flex flex-col">
                <PageFrame />
            </main>

            <CitizenFooter />
        </div>
    );
}