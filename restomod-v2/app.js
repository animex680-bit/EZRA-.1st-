/* ===========================================================================
   APP.JS — brand → page, scroll → camera, and every DOM motion.
   One rAF loop drives everything: Lenis, the 3D state, word assembly, the
   callout leaders, counters, cursor, magnetism and idle motion.
   Fixed file. Clients change brands.js only.
   =========================================================================== */
import Lenis from 'lenis';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const qs = new URLSearchParams(location.search);
const KEY = qs.get('b') && window.BRANDS[qs.get('b')] ? qs.get('b') : window.ACTIVE;
const B = mergeDefaults(window.BRANDS[KEY], window.BRAND_DEFAULTS || {});
const TIER = window.__TIER || 'mid';
let PHONE = innerWidth < 861;
const FINE = matchMedia('(pointer:fine)').matches;
const REDUCED = matchMedia('(prefers-reduced-motion:reduce)').matches;

function mergeDefaults(b, d) {
  const o = { ...d, ...b };
  for (const k of ['story', 'bay', 'hud']) o[k] = { ...(d[k] || {}), ...(b[k] || {}) };
  if (!o.paints || !o.paints.length) o.paints = d.paints || [];
  return o;
}
const ANCHOR = { '#services': '#strip', '#process': '#metal', '#sheet': '#finish', '#proof': '#proof', '#builds': '#builds', '#faq': '#faq', '#quote': '#quote' };
const href = h => ANCHOR[h] || h;

/* =========================================================================
   1 · BRAND → DOM
   ========================================================================= */
const fullName = B.name + (B.name2 ? ' ' + B.name2 : '');
function txt(id, s) { const e = document.getElementById(id); if (e) e.textContent = s ?? ''; }

function lockHTML(withWord = true) {
  const mark = B.logo ? `<img src="${esc(B.logo)}" alt="${esc(fullName)}">` : `<span class="bm">${esc(B.monogram)}</span>`;
  return mark + (withWord ? `<b>${esc(B.name)}${B.name2 ? `<em>${esc(B.name2.toLowerCase())}</em>` : ''}</b>` : '');
}

/* split a string into word spans that assemble on scroll. Returns the spans. */
function splitWords(el, str, start = 0) {
  el.textContent = '';
  const words = String(str).split(/\s+/).filter(Boolean);
  words.forEach((w, i) => {
    const l = document.createElement('span'); l.className = 'wl';
    const s = document.createElement('span'); s.className = 'w'; s.textContent = w; s.style.setProperty('--i', start + i);
    l.appendChild(s); el.appendChild(l);
    if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
  });
  return $$('.w', el);
}

