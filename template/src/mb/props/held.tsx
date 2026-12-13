// Held / worn props. Each returns a HeldFn: parts in the figure's local space, attached to rig
// anchors (wrists, hand directions, upper back), so props never detach from the hand.
import React from 'react';
import { V2, V3, v3, f1, smoothOpen, clamp } from '../core/math';
import { P2, Z } from '../rig/skeleton';
import { DrawCtx, Part } from '../rig/types';
import { HeldFn } from '../rig/Figure';

const sub = (a: V2, b: V2): V2 => [a[0] - b[0], a[1] - b[1]];
const add = (a: V2, b: V2): V2 => [a[0] + b[0], a[1] + b[1]];
const mul = (a: V2, s: number): V2 => [a[0] * s, a[1] * s];
const nrm = (a: V2): V2 => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
const perp = (a: V2): V2 => [-a[1], a[0]];
const ln = (a: V2, b: V2) => `M${f1(a[0])},${f1(a[1])}L${f1(b[0])},${f1(b[1])}`;

/** world-ish anchors helper */
const hand = (c: DrawCtx, S: 'L' | 'R') => {
  const w = P2(c.v, c.j.wrist[S]), tip = P2(c.v, c.j.handTip[S]);
  const dir = nrm(sub(tip, w));
  const grip = add(w, mul(sub(tip, w), 0.42));
  return { w, tip, dir, grip, z: Z(c.v, c.j.wrist[S]) };
};

export type BowOpts = {
  side?: 'L' | 'R'; nocked?: boolean; color?: string; len?: number; string?: string;
  /** the string hand is on the string (the string follows it continuously: no jump between rest and draw) */
  hold?: boolean;
  /** @deprecated use hold */ drawn?: boolean;
  /** seconds since the string was released: the string snaps back and vibrates, dying out in ~0.35 s */
  twang?: number;
};
/** Recurved bow in the bow hand. The stave flexes with the draw (limbs bend back, recurve tips open),
 *  the string runs tip -> string hand -> tip while held, and after release it snaps straight and vibrates. */
