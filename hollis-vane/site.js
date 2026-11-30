/* ===========================================================================
   HOLLIS & VANE — commissioned restomod template · runtime
   Brand-agnostic. Every string, number and colour comes from window.CFG.

   Built against WEBSITE-RULES.md. Where each rule lives:
     1 logo first ............. splash(), CFG.brand.logo
     2 parallax ............... PX cache + --py on every framed image
     3 words assemble ......... ASM, --t driven by each block's own scroll pos
     4 numbers count .......... countTo() + [data-count], fires on reveal
     5 cursor-reactive ........ MAG, cached rects, glow + magnetic drift
     6 contrast ............... applyLum() keeps ink/paper pairs, scrims on art
     7 fast ................... DOM first, WebGL deferred to idle, lazy imgs
     8 gradient glow moves .... #glow drift in the frame loop

   Mechanics inherited: fixed canvas + build bay (OLDSOUL) · threaded quote
   (OVERHAUL WORKS) · CFG block + Fraunces/Space Grotesk (MOTORSOUL) ·
   espresso-cream crossfade (Webber ad) · 3D owners ring (MOTORSOUL/motordeal).
   =========================================================================== */
const C = window.CFG;
const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const MODELS = '../oldsoul/models/';
const CARS   = '../motorsoul/assets/cars/';
const PARTS  = '../motorsoul/assets/parts/';
const FACES  = '../oldsoul/assets/faces/';
const RM     = matchMedia('(prefers-reduced-motion:reduce)').matches;
const small  = matchMedia('(max-width:820px)').matches;

const money = n => C.brand.currency + Math.round(n).toLocaleString(C.brand.locale);
const clamp = (v,a,b) => v<a?a:v>b?b:v;
const lerp  = (a,b,t) => a+(b-a)*t;
const smooth= t => t*t*(3-2*t);
const esc   = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ======================================================================
   RULE 3 · words and numbers assemble as you scroll (reversible)
   ====================================================================== */
function words(el, text, italFrom){
  el.innerHTML = '';
  const chunks = text.split('|');
  let i = 0;
  chunks.forEach((chunk, ci) => {
    chunk.trim().split(/\s+/).forEach(w => {
      const s = document.createElement('span');
      s.className = 'w';
      if(ci >= (italFrom ?? 99)){ const em = document.createElement('i'); em.textContent = w; s.appendChild(em); }
      else s.textContent = w;
      el.appendChild(s); el.appendChild(document.createTextNode(' '));
      i++;
    });
  });
  el.dataset.n = i;
}

let ASM = [], RVS = [], PX = [], MAG = [], CNT = [];
function collect(){
  ASM = $$('[data-n]').map(el => ({el, kids:[...el.querySelectorAll('.w')], n:+el.dataset.n, r:null}));
  RVS = $$('.rv').map(el => ({el, r:null}));
  PX  = $$('[data-px]').map(el => ({el, r:null}));
  MAG = $$('.mag').map(el => ({el, r:null, tx:0, ty:0, pr:0,
         rad: +el.dataset.magR || 300, pull: +el.dataset.magPull || 7}));
  CNT = $$('[data-count]').map(el => ({el, done:false}));
  measure();
}
function measure(){
  const all = [ASM, RVS, PX, MAG];
  for(const list of all) for(const o of list) o.r = o.el.getBoundingClientRect();
}

const STAG = 0.16;
function assemble(){
  const H = innerHeight, lead = H*0.92, span = H*0.40;
  for(const o of ASM){
    const r = o.el.getBoundingClientRect(); o.r = r;
    if(r.bottom < -200 || r.top > H+200) continue;
    const p = clamp((lead - r.top)/span, 0, 1);
    const reach = p * (1 + o.n*STAG);
    for(let i=0;i<o.kids.length;i++){
      o.kids[i].style.setProperty('--t', smooth(clamp(reach - i*STAG, 0, 1)).toFixed(3));
    }
  }
  for(const o of RVS){
    const r = o.el.getBoundingClientRect(); o.r = r;
    if(r.bottom < -200 || r.top > H+200) continue;
    o.el.style.setProperty('--t', smooth(clamp((lead - r.top)/span, 0, 1)).toFixed(3));
  }
  /* RULE 2 · parallax — every framed image drifts against its frame */
  for(const o of PX){
    const r = o.el.getBoundingClientRect(); o.r = r;
    if(r.bottom < -300 || r.top > H+300) continue;
    o.el.style.setProperty('--py', (((r.top + r.height/2) - H/2) / H).toFixed(4));
  }
  /* RULE 4 · a number starts counting the moment it is genuinely on screen */
  for(const o of CNT){
    if(o.done) continue;
    const r = o.el.getBoundingClientRect();
    if(r.top < H*0.88 && r.bottom > 0){
      o.done = true;
      countTo(o.el, +o.el.dataset.count, o.el.dataset.fmt || '');
    }
  }
  for(const o of MAG) o.r = o.el.getBoundingClientRect();
}

/* ======================================================================
   RULE 4 · numbers always count
   ====================================================================== */
function fmtNum(v, fmt){
  if(fmt === 'money')  return money(v);
  if(fmt === 'money0') return C.brand.currency + Math.round(v/1000).toLocaleString(C.brand.locale) + 'k';
  if(fmt === 'one')    return v.toFixed(1);
  if(fmt === 'pad')    return String(Math.round(v)).padStart(2,'0');
  return Math.round(v).toLocaleString(C.brand.locale);
}
function countTo(el, to, fmt, dur){
  if(RM){ el.textContent = fmtNum(to, fmt); return; }
  const from = parseFloat(String(el.dataset.from || 0)) || 0;
  const t0 = performance.now(), d = dur || 1150;
  (function step(now){
    const p = Math.min(1, (now - t0)/d), e = 1 - Math.pow(1-p, 3);
    el.textContent = fmtNum(from + (to-from)*e, fmt);
    if(p < 1) requestAnimationFrame(step);
  })(t0);
}

/* ======================================================================
   RULE 5 · every object reacts to the cursor
   ====================================================================== */
let px = -9999, py = -9999, ptrLive = false;
addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; ptrLive = true; }, {passive:true});
addEventListener('pointerleave', () => { ptrLive = false; px = py = -9999; }, {passive:true});
function magnet(){
  for(const m of MAG){
    const r = m.r;
    let tx = 0, ty = 0, pr = 0;
    if(ptrLive && !RM && r && r.bottom > -150 && r.top < innerHeight+150){
      const cx = r.left + r.width/2, cy = r.top + r.height/2;
      const dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy);
      if(d < m.rad){
        const f = 1 - d/m.rad;
        pr = f*f;
        tx = (dx/m.rad) * m.pull * f;
        ty = (dy/m.rad) * m.pull * f;
        m.el.style.setProperty('--gx', (((px-r.left)/r.width)*100).toFixed(1)+'%');
        m.el.style.setProperty('--gy', (((py-r.top)/r.height)*100).toFixed(1)+'%');
      }
    }
    m.tx += (tx-m.tx)*.12; m.ty += (ty-m.ty)*.12; m.pr += (pr-m.pr)*.12;
    m.el.style.setProperty('--tx', m.tx.toFixed(2)+'px');
    m.el.style.setProperty('--ty', m.ty.toFixed(2)+'px');
    m.el.style.setProperty('--prox', m.pr.toFixed(3));
  }
}
/* anything that is a box, a tile or a circle gets it — no inert objects */
const MAGSEL = '.gcard,.pcard,.oc3,.opt,.flag,.entry,.slot,.stats>div,.two>div,.summary,.btn,.chipz button,.sw button,.rnav button';
function magnetise(root){ (root||document).querySelectorAll(MAGSEL).forEach(e=>e.classList.add('mag')); }

