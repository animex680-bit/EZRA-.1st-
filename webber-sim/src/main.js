import './style.css';
import { COVER } from './engine/risk.js';
import { STARTS, COST_LEVELS, STAGES, SYSTEMS, NICHES, ROLES, PROBLEMS } from './engine/data.js';
import { newGame, step, act, takeOption, migrate, derive, canAdvance, headcount, loanRoom, gigOf } from './engine/engine.js';
import { LESSONS } from './content/lessons.js';
import { CARDS } from './content/cards.js';
import { drawCard } from './content/deck.js';
import { views, climbs, facts, lessonBody, mood } from './ui/views.js';
import { esc, usd, pct, num, when, chartHover, bar, lc } from './ui/bits.js';
import { svcDialog } from './ui/grow.js';
import { createFree } from './ui/free.js';
import { createBrain } from './ui/brain.js';
import { MILES, level, title, SKILLS } from './engine/levels.js';
import { WHERE, HOW } from './engine/people.js';
import { PARTS, load } from './engine/infra.js';
import { REGIONS, COUNTRIES } from './engine/shape.js';
import { EXCH } from './engine/capital.js';
import { acceptSale } from './engine/risk.js';
import { createLab, ventureCards } from './ui/lab.js';
import { createTalk } from './ui/talk.js';
import { createWeek } from './ui/week.js';
import { createCash, tips, strip, gameStrip } from './ui/cash.js';
import { checklist } from './ui/sell.js';
import { ORG, PAID, setPaid } from './engine/market.js';
import { PROC } from './engine/process.js';
import { profile, saveProfile, loadGame, saveGame, clearGame, mark, due, today } from './store.js';

const $ = (s, r = document) => r.querySelector(s), app = $('#app'), intro = $('#intro'), stageEl = $('#stage'), dlg = $('#dlg');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let S = null, snaps = [], tab = 'desk', scene = 'businesses', W = null, wfail = false, sel = null, linking = null, big = false, call = null; const ui = { sub: {} };
const TABS = { desk: 'This month', offer: 'Offer', market: 'Marketing', sales: 'Sales', build: 'Build', team: 'Team', money: 'Money', grow: 'Grow', learn: 'Learn' };
const SUBS = { market: { main: 'Overview', org: 'Organic content', paid: 'Paid ads' }, sales: { main: 'Your pipeline', process: 'Sales process' }, build: { main: 'Systems and product', servers: 'Servers' }, team: { main: 'People', hire: 'How to hire', shape: 'Structure' }, money: { main: 'This month', fund: 'Investors', list: 'Stock market', worth: 'What it is worth' }, grow: { main: 'Levels', expand: 'Where next', free: 'Do something else' } }, SHOW = { org: 'garden', paid: 'garden', servers: 'servers', hire: 'campus', shape: 'campus', main: null };
const SCENES = { businesses: 'Clients', garden: 'Marketing', campus: 'Campus', office: 'Desks', servers: 'Servers', machine: 'Machine' };

