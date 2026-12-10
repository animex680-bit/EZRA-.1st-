/* ============================================================
   ASSET + MODULE SCHEDULER
   ------------------------------------------------------------
   The rule: by the time a visitor's scroll reaches a section,
   that section's code is already parsed and its images are
   already decoded. Nothing heavy is ever fetched on demand.

   How it works
   1. Every section registers itself with a weight (how heavy it
      is) and two jobs: import its module, warm its assets.
   2. NEAREST-FIRST. While the visitor is in section N we warm
      N+1 then N+2. Those are the ones they are about to hit.
   3. HEAVIEST-FIRST. Once the neighbours are warm and the main
      thread goes idle, we spend the leftover time on whatever
      is left, heaviest section first - so a visitor who sits on
      the hero for five minutes arrives at the bottom of the
      page with everything already built.
   4. Decode, don't just download. Images are run through
      img.decode() inside the idle window, so the browser never
      pays a decode cost during a scroll frame.
   5. Hard concurrency cap. At most MAX_PARALLEL fetches are in
      flight, so warming never starves a real request.
   6. Connection aware. On save-data or 2g we warm N+1 only and
      skip the heaviest-first sweep entirely.
   ============================================================ */

const MAX_PARALLEL = 4
const NEAR_AHEAD = 2 // warm N+1 and N+2

const idle =
  typeof requestIdleCallback === "function"
    ? (fn, t = 2000) => requestIdleCallback(fn, { timeout: t })
    : fn => setTimeout(() => fn({ timeRemaining: () => 8, didTimeout: false }), 1)

function conn() {
  const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection
  if (!c) return { tier: "fast", saveData: false }
  const et = c.effectiveType || "4g"
  const saveData = !!c.saveData
  if (saveData || et === "slow-2g" || et === "2g") return { tier: "slow", saveData }
  if (et === "3g") return { tier: "mid", saveData }
  return { tier: "fast", saveData }
}

/* ---------- image warming ---------- */

const imgCache = new Map() // url -> Promise

function warmImage(url) {
  if (imgCache.has(url)) return imgCache.get(url)
  const p = new Promise(res => {
    const img = new Image()
    img.decoding = "async"
    img.fetchPriority = "low"
    img.onload = () => {
      // Decode off the critical path so no scroll frame pays for it.
      if (img.decode) img.decode().then(res, res)
      else res()
    }
    img.onerror = () => res()
    img.src = url
  })
  imgCache.set(url, p)
  return p
}

/* ---------- a tiny queue with a hard parallel cap ---------- */

class Queue {
  constructor(limit) {
    this.limit = limit
    this.active = 0
    this.items = [] // { weight, run, resolve }
  }
  push(weight, run) {
    return new Promise(resolve => {
      this.items.push({ weight, run, resolve })
      this.pump()
    })
  }
  pump() {
    while (this.active < this.limit && this.items.length) {
      // Highest weight first. Nearest-first callers push with a
      // boosted weight so they jump the heaviest-first sweep.
      this.items.sort((a, b) => b.weight - a.weight)
      const job = this.items.shift()
      this.active++
      Promise.resolve()
        .then(job.run)
        .catch(() => {})
        .then(() => {
          this.active--
          job.resolve()
          this.pump()
        })
    }
  }
}

/* ---------- the scheduler ---------- */

export class Scheduler {
  constructor() {
    this.sections = [] // in document order
    this.byId = new Map()
    this.queue = new Queue(MAX_PARALLEL)
    this.current = 0
    this.sweeping = false
    this.net = conn()
    this.onProgress = null
  }

  /**
   * weight: rough cost, 1 = trivial, 10 = the heaviest thing on the page.
   * load:   () => import("...")  the section's own code, lazily.
   * assets: array of image urls the section needs.
   * mount:  (mod, el) => void    called once, when the module is ready.
   */
  register({ id, el, weight = 1, load = null, assets = [], mount = null }) {
    const rec = {
      id, el, weight, load, assets, mount,
      state: "cold", // cold -> warming -> warm
      mod: null,
      mounted: false,
      p: null
    }
    this.sections.push(rec)
    this.byId.set(id, rec)
    return rec
  }