/* ======================================================================
   RULE 6 · contrast — the ink/paper pair is lerped as a pair, never apart
   ====================================================================== */
const hex2rgb = h => [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const T = {dark:hex2rgb(C.theme.dark), darkInk:hex2rgb(C.theme.darkInk),
           cream:hex2rgb(C.theme.cream), creamInk:hex2rgb(C.theme.creamInk)};

/* RULE 6 · the accent is a PAIR too. A brass that reads on espresso is 2.6:1 on
   cream, which fails. Derive a darker twin once, at boot, so no brand can ship
   an accent that cannot be read on its own light sections. */
const relL = rgb => rgb.map(v=>{v/=255; return v<=.03928 ? v/12.92 : Math.pow((v+.055)/1.055,2.4);})
                       .reduce((a,v,i)=>a+[.2126,.7152,.0722][i]*v, 0);
const contrast = (a,b)=>{ const l1=relL(a), l2=relL(b); return (Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05); };
function readableOn(rgb, bg, target){
  if(contrast(rgb,bg) >= target) return rgb;
  const towards = relL(bg) > .4 ? [0,0,0] : [255,255,255];
  for(let k=1;k<=100;k++){
    const c = rgb.map((v,i)=>v + (towards[i]-v)*(k/100));
    if(contrast(c,bg) >= target) return c;
  }
  return towards;
}
T.brassDark  = readableOn(hex2rgb(C.theme.brass), T.dark, 4.6);
T.brassLight = C.theme.brassOnCream ? hex2rgb(C.theme.brassOnCream)
                                    : readableOn(hex2rgb(C.theme.brass), T.cream, 4.6);
const mix = (a,b,t) => `rgb(${Math.round(lerp(a[0],b[0],t))},${Math.round(lerp(a[1],b[1],t))},${Math.round(lerp(a[2],b[2],t))})`;
let lum = 0, lumT = 0, dim = 0, dimT = 0;
function applyLum(v){
  const r = document.documentElement.style;
  /* paper crossfades for the look; ink flips on a STEEP curve so it is never
     sitting at the same luminance as the paper it is printed on. */
  /* HARD flip, never an interpolation: interpolating the ink marches it through
     the paper's own luminance and the text vanishes (measured 1.01:1 at v=.5).
     Flipping keeps the worst transient ~3.7:1 for the ~60ms the lerp is mid,
     and every state a reader can actually STOP on is >=4.6:1. */
  const ik = v < .46 ? 0 : 1;
  r.setProperty('--paper', mix(T.dark, T.cream, v));
  r.setProperty('--ink',   mix(T.darkInk, T.creamInk, ik));
  /* secondary ink is derived from the SAME pair so it can never drift under 4.5:1 */
  r.setProperty('--ink2',  mix(lerp3(T.darkInk,T.dark,.26), lerp3(T.creamInk,T.cream,.24), ik));
  r.setProperty('--rule',  v < .5
    ? `rgba(${T.darkInk.join(',')},${(0.18*(1-v)+0.03).toFixed(3)})`
    : `rgba(${T.creamInk.join(',')},${(0.16*v+0.03).toFixed(3)})`);
  r.setProperty('--brass', mix(T.brassDark, T.brassLight, ik));
}
function lerp3(a,b,t){ return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]; }

/* ======================================================================
   CONTENT
   ====================================================================== */
function splash(){
  const sp = $('#splash');
  if(C.splash.bg)  sp.style.setProperty('--spBg', C.splash.bg);
  if(C.splash.ink) sp.style.setProperty('--spInk', C.splash.ink);
  const mk = `${C.brand.name} <i>${C.brand.nameItal}</i>`;
  if(C.brand.logo){
    const img = $('#spLogo');
    img.src = C.brand.logo; img.alt = `${C.brand.name} ${C.brand.nameItal}`;
    img.hidden = false;
    if(C.brand.logoW) img.style.width = Math.min(C.brand.logoW, 430) + 'px';  /* never upscale */
    if(C.brand.logoInvert) img.classList.add('inv');
    $('#spMk').hidden = true;
    const n = $('#navMk');
    n.innerHTML = `<img class="lg${C.brand.logoInvert?' inv':''}" src="${C.brand.logo}" alt="${esc(C.brand.name)}">`;
  } else {
    $('#spMk').innerHTML = mk;
    $('#navMk').innerHTML = mk;
  }
  $('#spLn').textContent = C.splash.line;
}

