import React from "react";
import banner1 from "../../assets/banner1.webp";
import banner2 from "../../assets/banner2.webp";
import banner3 from "../../assets/banner3.webp";

export default function About() {
  return (
    <section
      id="about"
      className=" w-full mx-auto px-6 py-16 text-white font-semibold bg-black/95"
    
    >
      <div className="grid md:grid-cols-2 gap-10 items-center">

        {/* Left Content */}
        <div className="space-y-5">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-wide text-[#00ff9d] drop-shadow-[0_0_10px_#00ff9d90]">
            About Evo-Era
          </h2>

          <p className="text-gray-300 leading-relaxed">
            Evo-Era puts a city’s daily operations on one map. It links citizen
            grievances, waste trucks, drone surveys and bus corridors for tier-2
            and tier-3 cities, starting with Kanpur. AI suggests, people decide.
          </p>

          <ul className="mt-4 space-y-2 text-gray-300">
            <li>  Repairs that only a resident can confirm</li>
            <li>  Waste, drone and transit modules sharing the same live reports</li>
            <li>  Machine learning with its accuracy shown openly</li>
          </ul>
        </div>

        {/* Right Side Newspaper Collage */}
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl overflow-hidden  hover:scale-105 transition-transform">
            <img
              alt=""
              src={banner1}
              className="w-full h-48 object-cover brightness-[0.75]"
            />
          </div>

          <div className="rounded-xl overflow-hidden  hover:scale-105 transition-transform">
            <img
              alt=""
              src={banner2}
              className="w-full border-amber-50 h-48 object-cover brightness-[0.75]"
            />
          </div>

          <div className="col-span-2 rounded-xl overflow-hidden le-105 transition-transform">
            <img
              alt=""
              src={banner3}
              className="w-full h-60 object-cover brightness-[0.75]"
            />
          </div>
        </div>

      </div>
    </section>
  );
}
