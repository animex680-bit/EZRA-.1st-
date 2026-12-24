// The parts of business that happen to you: the economy, rivals, the tax office, lawsuits, fraud, illness, bad luck.
// [S] = from a cited source, [M] = modelling assumption. Sources are listed in content/lessons.js.
import { rnd, norm, clamp, usd, headcount, MRR, payroll, svcMRR } from './engine.js';
import { NICHES, ROLES } from './data.js';
import { hot } from './services.js';
import { valueBiz } from './capital.js';

export const COVER = {
  entity:   { name: 'Limited company', once: 600, blurb: 'Separates your money from the company\'s. Mid-size and large buyers will not sign with a private person.', gone: 'You and the business are the same thing. A claim against it is a claim against you.' },
  contract: { name: 'Contract written by a lawyer', once: 2500, blurb: 'Scope, change orders, payment dates, who owns what, and how either side leaves.', gone: 'You work on emails and trust. Extra work is hard to bill and disputes are expensive.' },
  books:    { name: 'Bookkeeper and monthly accounts', month: S => 350 + MRR(S) * .002, blurb: 'You see your real profit and what you owe in tax before it is due.', gone: 'Tax bills arrive as a surprise, with penalties. A buyer of the company will pay less.' },
  insurance:{ name: 'Business insurance', month: S => 180 + payroll(S) * .012, blurb: 'Pays most of a claim or a data breach. Larger buyers ask for the certificate.', gone: 'You pay every claim in full.' },
  controls: { name: 'Two people approve every payment', month: S => 60, stage: 2, blurb: 'Nobody can both create a supplier and pay it. Cheap, slightly annoying, and it stops most theft.', gone: 'One trusted person can empty the account.' },
};
export const coverCost = S => Object.keys(COVER).reduce((n, k) => n + (S.cover[k] && COVER[k].month ? COVER[k].month(S) : 0), 0);

export const RIVALS = ['Flowbright', 'Taskwell', 'Autopilot Partners', 'Relay & Co', 'Northstack', 'Opsmith', 'Bayline', 'Siteworks AI', 'Cartpilot', 'Ledger & Lane'];
export function initRisk(S) {
  // US since 1945: growth lasted 64 months on average, recessions 10 [S: NBER]
  S.econ = { up: true, left: 8 + Math.round(rnd(S) * 92), told: true };
  S.rivals = {}; Object.keys(NICHES).forEach((n, i) => { const h = hot(S.truth[n]); S.rivals[n] = { name: RIVALS[i], heat: clamp(.12 + rnd(S) * .4 + (h - 1) * .22, .08, .8) }; });
  S.tides = {}; for (const n in NICHES) S.tides[n] = +clamp(Math.exp(norm(S) * .55 - .2), .22, 2.2).toFixed(3); // how ready each market is for a product. Nobody can see this directly.
  S.cover = { entity: 0, contract: 0, books: 0, insurance: 0, controls: 0 }; S.taxDue = 0; S.drawn = 0; S.sale = null;
}
export const econ = S => S.econ?.up === false ? { win: .7, leads: .76, churn: 1.4, late: 1.35, raise: -.22, fail: 2.4, value: .72, down: true } : { win: 1, leads: 1, churn: 1, late: 1, raise: 0, fail: 1, value: 1, down: false };
export const edge = (S, n) => Math.min(.8, (S.cases[n] || 0) / 16 + S.known[n] * .03 + (S.systems.security ? .1 : 0));
export const rivalF = (S, n) => 1 - .42 * (S.rivals?.[n]?.heat ?? 0) * (1 - edge(S, n));
export const tide = S => { const v = S.verticals.length ? S.verticals : [S.offer.niche]; return v.reduce((a, n) => a + (S.tides?.[n] ?? 1), 0) / v.length; };
export const coverF = S => (S.offer.size === 'small' ? 1 : (S.cover.entity ? 1 : .35) * (S.cover.insurance ? 1 : .72)) * (S.cover.contract || S.month < 6 ? 1 : .96);

const bump = (S, k, x, m) => S.mods.push({ k, x, m });
// A build is quoted from an estimate, and estimates are wrong. Large IT projects ran 27% over on average, and one in six ran 200% over [S: Flyvbjerg & Budzier].
export function overrun(S, size) {
  const tail = { small: .09, mid: .14, ent: .167 }[size] * (S.systems.playbook ? .6 : 1);
  return rnd(S) < tail ? 2 + rnd(S) * 2 : Math.max(1, .92 + rnd(S) * .42);
}

