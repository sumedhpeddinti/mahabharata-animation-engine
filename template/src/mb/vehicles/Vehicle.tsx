// Chariot (ratha) and horses. Drawn in local metres (x = travel direction, −y = up) and projected
// at the vehicle's world position. Horses are articulated: four legs with 2-bone IK, footfall
// patterns for walk / trot / gallop driven by DISTANCE (hooves don't skate), body bob, head nod,
// mane and tail follow-through. Wheels rotate by distance / radius.
import React from 'react';
import { clamp, f1, lerp, smooth, smoothClosed, smoothOpen, V2 } from '../core/math';
import { project } from '../world/camera';
import { mix, shade } from '../env/color';
import { DepthItem, WorldCtx } from '../scene/World';
import { VehicleDef } from '../scene/types';
import { VEH } from './geometry';

const r3 = (n: number) => Math.round(n * 1000) / 1000;

type HorseGait = { offs: [number, number, number, number]; duty: number; stride: number; lift: number; bob: number };
// order: LH, RH, LF, RF
const HG: Record<'stand' | 'walk' | 'trot' | 'gallop', HorseGait> = {
  stand: { offs: [0, 0.5, 0.25, 0.75], duty: 1, stride: 1.6, lift: 0, bob: 0 },
  walk: { offs: [0, 0.5, 0.25, 0.75], duty: 0.62, stride: 1.7, lift: 0.14, bob: 0.025 },
  trot: { offs: [0, 0.5, 0.5, 0], duty: 0.45, stride: 2.6, lift: 0.2, bob: 0.05 },
  gallop: { offs: [0, 0.1, 0.42, 0.54], duty: 0.33, stride: 4.6, lift: 0.3, bob: 0.09 },
};
export const horseGaitFor = (v: number) => (v < 0.15 ? 'stand' : v < 2.2 ? 'walk' : v < 4.2 ? 'trot' : 'gallop') as keyof typeof HG;

/** 2-bone IK in 2D: knee position for joint J -> end E, lengths a, b; bend = +1 knee forward, −1 back */
const ik2d = (J: V2, E: V2, a: number, b: number, bend: number): V2 => {
  const dx = E[0] - J[0], dy = E[1] - J[1];
  const d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 1e-3, a + b - 1e-3);
  const ang = Math.atan2(dy, dx);
  const cosA = (a * a + d * d - b * b) / (2 * a * d);
  const A = Math.acos(clamp(cosA, -1, 1));
  const k = ang - bend * A; // y-down space: subtracting turns toward +x for a downward leg
  return [J[0] + Math.cos(k) * a, J[1] + Math.sin(k) * a];
};

export type HorseLook = { coat: string; shade: string; mane: string; hoof: string; harness: string; trim: string };
export const WHITE_HORSE: HorseLook = { coat: '#F2EEE6', shade: '#CFC7B8', mane: '#E0D8C8', hoof: '#5A4A3A', harness: '#9E2A22', trim: '#D9A93A' };
export const BAY_HORSE: HorseLook = { coat: '#8A5A34', shade: '#6A4226', mane: '#2E1E14', hoof: '#3A2A1E', harness: '#2E4A7A', trim: '#D9A93A' };

/** one horse, local metres, facing +x, origin = ground under the barrel.
 *  Storybook horse: arched neck, dished head, filled mane locks and flowing tail, jointed legs
 *  (forearm-knee-cannon-fetlock-hoof / gaskin-hock-cannon), ceremonial harness with gold, bells and plume. */
