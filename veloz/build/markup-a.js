import { esc, attr, words } from "./esc.js"

/* ---------------- header ---------------- */
export function header(s, mode) {
  const logo = s.business.logo.src
    ? '<img class="hd-logo-img" src="' + attr(s.business.logo.src) + '" alt="' + attr(s.business.name) + '" width="120" height="28">'
    : '<span class="hd-logo-tx">' + esc(s.business.logo.text) + "</span>"

  if (mode === "m") {
    return (
      '<header class="hd">' +
        '<a class="hd-logo" href="#hero">' + logo + "</a>" +
        '<button class="hd-burger" id="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>' +
        '<nav class="hd-sheet" id="sheet" aria-hidden="true">' +
          s.nav.map(n => '<a href="' + attr(n.href) + '">' + esc(n.label) + "</a>").join("") +
          '<a class="hd-cta" href="' + attr(s.navCta.href) + '">' + esc(s.navCta.label) + " &rarr;</a>" +
        "</nav>" +
      "</header>"
    )
  }
  return (
    '<header class="hd">' +
      '<a class="hd-logo" href="#hero">' + logo + "</a>" +
      '<nav class="hd-nav">' +
        s.nav.map(n => '<a href="' + attr(n.href) + '">' + esc(n.label) + "</a>").join("") +
      "</nav>" +
      '<a class="hd-cta" href="' + attr(s.navCta.href) + '">' + esc(s.navCta.label) + " &rarr;</a>" +
    "</header>"
  )
}

/* ---------------- hero lines ----------------
   The perspective lines behind the car. Drawn as paths so the
   same markup can be re-used elsewhere and animated on with
   stroke-dashoffset (see linesDraw in shared/js/sections/lines.js). */
export function heroLines(id, count) {
  const n = count || 11
  let paths = ""
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1)        // 0..1 left to right
    const xTop = 500 + (t - 0.5) * 120   // converging near the centre
    const xBot = 500 + (t - 0.5) * 1700  // fanning out at the bottom
    paths +=
      '<path d="M' + xTop.toFixed(1) + ',120 L' + xBot.toFixed(1) + ',640" ' +
      'stroke-width="' + (0.8 + Math.abs(t - 0.5) * 1.6).toFixed(2) + '" />'
  }
  // Three horizon arcs for depth.
  const arcs =
    '<path d="M-200,300 Q500,250 1200,300" stroke-width="0.7"/>' +
    '<path d="M-200,420 Q500,340 1200,420" stroke-width="0.9"/>' +
    '<path d="M-260,560 Q500,440 1260,560" stroke-width="1.1"/>'
  return (
    '<svg class="lines" id="' + attr(id) + '" viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<g fill="none" stroke="currentColor" vector-effect="non-scaling-stroke">' + paths + arcs + "</g></svg>"
  )
}

/* ---------------- hero ---------------- */
export function hero(s, mode) {
  const lines = heroLines("heroLines", mode === "m" ? 7 : 11)
  const type = s.hero.words
    .map((w, i) => '<span class="hero-w" data-i="' + i + '">' + esc(w) + "</span>")
    .join("")
  return (
    '<section class="sec no-cv hero" id="hero">' +
      '<div class="hero-pin">' +
        '<div class="hero-bg" data-px="0.06">' + lines + "</div>" +
        '<h1 class="hero-type display">' + type + "</h1>" +
        '<div class="hero-car" id="heroCar">' +
          '<img src="' + attr(s.hero.car) + '" alt="' + attr(s.business.shortName + " detailed vehicle") +
          '" fetchpriority="high" decoding="sync" width="1600" height="900">' +
        "</div>" +
        '<p class="hero-sub body">' + esc(s.hero.sub) + "</p>" +
        '<div class="hero-hint"><span>' + esc(s.hero.scrollHint) + "</span><i></i></div>" +
      "</div>" +
    "</section>"
  )
}

/* ---------------- section 2: process ----------------
   The line is drawn on scroll. Each dot carries its own copy
   block, positioned next to it, which is revealed at the moment
   the line arrives at that dot - not before. */
