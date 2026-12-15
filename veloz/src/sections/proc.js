/* Section 2 — the process path. The line fills as the section passes and each
   step's words appear the moment the line reaches its dot. Nothing is already
   there when you arrive. */
import { subscribe, view } from "../core/bus.js";

export function initProc(){
  const sec = document.querySelector('[data-sec="proc"]');
  if (!sec) return;
  const fill = sec.querySelector(".proc__fill");
  const steps = [...sec.querySelectorAll(".proc__step")];
  const rail = sec.querySelector(".proc__rail");
  if (!fill || !steps.length) return;

  // where each dot sits down the rail, as a fraction — measured on enter
  let marks = [];
  const measure = s => {
    const rt = rail.getBoundingClientRect();
    const h = rt.height || 1;
    marks = steps.map(st => {
      const d = st.querySelector(".proc__dot").getBoundingClientRect();
      return (d.top + d.height / 2 - rt.top) / h;
    });
  };

  let lastP = -1;
  subscribe(sec, (_p, off, s) => {
    // run from "section top at 78% of the viewport" to "bottom at 24%"
    const start = -view.vh * 0.78;
    const end = s.h - view.vh * 0.24;
    const p = Math.max(0, Math.min(1, (off - start) / (end - start)));
    if (Math.abs(p - lastP) < 0.0015) return;
    lastP = p;
    fill.style.setProperty("--p", p.toFixed(4));
    for (let i = 0; i < steps.length; i++){
      const m = marks[i] ?? (i + 0.5) / steps.length;
      const t = Math.max(0, Math.min(1, (p - m + 0.07) / 0.1));
      const st = steps[i];
      st.style.setProperty("--o", (0.14 + 0.86 * t).toFixed(3));
      st.style.setProperty("--x", (16 * (1 - t)).toFixed(2));
      st.classList.toggle("is-on", t > 0.5);
    }
  }, { enter: measure });

  addEventListener("resize", () => setTimeout(measure, 160), { passive: true });
  if (document.fonts?.ready) document.fonts.ready.then(() => setTimeout(measure, 40));
  measure();
}
