// The legal shape of the company, the shape of the team, and where it grows next.
import { rnd, clamp, usd, ARR, headcount, belief, vertCost } from './engine.js';
import { NICHES, PROBLEMS } from './data.js';
import { edge } from './risk.js';
export const COUNTRIES = {
  us: { name: 'United States', none: 'Sole proprietor', ltd: 'LLC', ccorp: 'Delaware C-corporation', group: 'Holding company and subsidiaries' },
  uk: { name: 'United Kingdom', none: 'Sole trader', ltd: 'Private limited company (Ltd)', ccorp: 'Ltd ready for investors', group: 'Holding company and subsidiaries', home: 1 },
  za: { name: 'South Africa', none: 'Sole proprietor', ltd: 'Private company (Pty) Ltd', ccorp: 'Foreign parent above the (Pty) Ltd, a "flip"', group: 'Holding company and subsidiaries', note: 'Putting a foreign company on top of a South African one is a share swap that needs exchange-control approval, and moving software or patents out can trigger tax. Get advice before any investor signs.' },
  eu: { name: 'European Union', none: 'Self-employed', ltd: 'Limited company (GmbH, BV, SAS and so on)', ccorp: 'Limited company with investor terms', group: 'Holding company and subsidiaries', home: 1 },
  other: { name: 'Somewhere else', none: 'Self-employed', ltd: 'Limited company', ccorp: 'Foreign parent above your company, a "flip"', group: 'Holding company and subsidiaries', note: 'Rules differ in every country. Ask a local lawyer and accountant before you copy a structure from the internet.' },
};
export const FORMS = {
  none:  { good: ['Free and instant', 'Least paperwork'], bad: ['You are personally liable for everything', 'Bigger companies will not sign with you', 'Nothing to sell to an investor'], fit: 'Testing an idea with a few small clients' },
  ltd:   { good: ['Debts and claims stop at the company', 'Bigger clients will sign', 'Easy to run'], bad: ['Accounts and filings every year', 'In some countries venture investors want another form'], fit: 'A profitable company you own yourself', cost: 600 },
  ccorp: { good: ['The form venture investors expect', 'Clean share classes and staff options', 'Needed for most US listings'], bad: ['More legal work and cost', 'Late conversions are slow and can cost tax', 'Profit can be taxed twice when paid out'], fit: 'You plan to raise from venture funds', cost: 3500, stage: 1 },
  group: { good: ['One subsidiary can fail without sinking the rest', 'Each country gets its own company', 'You can sell one part and keep the others'], bad: ['Several sets of accounts, every year', 'Pointless while you are small', 'Moving software between companies has tax rules'], fit: 'Several countries, products or acquisitions', cost: 12000, month: 1500, stage: 3 },
};
export const formCost = (S, f) => f === 'ltd' ? 600 : f === 'ccorp' ? Math.round(3500 + (S.month > 24 ? ARR(S) * .008 : 0)) : f === 'group' ? Math.round(12000 + ARR(S) * .004) : 0;
// investors hold shares in the form you have, so they will not let you return to a smaller one
export const goesBack = (S, f) => (S.raised > 0 || !!S.pub) && Object.keys(FORMS).indexOf(f) < Object.keys(FORMS).indexOf(S.legal);
export function setForm(S, f) { const c = formCost(S, f); if (FORMS[f].stage > S.stage) return 'locked'; if (goesBack(S, f)) return 'investors'; if (S.cash < c) return 'cash'; S.cash -= c; S.legal = f; if (f !== 'none') S.cover.entity ||= S.month || 1; return 'ok'; }
export const vcReady = S => ['ccorp', 'group'].includes(S.legal) || (COUNTRIES[S.country]?.home && S.legal === 'ltd');

// ---- the shape of the team
export const ORGS = {
  flat:       { name: 'Everyone reports to you', best: '1 to 8 people', good: 'Fast. No meetings about meetings.', bad: 'You become the queue. Falls apart somewhere around ten people.' },
  functional: { name: 'By skill', best: '8 to 80 people, one or two services', good: 'Specialists learn from each other, and costs stay low.', bad: 'Every client job crosses three departments, and nobody owns the result.' },
  pods:       { name: 'Small mixed teams', best: '15 to 200 people, several services', good: 'One team sells, builds and looks after its own clients.', bad: 'The same work is invented twice, and experts get lonely.' },
  divisions:  { name: 'By market', best: '80 or more people, two or more industries or countries', good: 'Each market gets leaders who understand it.', bad: 'Expensive. Divisions compete with each other for budget.' },
};
export function orgFit(S, k = S.org) {
  const h = headcount(S), n = 1 + Object.keys(S.lines || {}).length, v = Math.max(1, S.verticals.length) + Object.keys(S.rOpen || {}).length; if (h < 2) return 1;
  return { flat: h <= 8 ? 1 : Math.max(.7, 1 - (h - 8) * .012), functional: (h < 8 ? .9 : h <= 80 ? 1 : Math.max(.82, 1 - (h - 80) * .0012)) - .025 * Math.max(0, n - 2), pods: (h < 15 ? .86 : h <= 200 ? .95 : .92) + .02 * Math.min(4, n - 1), divisions: (h < 80 ? .78 : .96) + (v > 1 ? .025 * Math.min(3, v - 1) : -.06) }[k];
}
export const bestOrg = S => Object.keys(ORGS).sort((a, b) => orgFit(S, b) - orgFit(S, a))[0];
export function setOrg(S, k) { if (k === S.org) return; S.org = k; if (headcount(S) > 3) { S.mods.push({ k: 'work', x: 1.12, m: 2 }); S.morale = Math.max(5, S.morale - 4); } }

