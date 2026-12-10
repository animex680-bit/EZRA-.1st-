import { esc, attr, words } from "./esc.js"
import { heroLines } from "./markup-a.js"

/* ---------------- pricing ----------------
   Desktop: three cards side by side, cursor-reactive glass.
   Mobile: size pills + billing switch + three COMPACT rows that
   are sized to fit inside one 100svh screen together with the
   header. Measured, not guessed - see the pricing module. */
export function pricing(s, mode) {
  const p = s.pricing
  const sizePills =
    '<div class="pc-sizes" role="tablist" aria-label="Vehicle size">' +
    p.sizes
      .map((sz, i) =>
        '<button class="pc-size' + (i === 0 ? " is-on" : "") + '" role="tab" data-size="' + i +
        '" aria-selected="' + (i === 0) + '">' + esc(sz) + "</button>"
      )
      .join("") +
    "</div>"

  const billing =
    '<div class="pc-bill">' +
      '<button class="pc-b is-on" data-bill="m" aria-pressed="true">Monthly</button>' +
      '<button class="pc-b" data-bill="y" aria-pressed="false">Yearly</button>' +
      '<span class="pc-save">Save ' + Math.round(p.yearlyDiscount * 100) + "%</span>" +
    "</div>"

  const cards = p.plans
    .map((pl, i) =>
      '<article class="pc-card' + (pl.popular ? " is-pop" : "") + '" data-i="' + i + '"' +
        ' data-prices="' + attr(pl.prices.join(",")) + '">' +
        (pl.popular ? '<span class="pc-badge label">Most popular</span>' : "") +
        '<h3 class="pc-name">' + esc(pl.name) + "</h3>" +
        '<p class="pc-meta label"><span class="pc-sz">' + esc(p.sizes[0]) + "</span> &middot; " + esc(pl.duration) + "</p>" +
        '<p class="pc-price"><span class="pc-cur">$</span><span class="pc-val">' + pl.prices[0] + '</span><span class="pc-per">/mo</span></p>' +
        '<p class="pc-blurb body">' + esc(pl.blurb) + "</p>" +
        '<a class="pc-go" href="' + attr(p.cta.href) + '">' + esc(p.cta.label) + "</a>" +
      "</article>"
    )
    .join("")

  return (
    '<section class="sec pc' + (mode === "m" ? " pc-compact" : "") + '" id="pricing">' +
      '<div class="wrap">' +
        '<div class="pc-head">' +
          '<p class="label">' + esc(p.label) + "</p>" +
          sizePills + billing +
        "</div>" +
        '<div class="pc-cards" id="pcCards">' + cards + "</div>" +
      "</div>" +
    "</section>"
  )
}

/* ---------------- iceberg ----------------
   The words live INSIDE the ice. Each band is a tap target; a tap
   opens a mini panel with that layer's detail at a readable size. */
export function iceberg(s, mode) {
  const L = s.iceberg.layers
  // Band geometry in viewBox units. y0/y1 are the band's top/bottom.
  const W = 600, H = 820, WATER = 236
  const bands = [
    { y0: 40,  y1: WATER },
    { y0: WATER, y1: 400 },
    { y0: 400, y1: 580 },
    { y0: 580, y1: 790 }
  ]
  const tipPath = "M300,44 L196,236 L410,236 Z"
  const bandPath = (i, b) => {
    // Widening slabs with a jagged left and right edge.
    const spread = 70 + i * 86
    const lx = 300 - 112 - spread, rx = 300 + 110 + spread
    const lx2 = 300 - 104 - spread * 1.15, rx2 = 300 + 118 + spread * 1.12
    return "M" + lx + "," + b.y0 + " L" + rx + "," + b.y0 +
           " L" + rx2 + "," + ((b.y0 + b.y1) / 2) +
           " L" + (rx2 - 26) + "," + b.y1 +
           " L" + (lx2 + 18) + "," + b.y1 +
           " L" + lx2 + "," + ((b.y0 + b.y1) / 2) + " Z"
  }

  const shapes =
    '<path class="ic-tip" d="' + tipPath + '"/>' +
    bands
      .slice(1)
      .map((b, k) => '<path class="ic-band" data-i="' + (k + 1) + '" d="' + bandPath(k, b) + '"/>')
      .join("") +
    '<line class="ic-water" x1="0" y1="' + WATER + '" x2="' + W + '" y2="' + WATER + '"/>'

  // HTML labels sit over the SVG at each band's centre, so the words
  // read as if they were printed into the ice.
  const labels = L.map((l, i) => {
    const b = bands[i]
    const cy = ((b.y0 + b.y1) / 2 / H) * 100
    return (
      '<button class="ic-lab" data-i="' + i + '" style="top:' + cy.toFixed(2) + '%" ' +
      'aria-expanded="false"><span class="ic-lab-sm label">' + esc(l.short) + "</span>" +
      '<span class="ic-lab-t">' + esc(l.title) + "</span></button>"
    )
  }).join("")

  const panels = L.map((l, i) =>
    '<div class="ic-panel" data-i="' + i + '" hidden>' +
      '<h4>' + esc(l.title) + "</h4>" +
      "<ul>" + l.items.map(x => "<li>" + esc(x) + "</li>").join("") + "</ul>" +
      '<button class="ic-close" aria-label="Close">&times;</button>' +
    "</div>"
  ).join("")

  return (
    '<section class="sec ic' + (mode === "m" ? " ic-sm" : "") + '" id="iceberg">' +
      '<div class="wrap">' +
        '<p class="label">' + esc(s.iceberg.label) + "</p>" +
        '<h2 class="h2 ic-head">' + words(s.iceberg.heading) + "</h2>" +
        '<p class="body ic-sub">' + esc(s.iceberg.sub) + "</p>" +
        '<div class="ic-stage" id="icStage">' +
          '<svg class="ic-svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + attr(s.iceberg.heading) + '">' +
            shapes +
          "</svg>" +
          '<div class="ic-labs">' + labels + "</div>" +
          '<div class="ic-panels">' + panels + "</div>" +
        "</div>" +
      "</div>" +
    "</section>"
  )
}

