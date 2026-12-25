const K = 'webber.save.v1', P = 'webber.profile.v1';
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const profile = Object.assign({ lessons: {}, runs: [], done: {}, forecast: { n: 0, right: 0 }, lastWarm: '' }, get(P) || {});
export const saveProfile = () => set(P, profile);
export const loadGame = () => get(K);
export const saveGame = (S, snaps) => { if (!set(K, { S, snaps })) set(K, { S, snaps: snaps.slice(-2) }); };
export const loadVenture = () => get('webber.venture.v1');
export const saveVenture = V => set('webber.venture.v1', V);
export const clearGame = () => { try { localStorage.removeItem(K); } catch {} };
// Spaced practice: strong answers push a lesson further away, weak ones bring it straight back.
const GAP = [0, 1, 3, 7, 21, 60];
export function mark(id, grade) { const l = profile.lessons[id] ||= { box: 0, seen: 0, right: 0, weak: 0, last: '' }; l.seen++; l.last = today(); if (grade === 2) { l.right++; l.box = Math.min(5, l.box + 1); } else if (grade === 0) { l.weak++; l.box = Math.max(0, l.box - 2); } saveProfile(); return l; }
export const strength = id => profile.lessons[id] ? profile.lessons[id].box / 5 : 0;
export function due() { const t = Date.now(); return Object.entries(profile.lessons).filter(([, l]) => l.seen).map(([id, l]) => ({ id, s: (t - new Date(l.last + 'T00:00').getTime()) / 864e5 - GAP[l.box] - l.box * .1 + l.weak * .2 })).sort((a, b) => b.s - a.s).map(x => x.id); }
export const loadAsks = () => get('webber.asks.v1') || [];
export const saveAsks = a => set('webber.asks.v1', a);
export const loadBrain = () => get('webber.brain.v1');
export const saveBrain = b => b ? set('webber.brain.v1', b) : (() => { try { localStorage.removeItem('webber.brain.v1'); } catch {} })();
export const loadCalls = () => get('webber.calls.v1') || { n: 0, booked: 0, met: 0, signed: 0, ph: {}, me: '', co: '', voice: false };
export const saveCalls = c => set('webber.calls.v1', c);
export const loadWeek = () => get('webber.week.v1') || {};
export const saveWeek = w => set('webber.week.v1', w);
export const loadCash = () => { const c = get('webber.cash.v1'); return c && Array.isArray(c.list) ? c : { cur: 'usd', list: [] }; };
export const saveCash = c => set('webber.cash.v1', c);
