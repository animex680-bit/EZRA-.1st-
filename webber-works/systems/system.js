/* ============================================================
   WEBBER SYSTEM — shared motion engine
   - ambient blob drift
   - idle pendulum on [data-idle]           (standing rule 2)
   - magnetic + proximity glow on .mag      (standing rule 1)
   - reveal sweep on .rv / .wr              (standing rule 3)
   - animated numerals
   Channels never fight: reveal uses transform, magnet uses
   translate:, idle uses rotate:/scale:.
   ============================================================ */
(function(){
  'use strict';
  const W = window, D = document;
  const reduce = W.matchMedia && W.matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- ambient backdrop, injected once ---------- */
  function ambient(){
    if(D.querySelector('.amb')) return;
    const a = D.createElement('div');
    a.className = 'amb';
    a.innerHTML = '<div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>'
                + '<div class="grid"></div><div class="noise"></div><div class="vig"></div>';
    D.body.insertBefore(a, D.body.firstChild);
  }

  /* ---------- registries ---------- */
  let BLOBS = [], IDLE = [], MAGS = [], PEND = [];
  let px = -9999, py = -9999, hasPointer = false;

  function collect(){
    BLOBS = [].slice.call(D.querySelectorAll('.amb .blob'));
    IDLE  = [].slice.call(D.querySelectorAll('[data-idle]')).map(function(el,i){
      const amp = parseFloat(el.dataset.idle) || 1;
      return { el:el, amp:amp, ph: (i*0.9) % 6.283, sp: 0.00026 + (i%5)*0.00005,
               breathe: el.dataset.idleMode === 'breathe' };
    });
    MAGS  = [].slice.call(D.querySelectorAll('.mag')).map(function(el){
      el.setAttribute('data-prox-on','');
      return { el:el, r: parseFloat(el.dataset.magR) || 300,
               pull: parseFloat(el.dataset.magPull) || 9, tx:0, ty:0, pr:0 };
    });
    PEND  = [].slice.call(D.querySelectorAll('.rv:not(.in), .wr:not(.in)'));
  }

  /* ---------- split words for reveal ---------- */
  function splitWords(){
    [].slice.call(D.querySelectorAll('[data-split]')).forEach(function(el){
      if(el.dataset.splitDone) return;
      el.dataset.splitDone = '1';
      const words = el.textContent.trim().split(/\s+/);
      el.textContent = '';
      words.forEach(function(w,i){
        const s = D.createElement('span');
        s.className = 'wr'; s.style.setProperty('--w', i);
        s.textContent = w;
        el.appendChild(s);
        if(i < words.length-1) el.appendChild(D.createTextNode(' '));
      });
    });
  }

  /* ---------- reveal sweep (never an IntersectionObserver — see gotchas) ---------- */
  function sweep(){
    if(!PEND.length) return;
    const h = W.innerHeight, keep = [];
    for(let i=0;i<PEND.length;i++){
      const el = PEND[i];
      const t = el.getBoundingClientRect().top;
      if(t < h*0.92) el.classList.add('in'); else keep.push(el);
    }
    PEND = keep;
  }

  /* ---------- pointer ---------- */
  function onMove(e){ px = e.clientX; py = e.clientY; hasPointer = true; }
  function onLeave(){ hasPointer = false; px = -9999; py = -9999; }

  /* ---------- main loop ---------- */
  let last = 0;
  function frame(t){
    /* ambient drift */
    if(!reduce && t - last > 28){
      last = t;
      for(let i=0;i<BLOBS.length;i++){
        const s = 0.000045 + i*0.000021, ph = i*2.1;
        BLOBS[i].style.transform =
          'translate(' + (Math.sin(t*s+ph)*7).toFixed(2) + '%,' +
                         (Math.cos(t*s*0.78+ph)*5.5).toFixed(2) + '%) scale(' +
                         (1 + Math.sin(t*s*1.3+ph)*0.07).toFixed(3) + ')';
      }
    }

    /* idle pendulum — rotate/scale channel only */
    if(!reduce){
      for(let i=0;i<IDLE.length;i++){
        const o = IDLE[i], a = Math.sin(t*o.sp + o.ph);
        if(!o.breathe) o.el.style.rotate = (a * 0.55 * o.amp).toFixed(3) + 'deg';
        o.el.style.scale = (1 + Math.sin(t*o.sp*0.74 + o.ph) * 0.0045 * o.amp).toFixed(4);
      }
    }

    /* magnetic + proximity glow — translate channel only */
    for(let i=0;i<MAGS.length;i++){
      const m = MAGS[i], el = m.el;
      let tx = 0, ty = 0, pr = 0;
      if(hasPointer && !reduce){
        const b = el.getBoundingClientRect();
        if(b.bottom > -200 && b.top < W.innerHeight + 200){
          const cx = b.left + b.width/2, cy = b.top + b.height/2;
          const dx = px - cx, dy = py - cy;
          const d = Math.sqrt(dx*dx + dy*dy);
          if(d < m.r){
            const f = 1 - d/m.r;
            pr = f*f;
            tx = (dx/m.r) * m.pull * f;
            ty = (dy/m.r) * m.pull * f;
            el.style.setProperty('--gx', ((px-b.left)/b.width*100).toFixed(1)+'%');
            el.style.setProperty('--gy', ((py-b.top)/b.height*100).toFixed(1)+'%');
          }
        }
      }
      m.tx += (tx - m.tx) * 0.12;
      m.ty += (ty - m.ty) * 0.12;
      m.pr += (pr - m.pr) * 0.12;
      el.style.setProperty('--tx', m.tx.toFixed(2)+'px');
      el.style.setProperty('--ty', m.ty.toFixed(2)+'px');
      el.style.setProperty('--prox', m.pr.toFixed(3));
    }

    requestAnimationFrame(frame);
  }

  /* ---------- animated numerals ---------- */
  function countTo(el, to, opt){
    opt = opt || {};
    const from = (typeof opt.from === 'number') ? opt.from : 0;
    const dur = opt.dur || 900;
    const fmt = opt.fmt || function(v){ return Math.round(v).toLocaleString('en-US'); };
    const t0 = performance.now();
    (function step(now){
      const p = Math.min(1, (now - t0)/dur);
      const e = 1 - Math.pow(1-p, 3);
      el.textContent = fmt(from + (to-from)*e);
      if(p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- boot ---------- */
  /* give every content panel the house motion unless it opts out */
  function enhance(){
    [].slice.call(D.querySelectorAll('.wrap .glass')).forEach(function(el,i){
      if(el.classList.contains('no-fx') || el.classList.contains('scroll')) return;
      if(el.closest('.stage,.paper,.doc,.pv,.mail,.phone')) return;
      if(!el.classList.contains('mag')){
        el.classList.add('mag');
        if(!el.dataset.magR) el.dataset.magR = '300';
        if(!el.dataset.magPull) el.dataset.magPull = '5';
      }
      if(!el.hasAttribute('data-idle')){
        el.setAttribute('data-idle','.55');
        el.dataset.idleMode = 'breathe';
      }
      if(!el.classList.contains('rv')){
        el.classList.add('rv');
        el.setAttribute('data-d', String(i % 4));
      }
    });
  }

  function boot(){
    ambient();
    enhance();
    splitWords();
    collect();
    sweep();
    requestAnimationFrame(frame);
    W.addEventListener('scroll', sweep, {passive:true});
    W.addEventListener('resize', sweep, {passive:true});
    W.addEventListener('pointermove', onMove, {passive:true});
    W.addEventListener('pointerleave', onLeave, {passive:true});
    D.addEventListener('pointerdown', onMove, {passive:true});
    /* failsafe: never leave content invisible if something goes wrong */
    setTimeout(function(){ sweep(); }, 240);
    setTimeout(function(){
      [].slice.call(D.querySelectorAll('.rv,.wr')).forEach(function(e){ e.classList.add('in'); });
    }, 4200);
  }

  /* public */
  W.WB = {
    refresh: function(){ enhance(); splitWords(); collect(); sweep(); },
    count: countTo,
    money: function(n){ return '$' + Math.round(n).toLocaleString('en-US'); }
  };

  if(D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
