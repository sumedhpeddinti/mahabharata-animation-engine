// Rig sanity test: frame N shows the character at yaw N*15 (full body, left) and a head close-up (right).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import '../characters/cast';
import { getVariant } from '../characters/registry';
import { standPose } from '../rig/skeleton';
import { PlacedFigure } from '../rig/Figure';
import { Canvas } from '../scene/Canvas';
import { EXPR, ExprName } from '../rig/expressions';

export const RigTest: React.FC<{ id?: string; variant?: string; ex?: ExprName }> = ({ id = 'arjuna', variant = 'default', ex = 'neutral' }) => {
  const f = useCurrentFrame();
  const { def, costume } = getVariant(id, variant);
  const yaw = f * 15;
  const pose = standPose(def.build);
  return (
    <Canvas>
      <PlacedFigure x={150} y={900} k={2.0 * (182 / def.build.height) * 1.0} def={def} costume={costume} pose={pose} yaw={yaw} expr={EXPR[ex]} t={f / 30} />
      <g>
        <PlacedFigure x={400} y={900 + 4.6 * def.build.height * 0.78} k={4.6} def={def} costume={costume} pose={pose} yaw={yaw} expr={EXPR[ex]} t={f / 30} />
      </g>
    </Canvas>
  );
};

/** Cast sheet: frame N = character N in three-quarter view, full figure + portrait. */
export const CAST_IDS = ['krishna', 'arjuna', 'yudhishthira', 'bhima', 'nakula', 'sahadeva', 'draupadi', 'karna', 'bhishma', 'drona', 'duryodhana', 'dushasana', 'shakuni', 'kunti', 'gandhari', 'dhritarashtra', 'vidura', 'balarama'];
export const CastSheet: React.FC<{ yaw?: number; ex?: ExprName }> = ({ yaw = 28, ex = 'neutral' }) => {
  const f = useCurrentFrame();
  const id = CAST_IDS[f % CAST_IDS.length];
  const { def, costume } = getVariant(id, 'default');
  const pose = standPose(def.build);
  return (
    <Canvas>
      <PlacedFigure x={140} y={930} k={2.25 * (182 / def.build.height)} def={def} costume={costume} pose={pose} yaw={yaw} expr={EXPR[ex]} t={0.4} uid={id + 'a'} />
      <PlacedFigure x={390} y={760 + 4.2 * def.build.height * 0.78} k={4.2} def={def} costume={costume} pose={pose} yaw={yaw} expr={EXPR[ex]} t={0.4} uid={id + 'b'} />
      <text x={20} y={40} fontSize={26} fontFamily="sans-serif" fill="#2B1611">{def.name}</text>
    </Canvas>
  );
};
