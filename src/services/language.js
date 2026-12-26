import { useSyncExternalStore } from "react";
import { CATEGORIES } from "../lib/categories.js";

const TEXT = {
  report: ["Report a problem", "समस्या बताएं"],
  myReports: ["My reports", "मेरी शिकायतें"],
  pickup: ["Waste pickup", "कूड़ा उठवाएं"],
  jobs: ["Jobs", "काम"],
  what: ["What is the problem?", "समस्या क्या है?"],
  describe: ["Describe it (optional)", "थोड़ा बताएं (ज़रूरी नहीं)"],
  speak: ["Speak instead", "बोलकर बताएं"],
  listening: ["Listening", "सुन रहे हैं"],
  photo: ["Photo of the problem", "समस्या की फोटो"],
  openCamera: ["Open camera", "कैमरा खोलें"],
  choosePhoto: ["Choose a photo", "फोटो चुनें"],
  take: ["Take photo", "फोटो लें"],
  retake: ["Take again", "फिर से लें"],
  where: ["Where is it?", "यह कहां है?"],
  useLocation: ["Use my location", "मेरी लोकेशन लें"],
  tapMap: ["or tap the map", "या नक्शे पर दबाएं"],
  send: ["Send report", "शिकायत भेजें"],
  sameHere: ["Someone may have reported this already", "शायद यह पहले से दर्ज है"],
  joinIt: ["This is the same problem", "यह वही समस्या है"],
  notSame: ["Different problem, send mine", "अलग समस्या है, मेरी भेजें"],
  fixedQ: ["The crew says this is fixed. Is it?", "टीम कहती है यह ठीक हो गया। क्या सच में?"],
  yesFixed: ["Yes, it is fixed", "हां, ठीक हो गया"],
  noFixed: ["No, still a problem", "नहीं, समस्या बाकी है"],
  whatWrong: ["What is still wrong? (optional)", "अभी क्या बाकी है? (ज़रूरी नहीं)"],
  before: ["Before", "पहले"],
  after: ["After", "बाद में"],
  none: ["You have no reports yet.", "आपकी अभी कोई शिकायत नहीं है।"],
  toAnswer: ["Waiting for your answer", "आपके जवाब का इंतज़ार"],
  others: ["Your other reports", "आपकी बाकी शिकायतें"],
  repairs: ["Repairs", "मरम्मत"],
  pickups: ["Waste pickups", "कूड़ा उठान"],
  proveFix: ["Show the fix", "काम का सबूत दें"],
  proofHelp: ["Stand where the problem was. The camera photo and your location are sent together.", "जहां समस्या थी वहीं खड़े हों। फोटो और लोकेशन साथ भेजी जाएगी।"],
  sendProof: ["Send proof", "सबूत भेजें"],
  collected: ["Mark collected", "उठा लिया"],
  shareLoc: ["Share my location with the control room", "कंट्रोल रूम को मेरी लोकेशन भेजें"],
  noJobs: ["No repairs are waiting.", "कोई मरम्मत बाकी नहीं है।"],
  directions: ["Directions", "रास्ता"],
  signOut: ["Sign out", "साइन आउट"],
  sentReview: ["Sent. A check did not pass, so an officer will look at it first.", "भेज दिया। एक जांच पास नहीं हुई, इसलिए पहले अधिकारी देखेंगे।"],
  sentConfirm: ["Sent. The resident will now confirm the fix.", "भेज दिया। अब शिकायत करने वाले पुष्टि करेंगे।"],
  s_open: ["Waiting for a crew", "टीम का इंतज़ार"],
  s_review: ["Officer is checking", "अधिकारी जांच रहे हैं"],
  s_confirm: ["Fix claimed", "ठीक होने का दावा"],
  s_verified: ["Verified fixed", "पुष्टि: ठीक हुआ"],
  s_reopened: ["Reopened", "फिर से खुली"],
};
const KEY = "evoera_language";
const listeners = new Set();
let lang = localStorage.getItem(KEY) === "hi" ? "hi" : "en";
export function setLanguage(next) {
  lang = next;
  localStorage.setItem(KEY, next);
  document.documentElement.lang = next;
  listeners.forEach((l) => l());
}
document.documentElement.lang = lang;
export function useText() {
  const now = useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => lang);
  return { lang: now, t: (key) => TEXT[key][now === "hi" ? 1 : 0], cat: (key) => CATEGORIES[key][now] };
}
