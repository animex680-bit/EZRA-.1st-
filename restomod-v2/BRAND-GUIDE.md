# Restomod v2 — how to rebrand

**Edit `brands.js` only.** `index.html`, `style.css`, `app.js`, `scene.js` and the 3D car never change.

| Do this | How |
|---|---|
| Switch client | change `window.ACTIVE = 'ironclad'` to another key |
| Add a client | copy a whole block in `window.BRANDS`, rename the key, rewrite the strings |
| Preview any client | `index.html?b=halcyon` |
| Live switcher | `index.html?dev=1` |
| Force a quality tier | `?tier=high` / `mid` / `low` |

Presets: `ironclad` (chassis-up restomod, Detroit), `apexline` (detail/PPF studio, Scottsdale),
`halcyon` (concours restoration, Monterey), `blacksmith` (fabrication & swaps, Austin).

## What a client block controls
- **Identity:** `name`, `name2`, `monogram`, `logo` (`'assets/img/logo.png'` replaces the generated
  wordmark on the splash, nav and footer; `null` builds one), `legal`, `trade`, `since`,
  `city`, `address`, `phone`, `email`, `instagram`, `hours`.
- **Colour:** `theme.accent` — the one accent used for kickers, italics, the live HUD bar, buttons.
- **The car's paint:** `paints[]` — `{name, hex, code}`. The **first** one is what the car wears
  all the way down the page. All of them become the swatches in the paint bay.
- **Words and numbers:** `hero` (eyebrow, 3-line title — the middle line renders as the accent
  italic, sub, 2 CTAs, 4 badges), `stats` (4 counters), `services` (6 — these become the callouts
  pinned to the parts when the body comes off), `process` (6 steps: 3 in "Bare steel", 3 in "Paint"),
  `band1`/`band2` (chapter titles for Paint and Finish), `ba` (before/after copy + 4 specs),
  `builds` (12 reel cards), `reviews` (4), `faq` (6), `cta` (quote form), `footer`.
- **Optional overrides** (otherwise `window.BRAND_DEFAULTS` at the bottom of `brands.js` fills them):
  `story.stripStatus`, `story.calloutTag`, `story.coat` (names shown while primer goes on),
  `bay.kicker/title/sub/hint/cta`.

Keep the counts (6 services, 6 steps, 12 builds, 4 stats, 4 reviews, 6 FAQ) — the layout and the
3D anchor points are tuned to them.

## Fixed (do not change per client)
The '65 Malibu model (`assets/models/malibu.glb`, CC BY 4.0 by Joko_P — credit stays in the footer),
the before/after Chevelle photos, the 12 reel images, every camera move and animation.

## Performance
Integrated GPUs (Intel, Mali, Adreno…) and phones start on the plain render path; strong desktop
GPUs get reflections + bloom. The page measures its own frame rate and steps quality down if it
can't hold ~42 fps. It never steps back up.
