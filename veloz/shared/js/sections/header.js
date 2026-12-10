import { gsap } from "../core/scroll.js"

export function mount(el, { mode }) {
  // Hide on scroll down, show on scroll up. Transform only.
  let last = 0, hidden = false
  const onScroll = () => {
    const y = scrollY
    el.classList.toggle("is-solid", y > 40)
    const down = y > last + 6
    const up = y < last - 6
    if (down && y > 220 && !hidden) { hidden = true; gsap.to(el, { yPercent: -110, duration: 0.35, ease: "power2.out" }) }
    else if (up && hidden) { hidden = false; gsap.to(el, { yPercent: 0, duration: 0.35, ease: "power2.out" }) }
    last = y
  }
  addEventListener("scroll", onScroll, { passive: true })
  onScroll()

  if (mode === "m") {
    const burger = el.querySelector("#burger")
    const sheet = el.querySelector("#sheet")
    if (burger && sheet) {
      const set = open => {
        burger.setAttribute("aria-expanded", String(open))
        sheet.setAttribute("aria-hidden", String(!open))
        el.classList.toggle("is-open", open)
        document.documentElement.style.overflow = open ? "hidden" : ""
      }
      burger.addEventListener("click", () => set(burger.getAttribute("aria-expanded") !== "true"))
      sheet.addEventListener("click", e => { if (e.target.closest("a")) set(false) })
    }
  }
}
