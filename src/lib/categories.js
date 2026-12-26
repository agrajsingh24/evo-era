// targetHours are working assumptions for the demo, not official service deadlines.
// joinRadius: metres within which two reports of a category may be the same problem.
export const CATEGORIES = {
  garbage: { en: "Garbage", hi: "कूड़ा", targetHours: 24, joinRadius: 40 },
  pothole: { en: "Pothole", hi: "गड्ढा", targetHours: 72, joinRadius: 25 },
  drain: { en: "Drain or sewer", hi: "नाली / सीवर", targetHours: 48, joinRadius: 40 },
  streetlight: { en: "Streetlight", hi: "स्ट्रीट लाइट", targetHours: 48, joinRadius: 25 },
  water: { en: "Water leak", hi: "पानी का रिसाव", targetHours: 24, joinRadius: 40 },
};
export const isCategory = (key) => Object.hasOwn(CATEGORIES, key);
