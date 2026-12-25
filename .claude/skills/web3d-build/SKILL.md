---
name: web3d-build
description: Technical implementation of 3D websites — stack selection (React Three Fiber / vanilla three.js / OGL / pre-rendered), Vite scaffolding, scene architecture, loading models, camera and lighting setup. Use when implementing the actual 3D web build. Part of the web3d pipeline.
---

# web3d-build — Implementation

Turns the concept + assets into a real WebGL build. Stack is chosen per project (see web3d orchestrator). Default to React Three Fiber unless a reason says otherwise.

## Scaffold (always Vite, never a single inline HTML file again)

The old 8MB single-file export was a root cause of slop. Use a real project:

```
npm create vite@latest site -- --template react   # or vanilla
npm i three @react-three/fiber @react-three/drei gsap lenis
npm i -D vite-plugin-glsl gltf-transform
```

Project shape: `src/` with `scene/` (R3F components), `shaders/` (.glsl), `lib/`, `styles/`, and `public/models/` for .glb. Keep DOM/UI and WebGL cleanly separated.

## Scene architecture (R3F)

- `<Canvas>` with `dpr={[1, 2]}` (cap pixel ratio), `gl={{ antialias: true, powerPreference: 'high-performance' }}`.
- Use `frameloop="demand"` and `invalidate()` for sites that aren't constantly animating — huge battery/perf win.
- Load models with `useGLTF` (drei) + `<Suspense>` + a real loader screen (not a fake "Unpacking..." spinner).
- Lighting: prefer an **HDRI environment** (`<Environment>`) over ad-hoc point lights — instant premium look. Add 1 key light for shadows if needed.
- Camera: deliberate FOV (35–50 for product, wider for worlds). Animate the camera along the scroll storyboard, don't just spin objects.
- Postprocessing (`@react-three/postprocessing`): bloom, DOF, chromatic aberration, vignette — used with restraint, they sell "expensive."

## Vanilla three.js (when chosen)

Same principles: `WebGLRenderer({ antialias, powerPreference })`, `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`, `PMREMGenerator` for env maps, `GLTFLoader` + `DRACOLoader`/`KTX2Loader`, render-on-demand, dispose geometries/materials/textures on teardown.

### Data-driven scenes in an app (simulators, dashboards, configurators)

- Prefer vanilla three.js when the page is an app with a few bespoke scenes. Give every scene the same small
  interface: `update(state)`, `tick(t, dt)`, `pick(ray)`, `at(id)` for labels, `cam` for framing.
- One renderer, one canvas element. Move the host element between pages; the WebGL context survives.
- Instance everything that repeats, with 2–3 paint variants per mesh so repetition does not look cloned.
- Keep an entity's position stable for life (id -> plot). Recomputing layout by index makes the world jump.
- Everything clickable in 3D needs a plain HTML route too (list, select, button).
- Cut-away interiors: sway and clamp the camera, never a full auto-rotation.
- If numbers drive the scene, write bot players and test the model in Node before building the UI.

## Patterns that separate premium from slop

- **Instancing** for any repeated object (`InstancedMesh`) — 1000s of objects, one draw call.
- **Scroll-driven camera** over object-spin. The camera is the storyteller.
- **Raycasting** for real interactivity (hover/click on 3D objects) — pointer events in R3F make this trivial.
- **A loader that earns the wait** — progress tied to actual asset load, branded, with an intentional reveal.
- **Real responsiveness** — recompute layout/camera on resize; design the mobile experience deliberately (often a lighter scene, not the desktop one shrunk).

## VERIFIABILITY RULE (highest build priority — learned by shipping a blank screen twice)

**Never ship WebGL you cannot render-test as the primary deliverable.** This sandbox has no browser engine and `*.github.io` is firewalled from the agent, so an unverified WebGL page is a coin-flip that has already come up blank twice. When you cannot open a browser:
- Default to a **deterministic static page** (HTML + CSS + `<video>`) that is guaranteed to render. Treat WebGL as an enhancement only when there's a real way to verify it (user testing in-loop, or a screenshot tool).
- **`<Environment preset="...">` (drei) fetches an HDRI from a CDN at runtime.** Do NOT use presets in self-contained builds — use a bundled local HDRI or a plain light rig. And never make a network-dependent loader the *sole* child of your only `<Suspense>`: if it hangs/CORS-fails, the entire scene never mounts → black screen.
- Always wrap the Canvas in an **error boundary** and provide a **visible non-WebGL fallback** (image/video/poster), so an asset or context failure shows content, not black.

