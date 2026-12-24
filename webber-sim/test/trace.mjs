import { play } from './bots.mjs'; import { usd } from '../src/engine/engine.js';
const [,, bot='good', start='full', seed='1000', months='260'] = process.argv; const t=Date.now();
const S = play(bot,{seed:+seed,start,cost:'mid'},+months);
for (const h of S.hist) if (h.m%6===0||h.m<12) console.log(h.m,'st',h.stage,'cash',usd(h.cash),'mrr',usd(h.mrr),'sw',usd(h.sw),'net',usd(h.net),'head',h.head,'util',h.util);
console.log(S.stages,S.over,S.team,S.offer,'cl',S.clients.length,'rep',S.rep,S.systems,S.product,S.sw,S.report?.block, Date.now()-t,'ms');