function build() {
  const r = document.documentElement.style;
  r.setProperty('--acc', B.theme.accent);
  document.title = `${fullName} — ${B.trade}, ${B.city}`;
  $('meta[name=description]').content = `${B.hero.sub} ${B.city}.`;
  setFavicon();

  /* splash — the logo, alone */
  $('#spLogo').innerHTML = B.logo
    ? `<img src="${esc(B.logo)}" alt="${esc(fullName)}">`
    : `<span class="sp-badge">${esc(B.monogram)}</span><span class="sp-word">${esc(B.name)}${B.name2 ? `<em>${esc(B.name2.toLowerCase())}</em>` : ''}</span>`;
  txt('spMeta', `${B.city.split(',')[0]} · Est. ${B.since}`);

  /* nav */
  $('#navLock').innerHTML = lockHTML();
  $('#navLinks').innerHTML = B.nav.map(([l, h]) => `<a href="${href(h)}" data-sec="${href(h).slice(1)}">${esc(l)}</a>`).join('');
  $('#navCta span').textContent = B.navCta;
  $('#menuLinks').innerHTML = [...B.nav, [B.navCta, '#quote']].map(([l, h], i) => `<a href="${href(h)}" style="--i:${i}"><span>${esc(l)}</span></a>`).join('');
  $('#menuFoot').innerHTML = `<a href="tel:${B.phone.replace(/[^\d+]/g, '')}">${esc(B.phone)}</a><a href="mailto:${esc(B.email)}">${esc(B.email)}</a><span>${esc(B.address)}</span>`;

  /* HUD */
  $('#hudList').innerHTML = SEC_HUD.map(([id, name], i) =>
    `<li data-sec="${id}"><a href="#${id}"><span>${String(i + 1).padStart(2, '0')}</span><b style="--w:${name.length * 7.4 + 6}px">${esc(name)}</b></a></li>`).join('');

  /* hero */
  txt('heroEyebrow', B.hero.eyebrow);
  const ht = $('#heroTitle'); ht.innerHTML = '';
  let wi = 0;
  B.hero.title.forEach((line, i) => {
    const ln = document.createElement('span');
    ln.className = 'ln' + (i === 1 && B.hero.title.length > 2 ? ' it' : '');
    const words = splitWords(ln, i === 1 && B.hero.title.length > 2 ? line.toLowerCase() : line, wi);
    wi += words.length; ht.appendChild(ln);
  });
  txt('heroSub', B.hero.sub);
  $('#heroCtas').innerHTML = B.hero.ctas.map((c, i) =>
    `<a class="btn ${i ? 'btn-line' : 'btn-solid'}" href="${href(c.href)}" data-mag><span>${esc(c.label)}</span></a>`).join('');
  const s0 = B.stats[0];
  $('#heroStat').innerHTML = `<span class="n" data-v="${s0.v}" data-dec="${s0.dec || 0}">${fmt(s0.v, s0.dec)}<i>${esc(s0.suffix)}</i></span><span class="k">${esc(s0.label)}</span>`;
  $('#heroBadges').innerHTML = B.hero.badges.map(b => `<li data-mag>${esc(b)}</li>`).join('');

  /* body off */
  txt('stripKick', B.services.kicker); txt('stripTitle', B.services.title); txt('stripSub', B.services.sub);
  $('#stripStatus').innerHTML = `${esc(B.story.stripStatus)} <b id="stripN">0</b>`;
  $('#callouts').innerHTML = B.services.items.slice(0, 6).map((s, i) => `
    <article class="co" data-mag data-i="${i}">
      <div class="c-top"><b>${esc(s.code || String(i + 1).padStart(2, '0'))}</b><span>${esc(B.story.calloutTag)}</span></div>
      <h3>${esc(s.name)}</h3>
      <div class="c-meta"><span>${esc(s.from)}</span><span>${esc(s.dur)}</span></div>
      <p>${esc(s.blurb)}</p>
    </article>`).join('');
  $('#leaders').innerHTML = B.services.items.slice(0, 6).map(() =>
    `<g><path pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><circle class="halo" r="9"/><circle r="3.5"/></g>`).join('');

  /* process */
  txt('metalKick', B.process.kicker); txt('metalTitle', B.process.title); txt('metalSub', B.process.sub);
  const stepHTML = s => `<li class="st"><span class="n">${esc(s.n)}</span><h3>${esc(s.title)}</h3><span class="d">${esc(s.dur)}</span><p>${esc(s.body)}</p></li>`;
  $('#stepsA').innerHTML = B.process.steps.slice(0, 3).map(stepHTML).join('');
  $('#stepsB').innerHTML = B.process.steps.slice(3, 6).map(stepHTML).join('');
  txt('paintKick', B.band1.kicker); txt('paintTitle', B.band1.line); txt('paintSub', B.band1.sub);

  /* finish */
  txt('finKick', B.band2.kicker); txt('finTitle', B.band2.line); txt('finSub', B.band2.sub);
  $('#stats').innerHTML = B.stats.map(s =>
    `<div class="stat"><span class="n" data-v="${s.v}" data-dec="${s.dec || 0}">0<i>${esc(s.suffix)}</i></span><span class="k">${esc(s.label)}</span></div>`).join('');

  /* proof */
  const ba = B.ba;
  txt('baKick', ba.kicker); txt('baTitle', ba.title); txt('baSub', ba.sub);
  txt('baLb', ba.beforeLabel); txt('baLa', ba.afterLabel); txt('baCap', ba.caption);
  $('#baSpecs').innerHTML = ba.specs.map(s => `<div><dt>${esc(s.k)}</dt><dd>${esc(s.v)}</dd></div>`).join('');

  /* builds — images are fixed, the words are the brand's */
  txt('bdKick', B.builds.kicker); txt('bdTitle', B.builds.title);
  txt('bdAll', String(B.builds.items.length).padStart(2, '0'));
  $('#track').innerHTML = B.builds.items.map((it, i) => {
    const [w, h] = GDIM[i % GDIM.length];
    return `<article class="card" data-i="${i}">
      <div class="im" style="--ar:${w}/${h}"><span class="tag">${esc(it.tag)}</span>
        <img src="assets/img/g${String(i % 12 + 1).padStart(2, '0')}.jpg" width="${w}" height="${h}" loading="lazy" decoding="async" alt="${esc(it.name)}, ${esc(it.spec)}"></div>
      <div class="cap"><h3>${esc(it.name)}</h3><span>${esc(it.spec)}<br>${esc(it.year)}</span></div></article>`;
  }).join('');

  /* paint bay */
  txt('bayKick', B.bay.kicker); txt('bayTitle', B.bay.title); txt('baySub', B.bay.sub); txt('bayHint', B.bay.hint);
  $('#bayCta span').textContent = B.bay.cta;
  $('#swatches').innerHTML = B.paints.map((p, i) =>
    `<button class="sw" role="radio" aria-checked="${i === 0}" aria-label="${esc(p.name)}" style="--c:${esc(p.hex)}" data-i="${i}" data-mag></button>`).join('');
  setBayName(0);

  /* reviews */
  txt('rvKick', B.reviews.kicker); txt('rvTitle', B.reviews.title);
  $('#rvStage').innerHTML = B.reviews.items.map((rv, i) => `
    <div class="rv${i ? '' : ' on'}"><blockquote></blockquote>
      <div class="who"><span class="stars">${'★'.repeat(rv.rating || 5)}</span><b>${esc(rv.name)}</b><span>${esc(rv.car)}</span></div></div>`).join('');
  $$('.rv blockquote').forEach((q, i) => splitWords(q, '“' + B.reviews.items[i].quote + '”'));
  $('#rvDots').innerHTML = B.reviews.items.map((_, i) => `<button aria-label="Review ${i + 1}"${i ? '' : ' class="on"'}><i></i></button>`).join('');

  /* faq */
  txt('faqKick', B.faq.kicker); txt('faqTitle', B.faq.title);
  $('#acc').innerHTML = B.faq.items.map((f, i) => `
    <div class="qa${i ? '' : ' open'}"><button aria-expanded="${!i}"><span class="i">${String(i + 1).padStart(2, '0')}</span><span class="q">${esc(f.q)}</span><span class="pm"></span></button>
      <div class="a"><div><p>${esc(f.a)}</p></div></div></div>`).join('');

  /* quote */
  const c = B.cta;
  txt('qKick', c.kicker); txt('qTitle', c.title); txt('qSub', c.sub); txt('qNote', c.note);
  txt('fN', c.fields.name); txt('fC', c.fields.contact); txt('fCar', c.fields.car); txt('fS', c.fields.scope);
  $('#qBtn span').textContent = c.button;
  $('#qContact').innerHTML = `
    <li><a href="tel:${B.phone.replace(/[^\d+]/g, '')}">${esc(B.phone)}<span>Call</span></a></li>
    <li><a href="mailto:${esc(B.email)}">${esc(B.email)}<span>Email</span></a></li>
    <li><a href="https://instagram.com/${esc(B.instagram.replace('@', ''))}" target="_blank" rel="noopener">${esc(B.instagram)}<span>Instagram</span></a></li>`;

  /* footer */
  $('#ftLock').innerHTML = lockHTML();
  txt('ftBlurb', B.footer.blurb);
  $('#ftCols').innerHTML = `
    <div><h4>Visit</h4><p>${esc(B.address)}</p>${(B.hours || []).map(h => `<p>${esc(h[0])} · ${esc(h[1])}</p>`).join('')}</div>
    <div><h4>Contact</h4><a href="tel:${B.phone.replace(/[^\d+]/g, '')}">${esc(B.phone)}</a><a href="mailto:${esc(B.email)}">${esc(B.email)}</a><a href="https://instagram.com/${esc(B.instagram.replace('@', ''))}" target="_blank" rel="noopener">${esc(B.instagram)}</a></div>
    <div><h4>Site</h4>${B.nav.map(([l, h]) => `<a href="${href(h)}">${esc(l)}</a>`).join('')}</div>`;
  txt('ftWord', B.name);
  txt('ftLegal', `© ${new Date().getFullYear()} ${B.legal} · ${B.city}`);
  txt('ftCredit', `3D model: '65 Chevy Malibu by Joko_P · CC BY 4.0`);

  $$('.eyebrow, .hero-sub, .hero-ctas, .hero-side').forEach(e => e.classList.add('fade'));

  /* chapter headings assemble word by word */
  $$('.ch-h').forEach(h => splitWords(h, h.textContent));
}

