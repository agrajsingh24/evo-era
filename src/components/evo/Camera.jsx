import { useEffect, useRef, useState } from "react";
import { Camera as CameraIcon } from "lucide-react";
import { processPhoto, photoFromFile } from "../../lib/photo.js";
import { useText } from "../../services/language.js";
import { Notice } from "./ui.jsx";

// allowFile is on for residents and off for crews: proof has to come from the live camera.
export default function Camera({ photo, onPhoto, allowFile = false }) {
  const { t } = useText();
  const video = useRef(null);
  const stream = useRef(null);
  const [live, setLive] = useState(false);
  const [error, setError] = useState("");

  const stop = () => { stream.current?.getTracks().forEach((k) => k.stop()); stream.current = null; };
  useEffect(() => stop, []);

  const open = async () => {
    setError("");
    onPhoto(null);
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } }, audio: false });
      setLive(true);
      video.current.srcObject = stream.current;
      await video.current.play();
    } catch (e) {
      stop(); setLive(false);
      setError(e.name === "NotAllowedError" ? "The camera is blocked. Allow it for this site in the browser settings." : "No camera could be opened on this device.");
    }
  };
  const take = () => {
    const v = video.current;
    if (!v.videoWidth) return setError("The camera is still starting. Try again in a moment.");
    onPhoto(processPhoto(v, v.videoWidth, v.videoHeight), Date.now());
    stop(); setLive(false);
  };
  const choose = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try { setError(""); onPhoto(await photoFromFile(file), Date.now()); } catch (err) { setError(err.message); }
  };

  return (
    <div className="camera">
      <video ref={video} playsInline muted hidden={!live} />
      {photo && !live && <img src={photo.image} alt="Your photo" />}
      <div className="row">
        {live ? <button type="button" className="btn primary" onClick={take}>{t("take")}</button>
          : <button type="button" className="btn" onClick={open}><CameraIcon size={18} aria-hidden /> {photo ? t("retake") : t("openCamera")}</button>}
        {allowFile && !live && <label className="btn quiet">{t("choosePhoto")}<input type="file" accept="image/*" onChange={choose} /></label>}
      </div>
      <Notice tone="bad">{error}</Notice>
    </div>
  );
}
