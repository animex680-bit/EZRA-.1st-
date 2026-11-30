/* ===========================================================================
   HOLLIS & VANE — commissioned restomod template
   Shared runtime. Brand-agnostic: every string, number and colour comes from
   window.CFG (the block between CFG:START / CFG:END in index.html).

   Lineage — this mixes mechanics proven in earlier builds:
     · fixed WebGL canvas + scroll story + build bay with a live quote .. OLDSOUL
     · the running quote threading bay -> apply -> contact ............. OVERHAUL WORKS
     · CFG block + Fraunces/Space Grotesk + reveal sweep ............... MOTORSOUL
     · espresso <-> cream full-bleed crossfade ......................... the Webber ad film
     · commission application w/ live routing, cost ledger, build log .. Webber offer system
   =========================================================================== */
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const C = window.CFG;
const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const MODELS = '../oldsoul/models/';
const FACES  = '../oldsoul/assets/faces/';
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const small  = matchMedia('(max-width:820px)').matches;

const money = n => C.brand.currency + Math.round(n).toLocaleString(C.brand.locale);
const clamp = (v,a,b) => v<a?a:v>b?b:v;
const lerp  = (a,b,t) => a+(b-a)*t;

/* ---------- words() : staggered reveal, translateY only (no blur) ---------- */
function words(el, text, italFrom){
  el.innerHTML = '';
  const parts = text.split('|');
  let i = 0;
  parts.forEach((chunk, ci) => {
    chunk.trim().split(/\s+/).forEach(w => {
      const s = document.createElement('span');
      s.className = 'w'; s.style.setProperty('--w', i++);
      if(ci >= (italFrom ?? 99)) { const em = document.createElement('i'); em.textContent = w; s.appendChild(em); }
      else s.textContent = w;
      el.appendChild(s); el.appendChild(document.createTextNode(' '));
    });
  });
}

/* =========================================================================
   1 · CONTENT — paint the DOM from CFG
   ========================================================================= */
function fill(){
  const mk = `${C.brand.name} <i>${C.brand.nameItal}</i>`;
  $('#spMk').innerHTML = mk;
  $('#navMk').innerHTML = mk;
  $('#foMk').innerHTML = `${C.brand.name} ${C.brand.nameItal}`;
  $('#spLn').textContent = C.splash.line;
  $('#foCity').textContent = C.brand.city;
  $('#foPhone').textContent = C.brand.phone;
  $('#mEst').textContent = C.brand.est;
  $('#mCity').textContent = C.brand.city;
  $('#mHours').textContent = C.brand.hours;

  /* hero */
  $('#heroKicker').textContent = C.hero.kicker;
  words($('#heroH'), `${C.hero.l1}|${C.hero.l2}`, 1);
  $('#heroSub').textContent = C.hero.sub;
  $('#heroA').textContent = C.hero.ctaA;
  $('#heroB').textContent = C.hero.ctaB;

  /* brief */
  $('#brEye').textContent = C.brief.eyebrow;
  words($('#brH'), `${C.brief.title}|${C.brief.ital}`, 1);
  $('#brCols').innerHTML = C.brief.cols.map((c,i)=>
    `<div class="rv" style="transition-delay:${i*90}ms"><h3>${c[0]}</h3><p>${c[1]}</p></div>`).join('');
  $('#brNote').textContent = C.brief.note;

  /* bay */
  $('#byEye').textContent = C.bay.eyebrow;
  words($('#byH'), `${C.bay.title}|${C.bay.ital}`, 1);
  $('#bySub').textContent = C.bay.sub;

  /* cost */
  $('#csEye').textContent = C.cost.eyebrow;
  words($('#csH'), `${C.cost.title}|${C.cost.ital}`, 1);
  $('#csSub').textContent = C.cost.sub;
  const tot = C.cost.rows.reduce((a,r)=>a+r[3],0);
  const hrs = C.cost.rows.reduce((a,r)=>a+r[2],0);
  $('#csTable').innerHTML =
    `<thead><tr><th>Line</th><th class="r" style="text-align:right">Hours</th>
      <th class="r" style="text-align:right">Cost</th></tr></thead><tbody>` +
    C.cost.rows.map(r=>`<tr><td><b style="font-weight:500">${r[0]}</b><div class="d">${r[1]}</div>
      <div class="bar"><i style="width:${(r[3]/tot*100).toFixed(1)}%"></i></div></td>
      <td class="r">${r[2]}</td><td class="r">${money(r[3])}</td></tr>`).join('') +
    `<tr class="tot"><td>Driver-grade build, solid donor</td><td class="r">${hrs.toLocaleString()}</td>
      <td class="r">${money(tot)}</td></tr>
     <tr><td style="color:var(--ink2);font-size:13px;border:0;padding-top:12px">
      Blended rate · donor car and transport excluded</td>
      <td class="r" style="border:0;padding-top:12px;color:var(--ink2)">—</td>
      <td class="r" style="border:0;padding-top:12px;color:var(--ink2)">${money(tot/hrs)}/hr</td></tr></tbody>`;
  $('#csFoot').textContent = C.cost.foot;
  $('#csFlags').innerHTML = C.cost.flags.map((f,i)=>
    `<div class="flag rv" style="transition-delay:${i*80}ms"><div class="no">${String(i+1).padStart(2,'0')}</div>
     <div><h4>${f[0]}</h4><p>${f[1]}</p></div></div>`).join('');

  /* log */
  $('#lgEye').textContent = C.log.eyebrow;
  words($('#lgH'), `${C.log.title}|${C.log.ital}`, 1);
  $('#lgSub').textContent = C.log.sub;
  $('#lgStages').innerHTML = C.log.stages.map((s,i)=>
    `<button data-stg="${s.k}" class="${i===0?'on':''}">${s.label}</button>`).join('');
  $('#lgCap').textContent = C.log.stages[0].cap;
  $('#lgEntries').innerHTML = C.log.entries.map((e,i)=>
    `<div class="entry rv" style="transition-delay:${i*70}ms">
      <div><div class="wk">${e[0]}</div><div class="hr">${e[1]}</div></div>
      <div><h4>${e[2]}</h4><p>${e[3]}</p></div></div>`).join('');

  /* built */
  $('#btEye').textContent = C.built.eyebrow;
  words($('#btH'), `${C.built.title}|${C.built.ital}`, 1);
  $('#btSub').textContent = C.built.sub;
  $('#btTable').innerHTML =
    `<thead><tr><th>${C.built.head[0]}</th><th>${C.built.head[1]}</th>
      <th class="r" style="text-align:right">${C.built.head[2]}</th>
      <th class="r" style="text-align:right">${C.built.head[3]}</th></tr></thead><tbody>` +
    C.built.rows.map(r=>`<tr>
      <td><span style="color:var(--brass);font-variant-numeric:tabular-nums">${r[0]}</span>
          &nbsp;&nbsp;<b style="font-weight:500">${r[1]}</b></td>
      <td style="color:var(--ink2);font-size:14px">${r[2]}</td>
      <td class="r">${r[3]}</td><td class="r">${r[4]}</td></tr>`).join('') + '</tbody>';
  $('#btFoot').textContent = C.built.foot;

  /* apply */
  $('#apEye').textContent = C.apply.eyebrow;
  words($('#apH'), `${C.apply.title}|${C.apply.ital}`, 1);
  $('#apSub').textContent = C.apply.sub;

  /* owners */
  $('#owEye').textContent = C.owners.eyebrow;
  words($('#owH'), `${C.owners.title}|${C.owners.ital}`, 1);

  /* contact */
  $('#ctEye').textContent = C.contact.eyebrow;
  words($('#ctH'), `${C.contact.title}|${C.contact.ital}`, 1);
  $('#ctSub').textContent = C.contact.sub;
  $('#ctTerms').innerHTML = C.contact.terms.map(t=>`<li>${t}</li>`).join('');

  $('#deskTitle').textContent = `${C.brand.name} ${C.brand.nameItal} · night desk`;
}

