import * as THREE from 'three';
import { C, BUILD, building, box, cyl, merge, mat, part, threads, webberHQ, hash, person } from './kit.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = V(0, 1, 0), tint = new THREE.Color();
export const put = (mesh, i, x, y, z, ry = 0, s = 1, sy = s) => { Q.setFromAxisAngle(UP, ry); mesh.setMatrixAt(i, M.compose(V(x, y, z), Q, V(s, sy, s))); };
export const ground = r => { const g = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.02, .5, 90), new THREE.MeshLambertMaterial({ color: C.paper2 })); g.position.y = -.26; g.receiveShadow = true; return g; };
export const inst = (geo, n) => { const m = new THREE.InstancedMesh(geo, mat(), n); m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; };

// ---------- 1. Businesses: every client is a building, every connection a thread
export function businesses() {
  const g = new THREE.Group(), N = 150, SMALL = 900; const th = threads(700); g.add(ground(17), th.mesh);
  const rings = new THREE.Mesh(new THREE.RingGeometry(5.1, 5.16, 120), new THREE.MeshBasicMaterial({ color: C.sand })); rings.rotation.x = -Math.PI / 2; rings.position.y = .005; const r2 = rings.clone(); r2.geometry = new THREE.RingGeometry(10.4, 10.46, 140); g.add(rings, r2);
  const b = {}; for (const k in BUILD) for (let v = 0; v < 3; v++) { const m = b[k + v] = inst(building(k, v), N); m.userData.k = k + v; g.add(m); }
  const cube = inst(merge([box(.34, .5, .34, C.white, 0, 0, 0), box(.38, .06, .38, C.teal, 0, .5, 0)]), SMALL); g.add(cube);
  const crane = inst(merge([cyl(.03, .03, 1.5, C.gold, .8, 0, -.6, 6), box(1.3, .05, .05, C.gold, .35, 1.5, -.6), cyl(.01, .01, .5, C.ink, -.15, 1, -.6, 5)]), N); g.add(crane);
  const halo = new THREE.Mesh(new THREE.RingGeometry(.95, 1.1, 48), new THREE.MeshBasicMaterial({ color: C.thread })); halo.rotation.x = -Math.PI / 2; halo.position.y = .02; halo.visible = false; g.add(halo);
  let hq = null, hqStage = 0, spots = new Map(), ids = {}, born = new Map(), clock = 0, last = null;
  let still = false; const tb = new Map(); // when each thread was first tied
  const birth = k => { if (!tb.has(k)) tb.set(k, still ? -9 : clock); return tb.get(k); };
  const slotOf = new Map(); // a client keeps its plot for life
  const plot = i => { const a = i * 2.39996 + .5, r = 2.6 + 1.02 * Math.sqrt(i + .4) * 1.18; return V(Math.cos(a) * r, 0, Math.sin(a) * r); };
  const setHQ = s => { if (s === hqStage) return; if (hq) { g.remove(hq); hq.geometry.dispose(); } hq = new THREE.Mesh(webberHQ(s), mat()); hq.castShadow = hq.receiveShadow = true; hq.userData.hq = 1; hqStage = s; g.add(hq); };
  function layout(list, links, soft, dens, stage) {
    setHQ(stage); const have = new Set(list.map(c => c.id)); for (const k of [...slotOf.keys()]) if (!have.has(k)) { slotOf.delete(k); born.delete(k); tb.delete('c' + k); }
    const taken = new Set(slotOf.values()); let nx = 0;
    for (const c of list) if (!slotOf.has(c.id)) { while (taken.has(nx)) nx++; slotOf.set(c.id, nx); taken.add(nx); born.set(c.id, clock); }
    last = { list: list.filter(c => slotOf.get(c.id) < 118), links, soft, dens }; spots.clear(); for (const c of last.list) spots.set(c.id, plot(slotOf.get(c.id)));
    th.reset(); const top = .55 + stage * .5;
    for (const c of last.list) { const p = spots.get(c.id); th.add(V(0, top, 0), V(p.x, c.live ? .85 : 1.2, p.z), { h: 1.4 + p.length() * .12, r: c.size === 'ent' ? .06 : .034, c: c.live ? (c.health < 45 ? C.sand : C.plum) : C.gold, pulse: c.live ? 1 : 0, ph: hash(c.id), born: birth('c' + c.id) }); }
    for (const [a, z] of links) { const p = spots.get(a), q = spots.get(z); if (p && q) th.add(V(p.x, .8, p.z), V(q.x, .8, q.z), { h: 1.1 + p.distanceTo(q) * .3, r: .062, c: C.thread, ph: hash(a + z), born: birth(a + '-' + z) }); }
    const n = soft > 0 ? Math.min(SMALL, Math.round(Math.pow(soft, .78))) : 0, base = 10.9; cube.count = n; const sp = [];
    for (let i = 0; i < n; i++) { const a = i * 2.39996, r = base + 5.2 * Math.sqrt((i % 300 + .5) / 300), s = .6 + hash(i) * .9 + (i > 300 ? .3 : 0) + (i > 600 ? .4 : 0), k = a + (i > 300 ? .02 : 0); const p = V(Math.cos(k) * r, 0, Math.sin(k) * r); put(cube, i, p.x, 0, p.z, hash(i + 3) * 1.5, .9, s); tint.set(i % 7 === 0 ? C.gold : i % 5 === 0 ? C.sand : '#ffffff'); cube.setColorAt(i, tint); sp.push(p.setY(s * .5)); }
    cube.instanceMatrix.needsUpdate = true; if (cube.instanceColor) cube.instanceColor.needsUpdate = true;
    const L = Math.min(260, Math.round(n * dens * .55)); for (let i = 0; i < L; i++) { const w = Math.min(SMALL, 10 + i * 2); if (w > n) break; const p = sp[Math.floor(hash(i * 3 + 1) * w)], q = sp[Math.floor(hash(i * 3 + 2) * w)]; if (p !== q && p.distanceTo(q) < 14) th.add(p, q, { h: .6 + p.distanceTo(q) * .28, r: .036, c: i % 3 ? C.thread : C.teal, ph: hash(i), born: birth('s' + i) }); }
    for (let i = 0; i < Math.min(12, n); i++) { const p = sp[Math.floor(i * n / 12)]; th.add(V(0, top, 0), p, { h: 3, r: .05, c: C.teal, ph: hash(i + 9) }); }
    th.done(); place();
  }
  function place() {
    if (!last) return; const cnt = {}; ids = {}; let cr = 0; for (const k in b) { cnt[k] = 0; ids[k] = []; }
    for (const c of last.list) {
      const p = spots.get(c.id), k = c.niche + Math.floor(hash(c.id * 1.7) * 3), i = cnt[k]++, age = clamp((clock - (born.get(c.id) ?? 0)) / .7), e = 1 - Math.pow(1 - age, 3), s = (c.size === 'ent' ? 1.25 : c.size === 'mid' ? .98 : .74) * (.05 + .95 * e);
      put(b[k], i, p.x, 0, p.z, Math.atan2(p.x, p.z), s, s * (c.live ? 1 : .35 + .5 * (1 - c.left / Math.max(.1, c.total)))); ids[k][i] = c.id;
      tint.set(!c.live ? '#d8c4ba' : c.health < 45 ? '#b99a94' : '#ffffff'); b[k].setColorAt(i, tint); if (!c.live) put(crane, cr++, p.x, 0, p.z, Math.atan2(p.x, p.z), .8);
    }
    crane.count = cr; crane.instanceMatrix.needsUpdate = true; for (const k in b) { b[k].count = cnt[k]; b[k].instanceMatrix.needsUpdate = true; if (b[k].instanceColor) b[k].instanceColor.needsUpdate = true; b[k].computeBoundingSphere(); }
  }
  const clamp = x => Math.max(0, Math.min(1, x));
  return { group: g, cam: { r: 15, y: .62, look: V(0, .5, 0), min: 7, max: 34 },
    update(S) { layout(S.clients, S.links, S.sw.count, S.sw.count ? 1 - Math.exp(-S.sw.links / Math.max(20, S.sw.count)) : 0, S.stage); this.cam.want = S.sw.count > 5 ? 30 : S.clients.length > 30 ? 25 : S.clients.length > 8 ? 19 : S.clients.length > 3 ? 14 : 11; },
    demo(...a) { layout(...a); }, still(x) { still = x; },
    reset() { tb.clear(); slotOf.clear(); born.clear(); last = null; },
    tick(t, dt) { clock = t; th.m.uniforms.uT.value = t; if (last?.list.some(c => t - (born.get(c.id) ?? 0) < .8)) place(); if (halo.visible) halo.scale.setScalar(1 + .06 * Math.sin(t * 4)); },
    pick(ray) { const h = ray.intersectObjects([...Object.values(b), hq].filter(Boolean), false)[0]; if (!h) return null; return h.object.userData.hq ? { hq: 1 } : { client: ids[h.object.userData.k][h.instanceId] }; },
    select(id) { const p = spots.get(id); halo.visible = !!p; if (p) halo.position.set(p.x, .02, p.z); }, at: id => id === 'hq' ? V(0, .9 + hqStage * .58, 0) : spots.get(id) && V(spots.get(id).x, 1.35, spots.get(id).z) };
}