function fill(){
  splash();
  $('#foMk').textContent = `${C.brand.name} ${C.brand.nameItal}`;
  $('#foCity').textContent = C.brand.city;
  $('#foPhone').textContent = C.brand.phone;

  $('#heroKicker').textContent = C.hero.kicker;
  words($('#heroH'), `${C.hero.l1}|${C.hero.l2}`, 1);
  $('#heroSub').textContent = C.hero.sub;
  $('#heroA').textContent = C.hero.ctaA;
  $('#heroB').textContent = C.hero.ctaB;
  $('#heroStats').innerHTML = (C.hero.stats||[]).map(s=>
    `<div class="rv"><div class="v" data-count="${s[0]}">0</div><div class="k">${esc(s[1])}</div></div>`).join('');

  $('#brEye').textContent = C.brief.eyebrow;
  words($('#brH'), `${C.brief.title}|${C.brief.ital}`, 1);
  $('#brCols').innerHTML = C.brief.cols.map(c=>
    `<div class="rv"><h3>${c[0]}</h3><p>${c[1]}</p></div>`).join('');
  $('#brNote').textContent = C.brief.note;

  $('#byEye').textContent = C.bay.eyebrow;
  words($('#byH'), `${C.bay.title}|${C.bay.ital}`, 1);
  $('#bySub').textContent = C.bay.sub;

  /* ---- the car gallery ---- */
  $('#glEye').textContent = C.gallery.eyebrow;
  words($('#glH'), `${C.gallery.title}|${C.gallery.ital}`, 1);
  $('#glSub').textContent = C.gallery.sub;
  $('#glFilters').innerHTML = C.gallery.filters.map((f,i)=>
    `<button data-filt="${esc(f)}" class="${i===0?'on':''}">${esc(f)}</button>`).join('');
  $('#glRail').innerHTML = C.gallery.cars.map(c=>
    `<article class="gcard" data-tag="${esc(c.tag)}" data-px>
       <div class="fr"><img src="${CARS}${c.img}" alt="${esc(c.name)} — ${esc(c.spec)}" loading="lazy" decoding="async" draggable="false"></div>
       <span class="gr">${esc(c.grade)}</span>
       <div class="gb"><b>${esc(c.name)}</b><span>${esc(c.spec)}</span>
         <div class="gf"><span>${esc(c.year)}</span><b data-count="${c.price}" data-fmt="money0">—</b></div>
       </div></article>`).join('');

  /* ---- the parts gallery ---- */
  $('#ptEye').textContent = C.parts.eyebrow;
  words($('#ptH'), `${C.parts.title}|${C.parts.ital}`, 1);
  $('#ptSub').textContent = C.parts.sub;
  $('#ptGrid').innerHTML = C.parts.items.map(p=>
    `<article class="pcard" data-px>
       <div class="fr"><img src="${PARTS}${p.img}" alt="${esc(p.name)}" loading="lazy" decoding="async"></div>
       <div class="pb"><b>${esc(p.name)}</b><span>${esc(p.note)}</span></div></article>`).join('');

  /* ---- cost ledger ---- */
  $('#csEye').textContent = C.cost.eyebrow;
  words($('#csH'), `${C.cost.title}|${C.cost.ital}`, 1);
  $('#csSub').textContent = C.cost.sub;
  const tot = C.cost.rows.reduce((a,r)=>a+r[3],0);
  const hrs = C.cost.rows.reduce((a,r)=>a+r[2],0);
  $('#csTable').innerHTML =
    `<thead><tr><th>Line</th><th style="text-align:right">Hours</th>
      <th style="text-align:right">Cost</th></tr></thead><tbody>` +
    C.cost.rows.map(r=>`<tr><td><b style="font-weight:500">${r[0]}</b><div class="d">${r[1]}</div>
      <div class="bar"><i data-w="${(r[3]/tot*100).toFixed(1)}"></i></div></td>
      <td class="r"><span data-count="${r[2]}">0</span></td>
      <td class="r"><span data-count="${r[3]}" data-fmt="money">—</span></td></tr>`).join('') +
    `<tr class="tot"><td>Driver-grade build, solid donor</td>
      <td class="r"><span data-count="${hrs}">0</span></td>
      <td class="r"><span data-count="${tot}" data-fmt="money">—</span></td></tr>
     <tr><td style="color:var(--ink2);font-size:13px;border:0;padding-top:12px">
      Blended rate · donor car and transport excluded</td>
      <td class="r" style="border:0;padding-top:12px;color:var(--ink2)">—</td>
      <td class="r" style="border:0;padding-top:12px;color:var(--ink2)">${money(tot/hrs)}/hr</td></tr></tbody>`;
  $('#csFoot').textContent = C.cost.foot;
  $('#csFlags').innerHTML = C.cost.flags.map((f,i)=>
    `<div class="flag rv"><div class="no" data-count="${i+1}" data-fmt="pad">00</div>
     <div><h4>${f[0]}</h4><p>${f[1]}</p></div></div>`).join('');

  /* ---- build log ---- */
  $('#lgEye').textContent = C.log.eyebrow;
  words($('#lgH'), `${C.log.title}|${C.log.ital}`, 1);
  $('#lgSub').textContent = C.log.sub;
  $('#lgStages').innerHTML = C.log.stages.map((s,i)=>
    `<button data-stg="${s.k}" class="${i===0?'on':''}">${esc(s.label)}</button>`).join('');
  $('#lgCap').textContent = C.log.stages[0].cap;
  $('#lgEntries').innerHTML = C.log.entries.map(e=>
    `<div class="entry rv">
      <div><div class="wk">${esc(e[0])}</div>
        <div class="hr"><span data-count="${e[1]}">0</span> hrs</div></div>
      <div><h4>${esc(e[2])}</h4><p>${esc(e[3])}</p></div></div>`).join('');

  /* ---- apply ---- */
  $('#apEye').textContent = C.apply.eyebrow;
  words($('#apH'), `${C.apply.title}|${C.apply.ital}`, 1);
  $('#apSub').textContent = C.apply.sub;

  /* ---- reviews ---- */
  $('#rvEye').textContent = C.reviews.eyebrow;
  words($('#rvH'), `${C.reviews.title}|${C.reviews.ital}`, 1);
  $('#rvSub').textContent = C.reviews.sub;
  $('#rScore').dataset.count = C.reviews.score;
  $('#rScore').dataset.fmt = 'one';
  $('#rCount').dataset.count = C.reviews.count;
  const dist = C.reviews.dist, dtot = dist.reduce((a,b)=>a+b,0) || 1;
  $('#rBars').innerHTML = [5,4,3,2,1].map((s,i)=>
    `<div class="rbar"><span>${s}★</span><div class="t"><i data-w="${(dist[i]/dtot*100).toFixed(1)}"></i></div>
     <span>${Math.round(dist[i]/dtot*100)}%</span></div>`).join('');

  /* ---- contact ---- */
  $('#ctEye').textContent = C.contact.eyebrow;
  words($('#ctH'), `${C.contact.title}|${C.contact.ital}`, 1);
  $('#ctSub').textContent = C.contact.sub;
  $('#ctTerms').innerHTML = C.contact.terms.map(t=>`<li>${t}</li>`).join('');

  $('#deskTitle').textContent = `${C.brand.name} ${C.brand.nameItal} · night desk`;
  $('#deskChips').innerHTML = C.desk.chips.map(c=>`<button>${esc(c)}</button>`).join('');
}

/* ======================================================================
   BUILD STATE — threads bay -> apply -> contact
   ====================================================================== */
const B = {plat:C.bay.platforms[0].k, colour:C.hero.paint, colourName:C.bay.colours[2][0],
           fin:1, dr:0, cab:0, ch:0, stance:2};
const platOf = () => C.bay.platforms.find(p=>p.k===B.plat) || C.bay.platforms[0];
function quote(){
  const p = platOf();
  const t = p.base + C.bay.finishes[B.fin].p + C.bay.drive[B.dr].p + C.bay.cabin[B.cab].p
          + C.bay.chassis[B.ch].p + Math.abs(2-B.stance)*3200;
  const h = p.hrs + C.bay.drive[B.dr].h + C.bay.cabin[B.cab].h + C.bay.chassis[B.ch].h;
  return {t, h, lo:t*.94, hi:t*1.09, mo:Math.round(h/150)};
}
const specLines = () => [
  ['Platform', platOf().name],
  ['Paint', `${B.colourName} — ${C.bay.finishes[B.fin].n}`],
  ['Stance', C.bay.stance[B.stance]],
  ['Drivetrain', C.bay.drive[B.dr].n],
  ['Cabin', C.bay.cabin[B.cab].n],
  ['Chassis', C.bay.chassis[B.ch].n]
];

