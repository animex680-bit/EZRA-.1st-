import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const C = { paper: '#fbe1d2', paper2: '#f3c9b3', ink: '#2b0f2e', plum: '#5a2f57', thread: '#d9360f', teal: '#0c6b6b', white: '#fff8f3', sand: '#e9b497', gold: '#f0a92b', sky: '#a9d3cf' };

// paint a primitive one colour, move it, return non-indexed geometry ready to merge
export function part(geo, color, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
  const g = geo.index ? geo.toNonIndexed() : geo; if (rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz))); g.translate(x, y, z);
  const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); g.computeVertexNormals(); return g;
}
export const box = (w, h, d, c, x, y, z, ry) => part(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, ry);
export const cyl = (r1, r2, h, c, x, y, z, seg = 14) => part(new THREE.CylinderGeometry(r1, r2, h, seg), c, x, y + h / 2, z);
export const merge = list => mergeGeometries(list);
export const mat = () => new THREE.MeshLambertMaterial({ vertexColors: true });
const roof = (w, h, d, c, x, y, z, ry = 0) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return part(g, c, x, y, z, ry); };
const windows = (w, h, d, c, rows, cols, y0 = .25) => { const out = []; for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const x = -w / 2 + (k + .5) * w / cols, y = y0 + r * (h - y0) / rows; out.push(box(w / cols * .5, (h - y0) / rows * .5, .02, c, x, y, d / 2 + .01), box(w / cols * .5, (h - y0) / rows * .5, .02, c, x, y, -d / 2 - .01), box(.02, (h - y0) / rows * .5, d * .22, c, w / 2 + .01, y, 0), box(.02, (h - y0) / rows * .5, d * .22, c, -w / 2 - .01, y, 0)); } return out; };

