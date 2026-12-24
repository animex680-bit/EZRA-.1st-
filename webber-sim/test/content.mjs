import { LESSONS } from '../src/content/lessons.js'; import { CARDS } from '../src/content/cards.js'; import { newGame, step, applyFx } from '../src/engine/engine.js'; import { SYSTEMS } from '../src/engine/data.js'; import fs from 'fs';
let bad = 0; const e = m => { bad++; console.log('FAIL', m); };
const used = new Set([...CARDS.map(c => c.lesson), ...Object.values(SYSTEMS).map(s => s.lesson), ...[...fs.readFileSync('src/engine/engine.js', 'utf8').matchAll(/lesson: '(\w+)'/g)].map(m => m[1])]);
for (const l of used) if (!LESSONS[l]) e('missing lesson ' + l);
for (const l in LESSONS) { const x = LESSONS[l]; if (!used.has(l)) e('lesson never surfaces ' + l); for (const k of ['stage', 'title', 'who', 'cred', 'basis', 'idea', 'use', 'q', 'why', 'url', 'src']) if (!x[k]) e(l + ' lacks ' + k); if (x.o.length !== 3 || x.a > 2) e(l + ' quiz'); }
const ans = [0, 0, 0]; for (const l in LESSONS) ans[LESSONS[l].a]++; console.log('quiz answer positions', ans, 'lessons', Object.keys(LESSONS).length, 'cards', CARDS.length);
const S = newGame({ seed: 5, start: 'backed' }); S.offer.monthly = 700; for (let i = 0; i < 14; i++) step(S);
for (const c of CARDS) { if (new Set(c.o.map(o => o.g)).size < 2) e(c.id + ' no contrast'); if (!c.o.some(o => o.g === 2)) e(c.id + ' no strong option'); for (const o of c.o) { if (o.chance && !o.rb) e(c.id + ' chance lacks rb'); for (const f of [o.fx, o.bad]) { const T = structuredClone(S); T.stage = 4; T.product.started = true; T.sw.mrr = 1e4; applyFx(T, f); if (![T.cash, T.energy, T.rep, T.sw.mrr, T.sysProg].every(Number.isFinite)) e(c.id + ' NaN'); } } }
console.log(bad ? bad + ' problems' : 'content ok'); process.exit(bad ? 1 : 0);
