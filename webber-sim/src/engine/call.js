// One practice call: a first call, the days before the meeting, and the meeting. Pure and seeded, so a call can be tested and saved.
import { BUYERS, OPEN, PUSH, ASK, HOLD, MISSED, FRAME, QS, TOLD, SUM, PRICE, OBJ, CLOSE, REPLY } from '../content/calls.js';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), cap = t => t.charAt(0).toUpperCase() + t.slice(1);
function rnd(C) { C.r = (C.r + 0x6d2b79f5) | 0; let t = Math.imul(C.r ^ C.r >>> 15, 1 | C.r); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const any = (C, a) => a[Math.floor(rnd(C) * a.length)];
export const TURNS = 6;
export const PHASE = { open: 'The first ten seconds', push: 'When they push back', ask: 'Asking for the meeting', hold: 'Before the meeting', missed: 'They did not come', frame: 'Starting the meeting', q: 'Asking questions', sum: 'Checking you understood', price: 'Naming the price', obj: 'The objection', close: 'Asking for the decision' };
export const LINE = Object.fromEntries(Object.keys(PHASE).map((k, i) => [k, i]));
const money = n => '$' + Math.round(n).toLocaleString('en-US');
export const priceText = p => [p.setup ? money(p.setup) : '', p.monthly ? `${money(p.monthly)} a month` : ''].filter(Boolean).join(' and then ') || '$1,500';
export function fill(C, t) { const b = BUYERS[C.b], v = { ...b, Saw: cap(b.saw), me: C.me || 'Sam', co: C.co || 'Webber', price: priceText(C.price) }; for (let i = 0; i < 2; i++) t = t.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m); return t; }
export function newCall({ buyer = 'dana', seed = (Math.random() * 2 ** 31) | 0, price = { setup: 1500, monthly: 300 }, me = '', co = '', from = 'open' } = {}) {
  const b = BUYERS[buyer], C = { b: buyer, r: seed, seed, price, me, co, phase: from, trust: b.trust, need: 8, known: {}, asked: [], log: [], picks: [], opts: [], end: null, from, met: from !== 'open' };
  if (from === 'open') C.log.push({ w: 'note', t: 'The phone rings four times. Somebody picks up.' }, { w: 'them', t: '"Hello?"' }); else { C.trust += 22; C.need += 14; C.log.push({ w: 'note', t: `The meeting starts on time. ${b.name} is there.` }); }
  deal(C); return C;
}
const POOL = { open: OPEN, ask: ASK, hold: HOLD, missed: MISSED, frame: FRAME, sum: SUM, price: PRICE, close: CLOSE };
export const listOf = C => C.phase === 'push' ? PUSH[C.push].o : C.phase === 'obj' ? OBJ[C.obj].o : POOL[C.phase];
// three options, one of each quality, in a random order. In the questions part: up to three useful ones and one poor one.
function deal(C) {
  const mix = a => a.map(x => [rnd(C), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  if (C.phase === 'q') { const left = Object.keys(QS).filter(k => !C.asked.includes(k)), g = mix(left.filter(k => QS[k].g === 2)), w = mix(left.filter(k => QS[k].g < 2)); C.opts = mix([...g.slice(0, 3), ...w.slice(0, 1)]); return; }
  const L = listOf(C).map((o, i) => [o, i]).filter(([o]) => !o[5] || C.known[o[5]]); C.opts = mix([0, 1, 2].map(g => { const a = L.filter(([o]) => o[0] === g); return a.length ? any(C, a)[1] : null; }).filter(x => x != null));
}
export const textOf = (C, x) => fill(C, C.phase === 'q' ? QS[x].q : listOf(C)[x][1]);
export const oddsBook = C => clamp((C.trust - 32) / 72 + C.need / 220, .03, .62);
export function oddsSign(C) { const b = BUYERS[C.b], year = Math.max(300, C.price.setup + C.price.monthly * 12), r = clamp(Math.log2(b.worth * .22 / year) * .11, -.38, .12); return clamp((C.trust - 46) / 95 + (C.need - 34) / 105 + r - .1 - (C.known.who ? 0 : .13), .01, .52); }
const them = (C, t) => C.log.push({ w: 'them', t: fill(C, t) }), note = (C, t) => C.log.push({ w: 'note', t: fill(C, t) });
export function answer(C, x) {
  if (C.end || !C.opts.includes(x)) return C; const ph = C.phase, b = BUYERS[C.b]; let g, say, dt, dn, why, k5;
  if (ph === 'q') { const q = QS[x]; [g, say, dt, dn, why] = [q.g, q.q, q.t, q.n, q.why]; } else [g, say, dt, dn, why, k5] = listOf(C)[x];
  if (ph === 'hold' || ph === 'missed') dn = 0;
  C.log.push({ w: ph === 'hold' || ph === 'missed' ? 'do' : 'you', t: fill(C, say) });
  if (ph === 'q') {
    C.asked.push(x); const q = QS[x];
    if (TOLD[x]) them(C, TOLD[x] && `"${TOLD[x]}"`);
    else if (q.need && !C.known[q.need]) { g = 1; dn = Math.round(dn * .3); dt = Math.round(dt * .5); why = q.need === 'often' ? 'A good question at the wrong moment. First ask how often it happens, or they cannot do the sum.' : 'A good question at the wrong moment. First ask what actually happens.'; them(C, x === 'cost' ? '"Hard to say. It depends how often it happens, I suppose."' : '"I have not thought about it like that."'); C.asked.pop(); }
    else if (C.trust < 30) { dn = Math.round(dn * .3); why += ' They answered carefully, because they do not trust you yet.'; them(C, '"I would have to look that up."'); }
    else { C.known[x] = 1; them(C, `"${b[x]}"`); }
  }
  C.trust = clamp(C.trust + dt, 0, 100); C.need = clamp(C.need + dn, 0, 100); C.picks.push({ ph, x, g, say: fill(C, say), why, dt, dn });
  const go = p => { C.phase = p; deal(C); }, hang = () => { them(C, '"I am going to stop you there. Goodbye."'); finish(C, 'hungup'); };
  if (C.trust < 14 && !['hold', 'missed'].includes(ph)) { hang(); return C; }
  if (ph === 'open') { them(C, any(C, REPLY.open[g])); C.push = Math.floor(rnd(C) * PUSH.length); them(C, PUSH[C.push].say); go('push'); }
  else if (ph === 'push') { them(C, any(C, REPLY.push[g])); go('ask'); }
  else if (ph === 'ask') { C.pBook = oddsBook(C) * [.25, .7, 1][g]; if (rnd(C) < C.pBook) { C.booked = 1; them(C, '"Okay. Twenty minutes. Thursday at 8, before we open."'); note(C, 'You have a meeting. Now make sure it happens.'); go('hold'); } else { them(C, C.trust > 45 ? '"Not now. Try me again after the summer."' : '"No, thank you."'); finish(C, 'nomeet'); } }
  else if (ph === 'hold') { C.show = dn0(listOf(C)[x]); if (rnd(C) < C.show) meet(C); else { note(C, 'Thursday, 8 o\'clock. You are there. They are not.'); go('missed'); } }
  else if (ph === 'missed') { C.back = dn0(listOf(C)[x]); if (rnd(C) < C.back) { note(C, 'They answer the same day: "Sorry! A crazy morning. Let us do the second one."'); C.need = Math.max(8, C.need - 3); meet(C); } else { note(C, 'No answer. A week later, still no answer.'); finish(C, 'noshow'); } }
  else if (ph === 'frame') { them(C, x === 1 ? `"${b.why}"` : any(C, REPLY.frame[g].filter(t => t !== '"{why}"'))); go('q'); }
  else if (ph === 'q') { C.turn = (C.turn || 0) + 1; if (C.turn >= TURNS) go('sum'); else deal(C); }
  else if (ph === 'sum') { them(C, x === 1 ? `"${C.known.when ? 'The timing. ' + b.when : 'That it never stops.'}"` : any(C, REPLY.sum[g])); go('price'); }
  else if (ph === 'price') { them(C, any(C, REPLY.price[g])); C.obj = !C.known.cost ? 'cost' : !C.known.who ? 'who' : !C.known.tried ? 'tried' : 'real'; them(C, OBJ[C.obj].say); go('obj'); }
  else if (ph === 'obj') { them(C, any(C, REPLY.obj[g])); go('close'); }
  else if (ph === 'close') { C.pSign = oddsSign(C) * [.35, .75, 1][g]; const w = rnd(C); if (w < C.pSign) { them(C, '"All right. Let us do it. Send me the invoice."'); finish(C, 'signed'); } else if (C.trust > 48) { them(C, '"I need to think about it. Call me next week."'); finish(C, 'later'); } else { them(C, '"It is not for us. Thanks for your time."'); finish(C, 'no'); } }
  return C;
}
const dn0 = o => o[3];
function meet(C) { C.met = 1; note(C, 'Thursday, 8 o\'clock. They pick up on the second ring.'); C.trust = clamp(C.trust, 26, 100); C.phase = 'frame'; deal(C); }
function finish(C, k) { C.end = k; C.opts = []; }
// What the review should talk about: the weakest moment that mattered, then what was never learned.
export function review(C) {
  const weak = [...C.picks].filter(p => p.g < 2).sort((a, b) => a.g - b.g || (a.dt + a.dn) - (b.dt + b.dn)), miss = C.met && C.picks.some(p => p.ph === 'q') ? ['cost', 'who', 'tried', 'when'].filter(k => !C.known[k]) : [];
  return { strong: C.picks.filter(p => p.g === 2).length, n: C.picks.length, weak, miss, p: C.end === 'nomeet' ? C.pBook : C.pSign };
}
