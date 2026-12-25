// Investors, the board, the stock market, and what a business is worth.
import { rnd, norm, clamp, usd, ARR, derive, headcount } from './engine.js';
import { econ } from './risk.js';
import { vcReady } from './shape.js';

// ---- what is it worth? One set of rules for the game and for the calculator.
// Small firms: roughly 3-3.5x yearly profit at $1-2M deals, 5-6x at $5-50M [S: IBBA 2025 surveys]. Private software: about 4.8x recurring revenue [S: SaaS Capital].
export function valueBiz({ profit = 0, svc = 0, sw = 0, growth = .2, nrr = 1, F = [] }) {
  const ms = profit > 1e4 ? clamp(3.3 + 3.1 * Math.log10(profit / 4e5), 1.4, 7) : 0, mw = clamp(2.2 + growth * 4.2 + (nrr - 1) * 5, .8, 11);
  const a = Math.max(profit * ms, svc * .25), b = sw * mw, base = a + b; return { ms, mw, a, b, base, F, value: base * F.reduce((x, f) => x * f[1], 1) };
}

// ---- funding rounds, named the way investors name them
export const ROUNDS = [['Pre-seed', 0], ['Seed', 25e4], ['Series A', 1.5e6], ['Series B', 6e6], ['Series C', 2e7], ['Growth round', 6e7]];
export const roundName = S => [...ROUNDS].reverse().find(r => ARR(S) >= r[1])[0];
export const WHO = {
  angel: { name: 'Angel investors', max: 6e5, p: .08, val: .92, seat: 0, blurb: 'Wealthy people investing their own money. Quick, friendly and small. Pick ones who have run a company like yours.' },
  vc: { name: 'A venture fund', max: 1e12, p: 0, val: 1, seat: 1, blurb: 'Professionals who need a few enormous winners. From the first big round they usually take a board seat, and a nice, steady company is a failure to them.' },
  corp: { name: 'A big company in your industry', max: 3e7, p: .02, val: 1.12, seat: 1, blurb: 'Pays more and opens doors. Its rivals will hesitate to buy from you, and so will other buyers of your company.' },
};
export const TERMSHEET = { clean: { name: 'Clean terms', val: 1, blurb: 'If you sell, investors take either their money back or their share, whichever is more.' }, part: { name: 'Higher price, harder terms', val: 1.22, blurb: 'Investors take their money back first and then their share as well. The headline price looks great. A modest sale does not.' } };
export function terms(S, amt, who = 'vc', sheet = 'clean') {
  const d = derive(S), g = d.growth ?? .5, W = WHO[who], pre = Math.max(S.product.started ? 3e6 : 1.2e6, d.value * 1.05) * W.val * TERMSHEET[sheet].val, post = pre + amt, ready = vcReady(S), pool = who === 'angel' ? 0 : .07;
  const p = clamp(.02 + Math.min(1.6, g) * .24 + (d.nrr - 1) * .8 + (S.product.started ? .1 : -.14) + S.rep / 450 - amt / pre * .35 + econ(S).raise + W.p + .015 * (S.skill?.money || 0) + (S.team.finance ? .03 : 0) - (sheet === 'part' ? .02 : 0), .02, .78) * (who === 'angel' || ready ? 1 : .45);
  return { pre, post, dilution: amt / post, pool, p, ready };
}
export function closeRound(S, R) {
  const { amt, who = 'vc', sheet = 'clean' } = S.raise, t = terms(S, amt, who, sheet), nm = S.raise.nm || roundName(S);
  if (rnd(S) < t.p) {
    S.cash += amt; const keep = 1 - t.dilution - t.pool; S.equity *= keep; for (const c of S.caps) c.p *= keep; S.caps.push({ n: `${nm}: ${WHO[who].name.toLowerCase()}`, p: t.dilution * 100, k: 'inv' }); if (t.pool) { const o = S.caps.find(c => c.k === 'pool'); if (o) o.p += t.pool * 100; else S.caps.push({ n: 'Shares set aside for staff', p: t.pool * 100, k: 'pool' }); }
    S.raised += amt; if (sheet === 'part') S.part = (S.part || 0) + amt; if (WHO[who].seat && amt >= 2e6) S.board.inv++; if (who === 'corp') { S.corp = 1; S.mods.push({ k: 'win', x: .96, m: 24 }); }
    S.rounds.push({ m: S.month, amt, post: t.post, nm, who }); R.notes.push({ good: 1, t: `${nm} closed: ${usd(amt)} at a ${usd(t.post)} valuation. You now own ${S.equity.toFixed(0)}%.${S.board.inv > S.board.you ? ' Investors now have more seats on the board than you do.' : ''}`, lesson: 'control' });
  } else R.notes.push({ bad: 1, t: `Investors passed. Four months of your attention went into it.${t.ready ? '' : ' Most of them could not invest in a company set up the way yours is.'}`, lesson: 'venture' });
  S.raise = null;
}

