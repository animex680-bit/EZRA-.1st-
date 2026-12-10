import { gsap, reducedMotion } from "../core/scroll.js"

/* Two identical runs translated as one track: a seamless loop with
   one transform per frame and no layout work. */
export function mount(el, { speed = 28 } = {}) {
  if (reducedMotion) return
  const track = el.querySelector(".mr-track")
  if (!track) return
  const tween = gsap.to(track, {
    xPercent: -50,
    duration: speed,
    ease: "none",
    repeat: -1
  })
  // Pause while offscreen so an unseen marquee costs nothing.
  const io = new IntersectionObserver(
    ([e]) => (e.isIntersecting ? tween.play() : tween.pause()),
    { rootMargin: "120px" }
  )
  io.observe(el)
}