export const bowProp = (o: BowOpts = {}): HeldFn => (c) => {
  const S = o.side ?? 'L', D = S === 'L' ? 'R' : 'L';
  const h = hand(c, S);
  const fore = nrm(sub(h.w, P2(c.v, c.j.elbow[S])));
  const ax = perp(fore); // bow axis ⟂ forearm
  const up = ax[1] < 0 ? ax : mul(ax, -1);
  const L = (o.len ?? 140) / 2;
  const g = h.grip;
  const dh = hand(c, D);
  const rest = add(g, mul(fore, -L * 0.24));
  // string point: the string hand while holding (if it is actually near the bow), else the rest line
  const holding = (o.hold ?? o.drawn ?? false) && Math.hypot(dh.grip[0] - g[0], dh.grip[1] - g[1]) < L * 1.25;
  let pull = holding ? dh.grip : rest;
  // flex: 0 at rest, 1 at full draw (string ~ 0.95 L behind the grip)
  const pd = (pull[0] - g[0]) * -fore[0] + (pull[1] - g[1]) * -fore[1];
  const flex = clamp((pd - L * 0.24) / (L * 0.7), 0, 1.15);
  if (!holding && o.twang !== undefined && o.twang < 0.4) {
    const a = Math.sin(o.twang * 2 * Math.PI * 16) * Math.exp(-o.twang * 11) * L * 0.09;
    pull = add(rest, mul(fore, a));
  }
  const back = L * (0.16 + 0.15 * flex), bulge = L * (0.15 - 0.04 * flex);
  const top = add(add(g, mul(up, L * (1 - 0.06 * flex))), mul(fore, -back));
  const bot = add(add(g, mul(up, -L * (1 - 0.06 * flex))), mul(fore, -back));
  const belly = (k: number, s2: number): V2 => add(add(g, mul(up, L * k * s2)), mul(fore, bulge * Math.sin(Math.PI * k) - back * k * k * 0.5));
  const tipT = add(top, mul(fore, L * (0.08 + 0.05 * flex))), tipB = add(bot, mul(fore, L * (0.08 + 0.05 * flex)));
  const pathPts: V2[] = [tipT, top, belly(0.62, 1), belly(0.28, 1), g, belly(0.28, -1), belly(0.62, -1), bot, tipB];
  const col = o.color ?? '#6B4423';
  const ow = c.ow;
  const els: React.ReactNode[] = [];
  // string: dark core under a pale line so it reads on sky, sand and costume alike
  const sd = `M${f1(top[0])},${f1(top[1])}L${f1(pull[0])},${f1(pull[1])}L${f1(bot[0])},${f1(bot[1])}`;
  els.push(<path key="stk" d={sd} fill="none" stroke={c.ink} strokeWidth={Math.max(ow * 0.95, 0.7)} strokeLinejoin="round" />);
  els.push(<path key="str" d={sd} fill="none" stroke={o.string ?? '#F4EBD8'} strokeWidth={Math.max(ow * 0.42, 0.35)} strokeLinejoin="round" />);
  els.push(<path key="bo" d={smoothOpen(pathPts, 0.5)} fill="none" stroke={c.ink} strokeWidth={3.2 + ow * 2} strokeLinecap="round" />);
  els.push(<path key="bw" d={smoothOpen(pathPts, 0.5)} fill="none" stroke={col} strokeWidth={3.2} strokeLinecap="round" />);
  if (c.lod === 'full') els.push(<path key="bh" d={smoothOpen(pathPts.slice(1, 8).map((q) => add(q, mul(fore, 0.9))), 0.5)} fill="none" stroke="#9A6A3A" strokeWidth={0.9} strokeLinecap="round" />);
  // grip wrap and tip nocks
  els.push(<path key="gr" d={ln(add(g, mul(up, 5.5)), add(g, mul(up, -5.5)))} stroke={c.ink} strokeWidth={5.6} strokeLinecap="round" />);
  els.push(<path key="gr2" d={ln(add(g, mul(up, 5)), add(g, mul(up, -5)))} stroke="#B3261E" strokeWidth={4} />);
  if (c.lod === 'full') for (const q of [tipT, tipB]) els.push(<circle key={'n' + q[0]} cx={f1(q[0])} cy={f1(q[1])} r={1.4} fill="#D9A93A" stroke={c.ink} strokeWidth={ow * 0.5} />);
  if (o.nocked) {
    const dir = nrm(sub(g, pull));
    const len = 86;
    els.push(...arrowEls(pull, add(pull, mul(dir, len)), ow, c.ink));
  }
  return [{ key: 'bow', z: h.z + 0.2, el: <g>{els}</g> }];
};

/** arrow drawn from nock (tail) to point (head) in local units */
export const arrowEls = (tail: V2, head: V2, ow: number, ink: string): React.ReactNode[] => {
  const d = nrm(sub(head, tail)), n = perp(d);
  const L = Math.hypot(head[0] - tail[0], head[1] - tail[1]);
  const tip = add(head, mul(d, 7));
  return [
    <path key="sh" d={ln(tail, head)} stroke="#8A6A3E" strokeWidth={1.3 + ow * 0.4} strokeLinecap="round" />,
    <path key="hd" d={`M${f1(tip[0])},${f1(tip[1])}L${f1(head[0] + n[0] * 2.6)},${f1(head[1] + n[1] * 2.6)}L${f1(head[0] - n[0] * 2.6)},${f1(head[1] - n[1] * 2.6)}Z`} fill="#B9C2C6" stroke={ink} strokeWidth={ow * 0.6} />,
    <path key="fl" d={`M${f1(tail[0] + d[0] * 2)},${f1(tail[1] + d[1] * 2)}l${f1(d[0] * L * 0.12 + n[0] * 3.2)},${f1(d[1] * L * 0.12 + n[1] * 3.2)}M${f1(tail[0] + d[0] * 2)},${f1(tail[1] + d[1] * 2)}l${f1(d[0] * L * 0.12 - n[0] * 3.2)},${f1(d[1] * L * 0.12 - n[1] * 3.2)}`} stroke="#E4DCCB" strokeWidth={2.2} strokeLinecap="round" />,
  ];
};