/* =========================================================================
   2 · THEME — the room changes around the car (espresso <-> cream)
   ========================================================================= */
const hex2rgb = h => [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const T = {
  dark:hex2rgb(C.theme.dark), darkInk:hex2rgb(C.theme.darkInk),
  cream:hex2rgb(C.theme.cream), creamInk:hex2rgb(C.theme.creamInk)
};
const mix = (a,b,t) => `rgb(${Math.round(lerp(a[0],b[0],t))},${Math.round(lerp(a[1],b[1],t))},${Math.round(lerp(a[2],b[2],t))})`;
let lum = 0, lumT = 0, dim = 0, dimT = 0;

function applyLum(v){
  const r = document.documentElement.style;
  r.setProperty('--paper', mix(T.dark, T.cream, v));
  r.setProperty('--ink',   mix(T.darkInk, T.creamInk, v));
  r.setProperty('--ink2',  mix([154,145,133],[108,100,92], v));
  r.setProperty('--rule',  v < .5
    ? `rgba(237,228,214,${(0.16*(1-v)+0.02).toFixed(3)})`
    : `rgba(26,21,18,${(0.14*v+0.02).toFixed(3)})`);
  document.documentElement.style.setProperty('--brass', C.theme.brass);
}

/* =========================================================================
   3 · THREE — one car, fixed stage, the environment moves (not the subject)
   ========================================================================= */
const host = $('#stage');
const renderer = new THREE.WebGLRenderer({antialias:!small, alpha:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.3 : 1.85));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
host.appendChild(renderer.domElement);

const scene  = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, .1, 160);
const pmrem  = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .035).texture;

const keyL = new THREE.DirectionalLight(0xfff2e4, 2.3); keyL.position.set(5,8,5); scene.add(keyL);
const rimA = new THREE.DirectionalLight(0xffb066, 1.5);  rimA.position.set(-6,2.6,-4); scene.add(rimA);
const rimB = new THREE.DirectionalLight(0x8fb8ff, .85);  rimB.position.set(5,1.8,-6);  scene.add(rimB);
const amb  = new THREE.AmbientLight(0xffffff, .22); scene.add(amb);

/* floor that dissolves — no hard edge anywhere on this page */
const fadeTex = (()=>{
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'); const g = x.createRadialGradient(128,128,8,128,128,128);
  g.addColorStop(0,'#fff'); g.addColorStop(.4,'#d4d4d4'); g.addColorStop(.78,'#262626'); g.addColorStop(1,'#000');
  x.fillStyle = g; x.fillRect(0,0,256,256); return new THREE.CanvasTexture(c);
})();
const floor = new THREE.Mesh(new THREE.CircleGeometry(16,80), new THREE.MeshStandardMaterial({
  color:0x0b0907, roughness:.66, metalness:.18, transparent:true, alphaMap:fadeTex, depthWrite:false}));
floor.rotation.x = -Math.PI/2; floor.position.y = -.002; scene.add(floor);

const rig = new THREE.Group(), body = new THREE.Group(), wheels = new THREE.Group();
rig.add(body); rig.add(wheels); scene.add(rig);

const stands = new THREE.Group();
[[-1.25,-1.3],[1.25,-1.3],[-1.25,1.3],[1.25,1.3]].forEach(p=>{
  const m = new THREE.Mesh(new THREE.CylinderGeometry(.07,.16,.62,10),
    new THREE.MeshStandardMaterial({color:0x2a2420, roughness:.7, metalness:.45}));
  m.position.set(p[0],.31,p[1]); stands.add(m);
});
stands.visible = false; rig.add(stands);

