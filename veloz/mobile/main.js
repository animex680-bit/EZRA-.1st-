import "../shared/css/tokens.css"
import "../shared/css/base.css"
import "../shared/css/sections.css"
import "../shared/css/mobile.css"
import { boot } from "../shared/js/boot.js"
import { SECTIONS } from "../shared/js/sectionlist.js"

// Mobile carries no smooth-scroll library and no pointer-tilt paths
// (those branches are dead here), and the markup it is given is the
// simplified one. Weights are retuned: a phone screen shows less at
// once, so the near-term sections matter more than the heavy tail.
const MOBILE = SECTIONS.map(s =>
  s.id === "gallery" ? { ...s, weight: 6 } :
  s.id === "services" ? { ...s, weight: 8 } : s
)

boot({ mode: "m", sections: MOBILE })
