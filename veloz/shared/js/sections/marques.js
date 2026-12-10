/* ============================================================
   SECTION 3 — marques
   ------------------------------------------------------------
   Pinned while you scroll through the list. The name on the left
   lights up and ONE big mark on the right is swapped for it.
   No counter line, no description paragraph.

   The mark: if /marks/<name>.svg exists it is used. If it does
   not load (the default state of this template, because brand
   logos are the client's to supply) the brand name is drawn
   instead, large, in the display face.
   ============================================================ */

import { gsap, ScrollTrigger, reducedMotion } from "../core/scroll.js"

export function mount(el, { mode }) {
  const names = [...el.querySelectorAll(".mq-name")]
  const marks = [...el.querySelectorAll(".mq-mark")]
  const pin = el.querySelector(".mq-pin")
  if (!names.length || !marks.length) return

  // Drop any logo file that is not there, so the type fallback shows.
  marks.forEach(m => {
    const img = m.querySelector("img")
    if (!img) return
    const fail = () => { img.remove(); m.classList.add("is-type") }
    if (img.complete && img.naturalWidth === 0) fail()
    else img.addEventListener("error", fail, { once: true })
    img.addEventListener("load", () => { if (img.naturalWidth > 0) m.classList.add("has-img") }, { once: true })
  })

  let cur = 0
  function show(i) {
    if (i === cur) return
    const prev = cur
    cur = i
    names.forEach((n, k) => n.classList.toggle("is-on", k === i))
    if (reducedMotion) {
      marks.forEach((m, k) => m.classList.toggle("is-on", k === i))
      return
    }
    const out = marks[prev], into = marks[i]
    const dir = i > prev ? 1 : -1
    if (out) gsap.to(out, {
      yPercent: -18 * dir, opacity: 0, duration: 0.34, ease: "power2.in",
      onComplete: () => out.classList.remove("is-on")
    })
    if (into) {
      into.classList.add("is-on")
      gsap.fromTo(into,
        { yPercent: 22 * dir, opacity: 0, scale: 0.94 },
        { yPercent: 0, opacity: 1, scale: 1, duration: 0.5, ease: "expo.out" })
    }
  }

  names.forEach((n, i) => {
    n.addEventListener("pointerenter", () => show(i))
    n.addEventListener("click", () => show(i))
  })

  if (reducedMotion) { marks[0]?.classList.add("is-on"); return }

  // 0.42 of a screen per brand: long enough to read each one, short
  // enough that eight of them do not become a scroll marathon.
  const dist = () => Math.round(innerHeight * (mode === "m" ? 0.40 : 0.42) * names.length)

  return ScrollTrigger.create({
    trigger: el,
    start: "top top",
    end: () => "+=" + dist(),
    pin: pin,
    pinSpacing: true,
    anticipatePin: 1,
    scrub: true,
    invalidateOnRefresh: true,
    onUpdate: self => {
      // Clamp so the last brand is not skipped at progress === 1.
      const i = Math.min(names.length - 1, Math.floor(self.progress * names.length))
      show(i)
    }
  })
}
