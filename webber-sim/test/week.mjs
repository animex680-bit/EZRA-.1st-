import assert from 'node:assert/strict'; import { read, weeks, monday, totals } from '../src/engine/week.js';
const e = read({}); assert.equal(e.focus, 'contacted'); assert.ok(e.per > 200 && e.per < 280, `guess ${e.per}`); assert.ok(Object.values(e.rate).every(r => !r.own));
assert.equal(monday(new Date(2026, 11, 27)), '2026-12-21'); assert.equal(monday(new Date(2027, 0, 1)), '2026-12-28'); // a Sunday, and a week that crosses the year
assert.equal(read({ '2026-12-21': { contacted: 200, booked: 1 } }).focus, 'booked'); assert.equal(read({ '2026-12-21': { contacted: 70, booked: 4, talked: 0 } }).focus, 'talked');
assert.equal(read({ '2026-12-21': { contacted: 700, booked: 30, talked: 25, quoted: 20, clients: 0 } }).per, Infinity);
const L = { '2026-12-21': { contacted: 5 }, '2026-12-27': { contacted: 5 }, '2026-12-28': { contacted: 1 } }; assert.deepEqual(weeks(L).map(w => w[1].contacted), [1, 10]); assert.equal(totals(L, '2026-12-27').contacted, 6);
console.log('week ok');