/** quiver on the upper back with fletched arrows above the shoulder */
export const quiverProp = (o: { color?: string; count?: number } = {}): HeldFn => (c) => {
  const j = c.j, b = c.def.build;
  const back = -b.chestD / 2 - 3;
  const top3: V3 = v3.add(j.chest, [back, 10, b.shoulderW * 0.18]);
  const bot3: V3 = v3.add(j.waist, [back + 2, -4, -b.shoulderW * 0.12]);
  const top = P2(c.v, top3), bot = P2(c.v, bot3);
  const z = (Z(c.v, top3) + Z(c.v, bot3)) / 2;
  const dir = nrm(sub(top, bot)), n = perp(dir);
  const els: React.ReactNode[] = [];
  const r = 5.5;
  const n_ = o.count ?? 5;
  for (let i = 0; i < n_; i++) {
    const off = (i - (n_ - 1) / 2) * 2.1;
    const a = add(top, mul(n, off)), e = add(add(top, mul(n, off * 1.3)), mul(dir, 14 + (i % 2) * 3));
    els.push(<path key={'a' + i} d={ln(a, e)} stroke="#8A6A3E" strokeWidth={1.2} />);
    els.push(<path key={'f' + i} d={ln(add(e, mul(dir, -5)), e)} stroke={i % 2 ? '#E4DCCB' : '#B3261E'} strokeWidth={3.2} strokeLinecap="round" />);
  }
  const q = [add(top, mul(n, r)), add(bot, mul(n, r * 0.8)), add(bot, mul(n, -r * 0.8)), add(top, mul(n, -r))];
  els.push(<path key="q" d={`M${q.map((p) => `${f1(p[0])},${f1(p[1])}`).join('L')}Z`} fill={o.color ?? '#7A4A26'} stroke={c.ink} strokeWidth={c.ow} strokeLinejoin="round" />);
  els.push(<path key="qb" d={ln(add(top, mul(n, r)), add(top, mul(n, -r)))} stroke="#D9A93A" strokeWidth={2.4} />);
  // strap across the chest (only visible on the front side)
  const s1 = P2(c.v, v3.add(j.chest, [b.chestD / 2 + 1, 2, b.shoulderW * 0.3])), s2 = P2(c.v, v3.add(j.waist, [b.waistD / 2 + 1.5, 2, -b.waistW * 0.4]));
  const strap = Z(c.v, v3.add(j.chest, [b.chestD / 2, 0, 0]));
  const parts: Part[] = [{ key: 'quiver', z: z - 0.1, el: <g>{els}</g> }];
  if (c.lod === 'full') parts.push({ key: 'strap', z: strap > Z(c.v, j.pelvis) ? Z(c.v, j.pelvis) + 1.1 : z - 0.2, el: <path d={ln(s1, s2)} stroke="#5A3A20" strokeWidth={2.2} /> });
  return parts;
};

/** mace (gada) held in a hand along the hand direction; rests on the shoulder with `maceRest` */
export const maceProp = (o: { side?: 'L' | 'R'; color?: string; head?: string } = {}): HeldFn => (c) => {
  const h = hand(c, o.side ?? 'R');
  const a = add(h.grip, mul(h.dir, -10)), e = add(h.grip, mul(h.dir, 62));
  const hc = add(e, mul(h.dir, 10));
  const r = 12;
  const col = o.head ?? '#C49A3A';
  return [{
    key: 'mace', z: h.z + 0.3,
    el: (
      <g>
        <path d={ln(a, e)} stroke={c.ink} strokeWidth={4.6 + c.ow * 2} strokeLinecap="round" />
        <path d={ln(a, e)} stroke={o.color ?? '#6B4A2A'} strokeWidth={4.6} strokeLinecap="round" />
        <circle cx={hc[0]} cy={hc[1]} r={r} fill={col} stroke={c.ink} strokeWidth={c.ow} />
        <path d={`M${f1(hc[0] - r * 0.75)},${f1(hc[1] - r * 0.3)}Q${f1(hc[0])},${f1(hc[1] + r * 0.35)} ${f1(hc[0] + r * 0.75)},${f1(hc[1] - r * 0.3)}`} fill="none" stroke="#7A5A1A" strokeWidth={c.ow * 0.9} />
        <circle cx={hc[0] - r * 0.35} cy={hc[1] - r * 0.4} r={r * 0.22} fill="#F2DC94" opacity={0.8} />
        <path d={`M${f1(hc[0] + h.dir[0] * r)},${f1(hc[1] + h.dir[1] * r)}l${f1(h.dir[0] * 6)},${f1(h.dir[1] * 6)}`} stroke={c.ink} strokeWidth={3} strokeLinecap="round" />
        <path d={ln(add(e, mul(h.dir, -2)), add(e, mul(h.dir, 2)))} stroke="#D9A93A" strokeWidth={7} />
      </g>
    ),
  }];
};

