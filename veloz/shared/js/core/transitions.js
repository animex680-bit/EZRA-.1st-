/* ============================================================
   TRANSITIONS
   ------------------------------------------------------------
   Two pieces, both built from scratch here. The shape of the
   ideas - a bladed loader with a progress read-out, and a
   two-layer dripping curtain that wipes across the screen -
   is the inspiration taken from the reference site; the paths,
   timings, easing, colours and the way the curtain is wired to
   the scheduler are this build's own.

   Everything animates transform / clip-path only, so a wipe
   never triggers layout.
   ============================================================ */

import { gsap } from "gsap"
import { reducedMotion } from "./scroll.js"

/* ---------- loader ---------- */

export function buildLoader({ blades = 6, label = "" } = {}) {
  const root = document.createElement("div")
  root.className = "ld"
  root.innerHTML =
    '<div class="ld-blades">' +
    Array.from({ length: blades }, () => '<span class="ld-blade"></span>').join("") +
    "</div>" +
    '<div class="ld-meta"><span class="ld-label">' + label + '</span>' +
    '<span class="ld-pct">0%</span></div>' +
    '<div class="ld-bar"><i></i></div>'
  document.body.appendChild(root)

  const bar = root.querySelector(".ld-bar i")
  const pct = root.querySelector(".ld-pct")
  const bladeEls = [...root.querySelectorAll(".ld-blade")]
  let shown = 0

  return {
    /** Smoothly chase the real progress so the bar never jumps. */
    set(p) {
      const target = Math.max(0, Math.min(1, p))
      gsap.to({ v: shown }, {
        v: target,
        duration: 0.4,
        ease: "power2.out",
        onUpdate() {
          shown = this.targets()[0].v
          bar.style.transform = "scaleX(" + shown + ")"
          pct.textContent = Math.round(shown * 100) + "%"
        }
      })
    },
    async done() {
      bar.style.transform = "scaleX(1)"
      pct.textContent = "100%"
      if (reducedMotion) { root.remove(); return }
      await gsap.timeline()
        .to(root.querySelector(".ld-meta"), { opacity: 0, duration: 0.25 })
        .to(root.querySelector(".ld-bar"), { opacity: 0, duration: 0.2 }, "<")
        .to(bladeEls, {
          scaleY: 0,
          transformOrigin: "top center",
          duration: 0.75,
          ease: "expo.inOut",
          stagger: { each: 0.055, from: "start" }
        }, "-=0.1")
        .then(() => root.remove())
    }
  }
}

/* ---------- drip curtain ---------- */

const DRIP_W = 1200
const DRIP_H = 1000

/** A dripping lower edge: flat top, blobs hanging off the bottom. */
function dripPath(seed, drops = 9, depth = 150) {
  let d = "M0,0 H" + DRIP_W + " V" + (DRIP_H - depth) + " "
  const step = DRIP_W / drops
  let rnd = seed
  const rand = () => {
    rnd = (rnd * 16807) % 2147483647
    return rnd / 2147483647
  }
  for (let i = drops; i > 0; i--) {
    const x1 = step * i
    const x0 = step * (i - 1)
    const mid = (x0 + x1) / 2
    const sag = depth * (0.35 + rand() * 0.75)
    d += "C" + (x1 - step * 0.2) + "," + (DRIP_H - depth + sag) + " " +
         (mid + step * 0.2) + "," + (DRIP_H - depth + sag) + " " +
         mid + "," + (DRIP_H - depth + sag * 0.55) + " "
    d += "C" + (mid - step * 0.25) + "," + (DRIP_H - depth + sag * 0.2) + " " +
         (x0 + step * 0.15) + "," + (DRIP_H - depth - sag * 0.1) + " " +
         x0 + "," + (DRIP_H - depth) + " "
  }
  return d + "Z"
}

let curtain = null

function ensureCurtain(accent) {
  if (curtain) return curtain
  const el = document.createElement("div")
  el.className = "tx"
  el.innerHTML =
    '<svg viewBox="0 0 ' + DRIP_W + " " + DRIP_H + '" preserveAspectRatio="none" aria-hidden="true">' +
    '<path class="tx-back" d="' + dripPath(7919, 9, 160) + '" fill="#0b0b0b"/>' +
    '<path class="tx-front" d="' + dripPath(104729, 11, 120) + '" fill="' + accent + '"/>' +
    "</svg>"
  document.body.appendChild(el)
  curtain = el
  return el
}

/**
 * Run `mid()` behind a closed curtain. Returns when the curtain
 * has opened again. With reduced motion it just runs `mid()`.
 */
export async function dripWipe(mid, { accent = "#c8231a" } = {}) {
  if (reducedMotion) { await mid?.(); return }
  const el = ensureCurtain(accent)
  const back = el.querySelector(".tx-back")
  const front = el.querySelector(".tx-front")
  el.style.pointerEvents = "auto"

  gsap.set(el, { opacity: 1 })
  gsap.set([back, front], { yPercent: -112 })

  await gsap.timeline({ defaults: { ease: "expo.inOut" } })
    .to(front, { yPercent: 0, duration: 0.62 })
    .to(back, { yPercent: 0, duration: 0.62 }, 0.07)
    .then(() => mid?.())

  await gsap.timeline({ defaults: { ease: "expo.inOut" } })
    .to(back, { yPercent: 112, duration: 0.66 }, 0.05)
    .to(front, { yPercent: 112, duration: 0.66 }, 0)
    .then(() => {
      el.style.pointerEvents = "none"
      gsap.set(el, { opacity: 0 })
    })
}

/** Wire every in-page anchor to a wipe + scroll. */
export function wireAnchors(scrollToFn, accent) {
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]')
    if (!a) return
    const id = a.getAttribute("href")
    if (!id || id === "#") return
    const target = document.querySelector(id)
    if (!target) return
    e.preventDefault()
    dripWipe(() => scrollToFn(target, { duration: 0.001 }), { accent })
  })
}
