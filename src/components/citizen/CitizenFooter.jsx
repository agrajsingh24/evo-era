import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-black text-gray-300 border-t border-gray-800 py-10 px-8 md:px-20 overflow-hidden relative">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* Column 1 - About */}
        <div>
          <h2 className="text-3xl font-extrabold mb-4 text-green-400 tracking-wide">
            Evo-Era
          </h2>
          <p className="text-sm text-gray-400 leading-relaxed">
            A city operations map for tier-2 and tier-3 cities: grievances, waste routes, drones, buses and verified repairs.
          </p>
        </div>

        {/* Column 2 - Important Links */}
        <div>
          <h3 className="text-lg font-semibold text-green-400 mb-4">
            Important Links
          </h3>
          <ul className="space-y-2">
            <li><Link to="/civicflow" className="hover:text-[#00ff9d] transition">Report a problem</Link></li>
            <li><Link to="/WorkerLogin" className="hover:text-[#00ff9d] transition">Field crew sign in</Link></li>
            <li><Link to="/AdminLogin" className="hover:text-[#00ff9d] transition">Control room sign in</Link></li>
          </ul>
        </div>

        {/* Column 3 - Leaderboard / Recognition */}
        <div>
          <h3 className="text-lg font-semibold text-green-400 mb-4">
            Credits
          </h3>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>Map data: OpenStreetMap contributors</li>
            <li><a className="hover:text-[#00ff9d]" href="https://sketchfab.com/3d-models/earth-3684eb40fb7e42208089874e6286b9e9">"Earth" by denis_cliofas</a>, CC-BY-4.0, compressed</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-800 mt-10 pt-5 text-center text-sm text-gray-500">
        © {new Date().getFullYear()}{" "}
        <span className="text-green-400 font-semibold">Evo-Era</span>. All rights
        reserved.
      </div>

      {/* Floating animation styles */}
    </footer>
  );
}
