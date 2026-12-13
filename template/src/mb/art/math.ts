/** Pure, deterministic helpers. No state, no Math.random, no wall clock. */
import type { V2 } from './types';
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const rad = (d: number) => (d * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;
export const v = (x: number, y: number): V2 => ({ x, y });
export const add = (a: V2, b: V2): V2 => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a: V2, b: V2): V2 => ({ x: a.x - b.x, y: a.y - b.y });
export const lerpV = (a: V2, b: V2, k: number): V2 => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
export const rot = (p: V2, d: number): V2 => { const c = Math.cos(rad(d)), s = Math.sin(rad(d)); return { x: p.x * c - p.y * s, y: p.x * s + p.y * c }; };
export const dist = (a: V2, b: V2) => Math.hypot(a.x - b.x, a.y - b.y);
export const angleOf = (a: V2, b: V2) => deg(Math.atan2(b.y - a.y, b.x - a.x));

export type Ease = (k: number) => number;
export const E = {
  linear: (k: number) => k,
  in: (k: number) => k * k,
  out: (k: number) => 1 - (1 - k) * (1 - k),
  inOut: (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2),
  soft: (k: number) => k * k * (3 - 2 * k),
  snap: (k: number) => 1 - (1 - k) ** 4,
  /** dips below 0 first: wind-up before a big move */
  anticipate: (k: number) => k * k * (2.4 * k - 1.4),
  /** passes 1 then settles: weight arriving */
  settle: (k: number) => 1 + 2.3 * (k - 1) ** 3 + 1.3 * (k - 1) ** 2,
} as const;
/** 0..1 progress of t through [a, b], eased */
export const ramp = (t: number, a: number, b: number, e: Ease = E.soft) => e(clamp((t - a) / Math.max(1e-6, b - a)));
/** ballistic arc between two points; `h` is the apex height above the straight line */
export const arc = (a: V2, b: V2, k: number, h: number): V2 => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - 4 * h * k * (1 - k) });
/** stable pseudo-random 0..1 from an integer seed */
export const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const wave = (t: number, period: number, phase = 0) => Math.sin((t / period + phase) * Math.PI * 2);

/** Two-bone IK. Returns the middle joint and the reachable end. sign=1 bends to the (-dy, dx) side. */
export const ik = (a: V2, target: V2, l1: number, l2: number, sign: number): { mid: V2; end: V2 } => {
  const dx = target.x - a.x, dy = target.y - a.y;
  const raw = Math.hypot(dx, dy) || 1e-4;
  const d = clamp(raw, Math.abs(l1 - l2) + 2, (l1 + l2) * 0.998);
  const ux = dx / raw, uy = dy / raw;
  const p = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - p * p)) * sign;
  return { mid: { x: a.x + ux * p - uy * h, y: a.y + uy * p + ux * h }, end: { x: a.x + ux * d, y: a.y + uy * d } };
};

const n = (x: number) => (Math.round(x * 100) / 100).toString();
export const pt = (p: V2) => `${n(p.x)} ${n(p.y)}`;
export const line = (ps: V2[]) => 'M' + ps.map(pt).join('L');
const seg = (a: V2, b: V2, c: V2, e: V2, t: number) =>
  `C${n(b.x + (c.x - a.x) * t)} ${n(b.y + (c.y - a.y) * t)} ${n(c.x - (e.x - b.x) * t)} ${n(c.y - (e.y - b.y) * t)} ${pt(c)}`;
/** smooth closed curve through points (Catmull-Rom); t is roundness */
export const closed = (ps: V2[], t = 0.17) => {
  const L = ps.length;
  let d = 'M' + pt(ps[0]);
  for (let i = 0; i < L; i++) d += seg(ps[(i + L - 1) % L], ps[i], ps[(i + 1) % L], ps[(i + 2) % L], t);
  return d + 'Z';
};
/** smooth open curve; `lead` is how it joins what came before ('M', 'L' or '' when already there) */
export const open = (ps: V2[], t = 0.17, lead: 'M' | 'L' | '' = 'M') => {
  let d = lead ? lead + pt(ps[0]) : '';
  ps = ps.filter((p, i) => !i || p.x !== ps[i - 1].x || p.y !== ps[i - 1].y);
  for (let i = 0; i < ps.length - 1; i++) d += seg(ps[Math.max(0, i - 1)], ps[i], ps[i + 1], ps[Math.min(ps.length - 1, i + 2)], t);
  return d;
};

