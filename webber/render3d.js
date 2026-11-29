/* ============================================================
   WEBBER — shared 3D render surface
   Drop a <div data-r3d data-model="file.glb" data-color="#27568c"></div>
   anywhere and this mounts a lit, turntable-ing, drag-able car in it.

   API (after DOMContentLoaded):
     R3D.set(el, {color, finish, stage})
       finish: 'solid' | 'metallic' | 'candy' | 'primer' | 'bare'
       stage : 'final' | 'primer' | 'bare' | 'strip'
     R3D.model(el, file)
   ============================================================ */
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const BASE = '../oldsoul/models/';
const FIN = {
  solid   : {r:.42, m:.06, cc:.35, ccr:.22},
  metallic: {r:.22, m:.80, cc:.82, ccr:.08},
  candy   : {r:.07, m:.50, cc:1,   ccr:.03},
  primer  : {r:.88, m:.05, cc:.06, ccr:.60},
  bare    : {r:.34, m:1,   cc:.20, ccr:.35}
};
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
const cache = new Map();

function load(file){
  if(!cache.has(file)){
    cache.set(file, new Promise((res, rej)=>loader.load(BASE + file, res, undefined, rej)));
  }
  return cache.get(file);
}

const V = ()=>new THREE.Vector3();
const SKIP = /glass|window|mirror|light|lamp|lens|chrome|tyre|tire|rubber|wheel|rim|interior|seat|dash|carpet|plate|grill|exhaust|brake|caliper|badge|logo|emblem/i;

