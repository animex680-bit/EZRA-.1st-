/* Booking form. Validates in the browser, and refuses to pretend it sent
   anything while no endpoint is configured in site.config.js. */
export function initBooking(){
  const form = document.querySelector(".bk__form");
  if (!form) return;
  const status = form.querySelector(".bk__status");
  const endpoint = form.getAttribute("action");

  form.addEventListener("submit", async e => {
    e.preventDefault();

    let bad = null;
    for (const f of form.querySelectorAll(".bk__field")){
      const c = f.querySelector("input,textarea");
      if (!c) continue;
      const filled = c.value.trim().length > 0;
      const mail = c.type !== "email" || /.+@.+\..+/.test(c.value);
      const ok = !c.required || (filled && mail);
      f.classList.toggle("is-bad", !ok);
      if (!ok && !bad) bad = c;
    }
    if (bad){
      status.textContent = "Please check the highlighted fields.";
      bad.focus();
      return;
    }

    if (!endpoint){
      status.textContent = "This form is not connected yet — nothing was sent.";
      return;
    }

    status.textContent = "Sending…";
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      if (!r.ok) throw new Error(String(r.status));
      form.reset();
      status.textContent = "Thanks — we'll come back with a slot shortly.";
    } catch (err) {
      status.textContent = "That didn't send. Please try again, or email us directly.";
    }
  });
}
