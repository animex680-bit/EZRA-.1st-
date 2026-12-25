# web3d — LEARNINGS (append-only evolution log)

This file is the memory of the pipeline. Read it at the start of every 3D web project; append to it at the end. Recurring lessons get promoted into the SKILL.md files (that's the evolution). See `web3d-evolve`.

---

## 2026-05-30 — Pipeline founding / diagnosis of past work
- Context: prior output ("Tala" pages) was diagnosed as slop and the web3d pipeline was created to replace the old "single CSS-transform HTML file + push a link" habit.
- Worked: clean deploy + live-link delivery habit (keep this).
- Failed / avoid (root causes of slop):
  - Fake 3D via CSS `perspective`/`translate3d` instead of real WebGL.
  - Zero custom shaders (the missing moat).
  - No concept / no signature moment — "tiles that move" is not an idea.
  - Procedural placeholder assets, no art direction.
  - Anti-performance: one 8MB HTML file with 4 autoplaying videos.
  - Multiple competing rAF loops instead of one motion system.
  - Output recognizably AI/tool-generated (bundler export).
- Tooling baseline: free/OSS web stack (three / R3F / GSAP / Lenis / Vite) + Meshy (AI base meshes) + Blender (hub) + UE5 (cinematics/baking only — no live web deploy).
- SKILL EDITS made from this project: created web3d, web3d-concept, web3d-assets, web3d-build, web3d-shaders, web3d-motion, web3d-perf, web3d-business, web3d-evolve.

---

## 2026-05-30 — Aluminium Windows Cape Town (unsolicited concept piece / outbound)
- Stack: React Three Fiber + drei + Lenis (default). Why: first real RTF run; fit the default profile.
- Concept / signature moment: "We frame the light." Signature = scroll-driven aluminium STACKING DOOR whose 4 leaves slide open over a 220vh sticky reveal, dissolving the wall to a Cape Town vista with god-rays flooding in. Honest fit: regional building-products SMB = ~$2–6k client, but ideal web3d-business outbound target ("money + weak digital"); concept doubles as portfolio.
- Worked:
  - Custom GLSL **glass shader** (fresnel rim + tint + moving sheen) — exactly the "moat" the pipeline demands; cheap and mobile-safe.
  - **God-ray** additive shader gated by an `uIntensity` uniform tied to door progress (light floods as it opens).
  - Scroll→progress via a tall sticky "reveal" section + Lenis raf loop writing to a `progressRef`, eased in `useFrame` (no linear snapping). Clean separation of DOM content over a fixed Canvas.
  - `prefers-reduced-motion`: skips Lenis and opens the door immediately. Built in from the start (per web3d-motion), not bolted on.
  - Vite build succeeded first try after 2 fixes.
- Failed / avoid (caught in review, fixed before ship):
  - drei `<GradientTexture>` REQUIRES `stops` + `colors` props — bare usage throws at runtime. ALWAYS pass both.
  - Setting `.opacity` on a `ShaderMaterial` does NOTHING — alpha comes from the fragment shader. Animate a real uniform instead.
  - Had duplicate/overwritten leaf-position assignment in the loop — sloppy, simplified.
  - **Perf gate flag:** single JS bundle 1,045KB (293KB gzip) — three.js is the bulk. Over the 500KB warning. NEXT TIME: manualChunks to split three/vendor, and lazy-load the Canvas so first paint isn't blocked. (Acceptable for a concept; would fix before a paid delivery.)
- Constraint reconfirmed: sandbox cannot render-test WebGL (no browser engine) and `*.github.io` is firewalled from the agent side — so visual verification is the user's, every time. Deploy verified via GitHub API + local static smoke test (HTTP 200 + node --check on the bundle).
- Business: no quote yet (outbound concept). Intended play: DM the live link as proof. Quoted/landed: n/a.
- SKILL EDITS made from this project:
  - web3d-build: add explicit rules — drei GradientTexture needs stops+colors; never animate ShaderMaterial.opacity (use a uniform); lazy-load Canvas + manualChunks to beat the 500KB bundle warning.

## 2026-05-30 (b) — AluCape vista upgrade (real Cape Town backdrop)
- Goal: replace the placeholder gradient behind the door with a real Cape Town vista.
- BLOCKER discovered: sandbox network allowlist blocks ALL the usual CC0 photo/HDRI hosts — upload.wikimedia.org, images.unsplash.com, commons.wikimedia.org, dl.polyhaven.org all return 403. Only raw.githubusercontent.com (301/reachable). So "download a free photo" is NOT available in-sandbox.
- Decision: built a **procedural Cape Town vista shader** instead (Vista.jsx) — sunset sky + sun glow, Table Mountain flat-top silhouette with Devil's Peak + Lion's Head, atmospheric haze, shimmering waterline, film grain + vignette; warms/brightens via `uReveal` tied to door progress. Cost: +1.3KB (vs a multi-hundred-KB photo). Original, instant, on-brand, no licensing.
- Worked: procedural backdrop is a strong default when assets can't be fetched; doubles as more "moat." Reused the same eased-uniform pattern (uReveal lerp in useFrame).
- Caveat: a hand-tuned silhouette in GLSL is approximate — needs the user's eyes to judge if Table Mountain reads correctly (can't render here). If they want photoreal, they must supply an image file directly (I can base64/import it) since I can't fetch one.
- SKILL EDITS made from this project (b):
  - web3d-assets: document the sandbox asset-host block + "procedural backdrop as fallback" pattern, and that user-supplied image files are the path to photoreal here.

## 2026-05-30 (c) — CRITICAL: shipped a blank WebGL screen, twice. Pivoted to video.
- What happened: user reported "don't see anything" on the live R3F page. I had shipped TWO WebGL versions I could never render-test (no browser engine in sandbox + github.io firewalled from agent side). Almost certainly blank.
- ROOT CAUSE (high confidence): `<Environment preset="sunset" />` (drei) **fetches an HDRI from a CDN at runtime** and was inside the SAME `<Suspense>` as the whole scene. If that fetch is slow/blocked/CORS-fails in the user's browser, NOTHING in the Suspense mounts → black screen. There was also no error boundary and no non-WebGL fallback actually visible.
- THE REAL LESSON (promote hard): **Never ship WebGL I cannot render-test as the primary deliverable.** When I can't open a browser, an unverifiable WebGL page is a coin-flip. Default to something that renders deterministically (static HTML + `<video>`), and treat WebGL as an enhancement only when there's a way to verify it.
- Additional rules learned:
  - drei `<Environment preset=...>` = runtime CDN fetch. For self-contained/offline-safe builds, DON'T use presets; use a bundled local HDRI or a plain lighting rig. Never put a network-dependent loader as the sole child of the only Suspense.
  - Always include a VISIBLE fallback + an error boundary around the Canvas, so a WebGL/asset failure shows content, not black.
- THE FIX SHIPPED: rebuilt /alucape/ as a dependency-free static page (no build step, no WebGL, no CDN except Google Fonts) driven by the user's TWO real aluminium animation videos (H.264, 8s, ~1MB each): hero = looping bg video; reveal = sticky video scrubbed by scroll (currentTime tied to scroll progress) + zoom-out. This WILL render.
- Videos provided by user are ideal: H.264/avc1, web-ready, no transcode needed.
- SKILL EDITS made (c): web3d-build — add the "don't ship unverifiable WebGL / Environment preset = network fetch / always have visible fallback+error boundary" rules, and a "video-driven page" as the safe default when WebGL can't be verified.

