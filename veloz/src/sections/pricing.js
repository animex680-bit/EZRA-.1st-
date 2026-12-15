/* Vehicle-size toggle. The price is recomputed from the base written into the
   markup, so the owner only ever edits site.config.js. */
export function initPricing(){
  const sec = document.getElementById("pricing");
  if (!sec) return;
  const btns = [...sec.querySelectorAll(".pr__size")];
  const amts = [...sec.querySelectorAll(".pr__amt")];
  const note = sec.querySelector("#pr-note");
  if (!btns.length) return;

  const apply = b => {
    const up = Number(b.dataset.uplift) || 0;
    for (const a of amts) a.textContent = String(Number(a.dataset.base) + up);
    for (const o of btns){
      const on = o === b;
      o.classList.toggle("is-on", on);
      o.setAttribute("aria-pressed", String(on));
    }
    if (note) note.textContent = b.dataset.note || "";
  };
  for (const b of btns) b.addEventListener("click", () => apply(b));
}

/* The "+N more" control under a long feature list on narrow screens. */
export function initPricingMore(){
  for (const b of document.querySelectorAll(".pr__more")){
    b.addEventListener("click", () => {
      const card = b.closest(".pr__card");
      const open = card.classList.toggle("is-open");
      b.setAttribute("aria-expanded", String(open));
      b.textContent = open ? "Show less" : b.dataset.label || b.textContent;
    });
    b.dataset.label = b.textContent;
  }
}
