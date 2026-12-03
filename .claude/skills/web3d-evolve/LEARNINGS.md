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

---

## 2026-11-30 · HOLLIS & VANE — commissioned-restomod template

**What it is.** A 3D interactive shop site that *is* the Webber restomod offer
system (configurator, commission application, cost ledger, build log, delivered
register, night desk), mixed from mechanics proven in OLDSOUL, OVERHAUL WORKS,
MOTORSOUL and the Webber ad film. Shipped as a rebrandable template with a
generator and a second proving brand (`pike-dray`).

**Stack chosen: vanilla three.js in a single self-contained page + CFG block.
This is a deliberate deviation from the R3F/Vite default — recorded here as the
skill requires.** Reason: the user's production line rebrands sites by swapping
one `window.CFG` block in one HTML file and running a Node generator — about a
minute per brand, no build step, output committed straight into the deploy repo.
A Vite/R3F project cannot slot into that: every brand would need `npm run build`,
and the artifact stops being a single rebrandable file. The user was asked
directly and chose the single-file route with the conflict stated plainly.
**Lesson for the pipeline: the "retired single-file HTML" rule is about *slop*
— CSS fake-3D, autoplay video walls, no concept — not about file count. A
single file carrying real WebGL, a custom shader and a concept is not the thing
that rule was written against. The rule should be restated as a quality bar, not
a packaging bar, or it will keep colliding with the rebrand line.**

### Anti-slop bar — honest self-assessment

| check | verdict |
|---|---|
| Real 3D | ✅ three.js r169, GLB, PMREM/IBL |
| Signature moment | ✅ the car never moves; the *room* crossfades espresso↔cream and the frame shifts around it |
| Custom shader | ✅ metallic-flake + fresnel sheen injected into MeshPhysicalMaterial via `onBeforeCompile` |
| Original art direction | ✅ Fraunces + Space Grotesk, brass italic second clause, ledger/register typography |
| Motion system | ⚠️ **partial** — one coherent lerped pose/luminance engine, but no GSAP/ScrollTrigger scrubbed assembly. Scroll *repositions*, it does not *build* content |
| No stagnant tiles | ⚠️ **partial** — car has idle drift, content reveals once; MOTORSOUL's per-tile cursor magnetism was not carried over |
| No hard section edges | ✅ continuous luminance crossfade, no dividers |
| Type is hero | ✅ |
| Perf budget | ⚠️ **not measured** — DPR capped, shadows off on small screens, but no mid-tier phone profiling |
| Accessible fallback | ⚠️ **partial** — `prefers-reduced-motion` honoured; no no-WebGL fallback |
| Doesn't look tool-generated | ✅ |

Six clean, four partial. Do not claim a clean pass.

### Technical lessons worth encoding

1. **Move the frame, not the subject.** To place a 3D hero off-centre, use
   `camera.setViewOffset(W,H,-fx*W,0,W,H)`. Translating the rig *and* the camera
   together is a no-op because the camera orbits the rig — this cost a cycle.
   Shifting the frustum also keeps the subject centred in world space, so the key
   light stays correct, which satisfies the "featured subject always large and
   centred" standing rule for free.
2. **Pick a car's paint material by body geometry, never by summed area.**
   Summed bounding-box area picks the *wheels* on dense models — a Camaro with 58
   wheel meshes on one material beat 6 body panels, so the wheels turned yellow
   and the body stayed blue. Score
   `(h/carH)*(l/carL)*(cy/carH+.25)`, reject `h < carH*.42` or `l < carL*.5`.
3. **Wheel topology is not consistent.** Some GLBs ship one mesh set per AXLE
   spanning the track at x≈0; others ship one per CORNER. Cluster low, round
   (|sizeY−sizeZ| small), outboard-or-track-spanning meshes by centre proximity.
   Re-parent each cluster to a pivot outside the body group so ride height drops
   the body only.
4. **Never run a CSS transition on top of a per-frame JS lerp.** Both smoothing
   the same property reads as lag, and the CSS timeline freezes in a background
   tab so the value gets stuck mid-way. Pick one. Here: JS only.
