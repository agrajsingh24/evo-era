import { useState } from "react";
import { isDemo } from "../../services/session.js";
import { toast } from "../../services/toast.js";
import { resetDatabase } from "../../demo/firestore.js";
const KEY = "evoera_demo_note_hidden";
export default function DemoBar() {
  const [hidden, setHidden] = useState(() => sessionStorage.getItem(KEY) === "1");
  const [asking, setAsking] = useState(false);
  if (!isDemo) return null;
  const toggle = () => { sessionStorage.setItem(KEY, hidden ? "0" : "1"); setHidden(!hidden); };
  return (
    <div className="fixed bottom-2 right-2 z-[900] max-w-[calc(100vw-1rem)] bg-[#0a0f1b] border border-yellow-500/50 text-yellow-200 text-xs rounded-lg px-3 py-2 shadow-lg flex gap-3">
      {!hidden && <span>Invented sample data for Kanpur.</span>}
      {!hidden && (asking
        ? <span>Remove everything you added? <button className="underline cursor-pointer" onClick={() => { resetDatabase(); setAsking(false); toast("Demo reset."); }}>Yes, reset</button> <button className="underline cursor-pointer ml-2" onClick={() => setAsking(false)}>No</button></span>
        : <button className="underline cursor-pointer" onClick={() => setAsking(true)}>Reset</button>)}
      <button className="underline cursor-pointer" onClick={toggle}>{hidden ? "Demo data" : "Hide"}</button>
    </div>
  );
}
