/* ============================================================
   PRICING
   ------------------------------------------------------------
   Size pills and a monthly/yearly switch drive the numbers out
   of site.config.js, so the real prices live in one place.

   Cursor reactivity on desktop: proximity tilt + lift + a glare
   that follows the pointer. Skipped entirely on touch.

   Mobile: the compact layout is sized so all three plans sit in
   one screen. fitOneScreen() measures the real rendered height
   and shrinks a CSS scale variable until they do - or reports
   in the console that it could not, rather than silently
   clipping them.
   ============================================================ */

import { gsap, ScrollTrigger, reducedMotion } from "../core/scroll.js"
import { revealBlocks } from "../core/reveal.js"
import { onFirstVisible } from "../core/visible.js"

const MAX_TILT = 6
const LIFT = 10
const REACH = 150
const EASE = 0.12
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

export function mount(el, { site, mode }) {
  const plans = site.pricing.plans
  const sizes = site.pricing.sizes
  const disc = site.pricing.yearlyDiscount
  const cards = [...el.querySelectorAll(".pc-card")]
  const sizeBtns = [...el.querySelectorAll(".pc-size")]
  const billBtns = [...el.querySelectorAll(".pc-b")]

  let sizeIx = 0
  let yearly = false

  const money = n => (Number.isInteger(n) ? String(n) : n.toFixed(2))

  function paint() {
    cards.forEach((card, i) => {
      const base = plans[i].prices[sizeIx]
      const val = yearly ? base * (1 - disc) : base
      const valEl = card.querySelector(".pc-val")
      const szEl = card.querySelector(".pc-sz")
      if (szEl) szEl.textContent = sizes[sizeIx]
      if (!valEl) return
      if (reducedMotion) { valEl.textContent = money(val); return }
      // Roll the number rather than swap it.
      const from = parseFloat(valEl.textContent.replace(/[^\d.]/g, "")) || val
      gsap.to({ v: from }, {
        v: val, duration: 0.42, ease: "power2.out",
        onUpdate() { valEl.textContent = money(Math.round(this.targets()[0].v * 100) / 100) }
      })
    })
  }

  sizeBtns.forEach((b, i) =>
    b.addEventListener("click", () => {
      sizeIx = i
      sizeBtns.forEach((x, k) => { x.classList.toggle("is-on", k === i); x.setAttribute("aria-selected", String(k === i)) })
      paint()
    })
  )
  billBtns.forEach(b =>
    b.addEventListener("click", () => {
      yearly = b.dataset.bill === "y"
      billBtns.forEach(x => { const on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", String(on)) })
      paint()
    })
  )
  paint()
  revealBlocks(cards, { trigger: el, y: 46, stagger: 0.09 })

  /* ---------- mobile: three plans, one screen ---------- */
  function fitOneScreen() {
    const wrap = el.querySelector(".pc-cards")
    const head = el.querySelector(".pc-head")
    if (!wrap || !head) return
    el.style.setProperty("--pc-fit", "1")
    const avail = innerHeight - (document.querySelector(".hd")?.offsetHeight || 56) - 24
    const need = () => head.offsetHeight + wrap.offsetHeight + 28
    // If the section is still being skipped there is nothing to measure.
    if (!head.offsetHeight || !wrap.offsetHeight) return
    let k = 1
    // Step down in 4% increments, never below 0.72 (readability floor).
    while (need() > avail && k > 0.72) {
      k = Math.round((k - 0.04) * 100) / 100
      el.style.setProperty("--pc-fit", String(k))
    }
    const ok = need() <= avail
    el.classList.toggle("pc-fits", ok)
    el.dataset.fit = String(k)
    if (!ok) {
      console.warn("[veloz] pricing: 3 plans do not fit one screen at the readability floor " +
        "(need " + need() + "px, have " + avail + "px). Falling back to a scrollable list.")
    }
  }

  if (mode === "m") {
    // Claim exactly one screen, in pixels, from the same number the fit
    // budget below uses. This needs no layout read, so it is safe to do
    // at mount, and it keeps the section's height from changing later.
    const claim = () => (el.style.minHeight = innerHeight + "px")
    claim()
    addEventListener("resize", claim)
    // NOT at mount: this section is mounted during the prefetch pass,
    // while content-visibility is still skipping it, so every height
    // would measure zero and the fit would be a false pass.
    onFirstVisible(el, fitOneScreen)
    let t
    addEventListener("resize", () => { clearTimeout(t); t = setTimeout(fitOneScreen, 150) })
    if (document.fonts?.ready) document.fonts.ready.then(() => { if (el.dataset.fit) fitOneScreen() })
    return
  }

  /* ---------- desktop: cursor-reactive glass ---------- */
  if (reducedMotion || matchMedia("(hover: none)").matches) return

  const rigs = cards.map(card => {
    const glare = document.createElement("span")
    glare.className = "pc-glare"
    card.appendChild(glare)
    return { card, glare, tx: 0, ty: 0, cx: 0, cy: 0, k: 0, ck: 0, rect: null }
  })

  const measure = () => rigs.forEach(r => (r.rect = r.card.getBoundingClientRect()))
  measure()
  addEventListener("scroll", measure, { passive: true })
  addEventListener("resize", measure)

  let raf = 0
  const loop = () => {
    let busy = false
    for (const r of rigs) {
      r.cx += (r.tx - r.cx) * EASE
      r.cy += (r.ty - r.cy) * EASE
      r.ck += (r.k - r.ck) * EASE
      const lift = -LIFT * r.ck
      r.card.style.transform =
        "perspective(1100px) rotateX(" + (r.cy * r.ck).toFixed(3) + "deg) rotateY(" +
        (r.cx * r.ck).toFixed(3) + "deg) translateY(" + lift.toFixed(2) +
        "px) scale(" + (1 + 0.012 * r.ck).toFixed(4) + ")"
      r.glare.style.opacity = (r.ck * 0.55).toFixed(3)
      if (Math.abs(r.tx - r.cx) > 0.01 || Math.abs(r.ty - r.cy) > 0.01 || Math.abs(r.k - r.ck) > 0.004) busy = true
    }
    raf = busy ? requestAnimationFrame(loop) : 0
  }

  addEventListener("pointermove", e => {
    for (const r of rigs) {
      const b = r.rect
      if (!b) continue
      const dx = Math.max(b.left - e.clientX, 0, e.clientX - b.right)
      const dy = Math.max(b.top - e.clientY, 0, e.clientY - b.bottom)
      const near = clamp(1 - Math.hypot(dx, dy) / REACH, 0, 1)
      r.k = near * near * (3 - 2 * near) // smoothstep
      const nx = clamp((e.clientX - b.left) / b.width - 0.5, -0.5, 0.5)
      const ny = clamp((e.clientY - b.top) / b.height - 0.5, -0.5, 0.5)
      r.tx = nx * MAX_TILT * 2
      r.ty = -ny * MAX_TILT * 2
      r.glare.style.setProperty("--gx", (nx * 100 + 50).toFixed(1) + "%")
      r.glare.style.setProperty("--gy", (ny * 100 + 50).toFixed(1) + "%")
    }
    if (!raf) raf = requestAnimationFrame(loop)
  }, { passive: true })
}