/* ---- custom paint shader: metallic flake + clearcoat fresnel sheen ----
   Injected into MeshPhysicalMaterial so we keep correct IBL and only add
   what a template material cannot give us. */
const paintU = { uFlake:{value:0.0}, uSheen:{value:0.35}, uTint:{value:new THREE.Color('#ffd9a8')} };
function makePaint(hex){
  const m = new THREE.MeshPhysicalMaterial({
    color:new THREE.Color(hex), roughness:.22, metalness:.8,
    clearcoat:.85, clearcoatRoughness:.08, envMapIntensity:1.25
  });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, paintU);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWN;\nvarying vec3 vWP;`)
      .replace('#include <worldpos_vertex>',
        `#include <worldpos_vertex>\n vWN = normalize(mat3(modelMatrix) * objectNormal);\n vWP = (modelMatrix * vec4(transformed,1.0)).xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uFlake; uniform float uSheen; uniform vec3 uTint;
        varying vec3 vWN; varying vec3 vWP;
        float h31(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
        float flake(vec3 p){
          vec3 i = floor(p), f = fract(p); float a = 0.0;
          for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) for(int z=-1;z<=1;z++){
            vec3 o = vec3(float(x),float(y),float(z));
            vec3 r = o + vec3(h31(i+o), h31(i+o+11.3), h31(i+o+27.7)) - f;
            a = max(a, 1.0 - smoothstep(0.0, 0.42, length(r)));
          } return a;
        }`)
      .replace('#include <opaque_fragment>', `
        {
          vec3 V = normalize(cameraPosition - vWP);
          float fres = pow(1.0 - clamp(dot(normalize(vWN), V), 0.0, 1.0), 3.2);
          float fl = flake(vWP * 210.0);
          fl = smoothstep(0.78, 1.0, fl) * uFlake;
          outgoingLight += uTint * fl * (0.55 + 0.9 * fres);
          outgoingLight += uTint * fres * uSheen * 0.16;
        }
        #include <opaque_fragment>`);
  };
  return m;
}

const SKIP = /glass|window|mirror|light|lamp|lens|chrome|tyre|tire|rubber|wheel|rim|interior|seat|dash|carpet|plate|grill|exhaust|brake|caliper|badge|logo|emblem/i;
const cache = new Map();
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const loadGLB = f => {
  if(!cache.has(f)) cache.set(f, new Promise((res,rej)=>loader.load(MODELS+f, res, undefined, rej)));
  return cache.get(f);
};
const V = () => new THREE.Vector3();

let paintMat = null, ready = false, tok = 0;

async function loadCar(file){
  const my = ++tok;
  let g; try{ g = await loadGLB(file); }catch(e){ console.warn('model', e); return; }
  if(my !== tok) return;

  [body,wheels].forEach(gr => { while(gr.children.length) gr.remove(gr.children[0]); });
  const holder = new THREE.Group(); holder.add(g.scene.clone(true)); body.add(holder);
  rig.updateMatrixWorld(true);

  let ms = [];
  holder.traverse(o=>{ if(o.isMesh && o.geometry?.attributes.position){
    if(Array.isArray(o.material)) o.material = o.material[0]; ms.push(o); }});
  let all = new THREE.Box3();
  const bx = ms.map(m=>{ const b = new THREE.Box3().setFromObject(m); all.union(b); return b; });
  const big = Math.max(...all.getSize(V()).toArray());
  ms = ms.filter((m,i)=>{
    const s = bx[i].getSize(V()), mx = Math.max(s.x,s.z);
    const junk = (s.y < mx*.012 && mx > big*.6) || /shadow|ground|floor|plane/i.test((m.material.name||'')+m.name);
    if(junk && m.parent) m.parent.remove(m); return !junk;
  });
  const fit = ()=>{ const b = new THREE.Box3(); ms.forEach(m=>b.union(new THREE.Box3().setFromObject(m))); return b; };
  let b = fit(), s = b.getSize(V());
  holder.rotation.y = s.x > s.z ? Math.PI/2 : 0; rig.updateMatrixWorld(true);
  b = fit(); s = b.getSize(V()); holder.scale.setScalar(4.8 / s.z); rig.updateMatrixWorld(true);
  b = fit(); const ctr = b.getCenter(V()); holder.position.set(-ctr.x, -b.min.y, -ctr.z); rig.updateMatrixWorld(true);
  b = fit();
  const carH = b.getSize(V()).y, carL = b.getSize(V()).z, halfW = b.getSize(V()).x/2;

  /* paint = the tall, full-length shell above the wheel line.
     Scoring by summed area picks the WHEELS on dense models — do not. */
  const byMat = new Map();
  ms.forEach(m=>{
    const mt = m.material; if(!mt) return;
    const nm = (mt.name||'')+' '+(m.name||'');
    const r = byMat.get(mt.uuid) || {meshes:[], box:new THREE.Box3(), skip:false};
    r.meshes.push(m); r.box.union(new THREE.Box3().setFromObject(m));
    if(SKIP.test(nm) || mt.transparent || (mt.opacity!==undefined && mt.opacity<.95)) r.skip = true;
    byMat.set(mt.uuid, r);
  });
  let best = null;
  byMat.forEach(r=>{
    const z = r.box.getSize(V()), cy = r.box.getCenter(V()).y;
    r.score = (z.y/carH)*(z.z/carL)*(cy/carH + .25);
    if(r.skip || z.y < carH*.42 || z.z < carL*.5) return;
    if(!best || r.score > best.score) best = r;
  });
  if(!best) byMat.forEach(r=>{ if(!r.skip && (!best || r.score > best.score)) best = r; });
  if(!best) byMat.forEach(r=>{ if(!best || r.score > best.score) best = r; });
  if(best){ paintMat = makePaint(B.colour); best.meshes.forEach(m=>m.material = paintMat); }

  /* wheels: models ship per-AXLE or per-CORNER — cluster low round meshes */
  const info = ms.map(m=>{ const bb = new THREE.Box3().setFromObject(m);
    return {m, bb, sz:bb.getSize(V()), c:bb.getCenter(V())}; });
  const named = o => /tyre|tire|rim|wheel|hub/i.test((o.m.material.name||'')+' '+(o.m.name||''));
  const roundLow = o => {
    if(o.bb.min.y > .34) return false;
    const mx = Math.max(o.sz.y,o.sz.z);
    if(mx < .25 || mx > 1.2) return false;
    if(Math.abs(o.sz.y-o.sz.z) > mx*.3) return false;
    return Math.abs(o.c.x) > halfW*.33 || o.sz.x > halfW*.9;
  };
  const parts = info.filter(o=>roundLow(o) && (named(o) || o.bb.min.y < .12));
  const cl = [];
  parts.forEach(o=>{
    let h = cl.find(k=>Math.abs(k.x-o.c.x)<.4 && Math.abs(k.z-o.c.z)<.4);
    if(!h){ h = {x:o.c.x, z:o.c.z, items:[]}; cl.push(h); }
    h.items.push(o);
  });
  cl.forEach(k=>{
    const ab = new THREE.Box3(); k.items.forEach(o=>ab.union(o.bb));
    if(ab.min.y > .2) return;
    const gg = new THREE.Group(); gg.position.copy(ab.getCenter(V()));
    wheels.add(gg); k.items.forEach(o=>gg.attach(o.m));
  });

  ready = true; applyPaint(); applyStance(); applyStage(logStage);
}

