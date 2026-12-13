// House illustration style shared by the face, body and props renderers.
// Indian storybook painting: bold warm-brown ink, flat rich colour + ONE shade shape, gold detail,
// woven motifs, gem-set jewellery. Everything is plain SVG fills/strokes (no filters).
import React from 'react';
import { V2, f1 } from '../core/math';
import { mix } from '../env/color';
import { ClothPattern, TrimMotif } from '../characters/schema';

export const GOLD = { base: '#D9A93A', light: '#F2D27A', dark: '#9C6E1E', deep: '#7A4E14' };
export const GEM = { ruby: '#B3202C', emerald: '#1F7A5E', sapphire: '#2350A0', pearl: '#FFF4DC', teal: '#21857E' };
/** warm, slightly purple shade (never grey) */
export const shadeW = (c: string, t = 0.22) => mix(c, '#3A1C2C', t);
export const lite = (c: string, t = 0.3) => mix(c, '#FFF6DE', t);
export const lipColor = (skin: string, female: boolean) => mix(skin, '#8E2230', female ? 0.55 : 0.3);

/** cloth motif tiles (cm units of figure space; large and simple so they read on a phone) */
const TILE: Record<ClothPattern, (k: string) => [number, number, React.ReactNode]> = {
  butta: (k) => [7, 8, <g fill={k}>{[[1.8, 2.2], [5.2, 6.2]].map(([x, y]) => <path key={x} transform={`translate(${x},${y}) scale(0.4)`} d="M0 3.6Q-3.8 0 0 -4.4Q3.8 0 0 3.6ZM-1 3.6Q-4.4 3.4 -4.8 0.6L-3.8 0.4Q-3.4 2.6 -1 3.6ZM1 3.6Q4.4 3.4 4.8 0.6L3.8 0.4Q3.4 2.6 1 3.6Z" />)}</g>],
  dots: (k) => [5, 5, <g fill={k}><circle cx={1.3} cy={1.3} r={0.7} /><circle cx={3.8} cy={3.8} r={0.7} /></g>],
  stripes: (k) => [3.6, 8, <path d="M0.8 0V8M2.2 0V8" stroke={k} strokeWidth={0.55} />],
  checks: (k) => [6, 6, <path d="M1.6 0V6M3 0V6M0 1.6H6M0 3H6" stroke={k} strokeWidth={0.5} />],
  zari: (k) => [6.4, 6.4, <path d="M0 3.2L3.2 0L6.4 3.2L3.2 6.4ZM2.2 3.2L3.2 2.2L4.2 3.2L3.2 4.2Z" fill="none" stroke={k} strokeWidth={0.5} />],
  leaves: (k) => [8, 9, <path d="M2 4Q-0.4 2 2 -0.4Q4.4 2 2 4ZM6 8.6Q3.6 6.6 6 4Q8.4 6.6 6 8.6Z" fill={k} />],
  peacock: (k) => [8, 9.6, <g><path d="M4 8Q0.8 4.8 4 1.2Q7.2 4.8 4 8Z" fill="none" stroke={k} strokeWidth={0.65} /><circle cx={4} cy={4.4} r={1} fill={k} /></g>],
  waves: (k) => [8.8, 4.8, <path d="M0 3.2Q2.2 0.4 4.4 3.2T8.8 3.2" fill="none" stroke={k} strokeWidth={0.7} />],
};
export const patternDef = (id: string, kind: ClothPattern, color: string) => {
  const [w, h, art] = TILE[kind](color);
  return <pattern key={id} id={id} width={w} height={h} patternUnits="userSpaceOnUse">{art}</pattern>;
};

const MOTIF: Record<TrimMotif, string> = {
  plain: '', dots: 'M0 -0.8a0.8 0.8 0 1 0 .01 0Z',
  lotus: 'M0 1.2Q-1.7 -0.3 0 -2Q1.7 -0.3 0 1.2ZM-0.3 1.2Q-2.4 1.2 -2.4 -0.6Q-0.7 -0.3 -0.3 1.2ZM0.3 1.2Q2.4 1.2 2.4 -0.6Q0.7 -0.3 0.3 1.2Z',
  diamond: 'M0 -1.7L1.5 0L0 1.7L-1.5 0Z', leaf: 'M0 1.7Q-2 -0.3 0 -2Q2 -0.3 0 1.7Z', flame: 'M0 1.7Q-2 0.3 -0.7 -1Q-0.3 0 0.3 -2.4Q2.4 0 0 1.7Z',
};
/** a row of motifs along a polyline (cheap woven border). size in cm. */
export const motifRow = (ps: V2[], motif: TrimMotif, color: string, every: number, size: number, key = 'mr'): React.ReactNode => {
  if (motif === 'plain' || ps.length < 2) return null;
  const out: React.ReactNode[] = [];
  let carry = every / 2;
  for (let i = 0; i < ps.length - 1; i++) {
    const a = ps[i], b = ps[i + 1];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    while (carry < L && out.length < 40) {
      const u = carry / L;
      out.push(<path key={out.length} d={MOTIF[motif]} transform={`translate(${f1(a[0] + (b[0] - a[0]) * u)},${f1(a[1] + (b[1] - a[1]) * u)}) rotate(${f1(ang)}) scale(${(size / 2).toFixed(3)})`} />);
      carry += every;
    }
    carry -= L;
  }
  return <g key={key} fill={color}>{out}</g>;
};

/** faceted gem with a gold setting and one highlight */
export const gemEl = (p: V2, r: number, col: string, ink: string, ow: number, key = 'gem', setting = GOLD.base): React.ReactNode => (
  <g key={key}>
    <circle cx={f1(p[0])} cy={f1(p[1])} r={(r * 1.35).toFixed(2)} fill={setting} stroke={ink} strokeWidth={ow} />
    <circle cx={f1(p[0])} cy={f1(p[1])} r={r.toFixed(2)} fill={col} />
    <circle cx={f1(p[0] - r * 0.35)} cy={f1(p[1] - r * 0.35)} r={(r * 0.3).toFixed(2)} fill="#FFFFFF" opacity={0.75} />
  </g>
);
/** a thick inked jewellery strand along a polyline: ink under-stroke + colour + optional dash beads */
export const strand = (d: string, w: number, col: string, ink: string, ow: number, key: string, dash?: string): React.ReactNode => (
  <g key={key}>
    <path d={d} fill="none" stroke={ink} strokeWidth={w + ow * 1.6} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />
  </g>
);