export function process(s, mode) {
  const steps = s.process.steps
  const n = steps.length
  // Dot positions along the path, as a fraction 0..1 of its length.
  const stops = steps.map((_, i) => (i + 0.5) / n)

  const blocks = steps
    .map((st, i) =>
      '<div class="pr-step" data-i="' + i + '" data-at="' + stops[i].toFixed(4) + '">' +
        '<span class="pr-n label">' + esc(st.n) + " &middot; " + esc(st.title) + "</span>" +
        '<h3 class="pr-word display">' + words(st.word) + "</h3>" +
        '<p class="pr-body body">' + esc(st.body) + "</p>" +
      "</div>"
    )
    .join("")

  // A gentle S down the page. Dots sit on it at the stop fractions.
  const path = mode === "m"
    ? "M80,40 C80,220 220,300 220,480 C220,660 80,740 80,920 C80,1100 200,1180 200,1360"
    : "M120,60 C120,260 620,320 620,520 C620,720 120,780 120,980 C120,1180 640,1240 640,1440"

  const dots = steps
    .map((_, i) => '<circle class="pr-dot" data-i="' + i + '" r="' + (mode === "m" ? 9 : 11) + '" cx="0" cy="0"/>')
    .join("")

  return (
    '<section class="sec pr" id="process">' +
      '<div class="wrap">' +
        '<p class="label pr-label">' + esc(s.process.label) + "</p>" +
        '<div class="pr-stage">' +
          '<svg class="pr-svg" id="prSvg" viewBox="0 0 ' + (mode === "m" ? 300 : 760) + ' 1500" preserveAspectRatio="none" aria-hidden="true">' +
            '<path class="pr-track" d="' + path + '" fill="none"/>' +
            '<path class="pr-live" id="prLive" d="' + path + '" fill="none"/>' +
            '<g class="pr-dots" id="prDots">' + dots + "</g>" +
          "</svg>" +
          '<div class="pr-steps" id="prSteps">' + blocks + "</div>" +
        "</div>" +
      "</div>" +
    "</section>"
  )
}

/* ---------------- section 3: marques ----------------
   Names stack on the left. ONE big mark on the right, swapped
   as the scroll passes each name. No counter, no description. */
export function marques(s, mode) {
  const items = s.marques.items
  const names = items
    .map((m, i) =>
      '<li class="mq-name' + (i === 0 ? " is-on" : "") + '" data-i="' + i + '">' +
      '<span>' + esc(m.name) + "</span></li>"
    )
    .join("")

  // Each mark is rendered twice: an <img> for a real logo file if the
  // client drops one in /marks/, and a type fallback underneath it.
  // The img is removed by the module if it fails to load.
  const marks = items
    .map((m, i) =>
      '<div class="mq-mark' + (i === 0 ? " is-on" : "") + (m.mark ? "" : " is-type") +
        '" data-i="' + i + '">' +
        (m.mark
          ? '<img src="' + attr(m.mark) + '" alt="' + attr(m.name) +
            ' logo" loading="lazy" decoding="async">'
          : "") +
        '<span class="mq-mark-tx display">' + esc(m.name) + "</span>" +
      "</div>"
    )
    .join("")

  return (
    '<section class="sec no-cv mq" id="marques">' +
      '<div class="mq-pin">' +
        '<div class="wrap mq-grid">' +
          '<h2 class="h2 mq-head">' + s.marques.heading.map(w => '<span class="w"><i>' + esc(w) + "</i></span>").join(" ") + "</h2>" +
          '<ul class="mq-names" id="mqNames">' + names + "</ul>" +
          '<div class="mq-stage" id="mqStage">' + marks + "</div>" +
        "</div>" +
      "</div>" +
    "</section>"
  )
}

/* ---------------- section 4: services ---------------- */
export function services(s, mode) {
  const rows = s.services.items
    .map((it, i) =>
      '<article class="sv-row" data-i="' + i + '">' +
        '<div class="sv-copy">' +
          '<span class="label sv-ix">' + String(i + 1).padStart(2, "0") + " / " + String(s.services.items.length).padStart(2, "0") + "</span>" +
          '<h3 class="sv-title display">' + words(it.title) + "</h3>" +
          '<p class="sv-body body">' + words(it.body) + "</p>" +
        "</div>" +
        '<div class="sv-media" data-tilt>' +
          '<div class="sv-media-in">' +
            '<img src="' + attr(it.img) + '" alt="' + attr(it.title) + '" loading="lazy" decoding="async" width="1200" height="800">' +
          "</div>" +
        "</div>" +
      "</article>"
    )
    .join("")

  return (
    '<section class="sec sv" id="services">' +
      '<div class="wrap">' +
        '<p class="label">' + esc(s.services.label) + "</p>" +
        '<div class="sv-list">' + rows + "</div>" +
      "</div>" +
    "</section>"
  )
}

/* ---------------- marquee strip ---------------- */
export function marquee(items, id) {
  const run = items.map(t => "<span>" + esc(t) + "</span>").join('<em aria-hidden="true">&bull;</em>')
  return (
    '<div class="mr" id="' + attr(id) + '" aria-hidden="true">' +
      '<div class="mr-track">' +
        '<div class="mr-run">' + run + '<em>&bull;</em></div>' +
        '<div class="mr-run">' + run + '<em>&bull;</em></div>' +
      "</div>" +
    "</div>"
  )
}
