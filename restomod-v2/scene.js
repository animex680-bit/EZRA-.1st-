/* ===========================================================================
   SCENE.JS — the one continuous 3D world the whole page lives in.
   A '65 Malibu in a black studio. The page never cuts: every section is just
   a different camera move and a different state of the car.
   Fixed asset — never edited per client. Colour comes in through setPaint().
   =========================================================================== */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const D2R = Math.PI / 180;

/* --------------------------------------------------------------------------
   The paint shader. One material, three finishes, wiped along the car:
   0 = bare steel (media blasted)  1 = grey primer  2 = colour + clearcoat.
   uStage 0.4 means the wipe from steel to primer is 40% down the car, with a
   hot glowing line at the front of the wipe — the blast nozzle / spray gun.
   -------------------------------------------------------------------------- */
function makePaint() {
  const m = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: .42, roughness: .26,
    clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.35,
  });
  const U = {
    uStage:   { value: 2 },
    uRepaint: { value: 1 },
    uLen:     { value: new THREE.Vector2(-2.2, 2.2) },   // car x min / max
    uPaint:   { value: new THREE.Color('#7a1414') },
    uPrev:    { value: new THREE.Color('#7a1414') },
    uGlow:    { value: new THREE.Color('#ffb46a') },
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
        uniform float uStage, uRepaint;
        uniform vec2 uLen;
        uniform vec3 uPaint, uPrev, uGlow;
        float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }
        float n3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
        float gT, gL, gEdge;
      `)
      .replace('#include <color_fragment>', `#include <color_fragment>
        gT = clamp((uLen.y - vW.x) / (uLen.y - uLen.x), 0., 1.);      // 0 at the nose, 1 at the tail
        float jag = (n3(vW * 9.) - .5) * .035;                          // ragged wipe edge, not a ruler line
        float st = clamp(uStage, 0., 2.);
        float k = min(floor(st), 1.);
        float f = st - k;
        gL = (gT + jag < f) ? k + 1. : k;
        gEdge = (f > .001 && f < .999) ? smoothstep(.03, 0., abs(gT + jag - f)) : 0.;
        float grit = n3(vW * 140.) * .6 + n3(vec3(vW.x * 4., vW.y * 260., vW.z * 4.)) * .4;   // fine sanding scratches
        vec3 steel  = vec3(.66,.67,.69) * (.95 + .07 * grit);
        vec3 primer = vec3(.5,.505,.51) * (.97 + .05 * grit);
        vec3 col = mix(uPrev, uPaint, step(gT + jag, uRepaint));
        float ed2 = (uRepaint > .001 && uRepaint < .999) ? smoothstep(.03, 0., abs(gT + jag - uRepaint)) : 0.;
        gEdge = max(gEdge, ed2 * step(1.5, gL));
        diffuseColor.rgb = gL < .5 ? steel : (gL < 1.5 ? primer : col);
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
        totalEmissiveRadiance += uGlow * gEdge * 6.;
      `);
  };
  return m;
}

/* -------------------------------------------------------------------------- */
export async function initScene({ canvas, tier, onProgress }) {
  const HI = tier === 'high', LOW = tier === 'low';

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !HI, powerPreference: 'high-performance', alpha: false });
  const DPR = Math.min(devicePixelRatio || 1, HI ? 1.75 : LOW ? 1.25 : 1.5);
  renderer.setPixelRatio(DPR);
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const BG = new THREE.Color('#050607');
  scene.background = BG;
  scene.fog = new THREE.FogExp2(BG, .032);

  const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, .1, 220);

  /* ---------- studio reflections: a black room with long softbox strips --- */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  env.background = new THREE.Color('#020203');
  const em = (c, i) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide });
  const strip = (w, h, d, mat, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); b.position.set(x, y, z); env.add(b); return b; };
  for (const z of [-1.6, 0, 1.6]) strip(14, .12, .5, em('#eef3ff', 14), 0, 7, z);          // overhead tubes
  strip(10, .1, 4.5, em('#e6edff', 2.2), 0, 7.4, 0);                                        // broad top softbox
  strip(.3, 3.2, 14, em('#dfe8ff', 3.2), 9, 2.2, 0);                                        // big side scrims
  strip(.3, 3.2, 14, em('#dfe8ff', 2.2), -9, 2.2, 0);
  strip(14, 3.2, .3, em('#dfe8ff', 1.4), 0, 2.2, 9);
  strip(16, 1.2, .3, em('#ff9c55', 1.7), 0, .6, -9);                                        // warm low kicker behind
  strip(16, .1, 16, em('#14161a', 1), 0, -.4, 0);                                           // floor bounce
  scene.environment = pmrem.fromScene(env, .035).texture;

  /* ---------- visible studio --------------------------------------------- */
  const studio = new THREE.Group(); scene.add(studio);

  const floorMat = new THREE.MeshStandardMaterial({ color: '#060709', roughness: .74, metalness: 0, envMapIntensity: .3 });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(80, 64), floorMat);
  floor.rotation.x = -Math.PI / 2; studio.add(floor);

  /* faint floor grid that only exists near the car — a technical drawing on the slab */
  const gridMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uOp: { value: .55 }, uT: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 vP; uniform float uOp, uT;
      float ln(float x, float w){ float d = abs(fract(x) - .5); return smoothstep(w, 0., .5 - d); }
      void main(){
        float r = length(vP);
        float g = max(ln(vP.x * 1.0, .012), ln(vP.y * 1.0, .012)) * .5 + max(ln(vP.x * .25, .006), ln(vP.y * .25, .006));
        float ring = smoothstep(.02, 0., abs(r - 4.2 - .15 * sin(uT * .6)));
        float fade = smoothstep(9., 2.5, r);
        gl_FragColor = vec4(vec3(.62,.7,.82), (g * .07 + ring * .26) * fade * uOp);
      }`,
  });
  const grid = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), gridMat);
  grid.rotation.x = -Math.PI / 2; grid.position.y = .002; studio.add(grid);

  /* glossy floor reflection — desktop only, it renders the car twice */
  let reflector = null;
  if (HI) {
    const sh = {
      uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uK: { value: .2 } },
      vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec2 vL;
        void main(){ vUv = textureMatrix * vec4(position,1.); vL = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform sampler2D tDiffuse; uniform float uK; varying vec4 vUv; varying vec2 vL;
        void main(){
          vec4 c = texture2DProj(tDiffuse, vUv);
          float f = smoothstep(7.5, 1.5, length(vL * vec2(.72, 1.)));
          gl_FragColor = vec4(c.rgb * uK * f * f, 1.);
        }`,
    };
    reflector = new Reflector(new THREE.PlaneGeometry(26, 26), {
      textureWidth: innerWidth * .4, textureHeight: innerHeight * .4, clipBias: .003, shader: sh,
    });
    reflector.material.transparent = true;
    reflector.material.blending = THREE.AdditiveBlending;
    reflector.material.depthWrite = false;
    reflector.rotation.x = -Math.PI / 2; reflector.position.y = .003;
    studio.add(reflector);
  }

  /* overhead tubes you can actually see — they strike on after the logo */
  const tubes = [];
  const tubeGeo = new THREE.BoxGeometry(9, .05, .16);
  for (const z of [-1.5, 0, 1.5]) {
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color('#eaf0ff'), toneMapped: false });
    const t = new THREE.Mesh(tubeGeo, m); t.position.set(0, 5.4, z); studio.add(t); tubes.push(t);
  }

  /* a far ring of thin light pillars — depth and parallax as the camera orbits */
  const PIL = LOW ? 22 : 36;
  const pilGeo = new THREE.BoxGeometry(.09, 9, .09);
  const pilMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    uniforms: { uL: { value: 0 } },
    vertexShader: 'varying float vY; void main(){ vY = position.y / 9. + .5; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float uL; varying float vY; void main(){ float a = smoothstep(0., .45, vY) * smoothstep(1., .55, vY); gl_FragColor = vec4(vec3(.5,.62,.85) * a * .42 * uL, 1.); }',
  });
  const pillars = new THREE.InstancedMesh(pilGeo, pilMat, PIL);
  const dm = new THREE.Object3D();
  for (let i = 0; i < PIL; i++) {
    const a = i / PIL * Math.PI * 2 + (i % 2) * .05, r = 22 + (i % 3) * 3;
    dm.position.set(Math.cos(a) * r, 4.2 - (i % 4) * .7, Math.sin(a) * r);
    dm.scale.set(1, .55 + ((i * 37) % 10) / 14, 1); dm.updateMatrix();
    pillars.setMatrixAt(i, dm.matrix);
  }
  studio.add(pillars);

  /* dust hanging in the light */
  const DN = LOW ? 260 : 700;
  const dPos = new Float32Array(DN * 3), dSeed = new Float32Array(DN);
  for (let i = 0; i < DN; i++) {
    dPos[i * 3] = (Math.random() - .5) * 12; dPos[i * 3 + 1] = Math.random() * 5.2; dPos[i * 3 + 2] = (Math.random() - .5) * 8;
    dSeed[i] = Math.random() * 100;
  }
  const dGeo = new THREE.BufferGeometry();
  dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  dGeo.setAttribute('seed', new THREE.BufferAttribute(dSeed, 1));
  const dustMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uOp: { value: 1 }, uPx: { value: DPR } },
    vertexShader: `attribute float seed; uniform float uT, uPx; varying float vA;
      void main(){
        vec3 p = position;
        p.x += sin(uT * .07 + seed) * .6;
        p.y = mod(position.y + uT * .045 + seed * .01, 5.2);
        p.z += cos(uT * .06 + seed * 1.3) * .5;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (1.3 + fract(seed) * 2.2) * uPx * (9. / -mv.z);
        vA = smoothstep(0., .8, p.y) * smoothstep(5.2, 3.6, p.y) * (.35 + .65 * fract(seed * 7.1));
      }`,
    fragmentShader: `uniform float uOp; varying float vA;
      void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1.,.96,.9), smoothstep(.5,0.,d) * vA * .5 * uOp); }`,
  });
  const dust = new THREE.Points(dGeo, dustMat); studio.add(dust);

  /* ---------- lights ------------------------------------------------------ */
  RectAreaLightUniformsLib.init();
  scene.add(new THREE.HemisphereLight('#bcc8dc', '#050505', .25));
  const key = new THREE.RectAreaLight('#ffffff', 5, 8, 2.2);
  key.position.set(0, 5.2, 0); key.lookAt(0, 0, 0); scene.add(key);
  const sweep = new THREE.RectAreaLight('#ffffff', 0, .5, 9);
  sweep.position.set(4, 3.2, 3.6); sweep.lookAt(0, .6, 0); scene.add(sweep);
  const rim = new THREE.PointLight('#ff9a52', 0, 14, 1.6);
  rim.position.set(-5.5, 1.1, -1.5); scene.add(rim);
  /* the cheap key for weak GPUs — area lights are the most expensive thing in the frame */
  const dirKey = new THREE.DirectionalLight('#ffffff', 0);
  dirKey.position.set(1.5, 6, 2.5); scene.add(dirKey);
  let pillarsRef = null, dustRef = null;

  /* contact shadow — soft, baked, free */
  const sc = document.createElement('canvas'); sc.width = sc.height = 256;
  const sx = sc.getContext('2d');
  const gr = sx.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,.95)'); gr.addColorStop(.55, 'rgba(0,0,0,.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  sx.fillStyle = gr; sx.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = .006; shadow.renderOrder = 2; studio.add(shadow);

  /* ---------- the car ----------------------------------------------------- */
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await new Promise((res, rej) => loader.load('assets/models/malibu.glb', res,
    e => onProgress && e.total && onProgress(e.loaded / e.total), rej));

  const inner = gltf.scene;
  const car = new THREE.Group(); car.add(inner); scene.add(car);

  // orient: longest horizontal axis on X, nose towards +X, wheels on the floor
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
  const S = 4.5 / sz.x; inner.scale.multiplyScalar(S);
  inner.updateMatrixWorld(true);
  bb = new THREE.Box3().setFromObject(inner);
  const c0 = bb.getCenter(new THREE.Vector3());
  inner.position.x -= c0.x; inner.position.z -= c0.z; inner.position.y -= bb.min.y;
  inner.updateMatrixWorld(true);
  bb = new THREE.Box3().setFromObject(inner); sz = bb.getSize(new THREE.Vector3());
  const L = sz.x, H = sz.y, W = sz.z;
  shadow.scale.set(L * 1.25, W * 1.6, 1);

  /* materials: one shared paint, and better versions of everything else */
  const paint = makePaint();
  paint.userData.U.uLen.value.set(bb.min.x, bb.max.x);
  const headMats = [];
  inner.traverse(o => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const out = mats.map(m => {
      const n = (m.name || '').toLowerCase();
      if (n === 'car_paint') return paint;
      if (n.includes('chrome')) { m.metalness = 1; m.roughness = n.includes('dark') ? .3 : .12; m.envMapIntensity = 1.3; }
      if (n.includes('tire')) { m.roughness = .92; m.metalness = 0; m.envMapIntensity = .3; }
      if (n.includes('undercarriage')) { m.color.set('#0d0e10'); m.roughness = .8; }
      if (n.includes('headlights') && !n.includes('rear')) { m.emissive = new THREE.Color('#fff4e0'); m.emissiveIntensity = 0; headMats.push(m); }
      if (n.includes('glass') || n.includes('window')) { m.envMapIntensity = 1.5; }
      return m;
    });
    o.material = Array.isArray(o.material) ? out : out[0];
  });

  /* ---------- body-off rig -------------------------------------------------
     Everything above the frame lifts off as one shell and then spreads out,
     the way a car actually comes apart on a rotisserie. Each part is
     re-parented to `car` so its offsets are plain car-space vectors:
     +X nose · +Y up · +Z passenger side.                                     */
  const rig = [];
  const grab = (name, off, rot, order) => {
    const o = named(name); if (!o) return null;
    car.attach(o);
    const c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());   // pivot = the part's own centre
    const r = { o, p0: o.position.clone(), q0: o.quaternion.clone(), c, off, rot, order };
    rig.push(r); return r;
  };
  const lift = H * 1.45;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  grab('frontbumper',  V( L * .42, lift * .35, 0),       V(0, 0, .10), 0);
  grab('rearbumper',   V(-L * .42, lift * .35, 0),       V(0, 0, -.1), 1);
  grab('frontgrillarea', V(L * .34, lift * .78, 0),      V(0, 0, .16), 2);
  grab('rearchromegrill', V(-L * .30, lift * .8, 0),     V(0, 0, -.14), 3);
  grab('hood',         V( L * .22, lift * 1.62, 0),      V(0, 0, -.42), 4);
  grab('hoodstripe',   V( L * .22, lift * 1.62, 0),      V(0, 0, -.42), 4);
  grab('hoodwater',    V( L * .22, lift * 1.62, 0),      V(0, 0, -.42), 4);
  grab('trunk',        V(-L * .20, lift * 1.5, 0),       V(0, 0, .36), 5);
  grab('doorgroup',    V(0, lift * 1.32, 0),             V(.1, 0, 0), 6);
  grab('frontfender',  V( L * .1, lift * 1.12, 0),       V(0, 0, -.05), 7);
  for (const n of ['bodyshell', 'windows', 'bolts', 'talangair', 'wipers', 'chevroletfront', 'chevroletrear', '396', 'malibubadge'])
    grab(n, V(0, lift, 0), V(0, 0, 0), 8);
  grab('interior',     V(0, lift * .46, 0),              V(0, 0, 0), 9);
  const NR = 10;

  /* hotspot anchors for the service callouts (car-space, follow their parts) */
  const anchorOf = (r, dy = 0) => () => {
    if (!r) return null;
    const b = new THREE.Box3().setFromObject(r.o); const c = b.getCenter(new THREE.Vector3());
    c.y = lerp(c.y, b.max.y, .55) + dy; return c;
  };
  const R = n => rig.find(r => r.o.name.replace(/[\s_]+/g, '').toLowerCase().startsWith(n));
  const anchors = [
    anchorOf(R('bodyshell'), .1), anchorOf(R('hood')), anchorOf(R('frontfender')),
    anchorOf(R('frontbumper')), anchorOf(R('interior')), anchorOf(R('trunk')),
  ];
  const wheelsNode = named('wheelgroup');

  /* ---------- post ---------------------------------------------------------- */
  let composer = null, grade = null, bloom = null;
  if (!LOW) {
    composer = new EffectComposer(renderer);
    composer.setPixelRatio(DPR);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), .5, .55, .82);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    grade = new ShaderPass({
      uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uCA: { value: .0008 }, uVig: { value: .9 }, uGrain: { value: .05 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uCA, uVig, uGrain; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uT) * 43758.5453); }
        void main(){
          vec2 d = vUv - .5; float r = dot(d, d);
          vec3 c;
          c.r = texture2D(tDiffuse, vUv + d * uCA * 2. * r * 4.).r;
          c.g = texture2D(tDiffuse, vUv).g;
          c.b = texture2D(tDiffuse, vUv - d * uCA * 2. * r * 4.).b;
          c *= mix(1., smoothstep(1.05, .18, r * 2.2), uVig);
          c += (h(vUv * 913.) - .5) * uGrain;
          gl_FragColor = vec4(c, 1.);
        }`,
    });
    composer.addPass(grade);
  }

  /* ---------- state ---------------------------------------------------------- */
  const cur = { az: 30, el: 8, dist: 11, tx: 0, ty: .62, tz: 0, fov: 30, shift: 0, shiftY: 0, lift: 0,
    explode: 0, stage: 2, light: 0, sweep: 0, dim: 0, head: 0, spin: 0, rim: .4, grid: .5 };
  const tgt = { ...cur };
  let pointer = { x: 0, y: 0 }, pSm = { x: 0, y: 0 };
  let spinAcc = 0, dragAz = 0, dragSm = 0;
  let repaintT = 1, repaintFrom = paint.userData.U.uPaint.value.clone();

  function setState(s) { Object.assign(tgt, s); }
  function setPointer(x, y) { pointer.x = x; pointer.y = y; }
  function drag(dx) { dragAz += dx; }
  function setPaint(hex, instant) {
    const U = paint.userData.U;
    if (instant) { U.uPaint.value.set(hex); U.uPrev.value.set(hex); U.uRepaint.value = 1; repaintT = 1; return; }
    U.uPrev.value.copy(U.uPaint.value); U.uPaint.value.set(hex); repaintT = 0;
  }
  function setLightColors(accent) { paint.userData.U.uGlow.value.set('#ffb46a'); }

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    if (composer) { composer.setSize(w, h); bloom.setSize(w / 2, h / 2); }
    if (reflector) reflector.getRenderTarget().setSize(w * .4, h * .4);
  }
  addEventListener('resize', resize);

  const v = new THREE.Vector3();
  function project(fn) {
    const p = fn && fn(); if (!p) return null;
    v.copy(p).project(camera);
    return { x: (v.x * .5 + .5) * innerWidth, y: (-v.y * .5 + .5) * innerHeight, front: v.z < 1 };
  }

  /* ---------- quality ladder ----------------------------------------------
     3 reflection + bloom + area lights · 2 bloom + area lights
     1 plain render, directional key · 0 that at ~2/3 resolution, no dust or pillars.
     Starts from the tier, then watches the real frame rate and steps down until
     the page holds ~45fps. Never steps back up, so it can't oscillate.        */
  /* integrated / mobile GPUs start on the plain path; strong cards start with everything on */
  const WEAKGPU = /intel|mali|adreno|powervr|swiftshader|llvmpipe|basic render/i.test(window.__GPU || '');
  let Q = HI ? 3 : (LOW || WEAKGPU) ? 1 : 2;
  let usePost = false;
  function applyQ() {
    if (reflector) reflector.visible = Q >= 3;
    usePost = !!composer && Q >= 2;
    const cheap = Q <= 1;
    key.visible = sweep.visible = !cheap; dirKey.visible = cheap;
    dust.visible = pillars.visible = Q >= 1;
    const pr = Q === 0 ? .66 : Q === 1 ? Math.min(DPR, 1.25) : DPR;
    renderer.setPixelRatio(pr); if (composer) composer.setPixelRatio(pr);
    resize();
  }
  applyQ();
  let fN = 0, fT = 0, fBad = false, sinceQ = 0, skip = 0, ladder = true;
  function watch(raw) {
    if (!ladder || document.visibilityState !== 'visible') return;
    if (raw > .25) { fBad = true; }
    fN++; fT += raw; sinceQ += raw;
    if (fT < 1.6) return;
    const fps = fN / fT;
    if (!fBad && sinceQ > 3 && fps < 42 && Q > 0) { Q--; applyQ(); sinceQ = 0; console.info('[scene] quality ->', Q, `(${fps.toFixed(0)} fps)`); }
    fN = 0; fT = 0; fBad = false;
  }

  const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _p = new THREE.Vector3();
  let last = performance.now(), t = 0;
  function frame(now) {
    const raw = (now - last) / 1000;
    const dt = Math.min(.05, raw); last = now; t += dt;
    watch(raw);
    const k = 1 - Math.exp(-dt * 5.5);
    for (const key in tgt) cur[key] = lerp(cur[key], tgt[key], k);
    pSm.x = lerp(pSm.x, pointer.x, 1 - Math.exp(-dt * 3));
    pSm.y = lerp(pSm.y, pointer.y, 1 - Math.exp(-dt * 3));
    spinAcc += cur.spin * dt * 9;
    dragSm = lerp(dragSm, dragAz, 1 - Math.exp(-dt * 6));

    /* camera on a sphere round the target — lerping in spherical space never cuts through the car */
    const az = (cur.az + spinAcc + dragSm + pSm.x * 4.5 + Math.sin(t * .13) * 1.2) * D2R;
    const el = clamp(cur.el + pSm.y * 2.2 + Math.sin(t * .17) * .5, -3, 88) * D2R;
    const T = new THREE.Vector3(cur.tx, cur.ty + cur.lift * lift * .55, cur.tz);
    /* portrait screens: back the camera off until the whole car fits the width */
    const asp = innerWidth / innerHeight;
    const fit = asp < 1.25 ? Math.pow(1.25 / asp, .8) : 1;
    const D = cur.dist * fit;
    camera.position.set(T.x + Math.cos(el) * Math.cos(az) * D, T.y + Math.sin(el) * D, T.z + Math.cos(el) * Math.sin(az) * D);
    camera.lookAt(T);
    if (Math.abs(camera.fov - cur.fov) > .01) { camera.fov = cur.fov; camera.updateProjectionMatrix(); }
    if (Math.abs(cur.shift) > .002 || Math.abs(cur.shiftY) > .002)
      camera.setViewOffset(innerWidth, innerHeight, -cur.shift * innerWidth, cur.shiftY * innerHeight, innerWidth, innerHeight);
    else camera.clearViewOffset();

    /* body off */
    const E = clamp(cur.explode), d = .055, span = 1 - d * (NR - 1);
    for (const r of rig) {
      const e = smooth(clamp((E - (NR - 1 - r.order) * d) / span));
      const wob = Math.sin(t * .6 + r.order) * .02 * e;
      _e.set(r.rot.x * e, 0, r.rot.z * e); _q.setFromEuler(_e);
      // rotate about the part's own centre: p = R(p0 - c) + c + offset
      _p.copy(r.p0).sub(r.c).applyQuaternion(_q).add(r.c);
      r.o.position.set(_p.x + r.off.x * e, _p.y + r.off.y * e + wob, _p.z + r.off.z * e);
      r.o.quaternion.copy(_q).multiply(r.q0);
    }

    /* paint */
    const U = paint.userData.U;
    U.uStage.value = clamp(cur.stage, 0, 2);
    if (repaintT < 1) { repaintT = Math.min(1, repaintT + dt / 1.6); U.uRepaint.value = smooth(repaintT); }

    /* light: tubes strike on, a bar sweeps the clearcoat, the rim warms the tail */
    const Lv = clamp(cur.light);
    /* from high up the tubes would cross the frame like scratches — let them go dark */
    const tubeK = Math.min(1, Math.max(0, (24 - cur.el) / 8)) * Math.min(1, Math.max(0, (.6 - cur.dim) / .3)) * Math.min(1, Math.max(0, 1 + cur.shiftY / .12)) * (camera.aspect > 1 ? 1 : 0);
    tubes.forEach((tb, i) => { tb.visible = tubeK > .01; tb.material.color.setScalar(tubeK * Lv * (3.2 + Math.sin(t * 50 + i) * .04)); });
    key.intensity = 7.5 * Lv; dirKey.intensity = 2.4 * Lv;
    rim.intensity = 26 * Lv * cur.rim;
    const sw = (t * .11) % 1;
    sweep.position.set(lerp(5.4, -5.4, smooth(sw)), 3.4, 3.4);
    sweep.lookAt(sweep.position.x * .3, .6, 0);
    sweep.intensity = cur.sweep * 14 * Math.sin(sw * Math.PI) * Lv;
    pilMat.uniforms.uL.value = Lv;
    dustMat.uniforms.uT.value = t; dustMat.uniforms.uOp.value = Lv * (1 - cur.dim * .6);
    gridMat.uniforms.uT.value = t; gridMat.uniforms.uOp.value = cur.grid * Lv;
    headMats.forEach(m => m.emissiveIntensity = cur.head * 7);
    renderer.toneMappingExposure = (.35 + .65 * Lv) * (1 - cur.dim * .62);
    if (wheelsNode) wheelsNode.position.y = 0;

    /* behind the flat sections the scene is mostly dark — render it every other frame */
    if (cur.dim > .7 && (skip++ & 1)) return;
    if (usePost) {
      grade.uniforms.uT.value = t % 10;
      bloom.strength = .42 + cur.head * .5;
      composer.render(dt);
    } else renderer.render(scene, camera);
  }

  /* strike the tubes like real fluorescents: a few dead flickers, then on */
  function strike(done) {
    const seq = [[0, 0], [90, .55], [150, 0], [420, .3], [470, 0], [560, .8], [610, .15], [720, 1]];
    const t0 = performance.now();
    (function step() {
      const el = performance.now() - t0;
      let val = 0; for (const [ms, v2] of seq) if (el >= ms) val = v2;
      cur.light = tgt.light = val;
      if (el < 760) requestAnimationFrame(step); else { cur.light = tgt.light = 1; done && done(); }
    })();
  }

  return { setState, setPointer, setPaint, drag, project, anchors, frame, strike, resize, renderer, camera, cur, tgt, setLightColors,
    get quality() { return Q; }, setQuality(q) { Q = q; applyQ(); },
    _: { scene, key, sweep, rim, paint, dustMat, pillars, floor, grid, reflector, inner, setLadder(v) { ladder = v; } },
    get dims() { return { L, H, W }; } };
}
