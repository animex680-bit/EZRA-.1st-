import * as THREE from 'three';
import { C } from './kit.js';
import { businesses, office, machine } from './scenes.js';
import { campus, servers } from './places.js';
import { phone } from './phone.js';
import { garden } from './garden.js';
export function createWorld(host, { onPick, labels, reduced, bg = C.paper } = {}) {
  const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.domElement.setAttribute('aria-hidden', 'true'); host.prepend(r.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(bg); scene.fog = new THREE.Fog(bg, 34, 70);
  const cam = new THREE.PerspectiveCamera(36, 1, .1, 140); scene.add(new THREE.HemisphereLight('#fff4ec', '#e0a98c', 2.0));
  const sun = new THREE.DirectionalLight('#fff0dc', 2.3); sun.position.set(9, 16, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const s = sun.shadow.camera; s.left = s.bottom = -17; s.right = s.top = 17; s.far = 50; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun);
  const make = { garden, phone, businesses, campus, office, servers, machine }, sc = {}; let cur = null, name = '', az = .7, azV = 0, dist = 14, want = 14, el = .6, running = false, t0 = performance.now(), last = 0, S = null, meta = {}, look = new THREE.Vector3(), over = null, userZoom = 1, shown = true, on = true;
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  function show(n) { if (!sc[n]) { sc[n] = make[n](); scene.add(sc[n].group); sc[n].still?.(reduced); } for (const k in sc) sc[k].group.visible = k === n; cur = sc[n]; name = n; const tall = cam.aspect < 1.1 && cur.cam.tall; az = (tall || cur.cam).az ?? az; el = (tall || cur.cam).y; userZoom = 1; if (S) feed(); dist = want * 1.25; look.copy(cur.cam.look); drawLabels(); }
  function feed() { cur.update(S, meta.util ?? 0, meta.report); aim(); }
  function aim() { want = cam.aspect < 1.1 && cur.cam.tall ? cur.cam.tall.r : cur.cam.want || cur.cam.r; }
  function size() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (cur) aim(); }
  new ResizeObserver(size).observe(host); size();
  new IntersectionObserver(e => { shown = e[0].isIntersecting; kick(); }).observe(host); document.addEventListener('visibilitychange', kick);
  let labs = []; function drawLabels() { labs.forEach(l => l.el.remove()); labs = []; if (labels && cur) for (const x of labels(name) || []) { const el = document.createElement('div'); el.className = 'lab ' + (x.cls || ''); el.innerHTML = x.html; host.append(el); labs.push({ ...x, el, w: el.offsetWidth, h: el.offsetHeight }); } }
  const v = new THREE.Vector3();
  function frame(now) {
    if (!running) return; requestAnimationFrame(frame); const t = (now - t0) / 1000, dt = Math.min(.05, t - last); last = t; if (!cur) return;
    if (!drag && !reduced && !over) az += cur.cam.sway ? Math.cos(t * .35) * dt * .035 : dt * .035; az += azV; if (cur.cam.lim && !over) az = Math.max(cur.cam.lim[0], Math.min(cur.cam.lim[1], az)); azV *= .9; const fit = cam.aspect < 1 ? 1.0 + (1 - cam.aspect) * .9 : cam.aspect < 1.35 ? 1.12 : 1; const w = over ? over.r : Math.max(cur.cam.min * .7, Math.min(cur.cam.max * 1.5, want * userZoom)) * fit; dist += (w - dist) * Math.min(1, dt * 3); const e = over ? over.el : el, a = over ? over.az + t * .03 : az, L = over ? over.look : cur.cam.look; look.lerp(L, Math.min(1, dt * 4));
    cam.position.set(look.x + Math.sin(a) * Math.cos(e) * dist, look.y + Math.sin(e) * dist, look.z + Math.cos(a) * Math.cos(e) * dist); cam.lookAt(look); if (!over) cam.setViewOffset(host.clientWidth, host.clientHeight, 0, -.07 * host.clientHeight, host.clientWidth, host.clientHeight); if (over?.shift) cam.setViewOffset(host.clientWidth, host.clientHeight, over.shift[0] * host.clientWidth, over.shift[1] * host.clientHeight, host.clientWidth, host.clientHeight);
    cur.tick(reduced ? 1 : t, reduced ? 0 : dt); r.render(scene, cam);
    const set = []; for (const l of labs) { const p = cur.at(l.at); if (!p) { l.el.style.opacity = 0; continue; } v.copy(p).project(cam); const x = (v.x * .5 + .5) * host.clientWidth; let y = (-v.y * .5 + .5) * host.clientHeight; for (let i = 0; i < 6; i++) { const o = set.find(o => Math.abs(o.x - x) < (o.w + l.w) / 2 + 3 && y > o.y - o.h - 3 && y - l.h - 3 < o.y); if (!o) break; y = o.y - o.h - 4; } set.push({ x, y, w: l.w, h: l.h }); l.el.style.opacity = v.z < 1 && x > 0 && x < host.clientWidth ? 1 : 0; l.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; }
  }
  function kick() { const go = shown && on && !document.hidden; if (go && !running) { running = true; last = (performance.now() - t0) / 1000; requestAnimationFrame(frame); } else if (!go) running = false; }
  // drag sideways to turn; vertical swipes still scroll the page
  let drag = null, moved = 0; const el0 = r.domElement; el0.style.touchAction = 'pan-y';
  el0.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; moved = 0; }); addEventListener('pointerup', e => { if (drag && moved < 6 && e.target === el0) click(e); drag = null; }); addEventListener('pointercancel', () => drag = null);
  addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved += Math.abs(dx) + Math.abs(dy); azV = -dx * .0022; if (e.pointerType === 'mouse') el = Math.max(.18, Math.min(1.25, el + dy * .004)); drag = { x: e.clientX, y: e.clientY }; });
  function click(e) { const b = el0.getBoundingClientRect(); ptr.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(ptr, cam); onPick?.(cur.pick(ray), name); }
  return { tags: () => cur?.tags?.() || [], show, get name() { return name; }, update(state, m) { S = state; meta = m || {}; if (cur) { feed(); drawLabels(); } }, select: id => { cur?.select(id); }, zoom: k => userZoom = Math.max(.5, Math.min(1.8, userZoom * k)), over: o => { over = o; if (!o) cam.clearViewOffset(); }, demo: (...a) => cur.demo?.(...a), resize: size, reset: () => { sc.businesses?.reset(); S = null; }, relabel: drawLabels, set active(x) { on = x; kick(); }, el: el0, info: () => r.info.render, screen: id => { const p = cur.at(id); if (!p) return null; v.copy(p).project(cam); return [(v.x * .5 + .5) * host.clientWidth, (-v.y * .5 + .5) * host.clientHeight]; } };
}
