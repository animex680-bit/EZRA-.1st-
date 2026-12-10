import { gsap, reducedMotion } from "../core/scroll.js"
import { revealBlocks, parallax } from "../core/reveal.js"

export function mount(el, { mode }) {
  const cards = [...el.querySelectorAll(".gl-card")]
  revealBlocks(cards, { trigger: el, y: 60, stagger: 0.07 })
  if (reducedMotion) return
  cards.forEach((c, i) => {
    const img = c.querySelector("img")
    if (img) parallax(img, 0.05 + (i % 4) * 0.03, el)
  })
}
