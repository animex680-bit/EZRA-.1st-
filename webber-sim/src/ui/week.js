import { STEPS, GUESS, monday, iso, weeks, read } from '../engine/week.js';
import { loadWeek, saveWeek } from '../store.js';
import { num, pct } from './bits.js';
const DO = {
  contacted: ['Contact more people', 'Everything else waits for this. Twenty a day, five days, is a hundred a week. Block the same hour each morning.'],
  booked: ['Fix the first ten seconds', 'People hear you and do not book. Change the opening sentence, not the number of calls.'],
  talked: ['Make booked calls happen', 'Send the invite while you are on the phone, remind them the day before and an hour before, and ask one question they can answer.'],
  quoted: ['Name the price on the call', 'You talk and no number is said. Ask what the problem costs them, then say your price and stop talking.'],
  clients: ['Find out why they say no', 'Ask everyone who said no one question: "What would have made this a yes?" Write the answers down word for word.'],
};
export function createWeek({ $, show, toast }) {
  let log = loadWeek(); const wk = () => weeks(log).find(w => w[0] === monday())?.[1] || {};
  function page() {
    log = loadWeek(); const w = wk(), R = read(log), W = weeks(log), f = R.focus && DO[R.focus], pm = R.per / 21.7, own = Object.values(R.rate).filter(r => r.own).length;
    show(`<h2 id="dt">Your real week</h2><p class="read">Count what you really did. Not in the game, in your business.</p>
      <div class="wk">${Object.entries(STEPS).map(([k, [t, h]]) => `<div class="al"><div><b>${t}</b><small>${h}</small></div><div class="step"><button data-act="wadd:${k}:-1" aria-label="One less: ${t.toLowerCase()}"${w[k] > 0 ? '' : ' disabled'}>−</button><output>${num(w[k] || 0)}</output><button data-act="wadd:${k}:1" aria-label="One more: ${t.toLowerCase()}">+</button>${k === 'contacted' ? `<button data-act="wadd:${k}:10" aria-label="Ten more people contacted">+10</button>` : ''}</div></div>`).join('')}</div>
      ${f ? `<section class="hold"><h3>Work on this: ${f[0].charAt(0).toLowerCase() + f[0].slice(1)}</h3><p>${f[1]}</p><p>${R.sure ? `Your own numbers say so: ${R.rate[R.focus].b} of ${R.rate[R.focus].a}.` : 'It is too early to judge anything else from your numbers.'}</p>${['booked', 'quoted', 'clients', 'contacted'].includes(R.focus) ? '<button class="btn sm" data-act="talk">Practise the call</button>' : '<button class="btn sm" data-act="tremind">Open the reminder messages</button>'}</section>` : R.t.contacted ? '<p class="note">No step stands out as the weak one. Do more of the same and keep counting.</p>' : ''}
      <h3>What one new client takes</h3>${R.per < Infinity ? `<p>About <b>${num(Math.round(R.per / 5) * 5)} people contacted</b>. To win one client a month, that is around <b>${Math.max(1, Math.ceil(pm))} a day</b>, five days a week.</p>` : '<p>One of your steps is still at zero, so there is no honest number to give yet. Fix that step first.</p>'}
      <div class="scroll"><table><thead><tr><th>Step</th><th>Rate used</th><th>Where it comes from</th></tr></thead><tbody>${Object.entries(R.rate).map(([k, r]) => `<tr><td>${STEPS[k][0]}</td><td>${pct(r.v, r.v < .1 ? 1 : 0)}</td><td>${r.own ? `Yours: ${num(r.b)} of ${num(r.a)}` : `My guess, until you have ${r.need} to count from. You have ${num(r.a)}.`}</td></tr>`).join('')}</tbody></table></div>
      ${W.length ? `<h3>Week by week</h3><div class="scroll"><table><thead><tr><th>Week of</th>${['Contacted', 'Booked', 'Happened', 'Priced', 'Won'].map(t => `<th>${t}</th>`).join('')}</tr></thead><tbody>${W.slice(0, 10).map(([d, x]) => `<tr><td>${new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</td>${Object.keys(STEPS).map(k => `<td>${num(x[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
      <p class="mute">Saved in this browser only. ${own ? 'Small counts jump around, so do not change everything after one bad week.' : 'All rates are still my guesses, not facts about your market.'} After about fifty calls you can see which objections come up often. You need several hundred to know which answer works better.</p>
      <div class="row"><button class="btn" data-act="talk">Practise a call</button><button class="btn ghost" data-act="mine">My business numbers</button></div>`, { cls: 'wide' });
  }
  function add(k, n) { const d = iso(new Date()), w = wk(); n = Math.max(+n, -(w[k] || 0)); if (!n) return; const x = log[d] ||= {}; x[k] = (x[k] || 0) + n; if (saveWeek(log) === false) toast('Your browser would not save this.'); const D = $('#dlg'), y = D.scrollTop, a = document.activeElement?.dataset?.act; page(); D.scrollTop = y; if (a) D.querySelector(`[data-act="${a}"]:not([disabled])`)?.focus({ preventScroll: true }); }
  return { acts: (x, y) => ({ week: page, wadd: () => add(x, y) }) };
}