/* ---------------- gallery ---------------- */
export function gallery(s, mode) {
  const cards = s.gallery.items
    .map((g, i) =>
      '<figure class="gl-card" data-i="' + i + '" tabindex="0">' +
        '<img src="' + attr(g.img) + '" alt="' + attr(g.title) + '" loading="lazy" decoding="async" width="900" height="1200">' +
        '<figcaption class="label">' + esc(g.title) + "</figcaption>" +
      "</figure>"
    )
    .join("")
  return (
    '<section class="sec gl" id="gallery">' +
      '<div class="wrap">' +
        '<p class="label">' + esc(s.gallery.label) + "</p>" +
        '<h2 class="h2">' + s.gallery.heading.map(w => '<span class="w"><i>' + esc(w) + "</i></span>").join(" ") + "</h2>" +
        '<div class="gl-rail" id="glRail">' + cards + "</div>" +
      "</div>" +
    "</section>"
  )
}

/* ---------------- testimonials ----------------
   Stars are empty in the markup and filled one by one as the
   section scrolls in, so the rating "counts up" on screen. */
export function testimonials(s, mode) {
  const cards = s.testimonials.items
    .map((t, i) => {
      const stars = Array.from({ length: 5 }, (_, k) =>
        '<span class="ts-star' + (k < t.stars ? " is-due" : "") + '" data-k="' + k + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6.1 6.7.9-4.9 4.6 1.2 6.6L12 17.6 6.1 20.8l1.2-6.6L2.4 9.6l6.7-.9z"/></svg>' +
        "</span>"
      ).join("")
      return (
        '<article class="ts-card" data-i="' + i + '">' +
          '<div class="ts-top">' +
            '<img class="ts-face" src="' + attr(t.img) + '" alt="" loading="lazy" decoding="async" width="96" height="96">' +
            '<div><p class="ts-name">' + esc(t.name) + "</p>" +
            '<p class="ts-role label">' + esc(t.role) + "</p></div>" +
          "</div>" +
          '<div class="ts-stars" role="img" aria-label="' + t.stars + ' out of 5">' + stars + "</div>" +
          '<blockquote class="ts-quote body">' + esc(t.quote) + "</blockquote>" +
        "</article>"
      )
    })
    .join("")

  return (
    '<section class="sec ts" id="voices">' +
      '<div class="wrap">' +
        '<p class="label">' + esc(s.testimonials.label) + "</p>" +
        '<h2 class="h2">' + words(s.testimonials.heading) + "</h2>" +
        '<div class="ts-grid">' + cards + "</div>" +
      "</div>" +
    "</section>"
  )
}

/* ---------------- booking CTA (sits ABOVE the runaround) ---------------- */
export function booking(s, mode) {
  const b = s.booking
  const fields = b.fields
    .map(f => {
      const id = "bk_" + f.name
      let input
      if (f.type === "textarea") {
        input = '<textarea id="' + id + '" name="' + attr(f.name) + '" rows="3"' + (f.required ? " required" : "") + "></textarea>"
      } else if (f.type === "select") {
        input =
          '<select id="' + id + '" name="' + attr(f.name) + '">' +
          f.options.map(o => '<option value="' + attr(o) + '">' + esc(o) + "</option>").join("") +
          "</select>"
      } else {
        input = '<input id="' + id + '" name="' + attr(f.name) + '" type="text"' + (f.required ? " required" : "") + ">"
      }
      return '<p class="bk-f' + (f.type === "textarea" ? " bk-f-wide" : "") + '"><label for="' + id + '">' + esc(f.label) + "</label>" + input + "</p>"
    })
    .join("")

  return (
    '<section class="sec bk" id="book">' +
      '<div class="bk-bg" data-px="-0.08">' + heroLines("bkLines", mode === "m" ? 7 : 13) + "</div>" +
      '<div class="wrap bk-grid">' +
        "<div>" +
          '<h2 class="bk-head display">' + words(b.heading) + "</h2>" +
          '<p class="body bk-sub">' + esc(b.sub) + "</p>" +
        "</div>" +
        '<form class="bk-form" id="bkForm" novalidate>' + fields +
          '<p class="bk-act"><button class="bk-go" type="submit">' + esc(b.submit) + "</button>" +
          '<span class="bk-note" id="bkNote" role="status"></span></p>' +
        "</form>" +
      "</div>" +
    "</section>"
  )
}

