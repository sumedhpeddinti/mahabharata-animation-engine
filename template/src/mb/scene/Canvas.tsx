import React from 'react';
import { AbsoluteFill } from 'remotion';
import { W, H } from '../core/math';

/** Mahabharata-mode drawing surface: a single SVG in 540x960 design units, rasterised at 1080x1920.
 *  No CSS scale transform, no filters, no grain: crisp vector output that renders fast. */
export const Canvas: React.FC<{ bg?: string; children: React.ReactNode }> = ({ bg = '#E9DFC9', children }) => (
  <AbsoluteFill style={{ background: bg }}>
    <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0 }}>
      {children}
    </svg>
  </AbsoluteFill>
);