export const horseEls = (phase: number, v: number, t: number, look: HorseLook, ow: number, ink: string, c: (s: string) => string, seed = 0, farLegs = true): React.ReactNode => {
  const gname = horseGaitFor(v);
  const g = HG[gname];
  const amp = gname === 'stand' ? 0 : clamp(v / 1.2, 0, 1);
  const bob = -Math.abs(Math.sin(Math.PI * 2 * phase)) * g.bob * amp + (gname === 'gallop' ? Math.sin(Math.PI * 2 * phase) * 0.05 : 0);
  const pitch = gname === 'gallop' ? Math.sin(Math.PI * 2 * (phase + 0.1)) * 0.05 : 0;
  const rot = (p: V2): V2 => [p[0] * Math.cos(pitch) - p[1] * Math.sin(pitch), p[0] * Math.sin(pitch) + p[1] * Math.cos(pitch) + bob];
  const coat = c(look.coat), shd = c(look.shade), mane = c(look.mane), hoofC = c(look.hoof);
  const har = c(look.harness), gold = c(look.trim);
  const P = (q: V2) => `${r3(q[0])},${r3(q[1])}`;
  // ---- legs ----
  const elbow = rot([0.66, -1.0]), stifle = rot([-0.6, -1.0]);
  const legs = [
    { J: stifle, fore: false, off: g.offs[0], near: true }, { J: stifle, fore: false, off: g.offs[1], near: false },
    { J: elbow, fore: true, off: g.offs[2], near: true }, { J: elbow, fore: true, off: g.offs[3], near: false },
  ];
  const legEl = (L: typeof legs[0], key: string) => {
    const p = (((phase + L.off) % 1) + 1) % 1;
    const reach = (g.stride * Math.min(g.duty, 0.99)) / 2;
    let hx: number, hy: number;
    if (p < g.duty || amp === 0) { const s = g.duty >= 1 ? 0.5 : p / g.duty; hx = lerp(reach, -reach, s) * amp; hy = 0; }
    else { const s = (p - g.duty) / (1 - g.duty); const e = s * s * (3 - 2 * s); hx = lerp(-reach, reach, e) * amp; hy = -Math.sin(Math.PI * s) * g.lift * amp * (L.fore ? 1.3 : 1); }
    const baseX = L.fore ? 0.66 : -0.7;
    const hoof: V2 = [baseX + hx + (L.near ? 0 : 0.05), hy];
    const fet: V2 = [hoof[0] - (L.fore ? 0.07 : 0.06) + (hy < 0 ? -0.06 : 0), hoof[1] - 0.17];
    const a = L.fore ? 0.48 : 0.52, b = L.fore ? 0.37 : 0.5;
    const joint = ik2d(L.J, fet, a, b, L.fore ? 1 : -1); // knee (fore, slightly forward) / hock (hind, backward)
    const col = L.near ? coat : shd;
    const wT = L.fore ? 0.24 : 0.36, wJ = L.fore ? 0.12 : 0.13, wF = 0.1;
    const side = (A: V2, B: V2) => { const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l] as V2; };
    const n1 = side(L.J, joint), n2 = side(joint, fet);
    const off = (q: V2, n: V2, w: number): V2 => [q[0] + n[0] * w / 2, q[1] + n[1] * w / 2];
    const outline = [off(L.J, n1, wT), off(joint, n1, wJ), off(joint, n2, wJ), off(fet, n2, wF), [hoof[0] + 0.07, hoof[1] - 0.09] as V2, [hoof[0] - 0.06, hoof[1] - 0.1] as V2, off(fet, n2, -wF), off(joint, n2, -wJ), off(joint, n1, -wJ), off(L.J, n1, -wT)];
    return (
      <g key={key}>
        <path d={smoothClosed(outline, 0.22)} fill={col} stroke={ink} strokeWidth={ow} strokeLinejoin="round" />
        <path d={`M${P([hoof[0] - 0.08, hoof[1]])}L${P([hoof[0] - 0.06, hoof[1] - 0.11])}L${P([hoof[0] + 0.07, hoof[1] - 0.11])}L${P([hoof[0] + 0.11, hoof[1]])}Z`} fill={hoofC} stroke={ink} strokeWidth={ow * 0.8} strokeLinejoin="round" />
        {L.near && <path d={`M${P(off(fet, n2, wF * 1.1))}L${P(off(fet, n2, -wF * 1.1))}`} stroke={gold} strokeWidth={0.035} />}
      </g>
    );
  };
  // ---- head & neck ----
  const nod = Math.sin(Math.PI * 2 * phase * (gname === 'walk' ? 2 : 1)) * 0.05 * amp;
  const lift = gname === 'gallop' ? 0.06 : 0;
  const H = (x: number, y: number): V2 => rot([x + amp * 0.1, y + nod - lift]);
  const poll = H(1.14, -2.2), brow = H(1.32, -2.1), nose = H(1.6, -1.74), muz = H(1.68, -1.6), chin = H(1.56, -1.53), jaw = H(1.3, -1.7), throat = H(1.17, -1.86);
  const neck: V2[] = [rot([0.36, -1.6]), rot([0.72, -1.96]), poll, throat, rot([1.02, -1.42]), rot([0.94, -1.14])];
  const headP: V2[] = [poll, brow, nose, muz, chin, jaw, throat];
  const body: V2[] = [[0.97, -1.18], [0.86, -0.9], [0.25, -0.83], [-0.4, -0.86], [-0.78, -0.98], [-1.04, -1.24], [-0.94, -1.54], [-0.58, -1.62], [-0.1, -1.5], [0.42, -1.62]].map(rot);
  // ---- mane: filled locks along the crest, streaming back with speed ----
  const locks: V2[] = [];
  const crest = [rot([0.4, -1.66]), rot([0.74, -2.0]), H(1.08, -2.22)];
  for (let i = 0; i <= 6; i++) {
    const u = i / 6, q: V2 = [lerp(lerp(crest[0][0], crest[1][0], u), lerp(crest[1][0], crest[2][0], u), u), lerp(lerp(crest[0][1], crest[1][1], u), lerp(crest[1][1], crest[2][1], u), u)];
    const fl = Math.sin(t * 7 + i * 1.3 + seed) * 0.03 * amp;
    locks.push(q, [q[0] - 0.12 - amp * 0.12 + fl, q[1] + 0.12 + (i % 2) * 0.06]);
  }
  const maneD = `M${locks.filter((_, i) => i % 2 === 0).map(P).join('L')}L${locks.filter((_, i) => i % 2 === 1).reverse().map(P).join('L')}Z`;
  const forelock = `M${P(poll)}Q${P(H(1.3, -2.08))} ${P(H(1.34 - amp * 0.05, -1.98))}Q${P(H(1.22, -2.06))} ${P(poll)}Z`;
  // ---- tail: tapered filled sweep ----
  const tb = rot([-1.0, -1.46]);
  const tw = Math.sin(t * 5 + seed + phase * 6) * 0.1 * (0.4 + amp);
  const tm: V2 = [tb[0] - 0.3 - amp * 0.35, tb[1] + 0.32 - amp * 0.18 + tw * 0.4], te: V2 = [tb[0] - 0.36 - amp * 0.75, tb[1] + 0.95 - amp * 0.55 + tw];
  const tail = `M${P([tb[0] + 0.03, tb[1] - 0.05])}Q${P([tm[0] + 0.12, tm[1] - 0.04])} ${P([te[0] + 0.12, te[1]])}L${P([te[0] - 0.08, te[1] - 0.06])}Q${P([tm[0] - 0.12, tm[1] + 0.02])} ${P([tb[0] - 0.04, tb[1] + 0.06])}Z`;
  // ---- harness ----
  const collar = `M${P(rot([0.46, -1.6]))}Q${P(rot([0.86, -1.6]))} ${P(rot([0.99, -1.2]))}`;
  const bells: React.ReactNode[] = [];
  for (let i = 0; i < 4; i++) { const u = 0.25 + i * 0.22; const q = rot([lerp(0.6, 0.98, u), lerp(-1.62, -1.22, u * u)]); bells.push(<circle key={i} cx={r3(q[0])} cy={r3(q[1] + 0.07)} r={0.035} fill={gold} stroke={ink} strokeWidth={ow * 0.6} />); }
  const cloth: V2[] = [[0.3, -1.6], [-0.4, -1.56], [-0.42, -1.12], [0.28, -1.08]].map(rot);
  const eye = H(1.34, -1.98);
  return (
    <g>
      {farLegs && legEl(legs[1], 'lh')}{farLegs && legEl(legs[3], 'lf')}
      <path d={tail} fill={mane} stroke={ink} strokeWidth={ow} strokeLinejoin="round" />
      <path d={smoothClosed(body, 0.45)} fill={coat} stroke={ink} strokeWidth={ow} />
      <path d={smoothClosed([body[1], body[2], body[3], body[4], rot([-0.6, -1.08]), rot([0.5, -1.02])], 0.45)} fill={shd} opacity={0.75} />
      {/* saddle cloth with border and gold dots */}
      <path d={smoothClosed(cloth, 0.15)} fill={har} stroke={ink} strokeWidth={ow} strokeLinejoin="round" />
      <path d={`M${P(cloth[2])}L${P(cloth[3])}`} stroke={gold} strokeWidth={0.06} />
      <path d={`M${P(rot([0.24, -1.15]))}L${P(rot([-0.36, -1.2]))}`} stroke={c('#FFF4DC')} strokeWidth={0.04} strokeDasharray="0.02 0.09" strokeLinecap="round" />
      <path d={smoothClosed(neck, 0.35)} fill={coat} stroke={ink} strokeWidth={ow} />
      <path d={smoothClosed([rot([0.98, -1.2]), rot([1.02, -1.42]), throat, H(1.06, -1.8), rot([0.86, -1.3])], 0.3)} fill={shd} opacity={0.6} />
      <path d={maneD} fill={mane} stroke={ink} strokeWidth={ow * 0.8} strokeLinejoin="round" />
      <path d={smoothClosed(headP, 0.35)} fill={coat} stroke={ink} strokeWidth={ow} strokeLinejoin="round" />
      <path d={`M${P(H(1.12, -2.16))}L${P(H(1.08, -2.38))}L${P(H(1.2, -2.2))}Z`} fill={coat} stroke={ink} strokeWidth={ow} strokeLinejoin="round" />
      <path d={forelock} fill={mane} stroke={ink} strokeWidth={ow * 0.7} />
      <path d={`M${P([eye[0] - 0.05, eye[1]])}Q${P([eye[0], eye[1] - 0.04])} ${P([eye[0] + 0.05, eye[1] + 0.005])}Q${P([eye[0], eye[1] + 0.03])} ${P([eye[0] - 0.05, eye[1]])}Z`} fill={ink} />
      <path d={`M${P(H(1.58, -1.68))}q0.03,-0.03 0.05,0`} fill="none" stroke={ink} strokeWidth={ow * 0.8} strokeLinecap="round" />
      <path d={`M${P(H(1.46, -1.6))}Q${P(H(1.54, -1.56))} ${P(H(1.62, -1.58))}`} fill="none" stroke={ink} strokeWidth={ow * 0.6} />
      {/* bridle: noseband, cheek strap, browband jewel, red plume */}
      <path d={`M${P(H(1.5, -1.82))}L${P(H(1.5, -1.6))}M${P(H(1.22, -2.1))}L${P(H(1.36, -1.7))}L${P(H(1.55, -1.72))}M${P(H(1.16, -2.12))}L${P(H(1.32, -2.06))}`} fill="none" stroke={har} strokeWidth={0.03} strokeLinecap="round" />
      <circle cx={r3(H(1.27, -2.09)[0])} cy={r3(H(1.27, -2.09)[1])} r={0.04} fill={gold} stroke={ink} strokeWidth={ow * 0.6} />
      <path d={`M${P(H(1.12, -2.24))}Q${P(H(1.02 - amp * 0.15, -2.56))} ${P(H(0.84 - amp * 0.25, -2.6))}Q${P(H(1.0, -2.44))} ${P(H(1.16, -2.22))}Z`} fill={c('#B3202C')} stroke={ink} strokeWidth={ow * 0.7} />
      {/* breast collar with gold studs and bells */}
      <path d={collar} fill="none" stroke={ink} strokeWidth={0.12 + ow * 1.5} strokeLinecap="round" />
      <path d={collar} fill="none" stroke={har} strokeWidth={0.12} strokeLinecap="round" />
      <path d={collar} fill="none" stroke={gold} strokeWidth={0.035} strokeDasharray="0.03 0.07" strokeLinecap="round" />
      {bells}
      {legEl(legs[0], 'nh')}{legEl(legs[2], 'nf')}
    </g>
  );
};

