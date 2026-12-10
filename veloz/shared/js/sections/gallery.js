import { gsap, reducedMotion } from "../core/scroll.js"
import { revealBlocks, parallax } from "../core/reveal.js"

export function mount(el, { mode }) {
  const cards = [...el.querySelectorAll(".gl-card")]
  revealBlocks(cards, { trigger: el, y: 60, stagger: 0.07 })
  if (reducedMotion) return
  cards.forEach((c, i) => {
    const img = c.querySelector("img")
    // Capped so the travel stays inside the image's 6% overscan.
    if (img) parallax(img, 0.04 + (i % 4) * 0.02, el)
  })
}
