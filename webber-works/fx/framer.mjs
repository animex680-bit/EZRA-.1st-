/* A stand-in for the parts of the "framer" package that these Framer components
   use outside the Framer editor. The components themselves are unchanged.
   useIsStaticRenderer reads a per-instance __static prop, so the same component
   can run live on a desktop and as a single still frame on a phone. */
import { options } from 'preact';

let current = null;
const prev = options.__r;                       // Preact's "about to render a component" hook
options.__r = function (vnode) { current = vnode; if (prev) prev(vnode); };

export function useIsStaticRenderer() {
  return !!(current && current.props && current.props.__static);
}
export function addPropertyControls() {}
export const ControlType = new Proxy({}, { get: (_, k) => String(k) });
export const RenderTarget = { canvas: 'canvas', preview: 'preview', export: 'export', thumbnail: 'thumbnail', current: () => 'preview' };
