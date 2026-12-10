/* The section registry. `weight` is what "prioritize heavy" reads:
   the scheduler spends idle time on the biggest numbers first.
   Image lists are pulled from the config so a re-skin updates the
   prefetch set automatically. */

export const SECTIONS = [
  { id: "process",  sel: "#process",  weight: 3,
    load: () => import("./sections/process.js") },

  { id: "marques",  sel: "#marques",  weight: 5,
    load: () => import("./sections/marques.js") },

  { id: "services", sel: "#services", weight: 10,
    load: () => import("./sections/services.js"),
    assets: s => s.services.items.map(i => i.img) },

  { id: "mr1",      sel: "#mr1",      weight: 1,
    load: () => import("./sections/marquee.js") },

  { id: "pricing",  sel: "#pricing",  weight: 3,
    load: () => import("./sections/pricing.js") },

  { id: "iceberg",  sel: "#iceberg",  weight: 4,
    load: () => import("./sections/iceberg.js") },

  { id: "gallery",  sel: "#gallery",  weight: 9,
    load: () => import("./sections/gallery.js"),
    assets: s => s.gallery.items.map(i => i.img) },

  { id: "voices",   sel: "#voices",   weight: 6,
    load: () => import("./sections/testimonials.js"),
    assets: s => s.testimonials.items.map(i => i.img) },

  { id: "book",     sel: "#book",     weight: 2,
    load: () => import("./sections/booking.js") },

  { id: "runaround",sel: "#runaround",weight: 7,
    load: () => import("./sections/runaround.js"),
    assets: s => [s.runaround.car] },

  { id: "mr2",      sel: "#mr2",      weight: 1,
    load: () => import("./sections/marquee.js") },

  { id: "faq",      sel: "#faq",      weight: 2,
    load: () => import("./sections/faq.js") }
]