// ---------- 3D ----------
async function world() {
  if (W || wfail) return W;
  try { const { createWorld } = await import('./three/world.js'); W = createWorld(stageEl, { reduced, onPick: pick, labels }); W.el.addEventListener('webglcontextlost', () => fail()); } catch (e) { fail(); }
  return W;
}
function fail() { wfail = true; W = null; stageEl.innerHTML = ''; document.body.classList.add('no3d'); if (guest()) guest().draw(); else if (S) draw(); }
const guest = () => lab.on ? lab : talk.on ? talk : null;
function labels(name) {
  if (guest()) return guest().labels();
  if (!S) return [];
  if (name === 'machine') { const f = S.report?.flow, n = { find: ['Find', f && num(f.contacts)], meet: ['Talk', f && num(f.meetings)], close: ['Close', f && num(f.wins)], build: ['Deliver', S.report ? pct(Math.min(9.99, S.report.util)) + ' full' : 0], cash: ['Cash', usd(S.cash)] }; return Object.entries(n).map(([k, [t, v]]) => ({ at: k, html: `<b>${t}</b>${v ? `<span>${v}</span>` : ''}`, cls: 'st' })); }
  if (name === 'servers') { const L0 = load(S); return Object.entries(PARTS).map(([k, P]) => { const u = L0[k] / P.L[S.infra[k]].cap; return { at: k, html: `<b>${P.short}</b><span>${pct(Math.min(9.99, u))} full</span>`, cls: 'st' }; }); }
  if (name === 'garden') { const c = S.mk.log.at(-1)?.c || {}; return Object.entries({ ...ORG, ...PAID }).map(([k, x]) => { const on = ORG[k] ? S.mk.org[k] || S.mk.a[k] > 4 : S.mk.paid[k]; return { at: k, html: `<b>${x.short}</b>${on ? `<span>${c[k]?.[2] ? `${num(c[k][2])} ${c[k][2] === 1 ? 'talk' : 'talks'}` : ORG[k] && k !== 'ask' ? S.mk.org[k] ? 'growing' : 'fading' : PAID[k] && S.product.started && S.product.mat >= 35 && S.product.focus > .95 ? 'for software' : 'no talks'}</span>` : ''}`, cls: 'st' + (on ? '' : ' dim') }; }).concat({ at: 'hq', html: 'Webber', cls: 'hq' }, { at: 'left', html: 'Organic: your time' }, { at: 'right', html: 'Paid: your money' }); }
  if (name === 'campus') return W ? W.tags().map(t => ({ at: t.k, html: t.t, cls: t.k === 'hq' ? 'hq' : '' })) : [];
  if (name === 'office') { const r = [['founder', 'You'], ...Object.entries(S.team).filter(([, n]) => n).map(([k, n]) => [k, `${ROLES[k].name}${n > 1 ? ` × ${n}` : ''}`])]; return (big ? r : r.slice(0, 4)).map(([k, t]) => ({ at: k, html: t })); }
  const L = [{ at: 'hq', html: 'Webber', cls: 'hq' }]; if (sel) { const c = S.clients.find(c => c.id === sel); if (c) L.push({ at: sel, html: esc(c.name) }); } return L;
}
const wmeta = () => ({ util: derive(S).util, report: S.report });
function feed() { if (guest()) { const w = guest().world(); return W?.update(w.state, w.meta); } if (W && S) W.update(S, wmeta()); }
function pick(h) {
  if (lab.on) { if (h?.station) say(lab.station(h.station)); return; } if (talk.on) { const t = talk.touch(h); if (t) toast(t); return; }
  if (!S || app.hidden) return; if (!h) { sel = null; W.select(null); W.relabel(); return caption(); }
  if (h.client) { if (linking && linking !== h.client) return tie(linking, h.client); choose(h.client); }
  else if (h.hq) say('This is Webber. The building gains a floor each time you reach a new stage.');
  else if (h.role) say(h.role === 'founder' ? 'That is you.' : `${ROLES[h.role].name}. ${ROLES[h.role].blurb}`);
  else if (h.station) say(STN[h.station]); else if (h.part) say(`${PARTS[h.part].name}: ${PARTS[h.part].L[S.infra[h.part]].name.toLowerCase()}. ${PARTS[h.part].L[S.infra[h.part]].blurb}`); else if (h.dept) say(h.dept); else if (h.chan) { const o = ORG[h.chan], x = o || PAID[h.chan]; say(`<b>${x.name}</b>. ${o ? x.slow : x.note} <button class="lk" data-act="goto:market:${o ? 'org' : 'paid'}">Change it</button>`); }
}
const STN = { find: 'Finding people who have the problem. Selling time, outreach reps, content and ads feed this.', meet: 'Conversations. A clear offer and proof turn strangers into meetings.', close: 'Deals waiting for a decision. Balls pile up here when nobody has time to follow up.', build: 'Client work. Red balls pile up when you sell more than you can deliver.', cash: 'Money you have actually received. Late payers slow this down.' };
function choose(id) { sel = id; if (W) { W.select(id); W.relabel(); } caption(); }
function say(t) { const c = $('#cap'); if (c) c.innerHTML = `<p>${t}</p>`; }
function caption() {
  const el = $('#cap'); if (!el || !S) return; const c = S.clients.find(c => c.id === sel);
  if (scene === 'businesses' && linking) return el.innerHTML = `<p>Now tap the business you want to connect to <b>${esc(S.clients.find(c => c.id === linking)?.name || '')}</b>.</p><button class="btn sm ghost" data-act="unlink">Cancel</button>`;
  if (scene === 'businesses' && c) return el.innerHTML = `<p><b>${esc(c.name)}</b>, ${NICHES[c.niche].name.toLowerCase()}. ${c.monthly ? `Pays ${usd(c.monthly)} a month. ` : ''}${c.live ? `Mood: ${mood(c).toLowerCase()}.` : 'Still being built.'}</p>${c.live && S.clients.filter(x => x.live).length > 1 ? `<button class="btn sm" data-act="linkfrom:${c.id}">Connect to another business</button>` : ''}`;
  const n = S.links.length + Math.floor(S.sw.links);
  el.innerHTML = `<p>${scene === 'businesses' ? S.clients.length || S.sw.count ? `Each building is a client. ${n ? `Red threads are the ${num(n)} connections between them.` : 'Tap one to see how they are doing.'}` : 'Empty for now. Your first client will appear here.' : scene === 'garden' ? 'Plants are your content: slow to grow, slow to fade. Taps are your ads: they run while you pay. Tap one to read about it.' : scene === 'campus' ? 'Your company as a place. It moves out of the spare room, then gains departments, buildings and people as you hire.' : scene === 'servers' ? 'What your services run on. Green lights have room, red ones are full. Tap one to read about it.' : scene === 'office' ? `${headcount(S) ? 'Paper piles up on desks when people have too much work.' : 'Just you for now. Hire people and they appear here.'}${W?.name === 'office' && S.team && headcount(S) > 170 ? ' Each figure stands for several people.' : ''}` : S.report ? 'The red flag marks what is holding you back right now.' : 'How work turns into money. It starts moving after your first month.'}</p>`;
}
function tie(a, b) {
  const x = S.clients.find(c => c.id === a), y = S.clients.find(c => c.id === b), r = act.link(S, a, b); linking = null; sel = b;
  const T = { ok: `${x?.name} and ${y?.name} now trade through Webber. Both pay 6% more and are less likely to leave.`, weak: 'These two rarely trade with each other, so a connection is worth nothing to them. Try distribution, logistics or manufacturing.', busy: 'You have no time for another connection this month.', cash: 'You cannot afford the work this month.', no: x === y ? 'Pick two different clients.' : 'Both need to be live, and not already connected.' };
  if (r === 'ok') { scene = 'businesses'; W?.show('businesses'); profile.lessons.network || mark('network', 1); save(); } toast(T[r]); draw(); choose(b);
}

// ---------- app shell ----------
function shell() {
  intro.hidden = true; app.hidden = false; document.body.className = 'play' + (wfail ? ' no3d' : '');
  app.innerHTML = `<header class="top"><b class="mark">Webber</b><div id="stats"></div><button class="btn sm ghost" data-act="menu">Menu</button></header>
  <nav class="tabs" aria-label="Pages">${Object.entries(TABS).map(([k, t]) => `<button data-act="tab:${k}" id="t-${k}">${t}</button>`).join('')}</nav>
  <div class="split"><aside class="world" id="world"><div class="slot" id="slot"></div><div class="wctl"><div class="seg" role="group" aria-label="3D view">${Object.entries(SCENES).map(([k, t]) => `<button data-act="scene:${k}">${t}</button>`).join('')}</div><div class="zm"><button data-act="zoom:.8" aria-label="Zoom in">+</button><button data-act="zoom:1.25" aria-label="Zoom out">−</button><button data-act="big" class="bigb">Expand</button></div></div><div class="cap" id="cap" aria-live="polite"></div></aside>
  <main class="page" id="page" tabindex="-1"></main></div><footer class="run" id="run"></footer>`;
  $('#slot').append(stageEl); stageEl.className = 'in';
  world().then(w => { if (!w) return; w.over(null); w.reset(); w.resize(); w.show(scene); feed(); caption(); });
  scrollTo(0, 0); draw();
}
function stats() {
  const d = derive(S), low = S.cash < 0 || d.runway < 3;
  return `<div class="now"><b>${STAGES[S.stage - 1].name}</b><span><button class="lvb" data-act="levels">Level ${level(S).L}</button> ${S.month ? when(S.month) : 'Not started'}${S.econ?.told && !S.econ.up ? ', recession' : ''}</span></div><dl><div class="${low ? 'warn' : ''}"><dt>Cash</dt><dd>${usd(S.cash)}</dd></div><div><dt>Monthly income</dt><dd>${usd(d.mrr)}</dd></div><div><dt>Clients</dt><dd>${num(S.clients.length + S.sw.count)}</dd></div><div class="${S.energy < 40 ? 'warn' : ''}"><dt>Energy</dt><dd>${Math.round(S.energy)}</dd></div></dl>`;
}
function runbar() {
  if (S.over) return `<p>This company is finished.</p><button class="btn" data-act="over">See what happened</button>`;
  if (S.pending) return `<p>A decision is waiting for you.</p><button class="btn" data-act="card">Decide</button>`;
  return `<p><b>Will your cash go up or down ${S.month ? 'next' : 'this'} month?</b> <span>Your answer runs the month.</span></p><div class="rb"><button class="btn" data-act="run:up">Up</button><button class="btn dark" data-act="run:down">Down</button>${S.stage >= 3 ? '<button class="btn ghost" data-act="quarter">Run 3 months</button>' : ''}</div>`;
}
const subnav = () => SUBS[tab] ? `<nav class="subs" aria-label="${TABS[tab]}">${Object.entries(SUBS[tab]).map(([k, t]) => `<button data-act="sub:${k}" aria-current="${(ui.sub[tab] || 'main') === k ? 'page' : 'false'}">${t}</button>`).join('')}</nav>` : '';
function toScene(x) { if (x === scene) return; scene = x; linking = null; W?.show(x); feed(); caption(); }
function draw(keep = true) {
  if (!S || app.hidden) return; const p = $('#page'), y = keep ? p.scrollTop : 0, fid = document.activeElement?.dataset?.act, open = [...p.querySelectorAll('details')].map(d => d.open);
  $('#stats').innerHTML = stats(); $('#run').innerHTML = runbar();
  p.innerHTML = (tab === 'desk' && call ? `<p class="call ${call.ok ? 'ok' : 'no'}">${call.t}</p>` : '') + subnav() + views[tab](S, ui, tab === 'grow' && ui.sub.grow === 'free' ? free.view(S) : ''); p.scrollTop = y; if (keep) p.querySelectorAll('details').forEach((d, i) => d.open = !!open[i]);
  for (const k in TABS) $('#t-' + k).setAttribute('aria-current', k === tab ? 'page' : 'false'); { const b = $('#t-' + tab), n = b.parentElement, x = b.offsetLeft - (n.clientWidth - b.offsetWidth) / 2; if (n.scrollWidth > n.clientWidth) n.scrollLeft = x; } document.querySelectorAll('.wctl [data-act^=scene]').forEach(b => b.setAttribute('aria-pressed', b.dataset.act === 'scene:' + scene)); app.dataset.tab = tab;
  if (fid) [...app.querySelectorAll(`[data-act="${CSS.escape(fid)}"]`)][0]?.focus({ preventScroll: true });
}
const save = () => saveGame(S, snaps);
let tt; const toastEl = $('#toast'); function toast(t) { const el = toastEl; (dlg.open ? dlg : document.body).append(el); el.textContent = t; el.className = 'on'; clearTimeout(tt); tt = setTimeout(() => el.className = '', 5200); }

