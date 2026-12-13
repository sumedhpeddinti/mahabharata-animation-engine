/**
 * Faces. Head space: skull centre is (0, 0), chin is about y=+62, crown of the skull y=-62, facing is +x.
 * Every feature is interpolated between hand-set front, three-quarter and side layouts, so a head can turn smoothly.
 */
import React from 'react';
import { INK, lite, mix, shade, P } from './theme';
import { clamp, closed, lerp, lerpV, open, tube, v } from './math';
import type { CharacterDesign, CostumeSpec, Expression, V2 } from './types';
import { HeadwearArt } from './Headwear';

type XY = [number, number];
// 0 top, 1-2 forehead, 3 brow, 4 bridge, 5 nose tip, 6 under nose, 7 upper lip, 8 mouth, 9 lower lip, 10 crease, 11 chin, 12 under chin, 13-14 jaw, 15 below ear, 16-17 back of skull
const HUMAN: [XY[], XY[], XY[]] = [
  [[0, -62], [30, -54], [44, -35], [48, -14], [48, -4], [47.5, 7], [46, 14], [44, 22], [41.5, 29], [38, 36], [33, 43], [15, 60], [0, 63.5], [-15, 60], [-37, 38], [-47, 8], [-48, -16], [-33, -52]],
  [[-2, -62], [25, -55], [39, -36], [42.5, -17], [39, -5], [42, 7], [42, 15], [39.5, 23], [37.5, 29], [36, 35], [33, 43], [23, 59], [9, 63], [-10, 54], [-32, 35], [-46, 8], [-50, -16], [-38, -50]],
  [[-5, -62], [22, -54], [37, -36], [40.5, -17], [37.5, -6], [50, 10], [42, 17], [44.5, 24], [40.5, 29], [43.5, 35], [37.5, 42], [35, 58], [19, 61], [-3, 51], [-20, 33], [-41, 10], [-54, -14], [-43, -46]],
];
const VANARA: [XY[], XY[], XY[]] = [
  [[0, -58], [30, -51], [46, -33], [51, -13], [52, -2], [52, 10], [51, 18], [48, 28], [44, 36], [39, 43], [32, 50], [16, 61], [0, 64], [-16, 61], [-42, 40], [-52, 10], [-51, -13], [-32, -50]],
  [[-2, -59], [26, -52], [41, -35], [45, -18], [43, -5], [50, 8], [54, 16], [56, 26], [54, 33], [52, 40], [46, 47], [33, 60], [15, 63], [-8, 56], [-34, 38], [-49, 10], [-51, -14], [-38, -48]],
  [[-5, -59], [22, -52], [38, -36], [43, -19], [42, -5], [57, 6], [63, 14], [66, 25], [61, 32], [61, 40], [52, 47], [39, 59], [21, 62], [-3, 53], [-22, 36], [-43, 11], [-54, -13], [-43, -45]],
];
const blend3 = (yaw: number) => {
  const a = clamp(yaw / 42), b = clamp((yaw - 42) / 46);
  return (f: number, t: number, s: number) => (yaw <= 42 ? lerp(f, t, a) : lerp(t, s, b));
};

export type HeadProps = {
  d: CharacterDesign; cs: CostumeSpec; yaw: number; e: Expression; blink: number; mouth: number; lod: 0 | 1 | 2;
  col: (c: string) => string; light: 1 | -1; uid: string; lag: V2; crown?: boolean; plain?: boolean;
};

const contour = (d: CharacterDesign, yaw: number): V2[] => {
  const S = d.species === 'vanara' || d.species === 'bear' ? VANARA : HUMAN;
  const q = blend3(yaw);
  return S[0].map((_, i) => {
    let x = q(S[0][i][0], S[1][i][0], S[2][i][0]), y = q(S[0][i][1], S[1][i][1], S[2][i][1]);
    if (i >= 9 && i <= 14) { x = lerp(x, x * d.face.jaw, 1); y = y > 30 ? 30 + (y - 30) * d.face.chin : y; }
    return v(x, y);
  });
};