export const swordProp = (o: { side?: 'L' | 'R'; len?: number } = {}): HeldFn => (c) => {
  const h = hand(c, o.side ?? 'R');
  const n = perp(h.dir);
  const base = add(h.grip, mul(h.dir, 4)), tip = add(h.grip, mul(h.dir, o.len ?? 78));
  return [{
    key: 'sword', z: h.z + 0.3,
    el: (
      <g>
        <path d={`M${f1(base[0] + n[0] * 2.6)},${f1(base[1] + n[1] * 2.6)}L${f1(tip[0])},${f1(tip[1])}L${f1(base[0] - n[0] * 2.6)},${f1(base[1] - n[1] * 2.6)}Z`} fill="#C9D0D4" stroke={c.ink} strokeWidth={c.ow * 0.8} strokeLinejoin="round" />
        <path d={ln(add(base, mul(n, 6)), add(base, mul(n, -6)))} stroke="#D9A93A" strokeWidth={3} strokeLinecap="round" />
        <path d={ln(add(h.grip, mul(h.dir, -6)), base)} stroke="#4A2E1A" strokeWidth={3} />
      </g>
    ),
  }];
};

export const spearProp = (o: { side?: 'L' | 'R'; len?: number } = {}): HeldFn => (c) => {
  const h = hand(c, o.side ?? 'R');
  const L = o.len ?? 230;
  // a fist grips the shaft ACROSS the fingers: at rest (hand hanging) the shaft stands upright,
  // tip up; when the hand points forward (thrust/throw) the shaft follows the hand.
  let sd = h.dir;
  if (Math.abs(h.dir[1]) > 0.55) { const l = Math.hypot(h.dir[0] * 0.12, 1); sd = [(h.dir[0] * 0.12) / l, -1 / l]; } // near-vertical, slight lean with the arm
  const a = add(h.grip, mul(sd, -L * 0.35)), e = add(h.grip, mul(sd, L * 0.65));
  const n = perp(sd), tip = add(e, mul(sd, 18));
  return [{
    key: 'spear', z: h.z + 0.3,
    el: (
      <g>
        <path d={ln(a, e)} stroke="#6B4A2A" strokeWidth={2.6} strokeLinecap="round" />
        <path d={`M${f1(tip[0])},${f1(tip[1])}L${f1(e[0] + n[0] * 4)},${f1(e[1] + n[1] * 4)}L${f1(e[0] - n[0] * 4)},${f1(e[1] - n[1] * 4)}Z`} fill="#BFC7CB" stroke={c.ink} strokeWidth={c.ow * 0.7} />
      </g>
    ),
  }];
};

export const shieldProp = (o: { color?: string } = {}): HeldFn => (c) => {
  const p = P2(c.v, v3.lerp(c.j.elbow.L, c.j.wrist.L, 0.55));
  const z = Z(c.v, c.j.wrist.L) + 0.5;
  const face = clamp(Math.abs(c.v.s) + 0.25, 0.3, 1);
  return [{ key: 'shield', z, el: <g><ellipse cx={p[0]} cy={p[1]} rx={26 * face} ry={26} fill={o.color ?? '#7A4A2A'} stroke={c.ink} strokeWidth={c.ow} /><ellipse cx={p[0]} cy={p[1]} rx={20 * face} ry={20} fill="none" stroke="#D9A93A" strokeWidth={2} /><circle cx={p[0]} cy={p[1]} r={5} fill="#D9A93A" /></g> }];
};

export const conchProp = (): HeldFn => (c) => {
  const a = hand(c, 'R'), b = hand(c, 'L');
  const m = mul(add(a.grip, b.grip), 0.5);
  const d = nrm(sub(b.grip, a.grip));
  const n = perp(d);
  const p1 = add(m, mul(d, -12)), p2 = add(m, mul(d, 14));
  return [{ key: 'conch', z: Math.max(a.z, b.z) + 0.4, el: <path d={`M${f1(p1[0])},${f1(p1[1])}Q${f1(m[0] + n[0] * 12)},${f1(m[1] + n[1] * 12)} ${f1(p2[0])},${f1(p2[1])}Q${f1(m[0] - n[0] * 6)},${f1(m[1] - n[1] * 6)} ${f1(p1[0])},${f1(p1[1])}Z`} fill="#F4EEE2" stroke={c.ink} strokeWidth={c.ow} /> }];
};

