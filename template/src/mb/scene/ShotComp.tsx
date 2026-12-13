import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Canvas } from './Canvas';
import { ShotView } from './Shot';
import { ShotDef } from './types';

/** Remotion component for a single shot (frame -> shot-local seconds) */
export const ShotComp: React.FC<{ shot: ShotDef; debug?: boolean; offset?: number }> = ({ shot, debug, offset = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Canvas>
      <ShotView shot={shot} t={f / fps + offset} debug={debug} />
    </Canvas>
  );
};
