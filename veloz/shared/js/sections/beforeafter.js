/* ============================================================
   BEFORE / AFTER
   ------------------------------------------------------------
   The divider is one CSS custom property. Dragging it writes that
   property and nothing else, so there is no layout work per frame
   and it stays smooth on a phone.

   It also demonstrates itself: the first time the section arrives
   the divider sweeps once, so a visitor who never touches it still
   sees both states.
   ============================================================ */

import { gsap, ScrollTrigger, reducedMotion } from "../core/scroll.js"

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

export function mount(el, { site, mode }) {
  const stage = el.querySelector("#baStage")
  const bar = el.querySelector("#baBar")
  const hint = el.querySelector("#baHint")
  if (!stage || !bar) return

  const start = (site.beforeAfter.start ?? 0.5) * 100
  let x = start
  let dragging = false
  let armed = false
  let sx = 0
  let sy = 0

  const paint = v => {
    x = clamp(v, 0, 100)
    stage.style.setProperty("--x", x.toFixed(2) + "%")
    bar.setAttribute("aria-valuenow", String(Math.round(x)))
  }
  paint(start)

  const fromEvent = e => {
    const r = stage.getBoundingClientRect()
    return ((e.clientX - r.left) / r.width) * 100
  }

  const grab = e => {
    dragging = true
    stage.classList.add("is-dragging")
    if (hint) gsap.to(hint, { opacity: 0, duration: 0.2, overwrite: true })
    stage.setPointerCapture?.(e.pointerId)
    // preventDefault below also suppresses the focus a click would give, and a
    // slider you just grabbed should answer the arrow keys straight away.
    bar.focus?.({ preventScroll: true })
  }

  const onDown = e => {
    // Stops the browser's own image drag, which would otherwise fire
    // pointercancel on the next move and drop the divider mid-drag.
    e.preventDefault()
    gsap.killTweensOf(proxy)
    sx = e.clientX
    sy = e.clientY
    if (e.pointerType === "touch") {
      // A finger is ambiguous: it could be reaching for the divider or just
      // scrolling past. Wait for the gesture to declare itself instead of
      // snatching the divider out from under a scroll.
      armed = true
      dragging = false
      return
    }
    grab(e)
    paint(fromEvent(e))
  }

  const onMove = e => {
    if (armed) {
      const dx = Math.abs(e.clientX - sx)
      const dy = Math.abs(e.clientY - sy)
      if (dy > 8 && dy > dx) { armed = false; return }   // a scroll: hands off
      if (dx <= 6) return                                // still undecided
      armed = false
      grab(e)
    }
    if (dragging) paint(fromEvent(e))
  }

  const onUp = e => {
    // A tap that never moved is still a request to put the divider there.
    if (armed && Math.abs(e.clientX - sx) <= 6 && Math.abs(e.clientY - sy) <= 6) {
      if (hint) gsap.to(hint, { opacity: 0, duration: 0.2, overwrite: true })
      paint(fromEvent(e))
    }
    armed = false
    dragging = false
    stage.classList.remove("is-dragging")
    stage.releasePointerCapture?.(e.pointerId)
  }

  stage.addEventListener("pointerdown", onDown)
  stage.addEventListener("pointermove", onMove, { passive: true })
  stage.addEventListener("pointerup", onUp)
  stage.addEventListener("pointercancel", onUp)

  // Keyboard: arrows nudge, Home/End snap, so it is a real slider.
  bar.addEventListener("keydown", e => {
    const step = e.shiftKey ? 10 : 2
    let v = null
    if (e.key === "ArrowLeft") v = x - step
    else if (e.key === "ArrowRight") v = x + step
    else if (e.key === "Home") v = 0
    else if (e.key === "End") v = 100
    if (v === null) return
    e.preventDefault()
    gsap.killTweensOf(proxy)
    paint(v)
  })

  // The one-off self-demo sweep.
  const proxy = { v: start }
  if (reducedMotion) return
  ScrollTrigger.create({
    trigger: el,
    start: "top 72%",
    once: true,
    onEnter: () => {
      proxy.v = start
      gsap.timeline({ defaults: { ease: "power2.inOut", onUpdate: () => { if (!dragging) paint(proxy.v) } } })
        .to(proxy, { v: 88, duration: 0.9 })
        .to(proxy, { v: 18, duration: 1.1 })
        .to(proxy, { v: start, duration: 0.8 })
    }
  })
}
