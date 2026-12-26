import React, { useState, useEffect } from "react";
import {
    Navigation, Truck, User, Search, Map as MapIcon,
    Activity, ShieldAlert, CheckCircle2
} from "lucide-react";

// 🔥 Firebase
import { db } from "../../firebase";
import { collection, onSnapshot, query, where } from "firebase/firestore";

import CityMap from "../../components/evo/CityMap.jsx";
import { isPoint, KANPUR } from "../../lib/geo.js";

const isLive = (v) => v.status !== "Offline" && Date.now() - Date.parse(v.lastUpdated) < 10 * 60 * 1000;

export default function LiveVehicleTrack() {
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");

    // Live Firebase Data States
    const [vehicles, setVehicles] = useState([]);
    const [totalPickups, setTotalPickups] = useState(0);

    // State to hold currently assigned tasks
    const [assignedTasks, setAssignedTasks] = useState([]);

    // 1. Fetch Live Workers & Filter Duplicates
    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, "workers"), (snapshot) => {
            const liveFleet = snapshot.docs.map(doc => ({ docId: doc.id, ...doc.data() }));
            const activeFleet = liveFleet.filter(v => isPoint(v.location));

            const uniqueVehiclesMap = new Map();
            activeFleet.forEach(v => uniqueVehiclesMap.set(v.id, v));
            const uniqueFleet = Array.from(uniqueVehiclesMap.values());

            setVehicles(uniqueFleet);

            if (selectedVehicle) {
                const updatedSelected = uniqueFleet.find(v => v.id === selectedVehicle.id);
                if (updatedSelected) setSelectedVehicle(updatedSelected);
            }
        });
        return () => unsubscribe();
    }, [selectedVehicle]);

    // 2. Fetch Total Pickups Count
    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, "pickups"), (snapshot) => {
            setTotalPickups(snapshot.size);
        });
        return () => unsubscribe();
    }, []);

    // 3. Fetch Assigned Pickups to draw routes
    useEffect(() => {
        const q = query(collection(db, "pickups"), where("status", "==", "Assigned"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const tasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setAssignedTasks(tasks);
        });
        return () => unsubscribe();
    }, []);

    const handleToggleVehicle = (vehicle) => {
        setSelectedVehicle(selectedVehicle?.id === vehicle.id ? null : vehicle);
    };

    const filteredVehicles = vehicles.filter(v =>
        (v.id || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (v.driver || "").toLowerCase().includes(searchQuery.toLowerCase())
    );

    const taskOf = (v) => assignedTasks.find((t) => t.assignedWorkerId === v.id && isPoint(t.location));
    const markers = vehicles.flatMap((v) => {
        const task = taskOf(v);
        return [
            { id: v.docId, ...v.location, kind: "truck", title: `${v.id}, ${v.driver}`, lines: [v.speed, isLive(v) ? "Reporting now" : "Last known place"], top: true, moving: true, selected: selectedVehicle?.docId === v.docId },
            ...(task ? [{ id: `to-${v.docId}`, ...task.location, kind: "stop", title: "Pickup point", lines: [task.wasteType] }] : []),
        ];
    });
    const routes = vehicles.filter(taskOf).map((v) => ({ id: v.docId, points: [v.location, taskOf(v).location], color: "#2563eb", weight: 4, dashed: true }));
    const inView = selectedVehicle ? [selectedVehicle] : vehicles;
    const focus = inView.length ? inView.flatMap((v) => [v.location, ...(taskOf(v) ? [taskOf(v).location] : [])]) : [KANPUR];

    return (
        <div className="h-[calc(100vh-8rem)] min-h-[560px] rounded-lg border border-gray-800 bg-[#020617] flex flex-col overflow-hidden font-inter text-white z-0">

            {/* Top Stats Bar */}
            <div className="h-16 border-b border-gray-800 bg-[#0a0f1b] flex items-center justify-between px-6 z-30 shadow-lg">
                <div className="flex gap-8">
                    <div className="flex items-center gap-2">
                        <Activity className="text-[#00ff9d]" size={18} />
                        <span className="text-sm font-medium text-gray-400">Active Fleet: <span className="text-white font-bold">{vehicles.length}</span></span>
                    </div>
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="text-blue-400" size={18} />
                        <span className="text-sm font-medium text-gray-400">Total Pickups: <span className="text-white font-bold">{totalPickups}</span></span>
                    </div>
                    <div className="hidden lg:flex items-center gap-2">
                        <Navigation className="text-blue-400" size={18} />
                        <span className="text-sm font-medium text-gray-400">Active Routes: <span className="text-white font-bold">{assignedTasks.filter(t => t.location).length}</span></span>
                    </div>
                </div>
                <div className="hidden md:flex gap-2">
                    <span className="px-4 py-1.5 bg-[#00ff9d]/10 text-[#00ff9d] border border-[#00ff9d]/20 rounded-full text-xs font-bold animate-pulse flex items-center gap-2">
                        <ShieldAlert size={14} /> GPS from crew phones
                    </span>
                </div>
            </div>

            <div className="flex flex-col md:flex-row flex-1 overflow-hidden relative z-0">

                {/* Left Sidebar */}
                <aside className="w-full md:w-[280px] max-h-48 md:max-h-none shrink-0 bg-[#0a0f1b] border-r border-gray-800 flex flex-col z-20 shadow-2xl relative">
                    <div className="p-4 border-b border-gray-800">
                        <div className="relative">
                            <Search className="absolute left-3 top-2.5 text-gray-500" size={18} />
                            <input
                                type="text"
                                placeholder="Search vehicle or driver..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-[#020617] border border-gray-800 rounded-lg py-2 pl-10 pr-4 text-sm focus:border-[#00ff9d] outline-none text-white transition-colors"
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                        {vehicles.length === 0 ? (
                            <div className="p-8 text-center flex flex-col items-center justify-center h-full text-gray-500">
                                <Truck size={40} className="mb-4 opacity-20" />
                                <p className="animate-pulse">Waiting for fleet to come online...</p>
                            </div>
                        ) : (
                            filteredVehicles.map((v) => {
                                const isSelected = selectedVehicle?.id === v.id;
                                const hasRoute = assignedTasks.some(t => t.assignedWorkerId === v.id && t.location);

                                return (
                                    <div key={v.id} className={`p-4 border-b border-gray-800 transition-all ${isSelected ? "bg-[#00ff9d]/5 border-l-4 border-l-[#00ff9d]" : "hover:bg-white/5"}`}>
                                        <div className="cursor-pointer" onClick={() => handleToggleVehicle(v)}>
                                            <div className="flex justify-between items-start mb-1">
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-2 h-2 rounded-full ${v.status === 'Moving' ? 'bg-[#00ff9d] animate-pulse' : 'bg-yellow-500'}`}></div>
                                                    <span className="font-bold text-sm text-white uppercase">{v.id}</span>
                                                </div>
                                                <span className="text-[10px] text-gray-400 font-mono bg-[#020617] px-2 py-0.5 rounded border border-gray-800">{v.speed || '0 km/h'}</span>
                                            </div>
                                            <p className="text-xs text-gray-400 mb-3">{v.driver}</p>

                                            <div className="flex items-center gap-4 text-[11px] text-gray-500 font-medium">
                                                

                                                {hasRoute && (
                                                    <div className="flex items-center gap-1 text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded">
                                                        <Navigation size={12} /> On Route
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {isSelected && (
                                            <div className="mt-4 pt-4 border-t border-gray-800/50 animate-in slide-in-from-top-2 fade-in duration-200">
                                                <div className="flex justify-between items-center mb-4">
                                                    <div className="flex gap-3 items-center">
                                                        <div className="w-10 h-10 bg-[#020617] rounded-xl flex items-center justify-center text-gray-400 border border-gray-800">
                                                            <User size={20} />
                                                        </div>
                                                        <div>
                                                            <h3 className="font-bold text-sm text-white leading-none">{v.driver}</h3>
                                                            <p className="text-[11px] text-gray-500 mt-1">{v.sample ? "Sample vehicle" : "Field crew"}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>
                </aside>

                {/* 🗺️ Map Interface */}
                <main className="flex-1 relative bg-[#020617] z-0 overflow-hidden">

                    <CityMap markers={markers} lines={routes} fit={focus} onSelect={(id) => { const v = vehicles.find((x) => x.docId === id); if (v) handleToggleVehicle(v); }} className="fill" name="Live crew vehicles" />
                </main>
            </div>
        </div>
    );
}