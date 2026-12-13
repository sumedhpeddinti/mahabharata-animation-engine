// Model sheet for any character (QA for new characters). One page per frame:
//   0 turnaround (front, ¾, side, ¾-back, back)   1 expressions   2 poses / actions
//   3 scale lineup against principal cast          4 silhouette readability   5 walk cycle (own gait)
import React from 'react';
import { useCurrentFrame } from 'remotion';
import '../characters/cast';
import { getVariant } from '../characters/registry';
import { CharacterDef } from '../characters/schema';
import { standPose } from '../rig/skeleton';
import { HeldFn, PlacedFigure } from '../rig/Figure';
import { Canvas } from '../scene/Canvas';
import { EXPR, ExprName } from '../rig/expressions';
import { actionPose } from '../motion/actions';
import { gaitFor, gaitPose } from '../motion/gait';
import { scrollProp, shieldProp, spearProp, maceProp, swordProp, bowProp, quiverProp } from '../props/held';

const INK = '#2B1611';
const heldFor = (def: CharacterDef): HeldFn[] => {
  const p = def.props, h: HeldFn[] = [];
  if (p.bow?.carry === 'hand') h.push(bowProp({ side: p.bow.side ?? 'L', color: p.bow.color }));
  if (p.quiver?.carry === 'back') h.push(quiverProp({}));
  if (p.mace?.carry === 'hand') h.push(maceProp({ side: p.mace.side ?? 'R' }));
  if (p.sword?.carry === 'hand') h.push(swordProp({ side: p.sword.side ?? 'R' }));
  if (p.spear?.carry === 'hand') h.push(spearProp({ side: p.spear.side ?? 'R' }));
  if (p.shield?.carry === 'hand') h.push(shieldProp({}));
  if (p.scroll?.carry === 'hand') h.push(scrollProp({ side: p.scroll.side }));
  return h;
};
const Label: React.FC<{ x: number; y: number; t: string; s?: number }> = ({ x, y, t, s = 15 }) => (
  <text x={x} y={y} fontSize={s} fontFamily="sans-serif" fill={INK} textAnchor="middle">{t}</text>
);
const PAGES = ['turnaround', 'expressions', 'poses', 'scale', 'silhouette', 'walk cycle'];

export const CharacterSheet: React.FC<{ id?: string; variant?: string }> = ({ id = 'duta', variant = 'default' }) => {
  const f = useCurrentFrame();
  const page = f % PAGES.length;
  const { def, costume } = getVariant(id, variant);
  const st = standPose(def.build);
  const held = heldFor(def);
  const k = 2.1 * (175 / def.build.height);
  const els: React.ReactNode[] = [];
  if (page === 0 || page === 4) {
    const views: [number, string][] = [[90, 'front'], [40, '3/4'], [0, 'side'], [310, '3/4 back'], [270, 'back']];
    views.forEach(([yaw, name], i) => {
      const x = 60 + i * 105, y = 830;
      els.push(<PlacedFigure key={name} x={x} y={y} k={k * 0.62} def={def} costume={costume} pose={st} yaw={yaw} held={held} uid={`${id}t${i}`} silhouette={page === 4 ? '#1A100C' : undefined} />);
      els.push(<Label key={name + 'l'} x={x} y={870} t={name} />);
    });
  } else if (page === 1) {
    const ex: ExprName[] = ['neutral', 'joy', 'anger', 'grief', 'fear', 'surprise', 'determination', 'compassion', 'speaking'];
    ex.forEach((e, i) => {
      const cx = 95 + (i % 3) * 175, cy = 210 + Math.floor(i / 3) * 270;
      const kk = 3.5;
      els.push(
        <g key={e}>
          <defs><clipPath id={`cl${id}${i}`}><rect x={cx - 85} y={cy - 120} width={170} height={230} rx={10} /></clipPath></defs>
          <rect x={cx - 85} y={cy - 120} width={170} height={230} rx={10} fill="#F1E6D0" stroke="#C9B48E" />
          <g clipPath={`url(#cl${id}${i})`}>
            <PlacedFigure x={cx} y={cy - 12 + def.build.height * kk * 0.885} k={kk} def={def} costume={costume} pose={st} yaw={62} expr={EXPR[e]} mouth={e === 'speaking' ? 0.6 : 0} uid={`${id}e${i}`} />
          </g>
          <Label x={cx} y={cy + 132} t={e} />
        </g>
      );
    });
  } else if (page === 2) {
    const poses: [string, number, string][] = [['idle', 0.5, 'idle'], ['talk', 0.4, 'talk'], ['point', 0.6, 'point'], ['namaste', 0.6, 'namaste'], ['bow', 0.5, 'bow'], ['kneel', 0.9, 'kneel'], ['give', 0.6, 'give'], ['alert', 0.5, 'alert'], ['grieve', 0.6, 'grieve']];
    poses.forEach(([act, u, name], i) => {
      const x = 95 + (i % 3) * 175, y = 300 + Math.floor(i / 3) * 300;
      els.push(<PlacedFigure key={name} x={x} y={y} k={k * 0.66} def={def} costume={costume} pose={actionPose(def.build, act, u)} yaw={40} held={act === 'idle' || act === 'alert' ? held : []} uid={`${id}p${i}`} />);
      els.push(<Label key={name + 'l'} x={x} y={y + 22} t={name} />);
    });
  } else if (page === 3) {
    const ids = [id, 'arjuna', 'bhima', 'draupadi', 'bhishma', 'kunti'];
    const kk = 1.8;
    ids.forEach((cid, i) => {
      const v = getVariant(cid, cid === id ? variant : 'default');
      const x = 55 + i * 86;
      els.push(<PlacedFigure key={cid} x={x} y={800} k={kk} def={v.def} costume={v.costume} pose={standPose(v.def.build)} yaw={70} uid={`${id}s${i}`} />);
      els.push(<Label key={cid + 'l'} x={x} y={830} t={v.def.name.split(' ').slice(-1)[0]} s={13} />);
      els.push(<Label key={cid + 'h'} x={x} y={848} t={`${v.def.build.height} cm`} s={11} />);
    });
    for (let m = 0; m <= 2; m += 0.5) els.push(<line key={'g' + m} x1={20} x2={520} y1={800 - m * 100 * kk} y2={800 - m * 100 * kk} stroke="#C9B48E" strokeDasharray="4 4" strokeWidth={0.8} />);
  } else {
    const g = gaitFor(def.gait);
    for (let i = 0; i < 6; i++) {
      const ph = i / 6;
      const gs = gaitPose(def.build, g, ph, g.speed);
      const x = 60 + i * 85;
      els.push(<PlacedFigure key={i} x={x} y={700} k={k * 0.55} def={def} costume={costume} pose={gs.pose} yaw={0} sway={gs.sway} speed={g.speed} uid={`${id}w${i}`} />);
      els.push(<Label key={'l' + i} x={x} y={730} t={`φ ${ph.toFixed(2)}`} s={12} />);
    }
    els.push(<Label key="gn" x={270} y={790} t={`gait '${def.gait}': ${g.notes}`} s={13} />);
  }
  return (
    <Canvas>
      <rect width={540} height={960} fill="#EDE2CC" />
      <text x={20} y={40} fontSize={24} fontFamily="sans-serif" fill={INK}>{def.name} — {PAGES[page]}</text>
      <text x={20} y={62} fontSize={12} fontFamily="sans-serif" fill="#6B5444">{def.role} · {def.canonical ? 'canonical' : 'non-canonical'} · {variant}</text>
      {els}
    </Canvas>
  );
};
export const SHEET_PAGES = PAGES.length;
