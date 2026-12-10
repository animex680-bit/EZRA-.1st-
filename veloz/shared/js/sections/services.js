/* ============================================================
   SECTION 4 — services
   ------------------------------------------------------------
   Two things asked for:
   1. The words assemble on scroll, so the copy looks like it is
      designing itself as it arrives.
   2. The 3D on the image is ~20% steeper. tiltScale in
      site.config.js is the single number that sets that.
   ============================================================ */

import { gsap, ScrollTrigger, reducedMotion } from "../core/scroll.js"
import { revealWords, revealBlocks, parallax } from "../core/reveal.js"

const BASE_TILT = 9      // degrees at the edge of the card, before scaling
const BASE_LIFT = 14     // px of z-lift
const EASE = 0.14

export function mount(el, { site, mode }) {
  const rows = [...el.querySelectorAll(".sv-row")]
  const scale = site.services.tiltScale ?? 1

  rows.forEach((row, i) => {
    const title = row.querySelector(".sv-title")
    const body = row.querySelector(".sv-body")
    const ix = row.querySelector(".sv-ix")
    const media = row.querySelector(".sv-media")

    if (title) revealWords(title, { trigger: row, stagger: 0.055, start: "top 84%" })
    if (body) revealWords(body, { trigger: row, stagger: 0.012, duration: 0.7, start: "top 82%" })
    if (ix) revealBlocks([ix], { trigger: row, y: 14, start: "top 86%" })
    if (media) revealBlocks([media], { trigger: row, y: 54, start: "top 84%" })

    // A different parallax speed per row, so no two move alike.
    const img = media?.querySelector("img")
    if (img) parallax(img, 0.07 + (i % 3) * 0.035, row)
  })

  if (reducedMotion || mode === "m") return // no pointer tilt on touch
  if (matchMedia("(hover: none)").matches) return

  const MAX = BASE_TILT * scale
  const LIFT = BASE_LIFT * scale

  rows.forEach(row => {
    const media = row.querySelector("[data-tilt]")
    const inner = media?.querySelector(".sv-media-in")
    if (!media || !inner) return

    let tx = 0, ty = 0, cx = 0, cy = 0, lift = 0, lt = 0, raf = 0, inside = false

    const loop = () => {
      cx += (tx - cx) * EASE
      cy += (ty - cy) * EASE
      lt += (lift - lt) * EASE
      inner.style.transform =
        "perspective(1000px) rotateX(" + cy.toFixed(3) + "deg) rotateY(" + cx.toFixed(3) +
        "deg) translateZ(" + lt.toFixed(2) + "px) scale(" + (1 + lt / 900).toFixed(4) + ")"
      if (Math.abs(tx - cx) > 0.01 || Math.abs(ty - cy) > 0.01 || Math.abs(lift - lt) > 0.01) {
        raf = requestAnimationFrame(loop)
      } else {
        raf = 0
        if (!inside) inner.style.willChange = ""
      }
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop) }

    media.addEventListener("pointerenter", () => { inside = true; inner.style.willChange = "transform"; lift = LIFT; kick() })
    media.addEventListener("pointermove", e => {
      const r = media.getBoundingClientRect()
      const nx = (e.clientX - r.left) / r.width - 0.5
      const ny = (e.clientY - r.top) / r.height - 0.5
      tx = nx * MAX * 2
      ty = -ny * MAX * 2
      kick()
    })
    media.addEventListener("pointerleave", () => { inside = false; tx = 0; ty = 0; lift = 0; kick() })
  })
}
