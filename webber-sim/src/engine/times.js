// The world moves while you build. Seven of these changes happen in each game, in a random order, and nobody tells you which.
// real = something already happening or law today. The others are plausible, not predictions [M].
import { rnd, clamp, usd } from './engine.js';
import { PROBLEMS } from './services.js';
export const WAVES = {
  einvoice: { name: 'Governments make electronic invoices compulsory', real: 'Already law in Belgium since January 2026. France started in September 2026, Germany phases it in, and the EU rule for cross-border sales starts in July 2030.', url: 'https://www.spscommerce.com/community/articles/e-invoicing-mandates-in-europe-the-2026-business-guide', hint: 'Two clients ask if you can handle "structured invoices". You nod and look it up afterwards.', up: { invoices: 1.35, edi: 1.3, compliance: 1.2, collections: 1.15 }, later: { invoices: .62 }, t: 'Every company needs it at once, so invoice work booms for about three years. After that the invoices arrive as clean data, and reading them is worth much less.' },
  cheapai: { name: 'Everyday AI does the simple jobs', real: 'Under way now.', hint: 'A client shows you something they built themselves on a Sunday afternoon. It half works.', up: { agents: 1.3, documents: 1.1 }, down: { reviews: .6, crm: .62, expenses: .62, reporting: .7, collections: .74 }, t: 'Owners now do simple automations themselves. Small, single-step services lose value. Work that crosses several systems gains.' },
  platform: { name: 'A big software company gives your main service away', hint: 'The tool most of your clients use announces a "smart new feature". The demo looks familiar.', main: .58, t: 'What you charge for is now a free button in a tool they already pay for. What it cannot do is work across the other nine tools they use.' },
  voice: { name: 'AI phone agents sound like people', real: 'Under way now.', hint: 'You call a competitor to check their prices, and it takes you two minutes to notice you are talking to software.', up: { calls: 1.35, bookings: 1.15 }, later: { calls: .7 }, t: 'Demand for phone answering jumps, and so does the number of firms selling it. Expect good years, then price pressure.' },
  aiprice: { name: 'AI models become ten times cheaper', hint: 'Your AI bill falls for the third month running. So does everyone else\'s.', infra: { ai: .4 }, heat: .1, t: 'Your AI costs drop by more than half. So does the cost of starting a company like yours, and new rivals appear in every market.' },
  airules: { name: 'New rules on how companies may use AI', real: 'The EU AI Act has been in force since 2024. Its strictest rules, for high-risk uses, were moved to December 2027 and August 2028.', url: 'https://www.consilium.europa.eu/en/policies/artificial-intelligence-act/timeline-artificial-intelligence/', hint: 'A buyer\'s legal team sends a 40-question form about how your AI makes decisions.', up: { compliance: 1.4 }, gate: 1, t: 'Buyers must prove their suppliers\' AI is safe. Firms with a security certificate win deals that others can no longer enter.' },
  agents: { name: 'Clients ask for AI workers, not automations', hint: 'A prospect says: "I do not want a workflow. I want something that just does the job."', up: { agents: 1.55, edi: 1.1 }, down: { leads: .74, support: .74, bookings: .8 }, t: 'Buyers now want a whole job done, with a person approving the risky steps. Single-task services look old.' },
  hacks: { name: 'A wave of break-ins through small suppliers', hint: 'A company you have heard of was hacked through its cleaning contractor.', up: { compliance: 1.2 }, gate: 1, t: 'Every serious buyer now checks its suppliers. Without a security certificate you lose deals you would have won last year.' },
  cloudup: { name: 'Your cloud provider raises its prices', hint: 'An email from your hosting company starts with the words "To keep serving you better".', infra: { run: 1.35, data: 1.3 }, t: 'Servers and databases cost about a third more. Firms that pass on none of it lose margin. Moving away takes months.' },
  talent: { name: 'Good technical people get scarce', hint: 'Your best candidate had four offers.', pay: 1.1, t: 'Salaries rise about 10% across the board. Keeping people is now cheaper than replacing them.' },
  standard: { name: 'Your industry agrees on one data format', hint: 'Five rivals and two giants sign a boring press release about a shared standard.', down: { orders: .7, edi: .74 }, conn: 6, up: { supplier: 1.25 }, t: 'Plain connections between companies get easy, so they earn less. What you do with the data once it flows is worth more.' },
  sensors: { name: 'Machines arrive with sensors built in', hint: 'A factory client mentions that the new line "emails us when it is unhappy".', up: { care: 1.45, forecast: 1.2, stock: 1.1 }, t: 'The data for predicting breakdowns is suddenly free. Firms that can use it are in demand.' },
  aibuyers: { name: 'Buyers send an AI to do their shopping', hint: 'Your website traffic falls while enquiries stay the same. Something is reading you that is not a person.', up: { reviews: 1.45, crm: 1.1 }, leads: .82, t: 'AI assistants now shortlist suppliers from public proof: reviews, prices, case studies. Cold email and adverts reach fewer people.' },
};
export function initTimes(S, fresh = true) {
  const ks = Object.keys(WAVES).map(k => [rnd(S), k]).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, 7); let m = S.month + 9 + Math.round(rnd(S) * 8);
  S.times = { waves: ks.map(k => { const w = { k, at: m, s: 0 }; m += 13 + Math.round(rnd(S) * 9); return w; }), tech: {}, goal: {}, since: {}, infra: {}, pay: 1 };
  for (const p in PROBLEMS) { S.times.tech[p] = 1; S.times.since[p] = S.month; }
}
export const age = (S, p) => S.month - (S.times?.since[p] ?? S.month);
export const fresh = (S, p) => age(S, p) <= 18 ? 1 : Math.max(.62, 1 - .007 * (age(S, p) - 18));
// what is left of a service's worth: how the market moved, times how out of date your version is
export const holds = (S, p) => S.times ? (S.times.tech[p] ?? 1) * fresh(S, p) : 1;
export const renewCost = (S, p) => Math.round(PROBLEMS[p].dp * 420 * S.costMult * (1 + .05 * Math.min(40, S.clients.filter(c => c.problem === p || c.more?.includes(p)).length)) / 100) * 100;
export function renew(S, p) { const c = renewCost(S, p); if (S.cash < c) return 'cash'; S.cash -= c; S.times.since[p] = S.month; const t = S.times.tech[p]; if (t < 1) { S.times.tech[p] = 1 - (1 - t) * .4; S.times.goal[p] = Math.max(S.times.goal[p] ?? 0, S.times.tech[p]); } S.mods.push({ k: 'work', x: 1.08, m: 2 }); return 'ok'; }
export const holdWord = v => v > 1.08 ? 'In demand' : v > .93 ? 'Holding up' : v > .8 ? 'Getting old' : v > .66 ? 'Losing value' : 'Nearly worthless';
export function timesStep(S, R) {
  const T = S.times; if (!T) return;
  for (const w of T.waves) {
    const W = WAVES[w.k];
    if (w.s === 0 && S.month >= w.at - 3) { w.s = 1; R.notes.push({ t: W.hint, times: 1 }); }
    if (w.s === 1 && S.month >= w.at) {
      w.s = 2; w.on = S.month; const g = (p, x) => T.goal[p] = clamp((T.goal[p] ?? T.tech[p]) * x, .35, 1.8);
      for (const p in W.up || {}) g(p, W.up[p]); for (const p in W.down || {}) g(p, W.down[p]); if (W.main) { w.p = S.offer.problem; g(w.p, W.main); }
      for (const k in W.infra || {}) T.infra[k] = (T.infra[k] ?? 1) * W.infra[k]; if (W.pay) T.pay *= W.pay; if (W.heat) for (const n in S.rivals) S.rivals[n].heat = Math.min(.92, S.rivals[n].heat + W.heat);
      if (W.gate && !S.systems.security) S.mods.push({ k: 'win', x: .85, m: 14 }); if (W.leads) S.mods.push({ k: 'leads', x: W.leads, m: 16 }); if (W.conn && S.product.started) S.product.connectors += W.conn;
      R.notes.push({ bad: W.main || W.down || W.gate || W.pay || W.leads ? 1 : 0, good: 0, t: `${W.name}${W.main ? ` (${low(PROBLEMS[w.p].name)})` : ''}. ${W.t}`, lesson: 'moving', times: 2, k: w.k }); R.wave = w.k;
    }
    if (w.s === 2 && W.later && S.month - w.on === 36) { w.s = 3; for (const p in W.later) T.goal[p] = clamp((T.goal[p] ?? 1) * W.later[p], .35, 1.8); R.notes.push({ bad: 1, t: `The boom in ${Object.keys(W.later).map(p => low(PROBLEMS[p].name)).join(' and ')} is over. Everyone sells it now and prices are falling.`, lesson: 'moving', times: 2 }); }
  }
  for (const p in T.goal) T.tech[p] += (T.goal[p] - T.tech[p]) * .11; // about a year to play out
}
const low = s => s.toLowerCase().replace(/\bai\b/g, 'AI');
