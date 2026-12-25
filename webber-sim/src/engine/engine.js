import { NICHES, PROBLEMS, FIT, SIZES, MODELS, GUARANTEES, TERMS, ROLES, COST_LEVELS, STARTS, SYSTEMS, STAGES, makeName } from './data.js';
import { initRisk, econ, rivalF, coverF, tide, overrun, shocks, taxes, worth, saleStep, coverCost, COVER, RIVALS } from './risk.js';
import { hot } from './services.js';
import { initTimes, holds, renew, timesStep, renewCost } from './times.js';
import { initInfra, infraCost, infraStep, strain, setPart } from './infra.js';
import { initPeople, peopleStep, brings, hireCost, hireRoom } from './people.js';
import { orgFit, bestOrg, setOrg, setForm, shapeStep, regionF, openRegion, closeRegion, abroadCost, FORMS } from './shape.js';
import { capitalStep, terms, startIPO, seat, boardCost, pubCost, sellShares, toStaff } from './capital.js';
import { levelStep, spend } from './levels.js';
import { initMarket, syncAds, setPaid, orgBlocks, hours, grown, orgTalks, paidTalks, fame, happyN, ORG as ORGANIC, PAID } from './market.js';
import { procF, adopt } from './process.js';

export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * clamp(t, 0, 1);
const sum = (a, f = x => x) => a.reduce((n, x) => n + f(x), 0);