export const fluteProp = (): HeldFn => (c) => {
  const j = c.j, b = c.def.build;
  const a3: V3 = v3.add(j.waist, [b.waistD / 2 + 1.5, 6, -b.waistW * 0.3]), e3: V3 = v3.add(j.waist, [b.waistD / 2 + 0.5, -14, b.waistW * 0.45]);
  const a = P2(c.v, a3), e = P2(c.v, e3);
  const z = Z(c.v, a3);
  if (z < Z(c.v, j.pelvis) - 2) return [];
  return [{ key: 'flute', z: Z(c.v, j.pelvis) + 1.2, el: <g><path d={ln(a, e)} stroke={c.ink} strokeWidth={3.4 + c.ow * 2} strokeLinecap="round" /><path d={ln(a, e)} stroke="#C8923A" strokeWidth={3.4} strokeLinecap="round" /></g> }];
};

export const scrollProp = (o: { side?: 'L' | 'R' } = {}): HeldFn => (c) => {
  const h = hand(c, o.side ?? 'R');
  const n = perp(h.dir);
  const a = add(h.grip, mul(n, 11)), b = add(h.grip, mul(n, -11));
  return [{ key: 'scroll', z: h.z + 0.4, el: <g><path d={ln(a, b)} stroke={c.ink} strokeWidth={6 + c.ow * 2} strokeLinecap="round" /><path d={ln(a, b)} stroke="#EFE2C2" strokeWidth={6} strokeLinecap="round" /><path d={ln(a, b)} stroke="#B3261E" strokeWidth={1.4} strokeDasharray="1 6" /></g> }];
};

// ---------- pooja props ----------
const BRASS = '#D9A93A', BRASS_D = '#A87A22', BRASS_L = '#F6D77A';
/** small flickering ghee-lamp flame (deterministic in t), drawn at base point b, size k */
export const flameEl = (b: V2, k: number, t: number, seed: number, ink: string, ow: number, key: string) => {
  const fl = 1 + Math.sin(t * 11 + seed) * 0.12 + Math.sin(t * 23 + seed * 2) * 0.06;
  const lean = Math.sin(t * 7 + seed) * 0.18 * k;
  const h = 2.4 * k * fl;
  const tip: V2 = [b[0] + lean, b[1] - h];
  return (
    <g key={key}>
      <circle cx={b[0]} cy={b[1] - h * 0.45} r={h * 0.9} fill="#FFD98A" opacity={0.22} />
      <path d={`M${f1(b[0] - k * 0.6)},${f1(b[1])}Q${f1(b[0] - k * 0.7)},${f1(b[1] - h * 0.5)} ${f1(tip[0])},${f1(tip[1])}Q${f1(b[0] + k * 0.7)},${f1(b[1] - h * 0.5)} ${f1(b[0] + k * 0.6)},${f1(b[1])}Z`} fill="#FFB43A" stroke={ow ? '#C0571E' : 'none'} strokeWidth={ow * 0.6} />
      <path d={`M${f1(b[0] - k * 0.28)},${f1(b[1])}Q${f1(b[0])},${f1(b[1] - h * 0.55)} ${f1(b[0] + k * 0.28)},${f1(b[1])}Z`} fill="#FFF3C4" />
    </g>
  );
};
/** clay/brass diya (oil lamp) at base point b (screen), width w */
export const diyaEl = (b: V2, w: number, t: number, seed: number, ink: string, ow: number, key: string, col = BRASS) => (
  <g key={key}>
    <path d={`M${f1(b[0] - w / 2)},${f1(b[1] - w * 0.22)}Q${f1(b[0])},${f1(b[1] + w * 0.3)} ${f1(b[0] + w / 2)},${f1(b[1] - w * 0.22)}L${f1(b[0] + w * 0.62)},${f1(b[1] - w * 0.34)}Q${f1(b[0])},${f1(b[1] - w * 0.12)} ${f1(b[0] - w / 2)},${f1(b[1] - w * 0.22)}Z`} fill={col} stroke={ink} strokeWidth={ow} strokeLinejoin="round" />
    {flameEl([b[0] + w * 0.48, b[1] - w * 0.3], w * 0.22, t, seed, ink, ow, key + 'f')}
  </g>
);
/** Aarti thali: a round brass plate carried level in both hands, with a lit diya, flowers, a kumkum bowl
 *  and rice. It follows the midpoint of both palms and stays level whatever the arms do. */