function buildBay(){
  const grp = (lab, arr, key) => `<div class="row"><div class="lab">${lab}</div><div class="opts">${
    arr.map((o,i)=>`<div class="opt ${B[key]===i?'on':''}" data-k="${key}" data-i="${i}">
      <span class="n">${esc(o.n)}<em>${esc(o.d)}</em></span>
      <span class="p">${o.p ? '+'+money(o.p) : 'included'}</span></div>`).join('')}</div></div>`;
  $('#byRail').innerHTML =
    `<div class="row"><div class="lab">Platform</div><div class="chipz" id="byPlat">${
      C.bay.platforms.map(p=>`<button data-plat="${p.k}" class="${B.plat===p.k?'on':''}">${esc(p.name)}</button>`).join('')
    }</div><div style="margin-top:9px;font-size:12.5px;color:var(--ink2)" id="byPlatNote"></div></div>
     <div class="row"><div class="lab">Colour</div><div class="sw" id="bySw">${
      C.bay.colours.map((c,i)=>`<button data-col="${i}" title="${esc(c[0])}" aria-label="${esc(c[0])}"
        style="background:${c[1]}" class="${B.colour===c[1]?'on':''}"></button>`).join('')
    }</div><div style="margin-top:10px;font-size:12.5px;color:var(--ink2)" id="byColName"></div></div>`
    + grp('Finish', C.bay.finishes, 'fin')
    + grp('Drivetrain', C.bay.drive, 'dr')
    + grp('Cabin', C.bay.cabin, 'cab')
    + grp('Chassis', C.bay.chassis, 'ch')
    + `<div class="row"><div class="lab">Stance</div><div class="chipz" id="bySt">${
      C.bay.stance.map((s,i)=>`<button data-st="${i}" class="${B.stance===i?'on':''}">${esc(s)}</button>`).join('')
    }</div></div>
     <div class="quote"><div class="ttl">Where this lands</div>
      <div class="big" id="byQ">—</div><div class="sm" id="byQ2">—</div>
      <button class="btn fill" data-go="apply" style="margin-top:16px;width:100%">Take this to an application</button></div>`;
  magnetise($('#byRail'));
  syncBay();
}
let lastLo = 0, lastHi = 0;
function syncBay(){
  const q = quote();
  const lo = Math.round(q.lo/1000)*1000, hi = Math.round(q.hi/1000)*1000;
  const el = $('#byQ');
  if(!lastLo){ lastLo = lo; lastHi = hi; el.textContent = money(lo)+' – '+money(hi); }
  const t0 = performance.now(), fl = lastLo, fh = lastHi;
  (function an(now){
    const p = Math.min(1,(now-t0)/560), e = 1-Math.pow(1-p,3);
    el.textContent = money(fl+(lo-fl)*e) + ' – ' + money(fh+(hi-fh)*e);
    if(p<1) requestAnimationFrame(an); else { lastLo = lo; lastHi = hi; }
  })(t0);
  $('#byQ2').textContent = `${q.h.toLocaleString(C.brand.locale)} shop hours · ${q.mo}–${q.mo+4} months · contingency included`;
  $('#byPlatNote').textContent = platOf().note;
  $('#byColName').textContent = `${B.colourName} · ${C.bay.finishes[B.fin].n}`;
  $('#navqN').textContent = money(Math.round(q.lo/1000)*1000);
  syncContact();
}

/* ======================================================================
   APPLY
   ====================================================================== */
const A = {}; let step = 0;
const Q = C.apply.qs;
const score = () => Q.reduce((s,q)=> s + (A[q.k]!==undefined ? q.o[A[q.k]][2] : 0), 0);
function route(){
  if(A.budget === 0) return 'C';
  if(A.intent === 3 && A.when === 3) return 'C';
  const s = score();
  return s >= 78 ? 'A' : s >= 36 ? 'B' : 'C';
}
function apLog(){
  const L = [];
  Q.forEach(q=>{ if(A[q.k]===undefined) return;
    const o = q.o[A[q.k]];
    L.push(`<div><b>${esc(q.k)} · ${esc(o[0].toLowerCase())}</b><s>${o[2]>0?'+':''}${o[2]}</s></div>`); });
  if(A.budget === 0) L.push('<div><b>rule · below minimum</b><s>stop</s></div>');
  $('#apLog').innerHTML = L.length ? L.join('') : '<div><b>waiting…</b></div>';
  const done = Object.keys(A).length;
  $('#apRoute').innerHTML = done >= Q.length
    ? {A:'<b style="color:var(--brass)">Calendar.</b> Booking link released, spec sheet and score emailed to the shop.',
       B:'<b style="color:var(--brass)">Nurture.</b> Breakdown sent, added to the collector list, thirty-day follow-up.',
       C:'<b style="color:var(--brass)">Honest decline.</b> Breakdown sent automatically. The owner is never interrupted.'}[route()]
    : `Routing decides when the sixth answer lands. Current score <s style="color:var(--brass)">${score()}</s>.`;
}
function apRender(){
  $('#apSteps').innerHTML = Q.map((_,i)=>`<i class="${i<step?'done':''}"></i>`).join('') +
    `<i class="${step>=Q.length?'done':''}"></i>`;
  if(step < Q.length){
    const q = Q[step];
    $('#apStage').innerHTML = `<div class="qn">${esc(q.q)}</div><div class="opts">${
      q.o.map((o,i)=>`<div class="opt ${A[q.k]===i?'on':''}" data-ap="${i}">
        <span class="n">${esc(o[0])}${o[1]?`<em>${esc(o[1])}</em>`:''}</span></div>`).join('')
    }</div><div style="margin-top:22px;display:flex;gap:10px">
      ${step>0?'<button class="btn" id="apBack">Back</button>':''}
      <button class="btn fill" id="apNext" ${A[q.k]===undefined?'disabled style="opacity:.4"':''}>
        ${step===Q.length-1?'See the answer':'Continue'}</button></div>`;
    $$('#apStage .opt').forEach(el=>el.onclick=()=>{
      A[q.k] = +el.dataset.ap; apRender(); apLog();
      if(step < Q.length-1) setTimeout(()=>{ step++; apRender(); }, 230);
    });
    const bk = $('#apBack'); if(bk) bk.onclick = ()=>{ step--; apRender(); };
    $('#apNext').onclick = ()=>{ if(A[q.k]===undefined) return; step++; apRender(); apLog(); };
  } else {
    const r = route(), o = r==='A' ? C.apply.outA : r==='B' ? C.apply.outB : C.apply.outC;
    $('#apStage').innerHTML = `<div class="qn">${esc(o.t)}</div><p class="lede">${esc(o.b)}</p>` +
      (r==='A' ? `<div style="margin-top:22px">${o.slots.map(s=>`<div class="slot">${esc(s)}</div>`).join('')}</div>` : '') +
      `<div style="margin-top:22px;display:flex;gap:10px">
        <button class="btn" id="apAgain">Run it again</button>
        <button class="btn fill" data-go="contact">Send the spec</button></div>`;
    $('#apAgain').onclick = ()=>{ Object.keys(A).forEach(k=>delete A[k]); step=0; apRender(); apLog(); };
  }
  magnetise($('#apStage'));
  collect();
  syncContact();
}
function syncContact(){
  const q = quote();
  const rows = specLines().map(r=>`<div><span class="k">${r[0]}</span> — ${esc(r[1])}</div>`).join('');
  const n = Object.keys(A).length;
  const ans = n ? `<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--rule)">
      <span class="k">Application</span> — ${n} of ${Q.length} answered${
        n>=Q.length ? `, routed <b style="color:var(--brass)">${route()}</b>` : ''}</div>` : '';
  const sum = $('#ctSum'); if(!sum) return;
  sum.innerHTML = `<div style="font-size:10.5px;letter-spacing:.2em;text-transform:uppercase;
      color:var(--ink2);margin-bottom:12px">Travelling with this message</div>${rows}
    <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--rule)">
      <span class="k">Band</span> — ${money(Math.round(q.lo/1000)*1000)} – ${money(Math.round(q.hi/1000)*1000)}</div>
    <div><span class="k">Window</span> — ${q.mo}–${q.mo+4} months, ${q.h.toLocaleString(C.brand.locale)} hours</div>${ans}`;
}

/* ======================================================================
   THE OWNERS RING — drag, snap, idle turn, front-card pull-quote
   ====================================================================== */
