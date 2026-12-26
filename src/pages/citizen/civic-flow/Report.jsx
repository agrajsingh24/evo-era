import React, { useState } from "react";
import { Camera, Mic, MapPin, Sparkles, UploadCloud, FileText, Loader2, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { addReport, joinReport, useCity } from "../../../services/city.js";
import { getUser } from "../../../services/session.js";
import { toast } from "../../../services/toast.js";
import { readReport } from "../../../services/vision.js";
import { findPlace, listen, speechAvailable } from "../../../services/device.js";
import { classifyComplaint } from "../../../lib/ml/classifier.js";
import { photoFromFile } from "../../../lib/photo.js";
import { findDuplicates } from "../../../lib/cases.js";
import { CATEGORIES, isCategory } from "../../../lib/categories.js";
import { placeName } from "../../../lib/geo.js";

const DEPARTMENTS = { garbage: "Solid Waste Department", pothole: "Roads Department", drain: "Drainage / Sewerage Department", streetlight: "Electrical Department", water: "Water Supply Department" };

export default function Report() {
    const navigate = useNavigate();
    const { reports } = useCity();
    const user = { role: "citizen", ...getUser() };
    const [hearing, setHearing] = useState(false);
    const [error, setError] = useState("");

    // 1. States
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [description, setDescription] = useState("");

    const [location, setLocation] = useState(null);
    const [locationStatus, setLocationStatus] = useState("Awaiting Image Upload...");
    const [isFetchingLocation, setIsFetchingLocation] = useState(false);

    const [aiStatus, setAiStatus] = useState("idle");
    const [aiResult, setAiResult] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // 2. Handlers
    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        e.target.value = "";
        if (!file) return;
        setError("");
        try {
            const photo = await photoFromFile(file);
            setImageFile(photo);
            setImagePreview(photo.image);
            setAiStatus("idle");
            setAiResult(null);
            fetchExactLocation();
        } catch (err) {
            setError(err.message);
        }
    };

    // Auto-fetch GPS Logic
    const fetchExactLocation = async () => {
        setIsFetchingLocation(true);
        setLocationStatus("Acquiring GPS Signal...");
        try {
            const place = await findPlace();
            setLocation(place);
            setLocationStatus(place.sample ? "Sample place in Kanpur (demo)" : "Live GPS Acquired");
        } catch (err) {
            setLocation(null);
            setLocationStatus(err.message);
        } finally {
            setIsFetchingLocation(false);
        }
    };

    const handleSpeak = async () => {
        setHearing(true);
        setError("");
        try {
            const said = await listen("hi");
            if (said) setDescription((old) => `${old} ${said}`.trim());
        } catch (err) {
            setError(err.message);
        } finally {
            setHearing(false);
        }
    };

    // 3. The on-device model reads the words; Gemini, when connected, also reads the photo
    const handleRunAI = async () => {
        setAiStatus("analyzing");
        const words = classifyComplaint(description);
        const seen = await readReport(imageFile.image, description);
        const fromWords = isCategory(words.label) ? words.label : "";
        setAiResult({ category: seen?.category ?? fromWords, words, fromWords, seen, severity: seen?.severity ?? "Medium" });
        setAiStatus("complete");
    };

    const duplicate = aiResult?.category && location
        ? findDuplicates(reports, aiResult.category, location).find((d) => !d.report.followers.includes(user.uid))
        : null;

    // 4. Save, or follow the report that is already there
    const save = async (work) => {
        setIsSubmitting(true);
        setError("");
        try {
            await work();
            toast("Done. You will be asked here when the crew says it is fixed.");
            navigate("/TrackReport");
        } catch (err) {
            setError(err.message);
            setIsSubmitting(false);
        }
    };
    const handleSubmit = () => save(() => addReport({ category: aiResult.category, severity: aiResult.severity, text: description, photo: imageFile, location, user }));
    const handleJoin = () => save(() => joinReport(duplicate.report.id, user));

    // 5. UI Render
    return (
        <div className="min-h-screen bg-[#020617] text-white font-inter flex flex-col">
            <main className="flex-1 flex flex-col items-center pt-32 pb-20 px-4 md:px-6">

                <div className="bg-[#0a0f1b] border border-gray-800 rounded-3xl p-6 md:p-10 w-full max-w-2xl shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-32 bg-[#00ff9d] opacity-5 blur-[80px] pointer-events-none"></div>

                    <div className="relative z-10 mb-8">
                        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
                            Report Civic Issue / नागरिक समस्या रिपोर्ट करें
                        </h1>
                        <p className="text-gray-400 text-sm md:text-base">
                            AI reads Hindi, English and Hinglish • You decide
                        </p>
                    </div>

                    <div className="space-y-6 relative z-10">

                        {/* --- Input Section --- */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-300 mb-2">Photo Evidence <span className="text-red-500">*</span></label>
                            {!imagePreview ? (
                                <label className="border-2 border-dashed border-gray-700 hover:border-[#00ff9d] bg-[#0c1320] transition-colors rounded-2xl p-10 flex flex-col items-center justify-center text-center cursor-pointer group">
                                    <div className="w-14 h-14 bg-gray-800 group-hover:bg-[#00ff9d10] text-gray-400 group-hover:text-[#00ff9d] transition-colors rounded-full flex items-center justify-center mb-4"><Camera size={28} /></div>
                                    <p className="text-[#00ff9d] font-semibold mb-1">Click to upload or use camera</p>
                                    <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                                </label>
                            ) : (
                                <div className="relative rounded-2xl overflow-hidden border border-gray-700 h-48 w-full group">
                                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <label className="px-4 py-2 bg-white text-black font-bold rounded-lg cursor-pointer">Change Image<input type="file" accept="image/*" className="hidden" onChange={handleImageChange} /></label>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Auto-Location Status Bar */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-300 mb-2">Issue Location <span className="text-red-500">*</span></label>
                            <div className={`w-full py-3.5 px-4 rounded-xl border flex items-center justify-between transition-all ${
                                location 
                                ? 'bg-[#00ff9d]/10 border-[#00ff9d]/30' 
                                : 'border-gray-800 bg-[#0c1320]'
                            }`}>
                                <div className="flex items-center gap-3">
                                    {isFetchingLocation ? (
                                        <Loader2 size={18} className="animate-spin text-blue-400" />
                                    ) : location ? (
                                        <CheckCircle2 size={18} className="text-[#00ff9d]" />
                                    ) : (
                                        <MapPin size={18} className="text-gray-500" />
                                    )}
                                    <span className={`font-medium text-sm ${location ? 'text-[#00ff9d]' : 'text-gray-400'}`}>
                                        {locationStatus}
                                    </span>
                                </div>
                                {!location && !isFetchingLocation && imageFile && <button type="button" onClick={fetchExactLocation} className="text-sm text-[#00ff9d] underline shrink-0">Try again</button>}
                                {location && !isFetchingLocation && (
                                    <span className="text-xs font-mono text-[#00ff9d] opacity-70">
                                        {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                                    </span>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-300 mb-2">Context / Description <span className="text-red-500">*</span></label>
                            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="E.g., Huge pothole near the crossing..." className="w-full p-4 rounded-xl border border-gray-700 bg-[#0c1320] text-white focus:outline-none focus:border-[#00ff9d] transition-all min-h-[100px] resize-y"></textarea>
                            {speechAvailable() && <button type="button" onClick={handleSpeak} disabled={hearing} className="mt-2 px-4 py-2 rounded-lg border border-gray-700 text-sm text-gray-300 hover:border-[#00ff9d] flex items-center gap-2"><Mic size={16} /> {hearing ? "Listening / सुन रहे हैं" : "Speak / बोलकर बताएं"}</button>}
                        </div>

                        {/* --- AI Action & Results Section --- */}
                        {aiStatus !== "complete" && (
                            <div className="pt-2">
                                <button onClick={handleRunAI} disabled={aiStatus === "analyzing" || !imageFile || !description || !location} className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg active:scale-[0.99] ${!imageFile || !description || !location ? "bg-gray-800 text-gray-500 cursor-not-allowed" : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-[0_0_20px_rgba(59,130,246,0.3)]"}`}>
                                    <Sparkles size={20} className={aiStatus === "analyzing" ? "animate-spin" : ""} />
                                    {aiStatus === "idle" ? "Analyze with AI Inspector" : "Generating Work Order..."}
                                </button>
                            </div>
                        )}

                        {aiStatus === "complete" && aiResult && (
                            <div className="bg-[#eff4ff] rounded-xl p-6 border border-blue-200 mt-4 text-black">
                                <div className="flex items-start gap-2 mb-4 border-b border-blue-200 pb-4">
                                    <Sparkles size={24} className="text-blue-600 mt-0.5 shrink-0" />
                                    <div>
                                        <h3 className="text-xl font-bold text-[#1e3a8a] mb-1">AI Analysis Results</h3>
                                        <p className="text-blue-700 text-sm">
                                            {aiResult.fromWords ? `Your words sound like: ${CATEGORIES[aiResult.fromWords].en}.` : aiResult.words.label === "other" ? "This may not be one of the five problems handled here. Choose the closest one." : "Your words were not clear enough to sort. Choose the problem below."}{" "}
                                            {aiResult.seen ? `Photo: ${aiResult.seen.description}` : "The photo was not read, because the photo AI is not connected."}
                                        </p>
                                    </div>
                                </div>
                                <div className="grid sm:grid-cols-2 gap-4 text-sm mb-4">
                                    <label><span className="text-gray-600 block text-xs mb-1">Problem / समस्या</span>
                                        <select value={aiResult.category} onChange={(e) => setAiResult({ ...aiResult, category: e.target.value })} className="w-full p-2.5 rounded-lg border border-blue-300 bg-white font-bold text-blue-700">
                                            <option value="">Choose</option>
                                            {Object.entries(CATEGORIES).map(([k, c]) => <option key={k} value={k}>{c.en} / {c.hi}</option>)}
                                        </select></label>
                                    <label><span className="text-gray-600 block text-xs mb-1">How serious / गंभीरता</span>
                                        <select value={aiResult.severity} onChange={(e) => setAiResult({ ...aiResult, severity: e.target.value })} className="w-full p-2.5 rounded-lg border border-blue-300 bg-white font-bold text-orange-700">
                                            {["Low", "Medium", "High", "Critical"].map((v) => <option key={v}>{v}</option>)}
                                        </select></label>
                                </div>
                                {aiResult.category && (
                                    <div className="bg-white rounded-lg p-4 border border-blue-100 text-sm text-gray-700">
                                        <span className="font-bold flex items-center gap-1 mb-1"><FileText size={16} className="text-blue-600" /> Routing</span>
                                        {DEPARTMENTS[aiResult.category]}, {placeName(location)}. Target time {CATEGORIES[aiResult.category].targetHours} hours.
                                    </div>
                                )}
                                {duplicate && (
                                    <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-400 text-sm mt-4">
                                        <p className="font-bold mb-2">Someone reported this {duplicate.metres} m away. Is it the same problem?</p>
                                        <button type="button" onClick={handleJoin} disabled={isSubmitting} className="px-4 py-2 rounded-lg bg-[#1e3a8a] text-white font-bold">Yes, follow that report</button>
                                    </div>
                                )}
                            </div>
                        )}

                        {error && <p role="alert" className="text-red-300 border border-red-500/40 bg-red-500/10 rounded-lg px-4 py-3 text-sm">{error}</p>}

                        {/* --- Submit Section --- */}
                        <div className="pt-4 border-t border-gray-800">
                            <button onClick={handleSubmit} disabled={aiStatus !== "complete" || !aiResult?.category || isSubmitting} className={`w-full py-4 rounded-xl font-extrabold flex items-center justify-center gap-2 transition-all active:scale-[0.99] ${aiStatus === "complete" && location ? "bg-[#00ff9d] text-black hover:shadow-[0_0_20px_#00ff9d]" : "bg-gray-800 text-gray-500 cursor-not-allowed"}`}>
                                {isSubmitting ? <Sparkles className="animate-spin" size={20} /> : <UploadCloud size={20} />}
                                {isSubmitting ? "Sending..." : "Submit Report"}
                            </button>
                        </div>

                    </div>
                </div>
            </main>
        </div>
    );
}