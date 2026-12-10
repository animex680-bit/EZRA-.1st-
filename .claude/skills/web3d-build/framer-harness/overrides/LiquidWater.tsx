import * as React from "react"
import { useEffect, useRef } from "react"
import type { ComponentType } from "react"

// Iceberg Diagram: makes the water read as liquid instead of a flat image.
// 1. A horizontally periodic displacement map (feImage + feDisplacementMap) slides
//    under the water, so the submerged layers and the water ripple as if seen through
//    moving water. The tip above the waterline stays crisp.
// 2. The two surface-wave paths slide in opposite directions. Their period is 80 units,
//    so a shift kept within [-40, 40] loops without a visible seam.
// 3. A soft light sheen drifts across the water through the same distortion.
// It pauses while off screen. Reduced-motion users get the static distortion without movement.

const NS = "http://www.w3.org/2000/svg"
const WAVE_PERIOD = 80
const MAP_PERIOD = 260 // user units: horizontal period of the displacement map
const SCALE = 9 // displacement strength in user units
const MAP_SPEED = 26 // user units per second
const WAVE_SPEED = 18
const SHEEN_SPEED = 34

function makeMap(widthUnits: number, period: number, height: number): string {
    // One pixel per user unit. Periodic in x with `period`, so sliding by one period loops seamlessly.
    const w = Math.round(widthUnits)
    const h = Math.max(2, Math.round(height))
    const cv = document.createElement("canvas")
    cv.width = w
    cv.height = h
    const ctx = cv.getContext("2d")
    if (!ctx) return ""
    const img = ctx.createImageData(w, h)
    const TAU = Math.PI * 2
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const u = x / period
            const fx = 0.6 * Math.sin(TAU * u + y * 0.05) + 0.4 * Math.sin(TAU * 2 * u - y * 0.08 + 1.3)
            const fy = 0.6 * Math.sin(TAU * 2 * u - y * 0.06 + 0.6) + 0.4 * Math.sin(TAU * 3 * u + y * 0.03 + 2.1)
            const i = (y * w + x) * 4
            img.data[i] = Math.round(128 + 120 * fx)
            img.data[i + 1] = Math.round(128 + 120 * fy)
            img.data[i + 2] = 128
            img.data[i + 3] = 255
        }
    }
    ctx.putImageData(img, 0, 0)
    return cv.toDataURL("image/png")
}

type Rig = {
    svg: SVGSVGElement
    defs: SVGDefsElement
    feImage: SVGFEImageElement
    fx0: number
    waves: SVGPathElement[]
    sheen: SVGGElement
    sheenRect: SVGRectElement
    vw: number
    vh: number
    targets: SVGGElement[]
}