// ---------- 2. Office: the team, and who is drowning
export const RC = { founder: C.thread, builder: C.teal, seller: C.gold, sdr: '#e58a4e', ops: C.plum, csm: '#7fb5ae', manager: C.ink, engineer: '#3f7f94', marketer: '#c2557a', infra: '#6b7f2e', finance: '#8a5a2b', recruiter: '#b98ad0' };
export function office() {
  const g = new THREE.Group(); g.add(ground(11)); const W = 6.4, D = 4.4, H = 1.55, CAP = 220;
  const floorG = merge([box(W + .3, .14, D + .3, C.white, 0, 0, 0), box(.1, H, D + .3, C.paper, -W / 2 - .1, .14, 0), box(W + .3, H, .1, C.sand, 0, .14, -D / 2 - .1), ...[-2.2, -.7, .8, 2.3].flatMap(x => [box(.95, .75, .04, C.sky, x, .55, -D / 2 - .03), box(.05, .75, .06, C.white, x, .55, -D / 2 - .02)])]);
  const roofG = merge([box(W + .4, .1, .5, C.ink, 0, 0, -D / 2), box(.5, .1, D + .4, C.ink, -W / 2, 0, 0)]);
  const deskG = merge([box(.62, .05, .36, '#b5714d', 0, .32, 0), box(.05, .32, .3, C.plum, -.27, 0, 0), box(.05, .32, .3, C.plum, .27, 0, 0), box(.26, .18, .02, C.ink, 0, .4, -.08), box(.22, .14, .005, C.sky, 0, .42, -.068), box(.05, .05, .05, C.ink, 0, .36, -.08)]);
  const paperG = merge([box(.2, .035, .15, '#ffffff', 0, 0, 0), box(.19, .035, .15, C.paper2, .01, .035, .01, .1), box(.2, .035, .14, '#ffffff', 0, .07, 0, -.08)]);
  const floors = inst(floorG, 8), roofs = inst(roofG, 1), desks = inst(deskG, CAP), papers = inst(paperG, 420); const ppl = {}; for (const r in RC) { ppl[r] = inst(person(RC[r]), CAP); ppl[r].userData.r = r; g.add(ppl[r]); } g.add(floors, roofs, desks, papers);
  const props = inst(merge([cyl(.13, .1, .2, C.thread, 0, 0, 0), part(new THREE.IcosahedronGeometry(.24, 0), '#3f7d56', 0, .42, 0), part(new THREE.IcosahedronGeometry(.16, 0), '#5a9a6d', .1, .62, .04)]), 16); g.add(props);
  let nF = 1, seats = [], ratio = 1;
  return { group: g, cam: { r: 9.5, y: .5, look: V(0, 1, 0), min: 6, max: 22, az: .62, sway: 1, lim: [.12, 1.4] },
    update(S, util) {
      const team = [['founder', 1], ...Object.entries(S.team)].flatMap(([r, n]) => Array(Math.max(0, n)).fill(r)); ratio = Math.max(1, Math.ceil(team.length / 170));
      const cnt = {}; let show = []; for (const r of team) { cnt[r] = (cnt[r] || 0) + 1; if (r === 'founder' || cnt[r] % ratio === 0 || cnt[r] === 1 && S.team[r] < ratio) show.push(r); }
      nF = Math.min(8, Math.max(1, Math.ceil(show.length / 24))); const per = Math.ceil(show.length / nF); const cols = 6; seats = []; floors.count = nF; for (let f = 0; f < nF; f++) put(floors, f, 0, f * (H + .14), 0);
      put(roofs, 0, 0, nF * (H + .14), 0); roofs.count = 1; const k = {}; let pc = 0; const over = Math.max(0, Math.min(1.6, util - .75));
      show.forEach((r, i) => { const f = Math.floor(i / per), j = i % per, few = show.length < 7, x = few ? -1.6 + j % 3 * 1.6 : -W / 2 + .7 + j % cols * 1.0, z = few ? -.9 + Math.floor(j / 3) * 1.5 : -D / 2 + .75 + Math.floor(j / cols) * .98, y = f * (H + .14) + .14;
        put(desks, i, x, y, z); const n = k[r] = (k[r] || 0) + 1; put(ppl[r], n - 1, x + (hash(i) - .5) * .06, y, z + .34, Math.PI + (hash(i + 5) - .5) * .5, r === 'founder' ? 1.12 : 1); seats.push({ r, x, y, z });
        const hot = r === 'builder' || r === 'founder' && !S.team.builder; const piles = hot ? Math.round(over * 7) : 0; for (let q = 0; q < piles && pc < 420; q++) put(papers, pc++, x + .2 - (q % 2) * .42, y + .37 + Math.floor(q / 2) * .105, z + .06, hash(i + q)); });
      desks.count = show.length; papers.count = pc; let pp = 0; for (let f = 0; f < nF; f++) for (const x of [-W / 2 + .3, W / 2 - .3]) put(props, pp++, x, f * (H + .14) + .14, D / 2 - .3, f); props.count = pp; for (const r in ppl) { ppl[r].count = k[r] || 0; ppl[r].instanceMatrix.needsUpdate = true; ppl[r].computeBoundingSphere(); } for (const m of [floors, roofs, desks, papers, props]) m.instanceMatrix.needsUpdate = true;
      this.cam.look.y = nF * H * .5; this.cam.want = 8 + nF * 1.5; this.ratio = ratio;
    }, tick() {}, pick(ray) { const h = ray.intersectObjects(Object.values(ppl), false)[0]; return h ? { role: h.object.userData.r } : null; }, select() {}, at: k => { const s = seats.find(x => x.r === k); return s && V(s.x, s.y + .85, s.z + .3); } };
}

