/* The planet with the car on it, with the paragraph wrapped around
   its circle (CSS shape-outside does the wrapping; this only turns
   the planet as the section passes). */
import { gsap, reducedMotion } from "../core/scroll.js"
import { revealWords } from "../core/reveal.js"

export function mount(el) {
  const text = el.querySelector("#raText")
  if (text) revealWords(text, { trigger: el, stagger: 0.012, duration: 0.7 })
  if (reducedMotion) return
  const planet = el.querySelector("#raPlanet")
  if (!planet) return
  gsap.fromTo(planet, { rotate: -16 }, {
    rotate: 16, ease: "none",
    scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true }
  })
}
