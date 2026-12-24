// Where you look, and how you choose. The order of the methods follows Sackett et al. 2022: structured interviews predict job performance best,
// loose chats predict it poorly [S]. The sizes of the effects in the game are assumptions [M].
import { rnd, norm, clamp } from './engine.js';
import { ROLES } from './data.js';
export const WHERE = {
  boards:   { name: 'Job boards', fee: .2, q: 0, sd: .02, slow: 1, blurb: 'Hundreds of applications, most of them wrong. Median time to fill a job is 39 days.' },
  referral: { name: 'People your team knows', fee: .15, q: .03, sd: -.02, slow: .85, limit: S => 1 + Math.floor(Object.values(S.team).reduce((a, b) => a + b, 0) / 6), blurb: 'Usually your best source, and it runs dry. Too much of it and everyone is the same.' },
  outbound: { name: 'Write to people who are not looking', fee: .5, q: .05, sd: 0, slow: 1.15, blurb: 'Slow and tiring. It reaches the good ones, who already have a job.' },
  agency:   { name: 'Recruitment agency', fee: 2.4, q: .03, sd: 0, slow: .8, blurb: 'Fast. The fee is about a fifth of a year\'s pay, whether they stay or not.' },
  remote:   { name: 'Remote, lower-cost countries', fee: .35, q: 0, sd: .04, slow: 1.25, pay: .68, blurb: 'Same skill for about a third less pay. Costs you in time zones, contracts and writing everything down.' },
  juniors:  { name: 'Train beginners', fee: .15, q: -.2, sd: .02, slow: 1.7, pay: .55, grow: .012, blurb: 'Cheap and loyal. Useless for months, so somebody good must have time to teach them.' },
};
export const HOW = {
  chat:    { name: 'A good chat', cost: 0, q: -.08, sd: .15, blurb: 'You hire the person you would like to have lunch with. One of the weakest ways to predict who will do the job well.' },
  score:   { name: 'Same questions, scored', cost: .03, q: .01, sd: .1, blurb: 'Every candidate gets the same questions about the job, scored before anyone discusses them. The strongest single method in the research.' },
  sample:  { name: 'Scored questions and a work sample', cost: .1, q: .04, sd: .07, blurb: 'They do a small piece of the real job, paid. You see the work and not the talk.' },
  trial:   { name: 'All that and a paid trial project', cost: .35, q: .06, sd: .05, slow: 1.2, blurb: 'The clearest view, and good people with jobs often cannot do it. Best for contractors.' },
};
export const initPeople = S => { S.q ||= {}; S.px ||= {}; S.hp ||= {}; for (const r in ROLES) { S.team[r] ??= 0; S.ramp[r] ??= 0; S.q[r] ??= 1; S.px[r] ??= 1; S.hp[r] ??= { w: 'boards', h: 'chat' }; } };
export const hireCost = (S, r) => { const p = S.hp[r], w = WHERE[p.w], h = HOW[p.h]; return ROLES[r].pay * S.costMult * (.1 + w.fee + h.cost); };
export function brings(S, r, n) { // average in the new people, and say how good they turned out to be
  const p = S.hp[r], w = WHERE[p.w], h = HOW[p.h], was = Math.max(0, S.team[r] - n); let sum = 0;
  for (let i = 0; i < n; i++) sum += clamp(1 + w.q + h.q + (S.team.recruiter ? .03 : 0) + norm(S) * (h.sd + w.sd) * 1.1, .5, 1.35);
  S.q[r] = (S.q[r] * was + sum) / Math.max(1, S.team[r]); S.px[r] = (S.px[r] * was + (w.pay || 1) * n) / Math.max(1, S.team[r]); S.ramp[r] += n * ((w.slow || 1) * (h.slow || 1) - 1); return sum / n;
}
export function peopleStep(S) { for (const r in ROLES) { if (!S.team[r]) { S.q[r] = 1; S.px[r] = 1; } else if (S.px[r] < .9 && S.q[r] < 1) S.q[r] = Math.min(1, S.q[r] + .012); } }
export const hireRoom = S => Math.max(2, Math.ceil(Object.values(S.team).reduce((a, b) => a + b, 0) * .12)) + (S.team.recruiter || 0) * 2;
