import React from "react";
import {
  ShieldCheck,
  Map,
  Truck,
  Plane,
  Bus,
  BrainCircuit,
} from "lucide-react";

const features = [
  { title: "GIS Dashboard", desc: "Reports, hotspots, crews and waste stops on one city map, coloured by whether a fix is real.", icon: <Map size={32} /> },
  { title: "Grievance Telemetry", desc: "Compares what was marked fixed with what residents confirmed, by problem and locality.", icon: <ShieldCheck size={32} /> },
  { title: "Urban Waste Routing", desc: "Turns open garbage reports and pickups into truck trips that respect load limits.", icon: <Truck size={32} /> },
  { title: "Drone Telemetry", desc: "Replays a flight log, finds faults, and files a report at the exact point.", icon: <Plane size={32} /> },
  { title: "Smart Transit", desc: "Spots bunched buses and long gaps, and lists the road problems slowing a line.", icon: <Bus size={32} /> },
  { title: "AI & Machine Learning", desc: "Reads complaints in Hindi, English and Hinglish, clusters hotspots and finds odd sensor readings.", icon: <BrainCircuit size={32} /> },
];

export default function Features() {
  return (
    <section
      id="features"
      className="bg-black mx-auto px-6 py-20 relative"
    >
      <div className="absolute inset-0 bg-linear-to-br bg-black to-transparent blur-3xl"></div>

      <div className="relative z-10">
        <h3 className="text-3xl font-bold mb-10 text-white tracking-wide">
          What Makes Evo-Era Unique
        </h3>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <div
              key={i}
              className="p-6 rounded-2xl bg-white/10 
              border border-white/10 shadow-xl
              hover:bg-white/15 hover:shadow-2xl hover:-translate-y-1
              transition-all duration-300"
            >
              <div className="text-green-400 mb-4">{f.icon}</div>

              <h4 className="font-semibold text-xl text-white">
                {f.title}
              </h4>

              <p className="text-gray-300 mt-2 leading-relaxed">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
