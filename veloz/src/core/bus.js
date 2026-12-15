/* ===========================================================================
   One scroll listener. One rAF loop. One layout read per frame.
   Every scroll-driven thing on this page subscribes here; nothing adds its
   own scroll handler, and nothing calls getBoundingClientRect inside a frame.
   =========================================================================== */

const subs = [];
let y = 0, vh = 0, vw = 0;
let running = false, dirty = true, idleFrames = 0;

export const view = { get y(){return y}, get vh(){return vh}, get vw(){return vw} };

/* --- measurement ---------------------------------------------------------
   A subscriber's geometry is read here, never inside tick(). */
function measure(s){
  const r = s.el.getBoundingClientRect();
  s.top = r.top + y;
  s.h = r.height;
}

export function remeasure(){
  y = window.scrollY || window.pageYOffset || 0;
  vh = window.innerHeight;
  vw = window.innerWidth;
  for (const s of subs) measure(s);
  dirty = true;
  kick();
}

/* --- the loop ------------------------------------------------------------- */
function tick(){
  const ny = window.scrollY || window.pageYOffset || 0;
  const moved = ny !== y;
  y = ny;

  if (moved) { dirty = true; idleFrames = 0; }

  let live = false;
  for (let i = 0; i < subs.length; i++){
    const s = subs[i];
    if (!s.active) continue;
    live = true;
    if (!dirty && !s.always) continue;
    // progress 0..1 across the subscriber's own travel
    const travel = s.travel || (s.h - vh);
    const p = travel > 0 ? (y - s.top) / travel : (y - s.top) / vh;
    s.fn(p < 0 ? 0 : p > 1 ? 1 : p, y - s.top, s);
  }

  if (!dirty) idleFrames++; else idleFrames = 0;
  dirty = false;

  // keep spinning while anything is on screen (lerped things need frames);
  // park the loop entirely once the page is quiet and nothing is visible
  if (live || idleFrames < 8) requestAnimationFrame(tick);
  else running = false;
}

function kick(){ if (!running){ running = true; requestAnimationFrame(tick); } }

/* --- activation ----------------------------------------------------------
   A subscriber only costs CPU while its element is near the viewport. */
const io = typeof IntersectionObserver !== "undefined"
  ? new IntersectionObserver(entries => {
      for (const e of entries){
        const s = subs.find(x => x.el === e.target);
        if (!s) continue;
        const was = s.active;
        s.active = e.isIntersecting;
        if (s.active && !was){ measure(s); s.enter && s.enter(s); dirty = true; kick(); }
        else if (!s.active && was){ s.leave && s.leave(s); }
      }
    }, { rootMargin: "30% 0px 30% 0px" })
  : null;

/**
 * @param {Element} el       element whose geometry drives progress
 * @param {Function} fn      (progress, offset, sub) — writes only, no reads
 * @param {Object} [o]       { always, travel, enter, leave }
 */
export function subscribe(el, fn, o = {}){
  if (!el) return null;
  const s = { el, fn, active: false, top: 0, h: 0, ...o };
  subs.push(s);
  if (io) io.observe(el); else { s.active = true; measure(s); }
  kick();
  return s;
}

export function unsubscribe(s){
  const i = subs.indexOf(s); if (i < 0) return;
  if (io) io.unobserve(s.el);
  subs.splice(i, 1);
}

/* --- wiring --------------------------------------------------------------- */
addEventListener("scroll", () => { dirty = true; idleFrames = 0; kick(); }, { passive: true });

let rz;
addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(remeasure, 140); }, { passive: true });
addEventListener("orientationchange", () => { clearTimeout(rz); rz = setTimeout(remeasure, 220); });

if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(remeasure, 30));

vh = window.innerHeight; vw = window.innerWidth;
y = window.scrollY || 0;
