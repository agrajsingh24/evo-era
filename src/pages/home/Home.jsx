import React, { lazy, Suspense } from "react";

// ==========================================
// IMPORTING ALL LANDING PAGE SECTIONS
// ==========================================
// Note: Double-check these paths! If you didn't move these into a 'home' 
// subfolder yet, you might need to change it to "../../components/HeroCarousel"
import HeroCarousel from "../../components/home/HeroCarousel";
import HomeAbout from "../../components/home/HomeAbout"; // This was your root About.jsx
import JoinUs from "../../components/home/JoinUs";
import Features from "../../components/home/Features";
import Analytics from "../../components/home/Analytics";

const GraphSection = lazy(() => import("../../components/home/GraphSection"));

export default function Home() {
    return (
        <>
            {/* We do NOT include Navbar or Footer here because 
        MainLayout.jsx is already wrapping this page with them! 
      */}
            <HeroCarousel />
            <HomeAbout />
            <JoinUs />
            <Suspense fallback={<div className="h-[560px] bg-[#080e0a]" />}><GraphSection /></Suspense>
            <Features />
            <Analytics />
        </>
    );
}