const R3 = {a:0, target:null, vel:0, drag:false, lastX:0, moved:0, idleT:0, front:-1, els:[]};
const RSTEP = 360 / C.reviews.items.length;
const stars = n => [0,1,2,3,4].map(k=>`<i${k<n?'':' class="off"'}></i>`).join('');
function buildRing(){
  $('#rot').innerHTML = C.reviews.items.map((r,i)=>
    `<div class="oc3" data-i="${i}" tabindex="0" role="button" aria-label="Read ${esc(r.name)}'s review">
      <div class="of"><img src="${FACES}${r.face}" alt="" loading="lazy" decoding="async" draggable="false">
        <span class="tagr">${esc(r.date)}</span></div>
      <div class="ob"><b>${esc(r.name)}</b><span>${esc(r.car)}</span>
        <span class="rst">${stars(r.stars)}</span></div></div>`).join('');
  R3.els = $$('#rot .oc3');
  magnetise($('#rot'));

  const ring = $('#ring3');
  ring.addEventListener('pointerdown', e=>{
    R3.drag = true; R3.lastX = e.clientX; R3.moved = 0;
    ring.classList.add('drag'); R3.idleT = performance.now();
  });
  addEventListener('pointermove', e=>{
    if(!R3.drag) return;
    const dx = e.clientX - R3.lastX; R3.lastX = e.clientX;
    R3.moved += Math.abs(dx); R3.a += dx*.22; R3.vel = dx*.22; R3.target = null;
  });
  addEventListener('pointerup', ()=>{
    if(!R3.drag) return;
    R3.drag = false; ring.classList.remove('drag'); R3.idleT = performance.now();
    R3.target = Math.round((R3.a + R3.vel*6)/RSTEP)*RSTEP;
  });
  ring.addEventListener('keydown', e=>{
    const c = e.target.closest('.oc3'); if(!c) return;
    if(e.key==='Enter' || e.key===' '){ e.preventDefault(); focusOwner(+c.dataset.i); }
  });
  $('#rPrev').onclick = ()=>{ R3.target = Math.round(R3.a/RSTEP)*RSTEP + RSTEP; R3.idleT = performance.now(); };
  $('#rNext').onclick = ()=>{ R3.target = Math.round(R3.a/RSTEP)*RSTEP - RSTEP; R3.idleT = performance.now(); };
  ring.addEventListener('click', e=>{
    const c = e.target.closest('.oc3');
    if(c && R3.moved < 6) focusOwner(+c.dataset.i);
  });
}
function focusOwner(i){
  const n = C.reviews.items.length, cur = Math.round(R3.a/RSTEP);
  let d = ((-i - cur) % n + n) % n;
  if(d > n/2) d -= n;
  R3.target = (cur + d)*RSTEP; R3.idleT = performance.now();
}
function updateRing(dt, now){
  const sec = $('#reviews').getBoundingClientRect();
  if(sec.bottom < -100 || sec.top > innerHeight+100) return;
  const R = small ? 240 : 420;
  if(!R3.drag){
    if(R3.target !== null){
      R3.a += (R3.target - R3.a) * Math.min(1, dt*.005);
      if(Math.abs(R3.target - R3.a) < .05){ R3.a = R3.target; R3.target = null; }
    } else if(!RM && now - R3.idleT > 7000){
      R3.target = Math.round(R3.a/RSTEP)*RSTEP - RSTEP; R3.idleT = now;
    } else if(!RM){ R3.a += Math.sin(now/2400)*.012; }
  }
  const sx = ptrLive ? (px/innerWidth - .5) : 0;
  const sy = ptrLive ? (py/innerHeight - .5) : 0;
  let best = 0, bz = -1e9;
  R3.els.forEach((el,i)=>{
    const ang = (i*RSTEP + R3.a)*Math.PI/180;
    const z = Math.cos(ang)*R, x = Math.sin(ang)*R;
    const bob = RM ? 0 : Math.sin(now/1200 + i)*6;
    el.style.transform = `translate3d(${(x + sx*z*.04).toFixed(1)}px,${(bob + sy*z*.025).toFixed(1)}px,${(z-R).toFixed(1)}px) rotateY(${(i*RSTEP + R3.a + sx*6).toFixed(2)}deg)`;
    el.style.opacity = (.2 + .8*smooth(clamp((Math.cos(ang)+.35)/1.35,0,1))).toFixed(3);
    el.style.zIndex = String(Math.round(z + 1000));
    if(z > bz){ bz = z; best = i; }
  });
  if(best !== R3.front){
    R3.front = best;
    R3.els.forEach((el,i)=>el.classList.toggle('front', i===best));
    const o = C.reviews.items[best], q = $('#rquote');
    q.style.opacity = '0'; q.style.transform = 'translateY(8px)';
    setTimeout(()=>{
      if(R3.front !== best) return;
      $('#rq').textContent = '“' + o.text + '”';
      $('#rwho').innerHTML = `${esc(o.name)} · ${esc(o.car)} · ${'★'.repeat(o.stars)}`;
      q.style.opacity = '1'; q.style.transform = 'none';
    }, 170);
  }
}

/* ======================================================================
   NIGHT DESK
   ====================================================================== */
const KB = [
  {k:['cost','price','much','budget','expensive'], a:
   "Builds start at $150,000. Most land between $180,000 and $280,000, and the three things that move it are the drivetrain, whether the body needs metal let in, and how far you go on the cabin.\n\nThe full breakdown is on this page — the section headed where the money goes. It is the real one, not a brochure."},
  {k:['long','time','wait','month','lead','slot','when'], a:
   "Two numbers. The wait for a slot is about five months. The build itself is twelve to twenty-four, typically fourteen for a frame-off.\n\nParts lead times have gone from days to weeks across this trade. We tell you in the build log the week we find out, not at handover."},
  {k:['deposit','pay','payment','finance','instal','milestone','billing'], a:
   "Twenty per cent to secure the slot, then five milestone payments tied to stages that have been completed and signed off.\n\nYou never pay against a date. If a shop wants half up front with no milestone schedule, ask hard questions — we built ours the opposite way on purpose."},
  {k:['visit','see','tour','come','shop','person'], a:
   "Yes, and we would rather you did. Tuesdays and Thursdays by appointment, so somebody is free to walk you round instead of shouting over a grinder.\n\nIf you cannot get here, every client gets the Friday photographs. Most out-of-state owners watch the whole build from their phone."},
  {k:['warranty','guarantee','insur','cover'], a:
   "Twelve-month workmanship warranty from the day you accept the car, and component warranties passed through at manufacturer terms.\n\nWhile it is with us it is insured at agreed value, and you get the certificate before it ships."},
  {k:['who','build','team','fabric','outsource'], a:
   "The owner does the fabrication and the final assembly. That is deliberate, and it is why the number at the top of this page is three cars a year.\n\nPaint is in-house. Trim goes to somebody we have used for eleven years. Nothing else leaves the building."},
  {k:['ready','start','book','call','apply','yes'], a:
   "Good. The application on this page is six questions and it takes about two minutes. Answer them honestly — if we are not the right shop it will say so, and you still leave with the cost breakdown."}
];
if(Array.isArray(C.desk.kb)) KB.unshift(...C.desk.kb);
const FALL = "I would rather not guess at that one. It will have a proper answer in the morning.\n\nThe three things people ask next are usually cost, lead time and how the payments work — happy to take any of those now.";
function deskSay(who, txt){
  const d = document.createElement('div');
  d.className = 'm ' + who; d.textContent = txt;
  $('#deskMsgs').appendChild(d); $('#deskMsgs').scrollTop = 1e9;
}
function deskAsk(t){
  deskSay('you', t);
  const s = t.toLowerCase();
  let best = null, hits = 0;
  KB.forEach(e=>{ const h = e.k.filter(k=>s.includes(k)).length; if(h>hits){hits=h;best=e;} });
  setTimeout(()=>deskSay('bot', best ? best.a : FALL), 420 + Math.random()*320);
}