// ---------- time ----------
function snap() { const c = structuredClone({ ...S, hist: null, report: null }); c.hl = S.hist.length; snaps.push(c); const m = S.month; snaps = snaps.filter(s => s.month > m - 12 || s.month % 12 === 0).slice(-24); }
function month() {
  snap(); step(S); const b = S.report?.block?.k; (S.log ||= {})[b] = (S.log[b] || 0) + 1; let up = 0; while (S.stage < 6 && canAdvance(S)) { S.stage++; S.stageMonth[S.stage] = S.month; up = S.stage; } return up;
}
function reason(R) {
  const L = [[R.k.payroll, 'salaries'], [R.k.ads, 'marketing'], [R.k.draw, 'your living costs'], [R.k.repay + R.k.interest || 0, 'loan payments']].sort((a, b) => b[0] - a[0])[0];
  if (R.net >= 0) return `${usd(R.cashIn)} came in, more than the ${usd(R.costs)} that went out.`; if (R.ar > Math.abs(R.net) && R.profit > 0) return `You made a profit on paper, but ${usd(R.ar)} has not been paid to you yet.`;
  return `${R.cashIn < 1 ? 'Nothing' : `Only ${usd(R.cashIn)}`} came in, and ${L[1]} took ${usd(L[0])}.`;
}
function run(guess, n = 1) {
  if (S.over || S.pending) return; let up = 0, i = 0; const c0 = S.cash;
  for (; i < n && !S.over && !up; i++) { up = month(); if (S.cash < 0) { i++; break; } }
  const R = S.report;
  if (guess) { const ok = (R.net >= 0) === (guess === 'up'); profile.forecast.n++; if (ok) profile.forecast.right++; saveProfile(); call = { ok, t: `<b>${ok ? 'You called it.' : 'Not this time.'}</b> ${reason(R)}` }; }
  else call = { ok: S.cash >= c0, t: `<b>${i} ${i === 1 ? 'month' : 'months'} passed.</b> Cash went from ${usd(c0)} to ${usd(S.cash)}.` };
  if (!S.over) S.pending = draw1(); tab = 'desk'; if (sel && !S.clients.some(c => c.id === sel)) sel = null; save(); draw(false); feed(); caption(); $('#page').focus({ preventScroll: true }); if (innerWidth < 900) scrollTo({ top: Math.max(0, $('#world').getBoundingClientRect().bottom + scrollY - $('.tabs').offsetHeight - 150), behavior: reduced ? 'auto' : 'smooth' });
  const r2 = S.report; if (S.over) return finish(); if (r2.level) toast(`Level ${r2.level}: ${lc(title(r2.level))}. You have a skill point to spend on the Grow page.`); else if (r2.miles?.length) toast(`Milestone: ${lc(MILES[r2.miles[0]].t)}.`); if (up) return stageUp(up); if (S.pending) setTimeout(card, reduced ? 0 : 900);
}
const draw1 = () => drawCard(S, profile.lessons);
const free = createFree({ $, S: () => S, show: (...a) => show(...a), close: () => close(), toast: t => toast(t), done: () => { save(); draw(); feed(); caption(); }, mark });
const brain = createBrain({ $, S: () => S, show: (...a) => show(...a), close: () => { after = null; if (dlg.open) close(); }, toast: t => toast(t), play: (cfg, tweak) => { pickS = { ...pickS, ...cfg }; go(tweak); } });

// ---------- the other businesses ----------
const lab = createLab({ $, app, show: (...a) => show(...a), close: () => { after = null; if (dlg.open) close(); }, toast, front: () => front(), feed,
  mount: () => guestIn('machine', w => w.zoom(innerWidth < 900 ? 1.08 : 1.22)) });