function setup(root: HTMLElement, uid: string): Rig | null {
    const svg = root.querySelector("svg[viewBox]") as SVGSVGElement | null
    if (!svg) return null
    const groups = Array.from(svg.children).filter((c) => c.tagName.toLowerCase() === "g") as SVGGElement[]
    const bergGroups = groups.filter((g) => g.querySelector("polygon"))
    const water = groups.find((g) => !g.querySelector("polygon") && g.querySelector("path"))
    if (!water || bergGroups.length < 2) return null
    const vb = svg.viewBox.baseVal
    const vw = vb && vb.width ? vb.width : svg.clientWidth
    const vh = vb && vb.height ? vb.height : svg.clientHeight
    const grad = svg.querySelector("linearGradient")
    const waterY = grad ? parseFloat(grad.getAttribute("y1") || "0") : vh * 0.3

    const defs = document.createElementNS(NS, "defs") as SVGDefsElement
    defs.setAttribute("data-vz-liquid", uid)
    const filter = document.createElementNS(NS, "filter")
    filter.setAttribute("id", `vzLiquid-${uid}`)
    filter.setAttribute("filterUnits", "userSpaceOnUse")
    filter.setAttribute("primitiveUnits", "userSpaceOnUse")
    filter.setAttribute("x", String(-vw * 0.25))
    filter.setAttribute("y", String(-20))
    filter.setAttribute("width", String(vw * 1.5))
    filter.setAttribute("height", String(vh + 60))
    filter.setAttribute("color-interpolation-filters", "sRGB")
    const fx0 = -vw * 0.25
    const fw = vw * 1.5
    const feImage = document.createElementNS(NS, "feImage") as SVGFEImageElement
    feImage.setAttribute("href", makeMap(fw + MAP_PERIOD, MAP_PERIOD, vh + 60))
    feImage.setAttribute("preserveAspectRatio", "none")
    feImage.setAttribute("y", String(-20))
    feImage.setAttribute("height", String(vh + 60))
    feImage.setAttribute("width", String(fw + MAP_PERIOD))
    feImage.setAttribute("result", "map")
    const disp = document.createElementNS(NS, "feDisplacementMap")
    disp.setAttribute("in", "SourceGraphic")
    disp.setAttribute("in2", "map")
    disp.setAttribute("scale", String(SCALE))
    disp.setAttribute("xChannelSelector", "R")
    disp.setAttribute("yChannelSelector", "G")
    filter.append(feImage, disp)

    const sheenGrad = document.createElementNS(NS, "linearGradient")
    sheenGrad.setAttribute("id", `vzSheen-${uid}`)
    sheenGrad.setAttribute("gradientUnits", "userSpaceOnUse")
    sheenGrad.setAttribute("x1", "0")
    sheenGrad.setAttribute("x2", "240")
    sheenGrad.setAttribute("y1", "0")
    sheenGrad.setAttribute("y2", "60")
    sheenGrad.setAttribute("spreadMethod", "repeat")
    for (const [o, a] of [
        ["0", "0"],
        ["0.42", "0"],
        ["0.5", "0.22"],
        ["0.58", "0"],
        ["1", "0"],
    ]) {
        const s = document.createElementNS(NS, "stop")
        s.setAttribute("offset", o)
        s.setAttribute("stop-color", "#ffffff")
        s.setAttribute("stop-opacity", a)
        sheenGrad.appendChild(s)
    }
    const fade = document.createElementNS(NS, "linearGradient")
    fade.setAttribute("id", `vzSheenFade-${uid}`)
    fade.setAttribute("x1", "0")
    fade.setAttribute("x2", "0")
    fade.setAttribute("y1", "0")
    fade.setAttribute("y2", "1")
    for (const [o, c] of [
        ["0", "#fff"],
        ["0.55", "#888"],
        ["1", "#000"],
    ]) {
        const s = document.createElementNS(NS, "stop")
        s.setAttribute("offset", o)
        s.setAttribute("stop-color", c)
        fade.appendChild(s)
    }
    const mask = document.createElementNS(NS, "mask")
    mask.setAttribute("id", `vzSheenMask-${uid}`)
    const mrect = document.createElementNS(NS, "rect")
    mrect.setAttribute("x", String(-vw))
    mrect.setAttribute("y", String(waterY))
    mrect.setAttribute("width", String(vw * 3))
    mrect.setAttribute("height", String(vh - waterY + 40))
    mrect.setAttribute("fill", `url(#vzSheenFade-${uid})`)
    mask.appendChild(mrect)
    // Clip-path is applied after the filter, so this keeps the water's bottom edge straight.
    const clip = document.createElementNS(NS, "clipPath")
    clip.setAttribute("id", `vzWaterClip-${uid}`)
    clip.setAttribute("clipPathUnits", "userSpaceOnUse")
    const crect = document.createElementNS(NS, "rect")
    crect.setAttribute("x", String(-vw))
    crect.setAttribute("y", String(-40))
    crect.setAttribute("width", String(vw * 3))
    crect.setAttribute("height", String(vh + 40))
    clip.appendChild(crect)
    defs.append(filter, sheenGrad, fade, mask, clip)
    svg.insertBefore(defs, svg.firstChild)

    const sheen = document.createElementNS(NS, "g") as SVGGElement
    sheen.setAttribute("data-vz-liquid", uid)
    sheen.setAttribute("aria-hidden", "true")
    sheen.setAttribute("pointer-events", "none")
    sheen.setAttribute("mask", `url(#vzSheenMask-${uid})`)
    sheen.setAttribute("filter", `url(#vzLiquid-${uid})`)
    const sheenRect = document.createElementNS(NS, "rect") as SVGRectElement
    sheenRect.setAttribute("x", String(-vw))
    sheenRect.setAttribute("y", String(waterY + 4))
    sheenRect.setAttribute("width", String(vw * 3))
    sheenRect.setAttribute("height", String(vh - waterY))
    sheenRect.setAttribute("fill", `url(#vzSheen-${uid})`)
    sheen.appendChild(sheenRect)
    svg.appendChild(sheen)

    const targets = [...bergGroups.slice(1), water]
    for (const g of targets) g.setAttribute("filter", `url(#vzLiquid-${uid})`)
    water.setAttribute("clip-path", `url(#vzWaterClip-${uid})`)
    sheen.setAttribute("clip-path", `url(#vzWaterClip-${uid})`)
    const waves = Array.from(water.querySelectorAll("path")) as SVGPathElement[]
    return { svg, defs, feImage, fx0, waves, sheen, sheenRect, vw, vh, targets }
}

