// Action QA sheet: one action sampled at 9 moments (u = 0 .. 1) for one character at one view yaw.
// Frame N of MB-ActionSheet shows ACTION_LIST[N]. Props: { id, yaw }.
// Use it to check every clip pose by pose (anticipation, contact, follow-through) before it goes in a film.
import React from 'react';
import { thaliProp, flowersProp } from '../props/held';
import { useCurrentFrame } from 'remotion';
import '../characters/cast';
import { getVariant } from '../characters/registry';
import { PlacedFigure, HeldFn } from '../rig/Figure';
import { Canvas } from '../scene/Canvas';
import { actionPose, ACTIONS } from '../motion/actions';
import { EXPR } from '../rig/expressions';
import { bowProp, maceProp, quiverProp, swordProp, spearProp, shieldProp } from '../props/held';

export const ACTION_LIST = ['bowDraw', 'bowRelease', 'sit', 'sitCross', 'meditate', 'pooja', 'aarti', 'offerFlowers', 'sitHeels', 'prayHeels', 'pranam', 'despair', 'kneel', 'rise', 'jump', 'fall', 'fly', 'namaste', 'bow', 'maceSwing', 'swordStrike', 'spearThrust', 'block', 'give', 'grieve', 'point', 'bless'];

const heldFor = (act: string, u: number, side: 'L' | 'R'): HeldFn[] => {
  if (act.startsWith('bow') && act !== 'bow') {
    const nocked = act === 'bowDraw' ? true : u < 0.02;
    return [bowProp({ side, nocked, hold: nocked, twang: nocked ? undefined : u * ACTIONS[act].dur }), quiverProp()];
  }
  if (act === 'aarti') return [thaliProp()];
  if (act === 'offerFlowers') return [flowersProp({ release: u > 0.62 ? (u - 0.62) * ACTIONS[act].dur : undefined })];
  if (act === 'maceSwing') return [maceProp({ side: 'R' })];
  if (act === 'swordStrike' || act === 'block') return [swordProp({ side: 'R' }), shieldProp()];
  if (act === 'spearThrust') return [spearProp({ side: 'R' })];
  return [];
};

export const ActionSheet: React.FC<{ id?: string; yaw?: number; variant?: string; side?: 'L' | 'R' }> = ({ id = 'arjuna', yaw = 20, variant = 'battle', side = 'L' }) => {
  const f = useCurrentFrame();
  const act = ACTION_LIST[f % ACTION_LIST.length];
  const { def, costume } = getVariant(id, variant);
  const a = ACTIONS[act];
  const k = 1.05;
  const els: React.ReactNode[] = [];
  for (let i = 0; i < 9; i++) {
    const u = i / 8;
    const x = 95 + (i % 3) * 175, y = 330 + Math.floor(i / 3) * 290;
    const pose = actionPose(def.build, act, u, act.startsWith('bow') ? { side } : {});
    const lift = a.airborne ? a.airborne(u, {}) * 100 * k : 0;
    els.push(<ellipse key={'s' + i} cx={x} cy={y} rx={34} ry={5} fill="#0002" />);
    els.push(<PlacedFigure key={i} x={x} y={y - lift} k={k} def={def} costume={costume} pose={pose} yaw={yaw} held={heldFor(act, u, side)} expr={EXPR.determination} uid={`as${i}`} />);
    els.push(<text key={'t' + i} x={x} y={y + 26} fontSize={14} textAnchor="middle" fill="#5A4636" fontFamily="sans-serif">u {u.toFixed(2)}</text>);
  }
  return (
    <Canvas bg="#EDE3CF">
      <text x={24} y={48} fontSize={28} fill="#2B1611" fontFamily="sans-serif">{def.name} — {act}</text>
      <text x={24} y={74} fontSize={15} fill="#6A5442" fontFamily="sans-serif">{a.notes} · view yaw {yaw}°</text>
      {els}
    </Canvas>
  );
};
