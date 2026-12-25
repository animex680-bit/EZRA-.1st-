// Marketing. Organic work builds something that lasts and fades slowly. Paid ads bring people while the money flows, and stop the month it stops.
// [S] a published figure, read through a search summary. [M] an assumption of mine.
import { NICHES, SIZES } from './data.js';
const sum = (a, f = x => x) => a.reduce((n, x) => n + f(x), 0), lim = (x, a, b) => Math.max(a, Math.min(b, x));
// grow: what one block a month adds. fade: share lost each month. top: conversations a month when fully built. bend: how late it pays off. All [M].
export const ORG = {
  posts:  { name: 'Helpful posts', short: 'Posts', where: 'LinkedIn, Facebook groups, trade forums', grow: 5, fade: .1, top: 4.4, bend: 1.4, win: 1.12, slow: 'First results after 3 to 6 months. Fades fast when you stop.' },
  video:  { name: 'Videos', short: 'Videos', where: 'YouTube and short clips of real work', grow: 3, fade: .03, top: 5, bend: 1.5, win: 1.18, slow: 'First results after 6 to 9 months. A good video keeps working for years.' },
  search: { name: 'Articles people search for', short: 'Articles', where: 'Your site, found on Google and by AI assistants', grow: 2.6, fade: .025, top: 7, bend: 1.9, win: 1.15, slow: 'The slowest start, often a year. Then it can bring people every month.' },
  ask:    { name: 'Asking for introductions', short: 'Introductions', where: 'Happy clients, and firms that sell to the same people', grow: 0, fade: 0, top: 0, bend: 1, win: 1.6, slow: 'Works at once, but only if you have happy clients.' },
};
// cost: dollars for one real conversation at small budgets
export const PAID = {
  gads:  { name: 'Search ads', short: 'Search', where: 'Google, to people typing the problem right now', cost: 380, win: 1.05, note: 'A Google ad lead cost about $70 on average in 2025. I assume one lead in four or five becomes a conversation.' }, // [S] lead, [M] rate
  li:    { name: 'LinkedIn ads', short: 'LinkedIn', where: 'Chosen job titles at chosen companies', cost: 620, win: .97, note: 'B2B advertisers paid about $202 for a LinkedIn lead in 2025. I assume one lead in three becomes a conversation.' }, // [S] lead, [M] rate
  meta:  { name: 'Facebook and Instagram ads', short: 'Social', where: 'People scrolling, who were not looking for you', cost: 300, win: .75, note: 'A Facebook lead cost about $28 on average in 2025. These people were not looking for you, so few leads turn into conversations. That share is my assumption.' },
  again: { name: 'Ads to people who know you', short: 'Reminders', where: 'Shown only to people who saw your content or site', cost: 160, win: 1.15, note: 'The cheapest ads there are, but only if content already brought people in. The price is my assumption.' },
};
// Where each kind of buyer pays attention. 1 is average. [M]
export const REACH = {
  distribution:  [.9, .7, 1, 1.2, 1, 1, .5], logistics: [1, .7, 1, 1.2, 1, 1, .5], manufacturing: [.8, .9, 1.1, 1.1, 1, .9, .4], clinics: [.6, .8, 1.1, 1, 1, .6, 1], property: [.8, .8, 1, 1.1, 1.1, .7, 1],
  finance:       [1.2, .7, 1, 1.1, .9, 1.2, .4], autos: [.4, 1.3, .8, 1.1, .8, .3, 1.3], construction: [.5, 1.2, .8, 1.2, .9, .4, 1.3], ecommerce: [.9, 1.1, 1.2, .9, 1, .7, 1.3], firms: [1.2, .7, 1.1, 1.2, .9, 1.2, .6],
};
const AT = ['posts', 'video', 'search', 'ask', 'gads', 'li', 'meta'], SZ = { small: { li: .7, meta: 1.1 }, mid: { li: 1.15, meta: .6 }, ent: { li: 1.4, meta: .25, gads: .7, video: .8 } };
export const fit = (S, k) => k === 'again' ? 1 : (REACH[S.offer.niche][AT.indexOf(k)] || 1) * (SZ[S.offer.size]?.[k] || 1);
export const fitWord = v => v >= 1.1 ? 'Many of your buyers are here.' : v >= .8 ? 'Some of your buyers are here.' : 'Few of your buyers are here.';
export const knowsPlace = S => S.known[S.offer.niche] >= 1;
export const MSG = {
  us:    { name: 'About us', org: .35, ad: .5, eg: 'We are a leading automation agency with a passionate team.', say: 'The most common choice, and the weakest. Nobody is looking for you.' },
  offer: { name: 'A clear offer', org: .6, ad: 1, eg: 'We take invoice typing off your hands for a fixed monthly price.', say: 'Right for ads, where people decide in seconds. Dull as weekly content.' },
  teach: { name: 'Something useful', org: 1.15, ad: .8, eg: 'How to stop losing jobs to missed calls, in three steps.', say: 'Right for content. People follow what helps them, then remember who helped.' },
  proof: { name: 'A client result', org: 1.1, ad: 1.2, eg: 'Before and after: how one client stopped typing invoices.', say: 'Strong everywhere. You need at least one finished client, and their permission.' },
};
export const msgOf = S => S.mk.msg === 'proof' && !sum(Object.values(S.cases)) ? MSG.us : MSG[S.mk.msg];
const zero = o => Object.fromEntries(Object.keys(o).map(k => [k, 0]));
export function initMarket(S) { const m = S.mk ||= {}; m.org = { ...zero(ORG), ...m.org }; m.a = { ...zero(ORG), ...m.a }; m.paid = { ...zero(PAID), ...m.paid }; m.age = { ...zero(PAID), ...m.age }; m.msg ||= 'offer'; m.team ||= 'ads'; m.log ||= []; }
export const orgBlocks = S => S.mk ? sum(Object.values(S.mk.org)) : 0;
export const bestPaid = S => ['gads', 'li', 'meta'].sort((a, b) => fit(S, b) * PAID[b].win / PAID[b].cost - fit(S, a) * PAID[a].win / PAID[a].cost)[0];
// S.ads stays the total. Cards and older saves change it directly, so the split follows it.
export function syncAds(S) { const p = S.mk.paid, t = sum(Object.values(p)); if (Math.abs(t - S.ads) < 1) return; if (t > 0) for (const k in p) p[k] = Math.round(p[k] * S.ads / t); else p[bestPaid(S)] = Math.round(S.ads); }
export function setPaid(S, k, v) { syncAds(S); S.mk.paid[k] = v; S.ads = sum(Object.values(S.mk.paid)); }
export const fame = S => 1 - Math.exp(-(S.mk.a.posts + S.mk.a.video + S.mk.a.search) / 90);
export const happyN = S => S.clients.filter(c => c.live && c.monthly && c.health > 70).length;
const share = { ads: 0, half: .5, org: 1 };
export function hours(S, mkt = 0) { // your blocks, plus what your marketers put in
  const h = { ...S.mk.org }, extra = mkt * 4 * share[S.mk.team]; if (extra) { const own = ['posts', 'video', 'search'].filter(k => h[k] > 0), to = own.length ? own : [['posts', 'video', 'search'].sort((a, b) => fit(S, b) - fit(S, a))[0]]; for (const k of to) h[k] += extra / to.length; } return h;
}
export const grown = (S, a, h, e = 1) => { const o = {}; for (const k in ORG) { const O = ORG[k], x = a[k]; o[k] = lim(x + (1 - x / 100) * O.grow * Math.pow(Math.max(0, h[k]), .8) * msgOf(S).org * e - x * O.fade, 0, 100); } return o; };
const big = S => SIZES[S.offer.size].mult;
export function orgTalks(S, a, h) { const o = {}; for (const k in ORG) o[k] = k === 'ask' ? .19 * Math.pow(Math.min(40, happyN(S)), .7) * Math.sqrt(h.ask) * fit(S, 'ask') : ORG[k].top * Math.pow(a[k] / 100, ORG[k].bend) * fit(S, k) / big(S) ** .35; return o; }
export function paidTalks(S, paid, age, sv = 1, mkt = 0) {
  const o = {}, m = 1 + .3 * Math.min(4, mkt * (1 - share[S.mk.team])); for (const k in PAID) { const x = paid[k] * sv; if (x <= 0) { o[k] = 0; continue; } const learn = [.6, .8][Math.floor(age[k])] || 1; o[k] = Math.pow(x * fit(S, k) / PAID[k].cost, .82) * x / (x + 200) * learn * msgOf(S).ad * m / big(S) ** .45; if (k === 'again') o[k] = Math.min(o[k], 5 * fame(S)); } return o;
}
// What to expect if you keep this up. Averages only, so a real month will jump around these.
export function forecast(S, n = 24, stop = 99, mkt = 0) { let a = { ...S.mk.a }, age = { ...S.mk.age }; const h0 = hours(S, mkt), none = zero(ORG), off = zero(PAID), out = []; for (let i = 1; i <= n; i++) { const on = i <= stop, h = on ? h0 : none, p = on ? S.mk.paid : off; a = grown(S, a, h); const x = orgTalks(S, a, h), y = paidTalks(S, p, age, 1, mkt); for (const k in age) age[k] = p[k] > 0 ? age[k] + 1 : 0; out.push({ m: i, org: sum(Object.values(x)), paid: sum(Object.values(y)) }); } return out; }
// last year by channel: what went in, what came out
export function byChannel(S, n = 12) { const o = {}; for (const r of S.mk.log.filter(r => r.m > S.month - n)) for (const [k, v] of Object.entries(r.c)) { const t = o[k] ||= [0, 0, 0, 0, 0]; v.forEach((x, i) => t[i] += x); } return o; }
export const CHN = { ...Object.fromEntries(Object.entries({ ...ORG, ...PAID }).map(([k, v]) => [k, v.name])), outbound: 'Cold calls and messages', warm: 'People you already know', referral: 'Clients who told a friend', soft: 'Software, from everything you do' };
