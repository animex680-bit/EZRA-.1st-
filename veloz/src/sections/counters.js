/* Stat count-up, once, on first sight. */
export function initCounters(){
  const els = [...document.querySelectorAll("[data-count]")];
  if (!els.length || !("IntersectionObserver" in window)) return;
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;

  const io = new IntersectionObserver((entries, obs) => {
    for (const e of entries){
      if (!e.isIntersecting) continue;
      obs.unobserve(e.target);
      run(e.target);
    }
  }, { threshold: 0.4 });
  for (const el of els) io.observe(el);

  function run(el){
    const raw = el.dataset.count;
    const target = parseFloat(raw);
    if (!isFinite(target)) return;
    const dp = (raw.split(".")[1] || "").length;
    const t0 = performance.now(), dur = 1100;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * e).toFixed(dp);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(dp);
    };
    el.textContent = (0).toFixed(dp);
    requestAnimationFrame(step);
  }
}
