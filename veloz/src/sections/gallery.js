/* ===========================================================================
   THE GARAGE — a real WebGL gallery corridor.

   The corridor is a ring, not a straight hall: you walk between two curved
   walls, so it curls away ahead of you and the pictures you have passed curl
   away behind. Geometry follows the reference component — an outer wall at
   r=18 seen from the inside, an inner wall at r=12.2 seen from the outside,
   6.2 high, with the camera walking the gap at r=15.6.

   The walk is bounded. When you reach the last picture the section unpins and
   the page carries on scrolling normally; it never loops forever.

   Tap a picture: the camera glides round to face it and a mini page opens with
   that car and the bay it belongs to. Press again: the whole gallery for that
   bay.

   three.js is imported dynamically by src/main.js, so none of this is fetched
   until the corridor is within one screen of the viewport.
   =========================================================================== */
import * as THREE from "three";
import { subscribe, view } from "../core/bus.js";

const R      = 18;        // outer wall radius
const RIN    = 12.2;      // inner wall radius
const H      = 6.2;       // wall height
const PHMAX  = 1.7;       // tallest a print may be, in world units
const PWMAX  = 1.2;       // widest a print may be, so neighbours never overlap
const PY     = 1.95;      // print centre height
const STEP   = 0.10;      // radians between prints (~5.7 degrees)
const WALK_R = 15.9;      // camera radius: close enough to the outer wall that
                          // a long run of prints stays inside the frame
const LEAD_IN  = 0.55;    // run-up: the whole hang is ahead of you before it starts
const LEAD_OUT = -0.18;   // the walk stops with the last pictures still ahead, so
                          // the section unpins rather than ending on bare wall

