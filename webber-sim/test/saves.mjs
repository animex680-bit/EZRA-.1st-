// Writes example saves for browser tests: node test/saves.mjs outdir
import { play } from './bots.mjs'; import fs from 'fs';
const out = process.argv[2]; let done = {};
for (let k = 0; k < 40 && !done.win; k++) play('funded', { seed: 1000 + k * 77, start: 'full' }, 260, 2, S => { for (const n of [2, 3, 4, 5, 6]) if (S.stage === n && !done[n] && S.month - S.stages0?.[n] !== 0) { done[n] = 1; fs.writeFileSync(`${out}/s${n}.json`, JSON.stringify({ S: { ...S, pending: null }, snaps: [] })); } if (S.over?.type === 'win') { done.win = 1; fs.writeFileSync(`${out}/win.json`, JSON.stringify({ S, snaps: [] })); } });
console.log(Object.keys(done));
