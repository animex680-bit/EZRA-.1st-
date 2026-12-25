// Real money, typed in by hand. Same picture as in the game. Pure, no browser code.
export const KIND = { in: { monthly: 'Monthly clients', setup: 'One-off jobs', sw: 'Software', gig: 'Job or other income' }, out: { pay: 'People you pay', you: 'Your own pay', ads: 'Marketing', tools: 'Tools and hosting', run: 'Everything else', loan: 'Loan payments', tax: 'Tax' } };
export const isIn = k => k in KIND.in, ym = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
export const CUR = { usd: '$', zar: 'R', eur: '€', gbp: '£' };
const sum = (a, f) => a.reduce((n, x) => n + f(x), 0);
export function ledger(list, from = '', to = '9') { const L = list.filter(x => x.d >= from && x.d <= to), at = o => Object.entries(o).map(([k, t]) => ({ k, t, v: sum(L.filter(x => x.k === k), x => x.v) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v), i = at(KIND.in), u = at(KIND.out), got = sum(i, x => x.v), spent = sum(u, x => x.v); return { in: i, out: u, got, spent, kept: got - spent, n: new Set(L.map(x => x.d)).size }; }
export const back = (n, d = new Date()) => ym(new Date(d.getFullYear(), d.getMonth() - n, 1));
export function lastMonths(list, n = 12, d = new Date()) { return Array.from({ length: n }, (_, i) => { const m = back(n - 1 - i, d), F = ledger(list, m, m); return { m, got: F.got, spent: F.spent, kept: F.kept }; }); }
// "3 500,50", "3,500", "1.200,75" and "$497" all mean what a person would expect
export function amount(t) {
  let s = String(t).replace(/[^\d.,-]/g, ''); if (s.includes('-')) return null; const p = Math.max(s.lastIndexOf('.'), s.lastIndexOf(',')), dec = p >= 0 && s.length - p - 1 !== 3 ? p : -1;
  s = dec < 0 ? s.replace(/[.,]/g, '') : s.slice(0, dec).replace(/[.,]/g, '') + '.' + s.slice(dec + 1); const v = parseFloat(s); return Number.isFinite(v) && v > 0 && v < 1e10 ? Math.round(v * 100) / 100 : null;
}
