// Deterministic math helpers shared by every Mahabharata-mode module.
// Nothing here reads wall-clock time or Math.random: same input frame => same output.

export const FPS = 30;
export const W = 540; // design canvas width  (rendered x2 => 1080)
export const H = 960; // design canvas height (rendered x2 => 1920)

export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const invLerp = (a: number, b: number, v: number) => (b === a ? 0 : clamp((v - a) / (b - a)));
export const remap = (v: number, a: number, b: number, c: number, d: number) => lerp(c, d, invLerp(a, b, v));
export const deg = (r: number) => (r * 180) / Math.PI;
export const rad = (d: number) => (d * Math.PI) / 180;
export const TAU = Math.PI * 2;
export const fract = (v: number) => v - Math.floor(v);
export const sign = (v: number) => (v < 0 ? -1 : 1);

// ---------- easing ----------
export type EaseName = 'linear' | 'in' | 'out' | 'inOut' | 'inOutSine' | 'outBack' | 'inCubic' | 'outCubic' | 'inOutCubic' | 'outQuint' | 'hold';
export const EASE: Record<EaseName, (t: number) => number> = {
  linear: (t) => t,
  in: (t) => t * t,
  out: (t) => 1 - (1 - t) * (1 - t),
  inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  outBack: (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2),
  inCubic: (t) => t * t * t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outQuint: (t) => 1 - Math.pow(1 - t, 5),
  hold: (t) => (t < 1 ? 0 : 1),
};
export const ease = (name: EaseName | undefined, t: number) => (EASE[name ?? 'inOutSine'] ?? EASE.inOutSine)(clamp(t));

/** smooth 0..1 ramp between a and b */
export const smooth = (a: number, b: number, v: number) => {
  const t = invLerp(a, b, v);
  return t * t * (3 - 2 * t);
};
/** 0 -> 1 -> 0 window with soft edges: rises over [a, a+r], falls over [b-r, b] */
export const window01 = (v: number, a: number, b: number, r = 0.15) => Math.min(smooth(a, a + r, v), 1 - smooth(b - r, b, v));

// ---------- deterministic random ----------
export const hashStr = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
export const rng = (seed: number | string) => {
  let a = typeof seed === 'string' ? hashStr(seed) : seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
/** stable pseudo-noise in [-1,1] for a float input (cheap value noise) */
export const noise1 = (x: number, seed = 0) => {
  const i = Math.floor(x);
  const f = x - i;
  const h = (n: number) => {
    const s = Math.sin((n + seed * 57.13) * 127.1) * 43758.5453;
    return (s - Math.floor(s)) * 2 - 1;
  };
  const u = f * f * (3 - 2 * f);
  return lerp(h(i), h(i + 1), u);
};

// ---------- keyframe tracks ----------
export type Key<T> = { t: number; v: T; ease?: EaseName };
/** evaluate keyframes (sorted by t). Value interpolation is supplied (numbers by default). */
export function evalKeys<T>(keys: Key<T>[], t: number, mix: (a: T, b: T, u: number) => T): T {
  if (keys.length === 0) throw new Error('evalKeys: empty track');
  if (t <= keys[0].t) return keys[0].v;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t <= b.t) {
      const u = b.t === a.t ? 1 : (t - a.t) / (b.t - a.t);
      return mix(a.v, b.v, ease(b.ease, u));
    }
  }
  return keys[keys.length - 1].v;
}
export const numKeys = (keys: Key<number>[], t: number) => evalKeys(keys, t, lerp);

// ---------- vectors ----------
export type V2 = [number, number];
export type V3 = [number, number, number];
export const v3 = {
  add: (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a: V3) => Math.hypot(a[0], a[1], a[2]),
  norm: (a: V3): V3 => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  lerp: (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)],
};
export const lerpAngle = (a: number, b: number, t: number) => {
  let d = ((b - a + 540) % 360) - 180;
  return a + d * t;
};

// ---------- SVG path helpers ----------
export const f1 = (n: number) => (Math.round(n * 10) / 10).toString();
export const pts = (p: V2[]) => p.map(([x, y]) => `${f1(x)},${f1(y)}`).join(' ');
/** closed Catmull-Rom spline through points -> smooth SVG path */
export const smoothClosed = (p: V2[], tension = 0.5) => {
  const n = p.length;
  if (n < 3) return '';
  let d = `M${f1(p[0][0])},${f1(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
    const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * tension * 2, c1y = p1[1] + ((p2[1] - p0[1]) / 6) * tension * 2;
    const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * tension * 2, c2y = p2[1] - ((p3[1] - p1[1]) / 6) * tension * 2;
    d += `C${f1(c1x)},${f1(c1y)} ${f1(c2x)},${f1(c2y)} ${f1(p2[0])},${f1(p2[1])}`;
  }
  return d + 'Z';
};
/** open Catmull-Rom spline */
export const smoothOpen = (p: V2[], tension = 0.5) => {
  const n = p.length;
  if (n < 2) return '';
  let d = `M${f1(p[0][0])},${f1(p[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(n - 1, i + 2)];
    const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * tension * 2, c1y = p1[1] + ((p2[1] - p0[1]) / 6) * tension * 2;
    const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * tension * 2, c2y = p2[1] - ((p3[1] - p1[1]) / 6) * tension * 2;
    d += `C${f1(c1x)},${f1(c1y)} ${f1(c2x)},${f1(c2y)} ${f1(p2[0])},${f1(p2[1])}`;
  }
  return d;
};
export const poly = (p: V2[]) => 'M' + p.map(([x, y]) => `${f1(x)},${f1(y)}`).join('L') + 'Z';

/** 2D convex hull (monotone chain) */
export const hull = (input: V2[]): V2[] => {
  const p = [...input].sort((a, b) => (a[0] === b[0] ? a[1] - b[1] : a[0] - b[0]));
  if (p.length < 3) return p;
  const cr = (o: V2, a: V2, b: V2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: V2[] = [];
  for (const q of p) {
    while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  const up: V2[] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
    up.push(q);
  }
  up.pop();
  lo.pop();
  return lo.concat(up);
};

/** capsule (tapered limb) outline between two 2D points with radii r1, r2 */
export const capsule = (a: V2, b: V2, r1: number, r2: number) => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 0.0001;
  const nx = -dy / L, ny = dx / L;
  const a1: V2 = [a[0] + nx * r1, a[1] + ny * r1], a2: V2 = [a[0] - nx * r1, a[1] - ny * r1];
  const b1: V2 = [b[0] + nx * r2, b[1] + ny * r2], b2: V2 = [b[0] - nx * r2, b[1] - ny * r2];
  return `M${f1(a1[0])},${f1(a1[1])}L${f1(b1[0])},${f1(b1[1])}A${f1(r2)},${f1(r2)} 0 0 0 ${f1(b2[0])},${f1(b2[1])}L${f1(a2[0])},${f1(a2[1])}A${f1(r1)},${f1(r1)} 0 0 0 ${f1(a1[0])},${f1(a1[1])}Z`;
};