// Kapidhvaja: Arjuna's banner bears Hanuman. A small saffron emblem: a seated monkey-warrior in
// profile with a raised mace and curled tail, drawn in a gold roundel so it reads at banner size.
const hanumanEmblem = (x: number, y: number, s: number, c: (s: string) => string, ink: string, ow: number) => {
  const P = (u: number, v: number) => `${r3(x + u * s)},${r3(y + v * s)}`;
  return (
    <g>
      <circle cx={x} cy={y} r={0.62 * s} fill={c('#F6E6B4')} stroke={c('#B8862A')} strokeWidth={0.06 * s} />
      {/* tail */}
      <path d={`M${P(-0.18, 0.28)}Q${P(-0.6, 0.2)} ${P(-0.45, -0.25)}Q${P(-0.38, -0.42)} ${P(-0.25, -0.3)}`} fill="none" stroke={c('#D9531E')} strokeWidth={0.07 * s} strokeLinecap="round" />
      {/* body, head, muzzle */}
      <path d={`M${P(-0.22, 0.38)}Q${P(-0.25, 0.0)} ${P(0.0, -0.08)}Q${P(0.22, 0.0)} ${P(0.2, 0.38)}Z`} fill={c('#D9531E')} stroke={ink} strokeWidth={ow * 0.5} />
      <circle cx={x + 0.02 * s} cy={y - 0.22 * s} r={0.15 * s} fill={c('#D9531E')} stroke={ink} strokeWidth={ow * 0.5} />
      <ellipse cx={x + 0.13 * s} cy={y - 0.18 * s} rx={0.08 * s} ry={0.06 * s} fill={c('#F2C08A')} />
      {/* crown */}
      <path d={`M${P(-0.08, -0.34)}L${P(0.02, -0.5)}L${P(0.12, -0.34)}Z`} fill={c('#D9A93A')} />
      {/* raised arm with mace */}
      <path d={`M${P(0.12, 0.02)}L${P(0.32, -0.22)}`} stroke={c('#D9531E')} strokeWidth={0.07 * s} strokeLinecap="round" />
      <path d={`M${P(0.32, -0.22)}L${P(0.36, -0.5)}`} stroke={c('#8A5A2A')} strokeWidth={0.04 * s} />
      <circle cx={x + 0.37 * s} cy={y - 0.53 * s} r={0.09 * s} fill={c('#D9A93A')} stroke={ink} strokeWidth={ow * 0.4} />
    </g>
  );
};

