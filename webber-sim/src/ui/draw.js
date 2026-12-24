// Small tree diagrams, drawn as SVG so they stay sharp on any screen.
import { esc } from './bits.js';
const LW = 84, BH = 38, GY = 26;
const wrap = t => { const w = t.split(' '), out = ['']; for (const x of w) (out.at(-1) + ' ' + x).trim().length > 12 && out.at(-1) ? out.push(x) : out[out.length - 1] = (out.at(-1) + ' ' + x).trim(); return out.slice(0, 2); };
const leaves = n => n.c?.length ? n.c.reduce((a, c) => a + leaves(c), 0) : 1, depth = n => 1 + Math.max(0, ...(n.c || []).map(depth));
export function tree(root, label) {
  const W = Math.max(3, leaves(root)) * LW, H = depth(root) * (BH + GY) - GY + 4, off = (Math.max(3, leaves(root)) - leaves(root)) * LW / 2; let out = '', lines = '';
  const go = (n, x0, y) => { const w = leaves(n) * LW, cx = x0 + w / 2; let x = x0; for (const c of n.c || []) { const cw = leaves(c) * LW, ccx = x + cw / 2, y1 = y + BH, y2 = y + BH + GY; lines += `<path d="M${cx},${y1}V${y1 + GY / 2}H${ccx}V${y2}"/>`; go(c, x, y2); x += cw; }
    const t = wrap(n.t); out += `<g class="${n.k || ''}"><rect x="${cx - LW / 2 + 3}" y="${y}" width="${LW - 6}" height="${BH}" rx="9"/>${t.map((s, i) => `<text x="${cx}" y="${y + BH / 2 + 4 + (i - (t.length - 1) / 2) * 13}" text-anchor="middle">${esc(s)}</text>`).join('')}</g>`; };
  go(root, off, 2); return `<svg class="tree" viewBox="0 0 ${W} ${H}" style="max-width:${Math.round(W * 1.15)}px" role="img" aria-label="${esc(label)}"><g class="ln">${lines}</g>${out}</svg>`;
}
export const ORG = {
  flat: { t: 'You', k: 'me', c: [{ t: 'Builder' }, { t: 'Seller' }, { t: 'Client success' }, { t: 'Engineer' }] },
  functional: { t: 'You', k: 'me', c: [{ t: 'Sales lead', k: 'ld', c: [{ t: 'All sellers' }] }, { t: 'Delivery lead', k: 'ld', c: [{ t: 'All builders' }] }, { t: 'Product lead', k: 'ld', c: [{ t: 'All engineers' }] }] },
  pods: { t: 'You', k: 'me', c: [1, 2, 3].map(i => ({ t: `Team ${i} lead`, k: 'ld', c: [{ t: 'Sells, builds, supports' }] })) },
  divisions: { t: 'You', k: 'me', c: [{ t: 'Head of logistics', k: 'ld', c: [{ t: 'Its own sales' }, { t: 'Its own delivery' }] }, { t: 'Head of finance clients', k: 'ld', c: [{ t: 'Its own sales' }, { t: 'Its own delivery' }] }] },
};
export function legalTree(country, form) {
  const w = { us: 'Webber Inc', za: 'Webber Inc (US or UK)', uk: 'Webber Ltd', eu: 'Webber (limited)', other: 'Webber Inc (abroad)' }[country], home = { us: 'Webber LLC', uk: 'Webber Ltd', za: 'Webber (Pty) Ltd', eu: 'Webber (limited)', other: 'Local company' }[country], abroad = !['us', 'uk', 'eu'].includes(country);
  if (form === 'none') return { t: 'You', k: 'me', c: [{ t: 'Debts and claims', k: 'risk' }, { t: 'Clients' }] };
  if (form === 'ltd') return { t: 'You own 100%', k: 'me', c: [{ t: home, k: 'ld', c: [{ t: 'Debts stop here', k: 'risk' }, { t: 'Clients' }] }] };
  if (form === 'ccorp') { const co = { t: w, k: 'ld', c: abroad ? [{ t: home, c: [{ t: 'Team' }, { t: 'Local clients' }] }] : [{ t: 'Team' }, { t: 'Clients' }] }; return { t: 'Shares', c: [{ t: 'You', k: 'me' }, { ...co, t: w }, { t: 'Investors and staff' }] }; }
  return { t: 'Webber Holdings', k: 'me', c: [{ t: 'Owns the software', k: 'ld' }, { t: 'Services company', k: 'ld' }, { t: 'Company abroad', k: 'ld' }] };
}