### The safe default: video-driven page
When the brief wants motion but WebGL can't be verified, a static page driven by real `<video>` is premium AND reliable: a looping muted `playsinline` hero video, and a "reveal" via a **sticky video scrubbed by scroll** (`video.currentTime = progress * duration`, keep it paused, drive from a passive scroll listener) plus a transform zoom. No build step, no CDN, renders everywhere. This is often the right call, not a cop-out.

## Gotchas (learned the hard way — see LEARNINGS)

- **drei `<GradientTexture>` requires `stops` AND `colors` props.** Bare usage throws at runtime. Always pass both, same length.
- **Never animate `ShaderMaterial.opacity`** — it does nothing; a ShaderMaterial's alpha comes from `gl_FragColor.a`. Drive a real uniform (e.g. `uIntensity`) and read it in the fragment shader instead.
- **Beat the 500KB bundle warning:** three.js alone is ~290KB gzip. Lazy-load the `<Canvas>` (dynamic import) so first paint isn't blocked, and split vendor with `build.rollupOptions.output.manualChunks`. Acceptable to skip for a throwaway concept; fix before any paid delivery (it's in the web3d-perf gate).
- **Scroll→3D wiring that works:** a tall sticky "reveal" section + a Lenis raf loop that computes progress from `getBoundingClientRect()` into a `progressRef`, then ease that ref inside `useFrame` (never apply raw scroll — it snaps). Keep DOM content in normal flow *over* a `position:fixed` Canvas.

## When to LEAVE a visual builder (decide before you start)

Framer, Webflow and friends are the right call for most marketing sites. Three
requirements, and only these three, mean you must build it coded instead:

1. **Separate bundles per device.** A builder ships one bundle to every device.
   If the brief says the heavy desktop experience must not reach phones, the
   split has to happen at the edge, not in CSS.
2. **A true scroll lock.** Viewport-triggered effects cannot hold the viewport.
   Only a pinned, scrubbed timeline can guarantee an animation finishes before
   the next section can arrive.
3. **Ordered prefetch.** Builders give no hook for "warm the heavy sections
   below while the visitor reads the hero."

If a brief needs any of these, say so up front and rebuild coded. Do not spend
a round trying to approximate them with overrides — it reads as a workaround
and the client will feel it. Everything else (CMS, visual editing, fast
iteration) argues for staying.

## The one-build pattern (DEFAULT — replaces the two-build split)

```
veloz/
  site.config.js          # the ONLY file to edit to re-skin
  build/html.mjs          # renders the whole <body> from the config
  vite.config.js          # one entry; three.js split into its own chunk
  index.html              # <!--APP--> placeholder + font/hero preloads
  public/{a,f}/           # images (1x + @2x webp), self-hosted woff2
  src/core/{bus,reveal,lazy}.js
  src/sections/*.js       # one module per section, booted from main.js
  src/styles/*.css        # cssCodeSplit:false -> one stylesheet
```

A **user-agent split at the edge is retired.** It doubles the surface to keep
in sync, breaks QA on any device that spoofs, and buys nothing once the page is
rendered at build time. One responsive build measured better on both viewports.

- **Render the body at build time.** A Vite `transformIndexHtml` plugin calls
  `renderBody(config)` and substitutes it for `<!--APP-->`. First paint needs
  **zero JavaScript**, the copy is indexable, and one config file re-skins the
  whole template. Load the config via a `file://` URL plus a cache-buster and
  `/* @vite-ignore */`, or Vite tries to resolve the query as a bundle path and
  the build fails.
- **The emitter owns image dimensions.** An `img()` helper reads intrinsic size
  with sharp (cached), emits `width`/`height` + a 1x/2x `srcset`, and warns on a
  missing asset at build time instead of 404-ing in production.