// ---------------- chariot ----------------
const chariotLayers = (dist: number, v: number, t: number, ow: number, ink: string, c: (s: string) => string, def: VehicleDef) => {
  const C = VEH.chariot;
  const wood = c(def.color ?? '#8A5A2A'), gold = c('#D9A93A'), dark = c(shade(def.color ?? '#8A5A2A', 0.35));
  const ang = dist / C.wheelR;
  const wheel = (cx: number, cy: number, sc: number, col: string, key: string) => {
    const R = C.wheelR * sc;
    const sp: React.ReactNode[] = [];
    for (let i = 0; i < 10; i++) {
      const a = ang + (i * Math.PI) / 5;
      sp.push(<path key={i} d={`M${r3(cx)},${r3(cy)}L${r3(cx + Math.cos(a) * R * 0.92)},${r3(cy + Math.sin(a) * R * 0.92)}`} stroke={col} strokeWidth={0.05} />);
    }
    return (
      <g key={key}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={ink} strokeWidth={0.13 + ow} />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={col} strokeWidth={0.12} />
        <circle cx={cx} cy={cy} r={R * 0.86} fill="none" stroke={gold} strokeWidth={0.025} />
        {sp}
        <circle cx={cx} cy={cy} r={0.11 * sc} fill={gold} stroke={ink} strokeWidth={ow} />
      </g>
    );
  };
  const py = -C.platformY;
  const flagH = 5.2;
  const fw = Math.sin(t * 3.2) * 0.12 + clamp(v / 8, 0, 1) * 0.15;
  const flag = def.flag;
  const back = (
    <g>
      {wheel(C.axleX + 0.12, -C.wheelR - 0.1, 0.96, dark, 'wf')}
      {/* far side panel */}
      <path d={`M-1.05,${py}L0.62,${py}L0.75,${py - C.railH - 0.25}L-1.0,${py - C.railH}Z`} fill={dark} stroke={ink} strokeWidth={ow} />
      {/* flag staff */}
      <path d={`M-0.95,${py}L-0.95,${py - flagH}`} stroke={c('#5A3A1E')} strokeWidth={0.07} />
      {flag && <path d={`M-0.95,${py - flagH}Q${r3(-0.2)},${r3(py - flagH - 0.15 + fw)} ${r3(0.55)},${r3(py - flagH + 0.1 + fw)}L${r3(0.4)},${r3(py - flagH + 0.55 + fw)}Q-0.25,${r3(py - flagH + 0.62)} -0.95,${r3(py - flagH + 0.7)}Z`} fill={c(flag.col)} stroke={ink} strokeWidth={ow} />}
      {flag?.emblem && (flag.emblem === 'hanuman' ? hanumanEmblem(-0.2, py - flagH + 0.34 + fw * 0.6, 0.3, c, ink, ow) : <circle cx={-0.2} cy={py - flagH + 0.32 + fw * 0.6} r={0.17} fill={c(flag.emblem)} />)}
      {/* canopy pole + small parasol */}
      <circle cx={-0.95} cy={py - flagH - 0.08} r={0.08} fill={gold} />
    </g>
  );
  const front = (
    <g>
      {/* pole (shaft) to yoke */}
      <path d={`M0.55,${py + 0.1}Q1.4,${py - 0.05} ${C.yokeX},${-1.32}`} fill="none" stroke={ink} strokeWidth={0.1 + ow} />
      <path d={`M0.55,${py + 0.1}Q1.4,${py - 0.05} ${C.yokeX},${-1.32}`} fill="none" stroke={wood} strokeWidth={0.09} />
      {/* near side panel with carved border */}
      <path d={`M-1.1,${py + 0.12}L0.6,${py + 0.12}Q0.95,${py - 0.3} 0.8,${py - C.railH - 0.35}L0.62,${py - C.railH - 0.18}L-1.05,${py - C.railH + 0.05}Z`} fill={wood} stroke={ink} strokeWidth={ow} />
      <path d={`M-0.95,${py - 0.04}L0.5,${py - 0.04}Q0.75,${py - 0.3} 0.66,${py - C.railH - 0.15}`} fill="none" stroke={gold} strokeWidth={0.05} />
      <path d={`M-0.95,${py - C.railH * 0.45}L0.58,${py - C.railH * 0.5}`} fill="none" stroke={gold} strokeWidth={0.035} strokeDasharray="0.08 0.07" />
      {[-0.7, -0.25, 0.2].map((x) => <circle key={x} cx={x} cy={py - C.railH * 0.25} r={0.06} fill={gold} />)}
      {wheel(C.axleX, -C.wheelR, 1, wood, 'wn')}
    </g>
  );
  return { back, front };
};