/* ---------- poses: the car never leaves the stage, the room moves ---------- */
const POSE = {
  hero   :{az:-0.72, el:.17, d:11.2, fx: .17, y:.64, dim:0},
  brief  :{az:-2.30, el:.29, d:14.6, fx:-.22, y:.70, dim:.42},
  bay    :{az:-0.80, el:.17, d:10.0, fx:-.24, y:.62, dim:0},
  cost   :{az:-1.54, el:.11, d:13.4, fx: .27, y:.58, dim:.56},
  log    :{az:-0.34, el:.22, d:11.6, fx: .26, y:.62, dim:.10},
  built  :{az: 2.42, el:.33, d:13.0, fx:-.26, y:.68, dim:.50},
  apply  :{az: 2.06, el:.19, d:12.6, fx: .26, y:.60, dim:.46},
  owners :{az:-1.30, el:.13, d:15.8, fx:-.26, y:.58, dim:.54},
  contact:{az:-0.12, el:.15, d:11.8, fx:-.25, y:.60, dim:.30}
};
const cam = {az:-0.72, el:.17, d:11.2, fx:.17, y:.64};
const tgt = {...cam};
let orbit = 0, dragging = false, lx = 0, ly = 0, bayActive = false;

function setPose(k){
  const p = POSE[k] || POSE.hero;
  tgt.az = p.az + orbit; tgt.el = p.el; tgt.y = p.y;
  tgt.d = p.d * (small ? 1.34 : 1);
  tgt.fx = p.fx * (small ? 0.30 : 1);
  /* the car is a subject where it is the subject, and a ghost behind dense copy */
  dimT = small ? Math.max(p.dim, .52) : p.dim;
}
const cv = renderer.domElement;
cv.addEventListener('pointerdown', e=>{ if(!bayActive) return; dragging = true; lx = e.clientX; ly = e.clientY; });
addEventListener('pointermove', e=>{
  if(!dragging) return;
  orbit -= (e.clientX-lx)*.0085;
  tgt.el = clamp(tgt.el + (e.clientY-ly)*.004, -.02, .62);
  lx = e.clientX; ly = e.clientY;
});
addEventListener('pointerup', ()=>{ dragging = false; });

function place(){
  const W = innerWidth, H = innerHeight;
  camera.position.set(
    Math.sin(cam.az)*Math.cos(cam.el)*cam.d,
    Math.sin(cam.el)*cam.d + cam.y,
    Math.cos(cam.az)*Math.cos(cam.el)*cam.d
  );
  camera.lookAt(0, cam.y, 0);
  /* shift the frustum instead of the car: the subject stays centred in world
     space and perfectly lit, the FRAME moves around it (standing rule 5). */
  camera.setViewOffset(W, H, -cam.fx * W, 0, W, H);
}
function resize(){
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w,h,false);
  camera.aspect = w/h; camera.updateProjectionMatrix();
  place();
}
addEventListener('resize', resize); resize();

/* =========================================================================
   4 · BUILD STATE — one object threads bay -> apply -> contact
   ========================================================================= */
const B = {
  plat: C.bay.platforms[0].k,
  colour: C.hero.paint,
  colourName: C.bay.colours[2][0],
  fin: 1, dr: 0, cab: 0, ch: 0, stance: 2
};
const platOf = () => C.bay.platforms.find(p=>p.k===B.plat) || C.bay.platforms[0];