- **One scroll bus, not N listeners.** `src/core/bus.js` keeps a single passive
  `scroll` listener and one rAF loop. IntersectionObserver switches subscribers
  on and off, geometry is measured on activation (never inside the frame), and
  the loop halts after ~8 idle frames. Per-section listeners and per-section rAF
  loops are the single biggest source of long tasks on a visual-builder page.
- **Lazy-import three.js, always.** 467 KB raw / 117 KB gzipped. Gate it behind
  `whenNear(el, () => import("./gallery.js"), "120% 0px")` so the page is
  interactive before WebGL exists.
- **Self-host fonts, latin subset only.** Parse the Google Fonts CSS2 response
  and keep only the `U+0000-00FF` block; variable families are one file each.
  Three faces came to 68 KB and removed a third-party critical-path connection.
- Lenis loads at idle behind a dynamic `import()`. Keep it off the phone path if
  the brief mentions drag — native momentum scrolling is already GPU-driven.
  Note that Lenis intercepts `window.scrollTo`, which breaks naive probes.

## The prefetch scheduler (nearest-first, then heaviest-first)

When a brief says "prioritize heavy" or "it should already be waiting for me":

1. Each section registers `{ id, el, weight, load: () => import(...), assets }`.
   `weight` is a rough cost, 1 trivial to 10 heaviest.
2. An IntersectionObserver with `rootMargin: "-45% 0px -45% 0px"` tracks the
   current section.
3. **Nearest-first**: warm N+1 and N+2 with a large priority boost (+100, +90),
   and N−1 with a smaller one, so they jump the queue.
4. **Heaviest-first**: once the neighbours are warm and `requestIdleCallback`
   fires, take the still-cold sections sorted by descending weight and warm one
   or two per idle slice.
5. One queue, hard parallel cap of 4, sorted by weight on every pump.
6. Warm images with `new Image()` + `img.decode()` inside the idle window, so no
   scroll frame pays the decode.
7. `navigator.connection`: on `saveData`, `slow-2g` or `2g`, warm N+1 only and
   skip the heaviest-first sweep entirely.

**Prove the order, don't claim it.** Throttle with CDP
`Network.emulateNetworkConditions`, add a delay in a `page.route` handler, sit
on the hero without scrolling, and log the request order. It should come out
hero → heaviest → next heaviest. Also assert that on a simulated 2g/save-data
connection only the hero image is fetched.

## content-visibility: the padding trap

`content-visibility: auto` plus `contain-intrinsic-size` is a big win on a long
page, but **`contain-intrinsic-size` reserves the CONTENT box**. Reserving a
section's measured `offsetHeight` inflates it by exactly its own vertical
padding while it is skipped, which drags every ScrollTrigger position below it.

- Set the reserve to `offsetHeight − paddingTop − paddingBottom`.
- Exempt pinned sections with a `.no-cv` class; a pin spacer and
  content-visibility do not mix. Same for any section holding a `<canvas>`:
  skipping it **mid-pin** collapses its height under the scrollbar and the page
  jumps. Give those a `--live` modifier that forces `content-visibility: visible`
  and leave every other section on `auto`.
- **Verification is mandatory**: walk the whole page in ~24 steps and diff
  `document.body.scrollHeight` at each. Spread should be single-digit pixels.
  On this project the naive version drifted 1392px; the fix brought it to 6px.

## Measuring your own layout: wait for the first paint

A bug class, not a bug. With `content-visibility: auto` the contents of a
section are skipped until it nears the viewport, and the prefetch scheduler
mounts modules *before* that — on purpose. So any module that reads
`offsetHeight`, `getBoundingClientRect()` or `getPointAtLength()` at mount reads
**zero**, and whatever it computes from that is nonsense. It fails silently and
can even look like a pass.

Route every measuring module through one helper:

```js
export function onFirstVisible(el, fn, { rootMargin = "200px" } = {}) {
  if (!el) return
  const run = () => requestAnimationFrame(() => requestAnimationFrame(fn))
  const io = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) { io.disconnect(); run(); return }
  }, { rootMargin })
  io.observe(el); return io
}
```

Two rAFs: one to un-skip, one to let it lay out. Add `if (!el.offsetHeight) return`
inside the measuring function so a mis-wiring fails loudly. Re-run on
`document.fonts.ready` and on ScrollTrigger's `refreshInit`.

