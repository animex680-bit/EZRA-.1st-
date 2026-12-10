/* ============================================================
   ICEBERG
   ------------------------------------------------------------
   The words are printed inside the ice. Tapping a layer opens a
   mini panel with that layer's detail, large enough to read.
   Nothing else happens on tap - no hover effects, no motion on
   the other layers - which is what was asked for.
   ============================================================ */

import { gsap, ScrollTrigger, reducedMotion } from "../core/scroll.js"
import { revealWords } from "../core/reveal.js"

export function mount(el, { mode }) {
  const labs = [...el.querySelectorAll(".ic-lab")]
  const panels = [...el.querySelectorAll(".ic-panel")]
  const head = el.querySelector(".ic-head")
  const svg = el.querySelector(".ic-svg")
  if (head) revealWords(head, { trigger: el, stagger: 0.03 })

  let open = -1

  function close() {
    if (open < 0) return
    const p = panels[open]
    labs[open]?.setAttribute("aria-expanded", "false")
    labs[open]?.classList.remove("is-open")
    if (reducedMotion) { p.hidden = true }
    else gsap.to(p, { opacity: 0, y: 8, duration: 0.2, ease: "power2.in", onComplete: () => (p.hidden = true) })
    el.classList.remove("is-open")
    open = -1
  }

  function show(i) {
    if (open === i) { close(); return }
    if (open >= 0) close()
    open = i
    const p = panels[i]
    labs[i]?.setAttribute("aria-expanded", "true")
    labs[i]?.classList.add("is-open")
    el.classList.add("is-open")
    p.hidden = false
    if (!reducedMotion) gsap.fromTo(p, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: "power3.out" })
  }

  labs.forEach((b, i) => b.addEventListener("click", () => show(i)))
  panels.forEach(p => p.querySelector(".ic-close")?.addEventListener("click", close))
  el.addEventListener("keydown", e => { if (e.key === "Escape") close() })

  // A slow drift of the whole berg as the section passes, so the
  // submerged part feels like it is hanging in water.
  if (!reducedMotion && svg) {
    gsap.fromTo(svg, { yPercent: -3 }, {
      yPercent: 3, ease: "none",
      scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true }
    })
  }
}
