/* ============================================================
   FAQ + BOT  (last section on the page)
   ------------------------------------------------------------
   The bot answers from the keyword table in site.config.js.
   No API key, no network call, no latency: a question is matched
   and answered in the same frame. Add or edit pairs under
   faq.bot.answers to teach it more.
   ============================================================ */

import { gsap, reducedMotion } from "../core/scroll.js"

function pick(q, bot) {
  const s = q.toLowerCase()
  let best = null, bestScore = 0
  for (const a of bot.answers) {
    let score = 0
    for (const k of a.keys) if (s.includes(k)) score += k.length
    if (score > bestScore) { bestScore = score; best = a }
  }
  return best ? best.a : bot.fallback
}

export function mount(el, { site }) {
  /* ---- accordion ---- */
  const items = [...el.querySelectorAll(".fq-item")]
  let openIx = -1
  items.forEach((it, i) => {
    const btn = it.querySelector(".fq-q")
    const panel = it.querySelector(".fq-a")
    btn.addEventListener("click", () => {
      const willOpen = openIx !== i
      if (openIx >= 0) {
        const prev = items[openIx]
        prev.querySelector(".fq-q").setAttribute("aria-expanded", "false")
        prev.classList.remove("is-on")
        const pp = prev.querySelector(".fq-a")
        if (reducedMotion) pp.hidden = true
        else gsap.to(pp, { height: 0, opacity: 0, duration: 0.28, ease: "power2.inOut", onComplete: () => { pp.hidden = true; pp.style.height = "" } })
      }
      openIx = willOpen ? i : -1
      if (!willOpen) return
      btn.setAttribute("aria-expanded", "true")
      it.classList.add("is-on")
      panel.hidden = false
      if (reducedMotion) return
      panel.style.height = "auto"
      const h = panel.offsetHeight
      gsap.fromTo(panel, { height: 0, opacity: 0 }, {
        height: h, opacity: 1, duration: 0.34, ease: "power3.out",
        onComplete: () => (panel.style.height = "auto")
      })
    })
  })

  /* ---- bot ---- */
  const bot = site.faq.bot
  const trigger = el.querySelector("#btTrigger")
  const panel = el.querySelector("#btPanel")
  const close = el.querySelector("#btClose")
  const log = el.querySelector("#btLog")
  const form = el.querySelector("#btForm")
  const input = el.querySelector("#btIn")
  if (!trigger || !panel) return

  const setOpen = open => {
    trigger.setAttribute("aria-expanded", String(open))
    el.classList.toggle("bt-open", open)
    if (open) {
      panel.hidden = false
      if (!reducedMotion) gsap.fromTo(panel, { opacity: 0, y: 18, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.32, ease: "power3.out" })
      setTimeout(() => input?.focus(), 120)
    } else {
      if (reducedMotion) panel.hidden = true
      else gsap.to(panel, { opacity: 0, y: 12, duration: 0.2, ease: "power2.in", onComplete: () => (panel.hidden = true) })
    }
  }
  trigger.addEventListener("click", () => setOpen(trigger.getAttribute("aria-expanded") !== "true"))
  close?.addEventListener("click", () => setOpen(false))
  el.addEventListener("keydown", e => { if (e.key === "Escape" && trigger.getAttribute("aria-expanded") === "true") setOpen(false) })

  const add = (text, who) => {
    const p = document.createElement("p")
    p.className = "bt-msg bt-" + who
    p.textContent = text
    log.appendChild(p)
    log.scrollTop = log.scrollHeight
    if (!reducedMotion) gsap.fromTo(p, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" })
    return p
  }

  const ask = q => {
    const text = String(q || "").trim()
    if (!text) return
    add(text, "you")
    const a = pick(text, bot)
    if (reducedMotion) { add(a, "bot"); return }
    // A short "thinking" beat so the answer does not appear mid-keystroke.
    const dots = add("...", "bot")
    dots.classList.add("is-typing")
    setTimeout(() => {
      dots.classList.remove("is-typing")
      dots.textContent = a
      log.scrollTop = log.scrollHeight
    }, 420)
  }

  form?.addEventListener("submit", e => {
    e.preventDefault()
    ask(input.value)
    input.value = ""
  })
  el.querySelectorAll(".bt-chip").forEach(c =>
    c.addEventListener("click", () => ask(c.dataset.q))
  )
}
