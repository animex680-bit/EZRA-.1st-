/* Mounts the Framer marketplace components into the page.
   <div data-fx="glimmer|tron|waffle|rating" data-preset="..."></div>
   - loaded only when the element comes near the screen
   - backgrounds get the pointer from the section they sit behind
   - charts replay their entrance every few seconds while on screen */
import { h, render } from 'preact';

const PHONE = matchMedia('(max-width: 760px)').matches;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

const LOAD = {
  glimmer: () => import('./glimmer-vale.mjs'),
  tron:    () => import('./tron-tiles.mjs'),
  waffle:  () => import('./waffle-chart.mjs'),
  rating:  () => import('./rating-breakdown.mjs'),
};

const INK = '#3c3c35', MUTE = '#5c5c51', SEAL = '#822222', PAPER = '#fcfbe3';
const FONT = { fontFamily: 'Poppins, system-ui, sans-serif' };
const DISP = { fontFamily: '"Shippori Mincho", Georgia, serif' };

const TRON_DARK = {
  grid: { cellSize: PHONE ? 30 : 36, gap: 3, cornerRadius: 7, lineWidth: 0, lineOpacity: 0, majorEvery: 0 },
  tile: { faceColor: '#1f1c18', faceOpacity: .55, faceLight: '#3b332a', faceShade: '#070605', faceGrad: .5, sheen: .22,
          highlightColor: '#ffe3bd', highlightOpacity: .14, shadeColor: '#000000', shadeOpacity: .45, raise: 12, scale: .045, brighten: .1, cursorShine: .35 },
  shadow: { color: '#000000', recess: .35, ambientOpacity: .3, ambientGrow: 1.5, contactOpacity: .55, contactGrow: .3, blur: 12, offsetX: 0, offsetY: 4, soften: .5 },
  tint: { enabled: true, color: '#c4412b', strength: .5, falloff: 240, duration: 2.6 },
  demo: { enabled: !RM, interval: 2.4, strength: .9 },
  background: { gradient: true, topColor: '#0c0b09', bottomColor: '#1b1712', angle: 180, baseColor: '#100f0c', vignette: true, vignetteColor: '#050403', vignetteStrength: .6 },
  performance: { dprCap: PHONE ? 1.5 : 2 },
};

const PRESETS = {
  /* the turn: dusk dunes, embers rising */
  dunes:  { type: 'glimmer', still: PHONE || RM, props: { scene: 'dunes', speed: 45, density: 60, sparkle: 55, decorative: true } },
  /* the promises: the lavender aurora */
  aurora: { type: 'glimmer', still: PHONE || RM, props: { scene: 'aurora', speed: 40, density: 55, sparkle: 50, decorative: true } },
  /* how it works + the footer: dark glass tiles that ripple in ember */
  tiles:  { type: 'tron', still: RM, props: TRON_DARK },
  /* problem 1: up to 21 in every 100 calls missed or dropped (Marchex 2026; best sites about 10) */
  missed: { type: 'waffle', replay: 9000, props: {
    data: 'Missed or dropped, 21', total: 100, restLabel: 'Answered', title: 'Every 100 calls, at the worst sites', subtitle: '',
    note: 'Marchex 2026. Best sites: about 10.', headline: 'percent', headlineCaption: 'missed or dropped', theme: 'custom', accent: SEAL,
    columns: 10, rows: 10, shape: 'rounded', fillOrder: 'rows', cellSize: 17, gap: 3, legend: 'auto', padding: 0, radius: 0,
    customColors: true, colors: { background: 'rgba(0,0,0,0)', text: INK, muted: MUTE, empty: 'rgba(61,61,54,0.11)', tooltipBg: INK, tooltipText: PAPER },
    font: FONT, labelFont: FONT, duration: 1100 } },
  /* problem 7: your stars against the shop down the road (example numbers) */
  starsYou:  { type: 'rating', replay: 9000, props: {
    data: '5, 23\n4, 9\n3, 3\n2, 1\n1, 2', title: 'Example: your shop', basedWord: 'Based on', reviewsWord: 'reviews',
    theme: 'custom', accent: '#c98d1f', barHeight: 7, barRadius: 4, rowGap: 6, starSize: 13, textScale: .82, padding: 0, radius: 0, showTooltip: true,
    customColors: true, colors: { background: 'rgba(0,0,0,0)', text: INK, muted: MUTE, track: 'rgba(61,61,54,0.1)', star: '#c98d1f', starEmpty: 'rgba(61,61,54,0.18)', bar: '#c98d1f', tooltipBg: INK, tooltipText: PAPER },
    font: FONT, labelFont: FONT, duration: 1000 } },
  starsThem: { type: 'rating', replay: 9000, props: {
    data: '5, 195\n4, 12\n3, 3\n2, 1\n1, 1', title: 'The shop down the road', basedWord: 'Based on', reviewsWord: 'reviews',
    theme: 'custom', accent: '#3f6b3a', barHeight: 7, barRadius: 4, rowGap: 6, starSize: 13, textScale: .82, padding: 0, radius: 0, showTooltip: true,
    customColors: true, colors: { background: 'rgba(0,0,0,0)', text: INK, muted: MUTE, track: 'rgba(61,61,54,0.1)', star: '#3f6b3a', starEmpty: 'rgba(61,61,54,0.18)', bar: '#3f6b3a', tooltipBg: INK, tooltipText: PAPER },
    font: FONT, labelFont: FONT, duration: 1000 } },

  /* ---- the client dashboard (portal/): white, blue and black ---- */
  /* the hero band: black glass tiles that ripple in electric blue */
  portalTiles: { type: 'tron', still: RM, props: {
    grid: { cellSize: PHONE ? 30 : 38, gap: 3, cornerRadius: 8, lineWidth: 0, lineOpacity: 0, majorEvery: 0 },
    tile: { faceColor: '#0e1424', faceOpacity: .6, faceLight: '#24365e', faceShade: '#02040a', faceGrad: .5, sheen: .25,
            highlightColor: '#d6e4ff', highlightOpacity: .14, shadeColor: '#000000', shadeOpacity: .45, raise: 12, scale: .045, brighten: .12, cursorShine: .45 },
    shadow: { color: '#000000', recess: .35, ambientOpacity: .3, ambientGrow: 1.5, contactOpacity: .55, contactGrow: .3, blur: 12, offsetX: 0, offsetY: 4, soften: .5 },
    tint: { enabled: true, color: '#2f6bff', strength: .55, falloff: 240, duration: 2.6 },
    demo: { enabled: !RM, interval: 2.6, strength: .9 },
    background: { gradient: true, topColor: '#04060b', bottomColor: '#0a1020', angle: 180, baseColor: '#05070c', vignette: true, vignetteColor: '#020308', vignetteStrength: .55 },
    performance: { dprCap: PHONE ? 1.5 : 2 } } },
  /* results: the shop's Google stars, in the dashboard's blue (data comes from data-props) */
  portalStars: { type: 'rating', replay: 12000, props: {
    data: '5, 1', title: 'Google reviews', basedWord: 'Based on', reviewsWord: 'reviews',
    theme: 'custom', accent: '#1f5cff', barHeight: 7, barRadius: 4, rowGap: 7, starSize: 14, textScale: .86, padding: 0, radius: 0, showTooltip: true,
    customColors: true, colors: { background: 'rgba(0,0,0,0)', text: '#0a0e17', muted: '#4f5a6e', track: 'rgba(10,14,23,0.08)', star: '#1f5cff', starEmpty: 'rgba(10,14,23,0.16)', bar: '#1f5cff', tooltipBg: '#0a0e17', tooltipText: '#ffffff' },
    font: { fontFamily: '"Instrument Sans", system-ui, sans-serif' }, labelFont: { fontFamily: '"Instrument Sans", system-ui, sans-serif' }, duration: 1000 } },
};

