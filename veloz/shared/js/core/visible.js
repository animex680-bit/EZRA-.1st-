/* ============================================================
   onFirstVisible
   ------------------------------------------------------------
   Sections are mounted early, during the prefetch pass, while the
   visitor is still on the hero. At that moment `content-visibility:
   auto` is still skipping the section's contents, so anything inside
   it has NO layout box and offsetHeight / getBoundingClientRect
   return zero.

   Any module that measures its own layout must therefore do it here,
   not at mount. This fires once, the first time the element is
   actually within rendering range, with layout guaranteed.
   ============================================================ */

export function onFirstVisible(el, fn, { rootMargin = "200px" } = {}) {
  if (!el) return
  const run = () => {
    // Two frames: one for the browser to lay the section out after it
    // leaves the skipped state, one for the measurement to be stable.
    requestAnimationFrame(() => requestAnimationFrame(() => fn()))
  }
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue
      io.disconnect()
      run()
      return
    }
  }, { rootMargin })
  io.observe(el)
  return io
}
