# Framer code-component runtime harness

Reusable override patterns live in `overrides/` (each harness-tested on Veloz):
`GlassReact` (cursor-proximity tilt/lift/glare), `LiquidWater` (sliding SVG displacement for water),
`PathReveal` (reveal text when a scroll-drawn path reaches a dot, via CustomEvent), `MarqueSync`
(scroll-sync showcase: active item by centre line, sticky card, 1s dwell). Copy, adapt constants,
test here, create in Framer, then compare the djb2 hash.

Framer `api.tree.screenshot()` renders code components through the **static/export** path
(`useIsStaticRenderer()` true / `RenderTarget.export`). Anything gated on `RenderTarget.preview`
(scroll draws, IntersectionObserver entrances, canvas text-wrap, drag) never runs there.
Published sites run the **preview** path. This harness runs that path in real Chromium.

## Use
1. `api.files.read(path).source` each component from Framer → save into `src/` (keep folder names).
2. Copy `mock/framer.js` (ControlType/addPropertyControls/RenderTarget/useIsStaticRenderer stubs;
   `window.__RT` / `window.__STATIC` switch render targets).
3. Write a page like `page.example.jsx` that mirrors the REAL parent layout (padding, maxWidth,
   overflow clip) and REAL control values per breakpoint — read them from the tree, don't guess.
4. Build + serve:
   ```
   npm i react react-dom esbuild
   npx esbuild page.jsx --bundle --outfile=public/bundle.js --alias:framer=./mock/framer.js \
     --jsx=automatic --loader:.tsx=tsx "--define:process.env.NODE_ENV='\"production\"'"
   python3 -m http.server 8765 -d public &
   ```
5. Measure with Playwright (`measure.example.js`): every breakpoint width incl. 360px phones,
   DPR 1 and 2, **with and without a Framer-style `srcSet`** (`x-512.png 512w, x-1024.png 1024w, x.png <full>w`).

## Rules
- Use the client's REAL assets in the harness (download via the user / view_image copies). Never show
  the user a screenshot containing stand-in images you generated — they will read it as "you replaced my asset".
- Patch locally → re-measure → apply the identical string replacements in Framer → compare a hash of the
  Framer source with the tested local file before calling it done.
