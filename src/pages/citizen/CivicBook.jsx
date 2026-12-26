import React, { useState, useEffect } from "react";
import { MapPin, ArrowUp, Clock, AlertTriangle, Image as ImageIcon, X, Maximize2 } from "lucide-react";
import { toast } from "../../services/toast.js";
import { useCity, joinReport } from "../../services/city.js";
import { CATEGORIES } from "../../lib/categories.js";
import { KANPUR, distance } from "../../lib/geo.js";
import { stateOf, STATE_WORDS } from "../../components/evo/pins.js";

// Helper: Format relative time
function timeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.round((now - date) / 1000);
    const minutes = Math.round(seconds / 60);
    const hours = Math.round(minutes / 60);
    const days = Math.round(hours / 24);

    if (seconds < 60) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
}

export default function CivicBook() {
    const { reports, ready } = useCity();
    const [userLocation, setUserLocation] = useState(null);
    const [locationError, setLocationError] = useState("");
    const [selectedImage, setSelectedImage] = useState(null);
    const currentUser = JSON.parse(sessionStorage.getItem("evoera_loggedInUser"));

    useEffect(() => {
        const fallback = () => { setLocationError("No location, so this shows all of Kanpur."); setUserLocation(KANPUR); };
        if (!("geolocation" in navigator)) return void queueMicrotask(fallback);
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => setUserLocation({ lat: coords.latitude, lng: coords.longitude }),
            fallback,
            { timeout: 8000 },
        );
    }, []);

    const loading = !ready || !userLocation;
    const reach = locationError ? 20000 : 3000;
    const feed = loading ? [] : reports
        .filter((r) => r.status !== "verified")
        .map((r) => ({ ...r, metres: distance(r.location, userLocation), title: `${CATEGORIES[r.category].en}, ${r.place}` }))
        .filter((r) => r.metres <= reach)
        .sort((a, b) => b.followers.length - a.followers.length || a.metres - b.metres);

    const follow = async (post) => {
        if (!currentUser?.uid) return toast("Sign in as a citizen to follow a report.", "bad");
        try { await joinReport(post.id, currentUser); toast("You now follow this report."); } catch (e) { toast(e.message, "bad"); }
    };

    return (
        <div className="min-h-screen bg-[#020617] text-white font-inter pt-28 pb-20 px-4 relative">
            <div className="max-w-5xl mx-auto">

                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-white mb-2">Civic Book</h1>
                    <p className="text-gray-400 text-sm flex items-center gap-2">
                        <MapPin size={16} className="text-[#00ff9d]" />
                        {locationError ? <span className="text-red-400">{locationError}</span> : "Showing civic issues within 3 km of your location"}
                    </p>
                </div>

                {/* Feed */}
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="w-8 h-8 border-4 border-[#00ff9d] border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : feed.length === 0 ? (
                    <div className="bg-[#0a0f1b] border border-gray-800 rounded-2xl p-10 text-center max-w-2xl mx-auto">
                        <h3 className="text-xl font-bold text-white mb-2">All clear!</h3>
                        <p className="text-gray-400">There are no reported civic issues within 3km of your location.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                        {feed.map((post) => {
                            const isFollowing = post.followers.includes(currentUser?.uid);

                            return (
                                <div key={post.id} className="bg-[#0a0f1b] border border-gray-800 rounded-2xl overflow-hidden hover:border-gray-700 transition-colors shadow-lg flex flex-col h-full">

                                    {/* Post Header */}
                                    <div className="p-4 flex items-center justify-between border-b border-gray-800/50 shrink-0">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold">
                                                <MapPin size={18} />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-sm text-gray-200 truncate max-w-[120px] sm:max-w-[150px]">{post.place}</h4>
                                                <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-0.5">
                                                    <span className="flex items-center gap-1"><Clock size={10} /> {timeAgo(post.createdAt)}</span>
                                                    <span>•</span>
                                                    <span className="flex items-center gap-1 text-[#00ff9d]"><MapPin size={10} /> {(post.metres / 1000).toFixed(1)} km</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider whitespace-nowrap ${post.severity === "Critical" ? "bg-red-500/10 text-red-500 border border-red-500/20" :
                                            post.severity === "High" ? "bg-orange-500/10 text-orange-500 border border-orange-500/20" :
                                                "bg-yellow-500/10 text-yellow-500 border border-yellow-500/20"
                                            }`}>
                                            {post.severity}
                                        </div>
                                    </div>

                                    {/* 🔥 Updated Image Render: Added onClick and hover effects */}
                                    {post.before ? (
                                        <div
                                            className="w-full h-48 bg-black overflow-hidden border-b border-gray-800/50 shrink-0 relative group cursor-pointer"
                                            onClick={() => setSelectedImage(post.before.image)}
                                        >
                                            <img
                                                src={post.before.image}
                                                alt={post.title}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 group-hover:opacity-75"
                                            />
                                            {/* Hover Expand Icon */}
                                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                <div className="bg-black/60 p-3 rounded-full text-white backdrop-blur-sm">
                                                    <Maximize2 size={24} />
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="w-full h-32 bg-[#050810] border-b border-gray-800/50 flex flex-col items-center justify-center text-gray-700 shrink-0">
                                            <ImageIcon size={24} className="mb-1 opacity-50" />
                                            <span className="text-[10px] uppercase tracking-widest font-bold">No Image Provided</span>
                                        </div>
                                    )}

                                    {/* Post Body */}
                                    <div className="p-5 flex-1 flex flex-col">
                                        <h3 className="text-base font-bold text-white mb-2 leading-tight">{post.title}</h3>
                                        <p className="text-gray-400 text-xs mb-4 leading-relaxed line-clamp-3">{post.text}</p>

                                        {/* AI Context Card */}
                                        <div className="mt-auto">
                                            <div className="bg-[#020617] p-3 rounded-xl border border-gray-800 flex gap-2 items-center text-xs text-gray-300">
                                                <AlertTriangle size={14} className="text-blue-400 shrink-0" /> {STATE_WORDS[stateOf(post)]}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Interaction Bar */}
                                    <div className="px-4 py-3 border-t border-gray-800 flex items-center justify-between bg-black/20 shrink-0">
                                        <button
                                            onClick={() => follow(post)}
                                            disabled={isFollowing || post.status !== "open"}
                                            className={`flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-bold ${isFollowing ? "text-[#00ff9d] border-[#00ff9d]/40 bg-[#00ff9d]/10" : "text-gray-300 border-white/10 bg-white/5 hover:text-[#00ff9d] disabled:opacity-50"}`}
                                        >
                                            <ArrowUp size={16} /> {isFollowing ? "Following" : "Affects me too"} ({post.followers.length})
                                        </button>
                                    </div>

                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* 🔥 FULL SCREEN IMAGE MODAL */}
            {selectedImage && (
                <div
                    role="dialog" aria-modal="true" aria-label="Photo"
                    className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-200"
                    onClick={() => setSelectedImage(null)} // Click anywhere on background to close
                >
                    {/* Close Button */}
                    <button
                        className="absolute top-4 right-4 sm:top-8 sm:right-8 bg-white/10 hover:bg-[#00ff9d] hover:text-black text-white p-3 rounded-full transition-all z-[110]"
                        onClick={(e) => {
                            e.stopPropagation(); // Prevent trigger background click
                            setSelectedImage(null);
                        }}
                    >
                        <X size={24} />
                    </button>

                    {/* Uncropped Image */}
                    <img
                        src={selectedImage}
                        alt="Full Screen view"
                        className="max-w-full max-h-full object-contain rounded-lg shadow-2xl border border-gray-800"
                        onClick={(e) => e.stopPropagation()} // Clicking the image doesn't close it
                    />
                </div>
            )}
        </div>
    );
}