// ---- seeded randomness, stored in the save so a rewind replays honestly
export function rnd(S) {
  S.rs = (S.rs + 0x6D2B79F5) | 0;
  let t = Math.imul(S.rs ^ (S.rs >>> 15), 1 | S.rs);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const norm = S => (rnd(S) + rnd(S) + rnd(S) + rnd(S) - 2) * 1.7;
function poisson(S, l) {
  if (l <= 0) return 0;
  if (l > 40) return Math.max(0, Math.round(l + Math.sqrt(l) * norm(S)));
  const L = Math.exp(-l); let k = 0, p = 1;
  do { k++; p *= rnd(S); } while (p > L);
  return k - 1;
}

export function newGame({ seed = (Math.random() * 2 ** 31) | 0, start = 'full', cost = 'mid' } = {}) {
  const st = STARTS[start];
  const S = {
    v: 3, seed, rs: seed, month: 0, stage: 1, start, cost, costMult: COST_LEVELS[cost].mult,
    cash: st.cash, draw: st.draw, duo: st.duo || null, maxBlocks: st.blocks, equity: st.equity, raised: start === 'backed' ? 60000 : 0,
    energy: 90, morale: 72, rep: 10, warm: 14,
    blocks: { sell: start === 'side' ? 3 : start === 'duo' ? 7 : 4, research: start === 'duo' ? 2 : 1, deliver: start === 'side' ? 1 : start === 'duo' ? 5 : 3, build: start === 'side' ? 1 : start === 'duo' ? 3 : 2, lead: 0 },
    offer: { niche: 'distribution', problem: 'invoices', size: 'small', model: 'retainer', setup: 1500, monthly: 600, guarantee: 'none', terms: 'net30' },
    truth: {}, known: {}, team: {}, ramp: {}, systems: {}, sysQueue: 'playbook', sysProg: 0,
    clients: [], opps: [], ar: 0, cases: {}, nextId: 1, links: [],
    product: { started: false, mat: 0, debt: 10, pace: 'balanced', connShare: 0, connectors: 0, seg: 'mid', focus: 0 },
    sw: { count: 0, mrr: 0, links: 0, price: 1 }, verticals: [], vProg: null,
    ads: 0, debt: 0, raise: null, rounds: [], taxPool: 0, hist: [], mods: [], flags: {}, seen: {}, negMonths: 0, over: null,
    peak: 0, choices: [], report: null, stageMonth: { 1: 0 },
  };
  for (const r in ROLES) { S.team[r] = 0; S.ramp[r] = 0; }
  // Every run hides a different truth about how much each problem really hurts. Research reveals it.
  for (const n in NICHES) { S.truth[n] = {}; S.known[n] = 0; for (const p in PROBLEMS) S.truth[n][p] = +(FIT[n][p] * (0.65 + rnd(S) * 0.7)).toFixed(3); }
  S.bias = {}; for (const n in NICHES) { S.bias[n] = {}; for (const p in PROBLEMS) S.bias[n][p] = rnd(S) * 2 - 1; }
  initRisk(S); grow3(S); if (start === 'duo' || start === 'backed') S.legal = 'ltd', S.cover.entity = 1; return S;
}
// everything added in version 3. Safe to run on an older save.
// older saves do not know the newer industries and services
const markets = S => { for (const n in NICHES) { S.truth[n] ||= {}; S.bias[n] ||= {}; S.known[n] ??= 0; for (const p in PROBLEMS) { S.truth[n][p] ??= +(FIT[n][p] * (.65 + rnd(S) * .7)).toFixed(3); S.bias[n][p] ??= rnd(S) * 2 - 1; } } };
function grow3(S, old) {
  markets(S); Object.keys(NICHES).forEach((n, i) => { S.rivals[n] ||= { name: RIVALS[i], heat: clamp(.12 + rnd(S) * .4 + (hot(S.truth[n]) - 1) * .22, .08, .8) }; S.tides[n] ??= +clamp(Math.exp(norm(S) * .55 - .2), .22, 2.2).toFixed(3); });
  S.lines ||= {}; S.legal ||= S.cover.entity ? S.raised > 1e6 ? 'ccorp' : 'ltd' : 'none'; S.country ||= 'us'; S.org ||= 'flat'; S.rOpen ||= {}; S.rFit ||= {}; S.rProg ||= null; S.skill ||= {}; S.points ||= 0; S.miles ||= {}; S.caps ||= []; S.board ||= { you: 2, inv: 0, ind: 0 }; S.ipo ||= null; S.pub ||= null; S.asks ||= []; S.did ||= [];
  initMarket(S); syncAds(S); S.proc ||= 'founder'; if (!S.infra) initInfra(S); initPeople(S); if (!S.times) initTimes(S); if (old) { S.infra.auto = true; if (headcount(S) > 4) S.org = bestOrg(S); levelStep(S, {}); S.points = 0; }
  return S;
}

// Games saved before the economy, rivals and cover existed keep playing. They are treated as having the basics in place.
export function migrate(S) {
  if (S.v >= 3) return grow3(S); if (S.econ) { S.v = 3; const c = S.cash; grow3(S, true); for (let i = 0; i < 12; i++) infraStep({ ...S, cash: 1e12, clients: S.clients, infra: S.infra, mods: [], flags: {} }, { notes: [] }); S.cash = c; return S; } const c = S.cash, m = S.month; markets(S); initRisk(S); S.v = 2; S.cover = { entity: 1, contract: 1, books: 1, insurance: S.stage >= 3 ? 1 : 0, controls: S.stage >= 3 ? 1 : 0 }; S.cash = c; S.month = m; S.duo = null; return migrate(S);
}

// What the player is allowed to believe about a market: a range that narrows with interviews.
export function belief(S, n, p) {
  const w = 0.55 / (1 + S.known[n] * 0.9), t = S.truth[n][p] * holds(S, p), mid = t * (1 + S.bias[n][p] * w * 0.7);
  return { lo: Math.max(.1, mid * (1 - w)), hi: mid * (1 + w), conf: 1 - w / .55 };
}
export const clientValue = (S, o = S.offer) => PROBLEMS[o.problem].value * S.truth[o.niche][o.problem] * holds(S, o.problem) * SIZES[o.size].mult;
export const valueRange = (S, o = S.offer) => { const b = belief(S, o.niche, o.problem), k = PROBLEMS[o.problem].value * SIZES[o.size].mult; return [b.lo * k, b.hi * k]; };

export function yearPrice(o) {
  const m = MODELS[o.model];
  return m.recurring ? o.monthly * 12 * m.recurring + o.setup * .5 : o.setup * .8;
}
export function setupWork(S, o = S.offer) {
  return PROBLEMS[o.problem].dp * SIZES[o.size].dp * (S.systems.playbook ? .82 : 1) * spread(S) * (1 - .55 * Math.min(1, S.product.mat / 80)) * mod(S, 'work');
}
export function maintWork(S, size, sp = spread(S)) {
  return SIZES[size].maint * (S.systems.monitor ? .75 : 1) * (1 - .02 * (S.skill.tech || 0)) * sp * mod(S, 'maint') * (1 - .5 * Math.min(1, S.product.mat / 80));
}
export function spread(S) {
  const kinds = new Set(S.clients.map(c => c.niche + c.problem)); kinds.add(S.offer.niche + S.offer.problem); for (const p in S.lines) kinds.add(S.offer.niche + p);
  return Math.min(1.7, 1 + .08 * (kinds.size - 1));
}
const mod = (S, k) => S.mods.filter(m => m.k === k).reduce((n, m) => n * m.x, 1);
export const eff = (S, r) => Math.max(0, S.team[r] - .6 * S.ramp[r]) * S.q[r];
export const headcount = S => sum(Object.values(S.team));
export const energyF = S => (S.energy >= 60 ? 1 : lerp(.45, 1, S.energy / 60)) * mod(S, 'founder');
export const usedBlocks = S => sum(Object.values(S.blocks));
export const gigOf = S => S.duo ? { pay: 3600, blocks: 8 } : { pay: 2100, blocks: 4 }; // part-time work to pay the rent; two founders both take some [M]
export const extraBlocks = S => (S.raise ? 3 : 0) + (S.sale && !S.sale.offer ? 2 : 0) + (S.gig ? gigOf(S).blocks : 0) + orgBlocks(S);

export const WIN = .21; // qualified B2B deals are won 21–25% of the time by established sellers [S]. A new firm starts lower.
export function winFactors(S, o = S.offer) {
  const R = clientValue(S, o) / Math.max(100, yearPrice(o));
  const sc = S.cases[o.niche] || 0, other = sum(Object.values(S.cases)) - sc;
  const n = NICHES[o.niche], sz = SIZES[o.size];
  const active = Math.max(1, S.opps.length), closeCap = S.blocks.sell * 2.5 * energyF(S) + eff(S, 'seller') * 14;
  const need = Math.max(n.compliance, o.size === 'ent' ? 2 : 0);
  const f = {
    price: clamp(Math.pow(R / 4.5, .75), .1, 1.35),
    proof: .58 + .5 * (1 - Math.exp(-(sc + other * .25) / 3)) - (o.size === 'ent' && sc < 4 ? .25 : o.size === 'mid' && sc < 1 ? .1 : 0),
    trust: S.systems.security ? 1.1 : need === 2 ? .22 : need === 1 ? .72 : 1,
    risk: GUARANTEES[o.guarantee].win * MODELS[o.model].win * TERMS[o.terms].win,
    process: (S.systems.crm ? 1.12 : 1) * (1 + .015 * (S.skill.sell || 0)) * (1 + .1 * fame(S)),
    attention: clamp(closeCap / active, .3, 1),
    market: mod(S, 'win') * econ(S).win,
    rival: rivalF(S, o.niche),
    paper: coverF(S),
  };
  f.R = R; f.p = clamp(WIN * f.price * f.proof * f.trust * f.risk * f.process * f.attention * f.market * f.rival * f.paper, .005, .5);
  return f;
}
const LOSS = {
  price: 'The price was too close to what fixing the problem is worth to them.',
  proof: 'They wanted to see results from a company like theirs, and you had too few.',
  trust: 'They could not get past the security review. You have no certification to show.',
  risk: 'They felt all the risk was on their side.',
  attention: 'Follow-up went quiet. You had more deals open than selling time.',
  market: 'Buyers are cautious right now, and they chose to do nothing.',
  rival: 'They went with a rival they already knew. You have too little proof in this market to beat one.',
  paper: 'Their buying team wanted a registered, insured company with a proper contract. You had gaps.',
  luck: 'They picked the option they already had: carrying on as they are.',
};

export function pmf(S) {
  const h = S.verticals[0] || S.offer.niche;
  const best = Math.max(...Object.keys(PROBLEMS).map(p => S.clients.some(c => c.niche === h && c.problem === p) || S.offer.problem === p ? S.truth[h][p] * holds(S, p) : 0));
  const ev = 1 - Math.exp(-(S.cases[h] || 0) / 5);
  return clamp((.22 + .4 * Math.min(1, best / 1.35) + .38 * ev) * Math.pow(Math.min(1, S.product.mat / 60), .7) * mod(S, 'pmf'), 0, 1);
}
const SW_DEMAND = .107;
export const launched = S => S.product.started && S.product.mat >= 35;
export const density = S => S.sw.count > 0 ? 1 - Math.exp(-S.sw.links / Math.max(20, S.sw.count)) : 0;
const SEG = { smb: { arpa: 6000, churn: 1.5, exp: .6, sec: 0, name: 'Small firms' }, mid: { arpa: 24000, churn: .85, exp: 1, sec: 0, name: 'Mid-size firms' }, ent: { arpa: 120000, churn: .45, exp: 1.25, sec: 1, name: 'Enterprises' } };
export { SEG };
export const VERT_CAP = 6.2e6;
// What you could win in the industries you serve. A new industry takes about three years to open up, and some are not ready yet.
export const modules = S => Math.min(5, Object.keys(S.lines).length);
export const marketCap = S => (1 + .04 * modules(S)) * regionF(S) * sum(S.verticals, n => VERT_CAP * (.6 + .5 * hot(S.truth[n])) * (.45 + .55 * (S.tides?.[n] ?? 1)) * (S.vOpen?.[n] ? clamp(.12 + (S.month - S.vOpen[n]) / 40, .12, 1) : 1));
export const vertCost = S => Math.max(220000, ARR(S) * .05) * (.5 + .5 * S.costMult);

export function leadCap(S) { return (5 + S.blocks.lead * 2.2 + S.team.manager * 8.5) * (S.systems.metrics ? 1.2 : 1) * orgFit(S) * (1 + .02 * (S.skill.lead || 0)); }
export const leadF = S => { const h = headcount(S); return h <= 1 ? 1 : clamp(leadCap(S) / h, .5, 1); };

export function svcMRR(S) { return sum(S.clients, c => c.live && c.monthly ? c.monthly : 0); }
export const railsMRR = S => S.sw.links * 25;
export const MRR = S => svcMRR(S) + S.sw.mrr + railsMRR(S);
export const ARR = S => MRR(S) * 12;

export function capacity(S) {
  return S.blocks.deliver * 2.2 * energyF(S) * (1 + .03 * (S.skill.build || 0)) + eff(S, 'builder') * 22 * clamp(.6 + S.morale / 160, .7, 1.05) * leadF(S);
}
export function workload(S) {
  const sp = spread(S), maint = sum(S.clients, c => c.live && c.monthly ? maintWork(S, c.size, sp) * (c.niche === S.offer.niche ? 1 : 1.1) * (1 + .4 * (c.more?.length || 0)) : 0) * (1 + .35 * Math.min(1.5, strain(S)));
  const setup = sum(S.clients, c => c.live ? c.addq?.left || 0 : c.left);
  return { maint, setup, need: maint + setup * .6 };
}
export const payroll = S => sum(Object.keys(ROLES), r => S.team[r] * ROLES[r].pay * S.px[r]) * S.costMult * (S.times?.pay || 1);
export function fixedCosts(S) {
  const p = payroll(S);
  return { payroll: p, draw: S.draw, overhead: p * (headcount(S) > 25 ? .2 : headcount(S) > 6 ? .14 : .09) + 150, tools: 40 * S.clients.length + 60, hosting: (S.sw.mrr + railsMRR(S)) * .17 + (S.product.started ? 400 : 0) + infraCost(S), ads: S.ads, cover: coverCost(S) + (FORMS[S.legal].month || 0) + boardCost(S) + pubCost(S), abroad: abroadCost(S), interest: S.debt * .015, repay: Math.min(S.debt, S.debt * .05) };
}
export const churnSW = S => {
  const f = pmf(S), g = SEG[S.product.seg], cov = Math.min(1, eff(S, 'csm') * 2e6 / Math.max(1, S.sw.mrr * 12));
  return clamp(lerp(.055, .0095, f) * g.churn * (1 - .45 * density(S)) * lerp(1.45, .95, cov) * mod(S, 'churn') * econ(S).churn, .002, .25);
};
export const expandSW = S => {
  const f = pmf(S), g = SEG[S.product.seg], cov = Math.min(1, eff(S, 'csm') * 2e6 / Math.max(1, S.sw.mrr * 12));
  return (.001 + .007 * f + .007 * density(S) + .003 * cov + .0006 * modules(S)) * g.exp;
};

export function derive(S) {
  const c = fixedCosts(S), w = workload(S), cap = capacity(S), h = S.hist, last = h[h.length - 1];
  const out = c.payroll + c.draw + c.overhead + c.tools + c.hosting + c.ads + c.cover + c.abroad + c.interest + c.repay;
  const l3 = h.slice(-3), net3 = l3.length ? sum(l3, x => x.net) / l3.length : -(out - MRR(S));
  const l6 = h.slice(-6), l12 = h.slice(-12);
  const newArr = sum(l6, x => x.newArr), sm = sum(l6, x => x.sm), newN = sum(l6, x => x.wins);
  const rev = sum(l3, x => x.rev), cogs = sum(l3, x => x.cogs), gm = rev > 0 ? 1 - cogs / rev : null;
  const arr = ARR(S), svcLive = S.clients.filter(x => x.live && x.monthly);
  const mrr = MRR(S), top = svcLive.length ? Math.max(...svcLive.map(x => x.monthly)) / Math.max(1, mrr) : 0;
  const lost = sum(l12, x => x.lostMrr) + sum(l12, x => x.churnedSw), startM = l12[0]?.mrr || 0;
  const mchurn = l6.length && mrr > 0 ? (sum(l6, x => x.lostMrr + x.churnedSw) / l6.length) / Math.max(1, sum(l6, x => x.mrr) / l6.length) : 0;
  const nrrM = S.sw.mrr > 0 ? 1 + expandSW(S) - churnSW(S) : 1 - mchurn;
  const swShare = arr > 0 ? (S.sw.mrr + railsMRR(S)) * 12 / arr : 0;
  const y = h[h.length - 13], growth = y && y.mrr > 1000 ? mrr / y.mrr - 1 : null;
  const gmX = gm == null ? .5 : clamp(gm, .05, .95);
  const arpaM = newN > 0 ? newArr / newN / 12 : 0, cac = newN > 0 ? sm / newN : null;
  const ltv = arpaM * gmX * Math.min(60, 1 / clamp(mchurn || .015, .006, .3)); // lifetime capped at five years, the cautious convention
  const W = worth(S, { growth, nrr: Math.pow(nrrM, 12), top }), value = W.value, eqv = Math.max(0, value + W.cash);
  return {
    out, costs: c, cap, work: w, util: cap > 0 ? w.need / cap : (w.need > 0 ? 9 : 0), net3, runway: net3 >= 0 ? Infinity : Math.max(0, S.cash) / -net3,
    mrr, arr, gm, top, health: svcLive.length ? sum(svcLive, x => x.health) / svcLive.length : null, live: svcLive.length,
    nrr: Math.pow(nrrM, 12), churnM: mchurn, swShare, growth, cac, ltv, ltvcac: cac ? ltv / cac : null, payback: cac && arpaM ? cac / (arpaM * gmX) : null,
    cacRatio: newArr > 0 ? sm / newArr : null, value, eqv, worth: W, stake: eqv * S.equity / 100, head: headcount(S), leadF: leadF(S), leadCap: leadCap(S),
    rule40: growth == null || !last ? null : growth * 100 + (rev > 0 ? sum(l3, x => x.net) / rev * 100 : 0),
    focus: S.clients.length ? S.clients.filter(x => x.niche === S.offer.niche).length / S.clients.length : 1, win: winFactors(S), pmf: pmf(S),
  };
}

export const GATES = {
  1: S => { const d = derive(S); return [
    { t: '3 paying clients up and running', v: sum(Object.values(S.cases)), g: 3 },
    { t: '$2,500 a month coming in', v: Math.max(d.mrr, sum(S.hist.slice(-3), x => x.rev) / 3), g: 2500, m: 1 },
    { t: '1 system built', v: Object.keys(S.systems).length, g: 1 } ]; },
  2: S => { const d = derive(S); return [
    { t: '$300,000 a year in recurring revenue', v: d.arr, g: 300000, m: 1 },
    { t: 'No client above 25% of revenue', v: d.top, g: .25, max: 1, pct: 1 },
    { t: '60% of clients in one niche', v: d.focus, g: .6, pct: 1 },
    { t: '3 systems built', v: Object.keys(S.systems).length, g: 3 } ]; },
  3: S => { const d = derive(S); return [
    { t: '$1 million a year in recurring revenue', v: d.arr, g: 1e6, m: 1 },
    { t: 'Leadership covers the whole team', v: d.leadF, g: .9, pct: 1 },
    { t: '5 systems built', v: Object.keys(S.systems).length, g: 5 },
    { t: 'First version of the product ready', v: S.product.mat, g: 35 } ]; },
  4: S => { const d = derive(S); return [
    { t: '$5 million a year from software', v: S.sw.mrr * 12, g: 5e6, m: 1 },
    { t: 'Existing customers grow: net retention 100%+', v: S.sw.mrr > 0 ? d.nrr : 0, g: 1, pct: 1 },
    { t: '12 connectors built', v: Math.floor(S.product.connectors), g: 12 } ]; },
  5: S => { const d = derive(S); return [
    { t: '$25 million a year', v: d.arr, g: 25e6, m: 1 },
    { t: '1,000 live connections between customers', v: Math.floor(S.sw.links), g: 1000 },
    { t: '2 industries served', v: S.verticals.length, g: 2 } ]; },
  6: S => [{ t: '$100 million a year', v: ARR(S), g: 100e6, m: 1 }],
};
export const gateMet = g => g.max ? g.v <= g.g : g.v >= g.g;
export const canAdvance = S => GATES[S.stage](S).every(gateMet);

// ---- player actions
export const act = {
  hire(S, r, n = 1) {
    if (S.stage < ROLES[r].from) return 'locked';
    const cap = hireRoom(S) - (S.hiredThis || 0); n = Math.min(n, cap);
    if (n <= 0) return 'full'; S.team[r] += n; S.ramp[r] += n; S.hiredThis = (S.hiredThis || 0) + n; S.cash -= n * hireCost(S, r); S.lastHire = { r, n, q: brings(S, r, n), w: S.hp[r].w, h: S.hp[r].h }; return n;
  },
  fire(S, r, n = 1) { n = Math.min(n, S.team[r]); if (!n) return 0; const h = headcount(S); S.team[r] -= n; S.ramp[r] = Math.min(S.ramp[r], S.team[r]); S.cash -= n * ROLES[r].pay * S.costMult * 2; if (h > 4 && n / h > .08) S.mods.push({ k: 'work', x: 1.14, m: 3 }); S.morale = Math.max(5, S.morale - 5 - 30 * n / h); return n; },
  goFull(S) { S.start2 = 'full'; S.maxBlocks = 10; S.draw = 2500; },
  startProduct(S) { S.product.started = true; if (!S.verticals.length) S.verticals.push(S.offer.niche); },
  vertical(S, n) { const cost = vertCost(S); if (S.vProg || S.verticals.includes(n) || S.cash < cost) return false; S.cash -= cost; S.vProg = { n, left: 4 }; return true; },
  link(S, a, b) {
    const x = S.clients.find(c => c.id === a), y = S.clients.find(c => c.id === b);
    if (!x || !y || x === y || !x.live || !y.live || S.links.some(l => (l[0] === a && l[1] === b) || (l[0] === b && l[1] === a))) return 'no';
    if (NICHES[x.niche].network + NICHES[y.niche].network < 1.1) return 'weak';
    if ((S.linkThis || 0) >= 1 + Math.floor(S.team.builder / 3)) return 'busy';
    const cost = Math.round(900 * S.costMult); if (S.cash < cost) return 'cash';
    S.cash -= cost; S.linkThis = (S.linkThis || 0) + 1; S.links.push([a, b]);
    for (const c of [x, y]) { c.health = Math.min(100, c.health + 8); if (c.monthly) c.monthly = Math.round(c.monthly * 1.06); }
    S.warm += 1.5; return 'ok';
  },
  cover(S, k) { const c = COVER[k]; if (S.cover[k]) { if (c.month) S.cover[k] = 0; return 'off'; } if (c.stage && S.stage < c.stage) return 'locked'; const cost = c.once || 0; if (S.cash < cost) return 'cash'; S.cash -= cost; S.cover[k] = S.month || 1; if (k === 'entity' && S.legal === 'none') S.legal = 'ltd'; return 'ok'; },
  gig(S) { S.gig = !S.gig; if (S.gig) { let over = usedBlocks(S) + extraBlocks(S) - S.maxBlocks; for (const k of ['build', 'research', 'deliver', 'lead', 'sell']) while (over > 0 && S.blocks[k] > (k === 'sell' ? 1 : 0)) { S.blocks[k]--; over--; } } return S.gig; },
  sell(S) { if (S.sale || S.month < 12) return 'no'; S.sale = { left: 6 }; return 'ok'; },
  loan(S, amt) { S.cash += amt; S.debt += amt; },
  raise(S, amt, who = 'vc', sheet = 'clean') { S.raise = { amt, left: 4, who, sheet }; },
  // a second, third or tenth service. Costs learning time and money before it earns anything.
  line(S, p) { if (p === S.offer.problem || S.lines[p]) return 'no'; if (PROBLEMS[p].from > S.stage) return 'locked'; const c = lineCost(S, p); if (S.cash < c) return 'cash'; S.cash -= c; S.lines[p] = { m: S.month }; S.times.since[p] = S.month; S.mods.push({ k: 'work', x: 1.06, m: 2 }); return 'ok'; },
  drop(S, p) { delete S.lines[p]; }, main(S, p) { const old = S.offer.problem; if (S.lines[p]) { const k = PROBLEMS[p].value / PROBLEMS[old].value; delete S.lines[p]; S.lines[old] = { m: S.month - 12 }; S.offer.problem = p; S.offer.monthly = Math.round(S.offer.monthly * k / 25) * 25; S.offer.setup = Math.round(S.offer.setup * k / 50) * 50; } },
  renew(S, p) { const r = renew(S, p); if (r === 'ok') S.flags.renewed = 1; return r; }, part: setPart, org: setOrg, form: setForm, region: openRegion, unregion: closeRegion, ipo: startIPO, seat, sellShares, spend, paid: setPaid, adopt,
  content(S, k, n) { S.mk.org[k] = Math.max(0, S.mk.org[k] + n); },
};
export const lineCost = (S, p) => Math.round(PROBLEMS[p].dp * 260 * S.costMult * (1 + Object.keys(S.lines).length * .25) / 50) * 50;
export const loanRoom = S => Math.max(0, Math.round((MRR(S) * 3 - S.debt) / 1000) * 1000);
export const raiseTerms = (S, amt, who, sheet) => terms(S, amt, who, sheet);

export function applyFx(S, fx = {}) {
  for (const k in fx) {
    const v = fx[k];
    if (k === 'cash') S.cash += v;
    else if (k === 'cashMRR') S.cash += v * Math.max(2000, MRR(S)); // scales with the company
    else if (k === 'energy' || k === 'morale' || k === 'rep') S[k] = clamp(S[k] + v, 2, 100);
    else if (k === 'health') S.clients.forEach(c => c.health = clamp(c.health + v, 5, 100));
    else if (k === 'topHealth') { const c = [...S.clients].sort((a, b) => b.monthly - a.monthly)[0]; if (c) c.health = clamp(c.health + v, 5, 100); }
    else if (k === 'dropTop') { const c = [...S.clients].sort((a, b) => b.monthly - a.monthly)[0]; if (c) S.clients.splice(S.clients.indexOf(c), 1); }
    else if (k === 'dropWorst') { const c = [...S.clients].sort((a, b) => a.health - b.health)[0]; if (c) S.clients.splice(S.clients.indexOf(c), 1); }
    else if (k === 'priceAll') { S.clients.forEach(c => { if (c.monthly) c.monthly = Math.round(c.monthly * v); }); S.sw.mrr *= v; if (S.sw.count) S.sw.price *= v; }
    else if (k === 'priceTop') { const c = [...S.clients].sort((a, b) => b.monthly - a.monthly)[0]; if (c) c.monthly = Math.round(c.monthly * v); }
    else if (k === 'offerPrice') { S.offer.monthly = Math.round(S.offer.monthly * v); S.offer.setup = Math.round(S.offer.setup * v); }
    else if (k === 'warm') S.warm += v;
    else if (k === 'opps') for (let i = 0; i < v; i++) addOpp(S, 'warm');
    else if (k === 'mat') S.product.mat = clamp(S.product.mat + v, 0, 100);
    else if (k === 'techDebt') S.product.debt = clamp(S.product.debt + v, 0, 100);
    else if (k === 'connectors') S.product.connectors = Math.max(0, S.product.connectors + v);
    else if (k === 'sys') S.sysProg += v;
    else if (k === 'known') S.known[S.offer.niche] += v;
    else if (k === 'mod') for (const m of [].concat(v)) S.mods.push({ ...m });
    else if (k === 'swPct') S.sw.mrr *= 1 + v;
    else if (k === 'lose') { for (const r in v) S.team[r] = Math.max(0, S.team[r] - v[r]); }
    else if (k === 'arWrite') S.ar *= 1 - v;
    else if (k === 'arCollect') { const x = S.ar * v; S.ar -= x; S.cash += x; }
    else if (k === 'custom') addCustom(S, v);
    else if (k === 'flag') S.flags[v] = S.month;
    else if (k === 'vest') S.vest = S.month || 1;
    else if (k === 'cover') for (const x of [].concat(v)) S.cover[x] = S.month || 1;
    else if (k === 'equity') S.equity = clamp(S.equity + v, 1, 100);
    else if (k === 'pool') toStaff(S, v);
    else if (k === 'ads') S.ads = Math.round(S.ads * v);
    else if (k === 'aud') for (const c of ['posts', 'video', 'search']) { if (S.mk.a[c] > 0) S.mk.a[c] = clamp(S.mk.a[c] + v, 0, 100); }
  }
}
// Weak decisions bite harder than the option text says: the harm is larger and it lingers in lost deals.
const NEG = ['cash', 'cashMRR', 'energy', 'morale', 'rep', 'health', 'topHealth', 'warm', 'mat', 'sys'];
const harsh = fx => { const o = {}; for (const k in fx || {}) { const v = fx[k]; o[k] = NEG.includes(k) && v < 0 ? v * 1.6 : k === 'mod' ? [].concat(v).map(m => { const hurts = ['churn', 'work', 'maint'].includes(m.k) ? m.x > 1 : m.x < 1; return hurts ? { ...m, x: 1 + (m.x - 1) * 1.4, m: Math.ceil(m.m * 1.5) } : m; }) : v; } return o; };
export function takeOption(S, o) { const ok = !o.chance || rnd(S) < o.chance, fx = ok ? o.fx : o.bad; applyFx(S, o.g === 0 ? harsh(fx) : fx); if (o.g === 0) { S.rep = Math.max(2, S.rep - 2); S.mods.push({ k: 'win', x: .92, m: 9 }); } return ok; }

function addOpp(S, src, ch) {
  const o = S.offer, used = new Set([...S.clients, ...S.opps].map(x => x.name));
  const cyc = 1 * NICHES[o.niche].cycle * SIZES[o.size].cycle * (src === 'warm' || src === 'referral' ? .75 : 1);
  const ls = Object.keys(S.lines).filter(p => S.month - S.lines[p].m >= 2); let oo = { ...o };
  if (ls.length && rnd(S) < .45 * ls.length / (ls.length + 1)) { const p = ls[rnd(S) * ls.length | 0], k = PROBLEMS[p].value * holds(S, p) / (PROBLEMS[o.problem].value * holds(S, o.problem)); oo = { ...o, problem: p, monthly: Math.round(o.monthly * k), setup: Math.round(o.setup * k) }; }
  S.opps.push({ id: S.nextId++, name: makeName(o.niche, () => rnd(S), used), src, ch, t: Math.max(1, Math.round(cyc + rnd(S) * 1.3)), o: oo });
}
function addClient(S, x, bySeller) {
  const o = x.o, m = MODELS[o.model], left = setupWork(S, o);
  const c = { id: x.id, name: x.name, niche: o.niche, problem: o.problem, size: o.size, monthly: m.recurring ? Math.round(o.monthly * m.recurring) : 0, setup: o.setup, model: o.model, guarantee: o.guarantee, terms: o.terms,
    left, total: left, age: 0, live: false, health: 68 + (S.systems.onboard ? 9 : 0), since: S.month };
  c.extra = left * (overrun(S, o.size) - 1); S.clients.push(c); return c;
}
function addCustom(S, k) { // a big off-focus client: tempting money, heavy load
  const ns = Object.keys(NICHES).filter(n => n !== S.offer.niche), n = ns[rnd(S) * ns.length | 0], ps = Object.keys(PROBLEMS).filter(p => p !== S.offer.problem), p = ps[rnd(S) * ps.length | 0];
  const base = Math.max(S.offer.monthly, 500);
  const c = addClient(S, { id: S.nextId++, name: makeName(n, () => rnd(S), new Set(S.clients.map(c => c.name))), o: { ...S.offer, niche: n, problem: p, monthly: base * k, setup: Math.max(S.offer.setup, 1000) * k, model: 'retainer' } });
  c.left *= 2; c.total = c.left; c.odd = true;
}

// how clearly buyers understand what you do, and how many people any kind of marketing can turn into a conversation right now
const clear = S => { const o = S.offer, x = Object.keys(S.lines).filter(p => S.month - S.lines[p].m >= 2).length; return clamp(.55 + .5 * S.known[o.niche] / (S.known[o.niche] + 2) + Math.min(.35, (S.cases[o.niche] || 0) * .06) - .03 * x, .45, 1.35); };
export const pull = S => clear(S) / (1 + Math.max(0, S.clients.length - 15) / 45) * mod(S, 'leads') * econ(S).leads;
export const marketers = S => eff(S, 'marketer');
// ---- one month of business
export function step(S) {
  if (S.over) return S;
  S.month++;
  const R = { month: S.month, wins: [], losses: [], churned: [], quits: 0, notes: [], flow: {} };
  const before = { cash: S.cash, mrr: MRR(S) };
  const o = S.offer, eF = energyF(S), lF = leadF(S);
  let rev = 0, cashIn = 0, newArr = 0, lostMrr = 0, churnedSw = 0, comm = 0;

  // late payments from last month arrive
  const EC = econ(S), bad = S.ar * (S.systems.billing ? .012 : .035) * (S.cover.contract ? 1 : 1.7) * EC.fail ** .5; cashIn += S.ar - bad; if (bad > 200) R.notes.push({ bad: 1, t: `${usd(bad)} of old invoices will never be paid.` }); S.ar = 0;
  const by = { monthly: 0, setup: 0, sw: 0 }; const bill = (amt, terms, kind = 'setup') => { rev += amt; by[kind] += amt; const late = amt * TERMS[terms].late * (S.systems.billing ? .5 : 1) * EC.late * (1 - .04 * (S.skill.money || 0)) * (.7 + rnd(S) * .6); const l = Math.min(amt, late); S.ar += l; cashIn += amt - l; };

  // 1. delivery
  let cap = capacity(S); const w = workload(S), util = cap > 0 ? w.need / cap : (w.need > 0 ? 9 : 0);
  const cap0 = cap, short = w.maint > cap ? 1 - cap / w.maint : 0; cap = Math.max(0, cap - w.maint);
  for (const c of S.clients) {
    c.age++;
    if (!c.live) {
      if (!c.paid1) { c.paid1 = 1; if (c.guarantee !== 'works') bill(c.setup * .5, c.terms); }
      const d = Math.min(c.left, cap); c.left -= d; cap -= d;
      if (c.left <= .01 && c.extra > c.total * .04) { // the build turns out bigger than quoted
        c.left = c.extra; const big = c.extra / c.total; c.total += c.extra; c.extra = 0; const part = S.cover.contract ? c.setup * .3 * Math.min(2, big) : 0; if (part) bill(part, c.terms);
        if (big > .6) { c.health -= 6; R.notes.push({ bad: 1, t: `${c.name} turned out to need ${big > 1.4 ? 'about three times' : 'almost twice'} the work you quoted.${part ? ` Your contract let you bill ${usd(part)} of it.` : ' You cannot bill the extra, because nothing in writing covers it.'}`, lesson: 'overrun' }); }
        const d2 = Math.min(c.left, cap); c.left -= d2; cap -= d2;
      }
      if (c.left <= .01) {
        c.live = true; c.liveAt = S.month; c.left = 0; bill(c.guarantee === 'works' ? c.setup : c.setup * .5, c.terms);
        if (c.health >= 50) { S.cases[c.niche] = (S.cases[c.niche] || 0) + 1; S.rep = Math.min(100, S.rep + 2.2); }
        R.notes.push({ t: `${c.name} is live.` });
      } else if (c.age > 2 * SIZES[c.size].cycle + 1) { c.health -= 7; if (!c.late) { c.late = 1; R.notes.push({ bad: 1, t: `${c.name} is waiting on a late build.` }); } }
    } else if (c.monthly) bill(c.monthly, c.terms, 'monthly');
  }
  for (const c of S.clients) if (c.addq && cap > 0) { const d = Math.min(c.addq.left, cap); c.addq.left -= d; cap -= d; if (c.addq.left <= .01) { (c.more ||= []).push(c.addq.p); c.monthly += c.addq.mo; newArr += c.addq.mo * 12; c.health = Math.min(100, c.health + 4); c.addq = null; } }
  // 2. health and churn
  const csmCov = S.stage >= 3 ? Math.min(1, eff(S, 'csm') * 18 / Math.max(1, S.clients.length)) : 0;
  const linked = {}; for (const [a, b] of S.links) { linked[a] = (linked[a] || 0) + 1; linked[b] = (linked[b] || 0) + 1; }
  for (const c of [...S.clients]) {
    if (!c.live) { if (c.health < 18 || (c.guarantee === 'works' && rnd(S) < .02)) { S.clients.splice(S.clients.indexOf(c), 1); R.churned.push({ name: c.name, why: 'Cancelled before launch. The build took too long.' }); S.rep = Math.max(2, S.rep - 4); } continue; }
    if (!c.monthly) { if (S.month - c.liveAt >= 1) { S.clients.splice(S.clients.indexOf(c), 1); if (rnd(S) < .3 * c.health / 70) { S.warm += 2; } R.notes.push({ t: `${c.name}: project finished. No monthly income from it.` }); } continue; }
    const val = [c.problem, ...(c.more || [])].reduce((n, p) => n + PROBLEMS[p].value * S.truth[c.niche][p] * holds(S, p), 0) * SIZES[c.size].mult, ratio = val / (c.monthly * 12);
    const tgt = 64 + (S.systems.onboard ? 7 : 0) + csmCov * 14 + Math.min(12, (linked[c.id] || 0) * 6) - short * 60 - Math.max(0, util - 1) * 14 - (ratio < 2 ? 14 * (2 - ratio) + 4 : 0) + (S.systems.monitor ? 4 : 0) + Math.min(6, S.product.mat / 12) - Math.min(18, strain(S) * 12);
    c.health = clamp(c.health + (tgt - c.health) * .28 + norm(S) * 4, 3, 100);
    const p = .024 * NICHES[c.niche].churn * SIZES[c.size].churn * Math.exp((60 - c.health) / 17) * (S.systems.onboard ? .88 : 1) * mod(S, 'churn') * EC.churn * .9 ** Math.min(3, c.more?.length || 0);
    if (rnd(S) < p) {
      S.clients.splice(S.clients.indexOf(c), 1); S.links = S.links.filter(l => l[0] !== c.id && l[1] !== c.id); lostMrr += c.monthly;
      const why = short > .05 ? 'Their automations kept breaking and nobody had time to fix them.' : util > 1.05 ? 'Your team was overloaded and response times slipped.' : ratio < 2 ? 'They did the maths: the fee was too large a share of the savings.' : csmCov < .3 && S.stage >= 3 ? 'Nobody on your side was looking after them.' : EC.down ? 'They are cutting every cost they can to get through the recession.' : 'Normal churn: budget cuts, a new boss, a merger.';
      R.churned.push({ name: c.name, mrr: c.monthly, why }); if (c.health < 45) S.rep = Math.max(2, S.rep - 3);
    }
  }
  // selling a second service to clients who already trust you
  const extra = Object.keys(S.lines).filter(p => S.month - S.lines[p].m >= 2); R.cross = 0;
  if (extra.length) { let room = S.blocks.sell * .3 + eff(S, 'seller') * .8 + eff(S, 'csm') * 1.4; for (const c of S.clients) { if (room <= 0) break; if (!c.live || !c.monthly || c.addq || c.health < 55 || S.month - c.liveAt < 4) continue; const p = extra.find(p => p !== c.problem && !c.more?.includes(p) && rnd(S) < .045 * clamp(S.truth[c.niche][p] * holds(S, p), .2, 1.6) * (c.health / 70)); if (!p) continue;
    const base = PROBLEMS[c.problem].value * S.truth[c.niche][c.problem] * holds(S, c.problem), mo = Math.round(Math.min(c.monthly * 1.4, c.monthly * .85 * PROBLEMS[p].value * S.truth[c.niche][p] * holds(S, p) / base / (1 + .5 * (c.more?.length || 0)))); room--; R.cross++; c.addq = { p, mo, left: PROBLEMS[p].dp * SIZES[c.size].dp * .55 }; } if (R.cross) R.notes.push({ good: 1, t: R.cross === 1 ? 'An existing client asked for a second service.' : `${R.cross} existing clients are adding another service.` }); }
  // 3. finding buyers
  syncAds(S); const PF = procF(S), mkt = eff(S, 'marketer'), hrs = hours(S, mkt);
  const swF = launched(S) ? S.product.focus : 0, sv = 1 - swF;
  const wf = winFactors(S), clarity = clear(S), sat = 1 / (1 + Math.max(0, S.clients.length - 15) / 45);
  const contacts = S.blocks.sell * 70 * eF * (swF > .5 ? sv : 1) + eff(S, 'sdr') * 850 * sv;
  const replies = contacts * .021 * SIZES[o.size].reply * clarity * mod(S, 'leads') * EC.leads * sat * (1 + .06 * extra.length) * (1 + .25 * fame(S)) * PF.reply;
  const warmTry = Math.min(S.warm, S.blocks.sell * .55 * eF + eff(S, 'seller') * .6); S.warm = Math.max(0, S.warm - warmTry);
  const happy = S.clients.filter(c => c.live && c.monthly && c.health > 70).length;
  S.mk.a = grown(S, S.mk.a, hrs, eF); const oT = orgTalks(S, S.mk.a, hrs), pT = paidTalks(S, S.mk.paid, S.mk.age, sv, mkt), ch = {}; for (const k in PAID) S.mk.age[k] = S.mk.paid[k] > 0 ? S.mk.age[k] + 1 : 0;
  S.warm += 2.2 * fame(S) * sv; // people who follow you are people you know
  const cl = pull(S), tell = (k, i, v) => { if (v) (ch[k] ||= [0, 0, 0, 0, 0])[i] += v; };
  const src = { outbound: poisson(S, replies * .4), warm: poisson(S, warmTry * .42), referral: poisson(S, Math.min(happy, 6 + Math.pow(Math.max(0, happy - 6), .5)) * .03 * (.6 + S.rep / 60) * PF.ref + S.links.length * .05), inbound: 0 };
  for (const k in src) for (let i = 0; i < src[k] && S.opps.length < 160; i++) addOpp(S, k); for (const k in src) tell(k, 2, src[k]);
  for (const [k, l] of [...Object.entries(oT).map(([k, v]) => [k, v * sv]), ...Object.entries(pT)]) { const n = poisson(S, l * cl); src.inbound += n; tell(k, 2, n); for (let i = 0; i < n && S.opps.length < 160; i++) addOpp(S, 'inbound', k); }
  for (const k in S.mk.org) tell(k, 1, S.mk.org[k] * sv); tell('outbound', 1, S.blocks.sell * sv); for (const k in S.mk.paid) tell(k, 0, S.mk.paid[k] * sv); // the rest went to software, counted below
  // 4. closing
  const closeCap = S.blocks.sell * 2.5 * eF + eff(S, 'seller') * 14;
  for (const x of [...S.opps]) {
    if (--x.t > 0) continue;
    S.opps.splice(S.opps.indexOf(x), 1);
    const f = winFactors(S, x.o), C = ORGANIC[x.ch] || PAID[x.ch], p = f.p * (x.src === 'referral' ? 1.6 : x.src === 'warm' ? 1.3 : C ? C.win * PF.own : 1) * procF(S, x.o).win;
    if (rnd(S) < p) {
      const c = addClient(S, x), y = c.monthly * 12 + (c.monthly ? 0 : c.setup); newArr += y; if (S.team.seller) comm += y * .1 + c.setup * .05;
      R.wins.push({ name: x.name, monthly: c.monthly, setup: c.setup, src: x.src, ch: x.ch }); tell(x.ch || x.src, 3, 1); tell(x.ch || x.src, 4, y);
    } else {
      const ks = ['price', 'proof', 'trust', 'risk', 'attention', 'market', 'rival', 'paper'].map(k => [k, f[k]]).sort((a, b) => a[1] - b[1])[0];
      R.losses.push({ name: x.name, k: ks[1] < .85 ? ks[0] : 'luck', why: LOSS[ks[1] < .85 ? ks[0] : 'luck'] });
    }
  }
  S.mk.log.push({ m: S.month, c: ch, f: [Math.round(contacts), src.outbound + src.warm + src.referral + src.inbound, R.wins.length, R.churned.length, src.referral] }); if (S.mk.log.length > 24) S.mk.log.shift();
  // 5. software
  let swWins = 0, repCapV = 0, pipeV = 0;
  if (S.product.started) {
    const pr = S.product, pace = { fast: [1.3, 2.6], balanced: [1, .5], solid: [.72, -1.8] }[pr.pace];
    const pts = eff(S, 'engineer') * lF * clamp(.6 + S.morale / 170, .7, 1.05) * (S.systems.api ? 1.3 : 1) + (S.sysQueue === 'product' ? S.blocks.build * .13 * eF : 0);
    const drag = 1 + pr.debt / 90; const big = Math.pow(pts, .8);
    pr.mat = clamp(pr.mat + big * (1 - pr.connShare) * 2.3 / (1 + .1 * modules(S)) * pace[0] * (1 - pr.mat / 104) / drag - .45 - .22 * Math.log10(1 + S.sw.count), 0, 100);
    pr.connectors += big * pr.connShare * .55 * pace[0] / drag * mod(S, 'conn') + (S.systems.partner ? 1.2 + S.sw.count / 900 : 0);
    pr.debt = clamp(pr.debt + pace[1] * (pts > 0 ? 1 : 0), 0, 100);
    if (launched(S)) {
      const g = SEG[pr.seg], f = pmf(S), D = density(S), gate = g.sec && !S.systems.security ? .2 : 1, arr = S.sw.mrr * 12;
      const mk = 1 + .22 * Math.min(6, eff(S, 'marketer') / Math.max(1, S.ads / 60000));
      pipeV = (eff(S, 'sdr') * 50000 * swF * lF + Math.pow(Math.max(0, S.ads * swF), .93) * 6.5 * mk + eff(S, 'seller') * 38000 * swF + S.blocks.sell * 9000 * swF + arr * .01 * (1 + 2 * D) + S.product.connectors * 700) * clamp(.4 + S.rep / 90, .5, 1.3) * mod(S, 'leads') * EC.leads * tide(S) * PF.soft * (1 + .2 * fame(S) * Math.min(1, sum(Object.values(hrs)) / (4 + arr / 4e5)));
      const pen = Math.pow(Math.max(0, 1 - arr / Math.max(1, marketCap(S))), 1.1);
      const demand = pipeV * SW_DEMAND * (.35 + .95 * f) * gate * (S.systems.crm ? 1.12 : 1) * pen * mod(S, 'win') * EC.win * rivalF(S, S.verticals[0]);
      repCapV = (eff(S, 'seller') * 25000 * (.5 + .65 * f) * lF + S.blocks.sell * 5000 * eF) * swF;
      const add = Math.max(0, Math.min(demand, repCapV) * (1 + norm(S) * .1)), arpa = g.arpa * S.sw.price * (.75 + .3 * f);
      swWins = add / arpa; [S.ads * swF, (S.blocks.sell + orgBlocks(S)) * swF, pipeV / arpa, swWins, add].forEach((v, i) => tell('soft', i, v)); const addMrr = add / 12; newArr += add; comm += add * .1;
      const out = rnd(S) < pr.debt / 100 * .11 ? (S.systems.monitor ? .5 : 1) : 0;
      if (out) { S.mods.push({ k: 'churn', x: 1 + .8 * out, m: 2 }); S.rep = Math.max(5, S.rep - 4 * out); R.notes.push({ bad: 1, t: 'A software outage hit customers. Rushed code caused it. Churn will be higher for two months.' }); }
      const ch = churnSW(S), ex = expandSW(S) * Math.pow(pen, .6); churnedSw = S.sw.mrr * ch;
      S.sw.count = Math.max(0, S.sw.count * (1 - ch) + swWins); S.sw.mrr = Math.max(0, S.sw.mrr * (1 + ex - ch) + addMrr);
      if (pr.connectors >= 12 && pr.mat >= 45) { const conn = 1 - Math.exp(-pr.connectors / 70); S.sw.links = Math.min(S.sw.count * 3.2 * conn, S.sw.links * (1 - ch) + S.sw.count * .1 * conn + 1); }
      const m = S.sw.mrr + railsMRR(S); bill(m, 'upfront', 'sw');
      S.rep = Math.min(100, S.rep + Math.min(1.2, S.sw.mrr / 200000));
    }
  }
  shapeStep(S, R); timesStep(S, R); infraStep(S, R); peopleStep(S); if (R.outage) S.flags.outage = S.month;
  if (S.vProg && --S.vProg.left <= 0) { S.verticals.push(S.vProg.n); (S.vOpen ||= {})[S.vProg.n] = S.month; R.notes.push({ t: `You are now open for business in ${NICHES[S.vProg.n].name.toLowerCase()}.` }); S.vProg = null; }

  // 6. systems, research, people
  let bp = (S.sysQueue === 'product' ? 0 : S.blocks.build * 1 * eF) + eff(S, 'ops') * 2.6 * lF; S.sysProg += bp;
  if (S.sysQueue && SYSTEMS[S.sysQueue] && S.sysProg >= SYSTEMS[S.sysQueue].cost) {
    S.systems[S.sysQueue] = S.month; S.sysProg = Math.min(4, S.sysProg - SYSTEMS[S.sysQueue].cost); R.notes.push({ good: 1, t: `System finished: ${SYSTEMS[S.sysQueue].name}. ${SYSTEMS[S.sysQueue].effect}`, sys: S.sysQueue }); S.sysQueue = null;
  }
  S.known[o.niche] += S.blocks.research * .5 * eF + (S.clients.filter(c => c.niche === o.niche).length ? .05 : 0);
  const H = headcount(S); shocks(S, R, H); if (R.failMrr) lostMrr += R.failMrr;
  for (const r in ROLES) {
    S.ramp[r] = Math.max(0, S.ramp[r] - S.ramp[r] * (S.systems.hiring ? .5 : .33)); if (S.ramp[r] < .05) S.ramp[r] = 0;
    const q = Math.min(S.team[r], poisson(S, S.team[r] * (.011 + Math.max(0, 62 - S.morale) / 100 * .13) * (S.systems.hiring ? .7 : 1)));
    if (q) { S.team[r] -= q; S.ramp[r] = Math.min(S.ramp[r], S.team[r]); R.quits += q; }
  }
  if (R.quits) R.notes.push({ bad: 1, t: R.quits === 1 ? 'One person left the team.' : `${R.quits} people left the team.` });
  if (H) { const tgt = 76 - (1 - lF) * 55 - Math.max(0, util - 1) * 16 - (S.cash < payroll(S) ? 14 : 0) + S.blocks.lead * 1.2; S.morale = clamp(S.morale + (tgt - S.morale) * .25, 5, 100); }
  const over = usedBlocks(S) + extraBlocks(S) - S.maxBlocks; S.energy = clamp(S.energy + (over > 0 ? -7.5 * over : over < 0 ? 8 : 4) * (S.energy > 95 && over <= 0 ? 0 : 1), 0, 100);

  // 7. money out
  const k = fixedCosts(S); const costs = k.payroll + k.draw + k.overhead + k.tools + k.hosting + k.ads + k.cover + k.abroad + k.interest + comm; S.drawn += k.draw;
  S.debt -= k.repay; const profit = rev - costs - bad - (R.shock || 0); const tax = taxes(S, profit, R);
  if (S.gig) cashIn += gigOf(S).pay;
  S.cash += cashIn - costs - k.repay - tax;
  capitalStep(S, R);
  S.mods = S.mods.map(m => ({ ...m, m: m.m - 1 })).filter(m => m.m > 0);
  S.hiredThis = 0; S.linkThis = 0;

  const paySell = (S.team.seller * ROLES.seller.pay + S.team.sdr * ROLES.sdr.pay + S.team.marketer * ROLES.marketer.pay) * S.costMult * 1.09;
  const cogs = (S.team.builder * ROLES.builder.pay + S.team.csm * ROLES.csm.pay) * S.costMult * 1.05 + k.tools + k.hosting;
  const net = S.cash - before.cash - (S.rounds.at(-1)?.m === S.month ? S.rounds.at(-1).amt : 0);
  const mrr = MRR(S);
  // what was earned and where it went, for the money picture. Loans and investors are not earnings.
  const io = [by.monthly, by.setup, by.sw, S.gig ? gigOf(S).pay : 0, k.payroll + k.overhead, k.draw, k.ads, k.tools + k.hosting, k.cover + comm + k.abroad, k.interest + k.repay, tax, bad + (R.shock || 0)].map(Math.round);
  S.hist.push({ io, m: S.month, cash: Math.round(S.cash), mrr: Math.round(mrr), svc: Math.round(svcMRR(S)), sw: Math.round(S.sw.mrr), rev: Math.round(rev), costs: Math.round(costs), net: Math.round(net), profit: Math.round(profit), cogs: Math.round(cogs), sm: Math.round(paySell + S.ads + comm), newArr, wins: R.wins.length + swWins, lostMrr, churnedSw, head: headcount(S), util: +util.toFixed(2), stage: S.stage });
  if (S.hist.length > 260) S.hist.shift();
  S.peak = Math.max(S.peak, mrr * 12);
  R.rev = rev; R.cashIn = cashIn; R.costs = costs + k.repay + tax + (R.shock || 0); R.tax = tax; R.net = net; R.profit = profit; R.ar = S.ar; R.util = util; R.short = short; R.swWins = swWins; R.lostMrr = lostMrr + churnedSw; R.dMrr = mrr - before.mrr; R.k = k;
  R.flow = { contacts: Math.round(contacts + warmTry + (swF ? pipeV / 4000 : 0)), meetings: sum(Object.values(src)) + Math.round(pipeV / Math.max(1, SEG[S.product.seg].arpa)), closeCap, open: S.opps.length, wins: R.wins.length + Math.round(swWins), building: S.clients.filter(c => !c.live).length, cap: cap0, need: w.need, live: S.clients.filter(c => c.live).length + Math.round(S.sw.count), billed: rev, collected: cashIn, src, repCapV, pipeV };
  if (S.sale) saleStep(S, R, derive(S).value);
  levelStep(S, R);
  R.block = constraint(S, R);
  S.report = R;

  if (S.over) return S;
  if (S.cash < 0) { S.negMonths++; if (S.negMonths >= 3) S.over = { type: 'cash', month: S.month }; } else S.negMonths = 0;
  if (S.energy <= 0) { S.flags.burn = (S.flags.burn || 0) + 1; S.energy = 35; S.mods.push({ k: 'win', x: .5, m: 2 }); S.clients.forEach(c => c.health -= 12); R.notes.push({ bad: 1, t: 'You burned out and lost most of the month. Clients noticed.' }); }
  if (S.stage === 6 && !S.free && mrr * 12 >= 100e6) S.over = { type: 'win', month: S.month };
  return S;
}

export function constraint(S, R) {
  const d = derive(S), f = d.win;
  if (S.cash < 0 || d.runway < 3) return { k: 'cash', t: 'Cash', why: S.cash < 0 ? 'You are below zero. You have three months at most to fix it.' : `At this rate you run out of money in about ${Math.max(1, Math.round(d.runway))} months.`, lesson: 'cash' };
  if (S.energy < 35) return { k: 'energy', t: 'You', why: 'You are close to burning out, and everything you touch slows down.', lesson: 'leverage' };
  if (strain(S) > .2) return { k: 'infra', t: 'Servers', why: 'Your clients have outgrown what your services run on. Work is slow, and something will break. Go to the Servers page.', lesson: 'uptime' };
  if (d.leadF < .85) return { k: 'lead', t: 'Leadership', why: `You have ${d.head} people and leadership for about ${Math.floor(d.leadCap)}. The rest are drifting.`, lesson: 'leverage' };
  if (d.util > 1.05) return { k: 'deliver', t: 'Delivery', why: 'You have sold more work than you can do. Builds run late and clients leave.', lesson: 'constraint' };
  if (launched(S) && S.product.focus > .3) {
    if (d.pmf < .5) return { k: 'product', t: 'Product', why: 'The product does not yet solve the problem well enough to keep customers.', lesson: 'manual' };
    if (tide(S) < .7 && d.pmf > .55) return { k: 'market', t: 'Timing', why: 'People who see it like it, but few are looking for it yet. That is the market, not your effort. Another industry may be readier.', lesson: 'pmf' };
    if (S.sw.mrr * 12 > marketCap(S) * .6) return { k: 'market', t: 'Market size', why: 'You have won most of the customers you can reach in this industry.', lesson: 'beachhead' };
    if (d.nrr < .95) return { k: 'keep', t: 'Keeping customers', why: 'Customers leave faster than the others grow.', lesson: 'retention' };
    if (R?.flow?.repCapV > R?.flow?.pipeV * .22) return { k: 'leads', t: 'Pipeline', why: 'Your salespeople have spare time. They need more buyers to talk to.', lesson: 'specialize' };
    return { k: 'close', t: 'Closing', why: 'There are more buyers than your salespeople can handle.', lesson: 'scorecard' };
  }
  if (d.health != null && d.health < 52) return { k: 'keep', t: 'Keeping clients', why: 'Clients are unhappy, and unhappy clients leave.', lesson: 'retention' };
  if (econ(S).down && S.econ.told && d.runway < 9) return { k: 'cash', t: 'The recession', why: 'Fewer buyers are signing. Protect your cash first and win the deals that others stop chasing.', lesson: 'endure' };
  if (holds(S, S.offer.problem) < .78) return { k: 'offer', t: 'An ageing service', why: 'What you sell is worth less than it was. Modernise it, or lead with something newer.', lesson: 'moving' };
  if (f.price < .75) return { k: 'offer', t: 'Your price', why: 'The price is high next to the value this buyer gets.', lesson: 'value' };
  if (f.trust < .8) return { k: 'trust', t: 'Trust', why: 'These buyers need proof of security before they can say yes.', lesson: 'trust' };
  if (f.paper < .8) return { k: 'trust', t: 'Paperwork', why: 'Buyers this size will not sign with an unregistered or uninsured supplier. Sort it out on the Money page.', lesson: 'contract' };
  if (f.attention < .75) return { k: 'close', t: 'Closing', why: 'You have more open deals than time to work them.', lesson: 'firstsales' };
  if (S.opps.length < 2 + S.stage) return { k: 'leads', t: 'Finding buyers', why: 'Too few conversations. Nothing else matters until that changes.', lesson: 'unscalable' };
  if (f.rival < .78) return { k: 'proof', t: 'Rivals', why: `${S.rivals[S.offer.niche].name} is strong here. Finished work and knowledge in one market is what beats a bigger name.`, lesson: 'position' };
  if (f.proof < .8) return { k: 'proof', t: 'Proof', why: 'Buyers want to see results from a company like theirs.', lesson: 'unscalable' };
  return { k: 'leads', t: 'Finding buyers', why: 'Delivery and closing can handle more. Bring in more conversations.', lesson: 'specialize' };
}

export function usd(n) {
  const a = Math.abs(n), s = n < 0 ? '−$' : '$';
  if (a >= 1e9) return s + (a / 1e9).toFixed(a >= 1e10 ? 0 : 2) + 'B';
  if (a >= 1e6) return s + (a / 1e6).toFixed(a >= 1e8 ? 0 : a >= 1e7 ? 1 : 2) + 'M';
  if (a >= 1e4) return s + Math.round(a / 1e3).toLocaleString('en-US') + 'k';
  return s + Math.round(a).toLocaleString('en-US');
}
