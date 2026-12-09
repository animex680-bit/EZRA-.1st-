export const ControlType = new Proxy({}, { get: (_, k) => String(k) })
export function addPropertyControls() {}
export const RenderTarget = { canvas: "CANVAS", export: "EXPORT", thumbnail: "THUMBNAIL", preview: "PREVIEW", current: () => (window.__RT || "PREVIEW") }
export function useIsStaticRenderer() { return !!window.__STATIC }