function quote(){
  const p = platOf();
  const t = p.base + C.bay.finishes[B.fin].p + C.bay.drive[B.dr].p
          + C.bay.cabin[B.cab].p + C.bay.chassis[B.ch].p
          + Math.abs(2 - B.stance) * 3200;
  const h = p.hrs + C.bay.drive[B.dr].h + C.bay.cabin[B.cab].h + C.bay.chassis[B.ch].h;
  return {t, h, lo:t*.94, hi:t*1.09, mo:Math.round(h/150)};
}
function specLines(){
  return [
    ['Platform',   platOf().name],
    ['Paint',      `${B.colourName} — ${C.bay.finishes[B.fin].n}`],
    ['Stance',     C.bay.stance[B.stance]],
    ['Drivetrain', C.bay.drive[B.dr].n],
    ['Cabin',      C.bay.cabin[B.cab].n],
    ['Chassis',    C.bay.chassis[B.ch].n]
  ];
}

const FIN = [
  {r:.42, m:.06, cc:.35, ccr:.22, flake:0.0,  sheen:.18},
  {r:.24, m:.78, cc:.80, ccr:.09, flake:0.85, sheen:.40},
  {r:.07, m:.52, cc:1.0, ccr:.03, flake:0.35, sheen:.80}
];
function applyPaint(){
  if(!paintMat) return;
  const f = FIN[B.fin];
  paintMat.color.set(B.colour);
  paintMat.roughness = f.r; paintMat.metalness = f.m;
  paintMat.clearcoat = f.cc; paintMat.clearcoatRoughness = f.ccr;
  paintU.uFlake.value = f.flake; paintU.uSheen.value = f.sheen;
  paintMat.needsUpdate = true;
}
function applyStance(){ body.position.y = (2 - B.stance) * .042; }

let logStage = 'final';
const STAGE = {
  final :{col:null,      f:null, wheels:true,  stands:false},
  primer:{col:'#6b6560', f:{r:.9,m:.04,cc:.05,ccr:.6,flake:0,sheen:.05}, wheels:true,  stands:false},
  bare  :{col:'#9aa0a6', f:{r:.34,m:1,cc:.2,ccr:.35,flake:.15,sheen:.3}, wheels:true,  stands:false},
  strip :{col:'#7c8187', f:{r:.5,m:.92,cc:.1,ccr:.5,flake:.1,sheen:.2},  wheels:false, stands:true}
};
function applyStage(k){
  logStage = k;
  const s = STAGE[k] || STAGE.final;
  wheels.visible = s.wheels; stands.visible = s.stands;
  body.position.y = s.stands ? .24 : (2 - B.stance) * .042;
  if(!paintMat) return;
  if(!s.col){ applyPaint(); return; }
  paintMat.color.set(s.col);
  paintMat.roughness = s.f.r; paintMat.metalness = s.f.m;
  paintMat.clearcoat = s.f.cc; paintMat.clearcoatRoughness = s.f.ccr;
  paintU.uFlake.value = s.f.flake; paintU.uSheen.value = s.f.sheen;
  paintMat.needsUpdate = true;
}

/* =========================================================================
   5 · BAY UI
   ========================================================================= */
function buildBay(){
  const rows = [];
  rows.push(`<div class="row"><div class="lab">Platform</div><div class="chipz" id="byPlat">${
    C.bay.platforms.map(p=>`<button data-plat="${p.k}" class="${B.plat===p.k?'on':''}">${p.name}</button>`).join('')
  }</div><div style="margin-top:9px;font-size:12.5px;color:var(--ink2)" id="byPlatNote"></div></div>`);

  rows.push(`<div class="row"><div class="lab">Colour</div><div class="sw" id="bySw">${
    C.bay.colours.map((c,i)=>`<button data-col="${i}" title="${c[0]}" style="background:${c[1]}"
      class="${B.colour===c[1]?'on':''}"></button>`).join('')
  }</div><div style="margin-top:10px;font-size:12.5px;color:var(--ink2)" id="byColName"></div></div>`);

  const grp = (lab, arr, key) => `<div class="row"><div class="lab">${lab}</div><div class="opts">${
    arr.map((o,i)=>`<div class="opt ${B[key]===i?'on':''}" data-k="${key}" data-i="${i}">
      <span class="n">${o.n}<em>${o.d}</em></span>
      <span class="p">${o.p ? '+'+money(o.p) : 'included'}</span></div>`).join('')
  }</div></div>`;
  rows.push(grp('Finish',     C.bay.finishes, 'fin'));
  rows.push(grp('Drivetrain', C.bay.drive,    'dr'));
  rows.push(grp('Cabin',      C.bay.cabin,    'cab'));
  rows.push(grp('Chassis',    C.bay.chassis,  'ch'));

  rows.push(`<div class="row"><div class="lab">Stance</div><div class="chipz" id="bySt">${
    C.bay.stance.map((s,i)=>`<button data-st="${i}" class="${B.stance===i?'on':''}">${s}</button>`).join('')
  }</div></div>`);

  rows.push(`<div class="quote"><div class="ttl">Where this lands</div>
    <div class="big" id="byQ">—</div><div class="sm" id="byQ2">—</div>
    <button class="btn fill" data-go="apply" style="margin-top:16px;width:100%">Take this to an application</button>
  </div>`);

  $('#byRail').innerHTML = rows.join('');
  syncBay();
}
let lastLo = 0, lastHi = 0;
function syncBay(){
  const q = quote();
  const lo = Math.round(q.lo/1000)*1000, hi = Math.round(q.hi/1000)*1000;
  const el = $('#byQ');
  /* first paint lands on the real number — never animate up from zero, which is
     what a throttled/background tab would otherwise sit on */
  if(!lastLo){ lastLo = lo; lastHi = hi; el.textContent = money(lo)+' – '+money(hi); }
  const t0 = performance.now(), fl = lastLo, fh = lastHi;
  (function an(now){
    const p = Math.min(1,(now-t0)/560), e = 1-Math.pow(1-p,3);
    el.textContent = money(fl+(lo-fl)*e) + ' – ' + money(fh+(hi-fh)*e);
    if(p<1) requestAnimationFrame(an); else { lastLo = lo; lastHi = hi; }
  })(t0);
  $('#byQ2').textContent = `${q.h.toLocaleString()} shop hours · ${q.mo}–${q.mo+4} months · contingency included`;
  $('#byPlatNote').textContent = platOf().note;
  $('#byColName').textContent = `${B.colourName} · ${C.bay.finishes[B.fin].n}`;
  $('#navqN').textContent = money(Math.round(q.lo/1000)*1000);
  syncContact();
}