/* ======================================================================
   SCROLL — luminance, car pose, nav, assembly
   ====================================================================== */
const POSE = {
  hero   :{az:-0.72, el:.17, d:11.2, fx: .17, y:.64, dim:0},
  brief  :{az:-2.30, el:.29, d:14.6, fx:-.22, y:.70, dim:.42},
  bay    :{az:-0.80, el:.17, d:10.0, fx:-.24, y:.62, dim:0},
  cost   :{az:-1.54, el:.11, d:13.4, fx: .27, y:.58, dim:.58},
  log    :{az:-0.34, el:.22, d:11.6, fx: .26, y:.62, dim:.52},
  built  :{az: 2.42, el:.33, d:13.0, fx:-.26, y:.68, dim:.62},
  apply  :{az: 2.06, el:.19, d:12.6, fx: .26, y:.60, dim:.50},
  owners :{az:-1.30, el:.13, d:15.8, fx:-.26, y:.58, dim:.62},
  contact:{az:-0.12, el:.15, d:11.8, fx:-.25, y:.60, dim:.32}
};
const cam = {az:-0.72, el:.17, d:11.2, fx:.17, y:.64};
const tgt = {...cam};
let orbit = 0, bayActive = false;
function setPose(k){
  const p = POSE[k] || POSE.hero;
  tgt.az = p.az + orbit; tgt.el = p.el; tgt.y = p.y;
  tgt.d = p.d * (small ? 1.34 : 1);
  tgt.fx = p.fx * (small ? .30 : 1);
  dimT = small ? Math.max(p.dim, .52) : p.dim;
}
function onScroll(){
  assemble();
  $('#nav').classList.toggle('solid', scrollY > 40);
  const mid = innerHeight*.46;
  const secs = $$('#flow section');
  let act = secs[0], nxt = secs[0], f = 0;
  for(let i=0;i<secs.length;i++){
    const r = secs[i].getBoundingClientRect();
    if(r.top <= mid && r.bottom > mid){
      act = secs[i]; f = clamp((mid - r.top)/Math.max(1,r.height), 0, 1);
      nxt = secs[i+1] || secs[i]; break;
    }
  }
  /* binary on purpose: a reader who stops scrolling always lands on a
     compliant pair. The crossfade is the lerp in frame(), not the target. */
  lumT = +act.dataset.lum;
  setPose(act.dataset.pose);
  bayActive = act.id === 'bay';
  if(cv) cv.style.pointerEvents = bayActive ? 'auto' : 'none';
  $$('#nav .lk button').forEach(b=>b.classList.toggle('on', b.dataset.go === act.id));
  /* bars fill as their section arrives */
  $$('.ledger .bar i, .rbar .t i').forEach(i=>{
    if(i.dataset.done) return;
    const r = i.getBoundingClientRect();
    if(r.top < innerHeight*.9 && r.bottom > 0){ i.dataset.done = '1'; i.style.width = i.dataset.w + '%'; }
  });
}

/* ======================================================================
   RULE 7 · the page is readable first; WebGL comes after
   ====================================================================== */
let renderer, scene, camera, rig, body, wheels, stands, paintMat = null,
    ready = false, cv = null, tok = 0, THREE = null;

