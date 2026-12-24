import { CARDS } from './cards.js';
import { derive, rnd } from '../engine/engine.js';
const EASY = ['cousin', 'demo', 'aihype', 'niche', 'manualfirst', 'vesting', 'firstcall'];
// Picks this month's decision, or none. Lessons the player is weak on come up more often.
export function drawCard(S, known = {}) {
  const d = derive(S);
  let ok = CARDS.filter(c => S.stage >= c.s[0] && S.stage <= c.s[1] && (!S.seen[c.id] || S.month - S.seen[c.id] > (c.id === 'crunch' ? 5 : 30)) && (!c.c || c.c(S, d)));
  if (ok.some(c => c.id === 'crunch')) return 'crunch';
  if (S.month <= 2) { const e = ok.filter(c => EASY.includes(c.id)); if (e.length) ok = e; }
  if (!ok.length || rnd(S) >= (S.month <= 1 ? 1 : .55)) return null;
  const w = ok.map(c => (c.w || 1) * (1.7 - (known[c.lesson]?.box || 0) / 5) * (known[c.lesson]?.weak ? 1.35 : 1)); let r = rnd(S) * w.reduce((a, b) => a + b);
  for (let i = 0; i < ok.length; i++) if ((r -= w[i]) <= 0) return ok[i].id; return ok[0].id;
}