const GDIM = [[736, 1308], [512, 512], [736, 1318], [736, 900], [736, 920], [720, 1280],
              [736, 1308], [736, 1104], [736, 917], [736, 1308], [648, 1152], [736, 736]];
const SEC_HUD = [['hero', 'Intro'], ['strip', 'Body off'], ['metal', 'Bare steel'], ['paint', 'Paint'], ['finish', 'Finish'],
                 ['proof', 'Evidence'], ['builds', 'Builds'], ['bay', 'Paint bay'], ['reviews', 'Owners'], ['faq', 'Questions'], ['quote', 'Start']];

function fmt(v, dec = 0) { return dec ? (+v).toFixed(dec) : Math.round(v).toLocaleString('en-US'); }

function setFavicon() {
  let l = $('link[rel="icon"]');
  if (!l) { l = document.createElement('link'); l.rel = 'icon'; document.head.appendChild(l); }
  if (B.logo) { l.href = B.logo; return; }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M18 0h28l18 18v28L46 64H18L0 46V18Z" fill="${B.theme.accent}"/><text x="32" y="42" text-anchor="middle" fill="#fff" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="26">${esc(B.monogram)}</text></svg>`;
  l.type = 'image/svg+xml'; l.href = 'data:image/svg+xml,' + encodeURIComponent(svg);
}

/* =========================================================================
   2 · THE CAMERA SCRIPT — one state per scroll position, reversible.
   az: degrees round the car (0 = nose-on)  el: elevation  dist  fov
   shift: car left/right of centre  explode: body off  stage: 0 steel → 2 colour
   ========================================================================= */
const BASE = { az: 32, el: 6, dist: 10.8, tx: 0, ty: .62, tz: 0, fov: 28, shift: .13, shiftY: 0, lift: 0,
  explode: 0, stage: 2, sweep: .35, dim: 0, head: 0, spin: 0, rim: .5, grid: .5 };
