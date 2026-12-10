import * as React from "react"
import { useEffect, useRef } from "react"
import type { ComponentType } from "react"

// Pricing cards: a slight 3D tilt, lift and glare that follow the cursor while it
// hovers over a card or comes within REACH px of it. Easing comes from a rAF lerp,
// and the loop stops once settled. Touch devices and reduced-motion users get none of it.
const MAX_TILT = 6 // deg
const LIFT = 10 // px
const REACH = 140 // px around the card where it already starts to react
const EASE = 0.12

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

export function withGlassReact(Component): ComponentType {
    return function GlassReact(props: any) {
        const wrap = useRef<HTMLDivElement>(null)
        useEffect(() => {
            const host = wrap.current
            if (!host || typeof window === "undefined") return
            const el = host.firstElementChild as HTMLElement | null
            if (!el) return
            if (window.matchMedia("(hover: none)").matches) return
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

            const glare = document.createElement("div")
            glare.setAttribute("aria-hidden", "true")
            Object.assign(glare.style, {
                position: "absolute",
                inset: "0",
                borderRadius: "inherit",
                pointerEvents: "none",
                opacity: "0",
                zIndex: "5",
                mixBlendMode: "soft-light",
            } as CSSStyleDeclaration)
            if (getComputedStyle(el).position === "static") el.style.position = "relative"
            el.appendChild(glare)
            el.style.willChange = "transform"

            const t = { rx: 0, ry: 0, k: 0, gx: 50, gy: 50 }
            const c = { rx: 0, ry: 0, k: 0, gx: 50, gy: 50 }
            let raf = 0

            const frame = () => {
                let moving = false
                for (const key of ["rx", "ry", "k", "gx", "gy"] as const) {
                    const d = t[key] - c[key]
                    c[key] += d * EASE
                    if (Math.abs(d) > 0.002) moving = true
                    else c[key] = t[key]
                }
                el.style.transform =
                    c.k < 0.0005
                        ? ""
                        : `perspective(1100px) rotateX(${c.rx.toFixed(3)}deg) rotateY(${c.ry.toFixed(3)}deg) translateY(${(-c.k * LIFT).toFixed(2)}px) scale(${(1 + c.k * 0.012).toFixed(4)})`
                glare.style.opacity = (c.k * 0.55).toFixed(3)
                glare.style.background = `radial-gradient(520px circle at ${c.gx.toFixed(1)}% ${c.gy.toFixed(1)}%, rgba(255,255,255,0.9), rgba(255,255,255,0) 60%)`
                raf = moving ? requestAnimationFrame(frame) : 0
            }
            const kick = () => {
                if (!raf) raf = requestAnimationFrame(frame)
            }

            const onMove = (e: PointerEvent) => {
                const r = el.getBoundingClientRect()
                const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right)
                const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)
                const near = clamp(1 - Math.hypot(dx, dy) / REACH, 0, 1)
                const k = near * near * (3 - 2 * near) // smoothstep
                const nx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1.4, 1.4) / 1.4
                const ny = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1.4, 1.4) / 1.4
                t.rx = -ny * MAX_TILT * k
                t.ry = nx * MAX_TILT * k
                t.k = k
                t.gx = clamp(((e.clientX - r.left) / r.width) * 100, -20, 120)
                t.gy = clamp(((e.clientY - r.top) / r.height) * 100, -20, 120)
                kick()
            }
            const onLeave = () => {
                t.rx = t.ry = t.k = 0
                kick()
            }
            window.addEventListener("pointermove", onMove, { passive: true })
            document.documentElement.addEventListener("pointerleave", onLeave)
            return () => {
                window.removeEventListener("pointermove", onMove)
                document.documentElement.removeEventListener("pointerleave", onLeave)
                cancelAnimationFrame(raf)
                el.style.transform = ""
                glare.remove()
            }
        }, [])
        return (
            <div ref={wrap} style={{ display: "contents" }}>
                <Component {...props} />
            </div>
        )
    }
}