export function shocks(S, R, H) {
  const bad = (t, l) => R.notes.push({ bad: 1, t, lesson: l }), info = t => R.notes.push({ t }), E = S.econ, hit = (cost, why) => { S.cash -= cost; R.shock = (R.shock || 0) + cost; };
  const roll = p => rnd(S) < p, m = MRR(S), n = S.clients.filter(c => c.live).length, scale = Math.max(1, Math.pow(Math.max(m, 4000) / 8000, .7)), day1 = S.month <= 3;
  // economy
  if (--E.left <= 0) { E.up = !E.up; E.left = E.up ? 18 + Math.round(rnd(S) * 92) : 6 + Math.round(rnd(S) * 8); E.told = false; E.since = S.month; }
  if (!E.told && S.month - E.since >= 2) { E.told = true; if (E.up) S.flags.slump = S.month; E.up ? info('The economy is growing again. Buyers are starting to say yes.') : bad('It is official: the economy is in a recession. Buyers delay, clients cut costs and some will fail. Recessions have lasted about ten months on average.', 'endure'); }
  else if (!E.told && !E.up && S.month - E.since === 1) info('Two buyers said the same thing this month: "Let us wait and see."');
  // rivals
  const rv = S.rivals[S.offer.niche]; for (const k in S.rivals) S.rivals[k].heat = clamp(S.rivals[k].heat + .0028 + Math.min(.006, (S.cases[k] || 0) * .0005) - (E.up ? 0 : .012), .05, .92);
  if (!day1 && roll(.022 * rv.heat)) { bump(S, 'win', .78, 5); bad(`${rv.name} cut its prices by a third to win your market. Expect harder deals for about five months.`, 'position'); }
  else if (!day1 && H > 3 && roll(.02 * rv.heat)) { const r = S.team.builder ? 'builder' : S.team.seller ? 'seller' : null; if (r) { S.team[r]--; S.ramp[r] = Math.min(S.ramp[r], S.team[r]); S.morale -= 5; bad(`${rv.name} hired one of your ${ROLES[r].plural.toLowerCase()} for more money.`, 'scorecard'); } }
  // a tool Webber is built on changes under it
  if (n > 1 && roll(.022)) { bump(S, 'maint', S.systems.monitor ? 1.25 : 1.6, 2); bad(`A tool your automations depend on changed without warning. Running every client takes more work for two months.${S.systems.monitor ? ' Your alerts caught it early.' : ''}`, 'constraint'); }
  // a client goes under
  for (const c of [...S.clients]) if (c.live && c.monthly && roll(.0022 * econ(S).fail * (c.size === 'small' ? 1.4 : c.size === 'ent' ? .3 : .8))) { S.clients.splice(S.clients.indexOf(c), 1); S.links = S.links.filter(l => l[0] !== c.id && l[1] !== c.id); const owed = c.monthly * 1.5; S.ar = Math.max(0, S.ar - owed); R.churned.push({ name: c.name, mrr: c.monthly, why: 'They went out of business and still owed you money.' }); R.failMrr = (R.failMrr || 0) + c.monthly; }
  // disputes
  if (n && !day1 && roll(.004 + Math.min(.02, S.clients.length * .0004))) { let k = (4000 + rnd(S) * 14000) * scale; const why = []; if (S.cover.contract) { k *= .35; } else why.push('you had no proper contract'); if (S.cover.insurance) k = Math.min(k, 2500 * scale ** .5 + k * .15); else why.push('you were not insured'); if (S.legal === 'group') k *= .65; if (!S.cover.entity) { k *= 1.3; why.push('there was no company between them and you'); } hit(k); S.energy = clamp(S.energy - 8, 0, 100); bad(`A client blamed you for a costly mistake and threatened to sue. It cost you ${usd(k)}${why.length ? ` because ${why.join(' and ')}` : ', and your contract and insurance kept it that low'}.`, 'contract'); }
  // data breach
  if (S.stage >= 2 && n > 2 && roll(.0045 * (S.systems.security ? .35 : 1) * Math.min(2.5, scale ** .5))) { let k = (9000 + rnd(S) * 22000) * scale; if (S.cover.insurance) k *= .4; hit(k); S.rep = Math.max(3, S.rep - 14); bump(S, 'churn', 1.7, 4); bump(S, 'win', .75, 5); bad(`Someone got into a system you run and client data leaked. It cost ${usd(k)}, clients are leaving faster, and every new buyer asks about it.`, 'breach'); }
  // theft from inside. Median loss at organisations under 100 staff: $126,000 [S: ACFE 2026]
  if (H >= 7 && roll(.007 * (S.cover.controls ? .12 : 1))) { const k = Math.min(126000 * (.4 + rnd(S) * 1.2), payroll(S) * 1.8); hit(k); S.morale = Math.max(5, S.morale - 10); bad(`Someone you trusted had been paying invoices to a company they owned. ${usd(k)} is gone.${S.cover.controls ? '' : ' One person could create a supplier and pay it.'}`, 'fraud'); }
  // you are one person
  if (roll(S.energy < 45 ? .04 : .011)) { bump(S, 'founder', .45, 1); bad(`You were ill for two weeks. ${H > 5 && S.systems.metrics ? 'The team kept most of it moving.' : 'Almost nothing moved without you.'}`, 'leverage'); }
  // a co-founder leaves
  if (S.duo && S.month > 5 && roll(.009 + (S.cash < 0 ? .03 : 0))) { S.duo = null; S.maxBlocks = 10; let u = Object.values(S.blocks).reduce((a, b) => a + b, 0); for (const k of ['build', 'deliver', 'research', 'sell', 'lead']) while (u > 10 && S.blocks[k] > 0) { S.blocks[k]--; u--; } S.draw = Math.max(2500, S.draw / 2); S.morale = Math.max(5, S.morale - 10); if (S.vest) { const back = 50 * Math.max(0, 1 - S.month / 48) * (S.equity / 50); S.equity += back; bad(`Your co-founder left. Their shares were earned over four years, so ${back.toFixed(0)}% of the company came back to you.`, 'cofounders'); } else bad('Your co-founder left, and kept their half of the company. Nothing in writing said they had to stay to earn it.', 'cofounders'); }
}