/** hair and other masses that sit behind the body */
export const HeadBack: React.FC<HeadProps> = ({ d, cs, yaw, col, lag }) => {
  const q = blend3(yaw), h = col(d.hairColor), w = 2.5 / d.body.head;
  const facingAway = yaw > 100;
  if (facingAway) return null;
  const sx = lag.x * 1.6, sy = lag.y * 0.8;
  if (cs.headwear === 'veil') {
    const cl = shade(col(cs.headColor ?? cs.sash), 0.16), pts = [v(q(-44, -40, -30), -40), v(q(-62, -62, -62), 0), v(q(-66, -72, -78) + sx * 0.4, 60), v(q(-70, -80, -92) + sx, 116 + sy), v(q(-30, -44, -56) + sx, 126 + sy), v(q(0, -10, -26) + sx * 0.7, 116), v(q(34, 12, -8) + sx * 0.7, 124 + sy), v(q(70, 34, 4) + sx * 0.6, 112), v(q(64, 40, 6), 50), v(q(60, 40, 6), 0), v(q(44, 34, 6), -40)];
    return <g><path d={closed(pts, 0.18)} fill={cl} stroke={INK} strokeWidth={w} strokeLinejoin="round" /><path d={open(pts.slice(3, 8).map((p) => v(p.x, p.y - 7)), 0.18)} fill="none" stroke={col(cs.trim)} strokeWidth={w * 2} /></g>;
  }
  if (cs.hair === 'long') {
    const pts = [v(q(-46, -44, -34), -20), v(q(-56, -56, -56), 24), v(q(-58, -60, -64) + sx * 0.5, 62 + sy), v(q(-48, -56, -62) + sx, 88 + sy), v(q(-24, -30, -38) + sx * 0.8, 84 + sy), v(q(0, -4, -14) + sx * 0.4, 70), v(q(24, 14, -4) + sx * 0.6, 84 + sy), v(q(48, 30, 2) + sx * 0.6, 86 + sy), v(q(58, 36, 2), 58), v(q(54, 34, 2), 20), v(q(44, 30, 4), -20)];
    return <path d={closed(pts, 0.19)} fill={h} stroke={INK} strokeWidth={w} strokeLinejoin="round" />;
  }
  if (cs.hair === 'loose') {
    const pts = [v(q(-46, -44, -34), -24), v(q(-60, -60, -58), 20), v(q(-62, -68, -74) + sx * 0.4, 70), v(q(-66, -78, -88) + sx, 130 + sy), v(q(-54, -74, -86) + sx * 1.6, 178 + sy), v(q(-30, -46, -56) + sx * 1.3, 168 + sy), v(q(0, -22, -34) + sx, 150), v(q(30, 4, -16) + sx, 168 + sy), v(q(54, 22, -6) + sx * 0.8, 150), v(q(60, 34, 0), 80), v(q(58, 36, 2), 20), v(q(44, 30, 4), -24)];
    return (
      <g>
        <path d={closed(pts, 0.19)} fill={h} stroke={INK} strokeWidth={w} strokeLinejoin="round" />
        <path d={`M${q(-50, -54, -54)} 30Q${q(-56, -66, -74) + sx * 0.5} 90 ${q(-52, -66, -76) + sx} 150M${q(-42, -46, -44)} 40Q${q(-42, -54, -62) + sx * 0.5} 100 ${q(-38, -54, -64) + sx} 152`} fill="none" stroke={lite(h, 0.22)} strokeWidth={w * 0.7} strokeLinecap="round" />
      </g>
    );
  }
  if (cs.hair === 'bun') {
    const bx = q(0, -44, -64), by = q(-30, -4, -2);
    return (
      <g>
        <circle cx={bx} cy={by} r={q(40, 25, 24)} fill={h} stroke={INK} strokeWidth={w} />
        {cs.jewellery > 1 && yaw > 20 && Array.from({ length: 7 }, (_, i) => { const a = 1.7 + i * 0.5; return <circle key={i} cx={bx + Math.cos(a) * 26} cy={by + Math.sin(a) * 26} r={6} fill={col('#FFF6E2')} stroke={INK} strokeWidth={w * 0.45} />; })}
      </g>
    );
  }
  if (cs.hair === 'braid') {
    const x0 = q(-36, -44, -52);
    const tb = tube([v(x0 + 8, 10), v(x0 - 6, 40), v(x0 - 10 + sx * 0.5, 90), v(x0 - 4 + sx, 140 + sy), v(x0 - 6 + sx * 1.7, 196 + sy)], [17, 15, 13, 11, 6]);
    return (
      <g>
        <path d={tb.outline} fill={h} stroke={INK} strokeWidth={w} />
        {[0.2, 0.34, 0.48, 0.62, 0.76].map((k) => { const a = tb.at(k); return <path key={k} transform={`translate(${a.p.x},${a.p.y}) rotate(${a.ang})`} d={`M-6 ${-a.w}Q6 0 -6 ${a.w}`} stroke={lite(h, 0.25)} strokeWidth={w * 0.7} fill="none" />; })}
        {[0.26, 0.55, 0.84].map((k) => { const a = tb.at(k); return <circle key={'f' + k} cx={a.p.x} cy={a.p.y} r={7} fill={col(k === 0.84 ? cs.trim : '#FFF6E2')} stroke={INK} strokeWidth={w * 0.45} />; })}
      </g>
    );
  }
  return null;
};

