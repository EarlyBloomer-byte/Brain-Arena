# 🧠 Brain Arena — Challenge Your Mind. Compete With the World.

A mobile-first knowledge battle game for Android: solo, daily, survival, vs-AI and live online 1v1 — across 8 categories and 3 difficulty levels, with African history and culture as a first-class category.

## Features
| Mode | What it does |
|---|---|
| 📅 Daily Challenge | 10 questions, identical for every player each day (date-seeded). Streak + bonus XP. |
| 🎯 Solo Classic | 10 questions, any category, any difficulty (or an easy→hard ladder). |
| ❤️ Survival | 3 lives, endless questions that ramp Easy → Medium → Hard. Optional rewarded-ad revive. |
| 🤖 vs Computer | Head-to-head vs an AI rival (Easy/Medium/Hard strength). Always available offline. |
| ⚔️ Online 1v1 | Real-time matchmaking over WebSocket. If nobody is online within 10 s you get an AI rival, so nobody waits. |
| 🏆 Progression | Speed + difficulty scoring, XP, 7 ranks (Rookie → Legend), per-category accuracy, global leaderboard. |

**Categories (8):** Science · Mathematics · Technology · History · Sports · General Knowledge · African History & Culture · Entertainment.
**Difficulty:** points scale ×1 / ×1.5 / ×2 and each tier has its own questions. Maths also generates unlimited procedural questions.

## Run it locally (browser)
```bash
npm install
npm start            # http://localhost:3000  — open in two browser tabs to test 1v1
npm test             # validates all questions + engine
node scripts/test-server.js   # full online match between two bots
npm i --no-save jsdom && node scripts/test-ui.js   # plays every mode headlessly
```

## Build locally instead
`npm install && npx cap add android && npx cap sync android && cd android && ./gradlew assembleDebug`
(needs JDK 17 + Android SDK). APK: `android/app/build/outputs/apk/debug/app-debug.apk` (~4–6 MB — far below the 300 MB limit).

## Known limitations (v1)
- Question bank is 120 handwritten questions (5 per category/difficulty) + generated maths. Replays repeat quickly — expanding it is the top priority.
- Accounts are device-local profiles; the leaderboard trusts client-reported XP (no anti-cheat yet).
- "Rewarded ads" are a demo placeholder (`rewarded()` in `app.js`) — swap in AdMob for production.
- Debug-signed APK (fine for sideloading/judging; Play Store needs a release keystore).

## Roadmap
Real accounts (Firebase/Supabase auth) · server-side score validation · 1,000+ questions with an admin panel · weekly seasons & tournaments · friend rooms/invite codes · AdMob + cosmetic store · sound & music · iOS via the same Capacitor code.
