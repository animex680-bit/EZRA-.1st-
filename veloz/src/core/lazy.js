/* Lazily boot a heavy module (three.js) only once its section is close.
   Keeps WebGL off the critical path entirely. */
export function whenNear(el, load, margin = "120% 0px"){
  if (!el) return;
  if (!("IntersectionObserver" in window)){ load(); return; }
  const io = new IntersectionObserver(entries => {
    for (const e of entries){
      if (!e.isIntersecting) continue;
      io.disconnect();
      load();
    }
  }, { rootMargin: margin });
  io.observe(el);
}