/** Samples a two-bone limb as a softly bent centre line. */
export const limbLine = (a: V2, m: V2, b: V2): V2[] => {
  const s = lerpV(a, m, 0.76), e = lerpV(m, b, 0.24);
  const q = (k: number) => lerpV(lerpV(s, m, k), lerpV(m, e, k), k);
  return [a, lerpV(a, m, 0.2), lerpV(a, m, 0.48), s, q(0.33), q(0.66), e, lerpV(m, b, 0.5), lerpV(m, b, 0.78), b];
};
/** The inner edge of a sharp bend crosses itself; pull the crossed points to the crossing so the crease is clean. */
const trimLoop = (e: V2[]) => {
  for (let i = 0; i < e.length - 3; i++) for (let j = e.length - 2; j > i + 1; j--) {
    const a = e[i], b = e[i + 1], c = e[j], d = e[j + 1], rx = b.x - a.x, ry = b.y - a.y, sx = d.x - c.x, sy = d.y - c.y, den = rx * sy - ry * sx;
    if (Math.abs(den) < 1e-6) continue;
    const k = ((c.x - a.x) * sy - (c.y - a.y) * sx) / den, u = ((c.x - a.x) * ry - (c.y - a.y) * rx) / den;
    if (k <= 0 || k >= 1 || u <= 0 || u >= 1) continue;
    for (let q = i + 1; q <= j; q++) e[q] = { x: a.x + rx * k, y: a.y + ry * k };
    return;
  }
};
export type Tube = { outline: string; left: V2[]; right: V2[]; strip: (side: 1 | -1, inset: number) => string; at: (k: number) => { p: V2; ang: number; w: number } };
/** Variable-width tube along a polyline: limbs, tails, sashes, trunks. One path, so there are no joint seams. */
export const tube = (ps: V2[], widths: number[], capA = true, capB = true): Tube => {
  const L = ps.length;
  const left: V2[] = [], right: V2[] = [], nor: V2[] = [];
  const wAt = (i: number) => { const f = (i / (L - 1)) * (widths.length - 1), j = Math.min(widths.length - 2, Math.floor(f)); return lerp(widths[j], widths[j + 1], f - j); };
  for (let i = 0; i < L; i++) {
    const a = ps[Math.max(0, i - 1)], b = ps[Math.min(L - 1, i + 1)];
    const l = dist(a, b) || 1, w = wAt(i);
    const o = { x: -(b.y - a.y) / l, y: (b.x - a.x) / l };
    nor.push(o);
    left.push({ x: ps[i].x + o.x * w, y: ps[i].y + o.y * w });
    right.push({ x: ps[i].x - o.x * w, y: ps[i].y - o.y * w });
  }
  trimLoop(left); trimLoop(right);
  const w0 = wAt(0), w1 = wAt(L - 1), back = [...right].reverse();
  const outline = open(left) + (capB ? `A${n(w1)} ${n(w1)} 0 0 0 ${pt(back[0])}` : `L${pt(back[0])}`) + open(back, 0.17, '') + (capA ? `A${n(w0)} ${n(w0)} 0 0 0 ${pt(left[0])}` : '') + 'Z';
  return {
    outline, left, right,
    strip: (side, inset) => {
      const edge = side === 1 ? left : right;
      const inner = ps.map((p, i) => ({ x: p.x + nor[i].x * wAt(i) * inset * side, y: p.y + nor[i].y * wAt(i) * inset * side })).reverse();
      return open(edge) + open(inner, 0.17, 'L') + 'Z';
    },
    at: (k) => { const f = clamp(k) * (L - 1), i = Math.min(L - 2, Math.floor(f)); return { p: lerpV(ps[i], ps[i + 1], f - i), ang: angleOf(ps[i], ps[i + 1]), w: wAt(f) }; },
  };
};
/** Convex hull of circles. Used for cloth pooled over bent legs. */
export const hull = (cs: [V2, number][]): V2[] => {
  const pts: V2[] = [];
  cs.forEach(([c, r]) => { for (let i = 0; i < 10; i++) pts.push({ x: c.x + Math.cos(i * 0.6283) * r, y: c.y + Math.sin(i * 0.6283) * r }); });
  pts.sort((a, b) => a.x - b.x || a.y - b.y);
  const cr = (o: V2, a: V2, b: V2) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const half = (arr: V2[]) => { const h: V2[] = []; for (const p of arr) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
  return [...half(pts), ...half([...pts].reverse())];
};
