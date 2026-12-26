import { useToasts, dismiss } from "../../services/toast.js";
const TONE = { good: "border-[#00ff9d]/60", bad: "border-red-500/70", info: "border-blue-400/60" };
export default function Toaster() {
  const list = useToasts();
  return (
    <div className="fixed top-20 right-3 left-3 sm:left-auto z-[950] flex flex-col gap-2 sm:w-96 pointer-events-none" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} role={t.tone === "bad" ? "alert" : "status"} className={`toast pointer-events-auto flex justify-between gap-3 bg-[#0a0f1b] text-white text-sm border ${TONE[t.tone]} rounded-xl px-4 py-3 shadow-2xl`}>
          <span>{t.text}</span><button onClick={() => dismiss(t.id)} className="text-gray-400 hover:text-white underline cursor-pointer">Close</button>
        </div>
      ))}
    </div>
  );
}
