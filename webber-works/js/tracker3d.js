/* ===========================================================================
   tracker3d.js — the build-portal car.
   A '65 Malibu (CC BY 4.0, Joko_P) on paper, moving through the build as the
   page scrolls: bare steel -> epoxy primer -> paint, wiped nose to tail with a
   hot line at the front of the wipe. The camera orbits; the car stays put,
   because the wipe is measured in world space.
   Loaded only on a desktop-width screen with a capable GPU, and only when the
   section is close. It renders only while it is on screen.
   =========================================================================== */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* One material, three finishes: 0 = blasted steel, 1 = grey primer, 2 = colour + clear. */
function makePaint(hex) {
  const m = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: .42, roughness: .26,
    clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.25,
  });
  const U = {
    uStage: { value: 0 },
    uLen:   { value: new THREE.Vector2(-2.2, 2.2) },
    uPaint: { value: new THREE.Color(hex) },
    uGlow:  { value: new THREE.Color('#ffb46a') },
  };
  m.userData.U = U;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vW;
        uniform float uStage;
        uniform vec2 uLen;
        uniform vec3 uPaint, uGlow;
        float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }
        float n3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
        float gL, gEdge;
      `)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float gT = clamp((uLen.y - vW.x) / (uLen.y - uLen.x), 0., 1.);
        float jag = (n3(vW * 9.) - .5) * .035;
        float st = clamp(uStage, 0., 2.);
        float k = min(floor(st), 1.);
        float f = st - k;
        gL = (gT + jag < f) ? k + 1. : k;
        gEdge = (f > .001 && f < .999) ? smoothstep(.03, 0., abs(gT + jag - f)) : 0.;
        float grit = n3(vW * 140.) * .6 + n3(vec3(vW.x * 4., vW.y * 260., vW.z * 4.)) * .4;
        vec3 steel  = vec3(.66,.67,.69) * (.95 + .07 * grit);
        vec3 primer = vec3(.5,.505,.51) * (.97 + .05 * grit);
        diffuseColor.rgb = gL < .5 ? steel : (gL < 1.5 ? primer : uPaint);
      `)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = gL < .5 ? .36 + .08 * grit : (gL < 1.5 ? .78 : roughnessFactor);
      `)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        metalnessFactor = gL < .5 ? .82 : (gL < 1.5 ? 0. : metalnessFactor);
      `)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
        material.clearcoat = gL < 1.5 ? 0. : material.clearcoat;
      `)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uGlow * gEdge * 5.;
      `);
  };
  return m;
}

