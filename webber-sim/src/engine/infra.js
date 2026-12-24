// What Webber's services run on. Four parts, six sizes each. Costs and capacities are assumptions [M]; the shape (fixed steps, sudden limits) is how it works.
import { rnd, clamp, usd, MRR } from './engine.js';
import { PROBLEMS } from './services.js';
const L = (name, cost, cap, blurb) => ({ name, cost, cap, blurb });
export const PARTS = {
  run: { name: 'Where the work runs', short: 'Servers', low: 'Jobs wait in a queue and clients notice the delay.', L: [L('Your laptop and a no-code tool', 0, 4, 'Free. Stops when you close the lid.'), L('Cloud automation platform', 110, 18, 'Runs day and night on someone else\'s computers.'), L('Your own cloud servers', 450, 95, 'Cheaper per job, and now you are the one who fixes them.'), L('A server cluster in three buildings', 5200, 750, 'One building can lose power and nobody notices.'), L('Several regions of the world', 38000, 6500, 'Fast everywhere, and data stays in the right country.'), L('Your own data hall plus cloud', 210000, 60000, 'Only pays off at very large, steady volume.')] },
  data: { name: 'Where the data lives', short: 'Database', low: 'Reports time out and records go missing.', L: [L('Spreadsheets', 0, 4, 'Fine for three clients. Dangerous for ten.'), L('Managed database', 60, 20, 'Proper tables, one copy.'), L('Database with a standby copy', 260, 110, 'If one fails, the other takes over.'), L('Data platform', 3400, 800, 'Separate places for live work and for reports.'), L('A copy in every region', 24000, 7000, 'Needed when clients ask where their data sits.'), L('Own storage estate', 130000, 70000, 'Petabytes, and a team to look after them.')] },
  ai: { name: 'Where the thinking happens', short: 'AI', low: 'You hit usage limits, and answers arrive slowly or not at all.', L: [L('Pay per use on your own card', 0, 3, 'Limits are low and nobody promises it stays up.'), L('Business account with one provider', 80, 15, 'Higher limits and a contract about your data.'), L('Several models behind a switch', 380, 85, 'If one provider fails or raises prices, you move.'), L('Reserved capacity', 4600, 680, 'You pay for guaranteed speed, used or not.'), L('Your own tuned models', 33000, 5800, 'Cheaper per answer at volume. Needs specialists.'), L('Your own AI hardware', 240000, 60000, 'Huge bill up front, old within a few years.')] },
  safe: { name: 'What happens when it breaks', short: 'Backups', low: 'When something fails, you find out from the client and it takes days to fix.', L: [L('Nothing', 0, 3, 'No backups, shared passwords.'), L('Daily backups and a password manager', 40, 20, 'The minimum for charging money.'), L('Tested restores and access control', 190, 110, 'A backup you have never restored is a guess.'), L('On-call day and night, second site', 2900, 800, 'Someone wakes up when it breaks.'), L('Security operations team', 21000, 7000, 'People who look for trouble before it finds you.'), L('Round-the-clock teams on three continents', 90000, 70000, 'What a bank expects from you.')] },
};
const SZ = { small: 1, mid: 3, ent: 11 }, I = { run: 0, data: 1, ai: 2 };
export const initInfra = S => { S.infra = { run: 0, data: 0, ai: 0, safe: 0, auto: false }; };
export function load(S) {
  const o = { run: 0, data: 0, ai: 0, safe: 0 }, add = (p, k) => { const n = PROBLEMS[p].need; for (const q in I) o[q] += n[I[q]] * k; o.safe += (.6 + n[0] * .4) * k; };
  for (const c of S.clients) if (c.live && c.monthly) { add(c.problem, SZ[c.size]); for (const p of c.more || []) add(p, SZ[c.size] * .7); }
  if (S.sw.mrr > 0) add(S.offer.problem, S.sw.mrr * 12 / 24000 * .8);
  return o;
}
export const sreF = S => clamp((S.team.infra || 0) / Math.max(1, Math.sqrt(load(S).run / 60)), 0, 1);
export const partCost = (S, k, l = S.infra[k]) => PARTS[k].L[l].cost * (S.times?.infra[k] ?? 1);
export const infraCost = S => S.infra ? Object.keys(PARTS).reduce((n, k) => n + partCost(S, k), 0) * (1 - .22 * sreF(S)) * (1 - .04 * (S.skill?.tech || 0)) * (S.infra.auto ? 1.08 : 1) : 0;
export const useOf = (S, L0 = load(S)) => Object.fromEntries(Object.keys(PARTS).map(k => [k, L0[k] / PARTS[k].L[S.infra[k]].cap]));
export const strain = S => S.infra ? Math.max(0, ...Object.values(useOf(S)).map(u => u - 1)) : 0;
export const upCost = (S, k, l = S.infra[k] + 1) => Math.round(PARTS[k].L[l].cost * 2.2);
export function setPart(S, k, l) { l = clamp(l, 0, 5); const up = l > S.infra[k], c = up ? upCost(S, k, l) : 0; if (S.cash < c) return 'cash'; S.cash -= c; S.infra[k] = l; return 'ok'; }
export function infraStep(S, R) {
  if (!S.infra) return; const L0 = load(S);
  if (S.infra.auto) for (const k in PARTS) { let g = 0; while (g++ < 3 && S.infra[k] < 5 && L0[k] / PARTS[k].L[S.infra[k]].cap > .85 && S.cash > upCost(S, k) * 1.5) { setPart(S, k, S.infra[k] + 1); R.notes.push({ t: `Your team moved up a size: ${PARTS[k].L[S.infra[k]].name.toLowerCase()}, ${usd(partCost(S, k))} a month.` }); } }
  const U = useOf(S, L0), hot = Object.keys(U).filter(k => k !== 'safe').sort((a, b) => U[b] - U[a])[0], n = S.clients.filter(c => c.live && c.monthly).length + (S.sw.count > 1 ? 3 : 0); R.infra = U; if (n < 2) return;
  const p = (.005 + Math.max(0, U[hot] - .95) * .12) * (1 - .55 * sreF(S)) * (S.systems.monitor ? .75 : 1);
  if (rnd(S) < Math.min(.45, p)) {
    const weak = clamp(U.safe, .25, 2.2), hurt = weak * (S.offer.problem ? .6 + PROBLEMS[S.offer.problem].live * .7 : 1), k = Math.max(300, MRR(S) * .07 * hurt); S.cash -= k; R.shock = (R.shock || 0) + k;
    for (const c of S.clients) if (c.live) c.health = clamp(c.health - 9 * hurt, 5, 100); if (S.sw.mrr) S.mods.push({ k: 'churn', x: 1 + .35 * hurt, m: 2 }); S.rep = Math.max(2, S.rep - 2 * hurt);
    R.notes.push({ bad: 1, t: `${PARTS[hot].short} failed${U[hot] > .95 ? ' because it was full' : ''}. ${weak > 1 ? 'You had no tested way back, so clients waited for days' : 'You were back within hours'}. It cost ${usd(k)} in refunds and lost goodwill.`, lesson: 'uptime' }); R.outage = hot;
  }
}
