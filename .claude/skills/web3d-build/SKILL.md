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
- Do a responsive pass on Tablet/Phone replicas for every new section before calling it done (horizontal headers → vertical, grids → fewer columns, pixel-positioned code-component props re-set per breakpoint).

## Don't

- Don't fake 3D with CSS transforms and call it a 3D site.
- Don't autoplay multiple heavy videos as a substitute for a scene.
- Don't ship without disposing resources / without a WebGL-unavailable fallback.

Hands the signature moment to `web3d-shaders`, motion to `web3d-motion`, and must clear `web3d-perf`.
