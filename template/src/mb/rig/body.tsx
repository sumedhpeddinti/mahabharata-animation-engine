// Body, limbs, hands, feet, garments, drapes and jewellery. Every piece is built from rig joints,
// so costume layers follow the skeleton and never drift or detach.
import React from 'react';
import { V2, V3, v3, hull, smoothClosed, smoothOpen, clamp, f1, lerp, rad } from '../core/math';
import { P, P2, Z, HandShape } from './skeleton';
import { Hand as ArtHand } from '../art/Hand';
import type { HandShape as ArtHandShape } from '../art/types';
import { DrawCtx, Part } from './types';
import { GOLD, GEM, gemEl, motifRow, patternDef, shadeW, strand } from './style';
import { mix } from '../env/color';

const sub2 = (a: V2, b: V2): V2 => [a[0] - b[0], a[1] - b[1]];
const add2 = (a: V2, b: V2): V2 => [a[0] + b[0], a[1] + b[1]];
const mul2 = (a: V2, s: number): V2 => [a[0] * s, a[1] * s];
const len2 = (a: V2) => Math.hypot(a[0], a[1]);
const nrm2 = (a: V2): V2 => { const l = len2(a) || 1; return [a[0] / l, a[1] / l]; };
const perp = (a: V2): V2 => [-a[1], a[0]];

/** organic limb: tapered with a mid bulge; bulge can differ front/back (calf, bicep) */
export const limbPath = (a: V2, b: V2, r1: number, rm: number, r2: number, bulgeSide = 0) => {
  const d = nrm2(sub2(b, a));
  const n = perp(d);
  const L = len2(sub2(b, a));
  if (L < 0.5) return `M${f1(a[0] - r1)},${f1(a[1])}a${f1(r1)},${f1(r1)} 0 1 0 ${f1(r1 * 2)},0a${f1(r1)},${f1(r1)} 0 1 0 ${f1(-r1 * 2)},0Z`;
  const m = add2(a, mul2(sub2(b, a), 0.38));
  const rmA = rm * (1 + bulgeSide * 0.18), rmB = rm * (1 - bulgeSide * 0.18);
  const p: V2[] = [
    add2(a, mul2(n, r1)), add2(m, mul2(n, rmA)), add2(b, mul2(n, r2)), add2(b, mul2(d, r2 * 0.95)),
    add2(b, mul2(n, -r2)), add2(m, mul2(n, -rmB)), add2(a, mul2(n, -r1)), add2(a, mul2(d, -r1 * 0.95)),
  ];
  return smoothClosed(p, 0.42);
};

const ART_HAND: Record<HandShape, ArtHandShape> = { relaxed: 'relaxed', fist: 'fist', grip: 'fist', open: 'open', point: 'point', flat: 'bless', pinch: 'cup', mudra: 'bless' };

/** hand silhouette in unit space (wrist at 0,0 pointing +x, length 1) */
const HAND: Record<HandShape, string> = {
  relaxed: 'M0,-0.2 C0.25,-0.26 0.55,-0.26 0.82,-0.2 C1.02,-0.15 1.02,0.12 0.84,0.17 C0.6,0.22 0.35,0.22 0.1,0.2 L0.05,0.28 C-0.02,0.3 -0.06,0.22 0,0.18Z',
  fist: 'M0,-0.24 C0.2,-0.32 0.52,-0.3 0.6,-0.12 C0.66,0.06 0.6,0.24 0.42,0.27 C0.25,0.3 0.08,0.27 0,0.2Z',
  grip: 'M0,-0.24 C0.2,-0.32 0.52,-0.3 0.6,-0.12 C0.66,0.06 0.6,0.24 0.42,0.27 C0.25,0.3 0.08,0.27 0,0.2Z',
  open: 'M0,-0.2 L0.5,-0.24 L0.98,-0.34 L1.0,-0.22 L0.62,-0.12 L1.06,-0.08 L1.06,0.04 L0.62,0.04 L0.98,0.14 L0.94,0.25 L0.5,0.18 L0.3,0.42 L0.18,0.36 L0.22,0.2 L0,0.18Z',
  point: 'M0,-0.24 C0.2,-0.32 0.5,-0.28 0.58,-0.2 L1.1,-0.2 C1.16,-0.15 1.16,-0.07 1.1,-0.04 L0.6,-0.04 C0.64,0.1 0.56,0.24 0.42,0.27 C0.25,0.3 0.08,0.27 0,0.2Z',
  flat: 'M0,-0.16 C0.3,-0.2 0.7,-0.2 0.98,-0.12 C1.06,-0.06 1.06,0.06 0.98,0.1 C0.7,0.16 0.3,0.16 0,0.14Z',
  pinch: 'M0,-0.22 C0.25,-0.28 0.6,-0.2 0.72,-0.06 C0.78,0.02 0.7,0.12 0.6,0.1 L0.3,0.24 C0.15,0.3 0.04,0.25 0,0.2Z',
  mudra: 'M0,-0.2 L0.45,-0.24 L0.95,-0.4 L1.0,-0.3 L0.6,-0.14 L1.05,-0.16 L1.07,-0.05 L0.6,-0.02 L0.6,0.1 C0.5,0.22 0.3,0.24 0.1,0.2 L0,0.18Z',
};

