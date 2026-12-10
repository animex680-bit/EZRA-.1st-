/* ============================================================
   SITE CONFIG — the only file you edit to re-skin this template.
   Change the business name, logo, phone, prices, numbers, copy
   and images here. No other file needs touching.
   ============================================================ */

const CDN = "https://framerusercontent.com/images/"

export const site = {
  /* ---------- BUSINESS IDENTITY ---------- */
  business: {
    name: "VELOZ STUDIO",
    shortName: "Veloz",
    tagline: "Automotive detailing & restoration",
    // Logo: set `src` to an image path to use a graphic mark instead of text.
    logo: { text: "VELOZ STUDIO", src: null },
    phone: "+1 (000) 000-0000",
    email: "hello@example.com",
    address: "",
    bookingUrl: "#book",
    // Where the booking form POSTs. null = form is inert (no destination yet).
    formEndpoint: null
  },

  /* ---------- NAV ---------- */
  nav: [
    { label: "SERVICES", href: "#services" },
    { label: "PRICING", href: "#pricing" },
    { label: "GALLERY", href: "#gallery" },
    { label: "ABOUT", href: "#process" },
    { label: "CONTACT", href: "#book" }
  ],
  navCta: { label: "BOOK NOW", href: "#book" },

  /* ---------- HERO ---------- */
  hero: {
    words: ["DETAIL.", "RESTORE.", "REDEFINE."],
    sub: "Paint correction, ceramic coating and restoration for cars that deserve it.",
    car: CDN + "LRYwQ6byL58FKCBHNojjLyVYBo.png",
    scrollHint: "SCROLL"
  },

  /* ---------- BEFORE / AFTER REVEAL ---------- */
  beforeAfter: {
    label: "THE DIFFERENCE",
    before: { img: CDN + "Tq5clp4oxSUS45bm8HExGAkgM.png", caption: "BEFORE \u00b7 DIRTY & MUD" },
    after:  { img: CDN + "LRYwQ6byL58FKCBHNojjLyVYBo.png", caption: "AFTER \u00b7 SPOTLESS & GLOSSY" },
    // Where the divider sits when the section first arrives, 0-1.
    start: 0.62,
    hint: "Drag"
  },

  /* ---------- TRUST / STATS BAND ----------
     OFF by default and deliberately empty. These are business claims, so
     nothing is invented here: put YOUR OWN verified figures in and flip
     `enabled` to true. Each number counts up from zero when it scrolls in.
     `value` is the number, `suffix` what follows it ("+", "%", "/5").   */
  stats: {
    enabled: false,
    items: [
      { value: null, suffix: "/5", decimals: 1, label: "RATING",      note: "" },
      { value: null, suffix: "+",  decimals: 0, label: "CARS DETAILED", note: "" },
      { value: null, suffix: "%",  decimals: 0, label: "RETURN RATE",  note: "" }
    ]
  },

  /* ---------- ROTATING WORD BAND ---------- */
  wordCycle: {
    prefix: "We",
    words: ["DETAIL.", "CORRECT.", "PROTECT.", "RESTORE."],
    holdMs: 1700
  },

  /* ---------- SECTION 2 — PROCESS ---------- */
  process: {
    label: "THE PROCESS",
    steps: [
      { n: "01", word: "Inspect.",      title: "Inspect",       body: "Paint-depth readings and light-box inspection on every panel before anything touches the car." },
      { n: "02", word: "Cleanse.",      title: "Decontaminate", body: "Snow foam, iron fallout remover and clay. The surface is stripped back to bare, clean paint." },
      { n: "03", word: "Correct.",      title: "Correct",       body: "Multi-stage machine polishing levels swirls, haze and scratches out of the clear coat." },
      { n: "04", word: "Protect.",      title: "Protect",       body: "Ceramic coating or paint protection film locks the finish in so it stays this way." }
    ]
  },

  /* ---------- SECTION 3 — MARQUES ---------- */
  marques: {
    heading: ["The", "marques", "we", "know", "by", "heart."],
    // `mark` is the big logo shown on the right-hand side.
    // Leave it null and the brand name is drawn large instead (no request
    // is made). Put your own logo files in /public/marks/ and point at
    // them - e.g. mark: "/marks/porsche.svg" - to use the real crests.
    // Car-maker logos are trademarked, so they are not shipped with this
    // template; supply the ones you are licensed to use.
    items: [
      { name: "PORSCHE",       mark: null },
      { name: "FERRARI",       mark: null },
      { name: "LAMBORGHINI",   mark: null },
      { name: "MCLAREN",       mark: null },
      { name: "BMW",           mark: null },
      { name: "MERCEDES-BENZ", mark: null },
      { name: "AUDI",          mark: null },
      { name: "TESLA",         mark: null }
    ]
  },

  /* ---------- SECTION 4 — SERVICES ---------- */
  services: {
    label: "OUR SERVICES",
    // 3D tilt steepness. 1.0 = baseline; 1.2 = 20% steeper.
    tiltScale: 1.2,
    items: [
      { title: "HAND WASH & DRY",  body: "A thorough hand wash is the safest way to reset your car's exterior without rushing the details.", img: CDN + "B8Ozxq6QSbRHEwBrS2mVDe4ekEY.jpg" },
      { title: "CERAMIC COATING",  body: "Ceramic coating gives your paint a durable, glossy layer that helps repel water, grime, and everyday contaminants.", img: CDN + "NfbYoqfMUBKBFzfvOCxZ6tv98.jpg" },
      { title: "INTERIOR DETAIL",  body: "Our interior detail refreshes the spaces you use every day, from seats and carpets to vents, consoles, and door panels.", img: CDN + "pXj8OuiEcJXvgiE3OhpQvxy8BDI.jpg" },
      { title: "PAINT POLISH",     body: "Paint polishing restores clarity when light swirls, haze, and fine marks dull the finish.", img: CDN + "5fY0dJiUeKroCNA3ntxbKctSLxk.jpg" },
      { title: "WHEEL & TIRE CARE",body: "Wheels and tires carry some of the toughest road grime, including brake dust that can cling to intricate surfaces.", img: CDN + "86zwjKKey92ulaygMhFsva9li0w.jpg" },
      { title: "PPF INSTALL",      body: "Paint protection film helps defend vulnerable panels against stone chips, scuffs, and daily abrasion while keeping the original finish visible.", img: CDN + "WNTWsDBs6wr4GWBUVno8GiRCw.jpg" }
    ]
  },

  /* ---------- MARQUEE STRIPS ---------- */
  marquees: {
    one: ["NO SHORTCUTS", "NO SWIRLS", "NO COMPROMISE"],
    two: ["STRAIGHT ANSWERS", "NO SURPRISES", "FIXED QUOTES"]
  },

  /* ---------- PRICING ---------- */
  pricing: {
    label: "PRICING",
    yearlyDiscount: 0.10,
    sizes: ["Sedan / Coupe", "SUV / Crossover", "Truck / Van"],
    plans: [
      { name: "Express Wash",    duration: "30 min",  blurb: "Exterior wash + dry",                prices: [49, 69, 89],    popular: false },
      { name: "Full Detail",     duration: "2.5 hrs", blurb: "Interior + exterior",                prices: [149, 199, 249], popular: true  },
      { name: "Ceramic Package", duration: "5-6 hrs", blurb: "Paint prep + ceramic protection",    prices: [399, 499, 599], popular: false }
    ],
    cta: { label: "Book now", href: "#book" }
  },

  /* ---------- ICEBERG ---------- */
  iceberg: {
    label: "BENEATH",
    heading: "You see the gloss. We obsess over the 90% under it.",
    sub: "A mirror finish is the last 10 percent of the job.",
    layers: [
      { title: "What you see",            short: "The 10%",     items: ["Mirror-deep gloss", "Showroom interior", "Spotless wheels & glass"] },
      { title: "Prep & decontamination",  short: "Prep",        items: ["Paint-depth readings on every panel", "Iron fallout removal", "Clay bar decontamination", "Panel wipe to bare clear coat"] },
      { title: "Correction & restoration",short: "Correction",  items: ["Multi-stage machine polishing", "Wet sanding of defects", "Trim and rubber reconditioning", "Rust treatment and sealing"] },
      { title: "Protection & aftercare",  short: "Protection",  items: ["Ceramic coating with infrared cure", "Edge-wrapped paint protection film", "Maintenance wash plan", "Annual inspection"] }
    ]
  },

  /* ---------- GALLERY ---------- */
  gallery: {
    label: "THE GARAGE",
    heading: ["Six", "garages.", "One", "obsession."],
    items: [
      { title: "Sports",    img: CDN + "H4b67u4uonECCOl2sRx0i7A4Q.jpg" },
      { title: "SUV",       img: CDN + "M6RRMQrcSiis7XgkqgRsCvmOI.jpg" },
      { title: "Muscle",    img: CDN + "YnPBsQ2bQCZyhKe3VTdXTFXcQU.jpg" },
      { title: "Classic",   img: CDN + "GKzYXO1FyROyhMZKTDAHhbKjt74.jpg" },
      { title: "Supercar",  img: CDN + "0yQAiKyw8Sffb3A84ejsqpAbfE.webp" },
      { title: "Electric",  img: CDN + "2ly0RApbd0G4Pq0JAEza9UcuhlU.webp" }
    ]
  },

  /* ---------- TESTIMONIALS ----------
     `img` is a placeholder until the client's own character images are
     supplied. `stars` drives the one-by-one star reveal. ---------- */
  testimonials: {
    label: "VOICES",
    heading: "THE FINISH SPEAKS FOR ITSELF",
    items: [
      { name: "Jordan Lee",  role: "Architect",        stars: 5, img: CDN + "zSOCyAgUxB8c80ABLV7GmNbh9a4.webp", quote: "The finish was exceptional. Every panel has depth again, and the interior feels carefully restored. The team noticed details I would have missed." },
      { name: "Maya Patel",  role: "Product Designer", stars: 5, img: CDN + "OKVFjzihQiuodkTeHu4QyqV2U.webp",   quote: "The paint looks rich and even, the wheels are spotless, and nothing feels rushed. You can see the care in the smallest details." },
      { name: "Noah Carter", role: "Photographer",     stars: 5, img: CDN + "DgnrJoXeCVJoHdJgJAxFH5wk7VE.webp", quote: "I spend my days noticing reflections, so the clarity of this finish stood out immediately. The cabin feels fresh, never overtreated." },
      { name: "Elena Brooks",role: "Creative Director",stars: 5, img: CDN + "GrhYREwXfbEauHxCZUD1AwJ1E.png",    quote: "The coating brought out the color beautifully, and every edge was finished with care. My car looks fantastic in daylight." }
    ]
  },

  /* ---------- BOOKING CTA ---------- */
  booking: {
    heading: "Tell us about the car. We'll take it from there.",
    sub: "Send the model, the condition and what you want out of it. We reply with a fixed quote.",
    fields: [
      { name: "name",    label: "Your name",        type: "text",  required: true },
      { name: "contact", label: "Email or phone",   type: "text",  required: true },
      { name: "vehicle", label: "Vehicle",          type: "text",  required: true },
      { name: "service", label: "Service",          type: "select", options: ["Express Wash", "Full Detail", "Ceramic Package", "Not sure yet"] },
      { name: "notes",   label: "Anything we should know", type: "textarea", required: false }
    ],
    submit: "SEND IT"
  },

  /* ---------- RUNAROUND (planet + car) ---------- */
  runaround: {
    text: "Every car that leaves here has been looked at closely enough to find the things nobody else found. That is the whole job. No shortcuts, no filler, no excuses.",
    car: CDN + "ZLpubUZNfF84f65mXdsqqAfvfE.png"
  },

  /* ---------- FAQ + BOT ---------- */
  faq: {
    label: "FREQUENTLY ASKED QUESTIONS",
    items: [
      { q: "How do I book a detail?", a: "Use the Book Now button to reach our contact form. Tell us your vehicle model, the service you are interested in, and your preferred date. We will help confirm the right package and an available time." },
      { q: "How long will my appointment take?", a: "As a guide, an Express Wash takes about 30 minutes, a Full Detail around 2.5 hours, and a Ceramic Package around 5-6 hours. The exact time depends on your vehicle and its condition." },
      { q: "Does vehicle size affect the price?", a: "Yes. Select Sedan / Coupe, SUV / Crossover, or Truck / Van in the pricing table to see the corresponding rates. If your vehicle needs extra care, contact us for a tailored estimate." },
      { q: "What is included in a full detail?", a: "A Full Detail combines interior and exterior care. We clean the cabin surfaces and refresh the outside of the vehicle. Tell us about any specific areas of concern when you book." },
      { q: "What does ceramic coating do?", a: "Ceramic coating adds a protective finish to prepared paint and makes regular cleaning easier. The Ceramic Package includes paint preparation and the coating application; ongoing care helps preserve its appearance." },
      { q: "Do I need to prepare my car before the visit?", a: "Please remove personal belongings from the cabin and boot. Everything else is on us." }
    ],
    bot: {
      name: "VELOZ ASSISTANT",
      greeting: "Ask me anything about the work, the prices or the booking.",
      // Keyword-matched answers. No network calls, no API key, instant.
      // Add your own pairs; `fallback` covers anything unmatched.
      answers: [
        { keys: ["price", "cost", "how much", "quote", "rate"], a: "Express Wash starts at $49, Full Detail at $149 and the Ceramic Package at $399, for a sedan or coupe. SUVs and trucks are priced above that in the pricing table." },
        { keys: ["long", "time", "hours", "duration", "take"],  a: "Express Wash is about 30 minutes, Full Detail about 2.5 hours, Ceramic Package 5-6 hours." },
        { keys: ["book", "appointment", "schedule", "when"],    a: "Use the form just above the FAQ. Send your vehicle, the service and a preferred date and we reply with a fixed quote." },
        { keys: ["ceramic", "coating"],                         a: "Ceramic coating is a protective layer applied to prepared paint. It adds gloss, repels water and makes washing easier. Our Ceramic Package includes the paint prep and the coating." },
        { keys: ["ppf", "film", "protection film"],             a: "Paint protection film is a clear layer over the panels most likely to take stone chips. We wrap the edges so there is no visible lip." },
        { keys: ["interior", "seats", "carpet"],                a: "The interior detail covers seats, carpets, vents, consoles and door panels. Leather is cleaned and conditioned separately." },
        { keys: ["suv", "truck", "van", "size"],                a: "Size changes the price. Sedan / Coupe is the base rate, SUV / Crossover is one step up, Truck / Van one more." },
        { keys: ["where", "location", "address"],               a: "Send us a message through the form and we will confirm the address and the available slots." },
        { keys: ["scratch", "swirl", "polish", "correct"],      a: "Multi-stage machine polishing levels swirls, haze and light scratches out of the clear coat. Deeper damage is assessed first with paint-depth readings." }
      ],
      fallback: "I do not have that one. Send it through the form above and a person will answer you directly.",
      suggestions: ["How much is a full detail?", "How long does ceramic take?", "Do you do interiors?"]
    }
  },

  /* ---------- THEME ---------- */
  theme: {
    ink: "#0d0d0f",
    paper: "#f4f1ec",
    accent: "#c8231a",
    muted: "#8c8880"
  }
}

export default site
