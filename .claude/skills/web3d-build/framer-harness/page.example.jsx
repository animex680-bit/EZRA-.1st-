import * as React from "react"
import { createRoot } from "react-dom/client"
import Runaround from "./src/Workshop/DynamicTextWrap_1.tsx"
const q = new URLSearchParams(location.search)
const bp = q.get("bp") || "desktop", useSet = q.get("set") === "1"
const CFG = {
  desktop: [[440,20,0.4,"right"],[10,360,0.5,"scale"]],
  tablet:  [[250,10,0.29,"right"],[0,330,0.36,"scale"]],
  phone:   [[0,0,0.185,"right"],[160,470,0.24,"scale"]],
}[bp]
const set = (n, full) => useSet ? `/${n}-512.png 512w, /${n}-1024.png 1024w, /${n}.png ${full}w` : undefined
const imgs = [
  { image: { src: "/car.png", srcSet: set("car",1697) }, x: CFG[0][0], y: CFG[0][1], scale: CFG[0][2], enterFrom: CFG[0][3] },
  { image: { src: "/planet.png", srcSet: set("planet",667) && "/planet-512.png 512w, /planet.png 667w" }, x: CFG[1][0], y: CFG[1][1], scale: CFG[1][2], enterFrom: CFG[1][3] },
]
const TEXT = "Every car that rolls into our studio leaves with more than a shine. It leaves measured, corrected and protected, with a written record of every panel we touched. We do not hide swirls under glaze, we do not rush a cure, and we never hand back a car we would not drive home ourselves. That is the whole point: a finish that still looks right in hard midday sun years from now, not just under showroom lights on collection day. Whether it is a weekend GT3 RS, a family SUV or a barn-find classic, the process is the same. Inspect. Cleanse. Correct. Protect. Then we hand you the keys and the paperwork, and you get to enjoy the part everyone notices. Book a slot below and we start where every job starts: measuring your paint, so you know exactly what it needs before any work begins."
const PAD = { desktop: "80px 40px 160px", tablet: "64px 32px 140px", phone: "64px 20px 112px" }[bp]
const FONT = { fontFamily: "sans-serif", fontSize: { desktop: 28, tablet: 22, phone: 18 }[bp], lineHeight: { desktop: "1.42em", tablet: "1.45em", phone: "1.5em" }[bp] }
function App() {
  return (
    <section id="sec" style={{ padding: PAD, overflow: "clip", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ width: "100%", maxWidth: 1248 }}>
        <div id="ra" style={{ width: "100%" }}>
          <Runaround images={imgs} text={TEXT} font={FONT} textColor="#111" wrapPadding={bp==="phone"?10:18} alphaThreshold={24} sampleStep={2} dragToMove clipContent={false} />
        </div>
      </div>
    </section>
  )
}
createRoot(document.getElementById("root")).render(<App />)