function guestIn(sc, then) { S = null; intro.hidden = true; app.hidden = false; big = false; document.body.className = 'play lab-on' + (wfail ? ' no3d' : ''); $('#slot').append(stageEl); stageEl.className = 'in'; world().then(w => { if (!w || !guest()) return; w.over(null); w.reset(); w.active = true; w.resize(); w.show(sc); then?.(w); feed(); }); scrollTo(0, 0); }
const talk = createTalk({ $, app, show: (...a) => show(...a), close: () => { after = null; if (dlg.open) close(); }, toast: t => toast(t), feed, front: () => front(), back: () => loadGame() ? resume() : front(), price: () => brain.price() || (S || loadGame()?.S ? (o => ({ setup: o.setup || 0, monthly: o.model === 'retainer' || o.model === 'outcome' ? o.monthly || 0 : 0 }))((S || loadGame().S).offer) : null), mount: () => { const g = loadGame(); if (g?.S && !g.S.flags.practised) { g.S.flags.practised = 1; saveGame(g.S, g.snaps || []); } lab.leave(); guestIn('phone'); } });
const strips = () => { const g = loadGame(); $('#strips').innerHTML = strip() + (g && !g.S.over ? gameStrip(g.S) : ''); };
const cash = createCash({ $, show: (...a) => show(...a), toast: t => toast(t), closed: () => { if (!intro.hidden) strips(); } });
const week = createWeek({ $, show: (...a) => show(...a), toast: t => toast(t), brain: () => brain.vals() });