// ---------- 3. Machine: work moving from stranger to money, piling up where the business is stuck
export const STN = ['find', 'meet', 'close', 'build', 'cash'];
export function machine() {
  const g = new THREE.Group(); g.add(ground(12.5)); const X = i => -7.2 + i * 3.6;
  const belts = []; const frame = new THREE.Mesh(merge([box(15.6, .12, .9, C.ink, 0, .72, 0), ...[-6, -3, 0, 3, 6].flatMap(x => [box(.1, .72, .1, C.plum, x, 0, .3), box(.1, .72, .1, C.plum, x, 0, -.3)]), box(15.6, .08, .06, C.sand, 0, .84, .46), box(15.6, .08, .06, C.sand, 0, .84, -.46)]), mat()); frame.castShadow = frame.receiveShadow = true; g.add(frame);
  const ST = [
    merge([part(new THREE.CylinderGeometry(1, .28, 1, 4, 1, true), C.teal, 0, 2.55, 0, Math.PI / 4), part(new THREE.CylinderGeometry(.98, .26, 1, 4), C.ink, 0, 2.53, 0, Math.PI / 4), box(.44, .7, .44, C.teal, 0, 1.4, 0), box(.1, 2, .1, C.plum, -.7, 0, -.7), box(.1, 2, .1, C.plum, .7, 0, -.7)]),
    merge([box(1.5, .1, 1.5, C.white, 0, 1.95, 0), ...[-.65, .65].flatMap(x => [box(.12, 1.95, .12, C.plum, x, 0, -.65), box(.12, 1.95, .12, C.plum, x, 0, .65)]), part(new THREE.SphereGeometry(.3, 16, 12), C.gold, -.28, 2.42, 0), box(.7, .4, .1, C.white, .3, 2.3, 0), part(new THREE.ConeGeometry(.1, .2, 4), C.white, .05, 2.24, 0, 0, 0, 2)]),
    merge([box(1.4, .28, 1.3, C.thread, 0, 2.1, 0), box(.16, 2.1, .16, C.ink, -.6, 0, -.56), box(.16, 2.1, .16, C.ink, .6, 0, -.56), cyl(.18, .18, .6, C.white, 0, 1.5, 0), cyl(.34, .34, .12, C.ink, 0, 1.4, 0), box(.5, .5, .06, C.white, 0, 2.38, .5), box(.34, .04, .02, C.thread, 0, 2.55, .54), box(.24, .04, .02, C.ink, -.04, 2.68, .54)]),
    merge([box(1.7, 1.15, 1.4, C.sand, 0, 1.02, 0), box(1.8, .1, 1.5, C.plum, 0, 2.17, 0), box(.1, 1, 1.2, C.plum, -.7, 0, 0), box(.1, 1, 1.2, C.plum, .7, 0, 0), part(new THREE.TorusGeometry(.32, .1, 8, 9), C.teal, -.35, 1.65, .74), part(new THREE.TorusGeometry(.2, .08, 8, 8), C.gold, .24, 1.45, .74), cyl(.1, .1, .6, C.ink, .5, 2.2, -.4)]),
    merge([box(1.4, 1.5, 1.2, C.ink, .2, 0, 0), box(1.16, 1.24, .06, C.plum, .2, .13, .6), part(new THREE.TorusGeometry(.26, .05, 8, 20), C.gold, .2, .75, .66), ...[0, 1, 2].map(i => part(new THREE.BoxGeometry(.05, .56, .05), C.gold, .2, .75, .67, 0, 0, i * Math.PI / 3))]) ];
  const meshes = ST.map((geo, i) => { const m = new THREE.Mesh(geo, mat()); m.position.x = X(i); m.castShadow = m.receiveShadow = true; m.userData.st = STN[i]; g.add(m); return m; });
  const flag = new THREE.Mesh(merge([cyl(.035, .035, 1.5, C.ink, 0, 0, 0, 8), part(new THREE.ConeGeometry(.28, .7, 3), C.thread, .3, 1.25, 0, 0, 0, -Math.PI / 2)]), mat()); flag.castShadow = true; g.add(flag);
  const ball = inst(part(new THREE.IcosahedronGeometry(.15, 1), '#ffffff'), 130), coin = inst(part(new THREE.CylinderGeometry(.24, .24, .07, 18), C.gold), 240), pile = inst(part(new THREE.IcosahedronGeometry(.16, 1), '#ffffff'), 260); g.add(ball, coin, pile);
  let rate = [.2, .2, .2, .2, .2], bal = Array.from({ length: 60 }, (_, i) => ({ x: hash(i) * 14.4 - 7.2, z: (hash(i + 7) - .5) * .5 })), stuck = 0, F = null;
  return { group: g, cam: { r: 18, y: .4, look: V(.7, 1.1, 0), min: 8, max: 26, az: .35, sway: 1, lim: [-1.25, 1.25], tall: { az: .98, r: 17.5, y: .5 } }, meshes,
    update(S, util, R) {
      const f = R?.flow || { meetings: 0, wins: 0, open: S.opps.length, closeCap: 1, cap: 1, need: 0, billed: 0 }; F = f; const lv = x => Math.min(1, Math.log10(1 + x) / 2.2);
      rate = [.12 + lv(f.meetings * 3), .1 + lv(f.meetings * 2), .05 + lv(f.wins * 4), .05 + lv((f.live || 0))]; const k = R?.block?.k; stuck = { leads: 0, proof: 1, offer: 1, trust: 2, close: 2, deliver: 3, energy: 3, lead: 3, product: 3, infra: 3, keep: 3, cash: 4, market: 0 }[k] ?? 0;
      flag.position.set(X(stuck) + .75, stuck === 4 ? 1.5 : 2.3, -.4); const q = [0, 0, Math.min(60, Math.round(Math.max(0, f.open - f.closeCap * .5) * 3 + f.open)), Math.min(90, Math.round(Math.max(0, util - .5) * 34)), 0]; let n = 0;
      q.forEach((c, s) => { for (let i = 0; i < c; i++) { const lay = Math.floor(i / 14), a = hash(i + s * 50) * 6.283, r = Math.sqrt(hash(i * 3 + s)) * (1 - lay * .13) * .85; put(pile, n, X(s) - 1.7 + Math.cos(a) * r * .8, .16 + lay * .23 + (Math.abs(Math.sin(a) * r) < .5 ? .72 : 0), Math.sin(a) * r * 1.2, 0, 1); tint.set(s === 3 ? C.thread : C.gold); pile.setColorAt(n++, tint); } }); pile.count = n; pile.instanceMatrix.needsUpdate = true; if (pile.instanceColor) pile.instanceColor.needsUpdate = true;
      const coins = S.cash <= 0 ? 0 : Math.min(230, Math.round(Math.pow(Math.log10(S.cash / 400 + 1), 2) * 11)); for (let i = 0; i < coins; i++) { const s = Math.floor(i / 16); put(coin, i, X(4) + 1.35 + (s % 4) * .56, .04 + (i % 16) * .075, -.6 + Math.floor(s / 4) * .6 + (hash(i) - .5) * .04); } coin.count = coins; coin.instanceMatrix.needsUpdate = true;
    },
    tick(t, dt) { ball.count = bal.length; bal.forEach((b, i) => { const s = Math.min(3, Math.max(0, Math.floor((b.x + 7.2) / 3.6))); b.x += dt * (.25 + rate[s] * 1.5); if (b.x > 7) { b.x = -7.2; } const vis = hash(i * 9 + Math.floor((b.x + 7.2) / 3.6)) < .16 + rate[s] * .85; put(ball, i, b.x, 1.0, b.z, t + i, vis ? 1 : .0001); tint.set(b.x > 3.6 ? C.gold : b.x > 0 ? C.thread : b.x > -3.6 ? C.sky : '#fff'); ball.setColorAt(i, tint); }); ball.instanceMatrix.needsUpdate = true; if (ball.instanceColor) ball.instanceColor.needsUpdate = true; flag.rotation.y = Math.sin(t * 2) * .3; const press = meshes[2]; press.scale.y = 1 + .015 * Math.sin(t * 6); },
    pick(ray) { const h = ray.intersectObjects(meshes, false)[0]; return h ? { station: h.object.userData.st } : null; }, select() {}, at: k => { const i = STN.indexOf(k); return i < 0 ? null : V(X(i), i === 0 ? 3.35 : i === 4 ? 1.95 : 3.0, 0); } };
}