/* =========================================================================
   6 · APPLY — six questions, live routing, three honest outcomes
   ========================================================================= */
const A = {}; let step = 0;
const Q = C.apply.qs;
const score = () => Q.reduce((s,q)=> s + (A[q.k]!==undefined ? q.o[A[q.k]][2] : 0), 0);
function route(){
  if(A.budget === 0) return 'C';
  if(A.intent === 3 && A.when === 3) return 'C';
  const s = score();
  return s >= 78 ? 'A' : s >= 36 ? 'B' : 'C';
}
function apSteps(){
  $('#apSteps').innerHTML = Q.map((_,i)=>`<i class="${i<step?'done':''}"></i>`).join('') +
    `<i class="${step>=Q.length?'done':''}"></i>`;
}
function apLog(){
  const L = [];
  Q.forEach(q=>{ if(A[q.k]===undefined) return;
    const o = q.o[A[q.k]];
    L.push(`<div><b>${q.k} · ${o[0].toLowerCase()}</b><s>${o[2]>0?'+':''}${o[2]}</s></div>`); });
  if(A.budget === 0) L.push(`<div><b>rule · below minimum</b><s>stop</s></div>`);
  $('#apLog').innerHTML = L.length ? L.join('') : '<div><b>waiting…</b></div>';
  const done = Object.keys(A).length;
  $('#apRoute').innerHTML = done >= Q.length
    ? {A:'<b style="color:var(--brass)">Calendar.</b> Booking link released, spec sheet and score emailed to the shop.',
       B:'<b style="color:var(--brass)">Nurture.</b> Breakdown sent, added to the collector list, thirty-day follow-up.',
       C:'<b style="color:var(--brass)">Honest decline.</b> Breakdown sent automatically. The owner is never interrupted.'}[route()]
    : `Routing decides when the sixth answer lands. Current score <s style="color:var(--brass)">${score()}</s>.`;
}
function apRender(){
  apSteps();
  if(step < Q.length){
    const q = Q[step];
    $('#apStage').innerHTML = `<div class="qn">${q.q}</div><div class="opts">${
      q.o.map((o,i)=>`<div class="opt ${A[q.k]===i?'on':''}" data-ap="${i}">
        <span class="n">${o[0]}${o[1]?`<em>${o[1]}</em>`:''}</span></div>`).join('')
    }</div><div style="margin-top:22px;display:flex;gap:10px">
      ${step>0?'<button class="btn" id="apBack">Back</button>':''}
      <button class="btn fill" id="apNext" ${A[q.k]===undefined?'disabled style="opacity:.4"':''}>
        ${step===Q.length-1?'See the answer':'Continue'}</button></div>`;
    $$('#apStage .opt').forEach(el=>el.onclick=()=>{
      A[q.k] = +el.dataset.ap; apRender(); apLog();
      if(step < Q.length-1) setTimeout(()=>{ step++; apRender(); }, 230);
    });
    const bk = $('#apBack'); if(bk) bk.onclick = ()=>{ step--; apRender(); };
    $('#apNext').onclick = ()=>{ if(A[q.k]===undefined) return; step++; apRender(); apLog(); };
  } else {
    const r = route(), o = r==='A' ? C.apply.outA : r==='B' ? C.apply.outB : C.apply.outC;
    $('#apStage').innerHTML = `<div class="qn">${o.t}</div><p class="lede">${o.b}</p>` +
      (r==='A' ? `<div style="margin-top:22px">${o.slots.map(s=>`<div class="slot">${s}</div>`).join('')}</div>` : '') +
      `<div style="margin-top:22px;display:flex;gap:10px">
        <button class="btn" id="apAgain">Run it again</button>
        <button class="btn fill" data-go="contact">Send the spec</button></div>`;
    $('#apAgain').onclick = ()=>{ Object.keys(A).forEach(k=>delete A[k]); step=0; apRender(); apLog(); };
  }
  syncContact();
}

/* =========================================================================
   7 · CONTACT — the spec and the application travel together
   ========================================================================= */
function syncContact(){
  const q = quote();
  const rows = specLines().map(r=>`<div><span class="k">${r[0]}</span> — ${r[1]}</div>`).join('');
  const ans = Object.keys(A).length
    ? `<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--rule)">
        <span class="k">Application</span> — ${Object.keys(A).length} of ${Q.length} answered${
          Object.keys(A).length>=Q.length ? `, routed <b style="color:var(--brass)">${route()}</b>` : ''}</div>`
    : '';
  const sum = $('#ctSum'); if(!sum) return;
  sum.innerHTML = `<div style="font-size:10.5px;letter-spacing:.2em;text-transform:uppercase;
      color:var(--ink2);margin-bottom:12px">Travelling with this message</div>${rows}
    <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--rule)">
      <span class="k">Band</span> — ${money(Math.round(q.lo/1000)*1000)} – ${money(Math.round(q.hi/1000)*1000)}</div>
    <div><span class="k">Window</span> — ${q.mo}–${q.mo+4} months, ${q.h.toLocaleString()} hours</div>${ans}`;
}

/* =========================================================================
   8 · OWNERS RING
   ========================================================================= */