  /** Warm one section: import its module, then decode its images. */
  warm(rec, boost = 0) {
    if (rec.p) return rec.p
    rec.state = "warming"
    const w = rec.weight + boost
    rec.p = this.queue
      .push(w, async () => {
        if (rec.load) {
          rec.mod = await rec.load()
        }
      })
      .then(() => {
        // Mount as soon as the code is here. Mounting only wires up
        // listeners and timelines; it does not force layout of
        // offscreen content because the CSS keeps those sections
        // out of the render tree until they are near the viewport.
        if (rec.mod && rec.mount && !rec.mounted) {
          rec.mounted = true
          try { rec.mount(rec.mod, rec.el) } catch (e) { console.error("[veloz] mount " + rec.id, e) }
        }
        // Then the pixels.
        return Promise.all(rec.assets.map(u => this.queue.push(w - 0.5, () => warmImage(u))))
      })
      .then(() => {
        rec.state = "warm"
        if (this.onProgress) this.onProgress(this.stats())
      })
    return rec.p
  }

  stats() {
    const total = this.sections.length
    const warm = this.sections.filter(s => s.state === "warm").length
    return { warm, total, pct: total ? warm / total : 1 }
  }

  /** Nearest-first pass around the current section. */
  nearPass() {
    const ahead = this.net.tier === "slow" ? 1 : NEAR_AHEAD
    for (let i = 0; i <= ahead; i++) {
      const rec = this.sections[this.current + i]
      // Boost of 100 puts neighbours ahead of every heaviest-first job.
      if (rec) this.warm(rec, 100 - i * 10)
    }
    // Keep one behind warm too, for a scroll back up.
    const back = this.sections[this.current - 1]
    if (back) this.warm(back, 60)
  }

  /** Heaviest-first sweep over everything still cold, in idle time. */
  sweep() {
    if (this.sweeping) return
    if (this.net.tier === "slow") return // never prefetch the rest on 2g / save-data
    this.sweeping = true
    const step = deadline => {
      // Only start new work while the neighbours are settled.
      const neighboursWarm = this.sections
        .slice(this.current, this.current + NEAR_AHEAD + 1)
        .every(s => !s || s.state === "warm")
      if (!neighboursWarm) { idle(step, 600); return }

      const cold = this.sections.filter(s => s.state === "cold")
      if (!cold.length) { this.sweeping = false; return }

      // "Prioritize heavy": the biggest remaining section goes first,
      // so the expensive things are built during the quiet minutes.
      cold.sort((a, b) => b.weight - a.weight)
      const budget = this.net.tier === "mid" ? 1 : 2
      cold.slice(0, budget).forEach(s => this.warm(s, 0))
      idle(step, 1200)
    }
    idle(step, 400)
  }

  /** Observe the sections and keep `current` up to date. */
  start() {
    // Current section = the one covering the middle of the viewport.
    const io = new IntersectionObserver(
      entries => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const i = this.sections.findIndex(s => s.el === e.target)
          if (i >= 0 && i !== this.current) {
            this.current = i
            this.nearPass()
          }
        }
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    )
    this.sections.forEach(s => s.el && io.observe(s.el))
    this.io = io

    // Section 0 and its neighbours, immediately.
    this.nearPass()
    // Then everything else, heaviest first, in the gaps.
    idle(() => this.sweep(), 1500)
    return this
  }

  /** Force a section warm right now (e.g. an anchor jump). */
  async demand(id) {
    const rec = this.byId.get(id)
    if (!rec) return
    await this.warm(rec, 999)
  }
}

export const scheduler = new Scheduler()
export { warmImage, conn }