5. **Seed animated counters with their real value on first paint.** A throttled
   or backgrounded first paint otherwise sits on "$0".
6. **Verification: a hidden preview pane freezes rAF *and* CSS transition
   timelines.** Screenshots show half-finished fades that are not bugs. Ship a
   `settle()` debug hook that snaps every lerped value and renders one frame, then
   measure — do not read art direction off a frozen screenshot.
7. **Two-column sections and a centred 3D hero always fight.** Do not pixel-nudge.
   Give each section a luminance-style `dim` value and scrim the canvas behind
   dense copy, so the car is a *subject* where it is the subject and a *ghost*
   where the words are.

### Pipeline edits made from this entry
- None yet. The stack-rule restatement in the bolded lesson above is the one
  change worth making to `web3d/SKILL.md` and the repo `CLAUDE.md`; it needs the
  user's agreement first because it loosens a rule they wrote deliberately.

## 2026-12-02 · MOTORSOUL — seven French restomod prospect sites

**What it is.** Seven rebrands of the MOTORSOUL template for shops taken from
`WORK/COLD CALLING/Scrapes/cloudtalk_restomod_france.csv` (Garage Dayraut,
ODS Automobiles, Atelier Ares, Art Restoration, The Speedshop, GT Label,
Atelier Storico), plus three structural changes to the master: the 3D showroom
moved below the reviews and pre-warmed, phone galleries cut to two tiles behind
a View-all, and the brand block widened so a rebrand no longer leaks the
master's country, currency or name.

### Technical lessons worth encoding

1. **"Below the fold" and "loaded late" are separate decisions, and a heavy
   section wants both.** Moving the 6 MB showroom below `#reviews` only helps if
   something still fetches it early. The pattern that worked: `load` → idle →
   fetch every GLB at `priority:'low'` → *then* boot the renderer and
   `loader.parse()` straight from those ArrayBuffers. Nothing is on the critical
   path, and arriving at the section costs zero. Verified by polling
   `window.__b3.state()` while `scrollY` stayed at 0: `ready:true, loaded:3`.
   **An IntersectionObserver, even at `rootMargin:'300% 0px'`, is the wrong
   trigger for this** — it still waits for the visitor.
2. **A "lean device" rule that skips assets silently removes features.** The old
   warm start pulled one car on mobile and marked the other two "tap to load",
   so a phone showroom advertised three cars and offered one. Gate on
   `saveData`/`effectiveType` (a real cost to the visitor), not on
   `deviceMemory`/`isMob` (a guess), and where the device *is* weak, serialise
   the parse rather than dropping the asset.
3. **Rebranding leaks hide in generated strings, not in the markup.** A grep of
   the HTML found the brand name in 6 nav/footer places; the ones that actually
   shipped to a French prospect were inside JS template literals — WhatsApp
   message bodies, the assistant's suggestion chips (`Try "under R100k"`), the
   reserve-deposit copy, the paint upcharge, the number-plate country. Rule:
   **after a rebrand, grep the generated output for the master's currency symbol,
   country name and brand name — not the template's.**
4. **A single accent token is usually spelled four ways.** `#c9a25e`,
   `rgba(201,162,94,…)`, `0xc9a25e` and `%23c9a25e` all mean the same colour and
   a CSS-variable refactor catches only the first. Swapping them at build time in
   the generator (65 refs here) is cheaper and more complete than hunting them
   into variables, and it keeps the master readable.
5. **Hoisting bites when you move work earlier in the file.** Binding brand
   values at the top of the script meant the binder ran before `const fmtK` was
   declared — a TDZ `ReferenceError`, not an `undefined`. Moving a formatter up
   next to `fmt` was the fix. Same class of bug as removing a DOM node another
   module holds a reference to (`#fab` → `syncDock` threw on `null.classList`):
   **hide and rebind, do not remove.**
6. **Two-up cards on a phone break layouts sized for one-up.** The sort `<select>`
   sat on top of the filter chips (a horizontally scrolling flex child with
   negative gutters and no `min-width:0`), and the condition badge collided with
   the grade pill at ~170px of card. Both only appear once the gallery is cut
   down — so **re-shoot the phone screenshots after any density change**, don't
   assume the existing mobile CSS still holds.