// profit is taxed when it is made but paid every quarter, so the bank balance flatters you in between
export function taxes(S, profit, R) {
  S.taxPool += profit; if (S.taxPool > 0) { S.taxDue += S.taxPool * .21; S.taxPool = 0; }
  if (S.month % 3 || S.taxDue < 1) return 0; const pen = S.cover.books ? 0 : S.taxDue * .08, t = S.taxDue + pen; S.taxDue = 0;
  if (t > 400) R.notes.push({ bad: S.cover.books ? 0 : 1, t: S.cover.books ? `Quarterly tax paid: ${usd(t)}. You had seen it coming.` : `A tax bill for ${usd(t)} arrived, including ${usd(pen)} in penalties. Part of the money in your account was never yours.`, lesson: 'taxes' }); return t;
}

// ---- selling the company
export function worth(S, d) { // d = derive() basics
  const l12 = S.hist.slice(-12), full = l12.length ? 12 / l12.length : 0, P = l12.reduce((a, h) => a + h.profit, 0) * full + S.draw * 12, sw = (S.sw.mrr + S.sw.links * 25) * 12, svc = svcMRR(S) * 12, sh = sw + svc > 0 ? svc / (sw + svc) : 1;
  const F = [];
  if (S.team.manager < 1 || S.blocks.sell + S.blocks.deliver > 4) F.push(['It depends on you personally', .68]);
  if (d.top > .25) F.push(['One client is over a quarter of income', .82]);
  if (!S.cover.books) F.push(['No proper accounts', .75]); if (Object.keys(S.systems).length < 4) F.push(['Few written systems', .88]); if (S.econ?.up === false) F.push(['Recession', .72]);
  if (S.corp) F.push(['A big shareholder scares off its rivals', .9]);
  return { ...valueBiz({ profit: Math.max(0, P * sh), svc, sw, growth: d.growth ?? .2, nrr: d.nrr ?? 1, F }), profit: P, svc, sw, cash: Math.round(S.cash - S.debt - (S.taxDue || 0)) };
}
export function saleStep(S, R, value) {
  if (!S.sale) return; if (S.sale.offer) { if (--S.sale.ttl <= 0) { S.sale = null; R.notes.push({ t: 'The offer for Webber expired.' }); } return; }
  if (--S.sale.left > 0) return;
  if (value < 40000 || rnd(S) > .58) { S.sale = null; R.notes.push({ bad: 1, t: 'No buyer signed. Six months of meetings, and you are back where you started.', lesson: 'earnout' }); return; }
  const price = value * (.75 + rnd(S) * .4), earn = value > 1e6 ? .25 : .15; S.sale = { offer: Math.round(price), earn, ttl: 3 }; R.notes.push({ good: 1, t: `Someone wants to buy Webber for ${usd(price)}. Read the terms on the Money page. You have two months to answer.` });
}
// What the founder really walks away with. A buyer pays for the business; cash left in the bank comes on top and debts come off. Investors get their money back or their share, whichever is larger.
export function payout(S, price, earn, paid) {
  const got = price * (1 - earn) + price * earn * paid, net = Math.max(0, got + S.cash - S.debt - (S.taxDue || 0)), sh = S.duo ? 0 : 1 - S.equity / 100, part = Math.min(net, S.part || 0), inv = S.raised > 0 ? Math.min(net, Math.max(S.raised, part + (net - part) * sh)) : 0;
  return { got, net, inv, you: S.raised > 0 && !S.duo ? net - inv : net * S.equity / 100 };
}
export function acceptSale(S) { const o = S.sale.offer, e = S.sale.earn, paid = rnd(S) < .46 ? 0 : rnd(S) * .75, p = payout(S, o, e, paid); S.over = { type: 'sold', month: S.month, price: o, earn: e, paid, ...p }; S.sale = null; }
