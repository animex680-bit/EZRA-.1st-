/* ============================================================
   TESTIMONIALS
   ------------------------------------------------------------
   The stars fill one by one - 1, 2, 3, 4, 5 - as each card
   scrolls into view. One transform and one opacity per star, so
   the whole row costs nothing on the main thread.

   The faces are placeholders from the existing site until the
   client's own character images are supplied; swap the `img`
   values in site.config.js.
   ============================================================ */

import { gsap, ScrollTrigger, reducedMotion } from "../core/scroll.js"
import { revealWords } from "../core/reveal.js"

export function mount(el) {
  const head = el.querySelector(".h2")
  if (head) revealWords(head, { trigger: el, stagger: 0.04 })

  const cards = [...el.querySelectorAll(".ts-card")]

  cards.forEach((card, i) => {
    const stars = [...card.querySelectorAll(".ts-star.is-due")]
    const parts = [card.querySelector(".ts-top"), card.querySelector(".ts-quote")].filter(Boolean)

    if (reducedMotion) {
      gsap.set(stars, { opacity: 1, scale: 1 })
      gsap.set(parts, { opacity: 1, y: 0 })
      return
    }

    gsap.set(stars, { opacity: 0, scale: 0.35, rotate: -28 })
    gsap.set(parts, { opacity: 0, y: 26 })

    gsap.timeline({
      scrollTrigger: { trigger: card, start: "top 86%", once: true }
    })
      .to(parts, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.08 })
      // One star at a time, left to right, with a small overshoot.
      .to(stars, {
        opacity: 1, scale: 1, rotate: 0,
        duration: 0.34, ease: "back.out(2.6)",
        stagger: 0.13
      }, 0.12)
  })
}
