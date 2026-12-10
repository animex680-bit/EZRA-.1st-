/* ============================================================
   BOOT
   ------------------------------------------------------------
   Order of operations, deliberately:
   1. Paint. The HTML already contains the real copy, so the
      first frame needs no JavaScript.
   2. Mount the header and the hero. Those are the only two
      things the visitor can see yet.
   3. Hand everything else to the scheduler, which warms the
      next sections first and then spends idle time on the
      heaviest ones - so a visitor who lingers on the hero
      arrives at the bottom of the page with it already built.
   4. Drop the loader as soon as the hero is ready; the rest
      keeps warming behind the live page.
   ============================================================ */

import site from "../../site.config.js"
import { scheduler } from "./core/scheduler.js"
import { initScroll, scrollTo, ScrollTrigger } from "./core/scroll.js"
import { buildLoader, wireAnchors } from "./core/transitions.js"
import { wireButtons } from "./core/buttons.js"
import * as headerMod from "./sections/header.js"
import * as heroMod from "./sections/hero.js"

const q = sel => document.querySelector(sel)

export async function boot({ mode, sections }) {
  document.documentElement.dataset.mode = mode
  const ctx = { site, mode }

  const loader = buildLoader({ label: site.business.name })
  loader.set(0.08)

  // Smooth scroll on desktop only. On phones native scrolling is
  // already GPU-driven; wrapping it in JS is what makes a phone drag.
  await initScroll({ smooth: mode === "d" })
  loader.set(0.3)

  // Above the fold, eagerly.
  const hd = q(".hd")
  if (hd) headerMod.mount(hd, ctx)
  const hero = q("#hero")
  if (hero) heroMod.mount(hero, ctx)
  loader.set(0.55)

  // Everything else, scheduled.
  for (const s of sections) {
    const el = q(s.sel)
    if (!el) continue
    scheduler.register({
      id: s.id,
      el,
      weight: s.weight,
      load: s.load,
      assets: typeof s.assets === "function" ? s.assets(site) : s.assets || [],
      mount: (mod, node) => mod.mount(node, ctx)
    })
  }
  scheduler.start()

  // The hero image is the only asset the first screen waits on.
  const heroImg = hero?.querySelector("img")
  const heroReady = new Promise(res => {
    if (!heroImg || heroImg.complete) return res()
    heroImg.addEventListener("load", res, { once: true })
    heroImg.addEventListener("error", res, { once: true })
    setTimeout(res, 2500) // never hold the page hostage to one file
  })

  await heroReady
  loader.set(1)
  await loader.done()

  ScrollTrigger.refresh()
  wireAnchors(scrollTo, site.theme.accent)
  wireButtons(document)

  const yr = q("#yr")
  if (yr) yr.textContent = String(new Date().getFullYear())

  // Report warm progress for anyone watching in the console.
  scheduler.onProgress = st => {
    if (st.pct === 1) console.info("[veloz] all " + st.total + " sections warm")
  }

  // An anchor jump straight to a cold section forces it warm first.
  if (location.hash) {
    const id = location.hash.slice(1)
    await scheduler.demand(id)
    scrollTo("#" + id)
  }
}
