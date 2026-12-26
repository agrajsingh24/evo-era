# Evo-Era

**Marked fixed is not the same as fixed.**

Evo-Era is a city operations platform for tier-2 and tier-3 cities, set up here for Kanpur. Prepared for Hack Uttar Pradesh 2026, track *Spatial Web & Smart Civic Infrastructure*, with AI/ML.

## What it covers

| Track area | In the app | Real or sample |
| --- | --- | --- |
| GIS dashboard | Civic map, hotspots, crews, waste stops | Localities are approximate, not official wards |
| Urban waste routing | Truck trips under a load limit (Clarke-Wright, then 2-opt) | Straight-line distance x 1.3; the depot is a sample |
| Drone telemetry | Flight replay, fault alerts, reports filed from the drone's position | Opens a CSV log. The built-in flight is simulated |
| Smart transit | Bunched buses, long gaps, arrivals, road problems on a line | Opens a CSV of positions. The built-in lines are illustrative |
| Citizen grievance telemetry | Claimed fixes against confirmed fixes; late, silent and reopened reports | Calculated from the reports in the app |

## AI and machine learning

| Model | Method | Measured |
| --- | --- | --- |
| Complaint reader (Hindi, English, Hinglish) | Multinomial Naive Bayes on words and character n-grams, in the browser | 42 of 48 held-out sentences; 76% leave-one-out on 232 training sentences |
| Hotspot finder | DBSCAN clustering | Tested on known clusters |
| Telemetry anomalies | Median and MAD outliers, learned per flight | Finds the planted battery drop and climbs |
| Photo opinion (optional) | Gemini, through a server function | Not measured. Shows "Not checked" without a key |

All training and test sentences were written for this project, not collected from citizens. Expect lower accuracy on real complaints. The app shows this on its **Models & Accuracy** page. Routing and photo fingerprints are algorithms, not machine learning.

## How a fix is verified

1. Crews can only send proof from the in-app camera.
2. The app checks place, capture time, image quality, and whether the photo repeats an earlier one.
3. If a check fails, an officer looks. The officer can send it back or ask the resident, but cannot mark it verified.
4. Only a resident who followed the report before the fix was claimed can confirm or reopen it. Any resident can answer for drone reports.

## Run it

Needs Node 20.19 or later.

```
npm install
npm run dev
npm test
```

Demo sign-ins are already filled in on each login page. No camera, or not in Kanpur? The crew screen offers three sample repair claims. Open the citizen, worker and admin pages in three tabs of one browser: they stay in step.

To deploy on Vercel, import the repository. Set `GEMINI_API_KEY` in the project settings to turn on the photo opinion. Never give it a `VITE_` prefix, which would publish it.

`VITE_DATA_MODE=firebase` uses the shared database. **First test `firestore.rules` in the Firebase emulator. It is a draft that has not been run.** Officers need a document in `admins/{uid}`, and an officer has to set `approved: true` on each `workers/{uid}` document. Photos are stored inside reports, which suits a small pilot, not a whole city.

## Known limits

- The checks run in the browser. A modified client or a fake-GPS app could cheat them, which is why the resident decides. A production version should repeat them on the server.
- Demo data stays in one browser, so two devices do not share it.
- Not connected to Jansunwai or any other government system.
- The photo AI endpoint accepts only its own site and 20 calls a minute per visitor. The limit is per server instance.
- Voice input depends on the browser. Chrome sends the audio to Google.

## Earlier work and what is new

This project extends our team's earlier civic-tech prototype, which we have entered in other events.

- **Carried over from the prototype (February to March 2026):** the interface design, page layouts and navigation, sign-in flow, waste pickup booking, live vehicle map, and the Firebase project.
- **Added in December 2026:** fix verification, resident confirmation, grievance telemetry, hotspots, waste routing, drone telemetry, transit, the machine learning models, the demo database and the tests. These are mainly in `src/lib`, `src/services`, `src/demo`, `src/components/evo`, `src/pages/modules`, `api` and `test`.

The December work was written with AI assistance from Claude.

Credits: map data from OpenStreetMap contributors. "Earth" by denis_cliofas (Sketchfab), CC-BY-4.0, compressed. Open-source packages are listed in `package.json`.
