import { forwardRef, useEffect, useState, type ComponentType } from "react"
import { RenderTarget, useIsStaticRenderer } from "framer"

/**
 * Step words for the scroll-drawn Animated Path. Nothing shows until the line reaches that step's dot;
 * then the small words (left) and the big word (right) rise into place at different depths.
 * AnimatedPath broadcasts "vz-path-dots" with one boolean per dot. Scrolling back up hides them again.
 * Canvas and static renders show everything so the layout can be edited and exported.
 */

const EV = "vz-path-dots"
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)"

function useDot(i: number) {
    const [on, setOn] = useState(false)
    useEffect(() => {
        const read = (v: any) => setOn(!!(v && v[i]))
        read((window as any).__vzPathDots)
        const f = (e: any) => read(e.detail)
        window.addEventListener(EV, f)
        return () => window.removeEventListener(EV, f)
    }, [i])
    return on
}

function make(i: number, kind: "small" | "big") {
    const dist = kind === "big" ? 96 : 28
    const blur = kind === "big" ? 14 : 6
    const delay = kind === "big" ? 0.06 : 0.22
    return (Component: ComponentType<any>): ComponentType<any> =>
        forwardRef<any, any>(function PathReveal(props, ref) {
            const isStatic = useIsStaticRenderer()
            const live = !isStatic && RenderTarget.current() !== RenderTarget.canvas
            const reached = useDot(i)
            const on = reached || !live
            const d = on ? delay : 0
            return (
                <Component
                    {...props}
                    ref={ref}
                    style={{
                        ...props.style,
                        opacity: on ? 1 : 0,
                        filter: on ? "blur(0px)" : "blur(" + blur + "px)",
                        translate: on ? "0px 0px" : "0px " + dist + "px",
                        transition:
                            "opacity 0.9s " + EASE + " " + d + "s, filter 1.05s " + EASE + " " + d + "s, translate 1.3s " + EASE + " " + d + "s",
                    }}
                />
            )
        })
}

export function withStep1Small(Component: ComponentType<any>): ComponentType<any> {
    return make(0, "small")(Component)
}

export function withStep1Big(Component: ComponentType<any>): ComponentType<any> {
    return make(0, "big")(Component)
}

export function withStep2Small(Component: ComponentType<any>): ComponentType<any> {
    return make(1, "small")(Component)
}

export function withStep2Big(Component: ComponentType<any>): ComponentType<any> {
    return make(1, "big")(Component)
}

export function withStep3Small(Component: ComponentType<any>): ComponentType<any> {
    return make(2, "small")(Component)
}

export function withStep3Big(Component: ComponentType<any>): ComponentType<any> {
    return make(2, "big")(Component)
}

export function withStep4Small(Component: ComponentType<any>): ComponentType<any> {
    return make(3, "small")(Component)
}

export function withStep4Big(Component: ComponentType<any>): ComponentType<any> {
    return make(3, "big")(Component)
}