const KEYS = {
  hero:    [[0, {}], [1, { az: 40, dist: 10.4 }]],
  strip:   [[0, { az: 58, el: 12, dist: 11.8, shift: .17, sweep: 0, grid: .9 }],
            [.30, { az: 84, el: 15, dist: 12.4, shift: .17, stage: 0, sweep: 0, grid: .9 }],
            [.46, { az: 92, el: 18, dist: 13, shift: 0, stage: 0, sweep: 0, grid: 1 }],
            [.82, { az: 112, el: 30, dist: 17.5, shift: 0, stage: 0, explode: 1, lift: 1, sweep: 0, grid: 1 }],
            [1, { az: 120, el: 31, dist: 17.8, shift: 0, stage: 0, explode: 1, lift: 1, sweep: 0, grid: 1 }]],
  metal:   [[0, { az: 124, el: 31, dist: 17.6, shift: 0, stage: 0, explode: 1, lift: 1, sweep: 0, grid: 1 }],
            [.78, { az: 146, el: 10, dist: 13.2, shift: .17, shiftY: .04, stage: 0, sweep: 0 }],
            [1, { az: 154, el: 9, dist: 13, shift: .17, shiftY: .04, stage: 0, sweep: 0 }]],
  paint:   [[0, { az: 218, el: 7, dist: 13, shift: -.17, shiftY: .04, stage: 0, sweep: 0, rim: .9 }],
            [.42, { az: 252, el: 5, dist: 12.6, shift: -.17, shiftY: .04, stage: 1, sweep: 0, rim: .9 }],
            [.9, { az: 302, el: 4, dist: 12.2, shift: -.17, shiftY: .04, stage: 2, sweep: .2, fov: 26, rim: .9 }],
            [1, { az: 308, el: 4, dist: 12.1, shift: -.17, shiftY: .04, stage: 2, sweep: .2, fov: 26, rim: .9 }]],
  finish:  [[0, { az: 310, el: 3, dist: 13.4, shift: 0, shiftY: -.1, sweep: 1, fov: 26, ty: .78, rim: 1 }],
            [1, { az: 392, el: 15, dist: 15, shift: 0, shiftY: -.1, sweep: 1, fov: 27, ty: .78, rim: 1 }]],
  proof:   [[0, { az: 420, el: 58, dist: 19, shift: .22, dim: .96, sweep: .4 }], [1, { az: 445, el: 62, dist: 20, shift: .22, dim: .96 }]],
  builds:  [[0, { az: 470, el: 2, dist: 28, ty: 1.1, fov: 22, shift: 0, dim: .86 }], [1, { az: 530, el: 2, dist: 28, ty: 1.1, fov: 22, shift: 0, dim: .86 }]],
  bay:     [[0, { az: 566, el: 9, dist: 10.6, shift: -.15, spin: 1, sweep: .6 }], [1, { az: 566, el: 11, dist: 10.6, shift: -.15, spin: 1, sweep: .6 }]],
  reviews: [[0, { az: 604, el: 1.5, dist: 18, fov: 20, shift: .24, dim: .74 }], [1, { az: 624, el: 1.5, dist: 18, fov: 20, shift: .24, dim: .74 }]],
  faq:     [[0, { az: 652, el: 42, dist: 17, shift: -.25, dim: .84 }], [1, { az: 668, el: 44, dist: 17, shift: -.25, dim: .84 }]],
  quote:   [[0, { az: 712, el: 3, dist: 17, fov: 27, shift: .2, shiftY: -.24, dim: .32, head: 1, rim: 1 }], [1, { az: 720, el: 3.5, dist: 17, fov: 27, shift: .2, shiftY: -.24, dim: .4, head: 1, rim: 1 }]],
};
const PHONE_Y = { hero: .21, strip: -.02, metal: 0, paint: 0, finish: .02, bay: .2, quote: -.2 };

let PTS = [], SECS = [], VH = innerHeight;
function layout() {
  VH = innerHeight; PHONE = innerWidth < 861;
  /* builds reel height = how far the track has to travel */
  const tr = $('#track'); const reelSec = $('#builds');
  if (tr) reelSec.style.setProperty('--h', (VH + Math.max(0, tr.scrollWidth - innerWidth) + VH * .35) + 'px');
  SECS = Object.keys(KEYS).map(id => { const el = document.getElementById(id); return { id, el, top: el.offsetTop, h: el.offsetHeight }; });
  PTS = [];
  for (const s of SECS) {
    const span = Math.max(1, s.h - VH);
    for (const [f, st] of KEYS[s.id]) {
      const full = { ...BASE, ...st };
      if (PHONE) { full.shift = 0; full.shiftY = PHONE_Y[s.id] ?? 0; }
      PTS.push({ y: s.top + f * span, s: full });
    }
  }
  PTS.sort((a, b) => a.y - b.y);
}
function stateAt(y) {
  if (y <= PTS[0].y) return PTS[0].s;
  for (let i = 0; i < PTS.length - 1; i++) {
    const a = PTS[i], b = PTS[i + 1];
    if (y <= b.y) {
      const t = smooth(clamp((y - a.y) / Math.max(1, b.y - a.y)));
      const o = {}; for (const k in a.s) o[k] = lerp(a.s[k], b.s[k], t); return o;
    }
  }
  return PTS[PTS.length - 1].s;
}
const secP = id => { const s = SECS.find(x => x.id === id); return s ? (scrollY - s.top) / Math.max(1, s.h - VH) : 0; };

