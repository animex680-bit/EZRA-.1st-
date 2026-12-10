/* One word at a time inside a fixed-height mask. The loop is paused
   while the band is offscreen, so an unseen cycle costs nothing. */
import { gsap, reducedMotion } from "../core/scroll.js"

export function mount(el) {
  const slot = el.querySelector(".wc-slot")
  const list = [...el.querySelectorAll(".wc-w")]
  if (!slot || list.length < 2) return

  let sized = false
  /* Measured lazily: at mount this band may still be skipped by
     content-visibility, in which case every offset reads zero. */
  const size = () => {
    const hs = list.map(w => w.offsetHeight)
    const ws = list.map(w => w.offsetWidth)
    const h = Math.max(...hs)
    const wmax = Math.max(...ws)
    if (!h || !wmax) return false
    // Height to the tallest word and width to the widest, so the line
    // neither shifts nor jitters as the words swap.
    slot.style.height = h + "px"
    slot.style.minWidth = Math.ceil(wmax) + "px"
    sized = true
    return true
  }

  if (reducedMotion) {
    size()
    list.forEach((w, i) => w.classList.toggle("is-on", i === 0))
    return
  }

  gsap.set(list, { yPercent: 110, opacity: 0 })
  gsap.set(list[0], { yPercent: 0, opacity: 1 })

  let i = 0
  let timer = 0
  const hold = parseInt(el.dataset.hold || "1700", 10)

  const step = () => {
    const out = list[i]
    i = (i + 1) % list.length
    const into = list[i]
    gsap.to(out, { yPercent: -110, opacity: 0, duration: 0.5, ease: "expo.inOut" })
    gsap.fromTo(into,
      { yPercent: 110, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.55, ease: "expo.out" })
  }

  const play = () => {
    if (!sized && !size()) return   // nothing laid out yet; wait for the next entry
    if (!timer) timer = setInterval(step, hold)
  }
  const stop = () => { clearInterval(timer); timer = 0 }

  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : stop()), { rootMargin: "120px" })
  io.observe(el)
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop() })
}
