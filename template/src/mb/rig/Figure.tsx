// <Figure/>: renders one articulated character in local centimetre space (origin = ground contact,
// y up is negative SVG y). The caller (Actor / scene renderer) places and scales it in the world.
import React from 'react';
import { CharacterDef, Costume } from '../characters/schema';
import { clamp, f1 } from '../core/math';
import { Pose, solve, view, Joints, View } from './skeleton';
import { Expr, EXPR } from './expressions';
import { bodyParts } from './body';
import { headParts } from './face';
import { headPartsArt } from './headArt';
import { DrawCtx, Lod, Part } from './types';

export type HeldFn = (c: DrawCtx) => Part[];
export type FigureProps = {
  def: CharacterDef; costume: Costume; pose: Pose; yaw: number;
  /** design px per centimetre — decides line weight and level of detail */
  k: number;
  expr?: Expr; mouth?: number; blink?: boolean; t?: number; sway?: number; speed?: number;
  held?: HeldFn[]; lod?: Lod; uid?: string; silhouette?: string; tint?: { color: string; amount: number };
};

/** level of detail from on-screen height (design px) */
export const lodFor = (hpx: number): Lod => (hpx >= 150 ? 'full' : hpx >= 48 ? 'mid' : hpx >= 13 ? 'far' : 'tiny');
/** silhouette ink width (cm) for an on-screen scale. Storybook style: a bold warm-brown outline of
 *  ~0.8% of figure height (2.5 px on a 300 px figure), clamped so distant figures stay crisp and
 *  close-ups never get cartoon-thick. Inner lines use 0.6x, fine details 0.38x. */
export const inkWidth = (k: number, hpx: number) => clamp(0.55 + hpx * 0.0078, 0.55, 4.6) / Math.max(k, 1e-4);
export const INK = '#2B1611';

export const figureParts = (p: FigureProps): { parts: Part[]; j: Joints; v: View; ctx: DrawCtx } => {
  const j = solve(p.def.build, p.pose);
  const v = view(p.yaw);
  const hpx = p.def.build.height * p.k;
  const lod = p.lod ?? lodFor(hpx);
  const ctx: DrawCtx = {
    j, v, def: p.def, costume: p.costume, ex: p.expr ?? EXPR.neutral, mouth: p.mouth ?? 0, blink: !!p.blink,
    ow: inkWidth(p.k, hpx), lod, ink: p.def.ink ?? INK, uid: p.uid ?? p.def.id, t: p.t ?? 0, sway: p.sway ?? 0, speed: p.speed ?? 0,
  };
  const parts: Part[] = [...bodyParts(ctx), ...(lod === 'tiny' ? headParts(ctx) : headPartsArt(ctx))];
  for (const h of p.held ?? []) parts.push(...h(ctx));
  return { parts, j, v, ctx };
};

export const Figure: React.FC<FigureProps> = (p) => {
  const { parts } = figureParts(p);
  const sorted = parts.map((x, i) => ({ ...x, i })).sort((a, b) => a.z - b.z || a.i - b.i);
  if (p.silhouette) {
    const cls = 'sil' + p.silhouette.replace(/[^a-z0-9]/gi, '');
    return (
      <g className={cls}>
        <style>{`.${cls} *{fill:${p.silhouette} !important;stroke:${p.silhouette} !important;opacity:1 !important}`}</style>
        {sorted.map((x) => <React.Fragment key={x.key + x.i}>{x.el}</React.Fragment>)}
      </g>
    );
  }
  return <g>{sorted.map((x) => <React.Fragment key={x.key + x.i}>{x.el}</React.Fragment>)}</g>;
};

/** convenience: draw a figure at screen position (sx, sy) = ground contact, with k px/cm */
export const PlacedFigure: React.FC<FigureProps & { x: number; y: number; opacity?: number }> = ({ x, y, opacity, ...p }) => (
  <g transform={`translate(${f1(x)},${f1(y)}) scale(${p.k})`} opacity={opacity}>
    <Figure {...p} />
  </g>
);