async function boot3D(){
  if(renderer) return;
  THREE = await import('three');
  const {GLTFLoader}   = await import('three/addons/loaders/GLTFLoader.js');
  const {MeshoptDecoder} = await import('three/addons/libs/meshopt_decoder.module.js');
  const {RoomEnvironment} = await import('three/addons/environments/RoomEnvironment.js');

  renderer = new THREE.WebGLRenderer({antialias:!small, alpha:true, powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.8));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  cv = renderer.domElement;
  $('#stage').insertBefore(cv, $('#scrim'));

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(34, 1, .1, 160);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .035).texture;

  const kl = new THREE.DirectionalLight(0xfff2e4, 2.3); kl.position.set(5,8,5); scene.add(kl);
  const ra = new THREE.DirectionalLight(0xffb066, 1.5); ra.position.set(-6,2.6,-4); scene.add(ra);
  const rb = new THREE.DirectionalLight(0x8fb8ff, .85); rb.position.set(5,1.8,-6); scene.add(rb);
  const am = new THREE.AmbientLight(0xffffff, .22); scene.add(am);
  LIGHTS = {kl, ra, am};

  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'); const g = x.createRadialGradient(128,128,8,128,128,128);
  g.addColorStop(0,'#fff'); g.addColorStop(.4,'#d4d4d4'); g.addColorStop(.78,'#262626'); g.addColorStop(1,'#000');
  x.fillStyle = g; x.fillRect(0,0,256,256);
  FLOOR = new THREE.Mesh(new THREE.CircleGeometry(16,80), new THREE.MeshStandardMaterial({
    color:0x0b0907, roughness:.66, metalness:.18, transparent:true,
    alphaMap:new THREE.CanvasTexture(c), depthWrite:false}));
  FLOOR.rotation.x = -Math.PI/2; FLOOR.position.y = -.002; scene.add(FLOOR);

  rig = new THREE.Group(); body = new THREE.Group(); wheels = new THREE.Group();
  rig.add(body); rig.add(wheels); scene.add(rig);
  stands = new THREE.Group();
  [[-1.25,-1.3],[1.25,-1.3],[-1.25,1.3],[1.25,1.3]].forEach(p=>{
    const m = new THREE.Mesh(new THREE.CylinderGeometry(.07,.16,.62,10),
      new THREE.MeshStandardMaterial({color:0x2a2420, roughness:.7, metalness:.45}));
    m.position.set(p[0],.31,p[1]); stands.add(m);
  });
  stands.visible = false; rig.add(stands);

  LOADER = new GLTFLoader(); LOADER.setMeshoptDecoder(MeshoptDecoder);

  cv.addEventListener('pointerdown', e=>{ if(!bayActive) return; drag3 = true; l3x = e.clientX; l3y = e.clientY; });
  addEventListener('pointermove', e=>{
    if(!drag3) return;
    orbit -= (e.clientX-l3x)*.0085;
    tgt.el = clamp(tgt.el + (e.clientY-l3y)*.004, -.02, .62);
    l3x = e.clientX; l3y = e.clientY;
  });
  addEventListener('pointerup', ()=>{ drag3 = false; });
  resize3(); addEventListener('resize', resize3);
  loadCar(platOf().file);
}
let LIGHTS = null, FLOOR = null, LOADER = null, drag3 = false, l3x = 0, l3y = 0;
const cache = new Map();
function resize3(){
  if(!renderer) return;
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix();
  place();
}
function place(){
  if(!camera) return;
  camera.position.set(
    Math.sin(cam.az)*Math.cos(cam.el)*cam.d,
    Math.sin(cam.el)*cam.d + cam.y,
    Math.cos(cam.az)*Math.cos(cam.el)*cam.d);
  camera.lookAt(0, cam.y, 0);
  /* move the FRAME, not the subject — the car stays centred and correctly lit */
  camera.setViewOffset(innerWidth, innerHeight, -cam.fx*innerWidth, 0, innerWidth, innerHeight);
}
const SKIP = /glass|window|mirror|light|lamp|lens|chrome|tyre|tire|rubber|wheel|rim|interior|seat|dash|carpet|plate|grill|exhaust|brake|caliper|badge|logo|emblem/i;
const FIN = [
  {r:.42,m:.06,cc:.35,ccr:.22},{r:.24,m:.78,cc:.80,ccr:.09},{r:.07,m:.52,cc:1,ccr:.03}
];
async function loadCar(file){
  if(!LOADER) return;
  const my = ++tok;
  if(!cache.has(file)) cache.set(file, new Promise((res,rej)=>LOADER.load(MODELS+file,res,undefined,rej)));
  let g; try{ g = await cache.get(file); }catch(e){ console.warn('model',e); return; }
  if(my !== tok) return;

  [body,wheels].forEach(gr=>{ while(gr.children.length) gr.remove(gr.children[0]); });
  const holder = new THREE.Group(); holder.add(g.scene.clone(true)); body.add(holder);
  rig.updateMatrixWorld(true);
  const V = ()=>new THREE.Vector3();

  let ms = [];
  holder.traverse(o=>{ if(o.isMesh && o.geometry?.attributes.position){
    if(Array.isArray(o.material)) o.material = o.material[0]; ms.push(o); }});
  let all = new THREE.Box3();
  const bx = ms.map(m=>{ const b = new THREE.Box3().setFromObject(m); all.union(b); return b; });
  const big = Math.max(...all.getSize(V()).toArray());
  ms = ms.filter((m,i)=>{
    const s = bx[i].getSize(V()), mx = Math.max(s.x,s.z);
    const junk = (s.y < mx*.012 && mx > big*.6) || /shadow|ground|floor|plane/i.test((m.material.name||'')+m.name);
    if(junk && m.parent) m.parent.remove(m); return !junk;
  });
  const fit = ()=>{ const b = new THREE.Box3(); ms.forEach(m=>b.union(new THREE.Box3().setFromObject(m))); return b; };
  let b = fit(), s = b.getSize(V());
  holder.rotation.y = s.x > s.z ? Math.PI/2 : 0; rig.updateMatrixWorld(true);
  b = fit(); s = b.getSize(V()); holder.scale.setScalar(4.8/s.z); rig.updateMatrixWorld(true);
  b = fit(); const ctr = b.getCenter(V()); holder.position.set(-ctr.x,-b.min.y,-ctr.z); rig.updateMatrixWorld(true);
  b = fit();
  const carH = b.getSize(V()).y, carL = b.getSize(V()).z, halfW = b.getSize(V()).x/2;

  /* paint = the tall full-length shell above the wheel line, NOT the biggest area */
  const byMat = new Map();
  ms.forEach(m=>{
    const mt = m.material; if(!mt) return;
    const nm = (mt.name||'')+' '+(m.name||'');
    const r = byMat.get(mt.uuid) || {meshes:[], box:new THREE.Box3(), skip:false};
    r.meshes.push(m); r.box.union(new THREE.Box3().setFromObject(m));
    if(SKIP.test(nm) || mt.transparent || (mt.opacity!==undefined && mt.opacity<.95)) r.skip = true;
    byMat.set(mt.uuid, r);
  });
  let best = null;
  byMat.forEach(r=>{
    const z = r.box.getSize(V()), cy = r.box.getCenter(V()).y;
    r.score = (z.y/carH)*(z.z/carL)*(cy/carH + .25);
    if(r.skip || z.y < carH*.42 || z.z < carL*.5) return;
    if(!best || r.score > best.score) best = r;
  });
  if(!best) byMat.forEach(r=>{ if(!r.skip && (!best || r.score > best.score)) best = r; });
  if(!best) byMat.forEach(r=>{ if(!best || r.score > best.score) best = r; });
  if(best){
    paintMat = new THREE.MeshPhysicalMaterial({color:new THREE.Color(B.colour),
      roughness:.22, metalness:.8, clearcoat:.85, clearcoatRoughness:.08, envMapIntensity:1.25});
    best.meshes.forEach(m=>m.material = paintMat);
  }
  /* wheels ship per-AXLE on some models and per-CORNER on others */
  const info = ms.map(m=>{ const bb = new THREE.Box3().setFromObject(m);
    return {m, bb, sz:bb.getSize(V()), c:bb.getCenter(V())}; });
  const named = o=>/tyre|tire|rim|wheel|hub/i.test((o.m.material.name||'')+' '+(o.m.name||''));
  const roundLow = o=>{
    if(o.bb.min.y > .34) return false;
    const mx = Math.max(o.sz.y,o.sz.z);
    if(mx < .25 || mx > 1.2) return false;
    if(Math.abs(o.sz.y-o.sz.z) > mx*.3) return false;
    return Math.abs(o.c.x) > halfW*.33 || o.sz.x > halfW*.9;
  };
  const cl = [];
  info.filter(o=>roundLow(o) && (named(o) || o.bb.min.y < .12)).forEach(o=>{
    let h = cl.find(k=>Math.abs(k.x-o.c.x)<.4 && Math.abs(k.z-o.c.z)<.4);
    if(!h){ h = {x:o.c.x, z:o.c.z, items:[]}; cl.push(h); }
    h.items.push(o);
  });
  cl.forEach(k=>{
    const ab = new THREE.Box3(); k.items.forEach(o=>ab.union(o.bb));
    if(ab.min.y > .2) return;
    const gg = new THREE.Group(); gg.position.copy(ab.getCenter(V()));
    wheels.add(gg); k.items.forEach(o=>gg.attach(o.m));
  });
  ready = true; applyPaint(); applyStance(); applyStage(logStage);
}
function applyPaint(){
  if(!paintMat) return;
  const f = FIN[B.fin];
  paintMat.color.set(B.colour);
  paintMat.roughness = f.r; paintMat.metalness = f.m;
  paintMat.clearcoat = f.cc; paintMat.clearcoatRoughness = f.ccr;
  paintMat.needsUpdate = true;
}
function applyStance(){ if(body) body.position.y = (2-B.stance)*.042; }
let logStage = 'final';
const STAGE = {
  final :{col:null,      f:null,                          wheels:true,  stands:false},
  primer:{col:'#6b6560', f:{r:.9,m:.04,cc:.05,ccr:.6},    wheels:true,  stands:false},
  bare  :{col:'#9aa0a6', f:{r:.34,m:1,cc:.2,ccr:.35},     wheels:true,  stands:false},
  strip :{col:'#7c8187', f:{r:.5,m:.92,cc:.1,ccr:.5},     wheels:false, stands:true}
};
function applyStage(k){
  logStage = k;
  if(!body) return;
  const s = STAGE[k] || STAGE.final;
  wheels.visible = s.wheels; stands.visible = s.stands;
  body.position.y = s.stands ? .24 : (2-B.stance)*.042;
  if(!paintMat) return;
  if(!s.col){ applyPaint(); return; }
  paintMat.color.set(s.col);
  paintMat.roughness = s.f.r; paintMat.metalness = s.f.m;
  paintMat.clearcoat = s.f.cc; paintMat.clearcoatRoughness = s.f.ccr;
  paintMat.needsUpdate = true;
}

/* ======================================================================
   FRAME
   ====================================================================== */