// ---- the stock market. Rules marked [S] come from the exchanges; the practical size, prices and costs are assumptions [M].
export const EXCH = {
  aim:    { name: 'AIM, London', arr: 1e7, fin: 1, cost: 8e5, fee: .06, year: 5e5, mult: .74, rule: 'No minimum size. You must keep an approved adviser, called a Nomad, for as long as you are listed.', url: 'https://www.londonstockexchange.com/raise-finance/equity/compare-markets-listing-equity', good: 'Open to small growing companies.', bad: 'Thin trading. A small seller can move your price.' },
  jse:    { name: 'JSE, Johannesburg', arr: 12e6, fin: 1, cost: 7e5, fee: .05, year: 45e4, mult: .7, rule: 'Simplified rules since January 2026. The smaller AltX board also needs an approved adviser and a plan its committee accepts.', url: 'https://www.ensafrica.com/news/detail/11269/jse-simplifies-listings-requirements', good: 'A home market that knows you.', bad: 'Few technology investors, and prices tend to be lower.' },
  lse:    { name: 'Main Market, London', arr: 3e7, fin: 3, cost: 25e5, fee: .05, year: 15e5, mult: .88, rule: 'Worth at least £30 million, with at least 10% of the shares in public hands.', url: 'https://www.londonstockexchange.com/raise-finance/equity/compare-markets-listing-equity', good: 'A global name without US lawsuits.', bad: 'Technology firms often get a lower price than in New York.' },
  nasdaq: { name: 'Nasdaq, New York', arr: 60e6, fin: 5, cost: 45e5, fee: .07, year: 35e5, mult: 1.15, rule: 'Several routes in. Under its profit-based rule, Nasdaq now asks for $15 million of shares in public hands.', url: 'https://ir.nasdaq.com/node/109446/pdf', good: 'The deepest pool of technology investors.', bad: 'Expensive, and small companies get ignored.' },
  nyse:   { name: 'New York Stock Exchange', arr: 90e6, fin: 6, cost: 5e6, fee: .065, year: 4e6, mult: 1.12, rule: 'At least 400 holders, 1.1 million public shares and $40 million of shares in public hands.', url: 'https://www.nyse.com/publicdocs/nyse/listing/NYSE_Initial_Listing_Standards_Summary.pdf', good: 'Prestige with large corporate buyers.', bad: 'The highest bar and the highest running cost.' },
};
export function ipoReady(S, k) {
  const e = EXCH[k], d = derive(S), yrs = S.cover.books ? (S.month - (S.cover.books === 1 ? 0 : S.cover.books)) / 12 : 0;
  return [
    { t: `${usd(e.arr)} a year in recurring revenue`, ok: d.arr >= e.arr, now: usd(d.arr) },
    { t: 'Growing at least 25% a year', ok: (d.growth ?? 0) >= .25, now: d.growth == null ? 'not known yet' : (d.growth * 100).toFixed(0) + '%' },
    { t: 'Two years of clean, checked accounts', ok: yrs >= 2, now: yrs ? `${Math.min(9, yrs).toFixed(1)} years` : 'no bookkeeper' },
    { t: `A finance team of ${e.fin}`, ok: S.team.finance >= e.fin, now: String(S.team.finance) },
    { t: 'Three independent directors', ok: S.board.ind >= 3, now: String(S.board.ind) },
    { t: 'A company form that can be listed', ok: vcReady(S), now: vcReady(S) ? 'yes' : 'not yet' },
    { t: 'Payment controls, reports and security in place', ok: !!(S.cover.controls && S.systems.metrics && S.systems.security), now: [S.cover.controls && 'controls', S.systems.metrics && 'reports', S.systems.security && 'security'].filter(Boolean).join(', ') || 'none' },
  ];
}
export const canList = (S, k) => ipoReady(S, k).every(x => x.ok);
export function startIPO(S, k, route = 'ipo') { const e = EXCH[k]; if (S.ipo || S.pub || !canList(S, k)) return 'no'; if (route === 'direct' && ARR(S) < 1e8) return 'small'; if (S.cash < e.cost) return 'cash'; S.cash -= e.cost * .5; S.ipo = { k, route, left: 9 }; return 'ok'; }
const capOf = S => { const d = derive(S); return Math.max(1e6, d.value * EXCH[S.pub?.k || S.ipo.k].mult * (S.pub?.mood ?? 1) + Math.max(0, d.worth.cash)); };
export function seat(S, n) { S.board.ind = clamp(S.board.ind + n, 0, 5); }
export const boardCost = S => S.board ? S.board.ind * 4500 : 0;
export function capitalStep(S, R) {
  if (S.raise && --S.raise.left <= 0) closeRound(S, R);
  const d = () => derive(S);
  // Investors with more seats than you, and a company that has stopped growing
  if (!S.pub && S.board.inv + S.board.ind > S.board.you && S.board.inv > 0 && S.rounds.length && S.month - S.rounds.at(-1).m > 18) { const g = d().growth ?? 1; if (g < .3) { if (!S.flags.boardwarn || S.month - S.flags.boardwarn > 24) { S.flags.boardwarn = S.month; R.notes.push({ bad: 1, t: 'The board says growth is too slow and asks who should be running this company in a year. They have the votes.', lesson: 'control' }); } else if (S.month - S.flags.boardwarn > 6 && rnd(S) < .05) { S.over = { type: 'fired', month: S.month, stake: d().stake }; return; } } }
  if (S.ipo) {
    if (econ(S).down && S.econ.told) { if (!S.ipo.wait) { S.ipo.wait = 1; R.notes.push({ bad: 1, t: 'The market for new listings has closed. Your bankers say "let us wait". The bills do not wait.', lesson: 'window' }); } S.cash -= EXCH[S.ipo.k].cost * .03; }
    else if (--S.ipo.left <= 0 && rnd(S) < .12) { // about 12% of 2,808 European filings were withdrawn [S: Helbing]
      S.cash -= EXCH[S.ipo.k].cost * .1; S.ipo = null; S.morale = Math.max(5, S.morale - 6); R.notes.push({ bad: 1, t: 'You pulled the listing. Big investors would only buy at a price you could not accept. The advisers keep their fees, and you may try again.', lesson: 'window' });
    } else if (S.ipo.left <= 0) {
      const e = EXCH[S.ipo.k], fair = capOf(S), direct = S.ipo.route === 'direct', pop = direct ? 0 : clamp(.19 + norm(S) * .16, -.12, .7), pre = fair / (1 + pop); S.cash -= e.cost * .5; let raised = 0;
      if (!direct) { raised = pre * .16; const keep = 1 - raised / (pre + raised); S.equity *= keep; for (const c of S.caps) c.p *= keep; S.caps.push({ n: 'Public shareholders', p: (1 - keep) * 100, k: 'pub' }); S.cash += raised * (1 - e.fee); S.raised = 0; S.part = 0; }
      S.pub = { k: S.ipo.k, m: S.month, mood: 1, open: fair + raised, start: pre + raised, guide: 'mid', lock: direct ? 0 : 6, q: 0, last: ARR(S), hist: [], left: raised * pop }; S.ipo = null; S.board.you = Math.min(S.board.you, 2); S.rep = Math.min(100, S.rep + 12);
      R.notes.push({ good: 1, t: direct ? `Webber is trading on ${e.name}, worth ${usd(fair)}. You raised no new money and gave nothing away on the price.` : `Webber is listed on ${e.name}. You raised ${usd(raised)}. ${pop > .02 ? `The shares rose ${(pop * 100).toFixed(0)}% on the first day, which means you sold ${usd(raised * pop)} too cheaply` : 'The shares did not rise on the first day, and the papers call it a flop'}.`, lesson: 'pop' }); R.ipo = 1;
    }
  }
  if (S.pub) {
    const P = S.pub, e = EXCH[P.k]; P.lock = Math.max(0, P.lock - 1);
    if ((S.month - P.m) % 3 === 0 && S.month > P.m) {
      const g = ARR(S) / Math.max(1, P.last) - 1, ask = { low: .02, mid: .055, high: .1 }[P.guide], beat = g >= ask; P.last = ARR(S); P.mood = clamp(P.mood * (beat ? 1 + { low: .02, mid: .05, high: .09 }[P.guide] : 1 - { low: .1, mid: .17, high: .26 }[P.guide]) * (1 + norm(S) * .05) + (1 - P.mood) * .06, .3, 1.9); P.miss = beat ? 0 : (P.miss || 0) + 1;
      R.notes.push({ bad: beat ? 0 : 1, good: beat ? 1 : 0, t: beat ? `Quarterly results beat your promise. Webber is worth ${usd(capOf(S))} on the market.` : `You promised ${(ask * 100).toFixed(0)}% growth this quarter and delivered ${(g * 100).toFixed(0)}%. The market now values Webber at ${usd(capOf(S))}.`, lesson: 'guidance' });
      if (P.miss >= 4 && S.equity < 50 && rnd(S) < .3) { S.over = { type: 'fired', month: S.month, stake: capOf(S) * S.equity / 100, pub: 1 }; return; }
    }
    P.hist.push(Math.round(capOf(S))); if (P.hist.length > 60) P.hist.shift();
  }
}
export const market = S => S.pub ? capOf(S) : 0;
export function sellShares(S) { const P = S.pub; if (!P || P.lock || P.sold === S.month) return 0; const x = Math.min(2, S.equity * .06), got = capOf(S) * x / 100; S.equity -= x; const pub = S.caps.find(c => c.k === 'pub') || (S.caps.push({ n: 'Public shareholders', p: 0, k: 'pub' }), S.caps.at(-1)); pub.p += x; S.cashout = (S.cashout || 0) + got; P.sold = S.month; if (P.sellQ && S.month - P.sellQ < 6) P.mood *= .96; P.sellQ = S.month; return got; }
export const pubCost = S => (S.pub ? EXCH[S.pub.k].year / 12 : 0);
// everyone else who owns shares. Whatever nobody has claimed belongs to a co-founder or early backers.
export const others = S => { const t = S.caps.reduce((n, c) => n + c.p, 0), room = 100 - S.equity, miss = room - t; if (room < .05) return []; if (miss < -.05) return S.caps.map(c => ({ ...c, p: c.p * room / t })); return miss > .4 ? [{ n: S.duo ? 'Co-founder' : 'Early backers and others', p: miss, k: 'co' }, ...S.caps] : S.caps; };
export function toStaff(S, v) { const keep = 1 - v / 100; S.equity *= keep; for (const c of S.caps) c.p *= keep; const o = S.caps.find(c => c.k === 'pool'); if (o) o.p += v; else S.caps.push({ n: 'Shares set aside for staff', p: v, k: 'pool' }); }