export const thaliProp = (o: { r?: number } = {}): HeldFn => (c) => {
  const a = hand(c, 'R'), b = hand(c, 'L');
  const m = mul(add(a.grip, b.grip), 0.5);
  const R = o.r ?? 15, ry = R * 0.32;
  const cy = m[1] - 2;
  const z = Math.max(a.z, b.z) + 0.6;
  const els: React.ReactNode[] = [
    <ellipse key="rim" cx={m[0]} cy={cy + 1.6} rx={R} ry={ry} fill={BRASS_D} stroke={c.ink} strokeWidth={c.ow} />,
    <ellipse key="pl" cx={m[0]} cy={cy} rx={R} ry={ry} fill={BRASS} stroke={c.ink} strokeWidth={c.ow} />,
    <ellipse key="in" cx={m[0]} cy={cy} rx={R * 0.78} ry={ry * 0.74} fill="none" stroke={BRASS_L} strokeWidth={0.9} />,
  ];
  if (c.lod !== 'far') {
    // rice grains, flowers (marigold + hibiscus), kumkum bowl, then the lamp
    for (let i = 0; i < 9; i++) {
      const an = i * 2.4, rr = R * (0.25 + (i % 3) * 0.17);
      els.push(<circle key={'ri' + i} cx={f1(m[0] + Math.cos(an) * rr)} cy={f1(cy + Math.sin(an) * rr * 0.3)} r={0.55} fill="#FFF8E6" />);
    }
    for (const [dx, col] of [[-0.62, '#F29A1F'], [-0.45, '#E0601E'], [0.55, '#F29A1F']] as const) {
      const fc: V2 = [m[0] + R * dx, cy - 0.6];
      els.push(<circle key={'fl' + dx} cx={f1(fc[0])} cy={f1(fc[1])} r={2.3} fill={col} stroke={c.ink} strokeWidth={c.ow * 0.5} />);
      els.push(<circle key={'fd' + dx} cx={f1(fc[0])} cy={f1(fc[1])} r={0.9} fill="#FFD25A" />);
    }
    els.push(<ellipse key="kb" cx={f1(m[0] + R * 0.25)} cy={f1(cy + 0.6)} rx={2.6} ry={1.2} fill={BRASS_D} stroke={c.ink} strokeWidth={c.ow * 0.5} />);
    els.push(<ellipse key="kk" cx={f1(m[0] + R * 0.25)} cy={f1(cy + 0.3)} rx={1.9} ry={0.7} fill="#C41E2A" />);
  }
  els.push(diyaEl([m[0] - R * 0.08, cy + 0.6], 9, c.t, 3, c.ink, c.ow, 'dy'));
  return [{ key: 'thali', z, el: <g>{els}</g> }];
};
/** loose flowers (marigold petals) in cupped hands; after `release` seconds they arc forward and fall */
export const flowersProp = (o: { release?: number } = {}): HeldFn => (c) => {
  const a = hand(c, 'R'), b = hand(c, 'L');
  const m = mul(add(a.grip, b.grip), 0.5);
  const z = Math.max(a.z, b.z) + 0.4;
  const fwd = Math.sign(c.v.c) || 1; // screen direction the figure faces
  const els: React.ReactNode[] = [];
  const tr = o.release;
  for (let i = 0; i < 7; i++) {
    let p: V2 = [m[0] + ((i % 4) - 1.5) * 2.2, m[1] - 2.5 - (i % 2) * 1.6];
    if (tr !== undefined && tr > 0) {
      const s = Math.min(tr, 1.4), vx = (10 + (i % 3) * 6) * fwd, vy = -18 - (i % 4) * 4;
      p = [p[0] + vx * s + Math.sin(tr * 5 + i) * 2, p[1] + vy * s + 0.5 * 70 * s * s];
    }
    const col = i % 3 === 0 ? '#E0601E' : i % 3 === 1 ? '#F29A1F' : '#F4C430';
    els.push(<circle key={i} cx={f1(p[0])} cy={f1(p[1])} r={1.7} fill={col} stroke={c.ow ? c.ink : 'none'} strokeWidth={c.ow * 0.4} />);
  }
  return [{ key: 'flowers', z, el: <g>{els}</g> }];
};
