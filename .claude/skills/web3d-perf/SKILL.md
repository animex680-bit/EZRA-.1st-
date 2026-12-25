---
name: web3d-perf
description: Performance engineering and QA gate for 3D websites — frame budgets, draw-call reduction, instancing, LOD, asset compression checks, Lighthouse, and real-device testing. Use before delivering any 3D web build; it is a required gate. Part of the web3d pipeline.
---

# web3d-perf — Performance & QA Gate

A 3D site that stutters is slop no matter how it looks. This is a **gate**: a build does not ship until it passes. Our old 8MB single-file-with-4-videos page would fail every line here.

## Budgets (targets, tune per project)

- **60fps** on a mid-tier phone (e.g. ~iPhone SE / mid Android). 30fps is the floor, never below.
- **Initial payload** ideal < ~5MB; lazy-load everything below the fold / later scenes.
- **Per model** < 2–3MB (hero), < 500KB (secondary), Draco/meshopt + KTX2 always.
- **Draw calls** low — instance repeats, merge static geometry, atlas textures.
- **First meaningful paint** fast; the WebGL scene can stream in behind a real loader.

## The checklist (run before delivery)

- [ ] Pixel ratio capped (`Math.min(devicePixelRatio, 2)`).
- [ ] `frameloop="demand"` / render-on-demand where the scene isn't constantly moving.
- [ ] Repeated objects use `InstancedMesh`.
- [ ] Geometry compressed (Draco/meshopt); textures KTX2/Basis; no 4k+ textures shipped.
- [ ] HDRI env map small (1–2k), not 8k.
- [ ] Lazy-load offscreen scenes/models; code-split heavy routes.
- [ ] Resources disposed on unmount (geometry/material/texture/renderer).
- [ ] No layout-thrashing animations (transform/opacity only).
- [ ] `prefers-reduced-motion` honored.
- [ ] WebGL-unavailable fallback renders (image/video, not a blank screen).
- [ ] Tested on a **real phone**, not just a desktop with a good GPU.
- [ ] Lighthouse run; Performance reasonable given the 3D (don't chase 100, but no obvious red flags).
- [ ] No console errors; memory stable over time (no leak from undisposed objects).

## Network efficiency (when the client says speed is priority #1)

Frame budget is only half of it. A site that renders at 60fps but stalls for
900ms when you reach a section still feels slow. Add these to the gate:

- [ ] Two bundles, split per device at the edge by `user-agent` rewrite — a
      phone never downloads desktop-only code or a smooth-scroll library.
- [ ] A prefetch scheduler: nearest-first (N+1, N+2), then heaviest-first in
      idle time. **Prove the order** under CDP throttling by sitting on the
      hero and logging the request sequence.
- [ ] Images decoded with `img.decode()` in the idle window, never during a
      scroll frame. Hard parallel cap (4) so warming cannot starve a real
      request.
- [ ] `navigator.connection`: on `saveData` / `slow-2g` / `2g`, warm the hero
      only and skip the prefetch sweep. Assert the image count.
- [ ] `content-visibility: auto` on sections, with `contain-intrinsic-size` set
      to the **content-box** height (measured height minus vertical padding),
      and pinned sections exempted. Then walk the page and assert
      `document.body.scrollHeight` is stable to within single-digit pixels —
      an unstable document height silently mis-positions every scroll trigger
      below it.
- [ ] Immutable, year-long cache headers on hashed assets; `must-revalidate` on
      the HTML entries.
- [ ] `preconnect` to the image CDN and the font host; `preload` the LCP image
      with `fetchpriority="high"`.
- [ ] Marquees and other always-running tweens paused by IntersectionObserver
      while offscreen.

## Position a test by measuring, never by arithmetic

Most "broken component" findings are broken tests, and each one costs an hour.
Three this round: a count-up that sat at `top: 919px` in a 900px viewport
against a `top 88%` trigger; a sweep whose test scrolled to `offsetTop - 650`
and landed **2px** short of its trigger; and a drag that never landed because
that same scroll left the element's centre below the fold.

Centre the target live and iterate instead:

```js
for (let i = 0; i < 8; i++) {
  const d = await page.evaluate(() => {
    const r = document.querySelector(SEL).getBoundingClientRect()
    return Math.round(r.top + r.height / 2 - innerHeight / 2)
  })
  if (Math.abs(d) < 6) break
  await page.evaluate(dy => scrollBy(0, dy), d); await sleep(220)
}
```

- Drag tests move in `{ steps: 8 }` and assert the **end** value. One move
  passes against a handler that has already been cancelled.
- Touch behaviour needs real touch events (CDP `Input.dispatchTouchEvent`);
  Playwright's mouse reports `pointerType: "mouse"` and will not exercise the
  touch path.
- Prove the gesture does **not** do damage too: swipe vertically over a slider
  and assert the page scrolled *and* the value did not change.
- When a probe's own fixture is missing, print `"SKIPPED - reason"`. Never
  report `false`, which reads as a measurement. A rebuild deleted a temporary
  test page and the suite kept printing a reassuring `false` for days.
- Before every run, confirm zero non-OK responses: listen on `response` for
  `status() >= 400` and on `requestfailed`. That is how 16 404s from
  placeholder logo paths were found.

## Test the late state, not only the first screen

Apps and games break late: longer numbers, extra buttons, hundreds of rows. Generate real late-stage saves with a
script, load them at 360px, and measure `scrollWidth - innerWidth` **on every page while it is open**. Checking
once after returning to the first page gives a false pass.

## Measurement

- `stats.js` / R3F `Perf` (drei) for FPS, draw calls, memory during dev.
- Chrome DevTools Performance + Memory tabs; watch for GC sawtooth and rising heap.
- Throttle CPU 4–6x and test to simulate mobile.

### Baseline the thing you are replacing, with the same probe

When a rebuild is sold on "it is slow", run the probe against the **old live
site first** and keep the JSON. Without it, "it feels faster" is an opinion.
The numbers that moved the client: scroll fps, long-task count, FCP, DOM nodes.
Framer 12.1 fps / 258 long tasks / 1016 ms FCP / 1908 nodes → rebuild 52 fps /
3 / 76 ms / 598, phone, same machine, same script.

### Headless WebGL numbers are directional, not absolute

Under `--enable-unsafe-swiftshader` rasterisation is on the CPU and scales with
pixel count, so a **1440×900 desktop viewport scores worse than a 390×844
phone** (30.8 vs 52 fps here). Read headless fps as a regression signal; never
quote it as the real-device number, and say so when reporting.

### Two probe traps that produce contradictory results

- **Screenshot timing.** Shooting immediately after a programmatic scroll
  catches undecoded textures and, with Lenis installed, a camera still
  animating — Lenis intercepts `window.scrollTo`. Wait for a settle or load
  fresh. Two runs disagreeing about whether anything rendered is almost always
  this, not a code bug.
- **Picking click targets by bounding box alone** will click an invisible or
  near-camera element. Filter by computed `opacity` *and* `pointer-events`, and
  cap the width.

## How to claw back frames

Reduce draw calls (instance/merge) → cut texture sizes / KTX2 → lower DPR → simplify/skip postprocessing on mobile → render-on-demand → reduce particle counts / shader cost → LOD or hide distant detail → serve a lighter mobile scene.

Record the final FPS + payload numbers into the project's LEARNINGS entry (`web3d-evolve`).
- **Count draw calls without a debug hook:** wrap `drawElements`, `drawArrays` and their instanced versions on `WebGL2RenderingContext.prototype`
  in a Playwright init script, then divide by frames. It works on any built page and also gives triangles.
- **Phones, scene next to text:** a sticky scene of about 24svh with the text scrolling under it keeps both visible. Hide the box entirely
  when WebGL is missing, or an empty block stays on screen.
