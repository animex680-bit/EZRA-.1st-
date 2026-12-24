import { usd } from '../engine/engine.js';
export { usd };
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const pct = (n, d = 0) => (n * 100).toFixed(d) + '%';
export const num = n => Math.round(n).toLocaleString('en-US');
export const when = m => `Year ${Math.floor((m - 1) / 12) + 1}, month ${(m - 1) % 12 + 1}`;
export const seg = (act, opts, cur, label) => `<div class="seg" role="group" aria-label="${label}">${Object.entries(opts).map(([k, o]) => `<button data-act="${act}:${k}" aria-pressed="${k === cur}"${o.off ? ' disabled' : ''}>${o.name}</button>`).join('')}</div>`;
export const bar = (v, cls = '') => `<span class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, v * 100)).toFixed(1)}%"></i></span>`;
export const link = (url, t) => `<a href="${url}" target="_blank" rel="noopener">${esc(t)}</a>`;
let HX = null;
export function chart(hist) {
  if (hist.length < 2) return '<p class="mute">Run a few months and your history will draw itself here.</p>';
  const sm = innerWidth < 640, W = sm ? 360 : 720, H = sm ? 210 : 240, L = 58, B = 26, R = 10, all = hist.flatMap(h => [h.cash, h.rev]), lo = Math.min(0, ...all), top = Math.max(...all, 1000), pw = 10 ** Math.floor(Math.log10(top)), hi = [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map(k => k * pw).find(v => v >= top);
  const x = i => L + i / (hist.length - 1) * (W - L - R), y = v => H - B - (v - lo) / (hi - lo) * (H - B - 14);
  const path = k => hist.map((h, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(h[k]).toFixed(1)}`).join('');
  const st = hist.map((h, i) => i && h.stage !== hist[i - 1].stage ? `<line x1="${x(i)}" x2="${x(i)}" y1="6" y2="${H - B}" class="gl"/><text x="${x(i) + (x(i) > W - 60 ? -4 : 4)}" y="14"${x(i) > W - 60 ? ' text-anchor="end"' : ''}>Stage ${h.stage}</text>` : '').join('');
  const step = Math.max(1, Math.ceil(hist.length / (sm ? 5 : 8))), xt = hist.map((h, i) => i % step === 0 ? `<text x="${x(i)}" y="${H - 7}" text-anchor="middle">${h.m}</text>` : '').join('');
  const mid = hi / 2; HX = { hist, x, y, W };
  return `<figure class="chart" data-chart><figcaption><span class="k1">Cash in the bank</span><span class="k2">Sales billed each month</span></figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Cash in the bank and sales billed, month by month">
  <line x1="${L}" x2="${W - R}" y1="${y(mid)}" y2="${y(mid)}" class="gl"/><line x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}" class="ax"/><text x="${L - 8}" y="${y(0) + 4}" text-anchor="end">$0</text><text x="${L - 8}" y="${y(mid) + 4}" text-anchor="end">${usd(mid)}</text><text x="${L - 8}" y="${y(hi) + 4}" text-anchor="end">${usd(hi)}</text>${st}<path d="${path('cash')}" class="l1"/><path d="${path('rev')}" class="l2"/>${xt}<g class="hv" hidden><line y1="6" y2="${H - B}" class="ax"/><circle r="4.5" class="d1"/><circle r="4.5" class="d2"/></g></svg><div class="tip" hidden></div>
  <details><summary>See the last 12 months as a table</summary><table><thead><tr><th>Month</th><th>Cash</th><th>Sales billed</th><th>Costs</th></tr></thead><tbody>${hist.slice(-12).map(h => `<tr><td>${h.m}</td><td>${usd(h.cash)}</td><td>${usd(h.rev)}</td><td>${usd(h.costs)}</td></tr>`).join('')}</tbody></table></details></figure>`;
}
export function chartHover(e) {
  const f = e.target.closest?.('[data-chart]'); if (!f || !HX) return; const svg = f.querySelector('svg'), g = f.querySelector('.hv'), tip = f.querySelector('.tip'), b = svg.getBoundingClientRect();
  if (e.type === 'pointerout' || e.clientY > b.bottom || e.clientY < b.top) { g.setAttribute('hidden', ''); tip.hidden = true; return; }
  const px = (e.clientX - b.left) / b.width * HX.W, n = HX.hist.length; const i = Math.max(0, Math.min(n - 1, Math.round((px - HX.x(0)) / (HX.x(n - 1) - HX.x(0)) * (n - 1)))), h = HX.hist[i], X = HX.x(i);
  g.removeAttribute('hidden'); const [l, a, c] = g.children; l.setAttribute('x1', X); l.setAttribute('x2', X); a.setAttribute('cx', X); a.setAttribute('cy', HX.y(h.cash)); c.setAttribute('cx', X); c.setAttribute('cy', HX.y(h.rev));
  tip.hidden = false; tip.innerHTML = `<b>Month ${h.m}</b><span class="k1">${usd(h.cash)}</span><span class="k2">${usd(h.rev)}</span>`; const k = X / HX.W; tip.style.left = k * b.width + 'px'; tip.style.transform = `translateX(${k > .6 ? '-110%' : '10%'})`;
}
// lower case, but AI stays AI
export const lc = s => s.toLowerCase().replace(/\bai\b/g, 'AI');