## 2026-05-30 (d) — Feedback: "bland". Direction crystallized into a real motion language.
- User feedback verbatim intent: the procedural topography (Table Mountain shader) AND the text animations were **bland/"blend"**. Plain fade-up reveals are not enough. Static anything reads as cheap.
- The vision the user actually wants (this is now a core anti-slop standard — promote to web3d-motion):
  1. **Scroll CREATES the words.** As you scroll and text is about to appear, the characters should look like they're being *generated and arranging themselves in sync with the scroll* — scrubbed letter-by-letter, not a one-shot transition. Scroll back = they un-create. The scroll position IS the timeline.
  2. **Scroll drives the video, you don't travel.** Pinned stage (sticky): scrolling scrubs the video forward; stop scrolling = video freezes; scroll up = plays backward. The viewport doesn't "go down" — the scroll is a scrubber, not a translator. (Sticky + tall track + currentTime scrub; lerp for glide.)
  3. **Seamless section blips — NO hard edges.** When the video ends you don't hit a boundary; you slip into another section. Continuous background, crossfades, no visible dividers between sections. "Feels like a blip / a transition without a seam."
  4. **Tiles are never stagnant.** Every tile (word or video) perpetually drifts — up/down, some left/right — slightly, smoothly (never violent). On cursor proximity tiles REACT: mostly evade, but some are drawn toward the cursor. Living, physical, playful.
  5. **Typography must be super aesthetic.** Bland system-ish type kills it. Use a characterful, editorial pairing and treat type as the hero.
- Implementation decision: deliver ALL of this in plain DOM/CSS/JS + scrubbed `<video>` (no WebGL) — keeps it within the verifiability rule (renders deterministically) while being far from bland.
- SKILL EDITS made (d): web3d-motion — add "scroll-creates-the-words" scrubbed text assembly, scroll-as-scrubber pinned video, seamless/edgeless section transitions, and perpetual + cursor-reactive (evade/attract) tiles as required techniques; web3d (orchestrator) anti-slop bar — add "no stagnant tiles" and "no hard section edges".

## 2026-05-30 (e) — Feedback round 2: text legibility, circle-blip transition, money-skill, longer page, snake line, spiral case-studies, RESOLUTION + ASK rules
- WINS: scrubbed video (1), scroll-built words (2), cursor-reactive tiles (3) all landed. Text *animation* good.
- FIX — text PLACEMENT: chars settle into positions that are hard to read ("weird since I can read them" = the in-between/settled layout is awkward). Lesson: the scatter is for the *journey*; the SETTLED state must be a clean, perfectly-legible baseline (no leftover rotation/offset). Animate FROM scatter TO a crisp typographic rest. Don't leave residual transform at p=1.
- NEW MECHANICS REQUESTED:
  - **Circle-blip transition** between video 1 → video 2: screen goes dark, then a small circle grows (iris/clip-path circle reveal) exposing the 2nd video that the darkness was hiding. Use it as the section-to-section reveal.
  - **All buttons reactive + glow** (hover/pointer-proximity glow, magnetic).
  - **Longer page** overall.
  - **Snake/worm line** in section 3: a long, 3–5cm-wide ribbon that slithers across/between tiles, color blends with bg (low distraction), and renders UNDER tiles/buttons (z below them), over the bg.
  - **Spiral case-study gallery**: photos/videos arranged in a downward near-spiral (like the start of inspiration_6.mp4). Tap a tile → it plays AND shows the project COST + why it's a fit for that customer (a recommendation/case-study card). This is the money/business mechanic — pulled from web3d-business: concrete case studies w/ price + fit = what converts.
  - Apply **web3d-business** thinking to the page itself: proof, case studies w/ price, clear CTA path.