/* =========================================================================
   3 · BOOT
   ========================================================================= */
build();
layout();

const lenis = new Lenis({ duration: 1.25, easing: t => 1 - Math.pow(1 - t, 4), smoothWheel: true, touchMultiplier: 1.4 });
window.__lenis = lenis;
lenis.stop();
document.body.classList.add('locked');

let scene = null, sceneFailed = false;
const t0 = performance.now();
let ready = false, heroT = 0;
const bar = $('#spBar');

(async () => {
  try {
    const { initScene } = await import('./scene.js');
    scene = await initScene({ canvas: $('#gl'), tier: TIER, onProgress: p => bar.style.setProperty('--p', p) });
    scene.setPaint(B.paints[0].hex, true);
    window.__scene = scene;
  } catch (e) {
    console.warn('3D unavailable, continuing without it', e);
    sceneFailed = true; document.documentElement.classList.add('no-gl');
  }
  bar.style.setProperty('--p', 1);
  const wait = Math.max(0, 1600 - (performance.now() - t0));
  setTimeout(go, wait);
})();

function go() {
  if (ready) return; ready = true;
  $('#splash').classList.add('out');
  document.body.classList.remove('locked');
  lenis.start();
  if (scene) {
    if (REDUCED) { scene.cur.light = scene.tgt.light = 1; }
    else setTimeout(() => scene.strike(), 350);
    /* the camera arrives from further out while the tubes strike */
    scene.cur.dist = 17; scene.cur.az = 12; scene.cur.el = 3;
  }
  setTimeout(() => document.body.classList.add('ready'), 700);
  heroStart = performance.now() + 900;
}
let heroStart = Infinity;
$('#splash').addEventListener('click', () => { if (bar.style.getPropertyValue('--p') === '1') go(); });

/* anchors scroll through the scene instead of teleporting */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = document.querySelector(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); document.body.classList.remove('menu');
  lenis.scrollTo(t, { duration: 2.4, easing: t2 => t2 < .5 ? 8 * t2 ** 4 : 1 - Math.pow(-2 * t2 + 2, 4) / 2 });
});
$('#burger').addEventListener('click', () => {
  const o = document.body.classList.toggle('menu');
  $('#burger').setAttribute('aria-expanded', o); $('#menu').setAttribute('aria-hidden', !o);
});

/* =========================================================================
   4 · INTERACTIONS
   ========================================================================= */
/* cursor + magnetism + glow */
const ptr = { x: innerWidth / 2, y: innerHeight / 2, live: false };
const cur = $('#cur'), dot = $('.c-dot'), ring = $('.c-ring'), curTxt = $('#curTxt');
const ringP = { x: ptr.x, y: ptr.y };
if (FINE) document.documentElement.classList.add('has-cur');
addEventListener('pointermove', e => {
  ptr.x = e.clientX; ptr.y = e.clientY; ptr.live = true;
  if (scene) scene.setPointer((e.clientX / innerWidth - .5) * 2, (e.clientY / innerHeight - .5) * 2);
}, { passive: true });
document.addEventListener('pointerover', e => {
  const l = e.target.closest('[data-cur]');
  const h = e.target.closest('a,button,[data-mag],input,textarea');
  cur.classList.toggle('lbl', !!l && !h); if (l) curTxt.textContent = l.dataset.cur;
  cur.classList.toggle('hov', !!h);
});

/* fill buttons enter from the nearest edge */
document.addEventListener('pointerenter', e => {
  const b = e.target.closest && e.target.closest('.btn'); if (!b || e.target !== b) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty('--ox', ((e.clientX - r.left) / r.width * 100) + '%');
  b.style.setProperty('--oy', ((e.clientY - r.top) / r.height * 100) + '%');
}, true);

/* before / after — follows the cursor, drifts on its own until touched */
const baEl = $('#ba'); let baTouched = false, baV = 50;
function setWipe(p) { baV = clamp(p, 0, 100); baEl.style.setProperty('--wipe', baV + '%'); baEl.setAttribute('aria-valuenow', Math.round(baV)); }
const baMove = e => { const r = baEl.getBoundingClientRect(); baTouched = true; setWipe((e.clientX - r.left) / r.width * 100);
  baEl.style.setProperty('--tx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); baEl.style.setProperty('--ty', ((e.clientY - r.top) / r.height - .5).toFixed(3)); };
baEl.addEventListener('pointermove', e => { if (FINE || e.buttons) baMove(e); });
baEl.addEventListener('pointerdown', e => { baEl.setPointerCapture(e.pointerId); baMove(e); });
baEl.addEventListener('pointerleave', () => { baEl.style.setProperty('--tx', 0); baEl.style.setProperty('--ty', 0); });
baEl.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { baTouched = true; setWipe(baV - 5); } if (e.key === 'ArrowRight') { baTouched = true; setWipe(baV + 5); } });

/* builds reel — drag scrubs the page */
const reel = $('#reel'); let rDrag = null;
reel.addEventListener('pointerdown', e => { rDrag = { x: e.clientX }; reel.setPointerCapture(e.pointerId); });
reel.addEventListener('pointermove', e => { if (!rDrag) return; const dx = e.clientX - rDrag.x; rDrag.x = e.clientX; lenis.scrollTo(lenis.scroll - dx * 1.2, { immediate: true }); });
addEventListener('pointerup', () => { rDrag = null; });

