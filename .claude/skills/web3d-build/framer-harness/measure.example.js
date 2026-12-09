const { chromium } = require('playwright')
const wait = (ms) => new Promise(r => setTimeout(r, ms))
;(async () => {
  const browser = await chromium.launch()
  const rows = []
  const cases = [["desktop",1200],["desktop",1280],["desktop",1440],["desktop",1920],["tablet",810],["tablet",1000],["phone",360],["phone",390],["phone",430]]
  for (const set of ["0","1"]) for (const dpr of [1,2]) for (const [bp,w] of cases) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: dpr })
    const page = await ctx.newPage()
    await page.goto(`http://localhost:8765/ra.html?bp=${bp}&set=${set}`)
    await page.$eval('#ra', el => el.scrollIntoView()); await wait(2600)
    const r = await page.evaluate(() => {
      const sec = document.getElementById('sec').getBoundingClientRect()
      const imgs = [...document.querySelectorAll('#ra img')].map(i => { const b = i.getBoundingClientRect(); return { nat: i.naturalWidth, w: Math.round(b.width), left: Math.round(b.left), right: Math.round(b.right), op: getComputedStyle(i).opacity, cut: Math.max(0, Math.round(b.right - sec.right)) + Math.max(0, Math.round(sec.left - b.left)) } })
      return { ra: Math.round(document.getElementById('ra').getBoundingClientRect().width), imgs }
    })
    rows.push(`set=${set} dpr=${dpr} ${bp.padEnd(7)} vw=${String(w).padEnd(4)} raW=${r.ra} | car nat=${r.imgs[0].nat} w=${r.imgs[0].w} right=${r.imgs[0].right} cutPx=${r.imgs[0].cut} op=${r.imgs[0].op} | planet nat=${r.imgs[1].nat} w=${r.imgs[1].w} cutPx=${r.imgs[1].cut}`)
    if (set==="1" && dpr===2) await page.screenshot({ path: `shot-${bp}-${w}.png`, fullPage: true })
    await ctx.close()
  }
  console.log(rows.join("\n")); await browser.close()
})()
