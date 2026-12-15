/* ===========================================================================
   Build-time markup. The page ships as static HTML — every word and price
   below comes from site.config.js, so reselling the template means editing
   one file and rebuilding. Nothing here runs in the browser.
   =========================================================================== */
import sharp from "sharp";
import path from "node:path";
import fs from "node:fs";

const PUB = path.resolve(process.cwd(), "public");
const dimCache = new Map();

async function dims(rel){
  if (dimCache.has(rel)) return dimCache.get(rel);
  const file = path.join(PUB, rel);
  let d = { width: 0, height: 0 };
  if (fs.existsSync(file)){
    try { const m = await sharp(file).metadata(); d = { width: m.width, height: m.height }; }
    catch { /* leave zeroed; the attribute is simply omitted */ }
  } else {
    console.warn(`[veloz] missing asset: ${rel}`);
  }
  dimCache.set(rel, d);
  return d;
}

export const esc = s => String(s ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** <img> with both densities, intrinsic size (no layout shift) and lazy load. */
export async function img(name, { alt = "", cls = "", eager = false, dir = "a" } = {}){
  const one = `/${dir}/${name}.webp`;
  const two = `/${dir}/${name}@2x.webp`;
  const d = await dims(`${dir}/${name}.webp`);
  const has2x = fs.existsSync(path.join(PUB, dir, `${name}@2x.webp`));
  return `<img src="${one}"${has2x ? ` srcset="${one} 1x, ${two} 2x"` : ""}`
    + (d.width ? ` width="${d.width}" height="${d.height}"` : "")
    + ` alt="${esc(alt)}"${cls ? ` class="${cls}"` : ""}`
    + ` loading="${eager ? "eager" : "lazy"}" decoding="async"`
    + (eager ? ` fetchpriority="high"` : "") + `>`;
}

export const band = (text, tone = "rust") =>
  `<div class="band band--${tone}" aria-hidden="true"><div class="band__row"><span>${
    Array(4).fill(`${esc(text)}`).join("</span><span>")
  }</span></div></div>`;

export const cta = (c, i) => `
<section class="sec cta" id="cta-${esc(c.id)}">
  <div class="wrap cta__in rv">
    <p class="eyebrow cta__eyebrow">${esc(c.eyebrow)}</p>
    <h2 class="h3 cta__title">${esc(c.title)}</h2>
    <a class="btn btn--lg cta__btn" href="${esc(c.href)}">${esc(c.action)}</a>
  </div>
</section>`;

/* ---------------------------------------------------------------- nav ---- */
const nav = s => `
<a class="skip" href="#main">Skip to content</a>
<header class="nav" id="nav">
  <div class="nav__in">
    <a class="nav__logo" href="#top" aria-label="${esc(s.business.name)} — home">
      <span class="nav__mark">${esc(s.business.initials)}</span>
      <span class="nav__name">${esc(s.business.name)}</span>
    </a>
    <nav class="nav__links" aria-label="Primary">
      ${s.nav.links.map(l => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join("")}
    </nav>
    <a class="btn nav__cta" href="${esc(s.nav.cta.href)}">${esc(s.nav.cta.label)}</a>
    <button class="nav__burger" id="burger" aria-label="Menu" aria-expanded="false" aria-controls="sheet">
      <span></span><span></span>
    </button>
  </div>
  <div class="sheet" id="sheet" hidden>
    <nav class="sheet__links" aria-label="Mobile">
      ${s.nav.links.map(l => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join("")}
    </nav>
    <a class="btn btn--lg sheet__cta" href="${esc(s.nav.cta.href)}">${esc(s.nav.cta.label)}</a>
  </div>
</header>`;

/* --------------------------------------------------------------- hero ---- */
async function hero(s){
  return `
<section class="sec sec--live hero" id="top" data-sec="hero">
  <div class="hero__stage">
    <div class="hero__bg" aria-hidden="true"></div>
    <h1 class="hero__lines">
      ${s.hero.lines.map((l, i) => `<span class="hero__line" style="--i:${i}">${esc(l)}</span>`).join("")}
    </h1>
    <div class="hero__car">${await img(s.hero.car, { alt: `${s.business.name} detailing work`, eager: true })}</div>
    <div class="hero__labels">
      <span class="hero__label hero__label--b">${esc(s.hero.beforeLabel)}</span>
      <span class="hero__label hero__label--a">${esc(s.hero.afterLabel)}</span>
    </div>
    <div class="hero__scroll" aria-hidden="true"><span></span></div>
  </div>
</section>`;
}

/* ------------------------------------------------------------ process ---- */
const process_ = s => `
<section class="sec sec--tall proc" id="process" data-sec="proc">
  <div class="wrap proc__in">
    <div class="proc__rail" aria-hidden="true">
      <div class="proc__line"><i class="proc__fill"></i></div>
    </div>
    <ol class="proc__steps">
      ${s.process.steps.map((st, i) => `
      <li class="proc__step" data-step="${i}">
        <span class="proc__dot" aria-hidden="true"></span>
        <p class="proc__n">${esc(st.index)}</p>
        <h3 class="h3 proc__t">${esc(st.title)}</h3>
        <p class="proc__b">${esc(st.body)}</p>
      </li>`).join("")}
    </ol>
  </div>
</section>`;

/* ------------------------------------------------------------ marques ---- */
async function marques(s){
  const marks = await Promise.all(s.marques.items.map((m, i) =>
    img(m.mark, { alt: `${m.name} badge`, dir: "a/marks" })
      .then(t => `<div class="mq__mark" data-mk="${i}">${t}</div>`)));
  return `
<section class="sec sec--live sec--tall mq" id="marques" data-sec="mq">
  <div class="mq__stage">
    <div class="wrap mq__grid">
      <div class="mq__art">
        <div class="mq__plate" aria-hidden="true"></div>
        <div class="mq__marks">${marks.join("")}</div>
      </div>
      <div class="mq__side">
        <h2 class="h2 mq__heading">${esc(s.marques.heading)}</h2>
        <div class="mq__reel" aria-hidden="true">
          <ul class="mq__names">
            ${s.marques.items.map((m, i) => `<li data-nm="${i}">${esc(m.name)}</li>`).join("")}
          </ul>
        </div>
        <div class="mq__bodies">
          ${s.marques.items.map((m, i) => `<p data-bd="${i}"><span class="sr-only">${esc(m.name)}. </span>${esc(m.body)}</p>`).join("")}
        </div>
        <div class="mq__ticks" aria-hidden="true">
          ${s.marques.items.map((_, i) => `<i data-tk="${i}"></i>`).join("")}
        </div>
      </div>
    </div>
  </div>
</section>`;
}

/* -------------------------------------------------------------- trust ---- */
/* A stat whose value is blank or zero is left out rather than printed, so an
   unfilled template never advertises a "0.0 rating" or a "0% return rate". */
const trust = s => {
  const stats = s.trust.stats.filter(t => {
    const v = String(t.value ?? "").trim();
    return v !== "" && Number(v) !== 0;
  });
  return `
<section class="sec trust">
  <div class="wrap trust__in">
    <blockquote class="trust__q rv">
      <p class="h3">${esc(s.trust.quote)}</p>
      <cite>${esc(s.trust.attribution)}</cite>
    </blockquote>
    ${stats.length ? `<ul class="trust__stats">
      ${stats.map((t, i) => `
      <li class="trust__stat rv" data-d="${i + 1}">
        <p class="trust__v"><span data-count="${esc(t.value)}">${esc(t.value)}</span>${esc(t.suffix)}</p>
        <p class="trust__l">${esc(t.label)}</p>
        <p class="trust__n">${esc(t.note)}</p>
      </li>`).join("")}
    </ul>` : ""}
  </div>
</section>`;
};

/* ----------------------------------------------------------- services ---- */
async function services(s){
  const cards = await Promise.all(s.services.items.map(async (it, i) => `
    <li class="svc__card rv" data-d="${(i % 3) + 1}">
      <div class="svc__shot">${await img(it.img, { alt: it.title })}</div>
      <div class="svc__txt">
        <p class="svc__n">${esc(it.n)}</p>
        <h3 class="svc__t">${esc(it.title)}</h3>
        <p class="svc__b">${esc(it.body)}</p>
      </div>
    </li>`));
  return `
<section class="sec sec--tall svc" id="services">
  <div class="wrap">
    <p class="eyebrow rv">${esc(s.services.eyebrow)}</p>
    <ul class="svc__grid">${cards.join("")}</ul>
  </div>
</section>`;
}

/* ------------------------------------------------------------ pricing ---- */
const pricing = s => `
<section class="sec sec--tall pr" id="pricing">
  <div class="wrap">
    <header class="pr__head rv">
      <p class="eyebrow">${esc(s.pricing.eyebrow)}</p>
      <h2 class="h2">${esc(s.pricing.heading)}</h2>
      <p class="lede">${esc(s.pricing.body)}</p>
      <div class="pr__sizes" role="group" aria-label="Vehicle size">
        ${s.pricing.sizes.map((z, i) => `
        <button class="pr__size${i === 0 ? " is-on" : ""}" data-uplift="${z.uplift}"
                data-note="${esc(z.note || "")}" aria-pressed="${i === 0}">
          ${esc(z.label)}
        </button>`).join("")}
      </div>
      <p class="pr__note" id="pr-note">${esc(s.pricing.sizes[0].note || "")}</p>
    </header>
    <ul class="pr__cards">
      ${s.pricing.plans.map((p, i) => `
      <li class="pr__card${p.featured ? " is-featured" : ""} rv" data-d="${i + 1}">
        <p class="pr__kicker">${esc(p.kicker)}</p>
        <h3 class="pr__name">${esc(p.name)}</h3>
        <p class="pr__body">${esc(p.body)}</p>
        <p class="pr__price"><span class="pr__cur">$</span><span class="pr__amt" data-base="${p.price}">${p.price}</span><span class="pr__unit">${esc(p.unit)}</span></p>
        <p class="pr__turn">${esc(p.turnaround)}</p>
        <a class="btn${p.featured ? "" : " btn--ghost"} pr__cta" href="#book">${esc(p.cta)}</a>
        <ul class="pr__feat">
          ${p.features.map((f, k) => `<li${k >= 4 ? ' data-extra' : ""}>${esc(f)}</li>`).join("")}
        </ul>
        ${p.features.length > 4
          ? `<button class="pr__more" aria-expanded="false">+ ${p.features.length - 4} more</button>`
          : ""}
      </li>`).join("")}
    </ul>
  </div>
</section>`;

/* ------------------------------------------------------------ iceberg ---- */
const iceberg = s => `
<section class="sec sec--tall ice" id="iceberg">
  <div class="wrap ice__in">
    <h2 class="h2 ice__heading rv">${esc(s.iceberg.heading)}</h2>
    <p class="lede ice__lede rv" data-d="1">${esc(s.iceberg.body)}</p>
    <div class="ice__berg">
      <div class="ice__surface rv" data-d="1">
        <p class="ice__st">${esc(s.iceberg.surface.title)}</p>
        <p class="ice__sb">${esc(s.iceberg.surface.body)}</p>
      </div>
      <div class="ice__water" aria-hidden="true"><i></i><i></i><i></i></div>
      <ol class="ice__layers">
        ${s.iceberg.layers.map((l, i) => `
        <li class="ice__layer rv" data-d="${i + 1}" style="--k:${i}">
          <p class="ice__lt">${esc(l.title)}</p>
          <p class="ice__lb">${esc(l.body)}</p>
        </li>`).join("")}
      </ol>
    </div>
  </div>
</section>`;

/* ------------------------------------------------------------- garage ---- */
async function garage(s){
  const cats = await Promise.all(s.garage.categories.map(async c => `
    <section class="gal__full" data-full="${esc(c.id)}" hidden>
      <header class="gal__fullhead">
        <h3 class="h3">${esc(c.title)}</h3>
        <p>${esc(c.blurb)}</p>
        <button class="gal__back" data-close>Back to the corridor</button>
      </header>
      <ul class="gal__fullgrid">
        ${(await Promise.all(c.shots.map(sh => img(sh, { alt: c.title })))).map(t => `<li>${t}</li>`).join("")}
      </ul>
    </section>`));

  // every shot, flattened, is a print on the corridor wall
  const prints = s.garage.categories.flatMap(c => c.shots.map(sh => ({ cat: c.id, shot: sh })));

  return `
<section class="sec sec--live gal" id="garage" data-sec="gal"
         style="--n:${prints.length}"
         data-prints='${esc(JSON.stringify(prints))}'>
  <div class="gal__stage">
    <canvas class="gal__canvas" aria-hidden="true"></canvas>
    <div class="gal__fallback">
      <ul class="gal__strip">
        ${(await Promise.all(prints.map(p => img(p.shot, { alt: "Detailing work" })))).map((t, i) => `<li data-fb="${i}">${t}</li>`).join("")}
      </ul>
    </div>
    <header class="gal__head">
      <h2 class="h3">${esc(s.garage.heading)}</h2>
      <p class="gal__hint">${esc(s.garage.hint)}</p>
    </header>
    <div class="gal__peek" hidden>
      <button class="gal__peekclose" data-close aria-label="Close">&times;</button>
      <div class="gal__peekshot"></div>
      <div class="gal__peektxt">
        <p class="eyebrow">In the garage</p>
        <h3 class="gal__peekt"></h3>
        <p class="gal__peekb"></p>
        <button class="btn gal__peekcta"></button>
      </div>
    </div>
  </div>
  <div class="gal__fulls">${cats.join("")}</div>
</section>`;
}

/* ------------------------------------------------------- testimonials ---- */
async function testimonials(s){
  const cards = await Promise.all(s.testimonials.items.map(async (t, i) => {
    const has = fs.existsSync(path.join(PUB, "a/people", `${t.photo}.webp`));
    const face = has
      ? await img(t.photo, { alt: t.name, dir: "a/people" })
      : `<span class="tm__mono" aria-hidden="true">${esc(t.name.split(" ").map(w => w[0]).join("").slice(0, 2))}</span>`;
    return `
    <li class="tm__card rv" data-d="${i + 1}">
      <div class="tm__face${has ? "" : " is-mono"}">${face}</div>
      <div class="tm__body">
        <p class="tm__stars" aria-label="${t.stars} out of 5">${"★".repeat(t.stars)}${"☆".repeat(5 - t.stars)}</p>
        <p class="tm__quote">${esc(t.quote)}</p>
        <p class="tm__review">${esc(t.review)}</p>
        <dl class="tm__meta">
          <div><dt>Service</dt><dd>${esc(t.service)}</dd></div>
          <div><dt>Turnaround</dt><dd>${esc(t.turnaround)}</dd></div>
          <div><dt>Work</dt><dd>${esc(t.work)}</dd></div>
        </dl>
        <p class="tm__who"><strong>${esc(t.name)}</strong><span>${esc(t.vehicle)}</span></p>
      </div>
    </li>`;
  }));
  return `
<section class="sec sec--tall tm" id="reviews">
  <div class="wrap">
    <p class="eyebrow rv">${esc(s.testimonials.eyebrow)}</p>
    <ul class="tm__grid">${cards.join("")}</ul>
  </div>
</section>`;
}

/* ---------------------------------------------------------------- faq ---- */
const faq = s => `
<section class="sec faq" id="faq">
  <div class="wrap faq__in">
    <h2 class="h2 faq__h rv">Questions, answered.</h2>
    <ul class="faq__list">
      ${s.faq.map((f, i) => `
      <li class="rv" data-d="${(i % 4) + 1}">
        <details${i === 0 ? " open" : ""}>
          <summary><span>${esc(f.q)}</span><i aria-hidden="true"></i></summary>
          <div class="faq__a"><p>${esc(f.a)}</p></div>
        </details>
      </li>`).join("")}
    </ul>
  </div>
</section>`;

/* -------------------------------------------------------------- point ---- */
async function point(s){
  return `
<section class="sec sec--tall pt" id="point">
  <div class="wrap pt__in">
    <div class="pt__orbit" aria-hidden="true">
      <div class="pt__planet">${await img("planet", { alt: "" })}</div>
      <div class="pt__car">${await img("planet-car", { alt: "" })}</div>
    </div>
    <h2 class="h2 pt__h rv">${esc(s.point.heading)}</h2>
    <p class="pt__b rv" data-d="1">${esc(s.point.body)}</p>
  </div>
</section>`;
}

/* ------------------------------------------------------------ booking ---- */
const booking = s => {
  const live = !!s.booking.endpoint;
  const mailto = s.business.email ? `mailto:${s.business.email}` : "";
  return `
<section class="sec bk" id="book">
  <div class="wrap bk__in">
    <div class="bk__copy rv">
      <h2 class="h2">${esc(s.booking.heading)}</h2>
      <p class="lede">${esc(s.booking.body)}</p>
      ${s.business.phone ? `<p class="bk__line"><a href="tel:${esc(s.business.phone.replace(/\s/g, ""))}">${esc(s.business.phone)}</a></p>` : ""}
      ${s.business.email ? `<p class="bk__line"><a href="mailto:${esc(s.business.email)}">${esc(s.business.email)}</a></p>` : ""}
      ${s.business.address ? `<p class="bk__line bk__addr">${esc(s.business.address)}</p>` : ""}
    </div>
    <form class="bk__form rv" data-d="1"${live ? ` action="${esc(s.booking.endpoint)}" method="post"` : ""} novalidate>
      ${s.booking.fields.map(f => `
      <label class="bk__field${f.type === "textarea" ? " bk__field--wide" : ""}">
        <span>${esc(f.label)}${f.required ? ` <i aria-hidden="true">*</i>` : ""}</span>
        ${f.type === "textarea"
          ? `<textarea name="${esc(f.name)}" rows="4"${f.required ? " required" : ""}></textarea>`
          : `<input type="${esc(f.type)}" name="${esc(f.name)}"${f.required ? " required" : ""}>`}
      </label>`).join("")}
      <button class="btn btn--lg bk__submit" type="submit">${esc(s.booking.submit)}</button>
      <p class="bk__status" role="status" aria-live="polite"></p>
      ${live ? "" : `<p class="bk__warn">
        This form has no destination yet. Until an endpoint is set in
        <code>site.config.js</code> it will not send anything${mailto ? `, so please email <a href="${esc(mailto)}">${esc(s.business.email)}</a> instead` : ""}.
      </p>`}
    </form>
  </div>
</section>`;
};

/* ------------------------------------------------------------- footer ---- */
const footer = s => `
<footer class="sec ft">
  <div class="wrap ft__in">
    <div class="ft__big">
      ${s.footer.lines.map(l => `<p>${esc(l)}</p>`).join("")}
    </div>
    <div class="ft__cta">
      <p>${esc(s.footer.body)}</p>
      <a class="btn btn--lg btn--on-dark" href="${esc(s.footer.cta.href)}">${esc(s.footer.cta.label)}</a>
    </div>
    <div class="ft__bar">
      <p>© ${s.business.year} ${esc(s.business.legalName)}. All rights reserved.</p>
      <nav class="ft__links" aria-label="Footer">
        ${s.footer.links.map(l => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join("")}
      </nav>
    </div>
  </div>
</footer>`;

/* ======================================================= the whole page === */
export async function renderBody(s){
  const I = s.interrupts, C = s.ctas;
  const parts = [
    nav(s),
    `<main id="main">`,
    await hero(s),
    band(I.detail),
    process_(s),
    await marques(s),
    trust(s),
    cta(C[0]),
    band(I.services, "ink"),
    await services(s),
    band(I.noShortcuts),
    pricing(s),
    cta(C[1]),
    band(I.beneath, "ink"),
    iceberg(s),
    band(I.garage, "dark"),
    await garage(s),
    cta(C[2]),
    band(I.voices, "ink"),
    await testimonials(s),
    band(I.answers),
    faq(s),
    cta(C[3]),
    band(I.last, "ink"),
    await point(s),
    booking(s),
    `</main>`,
    footer(s),
  ];
  return parts.join("\n");
}