const Eye: React.FC<{ x: number; y: number; sx: number; s: number; o: number; e: Expression; d: CharacterDesign; col: (c: string) => string; skin: string; id: string; lod: number; plain?: boolean }> = ({ x, y, sx, s, o, e, d, col, skin, id, lod, plain }) => {
  const T = d.face.eyeTilt * 0.5;
  const uy = lerp(5.5, -11.5, o), ly = 8 - e.low * 5;
  const O: XY = [-14, 1 + T], I: XY = [12.5, 3.2 - T * 0.4];
  const up = `M${O[0]} ${O[1]}C-9 ${uy + T} 4 ${uy * 1.12} ${I[0]} ${I[1]}`;
  const shape = `${up}C6 ${ly} -7 ${ly + 0.5} ${O[0]} ${O[1]}Z`;
  const lx = e.lookX * 4.6 * Math.sign(sx), open_ = o > 0.12;
  return (
    <g transform={`translate(${x},${y}) scale(${sx * s},${s})`}>
      {lod > 0 && <path d={`M-13 ${-4 + T}C-9 ${uy - 5} 5 ${uy * 1.1 - 5.5} 12 -2`} fill="none" stroke={shade(skin, 0.36)} strokeWidth={1.5} strokeLinecap="round" opacity={clamp(o * 1.6)} />}
      {open_ ? (
        <>
          {lod > 0 && !plain && <clipPath id={id}><path d={shape} /></clipPath>}
          <path d={shape} fill={col('#FFF9EC')} />
          <g clipPath={lod > 0 && !plain ? `url(#${id})` : undefined}>
            <circle cx={0.4 + lx} cy={-0.6 + e.lookY * 3} r={plain ? 4.8 : 6.9} fill={col(d.face.iris)} />
            <circle cx={0.4 + lx} cy={-0.6 + e.lookY * 3} r={3.4} fill="#120808" />
            {lod > 0 && <path d={`M${O[0]} ${O[1]}C-9 ${uy + T} 4 ${uy * 1.12} ${I[0]} ${I[1]}C4 ${uy * 1.12 + 5} -9 ${uy + T + 5} ${O[0]} ${O[1]}`} fill="#5b3a44" opacity={0.28} />}
            {lod > 0 && <circle cx={2.8 + lx} cy={-3.2 + e.lookY * 3} r={1.9} fill="#fff" />}
          </g>
        </>
      ) : <path d={shape} fill={shade(skin, 0.14)} />}
      <path d={`M${I[0] + 0.5} ${I[1] + 0.6}C4 ${uy * 1.12 - 1.4} -9 ${uy + T - 1.6} ${O[0] - (d.face.kohl ? 6.5 : 3)} ${O[1] - (d.face.kohl ? 3.6 : 1.4)}C-12 ${uy + T + 3.2} 2 ${uy * 1.1 + 2.2} ${I[0] + 0.5} ${I[1] + 0.6}Z`} fill="#1A0D0B" stroke="#1A0D0B" strokeWidth={d.face.kohl ? 1.5 : 1} strokeLinejoin="round" />
      <path d={`M${I[0]} ${I[1]}C6 ${ly} -7 ${ly + 0.5} ${O[0]} ${O[1]}`} fill="none" stroke="#1A0D0B" strokeWidth={d.face.kohl ? 1.9 : 1.2} strokeLinecap="round" />
    </g>
  );
};

const Brow: React.FC<{ x: number; y: number; sx: number; e: Expression; d: CharacterDesign; c: string }> = ({ x, y, sx, e, d, c }) => {
  const w = 3.1 * d.face.brow, bi = -e.browIn + d.face.browTilt * 0.5, bo = -e.browOut - d.face.browTilt * 0.4;
  const iy = clamp(bi, -11, 11), oy = clamp(bo, -9, 8), m = (iy + oy) / 2 - 5;
  return <path transform={`translate(${x},${y}) scale(${sx},1)`} d={`M13 ${iy - w * 0.3}C6 ${m - w} -8 ${m - w} -19 ${oy + 2}C-8 ${m + w * 0.4} 5 ${m + w * 0.9} 13 ${iy + w}Q15 ${iy} 13 ${iy - w * 0.3}Z`} fill={c} />;
};

