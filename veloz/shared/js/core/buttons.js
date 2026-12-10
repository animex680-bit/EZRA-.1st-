/* ============================================================
   BUTTONS
   ------------------------------------------------------------
   Honest note on this file: Framer marketplace button components
   are React modules built against Framer's own runtime, so they
   cannot be dropped into a coded build - they would need Framer
   to execute. These are written here instead, to the same
   standard: a sweep fill that follows the pointer's entry side,
   a label that swaps upward, and a small magnetic pull toward
   the cursor. All transform/clip-path, no layout, and every
   effect is skipped on touch and on reduced-motion.
   ============================================================ */

import { gsap, reducedMotion } from "./scroll.js"

const PULL = 5 // px of magnetic travel

/** Give a button the two-layer label so it can swap on hover. */
function dress(btn) {
  if (btn.dataset.dressed === "1") return
  const text = btn.textContent.trim()
  btn.textContent = ""
  btn.insertAdjacentHTML(
    "afterbegin",
    '<span class="btn-fill" aria-hidden="true"></span>' +
    '<span class="btn-lab"><span class="btn-lab-a">' + text + "</span>" +
    '<span class="btn-lab-b" aria-hidden="true">' + text + "</span></span>"
  )
  btn.dataset.dressed = "1"
  btn.classList.add("btn")
}

export function wireButtons(root = document) {
  const btns = [...root.querySelectorAll(".hd-cta, .pc-go, .bk-go, .bt-chip")]
  btns.forEach(dress)

  if (reducedMotion || matchMedia("(hover: none)").matches) return

  btns.forEach(btn => {
    const fill = btn.querySelector(".btn-fill")
    const lab = btn.querySelector(".btn-lab")
    let raf = 0, tx = 0, ty = 0, cx = 0, cy = 0

    const loop = () => {
      cx += (tx - cx) * 0.18
      cy += (ty - cy) * 0.18
      btn.style.transform = "translate(" + cx.toFixed(2) + "px," + cy.toFixed(2) + "px)"
      if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) raf = requestAnimationFrame(loop)
      else raf = 0
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop) }

    btn.addEventListener("pointerenter", e => {
      const r = btn.getBoundingClientRect()
      // Sweep in from whichever edge the pointer crossed.
      const fromLeft = e.clientX - r.left < r.width / 2
      gsap.fromTo(fill,
        { clipPath: fromLeft ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)" },
        { clipPath: "inset(0 0% 0 0%)", duration: 0.42, ease: "expo.out", overwrite: true })
      if (lab) gsap.to(lab, { yPercent: -100, duration: 0.36, ease: "expo.out", overwrite: true })
    })

    btn.addEventListener("pointermove", e => {
      const r = btn.getBoundingClientRect()
      tx = ((e.clientX - r.left) / r.width - 0.5) * PULL * 2
      ty = ((e.clientY - r.top) / r.height - 0.5) * PULL * 2
      kick()
    })

    btn.addEventListener("pointerleave", e => {
      const r = btn.getBoundingClientRect()
      const toLeft = e.clientX - r.left < r.width / 2
      gsap.to(fill, {
        clipPath: toLeft ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)",
        duration: 0.34, ease: "power2.inOut", overwrite: true
      })
      if (lab) gsap.to(lab, { yPercent: 0, duration: 0.34, ease: "expo.out", overwrite: true })
      tx = 0; ty = 0; kick()
    })
  })
}
