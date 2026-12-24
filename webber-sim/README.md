# Webber simulator

Grow Webber from a one-person automation agency into a large B2B technology company, one month at a time.

- `npm install`, then `npm run dev` to play locally and `npm run build` for production.
- `npm test` checks the content and plays full games with scripted players. `node test/bots.mjs 60 full` prints survival rates.
- `src/engine/risk.js` holds what happens to you: recessions, rivals, disputes, breaches, fraud, tax, and selling the company.
- `src/engine/ventures.js` holds the ten other businesses (36 months each). `src/content/talks.js` holds lessons from talks and data, `src/content/long.js` those from full transcripts.
- `src/engine` is the business model (no browser code). `src/content` holds the lessons and decisions.
  `src/three` holds the 3D scenes. `src/ui` holds the pages.

Client names are invented. Benchmarks are sourced in `src/content/lessons.js`. Other values are assumptions, listed
in the app under "What is measured and what is assumed".