let ringAng = 0;
function buildRing(){
  const items = C.owners.items, n = items.length;
  $('#owRing').innerHTML = items.map((o,i)=>
    `<div class="oc" data-i="${i}"><div class="q">“${o.q}”</div>
      <div class="who"><img src="${FACES}${o.f}" alt="" loading="lazy">
        <div><b>${o.n}</b><span>${o.c}</span></div></div></div>`).join('');
  const R = small ? 240 : 420;
  $$('#owRing .oc').forEach((el,i)=>{
    el.dataset.a = (i/n)*Math.PI*2;
    el.dataset.r = R;
  });
}
function spinRing(dt){
  if(reduce) return;
  /* 6 reviews over one revolution: 0.0000925 rad/ms = ~11.3s a review
     (was 0.000085 = ~12.3s). Tuned by dwell, not by rotation speed. */
  ringAng += dt * 0.0000925;
  $$('#owRing .oc').forEach(el=>{
    const a = +el.dataset.a + ringAng, r = +el.dataset.r;
    const z = Math.cos(a)*r, x = Math.sin(a)*r;
    const dep = (z + r) / (2*r);
    el.style.transform = `translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${(-a*180/Math.PI).toFixed(1)}deg)`;
    el.style.opacity = (0.16 + dep*0.84).toFixed(3);
    el.style.filter = `blur(${((1-dep)*1.1).toFixed(2)}px)`;
    el.style.zIndex = Math.round(dep*100);
  });
}

/* =========================================================================
   9 · NIGHT DESK
   ========================================================================= */
const KB = [
  {k:['cost','price','much','budget','expensive'], a:
   "Builds start at $150,000. Most land between $180,000 and $280,000, and the three things that move it are the drivetrain, whether the body needs metal let in, and how far you go on the cabin.\n\nThe full breakdown is on this page — the section headed where the money goes. It is the real one, not a brochure."},
  {k:['long','time','wait','month','lead','slot','when'], a:
   "Two numbers. The wait for a slot is about five months. The build itself is twelve to twenty-four, typically fourteen for a frame-off.\n\nParts lead times have gone from days to weeks across this trade. We tell you in the build log the week we find out, not at handover."},
  {k:['deposit','pay','payment','finance','instal','milestone','billing'], a:
   "Twenty per cent to secure the slot, then five milestone payments tied to stages that have been completed and signed off.\n\nYou never pay against a date. If a shop wants half up front with no milestone schedule, ask hard questions — we built ours the opposite way on purpose."},
  {k:['visit','see','tour','come','shop','person'], a:
   "Yes, and we would rather you did. Tuesdays and Thursdays by appointment, so somebody is free to walk you round instead of shouting over a grinder.\n\nIf you cannot get here, every client gets the Friday photographs. Most out-of-state owners watch the whole build from their phone."},
  {k:['warranty','guarantee','insur','cover'], a:
   "Twelve-month workmanship warranty from the day you accept the car, and component warranties passed through at manufacturer terms.\n\nWhile it is with us it is insured at agreed value, and you get the certificate before it ships."},
  {k:['who','build','team','fabric','outsource'], a:
   "The owner does the fabrication and the final assembly. That is deliberate, and it is why the number at the top of this page is three cars a year.\n\nPaint is in-house. Trim goes to somebody we have used for eleven years. Nothing else leaves the building."},
  {k:['ready','start','book','call','apply','slot','yes'], a:
   "Good. The application on this page is six questions and it takes about two minutes. Answer them honestly — if we are not the right shop it will say so, and you still leave with the cost breakdown."}
];
/* a brand may add its own answers — they take precedence over the stock set */
if(Array.isArray(C.desk.kb)) KB.unshift(...C.desk.kb);
const FALL = "I would rather not guess at that one. It will have a proper answer in the morning.\n\nThe three things people ask next are usually cost, lead time and how the payments work — happy to take any of those now.";
function deskSay(who, txt){
  const d = document.createElement('div');
  d.className = 'm ' + who; d.textContent = txt;
  $('#deskMsgs').appendChild(d);
  $('#deskMsgs').scrollTop = 1e9;
}
function deskAsk(t){
  deskSay('you', t);
  const s = t.toLowerCase();
  let best = null, hits = 0;
  KB.forEach(e=>{ const h = e.k.filter(k=>s.includes(k)).length; if(h>hits){hits=h;best=e;} });
  setTimeout(()=>deskSay('bot', best ? best.a : FALL), 420 + Math.random()*320);
}

/* =========================================================================
   10 · SCROLL — reveal sweep, nav state, section luminance, car pose
   ========================================================================= */
let PEND = [];
function collectRv(){ PEND = $$('.rv:not(.in), .w:not(.in)'); }
function sweep(){
  if(!PEND.length) return;
  const h = innerHeight, keep = [];
  for(const el of PEND){
    if(el.getBoundingClientRect().top < h*.9) el.classList.add('in'); else keep.push(el);
  }
  PEND = keep;
}
const SECS = () => $$('#flow section');
function onScroll(){
  sweep();
  $('#nav').classList.toggle('solid', scrollY > 40);
  const mid = innerHeight * .46;
  let act = null, nxt = null, f = 0;
  const secs = SECS();
  for(let i=0;i<secs.length;i++){
    const r = secs[i].getBoundingClientRect();
    if(r.top <= mid && r.bottom > mid){
      act = secs[i];
      const span = Math.max(1, r.height);
      f = clamp((mid - r.top) / span, 0, 1);
      nxt = secs[i+1] || secs[i];
      break;
    }
  }
  if(!act) act = secs[scrollY < 100 ? 0 : secs.length-1], nxt = act;
  const la = +act.dataset.lum, lb = +nxt.dataset.lum;
  /* blend only across the last 18% of a section so the change reads as a room, not a flicker */
  lumT = f > .82 ? lerp(la, lb, (f-.82)/.18) : la;
  setPose(act.dataset.pose);
  bayActive = act.id === 'bay';
  cv.style.pointerEvents = bayActive ? 'auto' : 'none';
  const id = act.id;
  $$('#nav .lk button').forEach(b=>b.classList.toggle('on', b.dataset.go === id));
}