**Never let CSS and JS derive "one screen" separately.** Chromium resolved
`100svh` to 611px for `min-height` and 664px for `contain-intrinsic-size` on the
same viewport — a 53px jump the moment the section painted. Drop the viewport
unit and have the module set `el.style.minHeight = innerHeight + "px"`, the same
number its fit budget uses.

## Custom drag handles over an <img>

A pointerdown on an image starts the browser's own image drag, which fires
`pointercancel` and kills your drag after **one** move. Any drag-to-compare
slider, draggable card or custom scrubber built over an `<img>` has this bug,
and a single-step test will not see it. Fix it three ways at once:
`pointer-events: none` on the image, `draggable="false"` in the markup, and
`e.preventDefault()` in `pointerdown`. `preventDefault` also eats click-focus —
call `focus({ preventScroll: true })` on the control yourself.

On touch, do not act on `pointerdown` at all, or scrolling past the section
hijacks the control. Arm on down and decide on the first move: `dy > 8 && dy > dx`
is a scroll (hands off), `dx > 6` is a drag (take it), and a pointerup that never
moved is a tap (set the value). `touch-action: pan-y` keeps the page scrolling
but does nothing to stop your handler.

## Scroll locks

To guarantee an animation completes before the next section can arrive, pin and
scrub — never guess a scroll distance and never use a timer:

```js
ScrollTrigger.create({
  trigger: section, start: "top top",
  end: () => "+=" + Math.round(innerHeight * 1.25),
  pin: inner, pinSpacing: true, anticipatePin: 1,
  scrub: 0.55, invalidateOnRefresh: true
})
```

Verify by sampling the animated value against
`nextSection.getBoundingClientRect().top` at increasing `scrollY`: the value
must reach its end state while the next section is still below the fold.

## Framer components cannot be reused in a coded build

Framer marketplace components are React modules compiled against Framer's own
runtime. There is no path to dropping one into a Vite site. If a client asks
for "those Framer buttons", say so plainly and build the interaction to the same
standard: a fill that sweeps in from whichever edge the pointer crossed, a label
that swaps upward, a few pixels of magnetic pull, all transform/clip-path, all
skipped on `(hover: none)` and `prefers-reduced-motion`.

## Never request an asset that is not there

A config field for an optional asset (a brand logo, a client photo) defaults to
`null`, and the markup emits **no element at all** until a path is set. An early
version of this build emitted eight `<img>` tags for logo files that did not
exist — 16 404s on every page load. Ship a README in the asset folder telling
the client where to drop the real files and how to point the config at them.

## Measure "fit one screen" claims

When a brief says "fit all three in one screen", measure it:
`innerHeight − stickyHeaderHeight − margin` against the rendered block height,
then step a CSS scale custom property down in 4% increments to a hard
readability floor (0.72 worked here). If it still does not fit, switch to a
scrollable fallback and log a warning naming the numbers. Then assert in a real
browser that every card's `getBoundingClientRect()` sits inside the viewport.

## Framer builds (Framer MCP) — patterns that work

