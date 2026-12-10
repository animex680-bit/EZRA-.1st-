/* ============================================================
   SCROLL CORE
   ------------------------------------------------------------
   Desktop: Lenis smooth scroll driving GSAP ScrollTrigger from
   a single rAF loop, so there is exactly one rAF on the page
   and ScrollTrigger never does its own scroll listening.

   Mobile: NO smooth-scroll library. Native momentum scrolling
   is already GPU-driven on iOS and Android; wrapping it in JS
   costs a main-thread frame for every touch move and is the
   single biggest cause of "drag" on phones. ScrollTrigger runs
   against the native scroller instead.
   ============================================================ */

import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

export const reducedMotion =
  typeof matchMedia === "function" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches

let lenis = null

export async function initScroll({ smooth = true } = {}) {
  // One ticker for everything. GSAP drives it; nothing else calls rAF.
  gsap.ticker.lagSmoothing(250, 33)

  if (smooth && !reducedMotion) {
    const { default: Lenis } = await import("lenis")
    lenis = new Lenis({
      duration: 1.05,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,     // phones keep native scrolling
      touchMultiplier: 1.6,
      wheelMultiplier: 1,
      autoResize: true
    })
    lenis.on("scroll", ScrollTrigger.update)
    gsap.ticker.add(time => lenis.raf(time * 1000))
    ScrollTrigger.scrollerProxy(document.body, {
      scrollTop(v) {
        if (arguments.length) lenis.scrollTo(v, { immediate: true })
        return lenis.scroll
      }
    })
  }

  // Batch all ScrollTrigger refreshes; a resize storm then costs one pass.
  let rt
  addEventListener("resize", () => {
    clearTimeout(rt)
    rt = setTimeout(() => ScrollTrigger.refresh(), 180)
  })

  return { lenis, gsap, ScrollTrigger }
}

export function scrollTo(target, opts = {}) {
  if (lenis) lenis.scrollTo(target, { offset: opts.offset || 0, duration: opts.duration || 1.1 })
  else {
    const el = typeof target === "string" ? document.querySelector(target) : target
    if (el) el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" })
  }
}

export function stopScroll() { if (lenis) lenis.stop() }
export function startScroll() { if (lenis) lenis.start() }
export { gsap, ScrollTrigger }
