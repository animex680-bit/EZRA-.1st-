/* The car runs around the planet as the section passes. */
import { subscribe, view } from "../core/bus.js";

export function initPoint(){
  const sec = document.getElementById("point");
  if (!sec) return;
  const car = sec.querySelector(".pt__car");
  const orbit = sec.querySelector(".pt__orbit");
  if (!car || !orbit) return;

  let rx = 180, ry = 70;
  const measure = () => {
    const r = orbit.getBoundingClientRect();
    rx = r.width * 0.3;
    ry = r.height * 0.26;
  };

  subscribe(sec, (_p, off, s) => {
    const start = -view.vh;
    const end = s.h;
    const p = Math.max(0, Math.min(1, (off - start) / (end - start)));
    const a = p * Math.PI * 2 - Math.PI / 2;
    car.style.setProperty("--cx", (Math.cos(a) * rx).toFixed(1));
    car.style.setProperty("--cy", (Math.sin(a) * ry).toFixed(1));
    car.style.setProperty("--rot", (Math.sin(a) * -7).toFixed(2) + "deg");
  }, { enter: measure });

  measure();
  addEventListener("resize", () => setTimeout(measure, 160), { passive: true });
}