- RESOLUTION RULE (now permanent in web3d-assets): never stretch low-res (<1080p) video; small footage → small tiles at native size only; fullscreen/stretch needs 2K+ source; if missing, ASK.
- ASK-FOR-ASSETS RULE (now permanent): proactively ask the user for assets at correct resolution with a precise spec; never silently stretch or fake-final a placeholder.
- inspiration_6.mp4: 1200px, 22s — reference for the spiral gallery look. (Reference only; not used as site footage — also <2K so wouldn't be stretched anyway.)
- No ffmpeg/ffprobe in sandbox — cannot transcode/resize video here; depend on user-supplied correctly-sized assets.
- SKILL EDITS made (e): web3d-assets — added RESOLUTION RULE + ASK-FOR-ASSETS RULE; web3d-motion — add circle-blip (iris) transition, reactive+glowing magnetic buttons, snake-ribbon-under-tiles, spiral case-study gallery w/ price+fit card; settled-text-must-be-clean rule.

## 2026-05-31 (f) — Real footage wired in
- User supplied ~11 real clips. Probed: ALL low-res (1024x768 or IG-reel sized), NONE 2K+. Per resolution rule: nothing stretched fullscreen; hero/reveal framed in a window, projects in small tiles. inspiration_6.mp4 + 7240a738 = spiral references only.
- Spiral gallery now 8 distinct real projects. Prices = ESTIMATED RANGES ("Est. R Xk-Yk"), clearly marked — real numbers unavailable and IG/site are firewalled (403) from sandbox. Honesty rule: never present invented figures as real; labelled estimates + asked user for actuals.
- Perf debt (TODO before any real delivery): ~48MB total media across 10 clips, 8 video pins all created up-front. Add preload=none / lazy attach for offscreen pins; still need a real 2K hero to ever do a fullscreen stretch.
- No ffmpeg/ffprobe in sandbox: cannot transcode/resize; fully dependent on user-supplied correctly-sized assets. Reinforces ASK-FOR-ASSETS rule.
- SKILL EDITS made (f): none to craft skills (wiring + assets round only).

## 2026-06-12 — Website Building 3.0: creator research + the wb3 system built
- Task: research the top 3D-website personal brands (14 creators, 50/50 IG/YouTube, last 1–2 months) and build an adaptive website-creation system from the data. Output: `website-building-3.0/` package (intended for its own repo "Website-building-3.0" — creation blocked: GitHub App token 403 on create_repository; needs the app installed on a user-created repo).
- Key research findings (full evidence in website-building-3.0/research/):
  - The consensus process spine across all top creators matches our pipeline (reference → tokens → Blender bake → scroll spine → signature shader → perf gate → ship → productize). Validation, not revolution.
  - NEW: tokens-before-generation (Oliur/Relume, Figma MCP) is the documented fix for AI-generic output; 2–3 directed revision rounds is the verified norm; direction specificity is the quality lever.
  - 2026 shader meta is shifting GLSL → TSL/WebGPU (r183, Safari 26); never write r18x APIs from memory (Greenheck built a Claude skill precisely for this).
  - Business: at the client tier, an Awwwards SOTD beats 100K followers; the "AI pipeline + real WebGL" lane is nearly unoccupied and validated at the top (Revelium: Claude Code + Cursor + Codex over three.js/SDF for Prada/Meta).
- New system pieces: wb3 orchestrator skill, wb3-research / wb3-assets / wb3-adapt skills, 4 agents (logic-check QA gate, conversion-critic, asset-scout, trend-scout), ADAPT.md rejection-rewrites-the-rules protocol + FEEDBACK_LOG.md + taste profile.
- SKILL EDITS made from this research: web3d-build (tokens-before-generation, debug-UI-day-one, TSL/WebGPU policy), web3d-shaders (TSL shift + no-APIs-from-memory), web3d-business (productization flywheel, awards-beat-followers, unoccupied-lane positioning), wb3 (revision-rounds doctrine). Edits made in the website-building-3.0 package copies — that package is the go-forward pipeline.

## 2026-12-09 — Veloz Studio (Framer, via Framer MCP): full hero→booking rebuild of a client-owned Framer site
- Stack: **Framer** (not Vite/R3F). Reason: the client's site already lives in Framer and they edit it themselves; CMS, hosting and forms are Framer-native. Built entirely through the Framer MCP `exec` programs + Framer code components (React/TSX). No WebGL — all motion is DOM/CSS/SVG + Framer effects, which keeps it within the verifiability rule (Framer screenshots render real output).
- Shipped: hero intro (ribbon pre-drawn 50% then completes; before/after slider grows 30%→100% width, 280→590px), scroll-drawn path with 4 dots revealing step words, marques logo grid with 1s-dwell "everyone moves" override, metric counters that replay + scroll-scrubbed fill bars, 8 "pattern-interrupt" bands (ticker / shutter / blip), an iceberg diagram (what's under a detail), a CMS-driven Accordion Gallery → per-category mini pages (/garage/:category, page colour bound to the category's car colour, filtered car lists), Testimonial Reveal cards bound to the existing CMS, and a Runaround text-wrap section (transparent car + planet fly in and stay; text wraps their alpha) with the booking form directly below.
- WORKED:
  - **Bind colour to CMS** for per-item pages: a full-width wrapper `fill = ref(colorVar, page)` + every text `textColor = ref(inkVar, page)` gives each category a distinct, non-generic page from ONE template. (Page breakpoints under a layout template can't take `fill`; put it on a wrapper.)
  - **Filtering a list to the current detail item**: `collectionList.filters = [{ variableId: ref(refVar, list), transforms: [{ name: "equals", value: ref("id", page) }] }]` — reads back as `<collectionId>-id`, and the screenshot with `collectionItemId` confirmed it.
  - **Linking an external component's item to a CMS detail page**: link control `{ href: "/garage/:<collectionId>", collectionItem: "<itemId>" }` (stored back as the slug).
  - **Proving transparency of a cut-out PNG without pixel access**: place it on a black test frame and screenshot. (Script `fetch` can't read blobs/arrayBuffers; the sandbox can't reach framerusercontent.com.) The user explicitly required "no BG at all" for the car — this check is how to prove it rather than assume.
  - Adding entrance motion to a third-party code component: compute layout at the FINAL positions and animate only `transform/opacity` from an offset, via IntersectionObserver, so nothing reflows when items land; skip on canvas/static/reduced-motion.
- MISTAKES / GOTCHAS (cost a retry each):
  - External component numeric controls have their own scales — Accordion `overlayStrength`/`dimStrength` are 0–1, I sent 35/20. **Always read `api.controls.components([...])` defaults before setting numbers.**
  - Enum controls on external canvas components want **variant IDs**, not titles ("Desktop Default" rejected; `dsjWa5cdr` accepted).
  - Array-of-string controls want `{ value }` items, not bare strings.
  - Duplicating a text style preset copies its responsive `breakpoint` slots — a 30px card preset inherited 60px/40px tablet/phone sizes. Patch `breakpoint.<slot>.fontSize` after duplicating.
  - Stack `gap` is rejected with `space-between`; `1fr` width is rejected on a `sticky` child.
  - Code components that only lay out in canvas/preview (`RenderTarget`) render a static fallback in screenshots — their real behaviour (scroll draw, dwell, wrap, fly-in) is **not verifiable here**; say so to the user, don't claim it.
  - Collection-bound text triggers false-positive contrast warnings (linter samples placeholder blue); verify with a `collectionItemId` screenshot instead.
- Honesty items reported to user: placeholder inventory/specs ("Price on request"), the planet is my own SVG, the booking form has no submission destination yet (the original contact form didn't either — needs the owner's email), edits were made on the `main` branch of the Framer project.
- SKILL EDITS made: web3d (orchestrator) — Framer added as a legitimate stack for client-owned/CMS sites; web3d-build — new "Framer builds (Framer MCP)" section with the patterns/gotchas above; web3d-motion — Framer-native equivalents of the required techniques + "pattern-interrupt band" and "entrance-then-stay" rules.

## 2026-12-09 (b) — Veloz Studio follow-up: real planet, runtime verification, Runaround sizing bug
- User feedback (hard): (1) "you used your own planet instead of the one in the component" → found it in the Runaround component's own marketplace preview image, cut it out (weserv trim via `tree.assetReference`), proved transparency, swapped it in on all breakpoints. (2) A local test screenshot showed a GENERATED stand-in car → user believed I'd removed their car. The Framer car was never touched, but showing stand-ins was the mistake. Rule encoded: never show screenshots containing stand-in assets; use the client's real files in tests.
- "Will the animations come to life once published/exported?" — answered with evidence, not reassurance: built a local Playwright harness (mock `framer` module, preview render target) and ran every custom code component in real Chromium: ribbon draw, hero grow + slider drag, path draw + dots, counters (incl. replay), fill bars, ticker/blip/shutter, logo dwell, Runaround fly-in + wrap. Not runnable here: Framer-native effects and third-party marketplace components (Iceberg, Accordion, Testimonial Reveal) — reported as unverified. Third-party "HTML export" tools are not guaranteed to keep code components; Framer publish is the supported path.
- REAL BUG found only by the harness: Runaround (DynamicTextWrap) took image size from the visible `<img>`'s naturalWidth; with Framer's `srcSet` (w descriptors, no `sizes`) that is ≈100vw and raced a second, correct writer → car 88px on a 430px phone, 235px on a 2x 810px tablet. Fixed: size only from the srcSet-free Image(), fallback on error. Verified 36 cases (8–9 widths × DPR 1/2 × with/without srcSet) deterministic, 0px clipped.
- Also fixed: desktop car clipped 79px at 1200–1279px widths (x 560 → 440); phone car would clip on 360px phones (scale 0.205 → 0.185, planet x 190 → 160); `minRunWidth` 16px → `lineHeight*2.8` so lone words don't get dropped into slivers beside the car.
- Correction to entry (a): the planet is no longer my SVG; it is the component's own planet asset.
- SKILL EDITS made: web3d-build — harness kit added (`framer-harness/`: mock framer module, page + measure examples, README); Framer section gains srcSet/naturalWidth rule, narrowest-width clipping check, no-stand-in-screenshots rule, weserv+assetReference upload workaround, safe code-file edit + hash verification.
- DELIVERY (Framer): when the user asked to "export to Vercel/Cloudflare/localhost to see all effects", the right move was `api.publishing.publish()` to the project's free `*.framer.app` URL — the only target that runs Framer-native effects + marketplace components + code components together; an export/copy can only lose effects. Poll `publishing.status(versionId)` until `ready`, then verify the live HTML from the Framer `exec` `fetch` (the sandbox can't reach framer.app, Framer's worker can): check asset ids, routes (e.g. /garage/*) return 200, and effect initial states (per-word spans with blur/translate) are in the markup.

## 2026-12-09 (c) — Veloz Studio round 3: brief re-read, composite rebuild, 3D-Rotate services, LiquidGlass pricing, liquid iceberg
- User feedback (hard): "you missed the whole plot" on section 3 (I had only swapped logos inside the Brand-Logo component; the composite's scroll-sync was the point), section 2 words weren't tied to the line hitting each dot, the hero car must grow WITH SCROLL (my version grew on a timer), "remove the small AI text", "don't create images — use the Veloz ones".
- Shipped: hero growth driven by scroll (rAF lerp toward scroll progress, height reserved so no reflow); AnimatedPath dispatches `vz-path-dots` → PathReveal overrides reveal small/big words exactly at each dot (reversible) + per-word parallax; Marques rebuilt as a native scroll-sync showcase (sticky logo card + 8 names, active name by centre line, 1s dwell lift); services = 3D-Rotate component with the 6 Veloz CMS service images + scroll-in copy (index / Archivo title / CMS summary); pricing = LiquidGlass Pricing made local, real prices (49/149/399, SUV/Truck tiers as features, yearly −10%), site fonts, "Most popular" on Ceramic (as in the original data), cursor-proximity override; iceberg = liquid displacement override (component couldn't be made local); 8 filler eyebrows/instructions removed; parallax at 10 distinct speeds; published e273a57c1 and verified live HTML + that every override ships in the bundle.
- WORKED: harness-first for every override (glass: proximity/neighbour/reset/no layout change; liquid: no seams after removing feTile, resize rebuild, reduced-motion path); djb2 hash equality between harness file and Framer file; reading the published HTML to learn a third-party component's DOM.
- MISTAKES: first liquid version used feTile (bands without displacement) and missed the post-mount viewBox change (clipped filter) — both caught only because I screenshotted the real Framer render after the harness. Patching an array control to a shorter array silently kept the old last item.
- Not verifiable here (reported to user): the live site in a real browser (sandbox can't reach framer.app), Framer-native parallax/scroll effects, 3D-Rotate's own animation, real-device FPS of the SVG displacement filter.
- SKILL EDITS made: web3d-build Framer section — brief re-read rule, display:contents override wrapper + export-function detection, enhancing non-localizable components via DOM, liquid SVG recipe, CustomEvent sync, cursor-proximity recipe, API formats, parallax placement rule; framer-harness/overrides/ gains GlassReact, LiquidWater, PathReveal, MarqueSync as reusable patterns.

## 2026-12-10 — Veloz Studio, round 4: Framer → coded two-build rebuild

### Why we left Framer
The client's #1 priority was "no lag, no drag at all", with predictive loading
("if I spend five minutes on the hero, the sections below should already be
finished and waiting") and a scroll-LOCKED hero. None of those three are
reachable in Framer: it ships one bundle to every device, its effects are
viewport-triggered rather than pinned-scrub, and there is no hook for an
idle-time prefetch scheduler. Framer is right up to the point where the
performance contract becomes the deliverable. **Rule: when a brief makes
device-split bundles, true pinning, or prefetch ordering a requirement, that
is the signal to leave a visual builder, not a reason to fight it.**

### contain-intrinsic-size reserves the CONTENT box
`content-visibility: auto` on sections is a large win, but
`contain-intrinsic-size: auto <h>` specifies the **content** box. Reserving
the measured `offsetHeight` therefore inflates each skipped section by exactly
its own vertical padding. On this build that drifted the document height by
1392px over a full scroll pass, dragging every ScrollTrigger position below it.
Setting the reserve to `offsetHeight − paddingTop − paddingBottom` cut the
drift to 6px desktop / 4px mobile. The observed per-section deltas matched the
padding to the pixel (services 216 = 2×12vh, book 234 = 2×13vh), which is how
the cause was identified. **Always verify by walking the whole page and
diffing `document.body.scrollHeight` at each step; a scroll-animated page with
content-visibility and no such check is silently mis-positioned.**

### A pin IS the scroll lock
"The animation has not finished before the next section arrives" does not need
a scroll-distance guess or a timer. Pin the section and scrub the animation
across the pin: the viewport physically cannot advance until the scrub
completes. Verified by sampling car scale against `#next.getBoundingClientRect().top`
at increasing scrollY — the scale reached 1 while the next section was still
below the fold.

### Scheduler: nearest-first, then heaviest-first
Two phases beat one. Warm N+1 and N+2 (what the visitor is about to hit) with a
large priority boost, then, once those settle and the main thread goes idle,
sweep everything still cold in descending weight order. A weight-sorted queue
with a hard parallel cap (4) is all it takes. Proven under CDP throttling: the
request order came out hero → services(6 images) → gallery(6) → runaround(1) →
testimonials(4), i.e. heaviest first. Decode with `img.decode()` inside the idle
window so no scroll frame pays the decode. Honour `saveData`/2g by warming only
the hero — verified: 1 image instead of 18.

### Mobile means no smooth-scroll library
The biggest single source of "drag" on phones is wrapping native momentum
scrolling in JS. Native scrolling is already GPU-driven on iOS and Android.
Load Lenis behind a dynamic `import()` on the desktop path only; the mobile
bundle then never fetches it (confirmed: no lenis entry in the mobile
`performance.getEntriesByType("resource")` list).

### Build-time markup from the config file
Generating the HTML from `site.config.js` through a Vite `transformIndexHtml`
plugin gives all three things at once: real copy in the served HTML (fast first
paint, indexable), one file to re-skin the template, and no duplication between
the desktop and mobile markup beyond the layout differences. Load the config
through a `file://` URL with a cache-buster and `/* @vite-ignore */`, otherwise
Vite tries to resolve the query string as a bundle path and the build fails.

### Framer marketplace components do not transfer to a coded build
They are React modules compiled against Framer's own runtime. There is no way
to drop one into a Vite site. When a client asks for "Framer's buttons" in a
coded build, say so plainly and build the interaction to the same standard
instead — sweep fill keyed to the pointer's entry side, label swap, small
magnetic pull, all transform/clip-path, all skipped on touch.

### Do not request placeholder assets that are not there
An early version emitted `<img src="/marks/<brand>.svg">` for eight brands that
had no files, producing 16 404s on every load. Make the config field null by
default and emit no element at all until a path is set. A 404 is a round trip
spent on nothing.

### Measure the "fit one screen" claims, never assert them
For "all three prices in one mobile screen", measure the rendered header plus
card-stack height against `innerHeight` minus the sticky header, step a CSS
scale variable down in 4% increments to a hard readability floor (0.72), and
if it still does not fit, fall back to a scrollable list and say so in the
console. On an iPhone 13 it fit at scale 1.0 (cards 227→567px in a 664px
viewport) — but the mechanism is there for smaller screens.

### Anything that measures its own layout must wait for its first paint
This is a bug class, not a bug. With `content-visibility: auto`, a section's
contents are skipped until it nears the viewport. The prefetch scheduler mounts
modules *before* that happens — which is the whole point of prefetching — so any
module that reads `offsetHeight`, `getBoundingClientRect()` or
`getPointAtLength()` at mount reads **zero** and computes nonsense from it.

It fails silently. The "all three prices fit one mobile screen" check reported a
pass because it had measured a zero-height section: the budget it compared
against was ~28px. The conclusion happened to be right; the evidence was
worthless.

The fix is a four-line helper, and every measuring module goes through it:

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

Two rAFs, not one: the first lets the browser un-skip the section, the second
runs after it has laid out. Pair it with a zero guard inside the function
(`if (!el.offsetHeight) return`) so a mis-wiring fails loudly instead of
computing from zero. Also re-run on `document.fonts.ready` and on
ScrollTrigger's `refreshInit`.

### Chromium resolves svh differently for min-height and contain-intrinsic-size
On one emulated iPhone 13, `100svh` resolved to **611px** for `min-height` and
**664px** for `contain-intrinsic-size`. The section therefore changed height by
53px the moment it was painted, dragging every ScrollTrigger below it.

Exempting the section from content-visibility did not fix it, because the shift
was in `min-height` itself. The fix was to stop using viewport units for a
height that JavaScript also budgets against: the module sets
`el.style.minHeight = innerHeight + "px"` at mount and on resize, so the CSS and
the fit calculation use **the same number from the same source**. Do not let two
subsystems derive "one screen" independently.

### A pointerdown on an <img> starts a native drag that kills your drag
The before/after divider followed the cursor for exactly one move, then froze.
An event trace showed why:

```
pointerdown  tgt=ba-img
gotpointercapture
pointermove  -> painted
pointercancel        <-- Chromium starting its native image drag
lostpointercapture
```

Dragging an image is a browser gesture. It cancels your pointer. Any
drag-to-reveal, drag-to-compare or custom slider built over an `<img>` has this
bug, and it is invisible unless you drag more than one step. Fix all three ways:
`pointer-events: none` on the image so the container is the target,
`draggable="false"` in the markup, and `e.preventDefault()` in `pointerdown`.
`preventDefault` also suppresses click-focus, so call `focus({preventScroll:true})`
on the slider yourself or arrow keys go dead after a drag.

### A touch drag must prove it is horizontal before it takes the gesture
Painting on `pointerdown` means scrolling past the section with a finger landing
on it yanks the divider. `touch-action: pan-y` keeps the *page* scrolling but
does not stop your handler from firing. Arm on down, then decide on the first
move: `dy > 8 && dy > dx` → it is a scroll, hands off; `dx > 6` → it is a drag,
take it. A pointerup with no movement is still a tap, so set the value then.
Verified by dispatching real CDP touch events: horizontal → divider moved to
86%; vertical → page scrolled 161px and the divider did not budge.

### A trigger that never fires is usually a bad test
Three "failures" this round were all the test's fault, and each cost real time:

- A stats count-up "stuck at 0": the band sat at `top: 919px` in a 900px
  viewport while the trigger was `top 88%` = 792px. The test scrolled too
  shallow. The component was correct.
- A before/after sweep that "never ran": the test scrolled to
  `offsetTop - 650`, which put the section's top at 650px against a trigger at
  648px — **2px short**.
- That same scroll left the stage's centre below the fold, so the synthetic
  mouse press never landed on it, which read as "drag is broken".

Never position a test by arithmetic on `offsetTop`. Centre the target by
measuring it live and iterating until the residual is under a few pixels:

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

And when a probe's own fixture is missing, report `"SKIPPED - reason"`, never
`false`. A rebuild wiped a temporary test page and the suite went on printing
`st_present: false` as though it had measured something.

### A drag assertion needs more than one step
`mouse.move(x, y)` once, then reading the value, passes against a handler that
has already been cancelled. Move in `{ steps: 8 }` and check the **end** value:
landing on step 1 of 8 (50% → 46.25% when 20% was asked for) is exactly what a
cancelled drag looks like, and it is only visible if you know what the arithmetic
should have been.

### Ship a template's numbers empty rather than invented
The stats band wanted "4.8 / 5", "1,240+ cars detailed", "71% return rate".
Nobody supplied those. The section ships with `enabled: false` and every value
`null`, and the markup function returns `""` unless at least one value is real.
A template that ships with fabricated business claims is a liability for whoever
buys it — the numbers look authoritative and are fiction. Build the mechanism,
leave the data empty, and say in the config where the real figures go.

### Give a cached or shared URL a way to correct itself
The edge rewrite picks the build from the user-agent, but a URL someone was sent,
or one a CDN cached, can land a phone on the desktop build. A 300-byte inline
guard in `<head>`, before anything else loads, fixes it without a round trip:

```html
<script>(function(){try{if(location.pathname!=='/')return
if(sessionStorage.getItem('vzr'))return
var m=/Android|iPhone|iPod|IEMobile|BlackBerry|Opera Mini|webOS|Windows Phone|Mobile Safari/i.test(navigator.userAgent)
if(m){sessionStorage.setItem('vzr','1');location.replace('/m')}}catch(e){}})()</script>
```

Three things make it safe: it only acts on `/` so the explicit `/d` and `/m`
routes still win; the sessionStorage flag makes it one-shot so it can never
loop; and the whole thing is in a try/catch because sessionStorage throws in
some privacy modes.

---

## Round: Veloz Studio — "verify in a real browser, not on the canvas"

Context: three consecutive rounds shipped fixes the user reported as still
broken. Every one of them had been "verified" on the Framer canvas or by
grepping served HTML. Both are worthless for this class of bug.

### The rule that came out of it
**A scroll-driven or state-driven behaviour is not done until it has been
driven in a real browser at a real viewport.** Open the published URL in
Playwright, scroll it with `page.mouse.wheel`, and read computed opacity /
transform at several scroll positions. Canvas renders the *resolved* state,
so it can never show a reveal that fails to fire.

### Five traps, each of which cost a round

1. **Framer's published DOM wraps every child in `<div class="ssr-variant …">`
   and emits one copy per breakpoint.** `el.children` therefore returns
   wrappers, not logical children — 3 breakpoints x 8 items = 24 wrappers.
   Any override indexing `children[k]` paints the wrong node.
   *Fix:* give nodes an `elementId`, address them by id prefix, derive the
   index from the id suffix, and filter to laid-out copies
   (`rect.width > 0 && rect.height > 0`). That skips hidden breakpoint copies
   automatically. `document.getElementById` can return a hidden copy — never
   use it; use `querySelectorAll` + the same live filter.

2. **`textEffect` / `appearEffect` with `trigger: "onInView"` fails closed.**
   It starts the text at `opacity: 0`; if the trigger never fires the copy is
   invisible forever. On this page it left 8 section headings blank on both
   phone and desktop. Audit for it with a recursive walk looking for
   `style.opacity === 0`, and never use it for required copy.

3. **Smooth scroll (Lenis) breaks `scrollIntoView` AND freezes
   `getBoundingClientRect` for some subtrees.** A reveal built on rect maths
   silently stopped updating. Probes using `scrollIntoView` reported healthy
   elements as hidden and vice versa.
   *Fix:* scroll probes with `page.mouse.wheel`, and build reveals on
   `IntersectionObserver` — the browser's own answer — not on rect maths.

4. **Any JS reveal must fail OPEN.** Pattern now used: JS writes *both* the
   hidden and the shown state (so if the script never runs the element keeps
   its authored `opacity: 1`), plus a `setTimeout` failsafe that force-shows
   anything still hidden after 4s. Worst case is a heading without its fade,
   never a missing heading.

5. **A shadowed variable name silently destroys a Framer code file.**
   Re-declaring a name that already exists in scope (here `reduced`) makes
   `api.files.write` fail with *"Cannot remove or rename code component
   default because it is still in use"* — a message that says nothing about
   the real cause. When that error appears, the edit did not parse: bisect the
   inserted block, don't chase the canvas nodes it names.

### Also learned
- A marque/word list synced to a sticky rail needs **real scroll distance per
  item** — roughly 0.3–0.6 viewport heights each. 8 names in 730px meant every
  one crossed the activation line within one screen, so the logo pinned to the
  last item immediately. Space them with `gap`, and let the section auto-grow.
- **Prefer a small code component over a marketplace component whose control
  ids you have to guess.** The installed "Showcase Card" exposed 8 opaque
  control ids; wiring all 8 produced a card that rendered a name, a vehicle and
  a "Preview Project" label — no review text, no photo. A 200-line own
  component did the job, is templatizable, and could be verified.
- A transition that animates by **sliding detached bars** looks like a
  rendering fault when parked mid-way. Anchor the shapes to an edge
  (`transformOrigin: 50% 0%` + `scaleY`) so there is never a floating block.
- `tree.insert` signature is `insert(type, id, attrs)`; code components are
  `ComponentInstanceNode` with `component: "codeFile/XXX:default"`.
  `api.files.create` for a new file, `api.files.write` for an existing one.

## Round: Veloz — parallax displacement, dead sticky, CSS-3D corridor

### The trap that wasted three rounds: `parallaxEffect`
Framer's `parallaxEffect: { speed: 0.94 }` applies a **scroll-proportional
`translateY`**, not a bounded offset. On a 22,675px page that measured as
`transform: matrix(1,0,0,1,0,3764.15)` — the section-2 words sat ~3,800px below
the dots they were supposed to sit beside. Three rounds of "fixing the opacity"
were therefore meaningless: the elements were visible the whole time, just
thousands of pixels away.

**Rule:** before debugging why an element "is not showing", read its computed
`transform`, not just its `opacity`. A fourth row in the matrix that is in the
thousands means a scroll-proportional effect, not a reveal bug. Scan the whole
page for `parallaxEffect` before applying any scroll choreography:
`for (const n of tree.walk(page)) if (n.parallaxEffect) ...` — 54 nodes carried
it here. Site-wide parallax and per-element scroll sync cannot coexist.

### `position: sticky` can be dead on arrival in a published Framer page
The marque rail never pinned, and the canvas could never show it. Two causes,
both only visible in the published DOM:
1. Framer did not emit the node's `top` into CSS — computed `top: auto`, which
   makes `sticky` a no-op.
2. Two ancestors carried `overflow: clip`, which kills sticky outright.

**Rule:** when a pin must work, don't rely on `sticky`. Pin by hand against the
wrapper's rect with `translate3d`, clamped to `[0, wrapperH - railH]`. Cache the
natural offset once and invalidate it on resize.

### Walking a CSS-3D corridor: the four things that actually bite
Built `GarageCorridor.tsx` (no WebGL, no CDN) — paintings on both walls, camera
driven by scroll.
1. **A `100vh` stage is not a scroll track.** Deriving progress from the stage's
   own rect gives ~1.5 viewports of scroll for a 6,200px camera move: the walk
   is over before it starts. Wrap the stage in a `trackVh`-tall track, pin the
   stage inside it with `translate3d(0, clamp(-trackTop, 0, trackH - stageH))`,
   and derive `p` from the track.
2. **Frames do not leave the screen on their own.** In CSS 3D an element
   projects toward its *layout* position as `z → 0`, so a wall at `16%` swells
   in the middle of the screen instead of sweeping past. Push the walls out
   (`8% / 92%`), rotate harder (±40°), and let `z` go *positive* so the frame
   flies outward, then fade it between `z = +150` and `+420`.
3. **Cull by opacity, and drop `pointer-events` with it.** A passed frame
   measured 8,263px wide and swallowed every tap aimed at a real painting.
4. **Set `travel = (n - 1.2) * spacing`, not `(n + 0.5) * spacing`,** or the
   last 10% of the track is an empty black corridor.

### Verification
- A probe that picks a click target by bounding box alone will click an
  invisible element. Filter by computed `opacity` **and** `pointer-events`, and
  cap the width — a near-camera 3D element has a nonsense rect.
- `page.$('.card button')` matches the close button before the CTA. Give the
  CTA its own class.

---

## Veloz Studio, round 4 — Framer out, one Vite build in

The client's two headline complaints were "the site is slow" and "it is not
mobile friendly", and the instruction was to leave Framer for somewhere I can
actually see the result. Measured against the Framer page, same probe, same
machine: scroll **12.1 → 52 fps** on a 390×844 phone, long tasks **258 → 3**,
first contentful paint **1016 → 76 ms**, DOM nodes **1908 → 598**.

### Render the page at build time; ship JS only for motion
A Vite plugin (`transformIndexHtml`) renders the whole `<body>` from one
`site.config.js`. First paint needs zero JavaScript, and the template stays
resellable because the reseller edits one file. The critical path is ~20 KB
gzipped against Framer's 367 KB of upfront JS. **This is now the default shape
for a sellable site — do not reach for a client-side framework to render static
marketing copy.**

### One scroll bus beats N listeners
`src/core/bus.js`: a single passive `scroll` listener plus one rAF loop.
Subscribers are switched on by IntersectionObserver, geometry is measured
outside the frame loop, and the loop *stops* after 8 idle frames. Each section
having its own listener and its own rAF is where Framer's 258 long tasks came
from.

### `content-visibility: auto` needs an opt-out for pinned sections
It is a large win on a long page, but a pinned or canvas section that gets
skipped mid-pin collapses its own height and jumps the scroll. Give those
sections a `--live` class that sets `content-visibility: visible`, and pair
every `auto` with a `contain-intrinsic-size`.

### Lazy-import three.js, always
467 KB raw / 117 KB gzipped. `whenNear(el, () => import("./gallery.js"))`
keeps it off the critical path entirely; the page is fully interactive before
WebGL exists. Pair it with a static fallback that is **visible by default** and
hidden by an `is-webgl` class — the inverse leaves no-JS visitors an empty hole.

### Self-host fonts, latin subset only
Three woff2 files, 68 KB total, parsed out of the Google Fonts CSS2 response by
keeping only the `U+0000-00FF` block. Removes a third-party connection from the
critical path. Variable families are one file each — check before downloading
eight weights.

### The WebGL corridor: the bug that costs an hour
Prints hung on an inner and an outer cylinder wall, camera walking the gap.
A `PlaneGeometry` normal is `+Z`, and `rotation.y` maps it to
`(sin y, 0, cos y)`. A print on the **outer** wall must look inward, so
`y = -angle - π/2`; one on the **inner** wall looks outward, so
`y = π/2 - angle`. Get it backwards and every print is backface-culled and the
corridor renders as an empty tunnel — with no error, and with the meshes
present in the scene graph.

**Diagnosis order that worked:** project each mesh's world position to screen
coords (prints were at valid sx/sy but not drawn) → force every material red
(they appeared) → therefore orientation, not position, textures or culling of
the walls.

### Two more corridor rules
- **Cap print width *and* height, derive the other from the aspect.** A 560×306
  landscape shot at a fixed height became 3.66 units wide and overlapped its
  neighbours.
- **End the walk while pictures are still ahead.** Split the lead-in and
  lead-out (`LEAD_IN 0.55`, `LEAD_OUT -0.18`) so the section unpins before the
  camera reaches bare wall, then the page scrolls on normally. Verify by
  counting prints in frame at five points across the walk — it must never hit
  zero.

### Headless WebGL numbers are directional, not absolute
Under `--enable-unsafe-swiftshader` the *desktop* viewport scores worse than the
phone (30.8 vs 52 fps) because software rasterisation scales with pixel count.
Read headless fps as a regression signal, never as the real-device number.

### Screenshot timing lies
Two probe runs disagreed about whether prints were drawn. Cause: the screenshot
fired before textures decoded, and Lenis was still animating the programmatic
scroll. Lenis intercepts `window.scrollTo`, so "scroll then shoot" catches a
stale camera. Wait for a settle, or load the page fresh.

### Sourcing real photographs without a web-image fetch
The sandbox proxy blocks `images.unsplash.com`, but Framer's
`api.tree.assetReference(url)` fetches server-side and re-hosts the file at
`https://framerusercontent.com/images/<id>.jpg`, which *is* allowed. So: search
with `api.images.search`, upload with `assetReference`, download from the Framer
CDN, resize with sharp. **Map IDs explicitly** — the thumbnails a search returns
and the URL list are two separate arrays, and guessing the pairing put an
elderly street portrait on a customer review card twice.

Crop portraits with `position: "top"`, not `sharp.strategy.attention`:
attention zooms into the face and produces a mugshot.

### Never let a template print a placeholder number
The trust row shipped as "0.0 Rating" and "0% Return rate" — figures I had
written. A live page must not advertise those. **Rule: the renderer skips any
stat whose value is blank or zero, and the config ships blank.** The same logic
applies to the booking form: when `endpoint` is empty it renders a warning and
refuses to claim it sent anything.

Still outstanding and disclosed to the client: service copy, prices, review
names and quotes are placeholders, and the review portraits are licensed stock
photographs of real strangers — they cannot stay on a page that presents them as
named customers.

---

## Round 5 — Veloz Studio: plugging client-supplied Framer components in

Context: the client supplied five Framer component URLs and said "plug in the effects
that I told you to plug in". The previous round had rebuilt the site in code instead,
and was rejected outright. The lesson below the lesson: when a client hands you a
component, they are not describing a capability, they are naming the artefact.
Building your own equivalent reads as ignoring them, however good it is.

### The bug that made it look like nothing was plugged in

Every component the client supplied was *already in the page and switched off*, while
a code component I had written sat next to it, visible. The page had 20 of mine
rendering and theirs hidden. Flipping `visible` on the primary breakpoint fixed
desktop and changed nothing on their phone — which is where they were looking.

**Framer breakpoint replicas carry their own `visible` override.** `tree.patch` on the
primary does NOT propagate visibility to the Tablet/Phone replicas. Each replica keeps
whatever it was last set to, independently. The live phone page was still showing my
old gallery *and* two stacked review sections.

Always write visibility across every breakpoint, and read it back:

```js
for (const pre of ["", "FN0DSTrEF", "UBN88IqyA"]) {   // primary, tablet, phone
  const n = tree.get(`${pre}${id}`)
  if (n) tree.patch(n, { visible: want })
}
```

Diff `before`/`after` per breakpoint in the same call. On this page `before` read
`{desktop: true, tablet: false, phone: false}` for the client's gallery — the whole
complaint, in one object.

### Two pinning mechanisms fight, and the loser is silent

Section 3's logo rail is pinned by hand in a scroll driver (`translate3d`), because an
`overflow:clip` ancestor once killed CSS sticky. On the phone breakpoint the same frame
lays out vertically, so the rail sat *above* the names and scrolled away — the client's
"the logos are somewhere up, section upstream".

Adding `position: sticky` fixed the layout and then broke it differently: the browser
pinned the rail at 66px and the driver *added* its own 320px, 567px, 815px shift on top,
driving the pinned element straight down off screen. Neither mechanism errors.

Rule: a JS pin must stand down when the browser is already pinning.

```js
const railSticky = !!rail && getComputedStyle(rail).position === "sticky"
if (railSticky && rail.style.transform) rail.style.removeProperty("transform")
if (rail && wrap && !railSticky) { /* hand-pin */ }
```

The tell in the data: the element's *document* position climbed at ~2x scroll speed.
One pin holds position constant; two pins add.

### getElementById lies on a Framer site

Framer emits one copy of each element per breakpoint and **deduplicates ids** — my
`vz-corridor` shipped as `vz-corridor-1` because a hidden copy held the original. A
probe that used `getElementById` reported the gallery "absent" when it was rendering
at 1248x900. Two separate wrong conclusions came from this in one session.

Always resolve by laid-out geometry, never by id alone:

```js
const live = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
const el = [...document.querySelectorAll('#' + id)].find(live)
```

And never assert "the id is missing, so the thing is broken" — check `data-framer-name`.

### Marketplace components ship hardcoded demo copy, nested deep

The supplied pricing component exposed exactly one control: `variant`. Its text — "1
workspace", "SSO and audit log", "Talk to sales", $19/$49/$129 — was SaaS boilerplate,
unusable on a car detailing site and unreachable through props.

The real content controls were **two levels down**: page instance ->
`makeExternalComponentLocal` -> "Pricing Plans" -> `makeExternalComponentLocal` ->
"Pricing Card", which turned out to be fully content-controlled (16 controls).

Before promising a client "I'll put your copy in that component", walk it:
`makeExternalComponentLocal` each nested instance and list `$control__*` at every level.
A component with one control is not necessarily uneditable — the controls are often
one or two components further in.

Two Framer control gotchas found the hard way:
- **Enum controls take variant IDs, not the labels** the controls API prints.
  `$control__variant: "Closed"` is rejected with `Expected one of aV6n5FxK6, KpaWIU4si`.
  The error names the valid IDs — read it, don't guess.
- **Array controls patch sparsely.** Writing 5 feature rows over a 6-row default leaves
  row 6 untouched, so a detailing package shipped with "Custom domains" and
  "Onboarding workshop" on it. Always write the full array length.

### Audit a third-party component's network calls before shipping it

The supplied gallery fetches three.js from `cdn.jsdelivr.net` **at runtime**. Where that
host is slow or blocked, the component renders a silent black void: the images load fine
but its DOM fallback stays `visibility:hidden` waiting for a 3D runtime that never
arrives. No console error that a non-developer would ever see.

That is a real risk to ship on a site whose stated number-one requirement is speed:
an extra ~600KB third-party blocking dependency and a single point of failure with no
graceful degradation. Flag it to the client rather than discovering it in production.

### Verify on the published site, never on the editor screenshot

`api.tree.screenshot` renders static markup. A canvas/3D component screenshots blank, and
every scroll-driven state is untriggered — so it cannot tell "broken" from "not yet
animated". I nearly called a working gallery broken on this evidence.

The real check is the published URL in a real browser. Allowlist the project's
`*.framer.app` domain, then drive it with Playwright: scroll to each band, sample
computed opacity/geometry at several offsets, and assert the *change*, not the state.
That is what finally produced the proof — rail pinned at 66px across the whole band
while the active logo stepped 1 -> 3 -> 4 -> 6 -> 7.

Assert transitions, not snapshots. "Words appear on scroll" is two measurements:
opacity 0 at load, opacity 1 once in view. One measurement cannot distinguish
"reveals correctly" from "always visible" — which was the client's actual complaint.

---

## Webber simulator (business-learning game, `webber-sim/`)

**What it is:** a month-by-month business simulator with three live WebGL scenes. **Stack:** vanilla
three.js 0.171 + Vite, not R3F. Reason: the page is mostly a stateful app, the scenes are three bespoke
instanced dioramas fed by one state object, and React would have added weight without removing work.
Scroll scrubbing is plain `scrollY` into one `demo()` call, so GSAP and Lenis were left out too.

**Signature moment:** connecting two clients weaves a thread between their buildings. One instanced tube,
bent along an arc in the vertex shader; the fragment shader draws twisted yarn with parcels moving through it.

**Numbers:** three.js chunk 130 kB gzip and lazy, app 58 kB gzip, 9–11 draw calls and about 22k triangles
even with 1,000+ customers. Frame rate was NOT measured on a real phone; headless WebGL cannot tell us.

### What we learned
1. **Bot-test any simulation before building its UI.** Scripted players found an O(n²) hang, a referral
   explosion and an economy that was far too easy. None of that shows up in a screenshot. Also compare
   "always the strong choice" against "always the weak choice": if they tie, the game teaches nothing.
2. **Compare the model's output ratios with published benchmarks**, not only its inputs. Lifetime value came
   out at 15x acquisition cost because customer lifetime had no limit.
3. **Test late-game state on the narrowest phone.** Every early screen passed at 390px. Two pages overflowed at
   360px only once "+5" buttons and larger numbers appeared. Generate real saves from the bots and load them.
   Measure overflow on every page: a check after returning to the home tab reported a false pass.
4. **A cut-away scene must not auto-rotate.** The office turned until its walls hid the people. Sway and clamp.
5. **Wide scenes need their own framing for tall viewports.** Labels also need space that controls do not cover.
6. **Expert content when the network blocks the sources:** do not quote from memory. Paraphrase, link, and label
   each item with how it was checked (author's page, book, data). Tell the user which pages were not opened.
7. **Repetition reads as cheap.** One building per industry looked like a clone stamp when all clients shared an
   industry. Three paint jobs per mesh fixed it for a few extra draw calls.
8. **Check deploy rights at the start.** The Vercel connector could read projects but got a 403 creating one, found
   only at the end. The fallback was a private Claude artifact built from `dist/` (needs `base: './'` and
   storage access wrapped in try/catch, because the frame may block it).

### Round 2: realism, ten more business models, better lessons
The client asked whether it covered everything and wanted it "realistic, not kinder". It did neither, and saying so first was right.

1. **Calibrate outcomes to a published survival curve, then say what still differs.** v1 let skilled bots reach $100M in up to three
   quarters of games. Real data (BLS, ChartMogul) gave targets for 1, 5 and 10 years. Add an `average` bot: tuning on "good" and "naive"
   only hides how an ordinary person would do. State the remaining gap on the page.
2. **Tune both ends.** Adding risk made early deaths far too common while survivors still won too often. Early game needs an escape
   (part-time work); late game needs limits (market size, slow entry to new industries).
3. **One scene can serve many models.** The "machine" diorama took a pseudo state and new labels, and served ten businesses at no
   extra asset cost. Design scenes around a small generic feed (flow, blockage, cash) from the start.
4. **Search for degenerate strategies.** A seeded random search over levers per model found "always max this slider" answers and
   unwinnable models that reading the formulas did not. Keep the search seeded, or the test passes and fails at random.
5. **Moving one canvas between layouts:** call the renderer's size function before choosing a camera. The aspect ratio was still the
   old one, so the wrong framing was picked and the ends of the machine were cropped.
6. **Publish a coverage map** (played / one lesson only / not covered). It answers "does it include everything" better than a claim.
7. **Test that the winning strategy agrees with the lesson.** Four of ten models were winnable and balanced, yet rewarded the opposite of
   what they taught (sign up any franchisee, take a 26% cut, never build first). Sweep the lever each lesson is about and look at the shape.
8. **Ask for source sites at the start, not the end.** One approval opened acquired.fm, whose full episode transcripts (16 episodes,
   467,000 words) gave better lessons than published summaries did. youtubetranscript.com returned only an app shell, sec.gov refused
   automated requests, and archive.org's talks had no caption files. Find shows that publish their own transcripts before trying YouTube.
9. **Re-run the calibration after adding content.** Sixteen new decisions cut ten-year survival from about 36% to 26% on their own.
   60 runs per case was too noisy to see small changes. Use 160 or more for any number printed on screen.

### Round 3: a company that grows, open decisions, importing the founder's own numbers
Asked for: several services, servers, hiring, structure diagrams, expansion, levels, funding, IPO, valuation, free decisions, and a
real-life check from the owner's notes. **Numbers:** campus 32 draw calls and 219k triangles with 533 staff; server room 12 and 34k.
three.js 130 kB gzip lazy, scenes 15 kB, app 178 kB (mostly lesson text). Frame rate still NOT measured on a real phone.

1. **Growth is best shown by changing the kind of place, not only the count.** Spare room, first office, then a campus with one building
   per department and empty plots for the ones you lack. The empty plots tell the player what is missing without any text.
2. **Give each building a roof object, and check it from the default camera angle.** A thin clipboard was invisible edge-on.
3. **Ask "would the obvious input work?" of any free-text feature.** The parser passed its own 12 tests and failed 18 of 40 ordinary
   phrases, including one of its own example buttons. Write the phrases a normal person would type before writing the rules.
4. **An honest "I have no rule for this" beats an invented result.** Log the idea and hand over a ready message. An AI referee can be
   offered too, with hard limits applied in code and a label saying the odds are an estimate.
5. **Unknown is not zero.** When importing someone's notes, "TBD" stays blank, every value shows its source line, and conflicting values are
   shown side by side. An untouched lead list next to booked calls means "not written down", not "contacted nobody". Zero revenue implies zero clients; an unknown cost implies nothing.
6. **Test import with the real private files outside the repo**, assert that the page makes no outside request, and grep the diff for private
   terms before committing to a public repo.
7. **Test migration with real saves from every released version.** Version 2 opened, version 1 crashed. Generated a regression test from it.
8. **Sanity-check a number against its neighbours on screen.** The valuation said $75k with $1M in the bank, because cash was left out.
9. **New bonuses stack.** Skills, structure, hiring and extra services together pushed good play from about 5% to over 40% wins. Budget the total
   effect of a release first, then divide it among the features.
10. **One dominant option makes a choice table useless.** One service topped every industry. Print the top five per row and look for repeats.


### Round 4: "Improve on it" (call trainer, weekly count, balance, phones)
An open request. Played it as a newcomer first, counted words and buttons, and asked what a founder needs that the game did not practise. It
simulated every department but never let the player hold a sales conversation. **Numbers:** string-telephone scene 13 draw calls, 14k triangles.
Frame rate still NOT measured on a real phone.

1. **On an open request, ask which real problem the product still avoids.** That beat every polish item on the list. Do not only fix what is ugly.
2. **Every new strategy needs a bot before it ships.** Opening countries shipped untested and was a cheat code: 17-33% of near-perfect games
   won, against 0-2% without. Cause: a one-off cost with a permanent benefit. Give growth a running cost and a real chance of failing.
3. **A foolish bot makes the game look harsher than it is.** The ordinary player never cut staff when cash ran out. The published "harsher than
   real life" claim was partly the bot's fault. Give bots the obvious survival moves before quoting any number.
4. **In choice games, test the "pick the longest answer" player.** It scored 59% strong before the rewrite and 31% after, close to chance.
5. **Tune skill games so a flawless run still often fails** (here 31% sales), and say in the review "you did this well and it still did not
   work". Otherwise the game teaches that technique always wins.
6. **Never print a statistic from memory.** The remembered 20% listing withdrawal rate had no source. A search gave about 12%.
7. **An effect that shows strength must not look like damage.** The pale pulse on the thread vanished on the pale background and read as a
   broken thread when trust was highest. Check moving highlights against the actual background colour.
8. **The first focused button in a dialog looks like a recommendation.** Focus the heading instead.
9. **A sticky scene on phones keeps 3D and text together** at about a quarter of the height. Show from the reader's last line on, not the last N.
10. **Test AI features with a stand-in that is hostile, broken and rate-limited**, and hand the user's sentence back on failure.
11. **Say what a probability is a probability of.** "Ends well 3 times in 10" was ambiguous between meeting and sale.

### Round 5: marketing, sales processes, a money dashboard
Asked for organic and paid marketing, diagrams of the sales process, and a home dashboard that shows money. **Numbers:** garden-and-taps scene
35 draw calls, 69k triangles. New pages add about 32 kB gzip to the app. Frame rate still NOT measured on a real phone.

1. **Turn the lesson into the behaviour of the scene.** Plants grow and wither slowly, taps run and stop at once, the tank level is how long
   the cash lasts. Organic against paid is understood before a word is read.
2. **Growing plants in one draw call:** store each vertex's branch start and birth time, then mix from start to final position in the vertex
   shader. Children must be born after the parent has finished, or leaves float in the air. Use the same code in the depth material.
3. **Compare scripted players under identical conditions.** The old player always got the best decisions and the new ones got none, so every new
   strategy looked bad. The strategy was fine. The comparison was not.
4. **Content before client work starves the company.** A greedy version of a good strategy is worth keeping as its own test player.
5. **A chart that says "nothing" needs a second look.** $350,000 a month in ads showed zero results. The model was right: the money sold software,
   and the table only counted services. Follow the money to every place it can land.
6. **A money picture needs four rules:** one scale for every band, "kept" first, a striped band when savings pay for the month, and a sentence on
   what is not counted (loans, investor money, unpaid invoices).
7. **"Home screen" and "my money" can each mean two things.** Built both readings (in the game, on the front page, and a private log of
   real money) and said so, instead of guessing silently.
8. **Grep a class name before using it.** A new `.hero` number style broke the front page's `.hero` section. Automated checks stayed green. Only
   the screenshot showed it.
9. **Keep permanent elements out of replaceable containers.** The toast was moved into a dialog, the dialog redrew, and every later message
   crashed. Hold the element in a variable and never query it again.
10. **Recompute camera distance on resize,** not only on scene change. Expanding the 3D view kept the phone distance.
11. **When a source can only be read through a search summary, say so next to the claim,** not only in the hand-over.
