/* Sticky nav: solid once you leave the hero, hidden while scrolling down,
   back on the way up. Driven by the shared bus — no extra listener. */
import { subscribe, view } from "../core/bus.js";

export function initNav(){
  const nav = document.getElementById("nav");
  const burger = document.getElementById("burger");
  const sheet = document.getElementById("sheet");
  if (!nav) return;

  let last = view.y, stuck = false, hidden = false;
  const hero = document.querySelector(".hero");

  // the nav watches the hero, so it is always subscribed near the top
  subscribe(document.body, () => {
    const y = view.y;
    const s = y > (hero ? Math.min(hero.offsetHeight * .5, view.vh * .9) : 80);
    if (s !== stuck){ stuck = s; nav.classList.toggle("is-stuck", s); }

    const down = y > last + 4;
    const up = y < last - 4;
    if (down && y > view.vh * 1.2 && !hidden){ hidden = true; nav.classList.add("is-hidden"); }
    else if (up && hidden){ hidden = false; nav.classList.remove("is-hidden"); }
    if (down || up) last = y;
  }, { travel: 1 });

  if (burger && sheet){
    const close = () => {
      burger.setAttribute("aria-expanded", "false");
      sheet.classList.remove("is-open");
      document.documentElement.style.overflow = "";
      setTimeout(() => { sheet.hidden = true; }, 300);
    };
    burger.addEventListener("click", () => {
      const open = burger.getAttribute("aria-expanded") === "true";
      if (open) return close();
      sheet.hidden = false;
      requestAnimationFrame(() => sheet.classList.add("is-open"));
      burger.setAttribute("aria-expanded", "true");
      document.documentElement.style.overflow = "hidden";
    });
    sheet.addEventListener("click", e => { if (e.target.closest("a")) close(); });
    addEventListener("keydown", e => { if (e.key === "Escape" && !sheet.hidden) close(); });
  }

  // smooth in-page jumps that respect the fixed header
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    const t = id === "top" ? document.body : document.getElementById(id);
    if (!t) return;
    e.preventDefault();
    const top = id === "top" ? 0 : t.getBoundingClientRect().top + view.y - nav.offsetHeight - 8;
    scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  });
}
