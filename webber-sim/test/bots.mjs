// Plays the simulator with different habits to check that outcomes are believable.
import { gigOf, newGame, step, derive, act, canAdvance, clientValue, headcount, loanRoom, raiseTerms, launched, marketCap, vertCost, payroll, usd, ARR, belief, usedBlocks, extraBlocks } from '../src/engine/engine.js';
import { NICHES, PROBLEMS, SYSTEMS, ROLES, SIZES } from '../src/engine/data.js'; import { holds } from '../src/engine/times.js'; import { bestOrg, orgFit, setOrg, FORMS, formCost, regionCost } from '../src/engine/shape.js'; import { canList, EXCH } from '../src/engine/capital.js';
import { CARDS } from '../src/content/cards.js'; import { drawCard } from '../src/content/deck.js';
import { takeOption, rnd } from '../src/engine/engine.js';
const med = a => a.length ? [...a].sort((x, y) => x - y)[a.length >> 1] : null;

function sysNext(S, order) { if (!S.sysQueue) S.sysQueue = order.find(k => !S.systems[k] && S.stage >= SYSTEMS[k].stage) || (S.product.started ? 'product' : null); }
export const bots = {
  // undercharges, sells anything, never builds systems, no research
  naive(S) { S.offer.monthly = 250; S.offer.setup = 500; S.blocks = { sell: 3, research: 0, deliver: S.gig ? 2 : 6, build: S.gig ? 0 : 1, lead: 0 }; if (S.start !== 'side' && !S.gig && S.cash < 8000) act.gig(S); S.sysQueue = null; if (S.month % 5 === 4) { const k = Object.keys(NICHES); S.offer.niche = k[(S.month * 7) % 6]; } if (S.clients.length > 6 && S.team.builder < 1 && S.cash > 8000 && S.stage > 0) act.hire(S, 'builder'); },
  // hires early and spends on ads
  splurge(S) { S.offer.monthly = 900; if (S.month === 2) act.hire(S, 'builder'); if (S.stage >= 2) { if (S.team.seller < 1) act.hire(S, 'seller'); S.ads = 3000; } S.blocks = { sell: 4, research: 0, deliver: 3, build: 3, lead: 0 }; sysNext(S, ['playbook', 'crm', 'billing']); },
  good(S) { smart(S, false); },
  funded(S) { smart(S, true); },
  // the same careful player with four marketing habits, to see what marketing is worth on its own
  quiet(S) { smart(S, false); S.ads = 0; },
  organic(S) { smart(S, false); S.ads = 0; content(S, 2); },
  postsfirst(S) { smart(S, false); S.ads = 0; content(S, 2, true); }, // content even when clients are waiting
  paid(S) { smart(S, false); S.mk.msg = 'offer'; if (S.stage >= 2 && S.cash > payroll(S) * 3) S.ads = Math.max(S.ads, 2500); },
  adsfirst(S) { smart(S, false); if (S.month < 9 && S.cash > 4000) S.ads = 1500; },
  mixed(S) { smart(S, false); content(S, 2); },
  // plays well, then opens abroad and lists on the best exchange it qualifies for
  global(S) { smart(S, true); abroad(S); },
  // an ordinary founder: sensible ideas, uneven execution, thinner safety margin, learns the paperwork late
  average(S) { const z = k => (Math.sin(S.seed * .013 + k * 12.9898) * 43758.5453 % 1 + 1) % 1; smart(S, z(1) > .8 && S.stage > 2, { ratio: .13 + z(2) * .3, buffer: 1.4 + z(3) * 1.5, blind: z(4) > .5, late: true, sell: .75 + z(5) * .3, wait: 1 + z(6) * .8 }); },
};
// infrastructure, structure, hiring method, extra services and modernising
function extras(S, z, d) {
  if (S.month >= 2) S.infra.auto = true;
  for (const r in S.hp) S.hp[r] = z.late ? { w: 'boards', h: S.stage > 2 ? 'score' : 'chat' } : { w: r === 'builder' ? 'referral' : 'boards', h: 'sample' };
  const b = bestOrg(S); if (b !== S.org && orgFit(S, b) > orgFit(S) + (z.late ? .1 : .04)) setOrg(S, b);
  if (S.month > 6 && holds(S, S.offer.problem) < (z.late ? .78 : .86) && S.cash > 12000) act.renew(S, S.offer.problem);
  if (S.stage >= 2 && !S.product.started && Object.keys(S.lines).length < (z.late ? 1 : 2) && S.cash > 30000 && d.util < 1) { const n = S.offer.niche, p = Object.keys(PROBLEMS).filter(p => p !== S.offer.problem && !S.lines[p] && PROBLEMS[p].from <= S.stage).map(p => { const x = belief(S, n, p); return [p, (x.lo + x.hi) * PROBLEMS[p].value]; }).sort((a, b) => b[1] - a[1])[0][0]; act.line(S, p); }
  while (S.points > 0) if (!act.spend(S, ['lead', 'sell', 'build', 'money', 'tech'].sort((a, b) => (S.skill[a] || 0) - (S.skill[b] || 0))[0])) break;
}
function smart(S, fund, z = {}) {
  const d = derive(S), o = S.offer; extras(S, z, d); if (fund && S.stage >= 3 && S.legal !== 'ccorp') act.form(S, 'ccorp');
  for (const [k, ok] of [['entity', S.cash > 3000 && !z.late || S.stage > 1], ['contract', S.cash > (z.late ? 30000 : 9000)], ['books', d.mrr > (z.late ? 9000 : 3000)], ['insurance', d.mrr > (z.late ? 25000 : 6000) || o.size !== 'small'], ['controls', S.stage > (z.late ? 3 : 1)]]) if (ok && !S.cover[k]) act.cover(S, k);
  if (S.month < 3) { S.blocks = S.maxBlocks > 12 ? { sell: 8, research: 4, deliver: 3, build: 2, lead: 0 } : { sell: 4, research: 3, deliver: 1, build: 2, lead: 0 }; if (S.start === 'side') S.blocks = { sell: 3, research: 2, deliver: 0, build: 1, lead: 0 }; }
  if (S.month === 2 && z.blind) { const k = Object.keys(NICHES), q = Object.keys(PROBLEMS); o.niche = k[S.seed % 6]; o.problem = q[(S.seed >> 3) % 6]; }
  else if (S.month === 2) { let b = 0; for (const n of ['distribution', 'logistics']) for (const p in PROBLEMS) { const x = belief(S, n, p), v = (x.lo + x.hi) / 2 * PROBLEMS[p].value; if (v > b) { b = v; o.niche = n; o.problem = p; } } }
  if (S.stage >= 2 && (S.cases[o.niche] || 0) >= 6) o.size = 'mid';
  if (S.month >= 2) { const v = clientValue(S); o.monthly = Math.round(v / 12 * (z.ratio || .24)); o.setup = Math.round(v * .1); o.guarantee = S.stage === 1 ? 'pilot' : 'pilot'; o.terms = S.systems.billing ? 'net30' : 'upfront'; }
  if (S.start === 'side' && S.maxBlocks < 10 && d.mrr > 3500 && S.cash > 9000) act.goFull(S);
  if (S.start !== 'side') { const tight = S.cash < (d.out - d.mrr) * 3.2; if (!S.gig && tight && d.mrr < d.out && S.stage < 3) act.gig(S); else if (S.gig && (d.mrr > d.out * 1.15 || S.cash > d.out * 9)) act.gig(S); }
  const M = S.maxBlocks - (S.gig ? gigOf(S).blocks : 0);
  if (S.month >= 3) {
    const needF = Math.max(0, d.work.need - S.team.builder * S.q.builder * 21) / 2.2, del = Math.min(M - 3, Math.ceil(needF));
    const lead = S.stage >= 3 ? 4 : S.team.builder ? 1 : 0;
    const rest = Math.max(0, M - Math.min(del, S.stage >= 3 ? 0 : del) - lead); S.blocks = { sell: Math.ceil(rest * .65), research: 0, deliver: S.stage >= 3 ? 0 : del, build: 0, lead }; S.blocks.build = Math.max(0, M - S.blocks.sell - S.blocks.deliver - lead);
  }
  sysNext(S, ['playbook', 'crm', 'onboard', 'billing', 'monitor', 'hiring', 'metrics', 'security', 'api', 'partner']);
  // cash is short: an ordinary founder lets people go later than a careful one
  if (d.head > 0 && d.runway < (z.late ? 1.4 : 3) && d.net3 < 0) { const r = ['marketer', 'recruiter', 'sdr', 'ops', 'finance', 'seller', 'csm', 'manager', 'builder', 'engineer'].find(r => S.team[r] > 0 && (r !== 'builder' || d.util < .8)); if (r) act.fire(S, r, Math.max(1, Math.ceil(S.team[r] * .3))); S.ads = 0; }
  const pay = r => ROLES[r].pay * S.costMult;
  const can = r => S.stage >= ROLES[r].from && (r === 'builder' || S.stage > 3 || S.cash / Math.max(1, d.out + pay(r) * 1.1 - d.mrr) > (z.buffer ? z.buffer * 3.5 : 9)) && S.cash > (payroll(S) + pay(r)) * (fund && S.raised > 1e6 ? 6 : z.buffer || 3.2) + 5000;
  const H = (r, n = 1) => { if (can(r)) act.hire(S, r, n); };
  if (d.util > .9 && !(S.stage >= 5) && d.mrr > pay('builder') * .7 * (S.team.builder + 1)) H('builder', Math.ceil(d.util * Math.max(1, S.team.builder) / .75 - S.team.builder) || 1);
  if (S.stage >= 2 && S.stage < 4) { if (S.team.ops < 1) H('ops'); if (S.team.sdr < 1 + (S.stage > 2)) H('sdr'); if (S.team.seller < (S.stage > 2 ? 2 : 1)) H('seller'); S.ads = Math.min(6000, d.mrr * .06); }
  if (S.stage >= 3) { while (d.head > 0 && derive(S).leadF < .97 && can('manager')) { if (typeof act.hire(S, 'manager') !== 'number') break; } if (S.team.csm < Math.ceil(S.clients.length / 20)) H('csm'); if (!S.product.started && (S.cases[o.niche] || 0) >= 8) act.startProduct(S); if (S.product.started && S.team.engineer < 3) H('engineer'); }
  if (S.stage >= 2 && loanRoom(S) > 20000 && S.cash < payroll(S) * 1.5) act.loan(S, loanRoom(S) * .5);
  if (launched(S)) {
    const p = S.product, sa = S.sw.mrr * 12; p.focus = clampF(.4 + S.stage * .1 + (S.stage >= 4 ? .2 : 0)); p.connShare = p.mat > 60 ? .4 : .15; p.pace = p.debt > 40 ? 'solid' : 'balanced'; if (S.systems.security && S.stage >= 5) p.seg = 'mid';
    const b = S.report?.block?.k; const rich = S.cash > payroll(S) * 5;
    if (rich) { const n = Math.max(1, Math.ceil(S.team.seller * .12)); if (b === 'close') H('seller', n); if (b === 'leads') { H('sdr', n); S.ads = Math.min(S.ads * 1.25 + 2000, d.mrr * .35); } if (S.team.engineer < Math.pow(sa / 1e5, .62)) H('engineer', Math.ceil(S.team.engineer * .1)); if (S.team.csm * 2e6 < sa) H('csm', Math.ceil(sa / 2e6 - S.team.csm)); if (S.team.marketer < S.ads / 60000) H('marketer'); if (S.team.ops < S.stage) H('ops'); }
    else if (S.cash < payroll(S) * 1.5) S.ads *= .7;
    if (sa > marketCap(S) * .25 && !S.vProg) { const n = Object.keys(NICHES).find(x => !S.verticals.includes(x)); if (n && S.cash > 4 * vertCost(S)) act.vertical(S, n); }
  }
  if (fund && !S.raise && S.product.started && (d.runway < 14 || S.cash < payroll(S) * 9) && S.month - (S.rounds.at(-1)?.m ?? -99) > 12) { const amt = Math.max(1e6, d.arr * 1.1); act.raise(S, amt); }
}
function content(S, n, greedy) { // an ordinary week has room for one block of content: it comes out of selling first, never out of the last hours for building
  S.mk.msg = Object.values(S.cases).some(Boolean) ? 'proof' : 'teach'; if (S.month < 4) return; const d = derive(S); if (S.stage >= 3 && S.team.marketer < 1 && S.cash > payroll(S) * 6 + 50000 && d.net3 > 9000) act.hire(S, 'marketer'); if (S.team.marketer) { S.mk.team = 'half'; S.mk.org.search = S.mk.org.ask = 0; return; } if (S.stage >= 3) n = 1; S.mk.org.search = S.maxBlocks < 10 ? 1 : n; S.mk.org.ask = S.clients.filter(c => c.live && c.health > 70).length > 3 ? 1 : 0;
  const free = Math.max(0, S.blocks.sell - 2) + Math.max(0, S.blocks.build - 1) + S.blocks.research; if (!greedy) while (S.mk.org.search + S.mk.org.ask > free) S.mk.org[S.mk.org.search ? 'search' : 'ask']--;
  let over = usedBlocks(S) + extraBlocks(S) - S.maxBlocks; for (const [b, min] of [['sell', 4], ['build', 3], ['research', 0], ['sell', 2], ['build', 1], ['deliver', 1]]) while (over > 0 && S.blocks[b] > min) { S.blocks[b]--; over--; }
}
function abroad(S) {
  const d = derive(S); if (S.stage < 4) return;
  for (const k of ['ltd', 'ccorp', 'group']) if (S.stage >= FORMS[k].stage && k !== S.legal && S.cash > formCost(S, k) * 8) act.form(S, k);
  if (S.pub || S.raised > 0 || S.stage >= 5) { while (S.team.finance < 5 && S.cash > payroll(S) * 4) if (typeof act.hire(S, 'finance') !== 'number') break; if (S.board.ind < 3 && S.cash > payroll(S) * 3) act.seat(S, 1); }
  for (const k in S.rOpen) if (S.month - S.rOpen[k] >= 18 && S.rFit[k] < .5) act.unregion(S, k);
  if (!S.rProg && S.stage >= 5) { const k = ['us', 'eu', 'uk', 'gulf', 'anz', 'africa'].find(k => !S.rOpen?.[k] && k !== S.country); if (k && S.cash > 5 * regionCost(S, k)) act.region(S, k); }
  if (!S.pub && !S.ipo) { const k = ['nasdaq', 'lse', 'jse', 'aim'].find(k => canList(S, k)); if (k && S.cash > EXCH[k].cost * 1.5) act.ipo(S, k, 'ipo'); }
}
const clampF = x => Math.max(0, Math.min(1, x));
// cards: null = none, 2 = always the strongest option, 0 = always the weakest
export function decide(S, cards) { const id = drawCard(S); if (!id) return; const c = CARDS.find(c => c.id === id), o = [...c.o].sort((a, b) => cards ? b.g - a.g : a.g - b.g)[0]; S.seen[id] = S.month; takeOption(S, cards === 1 ? c.o[Math.floor(rnd(S) * 3)] : o); }
export function play(bot, cfg, months = 260, cards = null, each) { const S = newGame(cfg); const stages = {}; while (!S.over && S.month < months) { bots[bot](S); step(S); while (S.stage < 6 && canAdvance(S)) { S.stage++; stages[S.stage] = S.month; } if (cards != null && !S.over) decide(S, cards); each?.(S); } S.stages = stages; return S; }
const P0 = x => (x * 100).toFixed(0) + '%', alive = (r, m) => P0(r.filter(s => !(s.over?.type === 'cash' && s.month <= m)).length / r.length), ev = (r, v) => P0(r.filter(s => s.hist.some(h => h.m <= 120 && h.mrr * 12 >= v)).length / r.length);
if (process.argv[1].endsWith('bots.mjs')) {
  const N = +process.argv[2] || 200, only = process.argv[3], OFF = +process.argv[4] || 0, CARD = { naive: 1, splurge: 1, average: 1 }, pick = process.argv[5]?.split(',');
  for (const start of only ? [only] : ['side', 'full', 'duo', 'backed']) for (const bot in bots) { if (pick && !pick.includes(bot)) continue;
    const r = Array.from({ length: N }, (_, i) => play(bot, { seed: 1000 + (i + OFF) * 77, start, cost: 'mid' }, 240, CARD[bot] || 2));
    const g = n => { const a = r.filter(s => s.stages[n]); return `${(a.length / N * 100).toFixed(0)}%@${a.length ? (med(a.map(s => s.stages[n])) / 12).toFixed(1) : '-'}y`; };
    const win = r.filter(s => s.over?.type === 'win');
    console.log(start.padEnd(7), bot.padEnd(8), 'bankrupt', (r.filter(s => s.over?.type === 'cash').length / N * 100).toFixed(0) + '%@' + med(r.filter(s => s.over?.type === 'cash').map(s => s.month)) + 'm', '| S2', g(2), 'S3', g(3), 'S4', g(4), 'S5', g(5), 'S6', g(6), '| win', (win.length / N * 100).toFixed(0) + '%@' + (win.length ? (med(win.map(s => s.month)) / 12).toFixed(1) : '-') + 'y own', win.length ? med(win.map(s => s.equity)).toFixed(0) + '%' : '-', '| alive 1y', alive(r, 12), '5y', alive(r, 60), '10y', alive(r, 120), '| ever $1M', ev(r, 1e6), '$10M', ev(r, 1e7), '$25M', ev(r, 2.5e7), 'in 10y', '| listed', P0(r.filter(s => s.pub).length / N), 'abroad', P0(r.filter(s => Object.keys(s.rOpen || {}).length).length / N), 'fired', P0(r.filter(s => s.over?.type === 'fired').length / N));
  }
}
