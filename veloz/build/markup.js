import * as A from "./markup-a.js"
import * as B from "./markup-b.js"
import { esc } from "./esc.js"

/* Section order, as requested:
   hero, process, marques, services, strip, pricing, iceberg,
   gallery, testimonials, BOOKING CTA, runaround (planet+car),
   strip, FAQ + bot last, footer. */
export function pageBody(s, mode) {
  return [
    A.header(s, mode),
    '<main id="main">',
    A.hero(s, mode),
    A.process(s, mode),
    A.marques(s, mode),
    A.services(s, mode),
    A.marquee(s.marquees.one, "mr1"),
    B.pricing(s, mode),
    B.iceberg(s, mode),
    B.gallery(s, mode),
    B.testimonials(s, mode),
    B.booking(s, mode),
    B.runaround(s, mode),
    A.marquee(s.marquees.two, "mr2"),
    B.faq(s, mode),
    "</main>",
    B.footer(s)
  ].join("\n")
}

/** <head> bits that depend on the config. */
export function pageHead(s, mode) {
  const t = s.theme
  return [
    "<title>" + esc(s.business.name) + " — " + esc(s.business.tagline) + "</title>",
    '<meta name="description" content="' + esc(s.hero.sub) + '">',
    '<meta name="theme-color" content="' + esc(t.ink) + '">',
    '<link rel="canonical" href="/">',
    // Tell the browser about the image CDN before the first image is hit.
    '<link rel="preconnect" href="https://framerusercontent.com" crossorigin>',
    '<link rel="preconnect" href="https://fonts.googleapis.com">',
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    '<link rel="preload" as="image" href="' + esc(s.hero.car) + '" fetchpriority="high">',
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Space+Grotesk:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap">',
    "<style>:root{" +
      "--ink:" + t.ink + ";--paper:" + t.paper + ";--accent:" + t.accent + ";--muted:" + t.muted +
    "}</style>",
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
  ].join("\n")
}

/** Vite plugin: inject the generated markup into both index.html files. */
export function velozHtml(siteLoader) {
  return {
    name: "veloz-html",
    enforce: "pre",
    async transformIndexHtml(html, ctx) {
      const s = await siteLoader()
      const mode = /(^|\/)mobile\//.test(ctx.path || ctx.filename || "") ? "m" : "d"
      return html
        .replace("<!--VELOZ_HEAD-->", pageHead(s, mode))
        .replace("<!--VELOZ_BODY-->", pageBody(s, mode))
    }
  }
}