/* ---------------- runaround (planet + car), now BELOW the CTA ---------------- */
export function runaround(s, mode) {
  return (
    '<section class="sec ra" id="runaround">' +
      '<div class="wrap ra-wrap">' +
        '<div class="ra-planet" id="raPlanet" aria-hidden="true">' +
          '<img src="' + attr(s.runaround.car) + '" alt="" loading="lazy" decoding="async" width="900" height="500">' +
        "</div>" +
        '<p class="ra-text" id="raText">' + words(s.runaround.text) + "</p>" +
      "</div>" +
    "</section>"
  )
}

/* ---------------- FAQ + bot (bottom of the page) ---------------- */
export function faq(s, mode) {
  const items = s.faq.items
    .map((f, i) =>
      '<div class="fq-item" data-i="' + i + '">' +
        '<button class="fq-q" aria-expanded="false" id="fqq' + i + '" aria-controls="fqa' + i + '">' +
          "<span>" + esc(f.q) + '</span><i aria-hidden="true"></i>' +
        "</button>" +
        '<div class="fq-a" id="fqa' + i + '" role="region" aria-labelledby="fqq' + i + '" hidden>' +
          "<p>" + esc(f.a) + "</p>" +
        "</div>" +
      "</div>"
    )
    .join("")

  const bot = s.faq.bot
  const chips = bot.suggestions.map(q => '<button class="bt-chip" data-q="' + attr(q) + '">' + esc(q) + "</button>").join("")

  return (
    '<section class="sec fq" id="faq">' +
      '<div class="wrap">' +
        '<p class="label">' + esc(s.faq.label) + "</p>" +
        '<div class="fq-grid">' +
          '<div class="fq-list">' + items + "</div>" +
          '<aside class="bt">' +
            '<button class="bt-trigger" id="btTrigger" aria-expanded="false" aria-controls="btPanel">' +
              '<span class="bt-av" aria-hidden="true">' +
                '<svg viewBox="0 0 64 64"><rect class="bt-head" x="12" y="16" width="40" height="32" rx="12"/>' +
                '<circle class="bt-eye" cx="25" cy="32" r="4"/><circle class="bt-eye" cx="39" cy="32" r="4"/>' +
                '<path class="bt-ant" d="M32 16V8M26 8h12"/></svg>' +
              "</span>" +
              '<span class="bt-trigger-tx"><strong>' + esc(bot.name) + "</strong><em>Tap to ask</em></span>" +
            "</button>" +
            '<div class="bt-panel" id="btPanel" hidden>' +
              '<div class="bt-head-row"><strong>' + esc(bot.name) + "</strong>" +
                '<button class="bt-x" id="btClose" aria-label="Close">&times;</button></div>' +
              '<div class="bt-log" id="btLog" role="log" aria-live="polite">' +
                '<p class="bt-msg bt-bot">' + esc(bot.greeting) + "</p>" +
              "</div>" +
              '<div class="bt-chips">' + chips + "</div>" +
              '<form class="bt-form" id="btForm">' +
                '<input id="btIn" type="text" autocomplete="off" placeholder="Type your question" aria-label="Your question">' +
                '<button type="submit" aria-label="Send">&rarr;</button>' +
              "</form>" +
            "</div>" +
          "</aside>" +
        "</div>" +
      "</div>" +
    "</section>"
  )
}

/* ---------------- footer ---------------- */
export function footer(s) {
  return (
    '<footer class="ft">' +
      '<div class="wrap ft-in">' +
        '<p class="ft-logo display">' + esc(s.business.name) + "</p>" +
        '<div class="ft-cols">' +
          "<div>" + s.nav.map(n => '<a href="' + attr(n.href) + '">' + esc(n.label) + "</a>").join("") + "</div>" +
          '<div><a href="tel:' + attr(s.business.phone.replace(/[^+\d]/g, "")) + '">' + esc(s.business.phone) + "</a>" +
          '<a href="mailto:' + attr(s.business.email) + '">' + esc(s.business.email) + "</a></div>" +
        "</div>" +
        '<p class="ft-fine label">&copy; <span id="yr"></span> ' + esc(s.business.name) + " &middot; " + esc(s.business.tagline) + "</p>" +
      "</div>" +
    "</footer>"
  )
}
