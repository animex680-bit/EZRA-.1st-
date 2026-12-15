/* ===========================================================================
   VELOZ — entry point.

   Performance rules this file enforces:
     · one scroll listener and one rAF loop for the whole page (core/bus.js)
     · nothing animates while it is off screen
     · three.js is fetched only once the corridor is within one screen
     · no setInterval anywhere
   =========================================================================== */
import "./styles/base.css";
import "./styles/chrome.css";
import "./styles/sections-a.css";
import "./styles/sections-b.css";
import "./styles/sections-c.css";

import { remeasure } from "./core/bus.js";
import { initReveal } from "./core/reveal.js";
import { whenNear } from "./core/lazy.js";

import { initNav } from "./sections/nav.js";
import { initHero } from "./sections/hero.js";
import { initProc } from "./sections/proc.js";
import { initMarques } from "./sections/marques.js";
import { initCounters } from "./sections/counters.js";
import { initPricing, initPricingMore } from "./sections/pricing.js";
import { initPoint } from "./sections/point.js";
import { initBooking } from "./sections/booking.js";

function boot(){
  initNav();
  initHero();
  initProc();
  initMarques();
  initCounters();
  initPricing();
  initPricingMore();
  initPoint();
  initBooking();
  initReveal();
  remeasure();

  // the corridor, and with it three.js, loads just before you reach it
  whenNear(document.querySelector('[data-sec="gal"]'), () => {
    import("./sections/gallery.js")
      .then(m => m.initGallery())
      .catch(() => document.querySelector('[data-sec="gal"]')?.classList.add("is-flat"));
  });

  // smooth scrolling is a nicety, not a dependency — it loads last and the
  // page is fully usable without it
  if (!matchMedia("(prefers-reduced-motion:reduce)").matches){
    requestIdleCallbackSafe(() => {
      import("lenis").then(({ default: Lenis }) => {
        const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, autoRaf: true });
        window.__lenis = lenis;
      }).catch(() => {});
    });
  }
}

function requestIdleCallbackSafe(fn){
  if ("requestIdleCallback" in window) requestIdleCallback(fn, { timeout: 2200 });
  else setTimeout(fn, 1200);
}

if (document.readyState === "loading") addEventListener("DOMContentLoaded", boot, { once: true });
else boot();
