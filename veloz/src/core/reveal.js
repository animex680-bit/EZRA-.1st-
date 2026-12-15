/* Reveal-on-scroll. One observer for the whole page; each element fires once
   and is then released, so there is no standing cost. */
let io;

export function initReveal(root = document){
  const els = root.querySelectorAll(".rv:not(.in)");
  if (!els.length) return;

  if (!("IntersectionObserver" in window)){
    for (const el of els) el.classList.add("in");
    return;
  }
  if (!io){
    io = new IntersectionObserver((entries, obs) => {
      for (const e of entries){
        if (!e.isIntersecting) continue;
        e.target.classList.add("in");
        obs.unobserve(e.target);
      }
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
  }
  for (const el of els) io.observe(el);
}