### Pipeline edits made from this entry
- None to the skill files. Lessons 1 and 2 belong in `web3d-perf` (the
  "preload heavy sections up front" pattern and the saveData-not-deviceMemory
  gate) and lesson 3 in `web3d-build`; left for the next pass so the edit can be
  made once with the user's agreement, as the 2026-11-30 entry also noted.

## 2026-12-02 · MOTORSOUL — map window, hero stacking, phone framing

Master template only (`motorsoul/index.html`); the seven French client sites
were deliberately left on the previous build.

1. **A `position:fixed` layer masked by a JS `clip-path` WILL leak, and no
   amount of care in the handler fixes it.** The compositor scrolls a fixed
   layer without running script, so a clip recomputed in `requestAnimationFrame`
   after `scroll` lands one frame late and the hero car paints over the first
   pixels of the next section. Proof it was late, not wrong: scroll
   synchronously and read `getComputedStyle(gl).clipPath` before any rAF — it
   still holds the old inset. **The structural fix is `isolation:isolate` on the
   host**, which folds the whole shadow hero (canvas, ghost word, and the z-30
   pill) into one stacking context painted with in-flow content, i.e. before
   every positioned section that follows. It creates a stacking context without
   creating a containing block, so unlike `transform`/`contain` it does not
   re-anchor anything inside. Clip synchronously on `scroll` and round the band
   inward as well, but treat that as polish — the stacking order is the fix.
2. **Headless cannot reproduce a compositor-lag bug.** `scrollTo` + rAF never
   produces the fling the user sees, so the before/after pixel diff came back
   identical with the fix *disabled*. A regression test that cannot fail is not
   a passing test — say so rather than claiming the symptom was reproduced and
   cured. What headless *can* prove is the mechanism (the stale clip read) and
   the absence of regression.
3. **`elementFromPoint` is blind to `pointer-events:none`,** which is exactly
   what an overlay canvas is. The first "is the hero on top of #scan?" probe
   reported `scanPin` at every sample and proved nothing. Compare pixels.
4. **A phone runs out of *horizontal* field of view first.** The showroom's
   camera was tuned on a 16:9 stage; on 390×658 the horizontal FOV collapses to
   ~32° and the outer two of three cars are cropped off the sides with a floor
   nobody needs filling the bottom. Two levers, and you need both: shorten the
   stage (aspect 0.59 → 0.85 buys more hFOV than any camera move) **and** stand
   the camera back. Watch for the ceiling — lowering the camera to centre the
   cars tilted the lights into frame as two hard white bars.
5. **A CSS breakpoint that drives 3D must equal the JS one.** `isMob` is
   `max-width:820px`; a phone block written at 620px left a 700px screen with
   the wide-framed camera in a desktop-sized box. Split deliberately: framing
   rules at 820 to match `isMob`, copy trims at 620.
6. **Decks of absolutely-positioned cards read as broken text on a phone.** The
   six-checks deck overlaps by design and lands one card on top; at 390px two
   cards' worth of body copy are legible at once. Collapse it to a static list
   (the `prefers-reduced-motion` rules were already the right answer) and cut
   the pinned section's height, or you leave two screens of empty scroll.
7. **Give a block after a display heading its own top margin.** Cormorant at
   `line-height:1` overruns `.sec-head`'s box, so the Maps window landed 12px
   inside the heading's descenders even with the heading's margin intact.

### Pipeline edits made from this entry
- None yet. Lessons 1 and 3 belong in `web3d-build` (fixed-layer masking, and
  how to probe an overlay), 4 and 5 in `web3d-perf`/`web3d-motion` (phone
  framing of a 3D stage), 2 in `web3d-evolve` itself (what a headless check can
  and cannot prove). Still queued behind the same unmade edit the 2026-11-30 and
  2026-12-02 entries both flag — this is now three entries deep and should be
  the next thing done to the skills.