/* nested settings (Tron Tiles) merge over the component's own defaults */
function merge(def, mine) {
  const out = { ...(def || {}) };
  for (const k in mine) {
    const v = mine[k];
    out[k] = v && typeof v === 'object' && !Array.isArray(v) && def && def[k] && typeof def[k] === 'object' ? { ...def[k], ...v } : v;
  }
  return out;
}

/* a background sits under the section's content, so the section hands it the pointer */
function forwardPointer(el) {
  const host = el.closest('section, footer, .fxhost') || el.parentElement;
  const target = () => el.firstElementChild;
  const fwd = (type) => (e) => {
    const t = target(); if (!t || e.target === t) return;
    t.dispatchEvent(new PointerEvent(type, { clientX: e.clientX, clientY: e.clientY, pointerType: e.pointerType, bubbles: false }));
  };
  host.addEventListener('pointermove', fwd('pointermove'), { passive: true });
  host.addEventListener('pointerenter', fwd('pointerenter'), { passive: true });
  host.addEventListener('pointerleave', fwd('pointerleave'), { passive: true });
}

async function mount(el) {
  const p = PRESETS[el.dataset.preset]; if (!p || el._fx) return; el._fx = 1;
  let mod;
  try { mod = await LOAD[p.type](); } catch (e) { el.classList.add('fx-fail'); return; }
  const C = mod.default;
  let own = {};
  try { if (el.dataset.props) own = JSON.parse(el.dataset.props); } catch (e) {}
  const props = merge(merge(C.defaultProps, p.props), own);
  props.style = { position: 'absolute', inset: 0, width: '100%', height: '100%' };
  if (p.type === 'waffle' || p.type === 'rating') delete props.style;
  props.__static = !!p.still;
  let key = 0;
  const draw = () => render(h(C, { ...props, key: ++key }), el);
  draw();
  el.classList.add('fx-on');
  if (p.type === 'glimmer' || p.type === 'tron') forwardPointer(el);
  if (p.replay && !RM) {
    let vis = false, t = 0;
    new IntersectionObserver((es) => {
      vis = es[0].isIntersecting;
      clearInterval(t);
      if (vis) t = setInterval(() => { if (!document.hidden) draw(); }, p.replay);
    }, { threshold: .35 }).observe(el);
  }
}

const els = [...document.querySelectorAll('[data-fx]')];
const io = new IntersectionObserver((es) => {
  es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); mount(e.target); } });
}, { rootMargin: '900px 0px' });
els.forEach((el) => io.observe(el));
window.__fxMount = mount;
