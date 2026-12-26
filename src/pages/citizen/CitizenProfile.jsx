import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { ArrowLeft, MapPin, FileText, CheckCircle2, RotateCcw, Truck, Download, Loader2, Camera, Shield, Users, Building2 } from "lucide-react";
import { getUser } from "../../services/session.js";
import { useCity } from "../../services/city.js";
import { CATEGORIES } from "../../lib/categories.js";
import { stateOf, STATE_WORDS } from "../../components/evo/pins.js";

const card = "p-6 bg-[#0a0f1b] border border-gray-800 rounded-3xl shadow-xl";
const layers = [
    { icon: MapPin, title: "Place", text: "Was the crew at the reported spot?" },
    { icon: Camera, title: "Photo", text: "Is it new, clear and not reused?" },
    { icon: Building2, title: "Officer", text: "Looks at any claim that fails a check" },
    { icon: Users, title: "You", text: "Have the final word" },
];

function ScoreRing({ share }) {
    const around = 2 * Math.PI * 45;
    return (
        <div className="relative w-32 h-32 mx-auto">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="6" className="text-gray-800" />
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap={share ? "round" : "butt"} className="text-[#00ff9d]" style={{ strokeDasharray: around, strokeDashoffset: around * (1 - share) }} />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-3xl font-bold text-white">{Math.round(share * 100)}%</div>
        </div>
    );
}

export default function CitizenProfile() {
    const user = getUser();
    const { reports, pickups } = useCity();
    const [isExporting, setIsExporting] = useState(false);
    if (!user) return <Navigate to="/CitizenLogin" replace />;

    const mine = reports.filter((r) => r.followers.includes(user.uid)).sort((a, b) => b.updatedAt - a.updatedAt);
    const verified = mine.filter((r) => r.status === "verified").length;
    const metrics = [
        { icon: FileText, label: "Reports", value: mine.length, note: "sent or followed", tone: "text-sky-500 bg-sky-500/10" },
        { icon: CheckCircle2, label: "Confirmed", value: verified, note: "repairs verified", tone: "text-emerald-500 bg-emerald-500/10" },
        { icon: RotateCcw, label: "Reopened", value: mine.filter((r) => r.reopened > 0).length, note: "repairs sent back", tone: "text-red-400 bg-red-500/10" },
        { icon: Truck, label: "Pickups", value: pickups.filter((p) => p.citizenId === user.uid).length, note: "waste requests", tone: "text-amber-500 bg-amber-500/10" },
    ];
    const counts = Object.entries(CATEGORIES).map(([key, c]) => ({ name: c.en, n: mine.filter((r) => r.category === key).length }));
    const most = Math.max(1, ...counts.map((c) => c.n));

    const exportPdf = async () => {
        setIsExporting(true);
        try {
            const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
            const pdf = new jsPDF("p", "pt", "a4");
            pdf.setFontSize(20);
            pdf.text("Evo-Era: my reports", 40, 50);
            pdf.setFontSize(10);
            pdf.text(`Made on ${new Date().toLocaleDateString("en-GB")}. A personal copy, not an official record.${mine.some((r) => r.sample) ? " Includes sample data." : ""}`, 40, 70);
            autoTable(pdf, { startY: 90, head: [["Report", "Problem", "Place", "Date", "State"]], body: mine.map((r) => [r.id, CATEGORIES[r.category].en, r.place, new Date(r.createdAt).toLocaleDateString("en-GB"), STATE_WORDS[stateOf(r)]]), headStyles: { fillColor: [0, 120, 80] } });
            pdf.save("evo-era-my-reports.pdf");
        } finally { setIsExporting(false); }
    };

    return (
        <div className="min-h-screen bg-[#020617] text-white font-inter pt-28 pb-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <Link to="/CitizenHome" className="flex items-center gap-2 text-gray-400 hover:text-[#00ff9d] font-medium"><ArrowLeft size={20} /> Back to Home</Link>
                    {!import.meta.env.VITE_PREVIEW && <button onClick={exportPdf} disabled={isExporting} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#00ff9d] text-black text-sm font-bold hover:shadow-[0_0_15px_#00ff9d] disabled:opacity-50">
                        {isExporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {isExporting ? "Generating" : "Export PDF"}
                    </button>}
                </div>
                <h1 className="text-3xl font-bold mb-2">Civic Profile</h1>
                <p className="text-gray-400 mb-8">Counted from your own reports and answers.</p>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-4 space-y-6">
                        <div className={card}>
                            <div className="flex items-center gap-4 mb-6">
                                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#00ff9d]/20 to-blue-500/20 flex items-center justify-center text-2xl font-bold text-[#00ff9d] border border-[#00ff9d]/30 uppercase">{user.username.slice(0, 2)}</div>
                                <div><h2 className="text-xl font-bold">{user.username}</h2><p className="text-xs text-gray-400 flex items-center gap-1"><MapPin size={12} /> Kanpur, Uttar Pradesh</p></div>
                            </div>
                            <ScoreRing share={mine.length ? verified / mine.length : 0} />
                            <p className="text-sm font-bold text-center mt-3">of your reports are verified fixed</p>
                        </div>
                        <div className={card}>
                            <h2 className="text-lg font-bold mb-1 flex items-center gap-2"><Shield size={18} className="text-[#00ff9d]" /> Who checks a repair</h2>
                            <ul className="space-y-4 mt-5">{layers.map((l) => (
                                <li key={l.title} className="flex items-start gap-3">
                                    <span className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0 border border-gray-800"><l.icon size={14} className="text-[#00ff9d]" /></span>
                                    <span><b className="text-sm block">{l.title}</b><span className="text-xs text-gray-400">{l.text}</span></span>
                                </li>))}</ul>
                        </div>
                    </div>
                    <div className="lg:col-span-8 space-y-6">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{metrics.map((m) => (
                            <div key={m.label} className="p-5 bg-[#0a0f1b] rounded-3xl border border-gray-800 hover:border-gray-600">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${m.tone}`}><m.icon className="h-5 w-5" /></div>
                                <p className="text-2xl font-black">{m.value}</p><p className="text-sm font-bold text-gray-300">{m.label}</p><p className="text-xs text-gray-500">{m.note}</p>
                            </div>))}</div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className={card}>
                                <h2 className="text-lg font-bold mb-6">Recent Reports</h2>
                                {mine.length ? <ul className="space-y-4">{mine.slice(0, 4).map((r) => (
                                    <li key={r.id} className="p-3 bg-white/5 rounded-xl"><b className="text-sm">{CATEGORIES[r.category].en}</b><p className="text-xs text-gray-400 flex items-center gap-1 mt-1"><MapPin size={10} /> {r.place}</p><p className="text-xs text-[#00ff9d] mt-1">{STATE_WORDS[stateOf(r)]}</p></li>))}</ul>
                                    : <Link to="/Report" className="text-[#00ff9d] underline">Send your first report</Link>}
                            </div>
                            <div className={card}>
                                <h2 className="text-lg font-bold mb-6">What You Report</h2>
                                <ul className="space-y-4">{counts.map((c) => (
                                    <li key={c.name}><div className="flex justify-between text-sm font-bold mb-1"><span>{c.name}</span><span className="text-gray-400">{c.n}</span></div>
                                        <div className="w-full h-1.5 bg-black rounded-full overflow-hidden"><div className="h-full rounded-full bg-[#00ff9d]" style={{ width: `${(c.n / most) * 100}%` }} /></div></li>))}</ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
