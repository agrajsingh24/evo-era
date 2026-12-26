// File: src/sections/About.jsx
import React from "react";
import { motion } from "framer-motion";
import { Users, Camera, Truck, ShieldCheck, Map, BrainCircuit } from "lucide-react";
import { Link } from "react-router-dom";

const look = "text-[#00ff9d] w-8 h-8 mb-3";
const features = [
  { title: "CivicFlow Reporting", link: "/Report", icon: <Camera className={look} />, short: "See it. Report it. Resolve it.", detail: "Take a photo, speak or type, and send. The app adds the place and suggests the problem type." },
  { title: "Civic Book", link: "/CivicBook", icon: <Users className={look} />, short: "What is reported near you.", detail: "See open problems within 3 km and add yourself to one that affects you too, so it is not reported twice." },
  { title: "Fix Verification", link: "/TrackReport", icon: <ShieldCheck className={look} />, short: "You decide if it is fixed.", detail: "Compare before and after, then confirm the repair or reopen it." },
  { title: "Garbage Pickup", link: "/SchedulePickup", icon: <Truck className={look} />, short: "Join the next truck route.", detail: "Your request becomes a stop on the waste route plan in the control room." },
  { title: "City Progress", link: "/CitizenDashboard", icon: <Map className={look} />, short: "Your reports in one place.", detail: "See what is waiting, what was claimed fixed and what you confirmed." },
  { title: "AI That Asks You", link: "/Report", icon: <BrainCircuit className={look} />, short: "Hindi, English or Hinglish.", detail: "A small model on your phone sorts your complaint. You can change its answer every time." },
];

export default function About() {
  return (
    <section id="about" className="py-20 bg-black relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl md:text-4xl font-bold text-green-400 mb-6"
        >
          About Evo-Era
        </motion.h2>

        <p className="text-gray-300 max-w-3xl mb-12">
          Evo-Era joins citizen reports with the city’s waste trucks, drones and buses,
          so a problem is seen once, fixed once and checked by the people who live there.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, idx) => (
            <motion.div
              key={f.title}
              className="relative group p-6 rounded-2xl border border-green-400/20 bg-black/60 backdrop-blur-sm transition-all hover:shadow-[0_0_20px_rgba(0,255,153,0.3)]"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.08 }}
            >
              <Link to={f.link} className="z-10 relative">
                <div className="flex flex-col items-start text-left">
                  {f.icon}

                  <h3 className="text-xl font-semibold text-green-400 mb-2">
                    {f.title}
                  </h3>
                  <p className="text-gray-400 text-sm">{f.short}</p>
                </div>
              </Link>

              {/* Hidden Drawer */}
              <motion.div
                className="absolute inset-0 bg-black/95 text-gray-200 p-6 rounded-2xl flex flex-col justify-center items-start opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-300"
                initial={{ y: 50, opacity: 0 }}
                whileHover={{ y: 0, opacity: 1 }}
              >
                {f.icon}
                <h4 className="text-xl font-bold text-green-400 mb-2">
                  {f.title}
                </h4>
                <p className="text-gray-300 text-sm leading-relaxed">
                  {f.detail}
                </p>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Glow background overlay */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[40rem] bg-green-500/5 blur-[160px] rounded-full pointer-events-none" />
    </section>
  );
}
