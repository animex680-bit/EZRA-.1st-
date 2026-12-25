// The call: two islands and a string telephone. The thread sags when trust is low, pulls tight when it is high, and snaps when somebody hangs up.
import * as THREE from 'three';
import { C, box, cyl, part, merge, mat } from './kit.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), mesh = g => { const m = new THREE.Mesh(g, mat()); m.castShadow = m.receiveShadow = true; return m; };
const wheel = (x, y, z, r = .2, w = .14) => part(new THREE.CylinderGeometry(r, r, w, 16), C.ink, x, y, z, 0, Math.PI / 2);
const SET = {
  garage: () => [box(.16, 1.7, .16, C.gold, -.95, 0, -.55), box(.16, 1.7, .16, C.gold, .95, 0, -.55), box(2.1, .09, .5, C.plum, 0, .86, -.55), box(1.55, .3, .74, C.teal, 0, 1.05, -.55), box(.85, .28, .66, '#8fc6c2', -.05, 1.35, -.55), wheel(-.5, 1.03, -.17), wheel(.5, 1.03, -.17), wheel(-.5, 1.03, -.93), wheel(.5, 1.03, -.93), ...[0, 1, 2].map(i => cyl(.27, .27, .16, i % 2 ? C.plum : C.ink, 1.35, i * .17, .5)), box(.7, .5, .36, C.thread, -1.35, 0, .3), box(.72, .06, .38, C.ink, -1.35, .5, .3)],
  clinic: () => [box(.5, .34, .5, C.white, 0, 0, -.5), part(new THREE.BoxGeometry(1.25, .13, .5), C.teal, 0, .52, -.5, 0, 0, .06), part(new THREE.BoxGeometry(.13, .85, .5), C.teal, .68, .9, -.5, 0, 0, -.35), cyl(.04, .04, 2, C.plum, -.95, 0, -.9), part(new THREE.CylinderGeometry(.03, .03, .8, 8), C.plum, -.6, 1.95, -.8, 0, 0, Math.PI / 2 - .2), part(new THREE.SphereGeometry(.18, 14, 10), C.gold, -.2, 1.86, -.72), box(1.5, 1.7, .1, C.white, .2, 0, -1.3), box(.16, .56, .03, C.thread, .2, .85, -1.24), box(.56, .16, .03, C.thread, .2, 1.05, -1.24)],
  store: () => [...[0, .62, 1.24].flatMap(y => [box(2.3, .07, .55, C.plum, 0, y + .1, -.75), ...[-.85, -.28, .3, .86].map((x, i) => box(.42, .3 + (i * 7 + y * 10 | 0) % 3 * .06, .4, [C.gold, C.teal, C.white, C.sand][(i + (y * 3 | 0)) % 4], x, y + .17, -.75))]), box(.07, 1.9, .55, C.ink, -1.18, 0, -.75), box(.07, 1.9, .55, C.ink, 1.18, 0, -.75), box(.5, .32, .4, C.sand, 1.2, 0, .35), box(.44, .28, .36, C.gold, 1.2, .32, .35, .3)],
  truck: () => [box(1.75, .95, .8, C.white, .3, .34, -.6), box(1.77, .16, .82, C.thread, .3, .62, -.6), box(.62, .72, .78, C.teal, -.95, .3, -.6), box(.1, .28, .62, C.sky, -1.24, .66, -.6), box(2.5, .1, .6, C.ink, -.05, .22, -.6), ...[-.9, .2, .85].flatMap(x => [wheel(x, .2, -.18), wheel(x, .2, -1.02)]), cyl(.02, .16, .34, C.gold, 1.25, 0, .45), cyl(.02, .16, .34, C.gold, .75, 0, .75)],
};
const you = () => [box(1.3, .08, .62, '#b5714d', 0, .72, -.1), box(.08, .72, .5, C.plum, -.55, 0, -.1), box(.08, .72, .5, C.plum, .55, 0, -.1), box(.52, .36, .04, C.ink, .15, .84, -.24), box(.46, .3, .01, C.sky, .15, .87, -.215), box(.2, .03, .15, C.white, -.35, .8, .02), cyl(.12, .1, .2, C.thread, -1, 0, -.6), part(new THREE.IcosahedronGeometry(.28, 0), '#3f7d56', -1, .45, -.6), box(2.1, 1.5, .1, C.white, 0, 0, -1), box(.7, .6, .04, C.sky, -.35, .6, -.94), box(.05, .6, .05, C.white, -.35, .6, -.93)];
const body = (c, skin) => [part(new THREE.CapsuleGeometry(.2, .42, 4, 14), c, 0, .45, 0), part(new THREE.SphereGeometry(.18, 18, 14), skin, 0, 1.06, 0), part(new THREE.CapsuleGeometry(.065, .34, 3, 10), c, .2, .84, .12, 0, -.5, -1.0), part(new THREE.CylinderGeometry(.11, .085, .17, 14), C.gold, .3, 1.06, .1, 0, 0, Math.PI / 2)];
function thread(a, b) {
  const T = 110, A = 6, P = 3, pos = [], idx = []; for (let p = 0; p < P; p++) { const o = p * (T + 1) * A; for (let i = 0; i <= T; i++) for (let j = 0; j < A; j++) pos.push(i / T, j / A * Math.PI * 2, p); for (let i = 0; i < T; i++) for (let j = 0; j < A; j++) { const q = o + i * A + j, r = o + i * A + (j + 1) % A; idx.push(q, q + A, r, r, q + A, r + A); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const u = { uT: { value: 0 }, uA: { value: a }, uB: { value: b }, uSag: { value: .9 }, uFray: { value: 0 }, uDir: { value: 0 }, uAmp: { value: 0 }, uCut: { value: 0 }, uGold: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: `
    uniform float uT,uSag,uFray,uDir,uAmp,uCut; uniform vec3 uA,uB; varying float vT,vS; varying vec3 vN;
    vec3 line(float t){ vec3 p=mix(uA,uB,t); p.y-=uSag*4.*t*(1.-t); p.y+=sin(t*46.-uT*20.*uDir)*.035*uAmp*sin(t*3.1416); p.z+=sin(uT*.8+t*5.)*.05*uSag*sin(t*3.1416);
      float L=distance(uA,uB); vec3 f=t<.5?uA:uB; float s=t<.5?t:1.-t; float side=t<.5?1.:-1.; float fall=s*L; vec3 h=f+vec3(side*max(0.,fall-f.y)*.8+side*.12*sin(fall*3.+uT*1.4*(1.-uCut)),-min(fall,f.y-.04),.08*sin(fall*5.)); float k=uCut*uCut*(3.-2.*uCut); return mix(p,h,k); }
    void main(){ float t=position.x,an=position.y,ply=position.z; vec3 p=line(t),d=normalize(line(min(t+.01,1.))-line(max(t-.01,0.))+vec3(1e-5)); vec3 n1=normalize(cross(d,vec3(.0,.3,1.))),n2=cross(n1,d);
      float mid=sin(t*3.1416); float w=t*58.+ply*2.094; float open=.02+.10*uFray*mid*(.6+.4*sin(t*17.+ply*4.)); p+=(n1*cos(w)+n2*sin(w))*open; vec3 n=n1*cos(an)+n2*sin(an); vT=t; vS=ply; vN=normalize(normalMatrix*n); gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p+n*(.0235+.012*uAmp*(1.-uCut)*smoothstep(0.,.05,fract(t*2.2-uT*.85*uDir))*(1.-smoothstep(.1,.2,fract(t*2.2-uT*.85*uDir)))),1.); }`, fragmentShader: `
    uniform float uT,uDir,uAmp,uCut,uGold,uFray; varying float vT,vS; varying vec3 vN;
    void main(){ if(abs(vT-.5)<.012*step(.02,uCut)) discard; vec3 c=mix(vec3(.70,.035,.006),vec3(.50,.02,.02),uFray); c=mix(c,vec3(.87,.40,.024),uGold); c*=.72+.16*vS*.5+.42*clamp(dot(vN,normalize(vec3(.3,.8,.5))),0.,1.);
      float x=fract(vT*2.2-uT*.85*uDir); float pulse=smoothstep(.0,.05,x)*(1.-smoothstep(.1,.2,x))*uAmp*(1.-uCut); c=mix(c,vec3(.95,.42,.01),pulse);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` });
  const me = new THREE.Mesh(g, m); me.frustumCulled = false; return { me, u };
}
export function phone() {
  const g = new THREE.Group(), X = 2.75, isl = c => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.75, .42, 64), new THREE.MeshLambertMaterial({ color: c })); m.position.y = -.21; m.receiveShadow = true; return m; };
  const L = new THREE.Group(), R = new THREE.Group(); L.position.set(-X, 0, .3); R.position.set(X, 0, -.3); L.add(isl(C.paper2), mesh(merge(you()))); R.add(isl(C.paper2)); g.add(L, R);
  const me = mesh(merge(body(C.thread, '#8d5a3c'))), it = mesh(merge(body(C.plum, '#c98f6b'))); me.position.set(.35, 0, .75); it.position.set(-.55, 0, .75); it.rotation.y = Math.PI; me.scale.setScalar(1.15); it.scale.setScalar(1.15); L.add(me); R.add(it);
  const A = V(-X + .35 + .46, 1.22, .3 + .75 + .11), B = V(X - .55 - .46, 1.22, -.3 + .75 - .11), th = thread(A, B); g.add(th.me);
  // the problem, as big as it feels to the buyer
  const N = 22, pile = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.15, 1), new THREE.MeshLambertMaterial({ color: C.thread }), N); pile.castShadow = true; pile.frustumCulled = false; R.add(pile); const spots = []; for (let l = 0, r = 3; r > 0; l++, r--) for (let i = 0; i < r; i++) for (let j = 0; j < (l ? r : 4); j++) spots.push([.55 + (i - (r - 1) / 2) * .29, .15 + l * .24, .95 + (j - ((l ? r : 4) - 1) / 2) * .29]); while (spots.length < N) spots.push([.55, .9, .95]);
  const sets = {}, D = new THREE.Object3D(); let set = null, trust = 34, need = 8, tT = 34, tN = 8, who = '', end = null, cut = 0, gold = 0, amp = 0, seen = -1, until = 0, now = 0, bob = 0;
  return { group: g, cam: { r: 10.2, y: .34, look: V(.15, .7, 0), min: 6, max: 18, az: .3, sway: 1, lim: [-.25, 1], tall: { r: 13.6, az: .86, y: .42 } },
    update(S) { if (!S || !S.call) return; if (S.set !== set) { if (set) sets[set].visible = false; set = S.set; if (!sets[set]) { sets[set] = mesh(merge(SET[set]())); R.add(sets[set]); } sets[set].visible = true; } if (S.id !== this.id) { this.id = S.id; cut = gold = 0; trust = S.trust; need = S.need; seen = -1; } tT = S.trust; tN = S.need; end = S.end; if (S.n !== seen) { seen = S.n; who = S.who; until = now + 2.6; } },
    still() { }, tick(t, dt) {
      now = t; const f = dt ? Math.min(1, dt * 3) : 1, live = !end || end === 'signed'; trust += (tT - trust) * f; need += (tN - need) * f; const gone = end === 'hungup' || end === 'nomeet' || end === 'no' || end === 'noshow'; cut += ((gone ? 1 : 0) - cut) * (dt ? Math.min(1, dt * 2.2) : 1); gold += ((end === 'signed' ? 1 : 0) - gold) * f;
      const on = live && (t < until || end === 'signed'); amp += ((on && dt ? 1 : 0) - amp) * f; const k = trust / 100, u = th.u; u.uT.value = t; u.uSag.value = Math.max(.02, .82 * Math.pow(1 - k, 1.6)); u.uFray.value = Math.max(0, (32 - trust) / 32) * (1 - gold); u.uDir.value = who === 'them' ? -1 : 1; u.uAmp.value = amp; u.uCut.value = cut; u.uGold.value = gold;
      bob = on && dt ? Math.sin(t * 9) * .02 : 0; me.position.y = who !== 'them' ? Math.abs(bob) : 0; it.position.y = who === 'them' || end === 'signed' ? Math.abs(bob) : 0; it.rotation.z = (k - .42) * .32 * (1 - cut); it.rotation.y = Math.PI + cut * 2.1; me.rotation.z = -.05;
      for (let i = 0; i < N; i++) { const s = Math.max(0, Math.min(1, need / 100 * N * 1.15 - i)) * (1 - gold); D.position.set(...spots[i]); D.scale.setScalar(Math.max(.0001, s)); D.updateMatrix(); pile.setMatrixAt(i, D.matrix); } pile.instanceMatrix.needsUpdate = true;
    }, pick(ray) { const h = ray.intersectObjects([me, it, pile, th.me], false)[0]; return h ? { talk: h.object === pile ? 'pile' : h.object === me ? 'you' : h.object === it ? 'them' : 'thread' } : null; }, select() { }, at: k => k === 'you' ? V(-X + .35, 1.75, 1.05) : k === 'them' ? V(X - .55, 1.75, .45) : null };
}
