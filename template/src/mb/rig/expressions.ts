// Facial expression system. Each expression is a set of independent, inspectable facial controls.
export type Expr = {
  brow: number; // -1 = inner brows pulled down (anger/resolve) .. +1 = inner brows up (grief/fear)
  browUp: number; // whole-brow raise -1..1
  lid: number; // eye aperture: 0 closed, 1 normal, 1.3 wide
  squint: number; // lower-lid raise 0..1 (joy, focus)
  smile: number; // -1 frown .. 1 smile
  open: number; // mouth open 0..1 (speech adds to this)
  wide: number; // mouth width factor 0.7..1.3
  gaze: [number, number]; // pupil direction -1..1 (x toward the character's facing, y down)
  tear: number; // 0..1 tear track (grief)
  blush: number; // 0..1 cheek warmth (joy, embarrassment)
  tilt: number; // head tilt suggestion deg (added by actor layer)
};
export type ExprName = 'neutral' | 'listening' | 'speaking' | 'joy' | 'grief' | 'anger' | 'fear' | 'determination' | 'surprise' | 'compassion' | 'composure' | 'focus' | 'pain' | 'devotion' | 'prayer';

const N: Expr = { brow: 0, browUp: 0, lid: 1, squint: 0, smile: 0, open: 0, wide: 1, gaze: [0, 0], tear: 0, blush: 0, tilt: 0 };
export const EXPR: Record<ExprName, Expr> = {
  neutral: N,
  listening: { ...N, browUp: 0.25, lid: 1.05, smile: 0.08, tilt: 4 },
  speaking: { ...N, browUp: 0.15, smile: 0.05 },
  joy: { ...N, browUp: 0.3, lid: 0.8, squint: 0.55, smile: 0.95, open: 0.15, wide: 1.15, blush: 0.5 },
  grief: { ...N, brow: 0.95, browUp: 0.1, lid: 0.62, smile: -0.7, tear: 1, gaze: [0, 0.6], tilt: -6 },
  anger: { ...N, brow: -1, browUp: -0.35, lid: 0.85, squint: 0.3, smile: -0.55, wide: 1.1 },
  fear: { ...N, brow: 0.8, browUp: 0.7, lid: 1.32, smile: -0.35, open: 0.25, wide: 0.9 },
  determination: { ...N, brow: -0.55, browUp: -0.15, lid: 0.92, squint: 0.35, smile: -0.1, wide: 0.95 },
  surprise: { ...N, browUp: 0.95, lid: 1.35, open: 0.55, wide: 0.8 },
  compassion: { ...N, brow: 0.4, browUp: 0.2, lid: 0.85, smile: 0.35, tilt: 6 },
  composure: { ...N, brow: -0.1, lid: 0.9, smile: 0.12 },
  /** soft, downcast gaze with a gentle smile (pooja, darshan) */
  devotion: { ...N, brow: 0.15, browUp: 0.25, lid: 0.55, smile: 0.28, tilt: 3 },
  /** eyes closed in prayer / meditation */
  prayer: { ...N, brow: 0.1, browUp: 0.1, lid: 0.04, smile: 0.12 },
  focus: { ...N, brow: -0.7, browUp: -0.2, lid: 0.78, squint: 0.6, smile: -0.05, wide: 0.9 },
  pain: { ...N, brow: 0.9, browUp: -0.1, lid: 0.45, squint: 0.8, smile: -0.8, open: 0.3, wide: 1.2 },
};
export const mixExpr = (a: Expr, b: Expr, t: number): Expr => {
  const l = (x: number, y: number) => x + (y - x) * t;
  return {
    brow: l(a.brow, b.brow), browUp: l(a.browUp, b.browUp), lid: l(a.lid, b.lid), squint: l(a.squint, b.squint),
    smile: l(a.smile, b.smile), open: l(a.open, b.open), wide: l(a.wide, b.wide), gaze: [l(a.gaze[0], b.gaze[0]), l(a.gaze[1], b.gaze[1])],
    tear: l(a.tear, b.tear), blush: l(a.blush, b.blush), tilt: l(a.tilt, b.tilt),
  };
};
export const expr = (n: ExprName | Expr | undefined): Expr => (typeof n === 'string' ? EXPR[n] ?? N : n ?? N);