// ---------- dialogs ----------
let lock = false, after = null;
function show(html, { must = false, cls = '', then = null } = {}) { lock = must; after = then; dlg.className = cls; dlg.innerHTML = (must ? '' : '<button class="x" data-act="close" aria-label="Close">×</button>') + html; if (!dlg.open) dlg.showModal(); { const h = $('#dt', dlg); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } } dlg.scrollTop = 0; if (W && big) W.active = true; }
dlg.addEventListener('cancel', e => { if (lock) e.preventDefault(); }); dlg.addEventListener('close', () => { document.body.append($('#toast')); const f = after; after = null; f?.(); });
const close = () => { lock = false; dlg.close(); };
const mix = (n, s) => [...Array(n).keys()].map(i => [Math.sin((i + 1) * 78.2 + s * 3.7) * 1e4 % 1, i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const VERDICT = ['Weak call', 'Workable', 'Strong call'];
function card() {
  const c = CARDS.find(c => c.id === S.pending); if (!c) { S.pending = null; return draw(); } const d = derive(S);
  show(`<h2 id="dt">${c.t}</h2><p class="read">${esc(c.d(S, d))}</p><div class="opts">${mix(3, S.month).map(i => `<button data-act="pick:${i}">${esc(c.o[i].t)}</button>`).join('')}</div>`, { must: true, cls: 'card' });
}
function pickCard(i) {
  const c = CARDS.find(c => c.id === S.pending); if (!c) return close(); const o = c.o[i], before = { cash: S.cash, energy: S.energy, morale: S.morale }, win = takeOption(S, o); S.seen[c.id] = S.month; S.pending = null; S.choices.push({ m: S.month, id: c.id, o: i, g: o.g }); mark(c.lesson, o.g); save();
  const ch = [['cash', 'Cash', usd], ['energy', 'Energy', Math.round], ['morale', 'Morale', Math.round]].map(([k, t, f]) => [t, S[k] - before[k], f]).filter(x => Math.abs(x[1]) >= 1).map(([t, v, f]) => `${t} ${v > 0 ? '+' : '−'}${f(Math.abs(v))}`).join(', ');
  const luck = o.chance ? `<p class="mute">Luck played a part: this went well ${pct(o.chance)} of the time. Judge the decision, not only the result.</p>` : '';
  show(`<p class="verdict g${o.g}">${VERDICT[o.g]}</p><h2 id="dt">${esc(o.t)}</h2><p class="read">${esc(win ? o.r : o.rb)}</p>${ch ? `<p><b>${ch}</b></p>` : ''}${luck}<details><summary>What the other choices lead to</summary>${c.o.map((x, k) => k === i ? '' : `<p><b>${esc(x.t)}</b> (${VERDICT[x.g].toLowerCase()})<br>${esc(x.r)}</p>`).join('')}</details><section class="les"><h3>${esc(LESSONS[c.lesson].title)}</h3>${lessonBody(c.lesson)}</section><button class="btn" data-act="close">Back to work</button>`, { cls: 'card', then: () => { draw(); feed(); caption(); } });
}
function stageUp(n) {
  const s = STAGES[n - 1], y = S.month / 12, C = { 2: 'UiPath spent about ten years as a small outsourcing firm before it reached $1 million a year.', 3: 'SPS Commerce changed its whole model before it began to grow. Reaching this point is a start, not the finish.', 4: 'You now have what UiPath had when it turned its internal tools into a product.', 5: 'SPS Commerce now earns over $750 million a year from connecting suppliers and retailers.', 6: 'Very few companies ever get here. What remains is scale, focus and patience.' }[n];
  show(`<h2 id="dt">Stage ${n}: ${s.name.toLowerCase()}</h2><p class="read">${s.job}</p><p>You got here in ${y < 1 ? `${S.month} months` : `${y.toFixed(1)} years`}. ${C}</p><h3>New at this stage</h3><ul>${[...Object.values(ROLES).filter(r => r.from === n).map(r => `You can hire: ${r.name.toLowerCase()}`), ...Object.values(SYSTEMS).filter(x => x.stage === n).map(x => `You can build: ${x.name.toLowerCase()}`), ...({ 2: ['Raising money, once you pass $120,000 a year'], 3: ['Your own software product', 'Running three months at a time'], 4: ['Opening new industries, on the Grow page', 'Opening in other countries'], 5: ['Listing on a stock exchange, if you qualify'] }[n] || []), ...Object.values(PROBLEMS).filter(p => p.from === n).map(p => `New service: ${p.name.toLowerCase()}`)].map(t => `<li>${t}</li>`).join('') || '<li>No new tools. The same ones, at a larger scale.</li>'}</ul><button class="btn" data-act="close">Carry on</button>`, { then: () => { if (S.pending) card(); } });
}
// A salaried job is the honest comparison. $6,000 a month is an assumption, shown on screen.
function takehome(o) { const got = S.drawn + (o.type === 'sold' ? o.you : 0), job = 6000 * S.month; return `You paid yourself ${usd(S.drawn)} over ${S.month} months${o.type === 'sold' ? `, plus ${usd(o.you)} from the sale` : ''}. A job at $6,000 a month would have paid ${usd(job)} in that time. ${o.type === 'win' ? 'Your shares are worth far more, on paper, until someone buys them.' : got > job ? 'You came out ahead of the job.' : 'The job would have paid more. That is the usual result, and it is worth knowing before you start.'}`; }
function finish() {
  const o = S.over, win = o.type === 'win', sold = o.type === 'sold'; if (!S.logged) { S.logged = 1; profile.runs.push({ end: o.type, months: S.month, stage: S.stage, peak: Math.round(S.peak), d: today() }); saveProfile(); save(); }
  const weak = S.choices.filter(c => c.g === 0), good = S.choices.filter(c => c.g === 2), NM = { leads: 'not enough people to talk to', proof: 'too little proof', offer: 'an offer that was hard to say yes to', trust: 'missing security and trust', close: 'too little time to close deals', deliver: 'more work than you could deliver', energy: 'your own energy', lead: 'too few leaders', product: 'a product that was not ready', keep: 'losing customers', cash: 'cash', infra: 'servers that were full', market: 'the size or timing of your market', meet: 'too few conversations' };
  const top = Object.entries(S.log || {}).filter(([k]) => NM[k]).sort((a, b) => b[1] - a[1]).slice(0, 3), d = derive(S);
  show(`<h2 id="dt">${win ? 'Webber passed $100 million a year' : sold ? `You sold Webber for ${usd(o.price)}` : o.type === 'fired' ? 'You are no longer running Webber' : o.type === 'cash' ? 'Webber ran out of cash' : 'You closed Webber'}</h2><p class="read">${win ? `It took ${(S.month / 12).toFixed(1)} years. You own ${S.equity.toFixed(0)}% of a company worth roughly ${usd(d.eqv)}.` : sold ? `The buyer paid ${usd(o.price * (1 - o.earn))} on the day and promised ${usd(o.price * o.earn)} more if targets were met. ${o.paid ? `You collected ${pct(o.paid)} of that promise.` : 'None of that promise was ever paid.'}${o.inv > 0 ? ` Investors took ${usd(o.inv)} first.` : ''} ${S.cash > 1000 ? `The ${usd(S.cash)} left in the bank was added. ` : ''}After debts and shares, <b>${usd(o.you)}</b> reached you, before tax.` : o.type === 'fired' ? `${o.pub ? 'After four missed quarters, shareholders voted for a new chief executive.' : 'Growth had slowed, and the investors on your board had more votes than you.'} The company carries on without you. Your shares are worth about ${usd(o.stake)} on paper. In a Harvard study of 212 startups, half the founders were no longer chief executive after three years, and most did not choose to go.` : `You lasted ${S.month} months and reached stage ${S.stage}. ${o.type === 'cash' ? 'You were below zero for three months in a row. In a study of 431 failed startups, 70% had run out of capital, and the reasons behind it came earlier.' : ''}`}</p>
  <h3>What you got out of it</h3><p>${takehome(o)}</p>
  ${top.length ? `<h3>What held you back most</h3><ul>${top.map(([k, n]) => `<li>${NM[k].charAt(0).toUpperCase() + NM[k].slice(1)}: ${n} ${n === 1 ? 'month' : 'months'}</li>`).join('')}</ul>` : ''}
  <h3>Your decisions</h3><p>${good.length} strong, ${S.choices.length - good.length - weak.length} workable, ${weak.length} weak.</p>${weak.length ? `<ul>${weak.slice(-5).map(w => { const c = CARDS.find(c => c.id === w.id); return `<li>Month ${w.m}: ${esc(c.t)}. You chose "${esc(c.o[w.o].t)}". <button class="lk" data-act="lesson:${c.lesson}">${esc(LESSONS[c.lesson].title)}</button></li>`; }).join('')}</ul>` : ''}
  <div class="row">${win ? '<button class="btn" data-act="keepon">Keep building</button>' : ''}<button class="btn${win ? ' ghost' : ''}" data-act="new">Start a new company</button>${snaps.length ? '<button class="btn ghost" data-act="rewind">Go back and try again</button>' : ''}</div>`);
}
function rewind() { show(`<h2 id="dt">Go back in time</h2><p>Return to an earlier month and make a different decision. Everything after it is erased.</p><div class="opts">${[...snaps].reverse().map(s => `<button data-act="back:${s.month}"><b>${s.month ? when(s.month) : 'The very start'}</b> with ${usd(s.cash)} in the bank</button>`).join('') || '<p>Nothing to go back to yet.</p>'}</div>`); }
function back(m) { const i = snaps.findIndex(s => s.month === +m); if (i < 0) return; const h = S.hist, s = migrate(structuredClone(snaps[i])); s.hist = h.slice(0, s.hl); s.report = null; s.pending = null; S = s; snaps = snaps.slice(0, i); call = null; sel = linking = null; tab = 'desk'; save(); close(); W?.reset(); draw(false); feed(); caption(); toast(`Back at ${m > 0 ? when(+m).toLowerCase() : 'the very start'}.`); }
function lesson(id) { if (!LESSONS[id]) return; mark(id, 1); const was = dlg.open && dlg.className !== 'les1' ? S?.over : null; show(`<h2 id="dt">${esc(LESSONS[id].title)}</h2>${lessonBody(id)}<button class="btn" data-act="close">Got it</button>`, { cls: 'les1', then: was ? finish : () => draw() }); }

// ---------- recall practice ----------
let quiz = null;
function practice(n, title, then) { const ids = due().slice(0, n); if (!ids.length) return then?.(); quiz = { ids, i: 0, right: 0, title, then }; ask(); }
function ask() { const id = quiz.ids[quiz.i], l = LESSONS[id]; show(`<p class="mute">${quiz.title}, ${quiz.i + 1} of ${quiz.ids.length}</p><h2 id="dt">${esc(l.q)}</h2><div class="opts">${mix(3, quiz.i + (profile.lessons[id]?.seen || 0)).map(i => `<button data-act="ans:${i}">${esc(l.o[i])}</button>`).join('')}</div>`, { cls: 'card', then: quiz.then }); }
function answer(i) { const id = quiz.ids[quiz.i], l = LESSONS[id], ok = +i === l.a; if (ok) quiz.right++; mark(id, ok ? 2 : 0); const lastq = quiz.i === quiz.ids.length - 1; show(`<p class="verdict g${ok ? 2 : 0}">${ok ? 'Right' : 'Not quite'}</p><h2 id="dt">${esc(l.o[l.a])}</h2><p class="read">${esc(l.why)}</p><p class="mute">From "${esc(l.title)}", ${esc(l.who)}</p><button class="btn" data-act="${lastq ? 'close' : 'nextq'}">${lastq ? `Finish with ${quiz.right} of ${quiz.ids.length}` : 'Next question'}</button>`, { cls: 'card', then: quiz.then }); if (lastq) { profile.lastWarm = today(); saveProfile(); } }

// ---------- start ----------
let pickS = { start: 'full', cost: 'mid' };
function setup() { const r = (g, o, extra) => `<div class="radios" role="radiogroup">${Object.entries(o).map(([k, x]) => `<label><input type="radio" name="${g}" value="${k}"${pickS[g] === k ? ' checked' : ''}><span><b>${x.name}</b>${extra(x)}</span></label>`).join('')}</div>`; show(`<h2 id="dt">Start Webber</h2><h3>How are you starting?</h3>${r('start', STARTS, x => `<small>${x.blurb}</small>`)}<h3>What do people cost where you hire?</h3>${r('cost', COST_LEVELS, x => `<small>About ${usd(ROLES.builder.pay * x.mult)} a month for a builder</small>`)}<p class="mute">Prices are in US dollars. ${S && !S.over ? 'Starting again replaces your current company. Your lessons are kept.' : 'Every new game hides a different market, so talk to buyers each time.'}</p><button class="btn" data-act="go">Open for business</button>`); }
function go(tweak) { lab.leave(); talk.leave(); S = newGame(pickS); if (typeof tweak === 'function') tweak(S); ui.sub = {}; const V = profile.ventures || {}, knew = []; if (V.wholesale) { S.known.distribution += 1.5; knew.push('distribution'); } if (V.factory) { S.known.manufacturing += 1.5; knew.push('manufacturing'); } snaps = []; call = null; sel = linking = null; tab = 'desk'; scene = 'businesses'; const again = !app.hidden; save(); after = null; close(); W?.reset(); shell(); if (knew.length) toast(`You have run a business in ${knew.join(' and ')}, so you already know what hurts there.`); if (!again && due().length > 2 && profile.lastWarm !== today()) practice(3, 'Quick warm-up'); }
function resume() { const g = loadGame(); if (!g) return; lab.leave(); talk.leave(); S = migrate(g.S); snaps = g.snaps || []; shell(); const next = () => { draw(); if (S.over) finish(); else if (S.pending) card(); }; if (due().length > 2 && profile.lastWarm !== today()) practice(3, 'Quick warm-up', next); else next(); }
function menu() { show(`<h2 id="dt">Menu</h2><div class="opts"><button data-act="rewind">Go back to an earlier month</button><button data-act="new">Start a new company</button>${S.over ? '' : '<button data-act="shut">Close this company and review it</button>'}<button data-act="talk">Practise a sales call</button><button data-act="mine">My real business</button><button data-act="cash">My real money</button><button data-act="week">Count my real week</button><button data-act="calc">What is a business worth?</button><button data-act="vlist">Run a different kind of business</button><button data-act="front">Back to the front page</button></div><p class="mute">Your game saves by itself, in this browser only.</p>`); }

async function copy(t) { try { await navigator.clipboard.writeText(t); toast('Copied. Paste it into your notes.'); } catch { show(`<h2 id="dt">Copy the steps</h2><p>Your browser blocked copying. Select the text and copy it.</p><textarea id="ct" rows="16" readonly>${esc(t)}</textarea>`, { cls: 'wide' }); $('#ct').select(); } }
function setOffer(k, v) { const o = S.offer; if (k === 'size') { const m = { small: 1, mid: 4, ent: 16 }; const f = m[v] / m[o.size]; o.setup = Math.round(o.setup * f / 50) * 50; o.monthly = Math.round(o.monthly * f / 25) * 25; } if (k === 'model' && o.model !== v) { if ((v === 'retainer' || v === 'outcome') && !o.monthly) o.monthly = Math.round(o.setup / 8 / 25) * 25; } o[k] = v; }
const CONFIRM = {};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; const [a, x, y] = b.dataset.act.split(':'); const upd = () => { save(); draw(); };
  const sure = (k, msg, f) => { if (CONFIRM[k] > Date.now()) { CONFIRM[k] = 0; f(); } else { CONFIRM[k] = Date.now() + 6000; toast(msg); } };
  ({
    new: setup, resume, go, close, menu, rewind, over: finish, card, firsttime: () => { S.blocks = S.maxBlocks > 12 ? { sell: 7, research: 3, deliver: 4, build: 3, lead: 0 } : S.maxBlocks < 10 ? { sell: 2, research: 3, deliver: 1, build: 0, lead: 0 } : { sell: 4, research: 3, deliver: 1, build: 2, lead: 0 }; upd(); }, tab: () => { tab = x; if (x === 'offer') { S.flags[y === 'price' ? 'sawPrice' : 'sawOffer'] = 1; save(); if (y === 'price') setTimeout(() => $('#f-setup')?.scrollIntoView({ block: 'center' }), 60); } if (x === 'market') toScene('garden'); draw(false); if (innerWidth < 900) scrollTo(0, 0); }, scene: () => { toScene(x); draw(); },
    sub: () => { ui.sub[tab] = x; if (SHOW[x]) toScene(SHOW[x]); draw(false); $('#page').scrollTop = 0; }, levels: () => { tab = 'grow'; ui.sub.grow = 'main'; draw(false); }, goto: () => { tab = x; ui.sub[x] = y || 'main'; if (SHOW[y] || x === 'market') toScene(SHOW[y] || 'garden'); if (dlg.open) close(); draw(false); },
    grp: () => { ui.grp = x; draw(); }, svc: () => show(svcDialog(S, x)), role: () => { ui.role = x; draw(); }, who: () => { ui.who = x; draw(); }, sheet: () => { ui.sheet = x; draw(); }, ex: () => { ui.ex = x; draw(); },
    lead: () => { if (S.lines[x]) act.main(S, x); else { S.offer.problem = x; S.times.since[x] = S.times.since[x] || S.month; } close(); upd(); toast(`${PROBLEMS[x].name} is now your main service. Check your price.`); }, line: () => { const r = act.line(S, x); if (r === 'ok') close(); upd(); toast(r === 'ok' ? `${PROBLEMS[x].name} added. It takes two months to learn before you can sell it.` : r === 'cash' ? 'You cannot afford to learn it yet.' : 'This service is not open to you yet.'); }, drop: () => { act.drop(S, x); close(); upd(); },
    renew: () => { const r = act.renew(S, x); if (r === 'ok') close(); upd(); toast(r === 'ok' ? `${PROBLEMS[x].name} is up to date again.` : 'You cannot afford that right now.'); }, part: () => { const up = +y > S.infra[x], r = act.part(S, x, +y); upd(); feed(); W?.relabel(); toast(r === 'ok' ? `${up ? 'Moved up' : 'Moved down'}: ${PARTS[x].L[+y].name.toLowerCase()}.` : 'You cannot afford that move.'); },
    hw: () => { S.hp[x].w = y; upd(); }, hh: () => { S.hp[x].h = y; upd(); }, hall: () => { for (const r in S.hp) S.hp[r] = { ...S.hp[x] }; upd(); toast('Set for every role.'); }, org: () => sure('org' + x, 'Press again to reorganise. The next two months will be slower.', () => { act.org(S, x); upd(); feed(); }), form: () => { const r = act.form(S, x); upd(); toast({ ok: `Done: ${COUNTRIES[S.country][x]}.`, cash: 'You cannot afford that yet.', locked: 'That makes no sense at this size yet.' }[r]); },
    unregion: () => sure('ur' + x, `Press again to close ${REGIONS[x].name}. It costs three months of running costs.`, () => { act.unregion(S, x); upd(); toast('Closed. That is often the better decision, and a hard one.'); }),
    region: () => { act.region(S, x); upd(); toast(`Opening in ${REGIONS[x].name}. ${REGIONS[x].months} months to go.`); }, seat: () => { act.seat(S, +x); upd(); }, guide: () => { S.pub.guide = x; upd(); }, sellsh: () => { const n = act.sellShares(S); upd(); toast(n ? `You sold shares for ${usd(n)}. That money is yours, not Webber's.` : 'Not this month.'); },
    ipo: () => sure('ipo', `Press again to start listing on ${EXCH[x].name}. Half of the cost is due now.`, () => { const r = act.ipo(S, x, y); upd(); toast({ ok: 'The process has started. It takes about nine months.', cash: 'You cannot pay the advisers yet.', no: 'You are not ready for this exchange.', small: 'Too few people know Webber for a direct listing.' }[r]); }),
    spend: () => { act.spend(S, x); upd(); toast(`${SKILLS[x][0]} improved.`); }, keepon: () => { S.over = null; S.free = 1; after = null; close(); save(); draw(false); toast('The game goes on. There is no finish line now.'); }, ...free.acts(x, y), ...brain.acts(x, y), zoom: () => W?.zoom(+x),
    big: () => { big = !big; document.body.classList.toggle('big', big); b.textContent = big ? 'Close' : 'Expand'; W?.relabel(); },
    time: () => { S.blocks[x] = Math.max(0, S.blocks[x] + +y); upd(); }, set: () => { setOffer(x, y); upd(); }, queue: () => { S.sysQueue = x; upd(); toast(S.blocks.build || S.team.ops ? `Building: ${SYSTEMS[x].name.toLowerCase()}.` : 'Queued, but nobody is building. Put some of your time into building systems.'); },
    hire: () => { const r = act.hire(S, x, +y); if (r === 'full') toast('That is as many as you can take on this month. Hiring faster breaks the team.'); else if (typeof r === 'number') toast(`Hired through ${WHERE[S.hp[x].w].name.toLowerCase()}, chosen with ${{ chat: 'a good chat', score: 'the same questions for everyone', sample: 'scored questions and a work sample', trial: 'a paid trial project' }[S.hp[x].h]}. ${S.hp[x].h === 'chat' ? 'You are guessing how good they are.' : 'You will see over the next months.'}`); upd(); feed(); caption(); }, fire: () => sure('f' + x, `Press again to let one ${ROLES[x].name.toLowerCase()} go. It costs two months' pay, hurts morale and slows everyone for a while.`, () => { act.fire(S, x); upd(); feed(); }),
    seg: () => { S.product.seg = x; upd(); }, pace: () => { S.product.pace = x; upd(); }, product: () => { act.startProduct(S); S.sysQueue ||= 'product'; upd(); toast('Product started. Hire engineers, and put your own building time into it.'); }, vertical: () => { act.vertical(S, x); upd(); },
    loan: () => { const n = Math.round(loanRoom(S) / 2 / 1000) * 1000 || 1000; act.loan(S, n); upd(); toast(`${usd(n)} borrowed. Interest is 1.5% a month.`); }, raise: () => { act.raise(S, +x, ui.who || 'vc', ui.sheet || 'clean'); upd(); toast('You are raising. It takes four months and 3 blocks of your time each month.'); }, quit: () => sure('quit', 'Press again to quit your job. You cannot undo this.', () => { act.goFull(S); upd(); }),
    cover: () => { const r = act.cover(S, x); toast({ ok: `Done: ${COVER[x].name.toLowerCase()}.`, off: COVER[x].month ? `Cancelled: ${COVER[x].name.toLowerCase()}.` : 'You already have this. It does not need renewing.', cash: 'You cannot afford that this month.', locked: 'This opens at stage 2.' }[r]); upd(); },
    gig: () => { toast(act.gig(S) ? `You took part-time work: ${usd(gigOf(S).pay)} a month for ${gigOf(S).blocks} blocks of your time.` : 'You stopped the part-time work.'); upd(); },
    sell: () => sure('sell', 'Press again to look for a buyer. It takes six months and 2 blocks of your time each month, and it often fails.', () => { act.sell(S); upd(); }), nosell: () => { S.sale = null; upd(); toast('You kept Webber.'); },
    accept: () => sure('accept', `Press again to sell Webber for ${usd(S.sale?.offer || 0)}. This ends the company for you.`, () => { acceptSale(S); save(); draw(); finish(); }),
    ...lab.acts(x, y), ...talk.acts(x, y), ...week.acts(x, y), ...cash.acts(x, y), per: () => { ui.per = x; draw(); }, stop: () => { ui.stop = x; draw(); },
    content: () => { act.content(S, x, +y); upd(); feed(); W?.relabel(); }, msg: () => { S.mk.msg = x; upd(); }, mteam: () => { S.mk.team = x; upd(); }, jpart: () => { ui.part = x; draw(); }, proc: () => { ui.proc = x; ui.pstep = 0; draw(); }, pstep: () => { ui.pstep = Math.max(0, +x); draw(); },
    adopt: () => { const r = act.adopt(S, x); upd(); toast(r === 'ok' ? `Webber now sells this way: ${PROC[x].name.toLowerCase()}.` : r); }, copyproc: () => copy(checklist(x)),
    run: () => run(x), quarter: () => run(null, 3), pick: () => pickCard(+x), lesson: () => lesson(x), practice: () => practice(5, 'Practice', draw), ans: () => answer(x), nextq: () => { quiz.i++; ask(); }, back: () => back(x),
    client: () => { scene = 'businesses'; W?.show('businesses'); feed(); choose(+x); draw(); if (innerWidth < 900) { tab = 'desk'; draw(false); scrollTo(0, 0); } }, linkfrom: () => { linking = +x; caption(); }, unlink: () => { linking = null; caption(); }, link: () => tie(+$('#la').value, +$('#lb').value),
    shut: () => sure('shut', 'Press again to close this company for good.', () => { S.over = { type: 'closed', month: S.month }; save(); after = null; draw(); finish(); }), front: () => { after = null; close(); location.hash = ''; front(); },
  })[a]?.();
});
document.addEventListener('input', e => {
  const t = e.target; if (t.name === 'start' || t.name === 'cost') { pickS[t.name] = t.value; return; }
  if (t.dataset.done) { if (t.checked) profile.done[t.dataset.done] = today(); else delete profile.done[t.dataset.done]; saveProfile(); return; }
  if ('auto' in t.dataset) { S.infra.auto = t.checked; save(); return draw(); } if ('country' in t.dataset) { S.country = t.value; save(); return draw(); } if (brain.input(t)) return;
  const k = t.dataset.set; if (!k) return; const v = +t.value; if (k === 'setup' || k === 'monthly') S.offer[k] = v; else if (k.startsWith('mk-')) { setPaid(S, k.slice(3), v); $('#o-adsum').textContent = usd(S.ads); } else if (k === 'draw') S.draw = v; else if (k === 'focus') S.product.focus = v; else if (k === 'conn') S.product.connShare = v;
  const o = $('#o-' + k); if (o) o.textContent = k === 'focus' ? pct(v) + ' software' : k === 'conn' ? pct(v) : usd(v);
  if (k === 'setup' || k === 'monthly') { const n = document.createElement('div'); n.innerHTML = views.offer(S); const a = $('#page aside'); if (a) a.innerHTML = $('aside', n).innerHTML; }
});
document.addEventListener('change', e => { brain.changed(e.target); if (e.target.dataset.set) { save(); $('#stats').innerHTML = stats(); if (e.target.dataset.set.startsWith('mk-')) { draw(); feed(); W?.relabel(); } } });
for (const t of ['pointermove', 'pointerdown', 'pointerout']) { document.addEventListener(t, chartHover); document.addEventListener(t, tips); }
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('g[role=button]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } if (e.key === 'Escape' && big && !dlg.open) $('.bigb').click(); });

// ---------- front page ----------
const NK = Object.keys(NICHES), demo = Array.from({ length: 58 }, (_, i) => ({ id: 1000 + i, niche: i < 26 ? NK[[0, 1, 2][i % 3]] : NK[i % 6], size: i % 7 === 3 ? 'ent' : i % 3 ? 'small' : 'mid', live: true, health: 90, left: 0, total: 1, monthly: 1 }));
let lastKey = '';
function scrub() {
  if (!W || intro.hidden) return; const p = Math.min(4, Math.max(0, scrollY / innerHeight)), n = Math.round(p < 1 ? 0 + p * 3 : p < 2 ? 3 + (p - 1) * 17 : Math.min(58, 20 + (p - 2) * 38)), soft = p < 2.3 ? 0 : Math.round(Math.pow((p - 2.3) / 1.7, 1.6) * 2600), st = 1 + Math.min(5, Math.floor(p * 1.45)), k3 = p < 3 ? 0 : Math.round((p - 3) * 20) / 20;
  const links = []; for (let i = 0; i < Math.floor(Math.max(0, p - 2.6) * 26); i++) { const a = (i * 7) % n, b = (i * 7 + 3 + i % 4) % n; if (a !== b) links.push([1000 + a, 1000 + b]); }
  const key = [n, Math.round(soft / 20), st, links.length, k3].join(); if (key !== lastKey) { lastKey = key; W.demo(demo.slice(0, n), links, soft, k3 * 1.1, st); }
  const wide = innerWidth > 860, past = Math.max(0, scrollY / innerHeight - 4); W.over({ r: 7.6 + p * 7, el: .3 + p * .1, az: .5 + p * .55, look: { x: 0, y: 1.1 - p * .2, z: 0 }, shift: wide ? [-.21, .02] : [0, .24] }); W.active = past < 1.1;
}
function front() {
  app.hidden = true; intro.hidden = false; document.body.className = 'home' + (wfail ? ' no3d' : ''); big = false; intro.prepend(stageEl); stageEl.className = ''; const g = loadGame();
  $('#cta').innerHTML = g && !g.S.over ? `<button class="btn big" data-act="resume">Continue in ${when(Math.max(1, g.S.month)).toLowerCase()}</button><button class="btn big ghost" data-act="new">Start again</button>` : '<button class="btn big" data-act="new">Start with one desk</button>';
  strips(); S = null; lab.leave(); talk.leave(); $('#models').innerHTML = ventureCards(); scrollTo(0, 0); lastKey = ''; world().then(w => { if (w) { w.reset(); w.show('businesses'); scrub(); } });
}
$('#below').innerHTML = `<section id="calls"><h2>Practise the call before you make it</h2><div class="how"><div><h3>Five buyers, two calls</h3><p>Ring a busy workshop owner or a freight boss. Get the meeting, make sure it happens, ask what the problem costs, and say your price. Every answer you give has a reason attached.</p><button class="btn" data-act="talk">Ring somebody</button></div><div><h3>Count your real week</h3><p>Tap a button for every person you contact and every call that happens. See what one new client really takes, and which step to fix.</p><button class="btn ghost" data-act="week">Count my week</button></div></div></section>
<section id="other"><h2>Or run a completely different business</h2><p class="intro">Ten kinds of company, three years each. They make money in different ways and fail for different reasons. Some of them are the companies Webber sells to.</p><div id="models"></div></section>
<section id="mine"><h2>Then look at your own business</h2><div class="how"><div><h3>Load your business notes</h3><p>Paste or choose the files where you keep your numbers. The simulator reads them in your browser, shows what it understood, and tells you which stage you are really at.</p><button class="btn" data-act="mine">Load my business</button></div><div><h3>See your real money</h3><p>Write down what came in and what went out. It draws where your money comes from, where it goes, and what you keep.</p><button class="btn" data-act="cash">Open my money</button></div><div><h3>Work out what a business is worth</h3><p>Enter profit, contracts and growth. See a price range, what pulls it down, and where the numbers come from.</p><button class="btn ghost" data-act="calc">Open the calculator</button></div></div></section>
<section id="how"><h2>How it teaches</h2><div class="how"><div><h3>You decide first, then read</h3><p>The game gives you a situation with no hint. After you choose, you see what happened, what the other choices lead to, and how someone who has built a company handles it.</p></div><div><h3>You always get a reason</h3><p>Every lost deal and every client who leaves tells you why. Each month names the one thing holding you back most.</p></div><div><h3>It remembers what you forget</h3><p>Lessons you get wrong return sooner, in short warm-ups and in your next company. The hidden market changes every time, so you cannot memorise a winning route.</p></div><div><h3>It points at the real Webber</h3><p>Every lesson ends with one thing to do in your real business this week.</p></div></div></section>
<section id="climbs"><h2>Three companies that made a similar climb</h2><p class="intro">None of them was quick. Bars run from founding to the latest milestone listed.</p>${climbs()}</section>${facts()}<section class="last"><h2>Your first job: get three people to pay you.</h2><button class="btn big" data-act="new">Start with one desk</button></section>`;
addEventListener('scroll', scrub, { passive: true }); addEventListener('resize', scrub);
front();
if (import.meta.env.DEV || location.hash === '#test') window.__w = { get V() { return lab.V; }, get S() { return S; }, set S(v) { S = v; draw(); feed(); }, get W() { return W; }, run, draw, feed };