export const vehicleItems = (w: WorldCtx, def: VehicleDef, st: { x: number; z: number; v: number; dist: number; dir: number }, driverHand?: [number, number], key = 'veh'): DepthItem[] => {
  const p = project(w.cam, st.x, 0, st.z);
  if (!p.ok) return [];
  const hpx = 3 * p.k;
  if (hpx < 1.2) return [];
  if (p.x + 7 * p.k < -20 || p.x - 7 * p.k > 560) return [];
  const amt = w.haze(p.dz);
  const c = (s: string) => mix(s, w.pal.haze, amt);
  const ink = mix('#2A1810', w.pal.haze, amt * 0.9);
  const ow = clamp(0.5 + hpx * 0.003, 0.5, 1.6) / p.k;
  const dir = st.dir || 1;
  const look = WHITE_HORSE;
  // local frame projected through the camera: x = travel direction (foreshortens with camera orbit),
  // y = up, z-side = across the yoke. Affine at the vehicle origin (2D storybook, but spatially honest).
  const px = project(w.cam, st.x + dir * 1, 0, st.z), pz = project(w.cam, st.x, 0, st.z - 1);
  let ex: V2 = px.ok ? [px.x - p.x, px.y - p.y] : [p.k * dir, 0];
  const exl = Math.hypot(ex[0], ex[1]);
  // storybook rule: side-view horses and chariot never foreshorten below 80% of their true length.
  // Real foreshortening of a flat side-view drawing reads as a squashed cut-out; past ~35 deg off
  // profile we keep the drawing legible and let position, overlap and stagger carry the depth instead.
  const minEx = p.k * 0.8;
  if (exl < minEx) ex = [(ex[0] / (exl || 1)) * minEx || minEx * dir, (ex[1] / (exl || 1)) * minEx];
  const ez: V2 = pz.ok ? [pz.x - p.x, pz.y - p.y] : [0, -p.k * 0.3];
  const tr = (inner: React.ReactNode, dx = 0, dy = 0, s = 1, side = 0) => (
    <g transform={`matrix(${r3(ex[0])},${r3(ex[1])},0,${r3(p.k)},${f1(p.x + ez[0] * side)},${f1(p.y + ez[1] * side)}) translate(${r3(dx)},${r3(dy)}) scale(${s})`}>{inner}</g>
  );
  const items: DepthItem[] = [];
  const gstride = HG[horseGaitFor(st.v)].stride;
  const phase = st.dist / gstride;
  if (def.kind === 'horse') {
    items.push({ z: st.z, key, el: tr(horseEls(phase, st.v, w.t, def.color === 'bay' ? BAY_HORSE : look, ow, ink, c, 1)) });
    return items;
  }
  const C = VEH.chariot;
  const n = def.horses ?? 4;
  // horses abreast across depth, drawn far-to-near. Classic storybook stagger: each farther horse
  // steps a little AHEAD and is slightly darker, so the team reads as four animals, not one horse
  // with sixteen legs; the near horse is complete and in front. Their gait phases differ slightly.
  for (let i = 0; i < n; i++) {
    const d = (i - (n - 1) / 2) * C.horseGap; // + = nearer the camera
    const stag = -d * 1.05; // far horses ahead (fanned team, as in miniature painting)
    const el = tr(horseEls(phase + i * 0.11, st.v, w.t, look, ow, ink, (s) => c(mix(s, '#8A7C6C', clamp(-d * 0.3 + 0.12, 0, 0.42))), i, i === n - 1), C.horseX + stag, -(-d + 0.9) * 0.16, 1, -d);
    items.push({ z: st.z - d, key: `${key}h${i}`, el });
  }
  const L = chariotLayers(st.dist, st.v, w.t, ow, ink, c, def);
  items.push({ z: st.z + 0.35, key: `${key}cb`, el: tr(L.back) });
  items.push({ z: st.z - 0.35, key: `${key}cf`, el: tr(L.front) });
  // reins: from the driver's hands to each horse's bit
  if (driverHand) {
    const reins: React.ReactNode[] = [];
    for (let i = 0; i < n; i++) {
      const d = (i - (n - 1) / 2) * C.horseGap;
      // bit in screen space = vehicle frame point + side offset
      const bxl = C.horseX + 1.5, byl = -1.66;
      const bx = p.x + ex[0] * bxl + ez[0] * -d, by = p.y + ex[1] * bxl + p.k * byl + ez[1] * -d;
      const hx = p.x + ex[0] * driverHand[0], hy = p.y + ex[1] * driverHand[0] - p.k * driverHand[1];
      reins.push(<path key={i} d={`M${f1(hx)},${f1(hy)}Q${f1((hx + bx) / 2)},${f1((hy + by) / 2 + p.k * 0.18)} ${f1(bx)},${f1(by)}`} fill="none" stroke={c('#4A2E1A')} strokeWidth={Math.max(0.6, p.k * 0.03)} />);
    }
    items.push({ z: st.z - 0.5, key: `${key}rn`, el: <g>{reins}</g> });
  }
  // wheel dust at speed (non-filtered flat puffs)
  if (st.v > 2.5) {
    const puffs: React.ReactNode[] = [];
    for (let i = 0; i < 4; i++) {
      const ph = ((w.t * 2.2 + i * 0.25) % 1);
      puffs.push(<ellipse key={i} cx={C.axleX - 0.8 - ph * 2.4} cy={-0.18 - ph * 0.5} rx={0.35 + ph * 0.9} ry={0.2 + ph * 0.45} fill={c('#D8C39A')} opacity={(1 - ph) * 0.55 * smooth(2.5, 6, st.v)} />);
    }
    items.push({ z: st.z - 0.6, key: `${key}du`, el: tr(<g>{puffs}</g>) });
  }
  return items;
};
