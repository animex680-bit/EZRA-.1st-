/* The car grows from a thumbnail to full bleed while the hero is pinned, and
   the headline stays behind it as the backdrop. */
import { subscribe } from "../core/bus.js";

export function initHero(){
  const sec = document.querySelector('[data-sec="hero"]');
  if (!sec) return;
  const car = sec.querySelector(".hero__car");
  const lines = [...sec.querySelectorAll(".hero__line")];
  const labels = sec.querySelector(".hero__labels");
  const hint = sec.querySelector(".hero__scroll");

  const GROW = 0.64;            // car reaches full size here, then holds
  let lastS = -1;

  subscribe(sec, p => {
    const g = Math.min(1, p / GROW);
    const e = 1 - Math.pow(1 - g, 3);               // easeOutCubic
    const s = 0.34 + 0.66 * e;
    if (Math.abs(s - lastS) > 0.0015){
      lastS = s;
      car.style.setProperty("--s", s.toFixed(4));
      car.style.setProperty("--cy", (18 * (1 - e)).toFixed(2));
      for (let i = 0; i < lines.length; i++){
        lines[i].style.setProperty("--lift", (-26 * e * (1 + i * 0.22)).toFixed(2));
      }
      if (labels) labels.style.setProperty("--lo", (g > 0.72 ? (g - 0.72) / 0.28 : 0).toFixed(3));
      if (hint) hint.style.setProperty("--so", (1 - Math.min(1, p / 0.12)).toFixed(3));
    }
  });
}