/* paint bay — drag turns the car, swatches repaint it */
const bay = $('#bayStage'); let bDrag = null;
bay.addEventListener('pointerdown', e => { if (e.target.closest('.bay-panel')) return; bDrag = { x: e.clientX }; });
addEventListener('pointermove', e => { if (bDrag && scene) { scene.drag((e.clientX - bDrag.x) * .35); bDrag.x = e.clientX; } });
addEventListener('pointerup', () => { bDrag = null; });
function setBayName(i) { txt('bayName', B.paints[i].name); txt('bayCode', B.paints[i].code || B.paints[i].hex.toUpperCase()); }
$('#swatches').addEventListener('click', e => {
  const s = e.target.closest('.sw'); if (!s) return;
  const i = +s.dataset.i;
  $$('.sw').forEach(x => x.setAttribute('aria-checked', x === s));
  setBayName(i); paintName = B.paints[i].name;
  if (scene) scene.setPaint(B.paints[i].hex);
});
let paintName = B.paints[0].name;

/* reviews — slow: 7.5s a quote */
let rvI = 0, rvTimer;
function showRv(i) {
  const rvs = $$('.rv'), dots = $$('#rvDots button');
  rvI = (i + rvs.length) % rvs.length;
  rvs.forEach((r, k) => r.classList.toggle('on', k === rvI));
  dots.forEach((d, k) => { d.classList.toggle('on', k === rvI); d.classList.toggle('done', k < rvI); d.querySelector('i').style.animation = 'none'; d.offsetWidth; d.querySelector('i').style.animation = ''; });
  clearTimeout(rvTimer); rvTimer = setTimeout(() => showRv(rvI + 1), 7500);
}
$('#rvDots').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showRv($$('#rvDots button').indexOf(b)); });

/* faq */
$('#acc').addEventListener('click', e => {
  const b = e.target.closest('.qa button'); if (!b) return;
  const qa = b.parentElement, open = !qa.classList.contains('open');
  $$('.qa').forEach(x => { x.classList.remove('open'); x.querySelector('button').setAttribute('aria-expanded', false); });
  if (open) { qa.classList.add('open'); b.setAttribute('aria-expanded', true); }
  setTimeout(() => { layout(); lenis.resize(); }, 750);
});

/* form — validates, never sends anything anywhere */
$('#qForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, n = f.elements.name.value.trim(), c = f.elements.contact.value.trim();
  f.elements.name.style.borderColor = n ? '' : 'var(--acc)'; f.elements.contact.style.borderColor = c ? '' : 'var(--acc)';
  if (!n || !c) return;
  f.classList.add('sent');
  const d = document.createElement('p'); d.className = 'q-done';
  d.textContent = `Thanks, ${n.split(' ')[0]}. ${B.cta.note}`; f.appendChild(d);
});

/* dev switcher */
if (qs.has('dev')) {
  const d = document.createElement('div'); d.id = 'dev';
  d.innerHTML = Object.keys(window.BRANDS).map(k => `<a href="?b=${k}&dev=1" class="${k === KEY ? 'on' : ''}">${k}</a>`).join('');
  document.body.appendChild(d);
}

addEventListener('resize', () => { layout(); });
addEventListener('load', () => { layout(); lenis.resize(); });
document.fonts && document.fonts.ready.then(() => { layout(); lenis.resize(); });

/* =========================================================================
   5 · THE LOOP
   ========================================================================= */
const wordGroups = [];                 // { els:[.w], q:() => 0..1 }
const winEls = $$('[data-win]').map(el => {
  const sec = el.closest('section').id;
  const [a, b, c, d] = el.dataset.win.split(',').map(Number);
  return { el, sec, a, b, c, d, words: $$('.w', el), fades: $$('.ch-sub, .ch-no', el) };
});
const heroWords = $$('#heroTitle .w');
const flowHeads = $$('.flow .flow-head, .reel-head, .bay-panel, .rv-grid > .ch-no').map(el => ({ el, at: el.closest('.stick') ? el.closest('section') : el, words: $$('.w', el), fades: $$('.ch-sub, .ch-no, .ba-specs, .q-contact', el) }));
const mags = () => $$('[data-mag]');
let MAG = mags();
setTimeout(() => { MAG = mags(); }, 0);

function assemble(words, q, spread = 4) {
  const n = words.length;
  for (let i = 0; i < n; i++) {
    const r = clamp((q * (n + spread) - i) / spread);
    const v = r.toFixed(3);
    if (words[i]._r !== v) { words[i].style.setProperty('--r', v); words[i]._r = v; }
  }
}
const setR = (el, v) => { const s = v.toFixed(3); if (el._r !== s) { el.style.setProperty('--r', s); el._r = s; } };

let lastY = scrollY, vel = 0, rvStarted = false, lastT = performance.now();
const counters = $$('#stats .n');
const heroN = $('#heroStat .n');
const coEls = $$('.co'), leadG = $$('#leaders g');
const stepsA = $$('#stepsA .st'), stepsB = $$('#stepsB .st');
const cards = $$('.card');