let prev = performance.now();
function frame(now){
  const dt = Math.min(48, now - prev); prev = now;
  lum += (lumT - lum)*.20;
  dim += (dimT - dim)*.07;
  applyLum(lum);
  document.documentElement.style.setProperty('--carDim', dim.toFixed(3));

  /* RULE 8 · the colour is never still */
  if(!RM){
    const g = $('#glow');
    g.style.transform = `translate(${(Math.sin(now*.00006)*3.2).toFixed(2)}%,${(Math.cos(now*.00005)*2.6).toFixed(2)}%)`;
    g.style.opacity = (0.34 + 0.2*Math.sin(now*.00013) + 0.18*(1-lum)).toFixed(3);
  }

  magnet();
  updateRing(dt, now);

  if(renderer){
    if(!drag3 && bayActive && !RM) orbit -= dt*.00009;
    if(!bayActive) orbit *= .96;
    const k = RM ? 1 : .055;
    cam.az += (tgt.az-cam.az)*k; cam.el += (tgt.el-cam.el)*k;
    cam.d += (tgt.d-cam.d)*k;   cam.fx += (tgt.fx-cam.fx)*k;
    cam.y += (tgt.y-cam.y)*k;
    place();
    if(LIGHTS){
      LIGHTS.kl.intensity = lerp(2.3, 3.1, lum);
      LIGHTS.am.intensity = lerp(.22, .55, lum);
      LIGHTS.ra.intensity = lerp(1.5, .7, lum);
      renderer.toneMappingExposure = lerp(1.04, 1.16, lum);
    }
    if(FLOOR) FLOOR.material.color.setRGB(lerp(.043,.68,lum), lerp(.035,.63,lum), lerp(.027,.57,lum));
    if(ready && !RM){ rig.position.y = Math.sin(now*.00052)*.012; rig.rotation.z = Math.sin(now*.00037)*.002; }
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}

/* ======================================================================
   EVENTS
   ====================================================================== */
function goTo(id){
  const el = document.getElementById(id); if(!el) return;
  scrollTo({top: el.getBoundingClientRect().top + scrollY - 54, behavior: RM ? 'auto' : 'smooth'});
}
document.addEventListener('click', e=>{
  const g = e.target.closest('[data-go]'); if(g){ goTo(g.dataset.go); return; }
  const p = e.target.closest('[data-plat]');
  if(p){ B.plat = p.dataset.plat;
    $$('#byPlat button').forEach(b=>b.classList.toggle('on', b===p));
    loadCar(platOf().file); syncBay(); return; }
  const c = e.target.closest('[data-col]');
  if(c){ const i = +c.dataset.col;
    B.colour = C.bay.colours[i][1]; B.colourName = C.bay.colours[i][0];
    $$('#bySw button').forEach(b=>b.classList.toggle('on', b===c));
    applyPaint(); if(logStage!=='final') applyStage(logStage); syncBay(); return; }
  const o = e.target.closest('.opt[data-k]');
  if(o){ B[o.dataset.k] = +o.dataset.i;
    $$(`.opt[data-k="${o.dataset.k}"]`).forEach(x=>x.classList.toggle('on', x===o));
    applyPaint(); syncBay(); return; }
  const s = e.target.closest('[data-st]');
  if(s){ B.stance = +s.dataset.st;
    $$('#bySt button').forEach(b=>b.classList.toggle('on', b===s));
    applyStance(); syncBay(); return; }
  const st = e.target.closest('[data-stg]');
  if(st){ $$('#lgStages button').forEach(b=>b.classList.toggle('on', b===st));
    applyStage(st.dataset.stg);
    $('#lgCap').textContent = (C.log.stages.find(x=>x.k===st.dataset.stg)||{}).cap || '';
    return; }
  const f = e.target.closest('[data-filt]');
  if(f){ const v = f.dataset.filt;
    $$('#glFilters button').forEach(b=>b.classList.toggle('on', b===f));
    $$('#glRail .gcard').forEach(card=>card.classList.toggle('hide', v!=='All' && card.dataset.tag!==v));
    collect(); return; }
  const dc = e.target.closest('#deskChips button');
  if(dc){ deskAsk(dc.textContent); return; }
});
$('#deskBtn').onclick = ()=>{
  $('#desk').classList.add('open');
  if(!$('#deskMsgs').childElementCount) deskSay('bot', C.desk.greet);
};
$('#deskX').onclick = ()=> $('#desk').classList.remove('open');
$('#ctSend').onclick = ()=>{
  const b = $('#ctSend');
  b.textContent = 'Sent — we reply in one working day';
  b.style.opacity = '.65'; b.disabled = true;
};
/* the car gallery drags like a rail */
(function railDrag(){
  const r = $('#glRail'); let down = false, sx = 0, sl = 0, moved = 0;
  r.addEventListener('pointerdown', e=>{ down = true; sx = e.clientX; sl = r.scrollLeft; moved = 0; r.classList.add('drag'); });
  addEventListener('pointermove', e=>{ if(!down) return; const d = e.clientX - sx; moved += Math.abs(d); r.scrollLeft = sl - d; });
  addEventListener('pointerup', ()=>{ down = false; r.classList.remove('drag'); });
  r.addEventListener('scroll', ()=>assemble(), {passive:true});
})();

/* ======================================================================
   BOOT — readable first, heavy second
   ====================================================================== */
fill();
buildBay();
buildRing();
apRender(); apLog();
applyLum(0);
magnetise(document);
collect();
onScroll();
addEventListener('scroll', onScroll, {passive:true});
addEventListener('resize', ()=>{ collect(); onScroll(); }, {passive:true});
requestAnimationFrame(frame);

const skip = ()=>{ $('#splash').classList.add('off'); onScroll(); };
setTimeout(skip, C.splash.hold);
addEventListener('pointerdown', skip, {once:true});
addEventListener('wheel', skip, {once:true, passive:true});

/* WebGL only after the page is on screen and the splash is done */
const start3D = ()=>{ boot3D().then(()=>{ onScroll(); }); };
if('requestIdleCallback' in window) requestIdleCallback(start3D, {timeout: C.splash.hold + 900});
else setTimeout(start3D, C.splash.hold + 400);

window.__hv = {
  B, quote, specLines, route, score, loadCar, applyStage, countTo,
  state:()=>({plat:B.plat, ready, paint:!!paintMat, lum:+lum.toFixed(2), dim:+dim.toFixed(2),
              wheels:wheels?wheels.children.length:0, q:quote(), glow:!!$('#glow')}),
  setLum:v=>{ lum=lumT=v; applyLum(v); },
  settle:()=>{ lum=lumT; dim=dimT; applyLum(lum);
    document.documentElement.style.setProperty('--carDim', dim.toFixed(3));
    if(camera){ cam.az=tgt.az; cam.el=tgt.el; cam.d=tgt.d; cam.fx=tgt.fx; cam.y=tgt.y;
      place(); renderer.render(scene,camera); }
    $$('.w,.rv').forEach(e=>e.style.setProperty('--t','1'));
    R3.a = Math.round(R3.a/RSTEP)*RSTEP; R3.target = null; R3.idleT = performance.now();
    updateRing(16, performance.now());
    $$('[data-count]').forEach(e=>{ e.textContent = fmtNum(+e.dataset.count, e.dataset.fmt||''); });
    $$('.ledger .bar i, .rbar .t i').forEach(i=>{ i.dataset.done='1'; i.style.width = i.dataset.w+'%'; });
    return {lum, dim, ringA:R3.a, front:R3.front, cam:{...cam}}; }
};
