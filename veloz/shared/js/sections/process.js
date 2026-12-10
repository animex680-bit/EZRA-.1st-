/* ============================================================
   SECTION 2 — the drawn line and its dots
   ------------------------------------------------------------
   The line draws itself as you scroll. Each dot has its own copy
   block pinned beside it, and that block is revealed at the exact
   moment the drawn end of the line reaches that dot - not on a
   viewport trigger, not on a timer.
   ============================================================ */

import { gsap, ScrollTrigger, reducedMotion } from "../core/scroll.js"
import { onFirstVisible } from "../core/visible.js"

export function mount(el, { mode }) {
  const svg = el.querySelector("#prSvg")
  const live = el.querySelector("#prLive")
  const dotsG = el.querySelector("#prDots")
  const steps = [...el.querySelectorAll(".pr-step")]
  const dots = [...el.querySelectorAll(".pr-dot")]
  if (!svg || !live || !steps.length) return

  const stops = steps.map(s => parseFloat(s.dataset.at))
  let len = 1

  /* Put each dot on the path, and each copy block beside its dot. */
  function place() {
    try { len = live.getTotalLength() } catch (e) { return }
    const vb = svg.viewBox.baseVal
    const stage = svg.getBoundingClientRect()
    if (!stage.height) return
    stops.forEach((t, i) => {
      const p = live.getPointAtLength(len * t)
      const dot = dots[i]
      if (dot) { dot.setAttribute("cx", p.x); dot.setAttribute("cy", p.y) }
      const step = steps[i]
      if (!step) return
      // viewBox units -> % of the stage box (preserveAspectRatio="none").
      const xPct = (p.x / vb.width) * 100
      const yPct = (p.y / vb.height) * 100
      step.style.top = yPct.toFixed(3) + "%"
      if (mode === "m") {
        // Phones: copy always to the right of the line.
        step.style.left = "calc(" + xPct.toFixed(3) + "% + 26px)"
        step.style.right = "0"
      } else {
        // Desktop: copy on whichever side the line is NOT hugging.
        const right = xPct < 50
        if (right) { step.style.left = "calc(" + xPct.toFixed(3) + "% + 46px)"; step.style.right = "auto" }
        else { step.style.right = "calc(" + (100 - xPct).toFixed(3) + "% + 46px)"; step.style.left = "auto" }
        step.classList.toggle("is-right", right)
      }
    })
    live.style.strokeDasharray = len + " " + len
  }

  place()
  // The mount happens during the prefetch pass, when content-visibility
  // may still be skipping this section and every measurement reads zero.
  // Place again the moment it is genuinely laid out.
  onFirstVisible(el, place)
  // Re-place after fonts settle, since the stage height can shift.
  if (document.fonts?.ready) document.fonts.ready.then(place)
  ScrollTrigger.addEventListener("refreshInit", place)

  if (reducedMotion) {
    live.style.strokeDasharray = "none"
    steps.forEach(s => s.classList.add("is-on"))
    dots.forEach(d => d.classList.add("is-on"))
    return
  }

  live.style.strokeDashoffset = String(len)
  const state = steps.map(() => false)

  const st = ScrollTrigger.create({
    trigger: el,
    start: "top 72%",
    end: "bottom 78%",
    scrub: true,
    invalidateOnRefresh: true,
    onRefresh: place,
    onUpdate: self => {
      const p = self.progress
      live.style.strokeDashoffset = String(len * (1 - p))
      for (let i = 0; i < stops.length; i++) {
        const reached = p >= stops[i]
        if (reached === state[i]) continue
        state[i] = reached
        dots[i]?.classList.toggle("is-on", reached)
        const step = steps[i]
        if (!step) continue
        if (reached) {
          step.classList.add("is-on")
          const items = step.querySelectorAll(".pr-word .w > i")
          gsap.fromTo(items,
            { yPercent: 110, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.6, ease: "expo.out", stagger: 0.05, overwrite: true })
          gsap.fromTo(step.querySelectorAll(".pr-n, .pr-body"),
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.55, ease: "power3.out", stagger: 0.08, delay: 0.06, overwrite: true })
        } else {
          step.classList.remove("is-on")
        }
      }
    }
  })

  return st
}
