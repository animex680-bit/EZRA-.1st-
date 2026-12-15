// ---------------------------------------------------------------------------
// VELOZ STUDIO — the only file you edit to resell this template.
// Business name, contact details, prices, copy and photographs all live here.
// Nothing in src/ hard-codes a business fact.
// ---------------------------------------------------------------------------

export default {
  business: {
    name: "Veloz Studio",
    shortName: "Veloz",
    initials: "VS",
    tagline: "Detail. Restore. Redefine.",
    // TODO(owner): replace with the studio's real details before launch.
    phone: "",
    email: "",
    address: "",
    instagram: "#",
    year: 2026,
    legalName: "Velozity Studio",
  },

  nav: {
    links: [
      { label: "Services", href: "#services" },
      { label: "Pricing", href: "#pricing" },
      { label: "Gallery", href: "#garage" },
      { label: "About", href: "#point" },
      { label: "Contact", href: "#book" },
    ],
    cta: { label: "Book now", href: "#book" },
  },

  hero: {
    lines: ["Detail.", "Restore.", "Redefine."],
    beforeLabel: "Before · dirty & mud",
    afterLabel: "After · spotless & glossy",
    car: "hero-car",
  },

  // Section 2 — the process path. Short words only; the big display words
  // that used to sit on the right have been removed at the owner's request.
  process: {
    steps: [
      {
        index: "01",
        title: "Inspect",
        body: "Paint-depth readings and light-box inspection on every panel before anything touches the car.",
      },
      {
        index: "02",
        title: "Decontaminate",
        body: "Snow foam, iron fallout remover and clay. The surface is stripped back to bare, clean paint.",
      },
      {
        index: "03",
        title: "Correct",
        body: "Multi-stage machine polishing levels swirls, haze and scratches out of the clear coat.",
      },
      {
        index: "04",
        title: "Protect",
        body: "Ceramic coating or paint protection film locks the finish in so it stays this way.",
      },
    ],
  },

  marques: {
    heading: "The marques we know by heart.",
    items: [
      { name: "Porsche", mark: "porsche", body: "Paint-to-Sample colours matched by code. GT wings, carbon aero and Alcantara handled to factory spec." },
      { name: "Ferrari", mark: "ferrari", body: "Rosso that stays deep. Soft clear coat corrected slowly, by hand, with the panel temperature watched." },
      { name: "Lamborghini", mark: "lamborghini", body: "Sharp creases, matte Opaco finishes and carbon weave kept flat, even and free of polish residue." },
      { name: "McLaren", mark: "mclaren", body: "Carbon tubs, dihedral doors and thin factory paint. Every edge taped before a machine goes near it." },
      { name: "BMW", mark: "bmw", body: "M paint, Frozen matte and piano-black trim kept swirl-free long after the first wash." },
      { name: "Mercedes-Benz", mark: "mercedes", body: "AMG paint and Nappa leather. Cabin surfaces cleaned pH-balanced and finished matte, never greasy." },
      { name: "Audi", mark: "audi", body: "Daytona to Nardo grey. Wheel barrels off the car, cleaned by hand and sealed against brake dust." },
      { name: "Tesla", mark: "tesla", body: "Thin factory paint measured before any correction, then coated so the finish survives the charger queue." },
    ],
  },

  trust: {
    quote: "The attention to detail is insane. My car has never looked better.",
    attribution: "— Verified Customer",
    // TODO(owner): put the studio's real numbers in. A stat left at "" or 0 is
    // not rendered, so nothing is claimed until a real figure is filled in.
    stats: [
      { value: "", suffix: "", label: "Rating", note: "verified reviews" },
      { value: "", suffix: "+", label: "Cars detailed", note: "Serviced since 2022" },
      { value: "", suffix: "%", label: "Return rate", note: "Customers come back monthly" },
    ],
  },

  services: {
    eyebrow: "Our services",
    items: [
      { n: "01", title: "Handwash & Dry", img: "svc-1", body: "Two buckets, pH-neutral foam and plush microfibre. Filtered-air dried, so nothing touches the paint twice." },
      { n: "02", title: "Ceramic Coating", img: "svc-2", body: "A 9H coating laid over corrected paint and cured overnight. Water sheets straight off and wash time halves." },
      { n: "03", title: "Interior Detail", img: "svc-3", body: "Hot extraction through the carpets, steam into the vents and seams, pH-balanced cleaner on the leather. Finished matte, never greasy." },
      { n: "04", title: "Paint Polish", img: "svc-4", body: "Multi-stage machine polish under light boxes. Swirls, haze and sanding marks cut out of the clear coat, not filled in." },
      { n: "05", title: "Wheel & Tire Care", img: "svc-5", body: "Wheels come off. Barrels and calipers cleaned by hand, iron fallout dissolved, then sealed so brake dust rinses away." },
      { n: "06", title: "PPF Install", img: "svc-6", body: "Bulk-cut film wrapped around every edge. The nose, mirrors and sills take the stone chips instead of the paint." },
    ],
  },

  pricing: {
    eyebrow: "Pricing",
    heading: "Straight pricing, per vehicle.",
    body: "No packages you didn't ask for. Pick the level of work, pick your vehicle size, and that is the price you pay.",
    sizes: [
      { id: "sedan", label: "Sedan / Coupe", uplift: 0 },
      { id: "suv", label: "SUV / Truck", uplift: 50, note: "Larger vehicle, +$50" },
    ],
    // TODO(owner): confirm these prices.
    plans: [
      {
        kicker: "Regular upkeep",
        name: "Express Wash",
        body: "A proper hand wash and dry that keeps the paint safe between full details.",
        price: 49,
        unit: "/visit",
        cta: "Book an express wash",
        turnaround: "About 60 minutes in the bay",
        features: ["Two-bucket hand wash", "Wheels, tyres and arches", "Bug and tar removal", "Hand dry and spray sealant"],
      },
      {
        kicker: "Most booked",
        name: "Full Detail",
        body: "Inside and out, taken back to a standard you can actually feel.",
        price: 149,
        unit: "/visit",
        featured: true,
        cta: "Book a full detail",
        turnaround: "Half a day in the studio",
        features: ["Everything in Express Wash", "Clay bar decontamination", "Iron fallout removal", "Full interior deep clean", "Leather clean and condition", "Glass and trim dressed"],
      },
      {
        kicker: "Long-term protection",
        name: "Ceramic Package",
        body: "Paint corrected, then sealed under a coating that holds for years.",
        price: 399,
        unit: "/vehicle",
        cta: "Talk to the studio",
        turnaround: "Two to three days, by appointment",
        features: ["Everything in Full Detail", "Single-stage paint correction", "9H ceramic coating", "Coated wheels and glass", "Annual maintenance check", "Written care guide"],
      },
    ],
  },

  iceberg: {
    heading: "You see the gloss. We obsess over the 90% under it.",
    body: "A mirror finish is the last 10 percent of the job.",
    surface: {
      title: "What you see",
      body: "Mirror-deep gloss · Showroom interior · Spotless wheels & glass",
    },
    layers: [
      { title: "Prep & decontamination", body: "Paint-depth readings on every panel, Iron fallout removal, Clay bar decontamination, Panel-by-panel degrease" },
      { title: "Correction & restoration", body: "Multi-stage machine polishing, Wet sanding of defects, Trim and rubber reconditioning, Glass polishing" },
      { title: "Protection & aftercare", body: "Ceramic coating with infrared cure, Edge-wrapped paint protection film, Maintenance wash schedule" },
    ],
  },

  // The gallery corridor. Each category becomes a stretch of wall; its shots
  // become the framed prints you walk past.
  garage: {
    heading: "Three bays. One obsession.",
    hint: "Scroll to walk · tap a picture",
    categories: [
      {
        id: "sports",
        title: "Sports & Supercars",
        blurb: "Thin factory paint, soft clear coats and carbon aero. Corrected slowly, by hand, with panel temperature watched.",
        shots: ["car-ferrari", "car-super", "car-action", "car-editor"],
      },
      {
        id: "suv",
        title: "SUVs & Trucks",
        blurb: "Big panels, bigger contamination. Decontaminated, corrected and sealed to survive the school run.",
        shots: ["car-gwagon", "car-print6", "car-macro"],
      },
      {
        id: "classic",
        title: "Classics & Muscle",
        blurb: "Single-stage paint and forty years of history. Worked panel by panel, with the patina kept where it belongs.",
        shots: ["car-classic", "car-muscle", "car-interior"],
      },
    ],
  },

  testimonials: {
    eyebrow: "What the owners say",
    // TODO(owner): replace with real, attributable reviews.
    items: [
      {
        name: "Daniel Mwangi",
        vehicle: "Ferrari Spider",
        quote: "The finish speaks for itself.",
        review: "I was nervous handing over a soft-clear-coat car. They measured the paint before touching it and showed me the readings afterwards.",
        service: "Paint correction + ceramic",
        turnaround: "4 days",
        work: "Single-stage correction, 9H coating",
        stars: 5,
        photo: "person-1",
      },
      {
        name: "Aisha Rahman",
        vehicle: "Mercedes-Benz G-Class",
        quote: "They found what two other shops missed.",
        review: "Two other detailers told me the swirls were in the clear coat and could not come out. Veloz took them out in a day.",
        service: "Full detail",
        turnaround: "3 days",
        work: "Iron fallout removal, interior deep clean",
        stars: 5,
        photo: "person-2",
      },
      {
        name: "Tom Okeke",
        vehicle: "Classic Mercedes-Benz",
        quote: "Treated it like it was theirs.",
        review: "A forty-year-old car does not forgive a heavy hand. They worked panel by panel and kept the patina where it mattered.",
        service: "Restoration detail",
        turnaround: "9 days",
        work: "Hand polish, chrome refinish, leather feed",
        stars: 5,
        photo: "person-3",
      },
    ],
  },

  faq: [
    { q: "How do I book a detail?", a: "Use the Book Now button to reach our contact form. Tell us your vehicle model, the service you want and a preferred date, and we reply with an available slot." },
    { q: "How long will my appointment take?", a: "As a guide, an Express Wash takes about 30 minutes, a Full Detail around 2.5 hours, and a Ceramic Package two to three days." },
    { q: "Does vehicle size affect the price?", a: "Yes. Select Sedan / Coupe or SUV / Truck in the pricing table to see the price for your vehicle." },
    { q: "What is included in a full detail?", a: "A Full Detail combines interior and exterior care. We clean the cabin surfaces, refresh the leather, decontaminate the paint and finish with a sealant." },
    { q: "What does ceramic coating do?", a: "Ceramic coating adds a protective layer over prepared paint. Water sheets off, dirt struggles to bond, and regular cleaning gets easier." },
    { q: "Do I need to prepare my car before the visit?", a: "Please remove personal belongings and valuables so we can work efficiently, especially for interior work." },
  ],

  point: {
    heading: "A finish that still looks right three summers from now.",
    body: "Every car that rolls into our studio leaves with more than a shine. It leaves measured, corrected and protected, with a written record of every panel we touched. We do not hide swirls under glaze, we do not rush a cure, and we never hand back a car we would not drive home ourselves. That is the whole point: a finish that still looks right in hard midday sun years from now, not just under showroom lights on collection day. Whether it is a weekend GT3 RS, a family SUV or a barn-find classic, the process is the same. Inspect. Cleanse. Correct. Protect. Then we hand you the keys and the paperwork, and you get to enjoy the part everyone notices.",
  },

  booking: {
    heading: "Tell us about the car. We'll take it from there.",
    body: "Share the make, the model and what is bothering you about it. We reply with an available slot.",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "vehicle", label: "Vehicle", type: "text", required: true },
      { name: "date", label: "Preferred date", type: "date", required: false },
      { name: "message", label: "How can we help?", type: "textarea", required: false },
    ],
    submit: "Send enquiry →",
    // TODO(owner): point this at a real form endpoint (Formspree, Basin, your
    // own handler). While it is empty the form tells the visitor to email you
    // instead of silently throwing their enquiry away.
    endpoint: "",
  },

  footer: {
    lines: ["Drive clean.", "Drive proud."],
    body: "Ready to restore your ride? Book now for this week — slots filling fast.",
    cta: { label: "Book now →", href: "#book" },
    links: [
      { label: "Instagram", href: "#" },
      { label: "Contact", href: "#book" },
      { label: "Privacy", href: "#" },
      { label: "Terms", href: "#" },
    ],
  },

  // Full-bleed bands between sections.
  interrupts: {
    detail: "Detail · Correct · Protect · Restore",
    services: "Services",
    noShortcuts: "No shortcuts · No swirls · No compromise",
    beneath: "Beneath the shine",
    garage: "The garage",
    voices: "Voices",
    answers: "Straight answers · No surprises · Fixed quotes",
    last: "One last thing",
  },

  ctas: [
    { id: "book", eyebrow: "Ready when you are", title: "Book your detail", action: "Let's go →", href: "#book" },
    { id: "quote", eyebrow: "No guesswork", title: "Get a fixed quote", action: "Take 60 seconds →", href: "#book" },
    { id: "walk", eyebrow: "See it in person", title: "Book a walkthrough", action: "Pick a time →", href: "#book" },
    { id: "talk", eyebrow: "Still deciding?", title: "Talk to the studio", action: "We'll call back →", href: "#book" },
  ],
}
