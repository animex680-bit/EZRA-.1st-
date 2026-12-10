import { forwardRef, useCallback, useEffect, useRef, useState, type ComponentType } from "react"

/**
 * Scroll-synced marque showcase (rebuild of the "Scroll Sync Showcase" composite):
 * - withMarqueNames  → on the stack of brand names. The name crossing the activation line becomes active.
 * - withMarqueCard   → on the Brand Logo Images instance (sticky). Switches to the active brand's variant.
 * - withMarqueDesc   → on the description text under the card.
 * - withMarqueShadow → on the ground shadow under the card.
 * When the scroll rests on one brand for more than a second, the logo lifts and settles (no cursor reaction).
 */

export const MARQUES = ["Porsche", "Ferrari", "Lamborghini", "McLaren", "BMW", "Mercedes-Benz", "Audi", "Tesla"]

const DESC = [
    "Paint-to-Sample colours matched by code. GT wings, carbon aero and Alcantara handled to factory spec.",
    "Rosso that stays deep. Soft clear coats corrected by hand, one pass at a time, never rushed.",
    "Sharp creases, matte Opaco finishes and exposed carbon. Matte-safe products only, no gloss creep.",
    "Carbon tubs, dihedral doors and satin finishes. Every vent and panel gap cleaned before any polish.",
    "M paint, Frozen matte and piano-black trim kept swirl-free long after the first wash.",
    "AMG paint and Nappa leather. Cabins detailed seam by seam, exterior finished to show-car depth.",
    "Daytona to Nardo grey. Wheel barrels, matte RS trim and Valcona leather kept factory fresh.",
    "Thin factory paint measured before polishing, then sealed under PPF or ceramic to stay that way.",
]

const LINE = 0.46 // activation line as a fraction of the viewport height
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)"

let active = 0
let changedAt = 0
const subs = new Set<(i: number) => void>()
function setActive(i: number) {
    if (i === active) return
    active = i
    changedAt = Date.now()
    subs.forEach((f) => f(i))
}
function useActive() {
    const [i, set] = useState(active)
    useEffect(() => {
        subs.add(set)
        set(active)
        return () => {
            subs.delete(set)
        }
    }, [])
    return i
}
/** true once the active brand has not changed for 1s */
function useDwell(i: number) {
    const [dwell, setDwell] = useState(false)
    useEffect(() => {
        setDwell(false)
        const wait = Math.max(0, 1000 - (Date.now() - changedAt))
        const t = window.setTimeout(() => setDwell(true), wait)
        return () => window.clearTimeout(t)
    }, [i])
    return dwell
}

let cssDone = false
function ensureCss() {
    if (cssDone || typeof document === "undefined") return
    cssDone = true
    const s = document.createElement("style")
    s.textContent =
        "@keyframes vzMarqueLift{0%{transform:translate3d(0,0,0) rotate(0deg)}24%{transform:translate3d(0,-14px,0) rotate(-1.8deg)}50%{transform:translate3d(0,-6px,0) rotate(1.1deg)}74%{transform:translate3d(0,-10px,0) rotate(-0.5deg)}100%{transform:translate3d(0,0,0) rotate(0deg)}}" +
        "@keyframes vzMarqueShadow{0%{transform:scaleX(1);opacity:1}24%{transform:scaleX(0.72);opacity:.5}50%{transform:scaleX(0.9);opacity:.8}74%{transform:scaleX(0.8);opacity:.62}100%{transform:scaleX(1);opacity:1}}" +
        "@keyframes vzMarqueText{from{opacity:0;transform:translate3d(0,10px,0)}to{opacity:1;transform:none}}" +
        "@media (prefers-reduced-motion: reduce){[data-vz-marque]{animation:none!important}}"
    document.head.appendChild(s)
}

function useMergedRef(ref: any) {
    const node = useRef<HTMLElement | null>(null)
    const setRef = useCallback(
        (el: HTMLElement | null) => {
            node.current = el
            if (typeof ref === "function") ref(el)
            else if (ref) ref.current = el
        },
        [ref]
    )
    return [node, setRef] as const
}

export function withMarqueNames(Component: ComponentType<any>): ComponentType<any> {
    return forwardRef<any, any>(function MarqueNames(props, ref) {
        const [node, setRef] = useMergedRef(ref)
        useEffect(() => {
            const el = node.current
            if (!el) return
            let raf = 0
            const items = () => Array.from(el.children) as HTMLElement[]
            const paint = (idx: number) =>
                items().forEach((c, k) => {
                    c.style.transition = "opacity 0.55s " + EASE + ", transform 0.7s " + EASE
                    c.style.opacity = k === idx ? "1" : "0.12"
                    c.style.transform = k === idx ? "translate3d(14px,0,0)" : "translate3d(0,0,0)"
                })
            const tick = () => {
                raf = 0
                const line = window.innerHeight * LINE
                let idx = 0
                items().forEach((c, k) => {
                    const r = c.getBoundingClientRect()
                    if (r.top + r.height / 2 <= line) idx = k
                })
                setActive(Math.min(idx, MARQUES.length - 1))
                paint(idx)
            }
            const on = () => {
                if (!raf) raf = requestAnimationFrame(tick)
            }
            tick()
            window.addEventListener("scroll", on, { passive: true })
            window.addEventListener("resize", on)
            return () => {
                window.removeEventListener("scroll", on)
                window.removeEventListener("resize", on)
                if (raf) cancelAnimationFrame(raf)
            }
        }, [])
        return <Component {...props} ref={setRef} />
    })
}

export function withMarqueCard(Component: ComponentType<any>): ComponentType<any> {
    return forwardRef<any, any>(function MarqueCard(props, ref) {
        const i = useActive()
        const dwell = useDwell(i)
        ensureCss()
        return (
            <Component
                {...props}
                ref={ref}
                variant={MARQUES[i]}
                data-vz-marque=""
                style={{
                    ...props.style,
                    transformOrigin: "50% 80%",
                    animation: dwell ? "vzMarqueLift 2.4s cubic-bezier(0.37, 0, 0.18, 1) infinite" : "none",
                }}
            />
        )
    })
}

export function withMarqueShadow(Component: ComponentType<any>): ComponentType<any> {
    return forwardRef<any, any>(function MarqueShadow(props, ref) {
        const i = useActive()
        const dwell = useDwell(i)
        ensureCss()
        return (
            <Component
                {...props}
                ref={ref}
                data-vz-marque=""
                style={{
                    ...props.style,
                    animation: dwell ? "vzMarqueShadow 2.4s cubic-bezier(0.37, 0, 0.18, 1) infinite" : "none",
                }}
            />
        )
    })
}

export function withMarqueDesc(Component: ComponentType<any>): ComponentType<any> {
    return forwardRef<any, any>(function MarqueDesc(props, ref) {
        const i = useActive()
        ensureCss()
        return (
            <Component
                {...props}
                ref={ref}
                key={i}
                text={DESC[i]}
                data-vz-marque=""
                style={{ ...props.style, animation: "vzMarqueText 0.6s " + EASE + " both" }}
            />
        )
    })
}
