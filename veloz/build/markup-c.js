import { esc, attr, words } from "./esc.js"

/* ---------------- before / after reveal ----------------
   Two stacked photographs. The top one is clipped by a single CSS
   custom property, so dragging the divider costs one style write and
   no layout. Keyboard accessible as a slider. */
export function beforeAfter(s, mode) {
  const b = s.beforeAfter
  if (!b || !b.before?.img || !b.after?.img) return ""
  const start = Math.round((b.start ?? 0.5) * 100)
  return (
    '<section class="sec ba" id="reveal">' +
      '<div class="wrap">' +
        '<p class="label">' + esc(b.label) + "</p>" +
        '<div class="ba-stage" id="baStage" style="--x:' + start + '%">' +
          '<img class="ba-img" src="' + attr(b.before.img) + '" alt="' + attr(b.before.caption) +
            '" loading="lazy" decoding="async" draggable="false" width="1600" height="1000">' +
          '<div class="ba-clip">' +
            '<img class="ba-img" src="' + attr(b.after.img) + '" alt="' + attr(b.after.caption) +
              '" loading="lazy" decoding="async" draggable="false" width="1600" height="1000">' +
          "</div>" +
          '<span class="ba-cap ba-cap-b label">' + esc(b.before.caption) + "</span>" +
          '<span class="ba-cap ba-cap-a label">' + esc(b.after.caption) + "</span>" +
          '<div class="ba-bar" id="baBar" role="slider" tabindex="0"' +
            ' aria-label="Reveal before and after" aria-valuemin="0" aria-valuemax="100"' +
            ' aria-valuenow="' + start + '">' +
            '<span class="ba-grip" aria-hidden="true"><i></i><i></i></span>' +
          "</div>" +
          '<span class="ba-hint label" id="baHint">' + esc(b.hint || "Drag") + "</span>" +
        "</div>" +
      "</div>" +
    "</section>"
  )
}

/* ---------------- trust / stats band ----------------
   Renders NOTHING unless the config is switched on and every figure is
   filled in. Business claims are the client's to make, so no number is
   invented here. */
export function stats(s, mode) {
  const st = s.stats
  if (!st || st.enabled !== true) return ""
  const items = (st.items || []).filter(i => i.value !== null && i.value !== undefined)
  if (!items.length) return ""
  const cells = items
    .map((i, k) =>
      '<div class="st-item" data-i="' + k + '" data-value="' + attr(i.value) +
        '" data-decimals="' + (i.decimals ?? 0) + '">' +
        '<p class="st-val"><span class="st-num">0</span>' +
        '<span class="st-suf">' + esc(i.suffix || "") + "</span></p>" +
        '<p class="st-lab label">' + esc(i.label) + "</p>" +
        (i.note ? '<p class="st-note body">' + esc(i.note) + "</p>" : "") +
      "</div>"
    )
    .join("")
  return (
    '<section class="sec st" id="trust"><div class="wrap st-grid">' + cells + "</div></section>"
  )
}

/* ---------------- rotating word band ----------------
   One word visible at a time in a fixed-height mask. Paused while
   offscreen so an unseen loop costs nothing. */
export function wordCycle(s, mode) {
  const w = s.wordCycle
  if (!w || !w.words?.length) return ""
  const list = w.words
    .map((x, i) => '<span class="wc-w' + (i === 0 ? " is-on" : "") + '" data-i="' + i + '">' + esc(x) + "</span>")
    .join("")
  return (
    '<div class="wc" id="wordCycle" data-hold="' + (w.holdMs || 1700) + '">' +
      '<div class="wrap wc-in">' +
        (w.prefix ? '<span class="wc-pre display">' + esc(w.prefix) + "</span>" : "") +
        '<span class="wc-slot" aria-live="off">' + list + "</span>" +
      "</div>" +
    "</div>"
  )
}
