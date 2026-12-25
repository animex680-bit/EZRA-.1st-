# Webber simulator

Grow Webber from a one-person automation agency into a large B2B technology company, one month at a time.

- `npm install`, then `npm run dev` to play locally and `npm run build` for production.
- `npm test` checks the content and plays full games with scripted players. `node test/bots.mjs 60 full` prints survival rates.
- `src/engine/risk.js` holds what happens to you: recessions, rivals, disputes, breaches, fraud, tax, and selling the company.
- `src/engine/ventures.js` holds the ten other businesses (36 months each). `src/content/talks.js` holds lessons from talks and data, `src/content/long.js` those from full transcripts.
- Growth systems, one file each in `src/engine`: `services.js` (26 services), `times.js` (shifts that age them), `infra.js` (servers),
  `people.js` (where and how to hire), `shape.js` (legal form, team structure, countries), `levels.js`, `capital.js` (rounds, listing, valuation).
- `src/engine/free.js` turns a typed decision into a cost, odds and an outcome. `src/engine/brain.js` reads a founder's own notes in the
  browser. Nothing is uploaded, and nobody's real notes belong in this repo.
- Real-life practice: `src/engine/call.js` + `src/content/calls.js` + `src/ui/talk.js` (the call trainer, five invented buyers) and
  `src/engine/week.js` + `src/ui/week.js` (the founder's own weekly count). Both live in the browser only and never change the company.
- Marketing and selling: `src/engine/market.js` (four kinds of content, four kinds of ads, cost per client), `process.js` (seven sales processes),
  `flow.js` (the money picture in the game) and `ledger.js` (the same picture for real money typed in by the player, kept in the browser only).
- `src/engine` is the business model (no browser code). `src/content` holds the lessons and decisions.
  `src/three` holds the 3D scenes (`places.js`: the campus and the server room, `garden.js`: marketing). `src/ui` holds the pages.

Client names are invented. Benchmarks are sourced in `src/content/lessons.js`. Other values are assumptions, listed
in the app under "What is measured and what is assumed".