export async function initGallery(){
  const sec = document.querySelector('[data-sec="gal"]');
  if (!sec) return;

  const canvas  = sec.querySelector(".gal__canvas");
  const peek    = sec.querySelector(".gal__peek");
  const peekImg = sec.querySelector(".gal__peekshot");
  const peekT   = sec.querySelector(".gal__peekt");
  const peekB   = sec.querySelector(".gal__peekb");
  const peekCta = sec.querySelector(".gal__peekcta");
  const fulls   = [...sec.querySelectorAll("[data-full]")];

  let prints = [];
  try { prints = JSON.parse(sec.dataset.prints || "[]"); } catch { prints = []; }
  if (!prints.length) return flat(sec);

  // bay metadata comes straight off the rendered full-gallery blocks, so the
  // corridor and the pages below it can never drift out of step
  const bays = {};
  for (const f of fulls){
    bays[f.dataset.full] = {
      title: f.querySelector(".h3").textContent,
      blurb: f.querySelector("p").textContent,
      count: f.querySelectorAll("li").length,
      el: f,
    };
  }

  const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
  if (reduced) return flat(sec);

  /* --- renderer ---------------------------------------------------------- */
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas, antialias: window.devicePixelRatio < 1.5,
      powerPreference: "high-performance", alpha: false, stencil: false,
    });
  } catch { return flat(sec); }
  if (!renderer.getContext()) return flat(sec);
  sec.classList.add("is-webgl");

  const FOG = 0xF2EEE2;
  renderer.setClearColor(FOG, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(FOG, 14, 52);

  let w = sec.clientWidth, h = view.vh;
  const camera = new THREE.PerspectiveCamera(w >= h ? 58 : 78, w / h, 0.05, 100);

  const dpr = () => Math.min(window.devicePixelRatio || 1, 1.5);
  const size = () => {
    w = sec.clientWidth || window.innerWidth;
    h = canvas.clientHeight || view.vh;
    renderer.setPixelRatio(dpr());
    renderer.setSize(w, h, false);
    camera.fov = w >= h ? 58 : 78;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dirty = true;
  };

  /* --- walls, floor, ceiling -------------------------------------------- */
  const grad = (stops) => {
    const c = document.createElement("canvas");
    c.width = 4; c.height = 256;
    const g = c.getContext("2d").createLinearGradient(0, 0, 0, 256);
    for (const [at, col] of stops) g.addColorStop(at, col);
    const ctx = c.getContext("2d");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    return t;
  };

  // a warm wash of picture light across the middle of each wall
  const wallTex = grad([
    [0.00, "#D5CEBD"], [0.18, "#E7E1D2"], [0.40, "#FBF8F0"],
    [0.60, "#FDFBF5"], [0.84, "#E2DBCA"], [1.00, "#C9C1AE"],
  ]);

  const outer = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, H, 96, 1, true),
    new THREE.MeshBasicMaterial({ map: wallTex, side: THREE.BackSide, fog: true }));
  outer.position.y = H / 2 - 0.1;
  scene.add(outer);

  const inner = new THREE.Mesh(
    new THREE.CylinderGeometry(RIN, RIN, H, 72, 1, true),
    new THREE.MeshBasicMaterial({ map: wallTex, side: THREE.FrontSide, fog: true }));
  inner.position.y = H / 2 - 0.1;
  scene.add(inner);

  const floor = new THREE.Mesh(
    new THREE.RingGeometry(RIN - 0.02, R + 0.02, 96, 1),
    new THREE.MeshBasicMaterial({ color: 0xBDB5A3, side: THREE.DoubleSide, fog: true }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.1;
  scene.add(floor);

  const ceil = floor.clone();
  ceil.material = new THREE.MeshBasicMaterial({ color: 0xF6F3EA, side: THREE.DoubleSide, fog: true });
  ceil.position.y = H - 0.1;
  scene.add(ceil);

  /* --- the prints -------------------------------------------------------- */
  const loader = new THREE.TextureLoader();
  const matGeomCache = new Map();
  const planeFor = (ww, hh) => {
    const k = ww.toFixed(3) + "x" + hh.toFixed(3);
    let g = matGeomCache.get(k);
    if (!g){ g = new THREE.PlaneGeometry(ww, hh); matGeomCache.set(k, g); }
    return g;
  };

  const frameMat = new THREE.MeshBasicMaterial({ color: 0x1D4A4A, fog: true });
  const matMat   = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, fog: true });
  const picks = [];
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  function hang(p, angle, wall, idx){
    const group = new THREE.Group();
    const rad  = wall === "outer" ? R - 0.06 : RIN + 0.06;
    group.position.set(rad * Math.cos(angle), PY, rad * Math.sin(angle));
    /* Face the walkway. A PlaneGeometry's normal is +Z, which rotation.y maps
       to (sin y, 0, cos y). A print on the outer wall must look inward,
       (-cos a, 0, -sin a), so y = -a - PI/2; one on the inner wall looks
       outward, so y = PI/2 - a. Get this backwards and every picture is
       backface-culled and the corridor renders empty. */
    group.rotation.y = wall === "outer" ? -angle - Math.PI / 2 : Math.PI / 2 - angle;
    scene.add(group);

    // mat + frame go in straight away so the corridor is never empty
    const mat = new THREE.Mesh(planeFor(PWMAX + 0.26, PHMAX + 0.26), matMat);
    mat.position.z = 0.012;
    const frame = new THREE.Mesh(planeFor(PWMAX + 0.36, PHMAX + 0.36), frameMat);
    group.add(frame, mat);

    const pic = new THREE.Mesh(planeFor(PWMAX, PHMAX),
      new THREE.MeshBasicMaterial({ color: 0xDCD6C8, fog: true }));
    pic.position.z = 0.026;
    pic.userData = { cat: p.cat, shot: p.shot, angle, wall, idx };
    group.add(pic);
    picks.push(pic);

    loader.load(`/a/${p.shot}.webp`, tex => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(4, maxAniso);
      const ar = tex.image.width / tex.image.height;
      let pw = PHMAX * ar, ph = PHMAX;
      if (pw > PWMAX){ pw = PWMAX; ph = PWMAX / ar; }
      pic.geometry = planeFor(pw, ph);
      mat.geometry = planeFor(pw + 0.26, ph + 0.26);
      frame.geometry = planeFor(pw + 0.36, ph + 0.36);
      pic.material.map = tex;
      pic.material.color.set(0xffffff);
      pic.material.needsUpdate = true;
      dirty = true;
    });
    return pic;
  }

  const n = prints.length;
  const angles = [];
  for (let i = 0; i < n; i++){
    const a = i * STEP;
    angles.push(a);
    hang(prints[i], a, "outer", i);
    // the inner wall carries the same set, offset half a step and shifted
    // along, so you never see one picture twice in the same glance
    hang(prints[(i + Math.ceil(n / 2)) % n], a + STEP / 2, "inner", i);
  }

  const thStart = angles[0] - LEAD_IN;
  const thStop  = angles[n - 1] + LEAD_OUT;

  /* --- camera poses ------------------------------------------------------ */
  const portrait = () => w < h;
  const walkPose = th => portrait()
    ? { th, r: 16.1, yaw: 0.26, y: 1.92, pitch: -0.03 }
    : { th, r: WALK_R, yaw: 0.20, y: 1.95, pitch: -0.04 };

  const focusPose = (angle, wall) => wall === "outer"
    ? { th: angle, r: R - 3.3,   yaw:  Math.PI / 2, y: PY, pitch: 0 }
    : { th: angle, r: RIN + 3.3, yaw: -Math.PI / 2, y: PY, pitch: 0 };

  /* Camera sits at (r.cos th, y, r.sin th). With YXZ order its view axis is
     (-sin phi, 0, -cos phi), so phi = PI - th looks along the corridor; yaw of
     +PI/2 turns it to face the outer wall, -PI/2 the inner one. */
  camera.rotation.order = "YXZ";
  function applyPose(p){
    camera.position.set(p.r * Math.cos(p.th), p.y, p.r * Math.sin(p.th));
    camera.rotation.y = Math.PI - p.th + p.yaw;
    camera.rotation.x = p.pitch;
    camera.rotation.z = 0;
  }

  const lerpPose = (a, b, t) => ({
    th: a.th + (b.th - a.th) * t,
    r:  a.r  + (b.r  - a.r ) * t,
    yaw:a.yaw+ (b.yaw- a.yaw)* t,
    y:  a.y  + (b.y  - a.y ) * t,
    pitch: a.pitch + (b.pitch - a.pitch) * t,
  });

  /* --- state ------------------------------------------------------------- */
  let scrollTh = thStart;
  let pose = walkPose(thStart);
  let from = null, to = null, t0 = 0, dur = 950;
  let focused = null;              // the pic we are facing, if any
  let dirty = true;
  let ready = false;

  const easeIO = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  function glideTo(target, ms = 950){
    from = pose; to = target; t0 = performance.now(); dur = ms;
    dirty = true;
  }

  function frame(){
    if (to){
      const t = Math.min(1, (performance.now() - t0) / dur);
      pose = lerpPose(from, to, easeIO(t));
      if (t >= 1){ to = null; from = null; }
      dirty = true;
    } else if (!focused){
      // follow the scroll, eased, so the walk never snaps
      const d = scrollTh - pose.th;
      if (Math.abs(d) > 0.0004){
        pose = walkPose(pose.th + d * 0.14);
        dirty = true;
      }
    }
    if (dirty){
      applyPose(pose);
      renderer.render(scene, camera);
      dirty = false;
      if (!ready){ ready = true; canvas.classList.add("is-ready"); }
    }
  }

  /* --- drive it from the shared scroll bus -------------------------------- */
  size();
  subscribe(sec, p => {
    scrollTh = thStart + (thStop - thStart) * p;
    // scrolling well past a focused picture lets go of it
    if (focused && Math.abs(scrollTh - focused.userData.angle) > 0.55) closePeek();
  }, { always: true, enter: size });

  // the bus only calls subscribers; the render itself needs a frame of its own
  // because the camera eases toward the scroll target
  let raf = 0, live = false;
  const io = new IntersectionObserver(es => {
    for (const e of es){
      live = e.isIntersecting;
      if (live && !raf) loop();
    }
  }, { rootMargin: "20% 0px" });
  io.observe(sec);

  function loop(){
    frame();
    raf = live ? requestAnimationFrame(loop) : 0;
  }
  loop();

  let rz;
  addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(size, 150); }, { passive: true });

  // ?debug exposes the scene so the build harness can check where the
  // pictures actually land on screen
  if (location.search.includes("debug")){
    window.__gal = { scene, camera, picks, pose: () => pose, scrollTh: () => scrollTh,
                     thStart, thStop, angles };
  }

  /* --- picking ----------------------------------------------------------- */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  function pick(ev){
    const r = canvas.getBoundingClientRect();
    ndc.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(picks, false)[0];
    return hit ? hit.object : null;
  }

  let downAt = null;
  canvas.addEventListener("pointerdown", e => { downAt = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener("pointerup", e => {
    if (!downAt) return;
    const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y);
    downAt = null;
    if (moved > 12) return;                       // that was a drag, not a tap
    const obj = pick(e);
    if (!obj) return;
    if (focused === obj) return openFull(obj.userData.cat);
    openPeek(obj);
  });

  function openPeek(obj){
    focused = obj;
    glideTo(focusPose(obj.userData.angle, obj.userData.wall), 900);
    const bay = bays[obj.userData.cat];
    if (!bay) return;
    peekImg.innerHTML = `<img src="/a/${obj.userData.shot}.webp" alt="${bay.title}" width="560" height="700" decoding="async">`;
    peekT.textContent = bay.title;
    peekB.textContent = bay.blurb;
    peekCta.textContent = `See all ${bay.count} →`;
    peekCta.onclick = () => openFull(obj.userData.cat);
    peek.hidden = false;
    requestAnimationFrame(() => peek.classList.add("is-open"));
  }

  function closePeek(){
    focused = null;
    peek.classList.remove("is-open");
    setTimeout(() => { peek.hidden = true; }, 340);
    glideTo(walkPose(scrollTh), 800);
  }

  function openFull(cat){
    const bay = bays[cat];
    if (!bay) return;
    bay.el.hidden = false;
    requestAnimationFrame(() => bay.el.classList.add("is-open"));
    document.documentElement.style.overflow = "hidden";
  }

  function closeFull(el){
    el.classList.remove("is-open");
    document.documentElement.style.overflow = "";
    setTimeout(() => { el.hidden = true; }, 320);
  }

  sec.addEventListener("click", e => {
    const c = e.target.closest("[data-close]");
    if (!c) return;
    const full = c.closest(".gal__full");
    if (full) return closeFull(full);
    closePeek();
  });

  addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    const open = fulls.find(f => !f.hidden);
    if (open) return closeFull(open);
    if (focused) closePeek();
  });
}

function flat(sec){
  sec.classList.add("is-flat");
}
