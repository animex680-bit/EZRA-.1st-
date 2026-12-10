/* The hero's perspective lines, reusable. linesDraw() animates them
   on with stroke-dashoffset so they look hand-drawn into place. */
import { gsap, reducedMotion } from "../core/scroll.js"

export function linesDraw(svg, { trigger = null, stagger = 0.035, duration = 1.1 } = {}) {
  if (!svg) return null
  const paths = [...svg.querySelectorAll("path")]
  if (!paths.length) return null
  if (reducedMotion) { paths.forEach(p => (p.style.strokeDasharray = "none")); return null }

  paths.forEach(p => {
    let len = 0
    try { len = p.getTotalLength() } catch (e) { len = 1200 }
    p.style.strokeDasharray = len + " " + len
    p.style.strokeDashoffset = String(len)
  })

  return gsap.to(paths, {
    strokeDashoffset: 0,
    duration,
    ease: "power2.out",
    stagger: { each: stagger, from: "center" },
    scrollTrigger: { trigger: trigger || svg.closest("section") || svg, start: "top 80%", once: true }
  })
}
