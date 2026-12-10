export const esc = s =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")

export const attr = s => esc(s)

/** Split a string into word spans so CSS/JS can animate each word. */
export const words = s =>
  String(s)
    .split(/\s+/)
    .filter(Boolean)
    .map(w => '<span class="w"><i>' + esc(w) + "</i></span>")
    .join(" ")
