/* ============================================================
   REVEAL
   ------------------------------------------------------------
   The "designs itself" entrance: type is split into words,
   each word arrives from below with a small blur, staggered.
   All transforms, no layout, so the whole thing stays on the
   compositor.

   splitWords() is destructive to the element's HTML, so it is
   called once per element and the result is cached on the node.
   ============================================================ */

import { gsap, ScrollTrigger } from "./scroll.js"
import { reducedMotion } from "./scroll.js"

/** Wrap every word in <span class="w"><i>word</i></span>. */
export function splitWords(el) {
  if (el.dataset.split === "1") return [...el.querySelectorAll(".w > i")]
  const text = el.textContent
  const frag = document.createDocumentFragment()
  const parts = text.split(/(\s+)/)
  for (const p of parts) {
    if (!p) continue
    if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(" ")); continue }
    const w = document.createElement("span")
    w.className = "w"
    const i = document.createElement("i")
    i.textContent = p
    w.appendChild(i)
    frag.appendChild(w)
  }
  el.textContent = ""
  el.appendChild(frag)
  el.dataset.split = "1"
  return [...el.querySelectorAll(".w > i")]
}

/** Word-by-word entrance, fired once when the element scrolls in. */
export function revealWords(el, opts = {}) {
  const items = splitWords(el)
  if (reducedMotion) { gsap.set(items, { y: 0, opacity: 1, filter: "none" }); return null }
  gsap.set(items, { yPercent: 110, opacity: 0, filter: "blur(10px)" })
  return gsap.to(items, {
    yPercent: 0,
    opacity: 1,
    filter: "blur(0px)",
    duration: opts.duration || 0.9,
    stagger: opts.stagger || 0.045,
    ease: opts.ease || "expo.out",
    scrollTrigger: {
      trigger: opts.trigger || el,
      start: opts.start || "top 85%",
      once: true
    }
  })
}

/** Simple rise-in for blocks (cards, images, rows). */
export function revealBlocks(els, opts = {}) {
  const list = [...els]
  if (!list.length) return null
  if (reducedMotion) { gsap.set(list, { y: 0, opacity: 1 }); return null }
  gsap.set(list, { y: opts.y ?? 42, opacity: 0 })
  return gsap.to(list, {
    y: 0,
    opacity: 1,
    duration: opts.duration || 0.85,
    stagger: opts.stagger || 0.08,
    ease: "power3.out",
    scrollTrigger: {
      trigger: opts.trigger || list[0].parentElement,
      start: opts.start || "top 82%",
      once: true
    }
  })
}

/**
 * Per-section parallax at a different speed in each section, as asked.
 * `speed` is the fraction of the scroll distance the layer lags by.
 * Negative moves against the scroll.
 */
export function parallax(el, speed = 0.12, trigger = null) {
  if (reducedMotion) return null
  return gsap.fromTo(
    el,
    { yPercent: -speed * 50 },
    {
      yPercent: speed * 50,
      ease: "none",
      scrollTrigger: {
        trigger: trigger || el.closest("section") || el,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
        invalidateOnRefresh: true
      }
    }
  )
}

export { ScrollTrigger, gsap }
