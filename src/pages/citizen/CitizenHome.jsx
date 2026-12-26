import React, { lazy, Suspense, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import About from "./CitizenAbout";
import Boundary from "../../components/evo/Boundary.jsx";
import { useOps } from "../../services/useOps.js";

const GlobeScene = lazy(() => import("../../components/citizen/GlobeScene"));

const StarBackground = () => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        let w = (canvas.width = window.innerWidth);
        let h = (canvas.height = window.innerHeight);

        const stars = Array.from({ length: 150 }).map(() => ({
            x: Math.random() * w,
            y: Math.random() * h,
            radius: Math.random() * 1.5,
            speed: 0.2 + Math.random() * 0.25
        }));

        let frame;
        const draw = () => {
            ctx.clearRect(0, 0, w, h);
            ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
            stars.forEach((s) => {
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
                ctx.fill();
                s.x += s.speed;
                if (s.x > w) {
                    s.x = 0;
                    s.y = Math.random() * h;
                }
            });
            frame = requestAnimationFrame(draw);
        };

        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const watch = new IntersectionObserver(([entry]) => { cancelAnimationFrame(frame); if (entry.isIntersecting && !still) draw(); });
        watch.observe(canvas);

        const handleResize = () => {
            w = canvas.width = window.innerWidth;
            h = canvas.height = window.innerHeight;
        };

        window.addEventListener("resize", handleResize);
        return () => { window.removeEventListener("resize", handleResize); cancelAnimationFrame(frame); watch.disconnect(); };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full z-0"
            style={{ background: "black" }}
        />
    );
};


const jump = (e) => { e.preventDefault(); document.querySelector(e.currentTarget.getAttribute("href"))?.scrollIntoView(); };

const CitizenHome = () => {
    const { s, spots, stops } = useOps();
    const news = [
        { title: "Repairs confirmed", desc: `${s.verified} of ${s.claimed} claimed repairs are confirmed by residents.`, date: "Grievances", to: "/TrackReport" },
        { title: "Busiest spot", desc: spots[0] ? `${spots[0].place} has ${spots[0].count} unresolved reports close together.` : "No hotspots right now.", date: "Hotspots", to: "/CivicBook" },
        { title: "Waste round", desc: `${stops.length} stops are waiting for a truck. Add yours.`, date: "Waste routing", to: "/SchedulePickup" },
        { title: "Late repairs", desc: `${s.late} reports are past their target time.`, date: "Grievances", to: "/CivicBook" },
    ];

    return (
        <div className="bg-[#020617] text-white min-h-screen overflow-x-hidden font-inter">

            {/* HERO - FULL SCREEN */}
            <section
                id="home"
                className="relative w-full h-screen flex items-center justify-center overflow-hidden"
            >
                <StarBackground />

                <div className="absolute inset-0 z-10 flex items-center justify-center px-6 pt-16 md:pt-0">
                    <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -40 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                            className="text-center lg:text-left"
                        >
                            <h1 className="text-3xl md:text-5xl lg:text-6xl font-extrabold leading-tight text-neon-green drop-shadow-neon">
                                See it. Report it. Check it was fixed.
                            </h1>
                            <p className="mt-4 text-gray-300 max-w-xl">
                                Report city problems in Hindi or English, follow the repair on the map,
                                and have the last word on whether it was really fixed.
                            </p>
                            <div className="mt-8 flex flex-col sm:flex-row gap-4">
                                <motion.a
                                    whileHover={{ scale: 1.03 }}
                                    className="inline-block px-6 py-3 text-center rounded-full bg-neon-green text-black font-semibold shadow-[0_0_15px_rgba(0,255,153,0.4)]"
                                    href="#about" onClick={jump}
                                >
                                    Explore Features
                                </motion.a>
                                <motion.a
                                    whileHover={{ scale: 1.03 }}
                                    className="inline-block px-6 py-3 text-center rounded-full border border-neon-green text-neon-green hover:bg-neon-green/10"
                                    href="#news" onClick={jump}
                                >
                                    City Updates
                                </motion.a>
                            </div>
                            <div className="mt-6 flex gap-3 flex-wrap text-sm text-gray-400">
                                <span className="px-3 py-1 bg-white/5 rounded-full border border-white/10">
                                    Hindi voice input
                                </span>
                                <span className="px-3 py-1 bg-white/5 rounded-full border border-white/10">
                                    Photo proof
                                </span>
                                <span className="px-3 py-1 bg-white/5 rounded-full border border-white/10">
                                    AI sorting
                                </span>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                            className="w-full h-[260px] md:h-[520px] lg:h-[520px]"
                        >
                            <Boundary quiet><Suspense fallback={null}><GlobeScene /></Suspense></Boundary>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ABOUT */}
            <div id="about">
                <About />
            </div>

            {/* NEWS & ASSIGNMENTS - HORIZONTAL CAROUSEL */}
            <section id="news" className="py-16 bg-[#040712]">
                <div className="max-w-7xl mx-auto px-6 md:px-8">
                    <motion.h3
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        className="text-2xl md:text-3xl font-bold text-neon-green mb-6"
                    >
                        City Updates
                    </motion.h3>

                    <div className="relative">
                        <div className="overflow-x-auto no-scrollbar snap-x snap-mandatory flex gap-6 pb-4">
                            {news.map((n, i) => (
                                <article
                                    key={i}
                                    className="snap-start min-w-[300px] md:min-w-[360px] bg-black/60 border border-gray-800 rounded-xl p-5 hover:border-neon-green/50 transition-colors"
                                >
                                    <h4 className="text-lg font-semibold text-white">
                                        {n.title}
                                    </h4>
                                    <p className="mt-2 text-gray-400 text-sm">{n.desc}</p>
                                    <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                                        <span>{n.date}</span>
                                        <Link to={n.to} className="text-neon-green text-sm font-semibold hover:underline">View</Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </div>
            </section>


        </div>
    );
};

export default CitizenHome;