When the stack is Framer (client-owned site), everything goes through `exec` programs. Learned on Veloz Studio (see LEARNINGS 2026-12-09):
- **Read before you write numbers/enums.** `api.controls.components([id])` first: external components use their own scales (0–1 vs 0–100), enums often want **variant IDs** not titles, string arrays want `{ value }` items.
- **External components:** `api.modules.lookup(url)` / `tree.installComponent(id)` → insert the returned `module:...` id. Raw catalog ids fail.
- **One template, many distinct pages:** CMS detail page + a full-width wrapper whose `fill` is bound to a colour field, and every text's `textColor` bound to an ink field. Pages under a layout template can't take `fill`/padding on the breakpoint — use the wrapper.
- **"Items of the current detail item":** list filter `{ variableId: ref(referenceVar, list), transforms: [{ name: "equals", value: ref("id", page) }] }`. Verify with `screenshot(page, { collectionItemId })`.
- **New pages need breakpoints:** `tree.createVariant(primary, id, { gesture: null, left, width: "810px" | "390px" })`, then override replicas via compound ids (`${replicaId}${nodeId}`).
- **Duplicated text presets carry responsive slots** — re-set `breakpoint.medium/small.fontSize` after `tree.duplicate`.
- **Code components:** keep a static/canvas fallback; animate transform/opacity only; respect reduced motion. Their runtime behaviour does NOT show in Framer screenshots (those use the static/export path) — **run them in the local harness** (`framer-harness/README.md`): real Chromium, preview render target, real parent padding/maxWidth/clip, every breakpoint incl. 360px, DPR 1+2, with a Framer-style `srcSet`. Whatever still can't be run there (Framer-native effects, third-party marketplace components), tell the user is unverified.
- **Never size from `<img>.naturalWidth` when the img has a `srcSet`.** Framer passes `srcSet` with `w` descriptors and no `sizes`, so the browser reports naturalWidth ≈ 100vw — size becomes viewport- and load-race-dependent (measured: an 88px car on a 430px phone). Take intrinsic size from a srcSet-free `new Image()` (or the asset's known width/height).
- **Absolute-positioned art inside a clipped section:** check `x + width ≤ content width` at the NARROWEST width of each breakpoint range (desktop starts at 1200 → content 1120 with 40px padding; phones go down to 360), not at the design width.
- **Never show the user a screenshot with stand-in images.** If a local test can't load the client's asset, get the real one first (`view_image` saves a local copy). A generated stand-in in a screenshot reads as "you replaced my asset" — it cost the user's trust on Veloz.
- **Blocked uploads:** when `create_upload_url` PUTs are blocked from the sandbox, `api.tree.assetReference(url)` imports any server-fetchable URL — including an images.weserv.nl transform of a Framer asset (crop/trim) — as a new project asset.
- **Delivery = Framer publish.** `api.publishing.publish()` → poll `status(version)` → verify the live `*.framer.app` HTML via the `exec` `fetch` (asset ids present, routes 200). Don't re-host an export elsewhere to "show effects" — a copy can only lose them.
- **Edit a code file safely:** do string replacements that must match exactly once, then compare a hash of `api.files.read(path).source` with the locally tested file. `api.files.write` refuses a no-op write (throws), so don't call it just to fetch diagnostics.
- **Prove asset properties visually** (e.g. PNG transparency: screenshot it on a black frame) instead of assuming.
- **Re-read the original brief before every revision round.** On Veloz the user had to repeat the hero spec ("car starts small, grows AS YOU SCROLL") and the composite spec ("copy it, only swap logos + fonts"). Swapping assets inside a component ≠ copying the composite: the scroll-sync choreography IS the deliverable. Extract the brief to a file and tick each clause.
- **Overrides that need a DOM element:** wrap as `<div style={{display:"contents"}} ref><Component {...props}/></div>` and act on `ref.current.firstElementChild` — no layout change (works inside 1fr grids / flex). Export each override as `export function withX(Component)`; factory exports (`export const withX = make(...)`) are NOT detected by Framer.
- **External components that can't be made local** (`makeExternalComponentLocal` → "cannot be made local"): fetch the published HTML via `exec` `fetch`, read the component's real DOM, and enhance it from an override (inject SVG `<defs>`, set `filter`/`clip-path` attributes React doesn't own). Watch with a MutationObserver incl. `attributeFilter:["viewBox"]` — components often render at a default size first, then re-measure; a rig built on the first render goes stale (seen: clipped filter region).
- **Liquid/water look on SVG:** slide a horizontally periodic displacement map (`feImage` data-URL canvas, 1px per unit, width = filter width + one period, slide `x` by `t % period`) into `feDisplacementMap`. `feTile` left un-displaced bands in Chromium — don't use it. Clip-path is applied after the filter: use it to keep edges you don't want wobbling straight. Pattern file: `framer-harness/overrides/LiquidWater.tsx`.
- **Cross-component sync (line reaches dot → words appear):** have the driver dispatch a `CustomEvent` on window + keep the last state on `window.__x`; text overrides subscribe. Reveal must reverse on scroll-up. Pattern: `framer-harness/overrides/PathReveal.tsx`.
- **Cursor-proximity cards:** window `pointermove`, distance to card rect → smoothstep 0..1 within ~140px, rAF lerp, tilt ≤6° + lift ≤10px + soft-light glare; skip on `(hover:none)` and reduced motion. Pattern: `framer-harness/overrides/GlassReact.tsx`.
- **Framer API formats (cost a retry each):** insert instances with `{ component: "<module id>" }` (not `componentIdentifier`); `boxShadows` takes CSS strings; code-component font controls take `{ fontSelector: "GF;Space Grotesk-500", fontSize: 13, letterSpacing: [0.1,"em"], lineHeight: [1.2,"em"] }`; text nodes take `fontName`; shrinking an array control merges by index — set `[]` first, then the new array; `tree.duplicate` returns the copy at the source's parent (move it after) and duplicates of a node in a loop land in reverse order.
- **Parallax with distinct speeds per section** goes on each section's header/copy group (`parallaxEffect:{speed}`), never on sticky nodes, scroll-synced/measured nodes, or nodes that already have a scroll `styleTransformEffect` (transforms fight).
- Do a responsive pass on Tablet/Phone replicas for every new section before calling it done (horizontal headers → vertical, grids → fewer columns, pixel-positioned code-component props re-set per breakpoint).

## three.js plane orientation — the silent empty-scene bug

Hanging images on walls (a corridor, a room, a tunnel) is the most common
"nothing renders, no error" failure. A `PlaneGeometry`'s normal is `+Z`, and
`rotation.y` maps it to `(sin y, 0, cos y)`.

```js
// Ring corridor: outer wall at radius R (BackSide), inner wall at RIN.
// Outer print must look INWARD  -> y = -angle - Math.PI / 2
// Inner print must look OUTWARD -> y =  Math.PI / 2 - angle
group.rotation.y = wall === "outer" ? -angle - Math.PI / 2 : Math.PI / 2 - angle;
```

Get it backwards and every print is backface-culled: the meshes are in the
scene graph, the textures decode, nothing throws, and the corridor is empty.

**Diagnosis order (cheapest first):**
1. Project each mesh's world position to screen coords. Valid `sx/sy` but
   nothing drawn rules out position and frustum.
2. Force every material to a flat red `MeshBasicMaterial`. If they appear, it
   is the texture or the material; if they still do not, it is orientation or
   culling.
3. Only then look at lights, fog range and near/far planes.

Two more rules from the same build:
- **Cap print width AND height, derive the other from the aspect.** A 560×306
  landscape shot at a fixed height became 3.66 units wide and overlapped its
  neighbours.
- **End a walk while content is still ahead of the camera.** Split the lead-in
  and lead-out (e.g. `LEAD_IN 0.55`, `LEAD_OUT -0.18`) so the section unpins
  before the camera reaches bare wall and the page scrolls on normally. Verify
  by counting items in frame at five points across the walk: never zero.

## Placeholders must not render as claims

A resellable template ships with the owner's numbers missing. Never print the
placeholder.

- The renderer **skips** any stat whose value is blank or zero, so an unfilled
  template cannot advertise "0.0 Rating" or "0% Return rate".
- A form with an empty `endpoint` renders a visible warning and **refuses to
  claim it sent anything**.
- A missing portrait falls back to a monogram rather than a broken image.
- Say plainly in the handover which copy, prices, names and photographs are
  placeholders. Stock photographs of real strangers cannot stay on a page that
  presents them as named customers.

## Don't

- Don't fake 3D with CSS transforms and call it a 3D site.
- Don't autoplay multiple heavy videos as a substitute for a scene.
- Don't ship without disposing resources / without a WebGL-unavailable fallback.

Hands the signature moment to `web3d-shaders`, motion to `web3d-motion`, and must clear `web3d-perf`.

## Working in Framer via MCP (hard-won rules)

When the project lives in Framer and the client supplies component URLs, the client is
naming an artefact, not describing a capability. Install and insert *their* component.
Building your own equivalent reads as ignoring them no matter how good it is.

**Breakpoint replicas own their own visibility.** `tree.patch(id, {visible})` on the
primary does not reach the Tablet/Phone replicas. Write every breakpoint explicitly
(`tree.get(`${replicaPrefix}${id}`)`) and diff before/after per breakpoint. A component
that looks plugged in on desktop and missing on the client's phone is this, every time.

**Install before insert.** `await tree.installComponent("module:.../X.js:default")`
returns the writable identifier to pass as `component`.

**Enum controls take variant IDs, not labels.** `$control__variant: "Closed"` fails with
`Expected one of aV6n5FxK6, KpaWIU4si`. The error names them — use it.

**Array controls patch sparsely.** Writing 5 rows over a 6-row default leaves row 6.
Always write the array at full length.

**A one-control component is not uneditable.** Its real content controls are usually one
or two nested components deeper. `makeExternalComponentLocal` each level and list
`$control__*` before telling the client whether their copy can go in.

**Audit a marketplace component's runtime network calls.** One supplied gallery pulled
three.js from a third-party CDN at load; where that host is slow or blocked it renders a
silent black void with its DOM fallback stuck at `visibility:hidden`. Extra blocking
third-party weight plus no graceful degradation — disclose it before shipping.

**Never pin the same element twice.** If a scroll driver hand-pins with `translate3d`,
it must stand down where the browser already pins:
`getComputedStyle(el).position === "sticky"`. Two pins add; the element slides off screen
and nothing errors. Tell: the element's document position climbs with scroll instead of
holding constant.

### Verifying Framer work

`api.tree.screenshot` renders static markup — a 3D/canvas component screenshots blank and
no scroll-driven state has fired. It cannot distinguish "broken" from "not yet animated".

Verify on the **published** site: allowlist the project's `*.framer.app` domain and drive
it with Playwright. Resolve elements by laid-out geometry, never `getElementById` —
Framer ships one copy per breakpoint and deduplicates ids (`vz-corridor` -> `vz-corridor-1`):

```js
const live = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
const el = [...document.querySelectorAll('#' + id)].find(live)
```

Assert **transitions, not snapshots**. "Words appear on scroll" is two measurements —
opacity 0 at load, opacity 1 once in view. A single sample cannot tell a correct reveal
from copy that was simply always there, which is usually the exact complaint.

## Simulations and games (learned on the Webber simulator)
- Keep the engine free of browser code and test it with scripted players: naive, average, good. Tune the average one to published data.
- Run a seeded random search over the player's levers. Fail the test if a model cannot be won, or is won by one slider at its end.
- Feed scenes a small generic state (flow, blockage, cash) so that one diorama can serve several modes.
- When one canvas moves between layouts, resize the renderer before picking the camera framing.
- **Progress as a place:** change the kind of place at each step (room, office, campus), show missing parts as empty plots, and let labels push
  each other apart in screen space. Rebuild a mesh only when its size step changes, and animate it up from the ground.
- **Free text input:** write 40 phrases a normal person would type first, then the rules. Keep a clear "no rule yet" answer that logs the request.
- **Importing user notes:** parse in the browser, never turn unknown into zero, show the source line, let every value be corrected, and assert in
  a test that no outside request is made.
- **Saves:** keep one real save per released version and open them all before each release.
- **Balance budget:** decide the total effect of a release before splitting it between features. Then print the top options per row and look for one
  that always wins.
- **New strategy, new bot:** no feature that can be repeated for profit ships before a scripted player has abused it. A one-off cost with a
  permanent benefit is the usual cheat. Give bots the obvious survival moves (cut costs) before quoting survival numbers.
- **Choice games:** run a "longest answer" player and a "shortest answer" player. Both should score near chance.
- **Dialogs:** focus the heading, not the first answer. A focus ring reads as a recommendation.
- **AI in a page:** test with a stand-in that returns markup, garbage and a rate limit. Clamp every number and give the user's text back on failure.
- **Fair comparisons:** give every scripted player the same help, seeds and start before saying one strategy beats another.
- **Class names:** `grep` the stylesheet before adding one. Take a screenshot of the front page after any CSS change, even if you did not touch it.
- **Dialogs and toasts:** keep one permanent reference to the toast element. A dialog that redraws with `innerHTML` destroys whatever was moved into it.
- **Resize:** work out the camera distance again when the canvas changes shape, not only when the scene changes.
- **Money pictures (Sankey):** one scale for all bands, kept money first, stripes when savings pay, a table with the same numbers, and a line on what is not counted. In narrow containers, draw in a narrower `viewBox` so the text does not shrink.