function mount(el){
  const mobile = matchMedia('(max-width:760px)').matches;
  const renderer = new THREE.WebGLRenderer({antialias:!mobile, alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.8));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 120);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .035).texture;
  scene.environmentIntensity = 1.05;

  const kl = new THREE.DirectionalLight(0xfff0e2, 2.4); kl.position.set(5,8,5); scene.add(kl);
  const ra = new THREE.DirectionalLight(0xff7a30, 1.45); ra.position.set(-6,2.5,-4); scene.add(ra);
  const rb = new THREE.DirectionalLight(0x5fa8ff, .9);  rb.position.set(5,1.6,-6);  scene.add(rb);
  scene.add(new THREE.AmbientLight(0xffffff, .2));

  const fadeTex = (()=>{
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(128,128,10,128,128,128);
    g.addColorStop(0,'#ffffff'); g.addColorStop(.42,'#d8d8d8');
    g.addColorStop(.78,'#2a2a2a'); g.addColorStop(1,'#000000');
    x.fillStyle = g; x.fillRect(0,0,256,256);
    return new THREE.CanvasTexture(c);
  })();
  const floor = new THREE.Mesh(new THREE.CircleGeometry(14,72), new THREE.MeshStandardMaterial({
    color:0x0c0e12, roughness:.62, metalness:.2, transparent:true, alphaMap:fadeTex, depthWrite:false}));
  floor.rotation.x = -Math.PI/2; floor.position.y = -.002; scene.add(floor);

  const rig = new THREE.Group(), body = new THREE.Group(), wheels = new THREE.Group();
  rig.add(body); rig.add(wheels); scene.add(rig);

  const stands = new THREE.Group();
  [[-1.25,-1.3],[1.25,-1.3],[-1.25,1.3],[1.25,1.3]].forEach(pt=>{
    const m = new THREE.Mesh(new THREE.CylinderGeometry(.07,.16,.62,10),
      new THREE.MeshStandardMaterial({color:0x2c333b, roughness:.65, metalness:.5}));
    m.position.set(pt[0], .31, pt[1]); stands.add(m);
  });
  stands.visible = false; rig.add(stands);

  const st = {paint:null, ready:false, token:0,
              color: el.dataset.color || '#27568c',
              finish: el.dataset.finish || 'metallic'};

  let az = parseFloat(el.dataset.az || '-0.76'), tAz = az;
  let elv = .2, tElv = elv, dist = parseFloat(el.dataset.dist || '10.6');
  let drag = false, lx = 0, ly = 0;
  const cv = renderer.domElement;
  cv.style.touchAction = 'none';
  cv.addEventListener('pointerdown', e=>{ drag = true; lx = e.clientX; ly = e.clientY; });
  window.addEventListener('pointermove', e=>{
    if(!drag) return;
    tAz -= (e.clientX-lx)*.0085;
    tElv = Math.max(-.02, Math.min(.72, tElv + (e.clientY-ly)*.005));
    lx = e.clientX; ly = e.clientY;
  });
  window.addEventListener('pointerup', ()=>{ drag = false; });

  function resize(){
    const w = el.clientWidth, h = el.clientHeight;
    if(!w || !h) return;
    renderer.setSize(w,h,false); camera.aspect = w/h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(el); resize();

  async function setModel(file){
    const my = ++st.token;
    el.classList.add('r3d-loading');
    st.ready = false;
    let gltf;
    try{ gltf = await load(file); }
    catch(e){ el.classList.add('r3d-fail'); el.classList.remove('r3d-loading'); console.warn(e); return; }
    if(my !== st.token) return;

    while(body.children.length) body.remove(body.children[0]);
    while(wheels.children.length) wheels.remove(wheels.children[0]);

    const holder = new THREE.Group();
    holder.add(gltf.scene.clone(true));
    body.add(holder);
    rig.updateMatrixWorld(true);

    let meshes = [];
    holder.traverse(o=>{
      if(o.isMesh && o.geometry && o.geometry.attributes.position){
        if(Array.isArray(o.material)) o.material = o.material[0];
        meshes.push(o);
      }
    });
    let all = new THREE.Box3();
    const bxs = meshes.map(m=>{ const b = new THREE.Box3().setFromObject(m); all.union(b); return b; });
    const big = Math.max(...all.getSize(V()).toArray());
    meshes = meshes.filter((m,i)=>{
      const sz = bxs[i].getSize(V()), mx = Math.max(sz.x, sz.z);
      const junk = (sz.y < mx*.012 && mx > big*.6) ||
                   /shadow|ground|floor|plane/i.test((m.material.name||'') + m.name);
      if(junk && m.parent) m.parent.remove(m);
      return !junk;
    });
    const fit = ()=>{ const b = new THREE.Box3(); meshes.forEach(m=>b.union(new THREE.Box3().setFromObject(m))); return b; };
    let b = fit(), sz = b.getSize(V());
    holder.rotation.y = (sz.x > sz.z ? Math.PI/2 : 0); rig.updateMatrixWorld(true);
    b = fit(); sz = b.getSize(V()); holder.scale.setScalar(4.8/sz.z); rig.updateMatrixWorld(true);
    b = fit(); const c = b.getCenter(V()); holder.position.set(-c.x, -b.min.y, -c.z); rig.updateMatrixWorld(true);
    b = fit();
    const carH = b.getSize(V()).y, carL = b.getSize(V()).z, halfW = b.getSize(V()).x/2;

    /* paint = the tall, full-length shell above the wheel line */
    const byMat = new Map();
    meshes.forEach(m=>{
      const mt = m.material; if(!mt) return;
      const nm = (mt.name||'') + ' ' + (m.name||'');
      const r = byMat.get(mt.uuid) || {meshes:[], box:new THREE.Box3(), skip:false};
      r.meshes.push(m); r.box.union(new THREE.Box3().setFromObject(m));
      if(SKIP.test(nm) || mt.transparent || (mt.opacity!==undefined && mt.opacity < .95)) r.skip = true;
      byMat.set(mt.uuid, r);
    });
    let best = null;
    byMat.forEach(r=>{
      const s2 = r.box.getSize(V()), cy = r.box.getCenter(V()).y;
      r.score = (s2.y/carH)*(s2.z/carL)*(cy/carH + .25);
      if(r.skip || s2.y < carH*.42 || s2.z < carL*.5) return;
      if(!best || r.score > best.score) best = r;
    });
    if(!best) byMat.forEach(r=>{ if(!r.skip && (!best || r.score > best.score)) best = r; });
    if(!best) byMat.forEach(r=>{ if(!best || r.score > best.score) best = r; });
    if(best){
      st.paint = new THREE.MeshPhysicalMaterial({
        color:new THREE.Color(st.color), roughness:.22, metalness:.8,
        clearcoat:.82, clearcoatRoughness:.08, envMapIntensity:1.2});
      best.meshes.forEach(m=>m.material = st.paint);
    }

    /* wheels out of the body so teardown can hide them */
    const info = meshes.map(m=>{ const bb = new THREE.Box3().setFromObject(m);
      return {m, bb, sz:bb.getSize(V()), c:bb.getCenter(V())}; });
    const named = o=>/tyre|tire|rim|wheel|hub/i.test((o.m.material.name||'') + ' ' + (o.m.name||''));
    const roundLow = o=>{
      if(o.bb.min.y > .34) return false;
      const mx = Math.max(o.sz.y, o.sz.z);
      if(mx < .25 || mx > 1.2) return false;
      if(Math.abs(o.sz.y - o.sz.z) > mx*.3) return false;
      return Math.abs(o.c.x) > halfW*.33 || o.sz.x > halfW*.9;
    };
    const parts = info.filter(o=>roundLow(o) && (named(o) || o.bb.min.y < .12));
    const cl = [];
    parts.forEach(o=>{
      let h = cl.find(k=>Math.abs(k.x-o.c.x) < .4 && Math.abs(k.z-o.c.z) < .4);
      if(!h){ h = {x:o.c.x, z:o.c.z, items:[]}; cl.push(h); }
      h.items.push(o);
    });
    cl.forEach(k=>{
      const ab = new THREE.Box3(); k.items.forEach(o=>ab.union(o.bb));
      if(ab.min.y > .2) return;
      const g = new THREE.Group();
      g.position.copy(ab.getCenter(V()));
      wheels.add(g);
      k.items.forEach(o=>g.attach(o.m));
    });

    st.ready = true;
    apply();
    el.classList.remove('r3d-loading');
    el.dispatchEvent(new CustomEvent('r3dready'));
  }

  function apply(){
    if(!st.paint) return;
    const f = FIN[st.finish] || FIN.metallic;
    st.paint.color.set(st.color);
    st.paint.roughness = f.r; st.paint.metalness = f.m;
    st.paint.clearcoat = f.cc; st.paint.clearcoatRoughness = f.ccr;
    st.paint.needsUpdate = true;
  }

  function set(o){
    if(o.color)  st.color  = o.color;
    if(o.finish) st.finish = o.finish;
    if(o.stage){
      const S = {
        final : {fin:st.finish, col:st.color, wheels:true,  stands:false},
        primer: {fin:'primer',  col:'#6b7076', wheels:true,  stands:false},
        bare  : {fin:'bare',    col:'#99a2aa', wheels:true,  stands:false},
        strip : {fin:'bare',    col:'#7d858d', wheels:false, stands:true}
      }[o.stage];
      if(S){
        st.finish = S.fin; st.color = S.col;
        wheels.visible = S.wheels; stands.visible = S.stands;
        body.position.y = S.stands ? .22 : 0;
      }
    }
    apply();
  }

  (function tick(now){
    if(!drag) tAz -= .0017;
    az += (tAz - az)*.085; elv += (tElv - elv)*.085;
    camera.position.set(Math.sin(az)*Math.cos(elv)*dist, Math.sin(elv)*dist + .62, Math.cos(az)*Math.cos(elv)*dist);
    camera.lookAt(0, .62, 0);
    if(st.ready) rig.position.y = Math.sin(now*.00052)*.012;
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  })(performance.now());

  return {set, setModel, el};
}

const views = new Map();
function boot(){
  document.querySelectorAll('[data-r3d]').forEach(el=>{
    if(views.has(el)) return;
    const v = mount(el);
    views.set(el, v);
    v.setModel(el.dataset.model || 'chevrolet-camaro-pro.glb');
  });
}
window.R3D = {
  boot,
  set  : (el, o)=>{ const v = views.get(el); if(v) v.set(o); },
  model: (el, f)=>{ const v = views.get(el); if(v) v.setModel(f); }
};
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