function teardown(r: Rig | null) {
    if (!r) return
    r.defs.remove()
    r.sheen.remove()
    for (const g of r.targets) {
        g.removeAttribute("filter")
        g.removeAttribute("clip-path")
    }
    for (const p of r.waves) p.removeAttribute("transform")
}

export function withLiquidWater(Component): ComponentType {
    return function LiquidWater(props: any) {
        const wrap = useRef<HTMLDivElement>(null)
        useEffect(() => {
            const host = wrap.current
            if (!host || typeof window === "undefined") return
            const uid = Math.random().toString(36).slice(2, 8)
            const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
            let rig: Rig | null = null
            let raf = 0
            let visible = true
            let last = performance.now()
            let t = 0
            let checks = 0

            const ensure = () => {
                const svg = host.querySelector("svg[viewBox]") as SVGSVGElement | null
                const vb = svg?.viewBox.baseVal
                const stale =
                    !rig ||
                    !rig.defs.isConnected ||
                    rig.svg !== svg ||
                    (vb && (vb.width !== rig.vw || vb.height !== rig.vh)) ||
                    rig.targets.some((g) => !g.isConnected || !g.getAttribute("filter"))
                if (stale) {
                    teardown(rig)
                    rig = setup(host, uid)
                }
            }
            const apply = () => {
                if (!rig) return
                const mapX = rig.fx0 - MAP_PERIOD + ((t * MAP_SPEED) % MAP_PERIOD)
                rig.feImage.setAttribute("x", mapX.toFixed(2))
                const w = (t * WAVE_SPEED) % WAVE_PERIOD
                if (rig.waves[0]) rig.waves[0].setAttribute("transform", `translate(${(w - WAVE_PERIOD / 2).toFixed(2)} 0)`)
                if (rig.waves[1]) rig.waves[1].setAttribute("transform", `translate(${(WAVE_PERIOD / 2 - ((t * WAVE_SPEED * 0.7) % WAVE_PERIOD)).toFixed(2)} 0)`)
                const s = (t * SHEEN_SPEED) % 240
                rig.sheenRect.setAttribute("transform", `translate(${s.toFixed(2)} 0)`)
            }
            const frame = (now: number) => {
                const dt = Math.min(0.05, (now - last) / 1000)
                last = now
                t += dt
                if (++checks % 30 === 0) ensure()
                apply()
                raf = visible && !still ? requestAnimationFrame(frame) : 0
            }

            ensure()
            apply()
            const io = new IntersectionObserver(
                ([e]) => {
                    visible = e.isIntersecting
                    if (visible && !raf && !still) {
                        last = performance.now()
                        ensure()
                        raf = requestAnimationFrame(frame)
                    }
                },
                { rootMargin: "120px" }
            )
            io.observe(host.firstElementChild || host)
            // The diagram first renders at a default size, then re-renders its SVG (new viewBox,
            // sometimes new nodes) once measured and on every resize. Rebuild the rig when it does.
            const mo = new MutationObserver(() => {
                ensure()
                apply()
            })
            mo.observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ["viewBox"] })
            if (!still) raf = requestAnimationFrame(frame)
            return () => {
                cancelAnimationFrame(raf)
                io.disconnect()
                mo.disconnect()
                teardown(rig)
            }
        }, [])
        return (
            <div ref={wrap} style={{ display: "contents" }}>
                <Component {...props} />
            </div>
        )
    }
}
