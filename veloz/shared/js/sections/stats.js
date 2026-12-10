/* Counts each figure up from zero when the band scrolls in. The numbers
   themselves come from site.config.js; none is generated here. */
import { gsap, ScrollTrigger, reducedMotion } from "../core/scroll.js"

export function mount(el) {
  const items = [...el.querySelectorAll(".st-item")]
  if (!items.length) return

  items.forEach(item => {
    const num = item.querySelector(".st-num")
    const target = parseFloat(item.dataset.value)
    const dp = parseInt(item.dataset.decimals || "0", 10)
    if (!num || !Number.isFinite(target)) return
    const fmt = v => (dp ? v.toFixed(dp) : Math.round(v).toLocaleString())

    if (reducedMotion) { num.textContent = fmt(target); return }

    num.textContent = fmt(0)
    const o = { v: 0 }
    gsap.to(o, {
      v: target,
      duration: 1.5,
      ease: "power2.out",
      onUpdate: () => (num.textContent = fmt(o.v)),
      // Anchored to the band, not the cell, so the count starts as the
      // band arrives rather than when one figure happens to cross.
      scrollTrigger: { trigger: el, start: "top 85%", once: true }
    })
    gsap.fromTo(item, { y: 26, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.7, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 85%", once: true }
    })
  })
}
