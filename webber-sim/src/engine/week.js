// The founder's own weekly numbers: what one new client takes, and which step to work on. Pure, no browser code.
export const STEPS = { contacted: ['People contacted', 'Calls, visits and personal messages. Not posts.'], booked: ['Calls booked', 'A day and a time they agreed to.'], talked: ['Calls that happened', 'They came, and you talked about their problem.'], quoted: ['Prices named', 'You said a number to a person who can decide.'], clients: ['New paying clients', 'The money arrived.'] };
// [M] starting guesses until your own numbers are big enough. Together they mean one call that happened in five becomes a client.
export const GUESS = { booked: .03, talked: .7, quoted: .6, clients: 1 / 3 }, NEED = { contacted: 60, booked: 20, talked: 20, quoted: 15 };
const K = Object.keys(STEPS);
export const monday = (d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return iso(x); };
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function totals(log, from = '') { const t = Object.fromEntries(K.map(k => [k, 0])); for (const [d, x] of Object.entries(log)) if (d >= from) for (const k of K) t[k] += x[k] || 0; return t; }
export function weeks(log) { const o = {}; for (const [d, x] of Object.entries(log)) { const [y, m, n] = d.split('-').map(Number), w = monday(new Date(y, m - 1, n)), a = o[w] ||= Object.fromEntries(K.map(k => [k, 0])); for (const k of K) a[k] += x[k] || 0; } return Object.entries(o).sort((a, b) => a[0] < b[0] ? 1 : -1); }
export function read(log) {
  const t = totals(log), rate = {}; for (let i = 1; i < K.length; i++) { const a = t[K[i - 1]], b = t[K[i]], own = a >= NEED[K[i - 1]]; rate[K[i]] = { v: own ? Math.min(1, b / a) : GUESS[K[i]], own, a, b, need: NEED[K[i - 1]] }; }
  const all = K.slice(1).reduce((p, k) => p * rate[k].v, 1), per = all > 0 ? 1 / all : Infinity;
  const bad = K.slice(1).filter(k => rate[k].own).map(k => [k, rate[k].v / GUESS[k]]).sort((a, b) => a[1] - b[1])[0];
  // a booked call that never happens shows up long before twenty of them do
  const early = t.booked >= 3 && t.talked / t.booked < .4 && !rate.talked.own ? 'talked' : null;
  return { t, rate, per, focus: bad && bad[1] < .75 ? bad[0] : early || (t.contacted < 60 ? 'contacted' : null), sure: !!(bad && bad[1] < .75) };
}