// one recognisable silhouette for each industry
export const BUILD = {
  distribution: () => merge([box(1.5, .7, 1.1, C.white, 0, 0, 0), roof(1.5, .35, 1.14, C.teal, 0, .7, 0), box(.3, .42, .03, C.ink, -.42, 0, .56), box(.3, .42, .03, C.ink, 0, 0, .56), box(.3, .42, .03, C.ink, .42, 0, .56), box(.24, .2, .24, C.sand, .9, 0, .5), box(.24, .2, .24, C.gold, .9, .2, .5), box(.24, .2, .24, C.sand, .92, 0, .2)]),
  logistics: () => merge([box(1.3, .5, .8, C.paper2, 0, 0, -.25), box(1.36, .08, .9, C.plum, 0, .5, -.25), box(.62, .34, .3, C.thread, .1, .12, .5), box(.2, .28, .3, C.white, .55, .1, .5), ...[-.1, .3, .56].map(x => part(new THREE.CylinderGeometry(.075, .075, .34, 10), C.ink, x, .08, .5, 0, Math.PI / 2)), box(.34, .22, .5, C.teal, -.75, 0, .4), box(.34, .22, .5, C.gold, -.75, .22, .4)]),
  manufacturing: () => merge([box(1.5, .55, 1, C.sand, 0, 0, 0), ...[-.5, 0, .5].map(x => roof(.5, .3, 1, C.plum, x, .55, 0)), cyl(.09, .13, 1.35, C.white, -.55, 0, -.62), cyl(.095, .095, .12, C.thread, -.55, 1.1, -.62), cyl(.08, .12, 1.05, C.white, -.2, 0, -.64), ...windows(1.5, .5, 1, C.ink, 1, 5, .18)]),
  clinics: () => merge([box(1.1, .8, .9, C.white, 0, 0, 0), box(.5, .5, .9, C.white, .75, 0, 0), box(1.16, .07, .96, C.teal, 0, .8, 0), box(.12, .4, .05, C.thread, -.2, .3, .47), box(.4, .12, .05, C.thread, -.2, .44, .47), box(.2, .32, .03, C.ink, .28, 0, .46), ...[.62, .88].map(x => box(.14, .16, .03, C.sky, x, .2, .46))]),
  property: () => merge([[-.45, C.gold, .62], [.12, C.white, .78], [.66, C.sand, .56]].flatMap(([x, c, h]) => [box(.5, h, .7, c, x, 0, 0), roof(.56, .28, .76, C.plum, x, h, 0), box(.12, .24, .02, C.ink, x - .1, 0, .36), box(.13, .13, .02, C.sky, x + .1, h * .55, .36)])),
  finance: () => merge([box(1.3, .12, 1, C.white, 0, 0, 0), box(1.05, .75, .72, C.paper2, 0, .12, -.05), ...[-.45, -.15, .15, .45].map(x => cyl(.06, .07, .75, C.white, x, .12, .4)), box(1.3, .1, 1, C.white, 0, .87, 0), roof(1.3, .32, 1, C.white, 0, .97, 0), box(.2, .4, .03, C.ink, 0, .12, .33)]),
  autos: () => merge([box(1.5, .62, .95, C.white, 0, 0, -.1), box(1.56, .08, 1.02, C.plum, 0, .62, -.1), box(.5, .46, .03, C.ink, -.42, 0, .39), box(.5, .46, .03, C.ink, .16, 0, .39), box(.42, .13, .8, C.thread, .1, .1, .75, 1.57), box(.36, .12, .4, C.sky, .1, .22, .75, 1.57), ...[-.26, .46].flatMap(x => [.6, .9].map(z => part(new THREE.CylinderGeometry(.075, .075, .05, 10), C.ink, x, .08, z, 0, Math.PI / 2))), part(new THREE.TorusGeometry(.17, .07, 8, 14), C.ink, .62, .9, .2), box(.03, .3, .03, C.ink, .62, .62, .2)]),
  construction: () => merge([...[0, 1, 2].flatMap(f => [box(1.1, .05, .8, C.sand, -.15, f * .42, 0), ...[-.62, .3].flatMap(x => [-.33, .33].map(z => box(.06, .42, .06, C.plum, x, f * .42, z)))]), box(1.1, .05, .8, C.sand, -.15, 1.26, 0), box(.5, .36, .7, C.white, -.4, .05, 0), box(.09, 1.9, .09, C.gold, .72, 0, -.3), box(1.25, .07, .07, C.gold, .3, 1.88, -.3), box(.02, .55, .02, C.ink, -.2, 1.34, -.3), box(.2, .12, .2, C.thread, -.2, 1.26, -.3), box(.34, .16, .3, C.teal, .7, 0, .4)]),
  ecommerce: () => merge([box(1.15, .72, .85, C.paper2, 0, 0, 0), ...[0, 1, 2, 3, 4].map(i => box(.23, .05, .34, i % 2 ? C.white : C.thread, -.46 + i * .23, .5, .56)), box(.8, .34, .03, C.sky, -.12, .1, .43), box(.2, .42, .03, C.ink, .42, 0, .43), box(1.2, .06, .9, C.teal, 0, .72, 0), box(.36, .3, .3, C.sand, .82, 0, .2), box(.37, .04, .07, C.thread, .82, .28, .2), box(.26, .22, .24, C.gold, .82, .3, .2), part(new THREE.TorusGeometry(.16, .03, 8, 18, Math.PI), C.ink, 0, 1.06, 0), box(.46, .3, .2, C.white, 0, .78, 0)]),
  firms: () => merge([box(.85, 1.25, .75, C.plum, 0, 0, 0), ...[0, 1, 2, 3].flatMap(r => [-.26, 0, .26].map(x => box(.15, .18, .02, C.gold, x, .2 + r * .27, .38))), box(.95, .07, .85, C.white, 0, 1.25, 0), box(1.15, .1, 1, C.white, 0, 0, .05), cyl(.03, .03, .34, C.ink, 0, 1.32, 0, 6), box(.5, .03, .03, C.gold, 0, 1.62, 0), cyl(.11, .05, .04, C.gold, -.23, 1.5, 0), cyl(.11, .05, .04, C.gold, .23, 1.5, 0)]),
};
// three paint jobs per industry, so a street of similar clients still looks like different companies
const PAINT = [{}, { teal: '#b4462c', plum: '#0c6b6b', paper2: '#fff0e2' }, { teal: '#5a2f57', plum: '#c9822a', sand: '#fff8f3' }];
export function building(k, v) { const keep = { ...C }; Object.assign(C, PAINT[v]); const g = BUILD[k](); Object.assign(C, keep); return g; }
// Webber's own building: a loom that gains a storey at every stage
export function webberHQ(stage) {
  const p = [cyl(.92, 1, .14, C.ink, 0, 0, 0, 40)], w = 1.0;
  let y = .14;
  if (stage <= 1) { p.push(box(.98, .66, .84, C.thread, 0, y, 0), roof(1.12, .42, .96, C.ink, 0, y + .66, 0), box(.22, .42, .02, C.white, -.22, y, .43), box(.26, .26, .02, C.gold, .2, y + .2, .43)); return merge(p); }
  for (let i = 0; i < stage; i++) { const s = w - i * .055; p.push(box(s, .52, s, i % 2 ? C.white : C.thread, 0, y, 0, i * .09), box(s + .1, .06, s + .1, C.ink, 0, y + .52, 0, i * .09)); for (const k of [-1, 0, 1]) p.push(box(s * .17, .24, s + .03, i % 2 ? C.thread : C.gold, k * s * .3, y + .15, 0, i * .09)); y += .58; }
  p.push(cyl(.02, .02, .7, C.ink, 0, y, 0, 6), part(new THREE.SphereGeometry(.12, 14, 10), C.gold, 0, y + .75, 0)); return merge(p);
}

