/* ============================================================
   BOOKING CTA  (sits above the planet/car section)
   ------------------------------------------------------------
   The hero's perspective lines are reused here and drawn on as
   the section arrives, which is the "animated lines" idea.

   The form: site.config.js -> business.formEndpoint. If that is
   null (the state this template ships in, because no backend has
   been chosen yet) the submit composes a pre-filled email to
   business.email instead of silently doing nothing.
   ============================================================ */

import { gsap, reducedMotion } from "../core/scroll.js"
import { revealWords } from "../core/reveal.js"
import { linesDraw } from "./lines.js"
import { parallax } from "../core/reveal.js"

export function mount(el, { site }) {
  const head = el.querySelector(".bk-head")
  if (head) revealWords(head, { trigger: el, stagger: 0.05 })

  const svg = el.querySelector("#bkLines")
  if (svg) linesDraw(svg, { trigger: el, stagger: 0.03, duration: 1.3 })
  const bg = el.querySelector(".bk-bg")
  if (bg) parallax(bg, -0.08, el)

  const form = el.querySelector("#bkForm")
  const note = el.querySelector("#bkNote")
  if (!form) return

  form.addEventListener("submit", async e => {
    e.preventDefault()
    const data = new FormData(form)
    const missing = site.booking.fields
      .filter(f => f.required && !String(data.get(f.name) || "").trim())
      .map(f => f.label)
    if (missing.length) {
      note.textContent = "Still needed: " + missing.join(", ")
      note.className = "bk-note is-err"
      return
    }

    const endpoint = site.business.formEndpoint
    if (endpoint) {
      note.textContent = "Sending..."
      note.className = "bk-note"
      try {
        const res = await fetch(endpoint, { method: "POST", body: data })
        if (!res.ok) throw new Error(res.status)
        form.reset()
        note.textContent = "Sent. We will come back to you with a fixed quote."
        note.className = "bk-note is-ok"
      } catch (err) {
        note.textContent = "That did not send. Email " + site.business.email + " and we will pick it up."
        note.className = "bk-note is-err"
      }
      return
    }

    // No endpoint configured: hand it to the visitor's mail app.
    const lines = site.booking.fields
      .map(f => f.label + ": " + (data.get(f.name) || "-"))
      .join("\n")
    const href =
      "mailto:" + encodeURIComponent(site.business.email) +
      "?subject=" + encodeURIComponent("Booking enquiry — " + (data.get("vehicle") || "vehicle")) +
      "&body=" + encodeURIComponent(lines)
    note.textContent = "Opening your mail app..."
    note.className = "bk-note is-ok"
    location.href = href
  })
}
