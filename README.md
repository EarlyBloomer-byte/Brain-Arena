# Brain Arena — Challenge Your Mind. Compete With the World.

A mobile-app knowledge battle game for Android (Mavuly Hackathon 2026, Game track): 8 categories, 3 difficulty levels, solo and live multiplayer, with African history and culture as a first-class category.

## Modes
| Mode | What it does |
|---|---|
| Daily Challenge | 10 date-seeded questions, identical for every player each day. Streak, weekly tracker, bonus XP and coins. |
| Quick Match (online 1v1) | Real-time WebSocket duel. If nobody is online within ~9 s an AI rival steps in, so nobody waits. |
| Solo Classic | 10 questions, any category and difficulty (or an easy→hard ladder). |
| Survival | 3 lives, endless questions that ramp Easy → Medium → Hard. Revive via rewarded ad or coins. |
| Blitz | 60 seconds on the clock; wrong answers cost 3 s. |
| vs Computer | Head-to-head against an AI rival (Easy/Medium/Hard), with a live tug-of-war score bar. |

**Game feel:** answer-speed and difficulty scoring, combo multiplier (up to +50%), lifelines (50/50, Skip, +8 s), synthesized sound effects, haptics, confetti, animated results, Android back-button support.
**Retention:** XP and 7 ranks, daily streak, 12 achievements, per-category accuracy, coins, avatar themes, global leaderboard.
**Monetisation (designed in, payments are demo placeholders):** coins economy (earn by playing or rewarded video, spend on lifelines/revives/themes), coin packs in ₦, Brain Arena Plus subscription, rewarded-ad slots. See `watchAd()` in `www/js/app.js` to plug in AdMob, and the Shop tab for the store.

## Run locally
Requires Node.js 22 or newer (Capacitor tooling and its patched archive dependency).

```bash
npm install
npm start                      # http://localhost:3000 (open two tabs to test 1v1)
npm test                       # validates the question bank and engine
node scripts/test-server.js    # full online match between two bots
npm i --no-save jsdom && node scripts/test-ui.js   # plays every mode headlessly
```

## Roadmap
Auth + server-side score validation · Many more questions · weekly seasons and tournaments · friend rooms · AdMob + Paystack · push reminders for the daily challenge · iOS from the same code.