export async function mount(canvas, opt = {}) {
  const HI = opt.tier === 'high';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, HI ? 1.75 : 1.35));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .9;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .8;
  pm.dispose();
  const key = new THREE.DirectionalLight(0xfff2dc, 1.5); key.position.set(4, 7, 5); scene.add(key);
  scene.add(new THREE.HemisphereLight(0xfffbe8, 0xb8ad8c, .55));

  /* a soft contact shadow, drawn once on a canvas: no shadow maps */
  const sc = document.createElement('canvas'); sc.width = sc.height = 256;
  const sx = sc.getContext('2d');
  const gr = sx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(60,48,30,.5)'); gr.addColorStop(.55, 'rgba(60,48,30,.2)'); gr.addColorStop(1, 'rgba(60,48,30,0)');
  sx.fillStyle = gr; sx.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = .004; scene.add(shadow);

  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(opt.url || 'models/malibu.glb');
  const inner = gltf.scene;
  scene.add(inner);

  /* orient: long axis on X, nose to +X, wheels on the floor, 4.5 units long */
  let bb = new THREE.Box3().setFromObject(inner), sz = bb.getSize(new THREE.Vector3());
  if (sz.z > sz.x) inner.rotation.y = Math.PI / 2;
  inner.updateMatrixWorld(true);
  const named = n => { let hit = null; inner.traverse(o => { if (!hit && o.name && o.name.replace(/[\s_]+/g, '').toLowerCase().startsWith(n)) hit = o; }); return hit; };
  bb = new THREE.Box3().setFromObject(inner);
  const grill = named('frontgrillarea');
  if (grill) {
    const gc = new THREE.Box3().setFromObject(grill).getCenter(new THREE.Vector3());
    if (gc.x < bb.getCenter(new THREE.Vector3()).x) inner.rotation.y += Math.PI;
  }
  inner.updateMatrixWorld(true);
  bb = new THREE.Box3().setFromObject(inner); sz = bb.getSize(new THREE.Vector3());
  inner.scale.multiplyScalar(4.5 / sz.x);
  inner.updateMatrixWorld(true);
  bb = new THREE.Box3().setFromObject(inner);
  const c0 = bb.getCenter(new THREE.Vector3());
  inner.position.x -= c0.x; inner.position.z -= c0.z; inner.position.y -= bb.min.y;
  inner.updateMatrixWorld(true);
  bb = new THREE.Box3().setFromObject(inner); sz = bb.getSize(new THREE.Vector3());
  shadow.scale.set(sz.x * 1.25, sz.z * 1.7, 1);

  const paint = makePaint(opt.paint || '#7a1414');
  paint.userData.U.uLen.value.set(bb.min.x, bb.max.x);
  inner.traverse(o => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const out = mats.map(m => {
      const n = (m.name || '').toLowerCase();
      if (n === 'car_paint') return paint;
      if (n.includes('chrome')) { m.metalness = 1; m.roughness = n.includes('dark') ? .3 : .12; m.envMapIntensity = 1.2; }
      if (n.includes('tire')) { m.roughness = .92; m.metalness = 0; m.envMapIntensity = .3; }
      if (n.includes('undercarriage')) { m.color.set('#1a1a1c'); m.roughness = .8; }
      return m;
    });
    o.material = Array.isArray(o.material) ? out : out[0];
  });

  const cam = new THREE.PerspectiveCamera(26, 1, .1, 100);
  const H = sz.y;
  let dist = 9;
  function size() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
    const half = Math.tan(cam.fov * Math.PI / 360);
    dist = Math.max(6.6, 2.85 / (half * cam.aspect), 1.6 / half);
  }
  size();
  const ro = new ResizeObserver(() => { size(); kick(); }); ro.observe(canvas);

  /* the camera orbits; a drag adds to the orbit and drifts back */
  let yaw = .65, drag = 0, dragV = 0, down = false, px = 0;
  canvas.addEventListener('pointerdown', e => { down = true; px = e.clientX; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
  canvas.addEventListener('pointermove', e => { if (!down) return; drag += (e.clientX - px) * -.008; px = e.clientX; kick(); });
  const up = () => { down = false; canvas.style.cursor = ''; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

  let stage = 0, tgt = 0, vis = true, raf = 0, last = 0;
  function frame(t) {
    raf = 0;
    const dt = last ? Math.min(.05, (t - last) / 1000) : .016; last = t;
    yaw += dt * .16;
    if (!down) drag *= .985;
    stage += (tgt - stage) * .12;
    const a = yaw + drag;
    cam.position.set(Math.sin(a) * dist, H * .95 + dist * .16, Math.cos(a) * dist);
    cam.lookAt(0, H * .4, 0);
    paint.userData.U.uStage.value = stage;
    renderer.render(scene, cam);
    if (vis && document.visibilityState !== 'hidden') raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && vis) { last = 0; raf = requestAnimationFrame(frame); } }
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) kick(); }, { rootMargin: '120px' }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'hidden') kick(); });
  kick();

  return {
    setStage(s) { tgt = Math.max(0, Math.min(2, s)); kick(); },
    setPaint(hex) { paint.userData.U.uPaint.value.set(hex); kick(); },
    dispose() { ro.disconnect(); renderer.dispose(); }
  };
}
