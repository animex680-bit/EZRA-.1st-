/* ============================================================
   HERO — scroll-locked car growth
   ------------------------------------------------------------
   The fix you asked for: the section is PINNED while the car
   grows. Because the pin holds the viewport in place for the
   whole scrub distance, section 2 physically cannot arrive
   until the car has finished growing. No timers anywhere.
   ============================================================ */

import { gsap, ScrollTrigger, reducedMotion } from "../core/scroll.js"

export function mount(el, { mode }) {
  const pin = el.querySelector(".hero-pin")
  const car = el.querySelector("#heroCar")
  const img = car?.querySelector("img")
  const type = el.querySelector(".hero-type")
  const heroWords = [...el.querySelectorAll(".hero-w")]
  const sub = el.querySelector(".hero-sub")
  const hint = el.querySelector(".hero-hint")
  const lines = el.querySelector("#heroLines")
  if (!pin || !car) return

  // Entrance: the headline sets itself before any scrolling happens.
  if (!reducedMotion) {
    gsap.set(heroWords, { yPercent: 115, opacity: 0 })
    gsap.to(heroWords, {
      yPercent: 0, opacity: 1, duration: 1.05, ease: "expo.out",
      stagger: 0.09, delay: 0.1
    })
    gsap.fromTo(sub, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", delay: 0.5 })
    gsap.fromTo(hint, { opacity: 0 }, { opacity: 1, duration: 0.6, delay: 0.8 })
  }

  const START = mode === "m" ? 0.26 : 0.17 // how small the car starts
  gsap.set(car, { scale: START, transformOrigin: "50% 62%", willChange: "transform" })

  if (reducedMotion) {
    gsap.set(car, { scale: 1 })
    return
  }

  // Scroll distance the lock lasts for. Longer on desktop because a
  // wheel covers ground faster than a thumb.
  const lockPx = () => Math.round(innerHeight * (mode === "m" ? 1.0 : 1.25))

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: el,
      start: "top top",
      end: () => "+=" + lockPx(),
      pin: pin,
      pinSpacing: true,
      anticipatePin: 1,
      scrub: 0.55,
      invalidateOnRefresh: true,
      // Keep the pinned section out of content-visibility skipping.
      onToggle: st => el.classList.toggle("is-locked", st.isActive)
    }
  })

  tl.to(car, { scale: 1, ease: "none" }, 0)
    .to(hint, { opacity: 0, duration: 0.18 }, 0)
    // The headline pulls apart and lifts out of the way as the car fills in.
    .to(heroWords, { yPercent: -26, opacity: 0.08, stagger: 0.04, ease: "none" }, 0.05)
    .to(sub, { opacity: 0, y: -14, ease: "none", duration: 0.5 }, 0)

  if (lines) tl.to(lines, { scale: 1.18, opacity: 0.25, ease: "none" }, 0)

  // The image is the hero's LCP element: if it is already in cache the
  // browser may fire load before we attach, so check complete too.
  const ready = () => ScrollTrigger.refresh()
  if (img) {
    if (img.complete) ready()
    else img.addEventListener("load", ready, { once: true })
  }

  return tl
}