export const Head: React.FC<HeadProps> = ({ d, cs, yaw, e, blink, mouth, lod, col, light, uid, lag, crown = true, plain }) => {
  const q = blend3(yaw), ape = d.species === 'vanara' || d.species === 'bear';
  const F = d.face, skin = col(d.skin), base = ape ? col(d.fur!) : skin, hair = col(d.hairColor), W = 2.5 / d.body.head;
  const C = contour(d, yaw), face = closed(C, 0.168);
  const sh = shade(base, 0.2), feature = shade(skin, 0.5);
  const art = crown && <HeadwearArt kind={cs.headwear} yaw={yaw} col={col} trim={cs.trim} cloth={cs.headColor ?? cs.sash} hair={d.hairColor} own={cs.headColor} lod={lod} w={W} lag={lag} metal={cs.metal} />;
  // ---------- seen from behind ----------
  if (yaw > 100) {
    const cap = closed([v(0, -64), v(34, -54), v(51, -22), v(48, 14), v(34, 44), v(0, 52), v(-34, 44), v(-48, 14), v(-51, -22), v(-34, -54)]);
    return (
      <g>
        {[-1, 1].map((s) => <ellipse key={s} cx={50 * s} cy={2} rx={ape ? 13 : 7} ry={ape ? 14 : 11} fill={ape ? base : skin} stroke={INK} strokeWidth={W} />)}
        <path d={cap} fill={ape ? base : hair} stroke={INK} strokeWidth={W} />
        {cs.hair === 'long' && <path d="M-50 -10Q-60 60 -44 90Q-22 76 0 92Q22 76 44 90Q60 60 50 -10Z" fill={hair} stroke={INK} strokeWidth={W} strokeLinejoin="round" />}
        {cs.hair === 'loose' && <path d={`M-50 -10Q-70 90 ${-50 + lag.x} 176Q-20 156 ${lag.x} 182Q24 156 ${50 + lag.x} 176Q70 90 50 -10Z`} fill={hair} stroke={INK} strokeWidth={W} strokeLinejoin="round" />}
        {cs.hair === 'bun' && <circle cx={0} cy={18} r={28} fill={hair} stroke={lite(hair, 0.3)} strokeWidth={W * 0.8} />}
        {cs.hair === 'braid' && <path d={`M-15 20Q-18 110 ${-6 + lag.x} 200Q${8 + lag.x} 200 15 20Z`} fill={hair} stroke={INK} strokeWidth={W} />}
        <path d="M-22 -40Q-32 0 -22 38M0 -46V44M22 -40Q32 0 22 38" stroke={lite(ape ? base : hair, 0.18)} strokeWidth={W * 0.6} fill="none" strokeLinecap="round" />
        {cs.blindfold && <><path d="M-51 -16Q0 -8 51 -16L50 6Q0 14 -50 6Z" fill={col(cs.blindfold)} stroke={INK} strokeWidth={W} /><path d={`M0 -4Q-12 22 ${-8 + lag.x} 48L${lag.x} 46Q-2 22 6 0ZM0 -4Q6 24 ${12 + lag.x} 50L${18 + lag.x} 46Q12 22 6 -4Z`} fill={col(cs.blindfold)} stroke={INK} strokeWidth={W * 0.7} /><circle cy={-4} r={8} fill={col(cs.blindfold)} stroke={INK} strokeWidth={W * 0.7} /></>}
        {art}
      </g>
    );
  }
  // ---------- layout ----------
  const ey = -3, nx = q(-21.5, -4, 20), fx = q(21.5, 26.5, 39), fs = q(1, 0.7, 0.01), ns = q(1, 1, 0.82);
  const es = F.eye * (ape ? 0.92 : 1), o = clamp(e.eye * (1 - blink), 0, 1.3);
  const mx = q(0, ape ? 25 : 18.5, ape ? 49 : 35), my = ape ? 38 : 33.5;
  const earX = q(-49, -35, -11), earY = ape ? -4 : 4;
  const jaw = clamp(Math.max(e.open, mouth * 0.62)), mw = 13 * e.width * (ape ? 1.3 : 1) * lerp(1, 0.84, mouth * 0.6), mL = mw * q(1, 1, 0.92), mR = mw * q(1, 0.72, 0.36);
  const cy = -e.curve * 4.6, op = jaw * 15, lips = mix(skin, '#8E2230', ape ? 0.16 : d.female ? 0.6 : 0.36);
  const L = v(mx - mL, my + cy), R = v(mx + mR, my + cy * q(1, 0.9, 0.5));
  const uL = 4.2 * F.lips, lL = 6.2 * F.lips;
  const tip = v(q(0, 27.5, 44), q(13.5, 12, 11)), noseO = clamp((84 - yaw) / 22);
  const sideStrip = light === 1 ? [...C.slice(1, 12).map((p) => p), ...C.slice(1, 12).reverse().map((p, i) => v(p.x - 11 - Math.sin((i / 10) * Math.PI) * 5, p.y - (i < 3 ? 6 : 0)))] : [...C.slice(12, 17), ...C.slice(12, 17).reverse().map((p) => v(p.x + 15, p.y - 5))];
  const hairline: V2[] = d.female
    ? [v(q(-44, -31, -8), 2), v(q(-40, -30, -2), -18), v(q(-24, -14, 10), -34), v(q(0, 12, 26), -47), v(q(24, 31, 35), -35), v(q(40, 40, 38), -21)]
    : [v(q(-45, -32, -9), q(8, 12, 12)), v(q(-41, -27, -2), -10), v(q(-32, -20, 4), -32), v(q(0, 10, 22), -42), v(q(32, 33, 34), -34), v(q(41, 39.5, 37), -21)];
  const puff = cs.hair === 'bald' ? 1 : 1.075;
  const back = [v(q(46, 43.5, 41), -22), ...[C[2], C[1], C[0], C[17], C[16]].map((p) => v(p.x * puff, p.y * puff)), v(q(-50, -50, -46), q(2, 18, 26)), v(q(-47, -42, -33), q(8, 30, 44)), v(q(-45, -36, -20), q(10, 26, 34))];
  const cap = open(hairline, 0.17) + open(back, 0.17, 'L') + 'Z';
  const ear = (x: number, far?: boolean) => (ape ? (
    <g>
      <ellipse cx={x} cy={earY} rx={far ? 12 : 15} ry={17} fill={base} stroke={INK} strokeWidth={W} />
      <ellipse cx={x + (far ? -1 : 1)} cy={earY + 1} rx={far ? 6 : 8.5} ry={10} fill={mix(skin, '#C0604A', 0.2)} />
    </g>
  ) : (
    <g>
      <path d={`M${x} ${earY - 12}C${x - 11} ${earY - 17} ${x - 13} ${earY + 2} ${x - 5} ${earY + 10}C${x - 2} ${earY + 15} ${x + 4} ${earY + 12} ${x + 4} ${earY + 4}Z`} transform={far ? `translate(${2 * x},0) scale(-1,1)` : undefined} fill={skin} stroke={INK} strokeWidth={W} strokeLinejoin="round" />
      {lod > 0 && !far && <path d={`M${x - 1} ${earY - 8}C${x - 7} ${earY - 9} ${x - 7} ${earY} ${x - 3} ${earY + 4}`} fill="none" stroke={feature} strokeWidth={W * 0.45} strokeLinecap="round" />}
    </g>
  ));
  const gold = col(P.gold.base);
  const earring = (x: number) => cs.jewellery > 0 && (
    <g transform={`translate(${x - 1},${earY + (ape ? 18 : 13)}) rotate(${lag.x * -1.2})`}>
      {cs.jewellery > 1 ? <><circle cy={6} r={7.5} fill={gold} stroke={INK} strokeWidth={W * 0.5} /><circle cy={6} r={2.8} fill={col(cs.trim === P.gold.base ? '#C0392B' : cs.trim)} /><path d="M-4 14L0 23L4 14Z" fill={gold} stroke={INK} strokeWidth={W * 0.45} strokeLinejoin="round" /></> : <circle cy={4} r={5} fill="none" stroke={gold} strokeWidth={W * 0.7} />}
    </g>
  );
  const maskX = (f: number, t: number, s: number) => q(f, t, s);
  return (
    <g strokeLinejoin="round">
      {yaw < 24 && ear(q(49, 34, 34), true)}
      {yaw < 20 && earring(50)}
      {ape && <path d={`M${q(-44, -42, -36)} -20L${q(-62, -58, -52)} -6L${q(-52, -50, -44)} 4L${q(-66, -62, -56)} 20L${q(-52, -48, -42)} 26L${q(-58, -54, -44)} 46L${q(-30, -24, -14)} 50Z`} fill={base} stroke={INK} strokeWidth={W} />}
      {ape && yaw < 36 && <path d="M44 -20L62 -6L52 4L66 20L52 26L58 46L30 50Z" fill={base} stroke={INK} strokeWidth={W} opacity={clamp((36 - yaw) / 12)} />}
      <path d={face} fill={base} stroke={INK} strokeWidth={W} />
      <clipPath id={uid + 'f'}><path d={face} /></clipPath>
      <g clipPath={plain ? undefined : `url(#${uid}f)`}>
        {ape && <path d={closed([v(maskX(0, 17, 33), -24), v(maskX(22, 33, 43), -31), v(maskX(40, 48, 50), -18), v(maskX(38, 50, 56), 2), v(maskX(43, 62, 74), 22), v(maskX(32, 48, 62), 52), v(maskX(0, 18, 34), 60), v(maskX(-32, -12, 12), 50), v(maskX(-43, -18, 10), 24), v(maskX(-37, -22, 6), 2), v(maskX(-40, -22, 4), -18), v(maskX(-22, -6, 16), -31)])} fill={skin} />}
        {!plain && <path d={closed(sideStrip, 0.14)} fill={ape ? shade(base, 0.22) : sh} opacity={ape ? 0.45 : 1} />}
        {ape && <ellipse cx={mx} cy={my - 5} rx={q(27, 25, 20)} ry={20} fill={lite(skin, 0.3)} />}
        {d.female && !plain && <ellipse cx={nx - 4} cy={17} rx={9} ry={5.5} fill={mix(skin, '#D8503F', 0.34)} opacity={0.6} />}
        {d.female && !plain && yaw < 60 && <ellipse cx={fx + 2} cy={17} rx={7 * fs} ry={5.5} fill={mix(skin, '#D8503F', 0.34)} opacity={0.6} />}
      </g>
      {F.beard && (() => {
        const tipY = F.beard === 'long' ? 138 : 78, sx = lag.x * 0.9;
        const pts = [v(q(-46, -34, -14), 6), v(q(-46, -38, -22), 34), v(q(-34, -26, -12) + sx * 0.3, F.beard === 'long' ? 84 : 62), v(q(0, 10, 18) + sx, tipY), v(q(34, 32, 38) + sx * 0.3, F.beard === 'long' ? 82 : 62), v(q(46, 38, 42), 36), v(q(45, 39, 42), q(6, 24, 30)), v(q(32, 32, 41), 28), v(q(14, 27, 40), 43), v(mx, 46), v(q(-14, 6, 24), 43), v(q(-30, -10, 10), 26)];
        return <><path d={closed(pts, 0.17)} fill={hair} stroke={INK} strokeWidth={W} />{lod > 0 && F.beard === 'long' && <path d={`M${mx - 14} 58Q${mx - 12} 84 ${mx - 5 + sx * 0.6} 112M${mx + 2} 56Q${mx + 2} 88 ${mx + sx * 0.7} 122M${mx + 16} 56Q${mx + 13} 82 ${mx + 7 + sx * 0.6} 106`} stroke={shade(hair, 0.22)} strokeWidth={W * 0.5} fill="none" strokeLinecap="round" />}</>;
      })()}
      {/* nose */}
      {ape ? (
        <g transform={`translate(${q(0, 31, 54)},15) scale(${q(1, 0.9, 0.6)},1)`}>
          <path d="M-12 1Q-10 -8 0 -7Q10 -8 12 1Q8 8 0 5Q-8 8 -12 1Z" fill={shade(skin, 0.42)} stroke={INK} strokeWidth={W * 0.5} />
          <circle cx={-5} cy={2} r={1.8} fill={INK} /><circle cx={5} cy={2} r={1.8} fill={INK} />
        </g>
      ) : (
        <g opacity={noseO} fill="none" stroke={feature} strokeLinecap="round" strokeWidth={W * 0.62}>
          <path d={`M${q(5, 21, 38)} ${q(-6, -9, -6)}Q${q(5.5, 22.5, 42)} 4 ${tip.x + q(5, 1.5, 0) * F.nose} ${tip.y - 1}`} opacity={q(0.35, 1, 1)} strokeWidth={W * 0.5} />
          <path d={`M${tip.x + q(6.5, 1.5, 0) * F.nose} ${tip.y - 1}Q${tip.x + q(4, 0, 0)} ${tip.y + 5.5} ${tip.x - q(0, 5, 5)} ${tip.y + 4.4}Q${tip.x - q(5, 11, 11) * F.nose} ${tip.y + 5} ${tip.x - q(6.5, 12.5, 12) * F.nose} ${tip.y - 0.5}`} />
        </g>
      )}
      {!ape && yaw > 66 && <path d="M42 14Q36 17 34 11" fill="none" stroke={feature} strokeWidth={W * 0.6} strokeLinecap="round" opacity={clamp((yaw - 66) / 14)} />}
      {/* mouth */}
      {jaw > 0.06 ? (
        <g>
          <path d={`M${L.x} ${L.y}Q${mx} ${my - 3 - e.curve * 0.5} ${R.x} ${R.y}Q${mx + mR * 0.6} ${my + op + 3} ${mx} ${my + op + 2}Q${mx - mL * 0.7} ${my + op + 3} ${L.x} ${L.y}Z`} fill="#4A1218" stroke={INK} strokeWidth={W * 0.4} />
          <path d={`M${lerp(L.x, mx, 0.22)} ${my + cy * 0.6 - 0.8}Q${mx} ${my - 2} ${lerp(R.x, mx, 0.22)} ${my + cy * 0.6 - 0.8}L${lerp(R.x, mx, 0.34)} ${my + Math.min(3.6, op * 0.4)}Q${mx} ${my + Math.min(4.4, op * 0.5)} ${lerp(L.x, mx, 0.34)} ${my + Math.min(3.6, op * 0.4)}Z`} fill={col('#FFF8EA')} />
          {op > 5 && <ellipse cx={mx} cy={my + op - 0.5} rx={mw * 0.45} ry={op * 0.22} fill="#C4585A" />}
          <path d={`M${L.x} ${L.y}Q${mx - 3} ${my - uL - 2.4} ${mx} ${my - uL}Q${mx + 3} ${my - uL - 2.4} ${R.x} ${R.y}Q${mx} ${my - 3.4} ${L.x} ${L.y}Z`} fill={lips} />
          <path d={`M${L.x + 2} ${L.y + op * 0.4}Q${mx} ${my + op * 1.06 + 2} ${R.x - 1} ${R.y + op * 0.4}Q${mx} ${my + op + lL + 4} ${L.x + 2} ${L.y + op * 0.4}Z`} fill={lips} />
        </g>
      ) : (
        <g>
          {!ape && <path d={`M${L.x + 1} ${L.y}Q${mx - 4} ${my - uL - 1.6} ${mx} ${my - uL + 0.8}Q${mx + 4 * q(1, 0.8, 0.5)} ${my - uL - 1.6} ${R.x} ${R.y}Q${mx} ${my + lL * 1.9} ${L.x + 1} ${L.y}Z`} fill={lips} />}
          <path d={`M${L.x} ${L.y}Q${lerp(L.x, mx, 0.6)} ${my + 1.6 + e.curve} ${mx} ${my + 0.9}Q${lerp(R.x, mx, 0.6)} ${my + 1.6 + e.curve} ${R.x} ${R.y}`} fill="none" stroke={INK} strokeWidth={W * 0.6} strokeLinecap="round" />
        </g>
      )}
      {F.fangs && [-1, 1].map((s) => <path key={s} d={`M${mx + s * mL * 0.6 - 2} ${my + 1}L${mx + s * mL * 0.6} ${my + 8}L${mx + s * mL * 0.6 + 2} ${my + 1}Z`} fill={col('#FFF8EA')} stroke={INK} strokeWidth={W * 0.25} opacity={s > 0 ? q(1, 0.9, 0) : 1} />)}
      {F.moustache && (() => {
        const k = F.moustache === 'thin' ? 0.6 : 1, y0 = my - 8.5, r = q(1, 0.74, 0.3), up = F.moustache === 'royal' ? -11 : F.moustache === 'full' ? 7 : 2, ln = F.moustache === 'royal' ? 27 : 19;
        return <path d={`M${mx} ${y0 - 2}Q${mx + 9 * r} ${y0 - 6 * k} ${mx + 18 * r} ${y0 + 2}Q${mx + (ln - 3) * r} ${y0 + 3} ${mx + ln * r} ${y0 + up}Q${mx + ln * r} ${y0 + 9 * k} ${mx + 13 * r} ${y0 + 7 * k}Q${mx + 5 * r} ${y0 + 5 * k} ${mx} ${y0 + 2}Q${mx - 5} ${y0 + 5 * k} ${mx - 13} ${y0 + 7 * k}Q${mx - ln} ${y0 + 9 * k} ${mx - ln} ${y0 + up}Q${mx - ln + 3} ${y0 + 3} ${mx - 18} ${y0 + 2}Q${mx - 9} ${y0 - 6 * k} ${mx} ${y0 - 2}Z`} fill={hair} stroke={INK} strokeWidth={W * 0.3} />;
      })()}
      {/* eyes */}
      <Eye x={nx} y={ey} sx={ns} s={es} o={o} e={e} d={d} col={col} skin={skin} id={uid + 'n'} lod={lod} plain={plain} />
      {yaw < 74 && <Eye x={fx} y={ey} sx={-fs} s={es} o={o} e={e} d={d} col={col} skin={skin} id={uid + 'e'} lod={lod} plain={plain} />}
      <Brow x={nx} y={ey - 17 * es - 2} sx={ns} e={e} d={d} c={ape ? shade(base, 0.5) : F.age ? hair : '#1F1210'} />
      {yaw < 76 && <Brow x={fx} y={ey - 17 * es - 2} sx={-fs} e={e} d={d} c={ape ? shade(base, 0.5) : F.age ? hair : '#1F1210'} />}
      {e.tear > 0.02 && <path d={`M${nx - 7} ${ey + 9}q-4 ${10 * e.tear} -2 ${21 * e.tear}q3 4 5 0q1 -${10 * e.tear} -3 -${21 * e.tear}Z`} fill="#D8F0F4" stroke="#7FB6C4" strokeWidth={1} opacity={Math.min(1, e.tear * 2)} />}
      {F.age !== undefined && F.age > 0.4 && lod > 0 && <path d={`M${nx - 16} 14Q${nx - 12} 20 ${nx - 4} 19M${q(-16, 2, 24)} -33Q${q(0, 16, 30)} -36 ${q(16, 28, 34)} -33`} fill="none" stroke={shade(skin, 0.3)} strokeWidth={W * 0.45} strokeLinecap="round" />}
      {/* forehead mark */}
      {(() => {
        const x = q(0, 14.5, 32), k = q(1, 0.82, 0.4), y = -28;
        if (F.mark === 'bindi') return <ellipse cx={x} cy={y + 8} rx={3.6 * k} ry={3.8} fill={col('#B81F2B')} />;
        if (F.mark === 'tilakU') return <g fill="none" strokeLinecap="round"><path d={`M${x - 5 * k} ${y - 10}V${y + 4}Q${x} ${y + 12} ${x + 5 * k} ${y + 4}V${y - 10}`} stroke={col('#FFF3D2')} strokeWidth={2.6} /><path d={`M${x} ${y - 9}V${y + 4}`} stroke={col('#C93B25')} strokeWidth={2.8} /></g>;
        if (F.mark === 'tilakLine') return <path d={`M${x} ${y - 9}L${x - 2.6 * k} ${y + 6}Q${x} ${y + 9} ${x + 2.6 * k} ${y + 6}Z`} fill={col('#C93B25')} />;
        if (F.mark === 'tripundra') return <path d={`M${x - 15 * k} ${y - 6}Q${x} ${y - 9} ${x + 15 * k} ${y - 6}M${x - 15 * k} ${y}Q${x} ${y - 3} ${x + 15 * k} ${y}M${x - 14 * k} ${y + 6}Q${x} ${y + 3} ${x + 14 * k} ${y + 6}`} stroke={col('#F2E9DA')} strokeWidth={2.6} fill="none" strokeLinecap="round" />;
        return null;
      })()}
      {cs.blindfold && (() => {
        const bc = col(cs.blindfold), band = 'M-80 -19Q0 -27 80 -19L80 7Q0 -1 -80 7Z';
        return (
          <g>
            <g clipPath={`url(#${uid}f)`}>
              <path d={band} fill={bc} />
              <path d="M-80 -19Q0 -27 80 -19M-80 7Q0 -1 80 7" fill="none" stroke={INK} strokeWidth={W * 0.8} />
              {lod > 0 && <path d="M-80 -6Q0 -14 80 -6" fill="none" stroke={shade(bc, 0.25)} strokeWidth={W * 0.6} />}
            </g>
            {yaw > 22 && <g transform={`translate(${q(-48, -44, -38)},-6) rotate(${lag.x})`}>
              <path d="M0 0Q-16 20 -12 46L-4 44Q-6 22 4 4Z M0 0Q-4 24 4 50L11 46Q4 24 6 2Z" fill={bc} stroke={INK} strokeWidth={W * 0.7} strokeLinejoin="round" />
              <circle r={7} fill={bc} stroke={INK} strokeWidth={W * 0.7} />
            </g>}
          </g>
        );
      })()}
      {/* hair over the skull, near ear, headwear */}
      {cs.hair !== 'bald' && !ape && <path d={cap} fill={hair} stroke={INK} strokeWidth={W} />}
      {cs.hair !== 'bald' && !ape && lod > 0 && !plain && <path d={open([lerpV(hairline[1], back[5], 0.35), v(q(-30, -24, -14), -46), v(q(-8, 0, 8), -55)]) + (d.female ? `M${q(0, 12, 26)} -47L${q(0, 6, 14)} -62` : '')} fill="none" stroke={lite(hair, 0.28)} strokeWidth={W * 0.65} strokeLinecap="round" />}
      {ape && <path d={`M${q(-20, -22, -24)} -50Q${q(-16, -16, -18)} -74 ${q(-4, -6, -8)} -66Q${q(2, 2, 0)} -82 ${q(10, 8, 6)} -64Q${q(22, 18, 16)} -70 ${q(20, 18, 16)} -50Z`} fill={col(d.hairColor)} stroke={INK} strokeWidth={W} />}
      {ear(earX)}
      {earring(earX)}
      {art}
    </g>
  );
};