export const bodyParts = (c: DrawCtx): Part[] => {
  const { j, v, def, costume, ow, lod, ink } = c;
  const b = def.build;
  const d = j.d;
  const skin = def.skin;
  const parts: Part[] = [];
  const pr = (p: V3) => P2(v, p);
  const zz = (p: V3) => Z(v, p);
  const tiny = lod === 'tiny';
  const full = lod === 'full';
  const sw = tiny ? 0 : ow;
  const lightX = 1; // light from upper-left: shade on screen-right side
  const fsx = v.c; // forward direction screen x sign/amount

  // ===== torso cross-section levels =====
  type Lv = { c: V3; w: number; dd: number; df: number; tw: number; dir: V3 };
  const lowDir = j.lowDir, upDir = j.upDir;
  const tP = j.pose.twistP, tC = j.pose.twistC;
  const lvAt = (u: number): Lv => {
    // u: 0 crotch .. 0.12 hips .. 0.32 waist .. 0.72 chest .. 0.9 shoulder .. 1 neck
    const bust = b.bust ?? 0, belly = b.belly ?? 0;
    if (u <= 0.12) {
      const k = u / 0.12;
      return { c: v3.add(j.pelvis, [0, lerp(-9, -2, k), 0]), w: lerp(b.hipW * 0.36, b.hipW / 2, k), dd: lerp(b.hipD * 0.38, b.hipD / 2, k), df: -1, tw: tP, dir: lowDir };
    }
    if (u <= 0.32) {
      const k = (u - 0.12) / 0.2;
      return { c: v3.add(v3.add(j.pelvis, [0, -2 * (1 - k), 0]), v3.mul(lowDir, k * d.spine * 0.36)), w: lerp(b.hipW / 2, b.waistW / 2, k), dd: lerp(b.hipD / 2, b.waistD / 2 + belly, k), df: lerp(-1, belly, k), tw: lerp(tP, (tP + tC) / 2, k), dir: lowDir };
    }
    const k = (u - 0.32) / 0.68;
    const w = u < 0.72 ? lerp(b.waistW / 2, b.chestW / 2, (u - 0.32) / 0.4) : u < 0.9 ? lerp(b.chestW / 2, b.shoulderW / 2 + b.arm * 0.45, (u - 0.72) / 0.18) : lerp(b.shoulderW / 2 + b.arm * 0.45, b.neck * 1.3, (u - 0.9) / 0.1);
    const dd = u < 0.72 ? lerp(b.waistD / 2 + belly, b.chestD / 2 + bust * 0.7, (u - 0.32) / 0.4) : u < 0.9 ? lerp(b.chestD / 2 + bust * 0.4, b.chestD * 0.38, (u - 0.72) / 0.18) : lerp(b.chestD * 0.38, b.neck * 1.15, (u - 0.9) / 0.1);
    const df = u < 0.72 ? lerp(belly, 1.2 + bust * 0.8, (u - 0.32) / 0.4) : lerp(1.2 + bust * 0.5, 0, (u - 0.72) / 0.28);
    return { c: v3.add(j.waist, v3.mul(upDir, k * (d.spine * 0.64 + d.H * 0.02))), w, dd, df, tw: lerp((tP + tC) / 2, tC, Math.min(1, k * 1.4)), dir: upDir };
  };
  const levelPts = (u: number, inset = 1, extra = 0) => {
    const L = lvAt(u);
    const tw = rad(L.tw);
    // cross-section axes: forward ⟂ spine, lateral, both twisted about the spine
    const F0: V3 = v3.norm(v3.sub([1, 0, 0] as V3, v3.mul(L.dir, L.dir[0])));
    const Fx: V3 = v3.norm(v3.add(v3.mul(F0, Math.cos(tw)), v3.mul([0, 0, -1], Math.sin(tw))));
    const Lx: V3 = v3.norm(v3.add(v3.mul([0, 0, 1], Math.cos(tw)), v3.mul(F0, Math.sin(tw))));
    const cen = v3.add(L.c, v3.mul(Fx, L.df));
    const cs = pr(cen);
    const sp = nrm2(sub2(pr(v3.add(L.c, L.dir)), pr(L.c)));
    const n = perp(sp); // screen perpendicular to spine
    const fs = pr(v3.add(L.c, Fx)), ls = pr(v3.add(L.c, Lx));
    const Fs = sub2(fs, pr(L.c)), Ls = sub2(ls, pr(L.c));
    const ext = Math.sqrt(Math.pow(L.w * (Fs[0] * 0 + Ls[0] * n[0] + Ls[1] * n[1]), 2) + Math.pow(L.dd * (Fs[0] * n[0] + Fs[1] * n[1]), 2)) * inset + extra;
    return { a: add2(cs, mul2(n, ext)), b: add2(cs, mul2(n, -ext)), c: cs, n, ext, z: zz(cen) };
  };
  const band = (u0: number, u1: number, steps: number, inset = 1, extra = 0, closeTop = true) => {
    const left: V2[] = [], right: V2[] = [];
    for (let i = 0; i <= steps; i++) {
      const u = lerp(u0, u1, i / steps);
      const q = levelPts(u, inset, extra);
      left.push(q.a);
      right.push(q.b);
    }
    return { left, right, path: smoothClosed([...left, ...right.reverse()], 0.45) };
  };
  const torsoZ = zz(j.pelvis) - 0.5;
  const upper = costume.upper;
  const torsoFill = upper.type === 'bare' || upper.type === 'blouse' ? skin.base : upper.color ?? skin.base;
  const torso = band(0, 1, 7);
  const torsoEls: React.ReactNode[] = [<path key="t" d={torso.path} fill={torsoFill} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />];
  if (!tiny) {
    // cel shade strip on the right
    const l: V2[] = [], r: V2[] = [];
    for (let i = 0; i <= 6; i++) {
      const q = levelPts(lerp(0.05, 0.92, i / 6), 1);
      const side = q.n[0] * lightX >= 0 ? 1 : -1;
      const nn = mul2(q.n, side);
      r.push(add2(q.c, mul2(nn, q.ext * 0.92)));
      l.push(add2(q.c, mul2(nn, q.ext * 0.45)));
    }
    const shadeCol = upper.type === 'bare' || upper.type === 'blouse' ? skin.shade : upper.shade ?? '#0002';
    torsoEls.push(<path key="ts" d={smoothClosed([...l, ...r.reverse()], 0.45)} fill={shadeCol} opacity={0.55} />);
  }
  // musculature hints on bare torsos (full detail only)
  if (full && upper.type === 'bare') {
    const ch = levelPts(0.7), wa = levelPts(0.38);
    const facing = Math.abs(v.s);
    if (facing > 0.35 && v.s > 0) {
      for (const s of [1, -1]) {
        const a = add2(ch.c, mul2(ch.n, s * ch.ext * 0.1)), e = add2(ch.c, mul2(ch.n, s * ch.ext * 0.72));
        const m = add2(add2(ch.c, mul2(ch.n, s * ch.ext * 0.45)), [0, d.H * 0.025]);
        torsoEls.push(<path key={'pec' + s} d={smoothOpen([a, m, e])} fill="none" stroke={ink} strokeWidth={sw * 0.55} opacity={0.45} />);
      }
      torsoEls.push(<circle key="navel" cx={wa.c[0]} cy={wa.c[1] + d.H * 0.01} r={d.H * 0.004} fill={ink} opacity={0.5} />);
    } else if (facing < 0.9) {
      const ch2 = levelPts(0.66);
      const fwdSide = Math.sign(fsx);
      const e = add2(ch2.c, mul2(ch2.n, ch2.ext * 0.9 * (ch2.n[0] * fwdSide > 0 ? 1 : -1)));
      const m = add2(e, [-fwdSide * d.H * 0.035, d.H * 0.02]);
      torsoEls.push(<path key="pecP" d={smoothOpen([e, m])} fill="none" stroke={ink} strokeWidth={sw * 0.55} opacity={0.4} />);
    }
  }
  // armour / blouse / robe overlays
  if (!tiny && upper.type === 'armour' && costume.armour) {
    const ar = band(0.34, 0.9, 5, 1.02, 0.4);
    torsoEls.push(<path key="arm" d={ar.path} fill={costume.armour.color} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />);
    if (full) {
      for (const u of [0.48, 0.6]) {
        const q = levelPts(u, 0.98);
        torsoEls.push(<path key={'sc' + u} d={smoothOpen([q.a, add2(q.c, [0, d.H * 0.012]), q.b])} fill="none" stroke={costume.armour.trim} strokeWidth={sw * 0.9} opacity={0.85} />);
      }
      const nk = levelPts(0.88, 0.7);
      torsoEls.push(<path key="neckline" d={smoothOpen([nk.a, add2(nk.c, [0, d.H * 0.03]), nk.b])} fill="none" stroke={costume.armour.trim} strokeWidth={sw * 1.6} />);
      const bot = levelPts(0.35, 1.03, 0.4);
      torsoEls.push(<path key="abot" d={`M${f1(bot.a[0])},${f1(bot.a[1])}L${f1(bot.b[0])},${f1(bot.b[1])}`} stroke={costume.armour.trim} strokeWidth={sw * 2.2} strokeLinecap="round" />);
    }
  } else if (!tiny && upper.type === 'blouse') {
    const bl = band(0.55, 0.9, 4, 1.02, 0.3);
    torsoEls.push(<path key="bl" d={bl.path} fill={upper.color ?? '#7A2333'} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />);
    if (full && upper.trim) {
      const q = levelPts(0.56, 1.02, 0.3);
      torsoEls.push(<path key="bt" d={`M${f1(q.a[0])},${f1(q.a[1])}L${f1(q.b[0])},${f1(q.b[1])}`} stroke={upper.trim} strokeWidth={sw * 1.6} />);
    }
  } else if (!tiny && (upper.type === 'robe' || upper.type === 'tunic') && full && upper.trim) {
    const q = levelPts(0.86, 0.55);
    const p2 = levelPts(0.4, 0.1);
    torsoEls.push(<path key="rt" d={smoothOpen([q.a, p2.c, q.b])} fill="none" stroke={upper.trim} strokeWidth={sw * 1.8} />);
  }
  parts.push({ key: 'torso', z: torsoZ, el: <g>{torsoEls}</g> });

  // ===== limbs =====
  const lower = costume.lower;
  const uidS = (c.uid || def.id).replace(/[^a-zA-Z0-9_-]/g, '');
  const pidL = `${uidS}pl`, pidD = `${uidS}pd`;
  const patL = full && lower.pattern ? `url(#${pidL})` : null;
  const patD = full && costume.drape?.pattern ? `url(#${pidD})` : null;
  if (patL || patD)
    parts.push({ key: 'defs', z: -1e9, el: <defs>{patL && patternDef(pidL, lower.pattern!, lower.patternColor ?? mix(lower.color, lower.border ?? GOLD.light, 0.55))}{patD && patternDef(pidD, costume.drape.pattern!, costume.drape.patternColor ?? mix(costume.drape.color, costume.drape.border ?? GOLD.light, 0.55))}</defs> });
  const lowShade = lower.shade ? mix(lower.shade, '#3A1C2C', 0.1) : shadeW(lower.color, 0.28);
  const trim2 = lower.border2 ?? GOLD.light;
  const motif = lower.motif ?? (lower.border ? 'lotus' : 'plain');
  const longSkirt = lower.type === 'saree' || (lower.type === 'robe' && (lower.length ?? 1) > 0.7);
  // cloth never passes through the floor (u = 0): points that would go under it lie on the ground
  // and pool outward from the pelvis by the excess length (seated / kneeling figures).
  const floorP = (p: V3): V3 => {
    const g = 1.2;
    if (p[1] >= g) return p;
    const ex = g - p[1], hx = p[0] - j.pelvis[0], hz = p[2] - j.pelvis[2], hl = Math.hypot(hx, hz) || 1;
    return [p[0] + (hx / hl) * ex * 0.85, g, p[2] + (hz / hl) * ex * 0.85];
  };
  const sideVis = (S: 'L' | 'R') => (S === 'L' ? 1 : -1) * -v.c; // >0 when that side faces viewer (approx)
  const limbs = (S: 'L' | 'R') => {
    const s = S === 'L' ? 1 : -1;
    const hip = j.hip[S], knee = j.knee[S], ankle = j.ankle[S], toe = j.toe[S], heel = j.heel[S];
    const sh = j.sh[S], el = j.elbow[S], wr = j.wrist[S], ht = j.handTip[S];
    const legZ = (zz(hip) + zz(knee) + zz(ankle)) / 3;
    const armZ = (zz(sh) * 0.5 + zz(el) + zz(wr)) / 2.5 + 0.6;
    const bs = Math.sign(fsx) || 1;
    // ---- leg ----
    const legEls: React.ReactNode[] = [];
    const legFill = lower.type === 'trousers' ? lower.color : skin.base;
    const hipS = pr(hip), kneeS = pr(knee), ankS = pr(ankle);
    legEls.push(<path key="th" d={limbPath(hipS, kneeS, b.leg, b.leg * 0.92, b.leg * 0.62, 0)} fill={legFill} stroke={ink} strokeWidth={sw} />);
    legEls.push(<path key="sh" d={limbPath(kneeS, ankS, b.leg * 0.6, b.leg * 0.64, b.leg * 0.36, bs * -s * 0)} fill={legFill} stroke={ink} strokeWidth={sw} />);
    if (!tiny) {
      const dd = nrm2(sub2(ankS, kneeS)), nn = perp(dd);
      const side = nn[0] >= 0 ? 1 : -1;
      const off = mul2(nn, side * b.leg * 0.3);
      legEls.push(<path key="shs" d={limbPath(add2(kneeS, off), add2(ankS, mul2(off, 0.6)), b.leg * 0.3, b.leg * 0.32, b.leg * 0.18)} fill={skin.shade} opacity={0.5} />);
    }
    // ---- foot ----
    const fw = d.H * 0.028;
    const fh = [toe[0] - heel[0], toe[2] - heel[2]], fhl = Math.hypot(fh[0], fh[1]) || 1;
    const lat: V3 = [(-fh[1] / fhl) * fw, 0, (fh[0] / fhl) * fw]; // horizontal, ⟂ to the foot's heading
    const fpts = [v3.add(heel, lat), v3.sub(heel, lat), v3.add(toe, v3.mul(lat, 1.15)), v3.sub(toe, v3.mul(lat, 1.15)), v3.add(ankle, [d.H * 0.02, d.ankleH * 0.2, 0]), v3.add(ankle, [-d.H * 0.02, 0, 0]),
      v3.add(v3.lerp(heel, toe, 0.75), [0, d.ankleH * 0.55, 0])].map(pr);
    const footPath = smoothClosed(hull(fpts), 0.35);
    const footFill = costume.foot === 'boot' ? '#5A3B26' : skin.base;
    const footEls: React.ReactNode[] = [<path key="ft" d={footPath} fill={footFill} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />];
    if (!tiny && costume.foot === 'sandal' && full) {
      const a = pr(v3.lerp(ankle, toe, 0.45)), c2 = pr(v3.add(v3.lerp(heel, toe, 0.45), [0, 1, 0]));
      footEls.push(<path key="str" d={`M${f1(a[0])},${f1(a[1])}L${f1(c2[0])},${f1(c2[1])}`} stroke="#6B3F22" strokeWidth={sw * 1.4} />);
      const so: V2[] = [pr(heel), pr(toe)];
      footEls.push(<path key="sole" d={`M${f1(so[0][0])},${f1(so[0][1] + 0.6)}L${f1(so[1][0])},${f1(so[1][1] + 0.6)}`} stroke="#6B3F22" strokeWidth={sw * 1.6} strokeLinecap="round" />);
    }
    if (!tiny && costume.jewel?.anklet && full) {
      const a = pr(v3.add(ankle, [0, d.ankleH * 0.4, 0]));
      footEls.push(<ellipse key="ank" cx={a[0]} cy={a[1]} rx={b.leg * 0.42} ry={b.leg * 0.14} fill="none" stroke={costume.jewel.gold ?? '#D9A93A'} strokeWidth={sw * 1.3} />);
    }
    // ---- lower garment tubes (dhoti / trousers hem) ----
    const garEls: React.ReactNode[] = [];
    if (!longSkirt && (lower.type === 'dhoti' || lower.type === 'robe')) {
      const hemK = clamp(lower.length ?? 0.35, 0, 1); // 0 = at knee, 1 = at ankle
      const hem = v3.lerp(knee, ankle, hemK);
      const hemS = pr(hem);
      const flare = 1.0 + hemK * 0.5;
      const sway = c.sway * 1.5 * s;
      const hemS2: V2 = [hemS[0] - sway * bs, hemS[1]];
      const dhD = limbPath(hipS, hemS2, b.leg * 1.32, b.leg * 1.25, b.leg * 0.9 * flare, 0);
      garEls.push(<path key="dh" d={dhD} fill={lower.color} />);
      if (patL) garEls.push(<path key="dhp" d={dhD} fill={patL} />);
      if (!tiny) {
        const dd = nrm2(sub2(hemS2, kneeS)), nn = perp(dd);
        const side = nn[0] >= 0 ? 1 : -1;
        garEls.push(<path key="dhs" d={limbPath(add2(hipS, mul2(nn, side * b.leg * 0.55)), add2(hemS2, mul2(nn, side * b.leg * 0.4 * flare)), b.leg * 0.55, b.leg * 0.5, b.leg * 0.42 * flare)} fill={lowShade} opacity={0.62} />);
        if (lower.border && lod !== 'far') {
          const nn2 = perp(nrm2(sub2(hemS2, pr(v3.lerp(hip, knee, 0.8)))));
          const r = b.leg * 0.9 * flare;
          const p1 = add2(hemS2, mul2(nn2, r)), p2 = add2(hemS2, mul2(nn2, -r));
          const up = mul2(nrm2(sub2(pr(knee), hemS2)), b.leg * 0.35);
          // woven border band at the hem: wide trim, fine gold line, motif row
          const bw = b.leg * 0.62;
          const q1: V2 = [p1[0] + up[0] * 0.75, p1[1] + up[1] * 0.75], q2: V2 = [p2[0] + up[0] * 0.75, p2[1] + up[1] * 0.75];
          garEls.push(<path key="bd" d={`M${f1(q1[0])},${f1(q1[1])}L${f1(q2[0])},${f1(q2[1])}`} stroke={lower.border} strokeWidth={bw} strokeLinecap="butt" />);
          if (full) {
            const un = nrm2(up);
            const g1 = add2(q1, mul2(un, bw * 0.5)), g2 = add2(q2, mul2(un, bw * 0.5));
            garEls.push(<path key="bdg" d={`M${f1(g1[0])},${f1(g1[1])}L${f1(g2[0])},${f1(g2[1])}`} stroke={trim2} strokeWidth={bw * 0.16} />);
            garEls.push(motifRow([q1, q2], motif, trim2, b.leg * 0.62, bw * 0.62, 'bdm'));
          }
        }
        // outline last so pattern/border never cover the ink
        garEls.push(<path key="dho" d={dhD} fill="none" stroke={ink} strokeWidth={sw} strokeLinejoin="round" />);
        if (false) {
        }
        if (full) {
          // two fold lines following the leg
          const m1 = pr(v3.lerp(hip, knee, 0.45));
          const pn = perp(nrm2(sub2(kneeS, hipS)));
          garEls.push(<path key="fl" d={smoothOpen([add2(m1, mul2(pn, b.leg * 0.3)), add2(kneeS, mul2(pn, b.leg * 0.2)), add2(hemS2, mul2(pn, b.leg * 0.35))])} fill="none" stroke={lowShade} strokeWidth={sw * 0.9} strokeLinecap="round" />);
          garEls.push(<path key="fl2" d={smoothOpen([add2(m1, mul2(pn, -b.leg * 0.5)), add2(kneeS, mul2(pn, -b.leg * 0.45))])} fill="none" stroke={lowShade} strokeWidth={sw * 0.7} strokeLinecap="round" />);
        }
      }
    }
    // ---- arm ----
    const armEls: React.ReactNode[] = [];
    const shS = pr(sh), elS = pr(el), wrS = pr(wr), htS = pr(ht);
    const sleeve = upper.type === 'robe' || upper.type === 'tunic' ? upper.sleeve ?? 1 : upper.type === 'blouse' ? 0.3 : upper.type === 'armour' ? 0.25 : 0;
    const armFill = sleeve > 0.6 ? upper.color ?? skin.base : skin.base;
    const r0 = b.arm;
    armEls.push(<path key="ua" d={limbPath(shS, elS, r0, r0 * 0.95, r0 * 0.72, 0)} fill={sleeve > 0 ? upper.color ?? skin.base : skin.base} stroke={ink} strokeWidth={sw} />);
    armEls.push(<path key="fa" d={limbPath(elS, wrS, r0 * 0.74, r0 * 0.72, r0 * 0.48)} fill={sleeve > 0.6 ? armFill : skin.base} stroke={ink} strokeWidth={sw} />);
    if (sleeve > 0 && sleeve <= 0.6) {
      // short sleeve: re-draw the lower part of the upper arm in skin
      const sp = v3.lerp(sh, el, clamp(sleeve * 1.6, 0.2, 0.95));
      armEls.push(<path key="ua2" d={limbPath(pr(sp), elS, r0 * 0.86, r0 * 0.82, r0 * 0.72)} fill={skin.base} stroke={ink} strokeWidth={sw} />);
    }
    if (!tiny) {
      const dd = nrm2(sub2(elS, shS)), nn = perp(dd);
      const side = nn[0] >= 0 ? 1 : -1;
      const off = mul2(nn, side * r0 * 0.38);
      armEls.push(<path key="uas" d={limbPath(add2(shS, off), add2(elS, mul2(off, 0.8)), r0 * 0.45, r0 * 0.42, r0 * 0.3)} fill={sleeve > 0 ? upper.shade ?? '#0002' : skin.shade} opacity={0.5} />);
    }
    if (!tiny && costume.armour?.shoulder) {
      const t = shS, dd = nrm2(sub2(elS, shS));
      armEls.push(<path key="pau" d={`M${f1(t[0] - dd[1] * r0 * 1.35)},${f1(t[1] + dd[0] * r0 * 1.35)}A${f1(r0 * 1.35)},${f1(r0 * 1.35)} 0 0 1 ${f1(t[0] + dd[1] * r0 * 1.35)},${f1(t[1] - dd[0] * r0 * 1.35)}L${f1(t[0] + dd[0] * r0 * 1.2)},${f1(t[1] + dd[1] * r0 * 1.2)}Z`} fill={costume.armour.color} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />);
    }
    if (!tiny && costume.armour?.bracer) {
      const a = pr(v3.lerp(el, wr, 0.35)), e = pr(v3.lerp(el, wr, 0.92));
      armEls.push(<path key="brc" d={limbPath(a, e, r0 * 0.8, r0 * 0.74, r0 * 0.58)} fill={costume.armour.color} stroke={ink} strokeWidth={sw} />);
    }
    const gold = costume.jewel?.gold ?? '#D9A93A';
    if (lod === 'full' || lod === 'mid') {
      if (costume.jewel?.armlet) {
        const p = pr(v3.lerp(sh, el, 0.3)), dd = nrm2(sub2(elS, shS)), nn = perp(dd);
        const rr = r0 * 1.02;
        const ad = `M${f1(p[0] + nn[0] * rr)},${f1(p[1] + nn[1] * rr)}Q${f1(p[0] + dd[0] * r0 * 0.25)},${f1(p[1] + dd[1] * r0 * 0.25)} ${f1(p[0] - nn[0] * rr)},${f1(p[1] - nn[1] * rr)}`;
        armEls.push(strand(ad, r0 * 0.4, gold, ink, sw, 'alt'));
        if (full) {
          // crest leaf with a gem
          const cp = add2(p, mul2(dd, -r0 * 0.25));
          armEls.push(<path key="altc" d={`M${f1(cp[0] + nn[0] * r0 * 0.32)},${f1(cp[1] + nn[1] * r0 * 0.32)}L${f1(cp[0] - dd[0] * r0 * 0.55)},${f1(cp[1] - dd[1] * r0 * 0.55)}L${f1(cp[0] - nn[0] * r0 * 0.32)},${f1(cp[1] - nn[1] * r0 * 0.32)}Z`} fill={gold} stroke={ink} strokeWidth={sw * 0.6} strokeLinejoin="round" />);
          armEls.push(gemEl(add2(p, mul2(dd, r0 * 0.02)), r0 * 0.17, costume.jewel.gem ?? GEM.ruby, ink, sw * 0.4, 'altg'));
        }
      }
      if (costume.jewel?.bracelet) {
        const p = pr(v3.lerp(el, wr, 0.9)), dd = nrm2(sub2(wrS, elS)), nn = perp(dd);
        const rr = r0 * 0.55;
        for (const k of [0, 1]) {
          const q = add2(p, mul2(dd, -k * r0 * 0.34));
          armEls.push(strand(`M${f1(q[0] + nn[0] * rr)},${f1(q[1] + nn[1] * rr)}L${f1(q[0] - nn[0] * rr)},${f1(q[1] - nn[1] * rr)}`, r0 * 0.24, k ? GOLD.light : gold, ink, sw * 0.8, 'brl' + k));
        }
        if (full) armEls.push(<circle key="brg" cx={f1(p[0])} cy={f1(p[1])} r={(r0 * 0.1).toFixed(2)} fill={costume.jewel.gem ?? GEM.ruby} />);
      }
    }
    // ---- hand ----
    const ap = S === 'L' ? j.pose.armL : j.pose.armR;
    const shape: HandShape = ap.shape ?? 'relaxed';
    const hd = sub2(htS, wrS);
    const hl = Math.max(len2(hd), d.handL * 0.35);
    const ang = (Math.atan2(hd[1], hd[0]) * 180) / Math.PI;
    const flipY = (s * (v.c >= 0 ? 1 : -1) * (Math.abs(v.c) < 0.3 ? -1 : 1)) as number;
    const hw = d.handL * 0.95;
    if (lod === 'far') {
      armEls.push(
        <g key="hand" transform={`translate(${f1(wrS[0])},${f1(wrS[1])}) rotate(${f1(ang)}) scale(${f1(hl)},${f1(hw * flipY)})`}>
          <path d={HAND[shape]} fill={skin.base} stroke={ink} strokeWidth={sw / Math.sqrt(Math.max(hl * hw, 0.001))} strokeLinejoin="round" />
        </g>
      );
    } else {
      // illustrated hand with fingers (art/Hand): ~25 art units from wrist to fingertip
      const u = (d.handL * 0.92) / 25, foreshort = clamp(hl / d.handL, 0.55, 1);
      armEls.push(
        <g key="hand" transform={`translate(${f1(wrS[0])},${f1(wrS[1])}) rotate(${f1(ang)}) scale(${(u * foreshort).toFixed(4)},${(u * -flipY).toFixed(4)})`}>
          <ArtHand shape={ART_HAND[shape]} color={skin.base} s={1} lod={full ? 2 : 1} ink={sw / u} />
        </g>
      );
    }
    return { legZ, armZ, legEls, footEls, garEls, armEls, ankle, s };
  };
  const L = limbs('L'), Rr = limbs('R');
  for (const x of [L, Rr]) {
    if (longSkirt) {
      parts.push({ key: 'leg' + x.s, z: torsoZ - 2 + x.legZ * 0.01, el: <g>{x.legEls}</g> });
      parts.push({ key: 'foot' + x.s, z: torsoZ + 1.2 + x.legZ * 0.01, el: <g>{x.footEls}</g> });
    } else {
      parts.push({ key: 'leg' + x.s, z: x.legZ, el: <g>{x.legEls}{x.footEls}</g> });
      if (x.garEls.length) parts.push({ key: 'gar' + x.s, z: x.legZ + 0.05, el: <g>{x.garEls}</g> });
    }
    parts.push({ key: 'arm' + x.s, z: x.armZ, el: <g>{x.armEls}</g> });
  }

  // ===== lower garment body pieces =====
  if (!tiny) {
    if (lower.type === 'dhoti' || lower.type === 'loincloth' || (lower.type === 'robe' && !longSkirt)) {
      const wrap = band(0, 0.34, 3, 1.06, 0.6);
      const els: React.ReactNode[] = [<path key="wr" d={wrap.path} fill={lower.color} />];
      if (patL) els.push(<path key="wrp" d={wrap.path} fill={patL} />);
      els.push(<path key="wro" d={wrap.path} fill="none" stroke={ink} strokeWidth={sw} strokeLinejoin="round" />);
      // front pleats (kaccha fold) hanging between the knees
      const wf = lvAt(0.32);
      const fp = v3.add(wf.c, [b.waistD / 2 + 1.5, -1, 0]);
      const kn = v3.lerp(j.knee.L, j.knee.R, 0.5);
      const hem = v3.add(v3.lerp(kn, v3.lerp(j.ankle.L, j.ankle.R, 0.5), clamp((lower.length ?? 0.35) * 0.8, 0, 1)), [b.waistD / 2 + 2 + c.sway * -1, 0, 0]);
      const pleat = [v3.add(fp, [0, 0, 5]), v3.add(fp, [0, 0, -5]), v3.add(hem, [0, 0, -8]), v3.add(hem, [0, 0, 8])].map(pr);
      const pz = zz(v3.lerp(fp, hem, 0.5));
      {
        // front pleat (kaccha): fans out, ends in a zigzag hem with a trim band and a border stripe
        const [t1, t2, h1, h2] = pleat;
        const nZ = 5;
        let zig = '';
        for (let i = 1; i <= nZ; i++) {
          const u = i / nZ;
          const q: V2 = [lerp(h1[0], h2[0], u), lerp(h1[1], h2[1], u) + (i % 2 ? b.leg * 0.32 : 0)];
          zig += `L${f1(q[0])},${f1(q[1])}`;
        }
        const pd = `M${f1(t1[0])},${f1(t1[1])}L${f1(t2[0])},${f1(t2[1])}Q${f1(lerp(t2[0], h1[0], 0.5) - c.sway)},${f1(lerp(t2[1], h1[1], 0.5))} ${f1(h1[0])},${f1(h1[1])}${zig}Q${f1(lerp(t1[0], h2[0], 0.5) - c.sway)},${f1(lerp(t1[1], h2[1], 0.5))} ${f1(t1[0])},${f1(t1[1])}Z`;
        const pe: React.ReactNode[] = [<path key="pf" d={pd} fill={lower.color} />];
        if (patL) pe.push(<path key="pp" d={pd} fill={patL} />);
        if (lower.border && lod !== 'far') {
          pe.push(<path key="pz" d={`M${f1(h1[0])},${f1(h1[1])}${zig}`} fill="none" stroke={lower.border} strokeWidth={b.leg * 0.42} strokeLinejoin="round" />);
          const m1: V2 = [lerp(t1[0], t2[0], 0.75), lerp(t1[1], t2[1], 0.75)], m2: V2 = [lerp(h2[0], h1[0], 0.75), lerp(h2[1], h1[1], 0.75)];
          pe.push(<path key="ps" d={`M${f1(m1[0])},${f1(m1[1])}L${f1(m2[0])},${f1(m2[1])}`} stroke={lower.border} strokeWidth={b.leg * 0.32} />);
          if (full) pe.push(<path key="psg" d={`M${f1(m1[0])},${f1(m1[1])}L${f1(m2[0])},${f1(m2[1])}`} stroke={trim2} strokeWidth={b.leg * 0.08} />);
        }
        if (full) for (const u of [0.3, 0.5]) pe.push(<path key={'pfl' + u} d={`M${f1(lerp(t1[0], t2[0], u))},${f1(lerp(t1[1], t2[1], u) + 2)}L${f1(lerp(h2[0], h1[0], u) - c.sway * 0.5)},${f1(lerp(h2[1], h1[1], u) - 1)}`} stroke={lowShade} strokeWidth={sw * 0.8} strokeLinecap="round" />);
        pe.push(<path key="po" d={pd} fill="none" stroke={ink} strokeWidth={sw} strokeLinejoin="round" />);
        parts.push({ key: 'pleat', z: Math.max(pz, torsoZ + 0.3), el: <g>{pe}</g> });
      }
      if (false && full && lower.border) {
        const p1 = pr(v3.add(fp, [0.5, 0, 0])), p2 = pr(v3.add(hem, [0.5, 0, 0]));
        parts.push({ key: 'pleatB', z: Math.max(pz, torsoZ + 0.3) + 0.01, el: <path d={`M${f1(p1[0])},${f1(p1[1])}L${f1(p2[0])},${f1(p2[1])}`} stroke={lower.border} strokeWidth={b.leg * 0.35} /> });
      }
      parts.push({ key: 'wrap', z: torsoZ + 0.1, el: <g>{els}</g> });
    } else if (longSkirt) {
      const top = levelPts(0.34, 1.06, 0.6), hip = levelPts(0.12, 1.1, 1);
      const aL = pr(j.ankle.L), aR = pr(j.ankle.R), kL = pr(j.knee.L), kR = pr(j.knee.R);
      const xs = [aL[0], aR[0], kL[0], kR[0]];
      // seated-ness from how far the pelvis has dropped: the skirt then spreads over the lap and
      // the folded legs down to the floor instead of hanging to the ankles
      const sit = clamp((d.hipH * 0.62 - j.pelvis[1]) / (d.hipH * 0.35), 0, 1);
      const flare = b.leg * (1.6 + sit * 0.9);
      const minX = Math.min(...xs, hip.a[0], hip.b[0]) - flare * 0.3, maxX = Math.max(...xs, hip.a[0], hip.b[0]) + flare * 0.3;
      const floorY = pr([j.pelvis[0], 0, j.pelvis[2]])[1];
      const hemY = lerp(Math.max(aL[1], aR[1]) - d.ankleH * 0.6, Math.max(Math.max(aL[1], aR[1], kL[1], kR[1]) + b.leg * 0.35, floorY - b.leg * 0.2), sit);
      const kneeY = lerp((kL[1] + kR[1]) / 2, Math.min(kL[1], kR[1]) - b.leg * 0.6, sit);
      const sway = c.sway * 2;
      const lft = top.a[0] < top.b[0] ? top.a : top.b, rgt = top.a[0] < top.b[0] ? top.b : top.a;
      const hl = hip.a[0] < hip.b[0] ? hip.a : hip.b, hr = hip.a[0] < hip.b[0] ? hip.b : hip.a;
      const pts: V2[] = [lft, hl, [Math.min(minX + flare * 0.2, hl[0]), kneeY], [minX - flare * 0.15 - sway, hemY], [maxX + flare * 0.15 - sway, hemY], [Math.max(maxX - flare * 0.2, hr[0]), kneeY], hr, rgt];
      const skD = smoothClosed(pts, 0.3);
      const sk: React.ReactNode[] = [<path key="sk" d={skD} fill={lower.color} />];
      if (patL) sk.push(<path key="skp" d={skD} fill={patL} />);
      if (lod !== 'far') {
        const shade: V2[] = [[lerp(lft[0], rgt[0], 0.6), lft[1]], rgt, hr, [Math.max(maxX - flare * 0.2, hr[0]), kneeY], [maxX + flare * 0.15 - sway, hemY], [lerp(minX, maxX, 0.62) - sway, hemY]];
        sk.push(<path key="sks" d={smoothClosed(shade, 0.3)} fill={lowShade} opacity={0.55} />);
        const cx = (lft[0] + rgt[0]) / 2 + fsx * (rgt[0] - lft[0]) * 0.2;
        if (full) {
          // front pleats fanning from the navel tuck
          for (const k of [-1.5, -0.5, 0.5, 1.5]) sk.push(<path key={'pl' + k} d={`M${f1(cx + k * b.leg * 0.22)},${f1(lft[1] + 4)}Q${f1(cx + k * b.leg * 0.4)},${f1(kneeY)} ${f1(cx + k * b.leg * 0.75 - sway)},${f1(hemY - b.leg * 0.9)}`} fill="none" stroke={lowShade} strokeWidth={sw * 0.85} strokeLinecap="round" />);
        }
        if (lower.border) {
          const bw = b.leg * 0.95;
          const y = hemY - bw * 0.5;
          const xa = minX - flare * 0.15 - sway, xb = maxX + flare * 0.15 - sway;
          sk.push(<path key="skb" d={`M${f1(xa)},${f1(y)}L${f1(xb)},${f1(y)}`} stroke={lower.border} strokeWidth={bw} />);
          if (full) {
            sk.push(<path key="skg" d={`M${f1(xa)},${f1(y - bw * 0.5)}L${f1(xb)},${f1(y - bw * 0.5)}`} stroke={trim2} strokeWidth={bw * 0.1} strokeDasharray={`${f1(bw * 0.3)} ${f1(bw * 0.18)}`} />);
            sk.push(motifRow([[xa, y + bw * 0.05], [xb, y + bw * 0.05]], motif, mix(lower.border, '#FFF6DE', 0.55), bw * 0.85, bw * 0.6, 'skm'));
            // pleat fan border running up the front
            sk.push(<path key="skf" d={`M${f1(cx + b.leg * 0.95 - sway)},${f1(hemY - bw)}Q${f1(cx + b.leg * 0.45)},${f1(kneeY)} ${f1(cx + b.leg * 0.25)},${f1(lft[1] + 6)}`} fill="none" stroke={lower.border} strokeWidth={bw * 0.45} />);
          }
        }
      }
      sk.push(<path key="sko" d={skD} fill="none" stroke={ink} strokeWidth={sw} strokeLinejoin="round" />);
      parts.push({ key: 'skirt', z: torsoZ + 0.9, el: <g>{sk}</g> });
    }
  }

  // ===== belt / sash =====
  if (!tiny && costume.belt) {
    const w = lvAt(0.33);
    const pts: V2[] = [];
    let vis = 0;
    for (let i = 0; i <= 16; i++) {
      const th = (i / 16) * Math.PI * 2;
      const p: V3 = v3.add(w.c, [Math.cos(th) * (w.dd + 0.8), 0, Math.sin(th) * (w.w + 0.8)]);
      const nz = Math.cos(th) * v.s - Math.sin(th) * v.c;
      if (nz > -0.05) { pts.push(pr(p)); vis++; }
    }
    const els: React.ReactNode[] = [];
    const bwid = d.H * 0.026;
    const bcol = costume.belt.color;
    const bGold = costume.jewel?.gold ?? GOLD.base;
    // hanging sash ends (drawn first, under the belt): two tapered cloth tails with a trim hem and follow-through
    if (costume.belt.tail && lod !== 'far') {
      for (const [k, off] of [[0, 0.42], [1, 0.2]] as const) {
        const kk = v3.add(w.c, [w.dd + 0.5, 0, w.w * off]);
        const sw2 = c.sway * (k ? -3 : -4.5);
        const len = k ? 22 : 30;
        const top = pr(kk), mid = pr(floorP(v3.add(kk, [1 + sw2 * 0.4, -len * 0.5, 0.5]))), bot = pr(floorP(v3.add(kk, [2 + sw2, -len, 0])));
        const wd = bwid * (k ? 0.8 : 1);
        const nb = perp(nrm2(sub2(bot, top)));
        const a1 = add2(top, mul2(nb, wd * 0.5)), a2 = add2(top, mul2(nb, -wd * 0.5));
        const b1 = add2(bot, mul2(nb, wd * 0.75)), b2 = add2(bot, mul2(nb, -wd * 0.75));
        const m1 = add2(mid, mul2(nb, wd * 0.6)), m2 = add2(mid, mul2(nb, -wd * 0.6));
        const tip = add2(bot, mul2(nrm2(sub2(bot, mid)), wd * 0.5));
        const tail = `M${f1(a1[0])},${f1(a1[1])}Q${f1(m1[0])},${f1(m1[1])} ${f1(b1[0])},${f1(b1[1])}L${f1(tip[0])},${f1(tip[1])}L${f1(b2[0])},${f1(b2[1])}Q${f1(m2[0])},${f1(m2[1])} ${f1(a2[0])},${f1(a2[1])}Z`;
        els.push(<path key={'tl' + k} d={tail} fill={k ? shadeW(bcol, 0.15) : bcol} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />);
        if (full) {
          const h1 = add2(b1, mul2(sub2(m1, b1), 0.22)), h2 = add2(b2, mul2(sub2(m2, b2), 0.22));
          els.push(<path key={'th' + k} d={`M${f1(h1[0])},${f1(h1[1])}L${f1(h2[0])},${f1(h2[1])}`} stroke={bGold} strokeWidth={wd * 0.28} />);
          els.push(<path key={'tf' + k} d={`M${f1(top[0])},${f1(top[1])}Q${f1(mid[0])},${f1(mid[1])} ${f1(lerp(h1[0], h2[0], 0.5))},${f1(lerp(h1[1], h2[1], 0.5))}`} fill="none" stroke={shadeW(bcol, 0.3)} strokeWidth={sw * 0.7} />);
        }
      }
    }
    if (pts.length > 2) {
      const bd = smoothOpen(pts.sort((a, b2) => a[0] - b2[0]));
      els.push(strand(bd, bwid, bcol, ink, sw, 'belt'));
      if (full) els.push(<path key="beltg" d={bd} fill="none" stroke={bGold} strokeWidth={bwid * 0.18} strokeDasharray={`${f1(bwid * 0.5)} ${f1(bwid * 0.35)}`} />);
      // front medallion: gold disc with a gem
      if (v.s > 0.15 || Math.abs(v.c) < 0.85) {
        const fr = pr(v3.add(w.c, [w.dd + 1, 0, 0]));
        if (lod === 'full' || lod === 'mid') els.push(gemEl(fr, bwid * 0.5, costume.jewel?.gem ?? GEM.ruby, ink, sw * 0.7, 'bmed', bGold));
      }
    }
    parts.push({ key: 'belt', z: torsoZ + 1.0, el: <g>{els}</g> });
  }

  // ===== drapes =====
  const dr = costume.drape;
  if (!tiny && dr && dr.type !== 'none') {
    const shY = j.chest[1] - 1, chY = lvAt(0.66).c[1], waY = lvAt(0.33).c[1], hipY = lvAt(0.1).c[1];
    const fwd = b.chestD / 2 + (b.bust ?? 0) + 1.2;
    const sway = c.sway;
    // A drape is a flat cloth BAND, not a rope: offset both edges from a smooth centre line, widen
    // it towards the free end, finish the end square with a woven border block and a short fringe,
    // and run one fold line down the middle. Pattern fill clipped to the band at full detail.
    const lerp2 = (a: V2, b: V2, t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const resample = (p: V2[], n: number): V2[] => {
      const out: V2[] = [];
      for (let i = 0; i < n; i++) {
        const t = (i / (n - 1)) * (p.length - 1), k = Math.min(p.length - 2, Math.floor(t));
        const p0 = p[Math.max(0, k - 1)], p1 = p[k], p2 = p[k + 1], p3 = p[Math.min(p.length - 1, k + 2)], u = t - k;
        // Catmull-Rom so the band follows a smooth curve
        const cr = (a: number, b2: number, c2: number, d2: number) => 0.5 * (2 * b2 + (-a + c2) * u + (2 * a - 5 * b2 + 4 * c2 - d2) * u * u + (-a + 3 * b2 - 3 * c2 + d2) * u * u * u);
        out.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]);
      }
      return out;
    };
    let bandN = 0;
    const strip = (pts3: V3[], wcm: number, col: string, key: string, zb = 0, o: { w0?: number; w1?: number; end?: boolean; start?: boolean } = {}) => {
      pts3 = pts3.map(floorP);
      const c2 = resample(pts3.map(pr), 9);
      const z = pts3.reduce((sum, p) => sum + zz(p), 0) / pts3.length;
      const w0 = wcm * (o.w0 ?? 0.75), w1 = wcm * (o.w1 ?? 1.2);
      const Ls: V2[] = [], Rs: V2[] = [];
      c2.forEach((p, i) => {
        const a2 = c2[Math.max(0, i - 1)], b2 = c2[Math.min(c2.length - 1, i + 1)];
        let tx = b2[0] - a2[0], ty = b2[1] - a2[1];
        const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
        const w = (w0 + (w1 - w0) * (i / (c2.length - 1))) / 2;
        Ls.push([p[0] - ty * w, p[1] + tx * w]); Rs.push([p[0] + ty * w, p[1] - tx * w]);
      });
      const outline = smoothOpen(Ls, 0.5) + 'L' + smoothOpen([...Rs].reverse(), 0.5).slice(1) + 'Z';
      const id = `${uidS}bd${bandN++}`;
      const n = c2.length - 1, bc = dr.border ?? GOLD.base;
      const endBlock = (i0: number, i1: number) => `M${f1(Ls[i0][0])},${f1(Ls[i0][1])}L${f1(Rs[i0][0])},${f1(Rs[i0][1])}L${f1(lerp2(Rs[i0], Rs[i1], 1)[0])},${f1(Rs[i1][1])}L${f1(Ls[i1][0])},${f1(Ls[i1][1])}Z`;
      const fringe: React.ReactNode[] = [];
      if (o.end !== false && lod === 'full') {
        const A = Ls[n], B = Rs[n], dx = c2[n][0] - c2[n - 1][0], dy = c2[n][1] - c2[n - 1][1], dl = Math.hypot(dx, dy) || 1;
        for (let k = 0; k <= 6; k++) { const q = lerp2(A, B, (k + 0.5) / 7.2); fringe.push(<path key={k} d={`M${f1(q[0])},${f1(q[1])}l${f1((dx / dl) * wcm * 0.22)},${f1((dy / dl) * wcm * 0.22)}`} stroke={ink} strokeWidth={sw * 0.7} strokeLinecap="round" />); }
      }
      return {
        key, z: z + zb,
        el: (
          <g>
            <path d={outline} fill={col} />
            {(patD || lod === 'full') && <clipPath id={id}><path d={outline} /></clipPath>}
            <g clipPath={(patD || lod === 'full') ? `url(#${id})` : undefined}>
              {patD && <path d={outline} fill={patD} />}
              {/* shade on the far edge, highlight on the near edge */}
              {lod !== 'far' && <path d={smoothOpen(Rs, 0.5)} fill="none" stroke={dr.shade ?? shadeW(col, 0.28)} strokeWidth={wcm * 0.5} />}
              {lod === 'full' && <path d={smoothOpen(Ls, 0.5)} fill="none" stroke={bc} strokeWidth={Math.max(sw * 1.6, wcm * 0.12)} />}
              {lod === 'full' && <path d={smoothOpen(c2.slice(1, n - 1).map((p, i) => lerp2(p, Rs[i + 1], 0.12)), 0.5)} fill="none" stroke={shadeW(col, 0.38)} strokeWidth={sw * 0.75} strokeLinecap="round" />}
              {o.end !== false && <path d={endBlock(n - 1, n)} fill={bc} />}
              {o.end !== false && lod === 'full' && <path d={`M${f1(lerp2(Ls[n - 1], Ls[n], 0.5)[0])},${f1(lerp2(Ls[n - 1], Ls[n], 0.5)[1])}L${f1(lerp2(Rs[n - 1], Rs[n], 0.5)[0])},${f1(lerp2(Rs[n - 1], Rs[n], 0.5)[1])}`} stroke={col} strokeWidth={sw * 1.2} strokeDasharray={`${f1(sw * 1.5)} ${f1(sw * 1.2)}`} />}
            </g>
            {fringe}
            <path d={outline} fill="none" stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
          </g>
        ),
      };
    };
    const sh = d.shHalf;
    const tc = rad(j.pose.twistC);
    const rot = (f: number, u: number, l: number): V3 => v3.add([j.chest[0], 0, j.chest[2]], [f * Math.cos(tc) - l * Math.sin(tc), u, l * Math.cos(tc) + f * Math.sin(tc)]);
    if (dr.type === 'uttariya' || dr.type === 'shawl') {
      const w = dr.type === 'shawl' ? b.chestW * 0.42 : b.chestW * 0.22;
      for (const s of [1, -1]) {
        const p = [rot(0, shY + 2.5, s * sh * 0.75), rot(fwd * 0.75, chY + 2, s * sh * 0.7), rot(fwd + 0.5, waY, s * sh * 0.62), rot(fwd + 2 - sway * 3, hipY - 14, s * sh * 0.66)];
        parts.push(strip(p, w, dr.color, 'drF' + s, 0.4, { w0: 0.7, w1: 1.25 }));
      }
      const back = [rot(-2, shY + 2, sh * 0.8), rot(-b.chestD * 0.34, shY - 4, 0), rot(-2, shY + 2, -sh * 0.8)];
      parts.push(strip(back, w, dr.color, 'drB', 0, { w0: 1, w1: 1, end: false }));
    } else if (dr.type === 'sash') {
      const p = [rot(-1, shY + 2, sh * 0.8), rot(fwd, chY, sh * 0.1), rot(fwd - 1, waY + 2, -sh * 0.7)];
      parts.push(strip(p, b.chestW * 0.14, dr.color, 'sashF', 0.4, { w0: 1, w1: 1.1, end: false }));
      const bk = [rot(-1, shY + 2, sh * 0.8), rot(-b.chestD / 2 - 1, chY, sh * 0.1), rot(-b.chestD / 2, waY + 2, -sh * 0.7)];
      parts.push(strip(bk, b.chestW * 0.14, dr.color, 'sashB', 0, { w0: 1, w1: 1.1, end: false }));
    } else if (dr.type === 'pallu') {
      const front = [rot(fwd - 1, waY - 2, -b.waistW * 0.45), rot(fwd + 0.5, chY, b.chestW * 0.05), rot(fwd * 0.4, shY + 3, sh * 0.85)];
      parts.push(strip(front, b.chestW * 0.42, dr.color, 'palF', 0.45, { w0: 1.1, w1: 0.75, end: false }));
      const back = [rot(-2, shY + 4, sh * 0.85), rot(-b.chestD / 2 - 2, chY - 6, sh * 0.8), rot(-b.chestD / 2 - 4 - sway * 4, hipY - 18, sh * 0.75)];
      parts.push(strip(back, b.chestW * 0.4, dr.color, 'palB', -0.1, { w0: 0.8, w1: 1.35 }));
    }
  }

  // ===== necklace =====
  const nk = costume.jewel?.necklace;
  if (nk && nk !== 'none' && (lod === 'full' || lod === 'mid')) {
    const cen = v3.add(j.neck, v3.mul(j.upDir, -d.H * 0.035));
    const rw = b.neck * 1.9, rd = b.neck * 1.7;
    const pts: { p: V2; nz: number }[] = [];
    for (let i = 0; i <= 20; i++) {
      const th = -Math.PI / 2 + (i / 20) * Math.PI; // front half
      const sag = Math.cos(th) * (nk === 'hara' ? 7 : nk === 'rudraksha' ? 9 : 5);
      const tc = rad(j.pose.twistC);
      const f = Math.cos(th) * rd, l = Math.sin(th) * rw;
      const p: V3 = v3.add(cen, [f * Math.cos(tc) - l * Math.sin(tc), -sag, l * Math.cos(tc) + f * Math.sin(tc)]);
      const nz = Math.cos(th) * v.s - Math.sin(th) * v.c;
      pts.push({ p: pr(p), nz });
    }
    const vis = pts.filter((q) => q.nz > -0.1).map((q) => q.p);
    const gold = costume.jewel.gold ?? '#D9A93A';
    const els: React.ReactNode[] = [];
    if (vis.length > 2) {
      if (nk === 'rudraksha' || nk === 'beads') vis.forEach((q, i) => i % 2 === 0 && els.push(<circle key={i} cx={q[0]} cy={q[1]} r={b.neck * 0.22} fill={nk === 'rudraksha' ? '#6B3A22' : gold} stroke={ink} strokeWidth={sw * 0.4} />));
      else {
        const lvl = costume.jewel.level ?? (nk === 'hara' ? 3 : 2);
        const gm = costume.jewel.gem ?? GEM.emerald;
        const nd = smoothOpen(vis);
        // 1: thick collar (kanthi) with gem dots
        els.push(strand(nd, b.neck * 0.34, gold, ink, sw, 'n1'));
        if (full) vis.forEach((q, i) => i % 2 === 1 && els.push(<circle key={'nd' + i} cx={f1(q[0])} cy={f1(q[1])} r={(b.neck * 0.1).toFixed(2)} fill={i % 4 === 1 ? gm : GEM.ruby} />));
        // 2: longer hanging chain, dashed beads
        if (lvl >= 2) {
          const drop = b.neck * (nk === 'hara' ? 1.5 : 1.1);
          const v2 = vis.map((q, i) => { const u = i / Math.max(1, vis.length - 1); return [q[0], q[1] + drop * Math.sin(u * Math.PI) ** 1.4] as V2; });
          els.push(strand(smoothOpen(v2), b.neck * 0.16, GOLD.light, ink, sw * 0.6, 'n2', full ? `${f1(b.neck * 0.22)} ${f1(b.neck * 0.12)}` : undefined));
        }
        // 3: long mala to the chest
        if (lvl >= 3) {
          const drop = b.neck * 3.1;
          const v3_ = vis.map((q, i) => { const u = i / Math.max(1, vis.length - 1); return [q[0], q[1] + drop * Math.sin(u * Math.PI) ** 1.2] as V2; });
          els.push(strand(smoothOpen(v3_), b.neck * 0.13, gold, ink, sw * 0.5, 'n3'));
          if (full) v3_.forEach((q, i) => i % 3 === 0 && i > 0 && i < v3_.length - 1 && els.push(<circle key={'pb' + i} cx={f1(q[0])} cy={f1(q[1])} r={(b.neck * 0.12).toFixed(2)} fill={GEM.pearl} stroke={ink} strokeWidth={sw * 0.35} />));
        }
        const mid = pts[10];
        if (mid.nz > 0.1) {
          const py = mid.p[1] + b.neck * (lvl >= 2 ? (nk === 'hara' ? 1.9 : 1.5) : 0.7);
          const px = mid.p[0];
          // pendant: teardrop gold setting with a gem and a pearl drop
          els.push(<path key="pdS" d={`M${f1(px)},${f1(py - b.neck * 0.55)}Q${f1(px + b.neck * 0.6)},${f1(py)} ${f1(px)},${f1(py + b.neck * 0.7)}Q${f1(px - b.neck * 0.6)},${f1(py)} ${f1(px)},${f1(py - b.neck * 0.55)}Z`} fill={gold} stroke={ink} strokeWidth={sw * 0.7} />);
          els.push(gemEl([px, py], b.neck * 0.26, gm, ink, 0, 'pdG', gold));
          if (full) els.push(<circle key="pdP" cx={f1(px)} cy={f1(py + b.neck * 0.92)} r={(b.neck * 0.16).toFixed(2)} fill={GEM.pearl} stroke={ink} strokeWidth={sw * 0.4} />);
        }
      }
    }
    parts.push({ key: 'neckl', z: torsoZ + 1.3, el: <g>{els}</g> });
  }
  return parts;
};