// ---- the thread: an instanced tube bent along an arc in the vertex shader,
// drawn as twisted yarn with parcels of light moving through it.
export function threads(max) {
  const T = 26, A = 7, pos = [], idx = [];
  for (let i = 0; i <= T; i++) for (let j = 0; j < A; j++) pos.push(i / T, j / A * Math.PI * 2, 0);
  for (let i = 0; i < T; i++) for (let j = 0; j < A; j++) { const a = i * A + j, b = i * A + (j + 1) % A, c = a + A, d = b + A; idx.push(a, c, b, b, c, d); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const mk = (n, s) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
  const iA = mk('iA', 3), iB = mk('iB', 3), iP = mk('iP', 4), iC = mk('iC', 3), iG = mk('iG', 1); g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 } }, vertexShader: `
    attribute vec3 iA,iB,iC; attribute vec4 iP; attribute float iG; uniform float uT; varying float vT,vA,vL; varying vec3 vC; varying vec4 vP; varying vec3 vN;
    vec3 bez(float t){ vec3 m=(iA+iB)*.5; m.y+=iP.x; m.x+=sin(uT*.7+iP.y*9.)*.05*iP.x; float s=1.-t; return s*s*iA+2.*s*t*m+t*t*iB; }
    void main(){ float gr=clamp((uT-iG)/1.3,0.,1.); gr=gr*gr*(3.-2.*gr); float t=min(position.x,gr); vec3 p=bez(t); vec3 d=normalize(bez(min(t+.02,1.02))-bez(t-.02)); vec3 u=normalize(cross(d,vec3(0.,1.,.001))); vec3 v=cross(u,d);
      float r=iP.z*(1.+.13*sin(position.y*3.+t*70.)); vec3 n=u*cos(position.y)+v*sin(position.y); vT=t; vA=position.y; vL=distance(iA,iB); vC=iC; vP=iP; vN=normalize(normalMatrix*n);
      gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p+n*r,1.); }`, fragmentShader: `
    uniform float uT; varying float vT,vA,vL; varying vec3 vC; varying vec4 vP; varying vec3 vN;
    void main(){ float ply=.5+.5*sin(vA*3.+vT*vL*16.); float l=.62+.38*clamp(dot(vN,normalize(vec3(.4,.8,.5))),0.,1.); vec3 c=vC*mix(.72,1.12,ply)*l;
      float ph=fract(vT*max(1.,floor(vL*.45))-uT*(.16+.05*vP.y)+vP.y); float pulse=smoothstep(.0,.03,ph)*(1.-smoothstep(.07,.1,ph))*vP.w; c=mix(c,vec3(1.,.93,.72),pulse);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; const col = new THREE.Color();
  let n = 0;
  return { mesh, m, reset() { n = 0; }, add(a, b, { h = 1, r = .03, c = C.ink, pulse = 1, ph = Math.random(), born = -9 } = {}) { if (n >= max) return; iA.setXYZ(n, a.x, a.y, a.z); iB.setXYZ(n, b.x, b.y, b.z); iP.setXYZW(n, h, ph, r, pulse); col.set(c); iC.setXYZ(n, col.r, col.g, col.b); iG.setX(n, born); n++; }, done() { g.instanceCount = n; for (const a of [iA, iB, iP, iC, iG]) a.needsUpdate = true; } };
}
export const hash = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
export function person(c) { return merge([part(new THREE.CapsuleGeometry(.1, .2, 3, 10), c, 0, .22, 0), part(new THREE.SphereGeometry(.085, 12, 10), '#c98f6b', 0, .5, 0)]); }