function loop(now) {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  lenis.raf(now);
  if (window.__noDom) { if (scene) { scene.setState(stateAt(lenis.scroll)); scene.frame(now); } requestAnimationFrame(loop); return; }
  const y = lenis.scroll ?? scrollY;
  vel = lerp(vel, y - lastY, .2); lastY = y;

  /* --- scene --- */
  if (scene) {
    const st = stateAt(y);
    scene.setState(st);
    scene.frame(now);
  }

  /* --- current section → nav, HUD --- */
  let curSec = SECS[0];
  for (const s of SECS) if (y + VH * .45 >= s.top) curSec = s;
  if (curSec._on !== true) {
    SECS.forEach(s => s._on = false); curSec._on = true;
    $$('#hudList li').forEach(li => li.classList.toggle('on', li.dataset.sec === curSec.id));
    $$('#navLinks a').forEach(a => a.classList.toggle('on', a.dataset.sec === curSec.id));
  }
  const docH = document.documentElement.scrollHeight - VH;
  $('#hud').style.setProperty('--p', clamp(y / docH).toFixed(4));
  $('#hudFill').parentElement.style.setProperty('--p', clamp(y / docH).toFixed(4));
  document.body.classList.toggle('hud', y > VH * .6);
  /* the chapter index only rides over the film chapters — flow sections use that gutter */
  document.body.classList.toggle('flowsec', !!curSec && !document.getElementById(curSec.id).classList.contains('ch'));

  /* --- hero: words land after the lights, leave as you scroll --- */
  const hIn = REDUCED ? 1 : clamp((now - heroStart) / 1500);
  const hOut = clamp(1 - y / (VH * .55));
  assemble(heroWords, smooth(hIn) * hOut, 3);
  for (const el of $$('.eyebrow, .hero-sub, .hero-ctas, .hero-side')) setR(el, clamp(hIn * 1.4 - .3) * hOut);
  if (heroN && !heroN._done && hIn > .2) countTo(heroN, clamp((hIn - .2) / .7));

  /* --- sticky chapter text: assemble in, fade out --- */
  for (const w of winEls) {
    const p = secP(w.sec);
    const qin = clamp((p - w.a) / (w.b - w.a));
    const qout = isNaN(w.c) ? 1 : 1 - clamp((p - w.c) / (w.d - w.c));
    assemble(w.words, qin * qout);
    w.fades.forEach(f => { f.classList.add('fade'); setR(f, clamp(qin * 1.3 - .2) * qout); });
    if (!w.words.length) setR(w.el, qin * qout), w.el.classList.add('fade');
  }

  /* --- body off: callouts and their leader lines --- */
  const pS = secP('strip');
  if (pS > -.2 && pS < 1.25) {
    const n = coEls.length;
    const proj = scene ? scene.anchors.map(a => scene.project(a)) : [];
    const order = proj.map((p, i) => ({ i, x: p ? p.x : 0, y: p ? p.y : 0 })).sort((a, b) => a.x - b.x);
    const slot = {};
    if (!PHONE) {
      const left = order.slice(0, 3).sort((a, b) => a.y - b.y), right = order.slice(3).sort((a, b) => a.y - b.y);
      left.forEach((o, k) => slot[o.i] = { side: 'l', k }); right.forEach((o, k) => slot[o.i] = { side: 'r', k });
    }
    const out = 1 - clamp((pS - 1) / .2);
    let shown = 0;
    coEls.forEach((co, i) => {
      const r = clamp((pS - .52 - i * .05) / .14) * out;
      if (r > .5) shown++;
      setR(co, r);
      const g = leadG[i]; const p = proj[i];
      if (!p || PHONE) { g.style.opacity = PHONE ? r : 0; return; }
      const s = slot[i]; const cw = co.offsetWidth, ch = co.offsetHeight;
      const yTop = VH * (.17 + s.k * .27);
      const x = s.side === 'l' ? (innerWidth < 1100 ? 24 : 150) : innerWidth - (innerWidth < 1100 ? 24 : 56) - cw;
      if (co._x !== x || co._y !== yTop) { co.style.left = x + 'px'; co.style.top = yTop + 'px'; co._x = x; co._y = yTop; }
      const ex = s.side === 'l' ? x + cw : x, ey = yTop + ch / 2;
      const elbow = s.side === 'l' ? ex + 40 : ex - 40;
      g.querySelector('path').setAttribute('d', `M${ex},${ey} H${elbow} L${p.x.toFixed(1)},${p.y.toFixed(1)}`);
      g.querySelector('path').setAttribute('stroke-dashoffset', (1 - r).toFixed(3));
      g.querySelectorAll('circle').forEach(c => { c.setAttribute('cx', p.x.toFixed(1)); c.setAttribute('cy', p.y.toFixed(1)); });
      g.querySelector('.halo').setAttribute('r', (6 + 6 * ((now / 900 + i * .3) % 1)).toFixed(1));
      g.querySelector('.halo').style.opacity = (r * (1 - (now / 900 + i * .3) % 1)).toFixed(2);
      g.style.opacity = r;
    });
    const sn = $('#stripN'); if (sn) sn.textContent = String(Math.round(clamp(pS / .8) * 23)).padStart(2, '0');
  }

  /* --- process steps light up one at a time --- */
  stepRun(stepsA, secP('metal'), .12, .92);
  stepRun(stepsB, secP('paint'), .06, .96);
  const pP = secP('paint');
  if (scene && pP > -.3 && pP < 1.3) {
    const stg = scene.cur.stage;
    txt('coatName', stg < .5 ? B.story.coat[0] : stg < 1.5 ? B.story.coat[1] : paintName);
    $('#coat').style.setProperty('--c', (stg / 2).toFixed(3));
    setR($('#coat'), clamp((pP + .1) / .15) * (1 - clamp((pP - .95) / .1))); $('#coat').classList.add('fade');
  }

  /* --- finish: the numbers count with the scroll, both ways --- */
  const pF = secP('finish');
  if (pF > -.4 && pF < 1.4) {
    counters.forEach((c, i) => {
      const q = clamp((pF - .18 - i * .06) / .45);
      countTo(c, smooth(q), true);
      setR(c.parentElement, clamp((pF - .1 - i * .05) / .2));
    });
  }

  /* --- flow section heads assemble from their own position --- */
  for (const f of flowHeads) {
    /* panels pinned inside a sticky stage build with their section, not with where they sit on screen */
    const r = f.at.getBoundingClientRect();
    const q = clamp((VH * .9 - r.top) / (VH * .5));
    assemble(f.words, q);
    f.fades.forEach(x => { x.classList.add('fade'); setR(x, clamp(q * 1.4 - .3)); });
  }

  /* --- before/after idles until someone touches it --- */
  if (!baTouched) setWipe(50 + Math.sin(now / 2100) * 17);

  /* --- builds reel --- */
  const rs = SECS.find(s => s.id === 'builds');
  if (rs) {
    const p = clamp((y - rs.top) / Math.max(1, rs.h - VH));
    const tr = $('#track'); const dist = Math.max(0, tr.scrollWidth - innerWidth);
    tr.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`;
    const sk = clamp(-vel * .05, -5, 5);
    let near = 0, best = 1e9;
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect(); const cx = r.left + r.width / 2 - innerWidth / 2;
      if (Math.abs(cx) < best) { best = Math.abs(cx); near = i; }
      c.style.setProperty('--sk', sk.toFixed(2));
      c.style.setProperty('--px', clamp(-cx / innerWidth * 6, -6, 6).toFixed(2));
    });
    txt('bdNow', String(near + 1).padStart(2, '0'));
  }

  /* --- reviews start when they arrive --- */
  if (!rvStarted && $('#reviews').getBoundingClientRect().top < VH * .7) { rvStarted = true; showRv(0); }

  /* --- cursor, magnetism, glow, idle sway --- */
  if (FINE) {
    dot.style.transform = `translate(${ptr.x}px,${ptr.y}px)`;
    ringP.x = lerp(ringP.x, ptr.x, 1 - Math.exp(-dt * 14)); ringP.y = lerp(ringP.y, ptr.y, 1 - Math.exp(-dt * 14));
    ring.style.transform = `translate(${ringP.x}px,${ringP.y}px)`;
  }
  const tt = now / 1000;
  MAG.forEach((el, i) => {
    const r = el.getBoundingClientRect();
    if (r.bottom < -50 || r.top > VH + 50) return;
    let mx = 0, my = 0, gl = 0;
    if (FINE && ptr.live) {
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = ptr.x - cx, dy = ptr.y - cy, d = Math.hypot(dx, dy), R = Math.max(110, r.width * .9);
      if (d < R) { const k = (1 - d / R); mx = dx * .22 * k; my = dy * .22 * k; gl = k; }
    }
    el.style.setProperty('--mx', mx.toFixed(1) + 'px'); el.style.setProperty('--my', my.toFixed(1) + 'px');
    el.style.setProperty('--gl', gl.toFixed(3)); el.style.setProperty('--ph', (tt * .9 + i * 1.7).toFixed(2));
  });
  cards.forEach((c, i) => c.style.setProperty('--ph', (tt * .7 + i).toFixed(2)));

  requestAnimationFrame(loop);
}

function stepRun(steps, p, a, b) {
  if (p < -.3 || p > 1.3) return;
  const q = clamp((p - a) / (b - a));
  const act = Math.min(steps.length - 1, Math.floor(q * steps.length));
  const vis = clamp((p + .15) / .2) * (1 - clamp((p - 1) / .15));
  steps.forEach((s, i) => {
    const on = i === act;
    if (s._on !== on) { s.classList.toggle('on', on); s.style.setProperty('--a', on ? 1 : 0); s._on = on; }
    s.style.opacity = (vis * (on ? 1 : .34)).toFixed(3);
  });
}
function countTo(el, q, keep) {
  const v = +el.dataset.v, dec = +el.dataset.dec || 0;
  el.firstChild.nodeValue = fmt(v * q, dec);
  if (!keep && q >= 1) el._done = true;
}

requestAnimationFrame(loop);
