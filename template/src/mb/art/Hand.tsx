/** Hands. Local space: wrist at (0, 0), fingers run along +x, thumb on the -y side. About 25 units long. */
import React from 'react';
import { INK, LINE, shade } from './theme';
import type { HandShape } from './types';

type Finger = [number, number, number, number, number, number]; // two-segment finger: base, knuckle, tip
const PALM = 'M-3 -5.2C2 -7 9 -8 13 -7.4C15 -3 15 3 13 7.4C9 8 2 7 -3 5.2Z';
const SHAPES: Record<HandShape, { palm: string; fingers: Finger[]; thumb: Finger; lines?: string }> = {
  relaxed: { palm: PALM, fingers: [[11, 5.2, 16, 6.6, 19, 6], [12, 2, 19, 3.4, 23, 2.4], [12, -1.6, 20, -0.6, 24.6, -1], [11, -5, 18, -4.6, 22.5, -4.4]], thumb: [4, -5.6, 9, -10, 14.5, -11] },
  open: { palm: PALM, fingers: [[11, 5.4, 17, 9, 21, 12], [12, 2, 20, 4, 25.5, 5.4], [12, -1.6, 20.5, -2, 26.5, -2.6], [11, -5, 18.5, -7.6, 24, -10]], thumb: [4, -5.4, 8, -12, 11.5, -17] },
  bless: { palm: PALM, fingers: [[11, 5, 17, 5.8, 21.4, 6], [12, 1.7, 20, 2, 25.4, 2], [12, -1.8, 21, -2, 27, -2], [11, -5.2, 19, -5.8, 24.6, -6]], thumb: [4, -5.4, 9, -10, 14, -13] },
  fist: { palm: 'M-3 -5.2C2 -7 8 -9 13 -8.4C18 -7 18.6 6 14 8.4C9 9.6 2 7 -3 5.2Z', fingers: [], thumb: [6, -6.4, 11.5, -6.6, 14.6, -2.6], lines: 'M10.5 -4.4H17.4M10 -0.6H17.8M10 3.4H17' },
  point: { palm: 'M-3 -5.2C2 -7 8 -8.6 13 -8C17 -6 17.4 6 13.6 8C9 9 2 7 -3 5.2Z', fingers: [[11, -5.2, 20, -5.6, 28, -6]], thumb: [5, -5.6, 10, -2.6, 14.6, -1.4], lines: 'M11 0.8H16.6M10.6 4.4H15.8' },
  fold: { palm: 'M-3 -4.8C2 -6.6 8 -7.4 13 -6.8C19 -6.2 24.6 -4.8 28.4 -1.8Q30.4 0.4 27.8 2.4C22.6 5.8 14 6.9 8 6.3C4 6 0 5.4 -3 4.8Z', fingers: [], thumb: [4, -4.6, 9.5, -9.4, 16, -9], lines: 'M14 -3L26.4 -1.4M14 0.6L27.4 0.9M14 3.8L24.6 3.4' },
  cup: { palm: 'M-3 -5C2 -5 8 -3 13 -2.4C16 1 14 6.4 11 7.4C6 8.4 0 7 -3 5.2Z', fingers: [[11, 4.4, 18, 4.6, 22.6, 0.6], [11, 1.4, 19, 1.4, 24, -3.4]], thumb: [3, -3.6, 8, -8.4, 13, -9.4] },
  /** hooked round a bowstring: knuckles forward, thumb tucked along the fingers */
  draw: { palm: 'M-3 -5.2C2 -7 8 -8.4 12.5 -7.8C16.5 -5.4 16.5 5.4 12.5 7.6C9 8.6 2 7 -3 5.2Z', fingers: [[11, -5, 19.5, -5.4, 16, -1.6], [11, -1, 20, -1, 16.4, 2.4], [11, 3, 18.6, 3.4, 15, 6]], thumb: [4, -5.4, 9, -8.6, 14.6, -7.6] },
};

export const Hand: React.FC<{ shape: HandShape; color: string; s: number; lod: 0 | 1 | 2; ring?: string; /** outline width in parent units (default: house silhouette) */ ink?: number }> = ({ shape, color, s, lod, ring, ink: inkW }) => {
  const H = SHAPES[shape], ink = (inkW ?? LINE.silhouette) / s;
  const d = (f: Finger) => `M${f[0]} ${f[1]}Q${f[2]} ${f[3]} ${f[4]} ${f[5]}`;
  const fw = 5.2, all = [...H.fingers, H.thumb];
  return (
    <g transform={`scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
      <g fill="none" stroke={INK}>{all.map((f, i) => <path key={i} d={d(f)} strokeWidth={fw + ink * 1.5} />)}</g>
      <path d={H.palm} fill={color} stroke={INK} strokeWidth={ink} />
      {H.fingers.map((f, i) => (
        <g key={i} fill="none">
          {lod > 0 && <path d={d(f)} stroke={shade(color, 0.42)} strokeWidth={fw + 1.1} />}
          <path d={d(f)} stroke={color} strokeWidth={fw} />
        </g>
      ))}
      <path d={H.palm} fill={color} transform="scale(.94)" />
      <path d={d(H.thumb)} fill="none" stroke={H.fingers.length === 0 ? shade(color, 0.42) : color} strokeWidth={fw + (H.fingers.length === 0 ? 1.6 : 0)} />
      <path d={d(H.thumb)} fill="none" stroke={color} strokeWidth={fw} />
      {H.lines && lod > 0 && <path d={H.lines} fill="none" stroke={shade(color, 0.42)} strokeWidth={1.2} />}
      {ring && <path d="M15.6 -4.6V1.4" stroke={ring} strokeWidth={2.4} />}
    </g>
  );
};

/** Bare foot. Local space: ankle at (0, 0), toes along +x, sole at y = +10. k is 0 head-on .. 1 side view. */
export const Foot: React.FC<{ color: string; k: number; s: number; lod: 0 | 1 | 2 }> = ({ color, k, s, lod }) => {
  const L = 14 + 19 * k, h = 7.5 + 4.5 * k;
  return (
    <g transform={`scale(${s},1)`} strokeLinejoin="round">
      <path d={`M-6.6 -5C${-8 - k * 3} 2 ${-h - 1} 6 ${-h} 10H${L - 3}Q${L + 2} 9.4 ${L} 5.2Q${L - 5} 2 ${L * 0.5} -0.6Q7 -3 6.6 -6Z`} fill={color} stroke={INK} strokeWidth={LINE.silhouette} />
      {lod > 0 && <path d={`M${L - 4} 9.4Q${L - 7.5} 7.4 ${L - 6} 4.6M${L - 8.5} 9.6Q${L - 11} 7.8 ${L - 10} 5.6`} fill="none" stroke={shade(color, 0.42)} strokeWidth={LINE.fine} strokeLinecap="round" />}
    </g>
  );
};