/* =========================================================================
   11 · FRAME
   ========================================================================= */
let prev = performance.now();
function frame(now){
  const dt = Math.min(48, now - prev); prev = now;
  lum += (lumT - lum) * .07;
  dim += (dimT - dim) * .07;
  applyLum(lum);
  document.documentElement.style.setProperty('--carDim', dim.toFixed(3));

  /* lighting follows the room */
  keyL.intensity = lerp(2.3, 3.1, lum);
  amb.intensity  = lerp(.22, .55, lum);
  rimA.intensity = lerp(1.5, .7, lum);
  floor.material.color.setRGB(lerp(.043,.68,lum), lerp(.035,.63,lum), lerp(.027,.57,lum));
  renderer.toneMappingExposure = lerp(1.04, 1.16, lum);

  if(!dragging && bayActive && !reduce) orbit -= dt * .00009;
  if(!bayActive) orbit *= .96;

  const k = reduce ? 1 : .055;
  cam.az += (tgt.az - cam.az) * k;
  cam.el += (tgt.el - cam.el) * k;
  cam.d  += (tgt.d  - cam.d ) * k;
  cam.fx += (tgt.fx - cam.fx) * k;
  cam.y  += (tgt.y  - cam.y ) * k;
  place();

  if(ready && !reduce){
    rig.position.y = Math.sin(now*.00052)*.012;
    rig.rotation.z = Math.sin(now*.00037)*.002;
  }
  spinRing(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

/* =========================================================================
   12 · WIRE UP
   ========================================================================= */
function goTo(id){
  const el = document.getElementById(id); if(!el) return;
  scrollTo({top: el.getBoundingClientRect().top + scrollY - 54, behavior: reduce ? 'auto' : 'smooth'});
}
document.addEventListener('click', e=>{
  const g = e.target.closest('[data-go]'); if(g){ goTo(g.dataset.go); return; }

  const p = e.target.closest('[data-plat]');
  if(p){ B.plat = p.dataset.plat;
    $$('#byPlat button').forEach(b=>b.classList.toggle('on', b===p));
    loadCar(platOf().file); syncBay(); return; }

  const c = e.target.closest('[data-col]');
  if(c){ const i = +c.dataset.col;
    B.colour = C.bay.colours[i][1]; B.colourName = C.bay.colours[i][0];
    $$('#bySw button').forEach(b=>b.classList.toggle('on', b===c));
    applyPaint(); if(logStage!=='final') applyStage(logStage); syncBay(); return; }

  const o = e.target.closest('.opt[data-k]');
  if(o){ B[o.dataset.k] = +o.dataset.i;
    $$(`.opt[data-k="${o.dataset.k}"]`).forEach(x=>x.classList.toggle('on', x===o));
    applyPaint(); syncBay(); return; }

  const s = e.target.closest('[data-st]');
  if(s){ B.stance = +s.dataset.st;
    $$('#bySt button').forEach(b=>b.classList.toggle('on', b===s));
    applyStance(); syncBay(); return; }

  const st = e.target.closest('[data-stg]');
  if(st){ $$('#lgStages button').forEach(b=>b.classList.toggle('on', b===st));
    applyStage(st.dataset.stg);
    $('#lgCap').textContent = (C.log.stages.find(x=>x.k===st.dataset.stg)||{}).cap || '';
    return; }

  const dc = e.target.closest('#deskChips button');
  if(dc){ deskAsk(dc.textContent); return; }
});

$('#deskBtn').onclick = ()=>{
  $('#desk').classList.add('open');
  if(!$('#deskMsgs').childElementCount) deskSay('bot', C.desk.greet);
};
$('#deskX').onclick = ()=> $('#desk').classList.remove('open');
$('#deskChips').innerHTML = C.desk.chips.map(c=>`<button>${c}</button>`).join('');

$('#ctSend').onclick = ()=>{
  const b = $('#ctSend');
  b.textContent = 'Sent — we reply in one working day';
  b.style.opacity = '.65'; b.disabled = true;
};

/* ---------- boot ---------- */
fill();
buildBay();
buildRing();
apRender(); apLog();
applyLum(0);
collectRv();
sweep();
addEventListener('scroll', onScroll, {passive:true});
addEventListener('resize', ()=>{ buildRing(); onScroll(); }, {passive:true});
onScroll();
requestAnimationFrame(frame);
loadCar(platOf().file);

/* splash: hold, then hand over */
setTimeout(()=>{
  $('#splash').classList.add('off');
  collectRv(); sweep();
}, C.splash.hold);
/* failsafe — never leave content invisible */
setTimeout(()=>{ $$('.rv,.w').forEach(e=>e.classList.add('in')); }, C.splash.hold + 4200);

window.__hv = {B, quote, specLines, route, score:()=>score(), loadCar, applyStage,
               setLum:v=>{lum=lumT=v;applyLum(v);},
               settle:()=>{lum=lumT;dim=dimT;applyLum(lum);
                 document.documentElement.style.setProperty('--carDim',dim.toFixed(3));
                 cam.az=tgt.az;cam.el=tgt.el;cam.d=tgt.d;cam.fx=tgt.fx;cam.y=tgt.y;
                 place(); renderer.render(scene,camera); return {lum,cam:{...cam}};},
               state:()=>({plat:B.plat, ready, paint:!!paintMat, lum:+lum.toFixed(2),
                           wheels:wheels.children.length, q:quote()})};