// ---- new places
export const REGIONS = {
  us:     { name: 'United States', size: .6, cost: 1.4, months: 9, law: 'Privacy and AI rules differ by state. Buyers expect a US company to sign with and someone awake in their hours.' },
  uk:     { name: 'United Kingdom', size: .2, cost: .9, months: 6, law: 'UK GDPR. Before cold calling, screen numbers against the official do-not-call lists.' },
  eu:     { name: 'European Union', size: .45, cost: 1.3, months: 9, law: 'GDPR everywhere, 24 languages, and cold-call rules that change at every border. Start with one country.' },
  africa: { name: 'Southern Africa', size: .08, cost: .5, months: 6, law: 'POPIA in South Africa. Exchange control affects how money moves in and out.' },
  gulf:   { name: 'Gulf states', size: .11, cost: 1.1, months: 9, law: 'Government-linked buyers, strict rules on where data sits, and relationships come before price.' },
  anz:    { name: 'Australia and New Zealand', size: .1, cost: .9, months: 6, law: 'English-speaking and quick to adopt. The distance and the hours are the hard part.' },
};
export const regionCost = (S, k) => Math.round(Math.max(150000, ARR(S) * .05) * REGIONS[k].cost * (.5 + .5 * S.costMult) * (S.legal === 'group' ? 1 : 1.4) / 1000) * 1000;
// The bill does not stop at the opening: people on the ground, an entity, local advice. [M] about four people at first, then 6% of yearly income
export const regionRun = (S, k) => Math.round(Math.max(18000, ARR(S) * .06 / 12) * REGIONS[k].cost * (.5 + .5 * S.costMult) / 100) * 100;
export const abroadCost = S => Object.keys(S.rOpen || {}).reduce((n, k) => n + regionRun(S, k), 0);
export function closeRegion(S, k) { if (S.rOpen?.[k] == null) return false; S.cash -= regionRun(S, k) * 3; delete S.rOpen[k]; delete S.rFit[k]; S.morale = Math.max(5, S.morale - 5); return true; }
export function openRegion(S, k) { const c = regionCost(S, k); if (S.rProg || S.rOpen?.[k] || S.cash < c) return false; S.cash -= c; S.rProg = { k, left: REGIONS[k].months }; return true; }
export const regionF = S => 1 + Object.entries(S.rOpen || {}).reduce((n, [k, m]) => n + REGIONS[k].size * (S.rFit?.[k] ?? 1) * clamp((S.month - m) / 48, .05, 1), 0); // results usually take two to three years [S: ICONIQ]
export function shapeStep(S, R) {
  if (S.rProg && --S.rProg.left <= 0) { const k = S.rProg.k; S.rProg = null; (S.rOpen ||= {})[k] = S.month; (S.rFit ||= {})[k] = +(.1 + rnd(S) * rnd(S) * 1.2).toFixed(2); R.notes.push({ good: 1, t: `You are open in ${REGIONS[k].name}. Expect two to three years before you know if it worked.`, lesson: 'abroad' }); }
  for (const k in S.rOpen || {}) if (S.month - S.rOpen[k] === 18) R.notes.push(S.rFit[k] < .5 ? { bad: 1, t: `${REGIONS[k].name} is not working. The local rivals know the buyers, and your best story is from another country. It costs ${usd(regionRun(S, k))} a month to stay. You can close it on the Grow page.`, lesson: 'abroad' } : { good: 1, t: `${REGIONS[k].name} is working. Buyers there now have local names to call.`, lesson: 'abroad' });
}

// ---- which industry next? Everything here is what the player could reasonably estimate, not the hidden truth.
export function plan(S, n) {
  const N = NICHES[n], lines = [S.offer.problem, ...Object.keys(S.lines || {})], prod = S.stage >= 4 && S.product.started;
  const best = lines.map(p => { const b = belief(S, n, p); return { p, lo: b.lo, hi: b.hi, v: PROBLEMS[p].value * (b.lo + b.hi) / 2 }; }).sort((a, b) => b.v - a.v)[0];
  const top = Object.keys(PROBLEMS).filter(p => PROBLEMS[p].from <= S.stage).map(p => { const b = belief(S, n, p); return { p, v: PROBLEMS[p].value * (b.lo + b.hi) / 2 }; }).sort((a, b) => b.v - a.v)[0];
  const start = prod ? 4 : Math.max(1, Math.round((S.known[n] < 2 ? 2 : 0) + N.cycle * 1.5)), full = prod ? 36 : Math.round(6 + N.cycle * 6 - edge(S, n) * 4), cost = prod ? vertCost(S) : Math.round((S.known[n] < 2 ? 900 : 200) + (N.compliance === 2 && !S.systems.security ? 9000 : 0));
  const fit = (best.lo + best.hi) / 2, link = N.network * (S.clients.some(c => NICHES[c.niche].network > .8) ? 1.1 : .8), rival = S.rivals[n].heat * (1 - edge(S, n));
  const reward = prod ? [6.2e6 * .35 * (.6 + .5 * best.lo), 6.2e6 * (.6 + .5 * best.hi)] : [10, 25].map((c, i) => c * PROBLEMS[best.p].value * [best.lo, best.hi][i] * .22);
  const score = clamp(fit / 1.5, 0, 1) * 45 + clamp(1 - rival, 0, 1) * 20 + clamp(link, 0, 1.1) * 15 + clamp(1.6 - N.cycle, 0, 1) * 10 + (N.compliance === 2 && !S.systems.security ? 0 : 10);
  return { n, best, top, start, full, cost, fit, rival, reward, score, prod, sure: belief(S, n, best.p).conf };
}
export const plans = S => Object.keys(NICHES).map(n => plan(S, n)).sort((a, b) => b.score - a.score);
