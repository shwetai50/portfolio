// Small helpers shared by every animation.
export const $ = (id) => document.getElementById(id);
export const all = (selector) => [...document.querySelectorAll(selector)];
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const PI = Math.PI;
export const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
export const mix = (a, b, t) => a + (b - a) * t;
/** Eased 0 to 1 as v moves from a to b. */
export const smooth = (a, b, v) => {
  v = clamp((v - a) / (b - a));
  return v * v * (3 - 2 * v);
};
export const dpr = () => Math.min(devicePixelRatio || 1, 1.75);

/** Window size and mouse position, kept up to date by hunt.js and main.js. */
export const view = { w: 0, h: 0 };
export const pointer = { x: -999, y: -999 };

/** Match a canvas to its size on screen. Returns [context, width, height]. */
export function fit(canvas) {
  const r = dpr(),
    w = canvas.clientWidth,
    h = canvas.clientHeight;
  canvas.width = w * r;
  canvas.height = h * r;
  const k = canvas.getContext('2d');
  k.setTransform(r, 0, 0, r, 0, 0);
  return [k, w, h];
}
