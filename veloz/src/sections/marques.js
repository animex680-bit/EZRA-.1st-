/* Section 3 — the marques. One pinned stage: the badge, the name reel and the
   description all step together. Works the same on a phone, where the badge
   sits above a single centred name instead of beside a long list. */
import { subscribe } from "../core/bus.js";

export function initMarques(){
  const sec = document.querySelector('[data-sec="mq"]');
  if (!sec) return;
  const marks = [...sec.querySelectorAll("[data-mk]")];
  const names = sec.querySelector(".mq__names");
  const items = [...sec.querySelectorAll("[data-nm]")];
  const bodies = [...sec.querySelectorAll("[data-bd]")];
  const ticks = [...sec.querySelectorAll("[data-tk]")];
  const n = marks.length;
  if (!n) return;

  let k = -1;
  const show = i => {
    if (i === k) return;
    k = i;
    for (let j = 0; j < n; j++){
      marks[j].classList.toggle("is-on", j === i);
      items[j] && items[j].classList.toggle("is-on", j === i);
      bodies[j] && bodies[j].classList.toggle("is-on", j === i);
      ticks[j] && ticks[j].classList.toggle("is-on", j <= i);
    }
    if (names) names.style.setProperty("--k", i);
  };

  subscribe(sec, p => {
    // a dwell either side so the first and last badge each get a full beat
    const t = Math.max(0, Math.min(0.9999, (p - 0.05) / 0.9));
    show(Math.min(n - 1, Math.floor(t * n)));
  }, { enter: () => show(Math.max(0, k)) });

  show(0);
}
