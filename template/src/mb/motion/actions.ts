// Action / gesture clip library. Clips are keyframed BODY-PART poses (spine angles, arm FK angles or
// IK targets, foot targets) — never a whole-image slide/rotate. Each clip has explicit
// anticipation -> action -> settle keys, normalised time u ∈ [0,1], and blends in/out of whatever
// pose the actor already has (idle, walk). All evaluation is frame-deterministic.
import { Build } from '../characters/schema';
import { clamp, ease, EaseName, lerp, V3 } from '../core/math';
import { armFK, ArmPose, dims, Dims, HandShape, LegPose, mixPose, Pose, standPose } from '../rig/skeleton';

/** authoring spec for one key: anything omitted inherits from the stand pose */
export type ArmSpec = { p: number; a?: number; e?: number; w?: number; s?: HandShape } | { ik: V3; pole?: V3; w?: number; s?: HandShape; knee?: V3 };
export type KeySpec = {
  t: number; ease?: EaseName;
  root?: V3; lean?: number; chest?: number; bend?: number; twistP?: number; twistC?: number; hipDrop?: number; shrug?: number;
  head?: Partial<Pose['head']>;
  L?: ArmSpec; R?: ArmSpec;
  fL?: LegPose; fR?: LegPose; // feet relative to root ground point
};
export type ActionDef = {
  id: string; notes: string;
  dur: number; // default seconds
  blendIn: number; blendOut: number; // seconds
  upperOnly?: boolean; // true: legs come from locomotion / stance
  hold?: boolean; // keep last key after the clip ends (e.g. seated)
  keys: (d: Dims, b: Build, p: ActionParams) => KeySpec[];
  /** optional: root height above ground (m) over u, for jumps/flight */
  airborne?: (u: number, p: ActionParams) => number;
};
export type ActionParams = { aim?: number; seat?: number; reach?: V3; side?: 'L' | 'R'; amount?: number; [k: string]: any };

const arm = (d: Dims, s: ArmSpec | undefined, fallback: ArmPose): ArmPose => {
  if (!s) return fallback;
  if ('ik' in s) return { hand: s.ik, pole: s.pole ?? [-30, -10, 25], wrist: s.w ?? 0, shape: s.s ?? 'relaxed', ...(s.knee ? { kneeW: 1, kneeOff: s.knee } : {}) };
  return armFK(d, s.p, s.a ?? 8, s.e ?? 10, { wrist: s.w ?? 0, shape: s.s ?? 'relaxed' });
};
export const keyToPose = (b: Build, k: KeySpec): Pose => {
  const d = dims(b);
  const st = standPose(b);
  return {
    root: k.root ?? st.root, lean: k.lean ?? 0, chest: k.chest ?? 0, bend: k.bend ?? 0, twistP: k.twistP ?? 0, twistC: k.twistC ?? 0,
    hipDrop: k.hipDrop ?? 0, shrug: k.shrug ?? 0, head: { ...st.head, ...(k.head ?? {}) },
    armL: arm(d, k.L, st.armL), armR: arm(d, k.R, st.armR), legL: k.fL ?? st.legL, legR: k.fR ?? st.legR,
  };
};

const stand = (d: Dims) => ({ fL: { foot: [2, 0, d.hipHalf * 1.05] as V3 }, fR: { foot: [-2, 0, d.hipHalf * 1.05] as V3 } });


// ---------- seated postures (floor) ----------
// Cross-legged (sukhasana): pelvis ~7.5% H above the floor, knees splayed outward via the knee pole,
// each ankle tucked under the OPPOSITE knee with the toes turned inward (foot yaw).
export const crossLegs = (d: Dims): Pick<KeySpec, 'root' | 'fL' | 'fR'> => ({
  root: [-3, -(d.hipH - d.H * 0.078), 0],
  fL: { foot: [d.thigh * 0.38, 0, -d.hipHalf * 1.7], yaw: -82, knee: [d.thigh * 0.65, -4, 70] },
  fR: { foot: [d.thigh * 0.66, 2, -d.hipHalf * 1.15], yaw: -72, knee: [d.thigh * 0.65, -2, 70] },
});
// Sitting back on the heels (vajrasana): thighs rest on the calves, knees on the floor ahead,
// the tops of the feet flat on the floor behind (foot turned 180 deg).
export const heelSit = (d: Dims): Pick<KeySpec, 'root' | 'fL' | 'fR'> => ({
  root: [-2, -(d.hipH - (d.ankleH + d.H * 0.085)), 0],
  fL: { foot: [-3, 0, d.hipHalf * 0.85], yaw: 180, knee: [60, -6, 3] },
  fR: { foot: [-3, 0, d.hipHalf * 0.85], yaw: 180, knee: [60, -6, 3] },
});
/** hand target resting on the knee of a cross-legged figure (relative to the shoulder) */
const onKnee = (d: Dims, shape: HandShape = 'mudra'): ArmSpec => ({ ik: [d.thigh * 0.62, -d.H * 0.255, d.thigh * 0.5], knee: [-2, 5, -3], pole: [-20, -10, 45], s: shape, w: -25 });
/** hands resting on the thighs (seated on heels or a chair) */
const onThigh = (d: Dims, shape: HandShape = 'relaxed'): ArmSpec => ({ ik: [d.thigh * 0.55, -d.H * 0.215, -d.shHalf * 0.2], pole: [-30, -10, 30], s: shape, w: -15 });
const joined = (d: Dims, f = 0.12, u = -0.04): ArmSpec => ({ ik: [d.H * (f + 0.025), d.H * (u - 0.01), -d.shHalf * 0.97], pole: [-25, -50, 40], s: 'flat', w: 88 });
/** stand -> floor transition keys ending at `end` (anticipation, crouch with hand support, settle) */
const sitDownKeys = (d: Dims, end: Pick<KeySpec, 'root' | 'fL' | 'fR'>, upper: Partial<KeySpec>): KeySpec[] => [
  { t: 0, ...stand(d) },
  { t: 0.18, root: [2, -5, 0], lean: 10, head: { pitch: 8 }, ...stand(d) },
  { t: 0.5, ease: 'inOutSine', root: [-4, -(d.hipH * 0.55), 0], lean: 30, head: { pitch: 14 },
    fL: { foot: [6, 0, d.hipHalf * 1.25], knee: [60, -10, 30] }, fR: { foot: [-6, 0, d.hipHalf * 1.25], knee: [60, -10, 30] },
    L: { p: 55, a: 14, e: 20, s: 'open' }, R: { p: 55, a: 14, e: 20, s: 'open' } },
  { t: 0.8, ease: 'outCubic', ...end, lean: 8, head: { pitch: 6 }, L: { p: 30, a: 16, e: 30, s: 'open' }, R: { p: 30, a: 16, e: 30, s: 'open' } },
  { t: 1, ease: 'inOutSine', ...end, lean: 3, ...upper },
];
const seatedClip = (legs: (d: Dims) => Pick<KeySpec, 'root' | 'fL' | 'fR'>, body: (d: Dims, u: number) => Partial<KeySpec>, n: number) =>
  (d: Dims): KeySpec[] => Array.from({ length: n + 1 }, (_, i) => ({ t: i / n, ease: 'inOutSine' as EaseName, ...legs(d), ...body(d, i / n) }));

export const ACTIONS: Record<string, ActionDef> = {
  idle: {
    id: 'idle', notes: 'neutral stand (breathing is added by the actor layer)', dur: 1, blendIn: 0.3, blendOut: 0.3, hold: true,
    keys: (d) => [{ t: 0, ...stand(d) }],
  },
  proud: {
    id: 'proud', notes: 'royal stance: chest up, chin up, hands on hips', dur: 1, blendIn: 0.5, blendOut: 0.4, hold: true,
    keys: (d) => [{ t: 0, chest: -5, head: { pitch: -6 }, L: { ik: [-4, -d.upper * 0.95, 14], pole: [-30, -5, 40], s: 'fist' }, R: { ik: [-4, -d.upper * 0.95, 14], pole: [-30, -5, 40], s: 'fist' }, fL: { foot: [4, 0, d.hipHalf * 1.5] }, fR: { foot: [-4, 0, d.hipHalf * 1.5] } }],
  },
  alert: {
    id: 'alert', notes: 'weight forward, knees soft, hands ready', dur: 0.6, blendIn: 0.25, blendOut: 0.3, hold: true,
    keys: (d) => [{ t: 0, root: [3, -4, 0], lean: 8, L: { p: 25, a: 14, e: 45, s: 'fist' }, R: { p: 25, a: 14, e: 45, s: 'fist' }, fL: { foot: [14, 0, d.hipHalf * 1.4] }, fR: { foot: [-14, 0, d.hipHalf * 1.4], pitch: -8, toePivot: true } }],
  },
  talk: {
    id: 'talk', notes: 'speaking gesture: open palm offered forward, small beat', dur: 1.6, blendIn: 0.3, blendOut: 0.4, upperOnly: true,
    keys: () => [
      { t: 0, R: { p: 30, a: 12, e: 55, s: 'open', w: -20 } },
      { t: 0.4, R: { p: 42, a: 14, e: 50, s: 'open', w: -25 }, head: { pitch: -3 } },
      { t: 0.7, R: { p: 34, a: 12, e: 58, s: 'open', w: -15 }, head: { pitch: 2 } },
      { t: 1, R: { p: 38, a: 14, e: 52, s: 'open', w: -20 } },
    ],
  },
  point: {
    id: 'point', notes: 'point toward a distant place: shoulder leads, then elbow, wrist, finger', dur: 1.2, blendIn: 0.25, blendOut: 0.5, upperOnly: true,
    keys: (_d, _b, p) => [
      { t: 0, R: { p: 30, a: 10, e: 50, s: 'relaxed' } },
      { t: 0.35, ease: 'outCubic', R: { p: 88 + (p.aim ?? 0), a: 8, e: 4, s: 'point' }, twistC: -8, head: { pitch: -(p.aim ?? 0) * 0.5 } },
      { t: 1, R: { p: 86 + (p.aim ?? 0), a: 8, e: 6, s: 'point' }, twistC: -8 },
    ],
  },
  stopHand: {
    id: 'stopHand', notes: 'raise a hand, palm out, to stop someone', dur: 1.0, blendIn: 0.2, blendOut: 0.5, upperOnly: true,
    keys: () => [
      { t: 0, R: { p: 20, a: 10, e: 40 } },
      { t: 0.3, ease: 'outBack', R: { p: 70, a: 10, e: 60, s: 'open', w: -70 }, lean: -3 },
      { t: 1, R: { p: 68, a: 10, e: 62, s: 'open', w: -70 }, lean: -2 },
    ],
  },
  bless: {
    id: 'bless', notes: 'abhaya-style raised palm (restrained)', dur: 1.2, blendIn: 0.35, blendOut: 0.5, upperOnly: true,
    keys: () => [{ t: 0, R: { p: 35, a: 12, e: 95, s: 'open', w: -80 }, head: { tilt: 4 } }],
  },
  namaste: {
    id: 'namaste', notes: 'palms joined before the chest, slight nod', dur: 1.4, blendIn: 0.4, blendOut: 0.5, upperOnly: true,
    keys: (d) => [
      { t: 0, L: { ik: [d.H * 0.13, -d.H * 0.04, -d.shHalf * 0.98], pole: [-10, -30, 30], s: 'flat', w: 60 }, R: { ik: [d.H * 0.13, -d.H * 0.04, -d.shHalf * 0.98], pole: [-10, -30, 30], s: 'flat', w: 60 } },
      { t: 0.5, L: { ik: [d.H * 0.13, -d.H * 0.04, -d.shHalf * 0.98], pole: [-10, -30, 30], s: 'flat', w: 60 }, R: { ik: [d.H * 0.13, -d.H * 0.04, -d.shHalf * 0.98], pole: [-10, -30, 30], s: 'flat', w: 60 }, head: { pitch: 14 }, lean: 6 },
      { t: 1, L: { ik: [d.H * 0.13, -d.H * 0.04, -d.shHalf * 0.98], pole: [-10, -30, 30], s: 'flat', w: 60 }, R: { ik: [d.H * 0.13, -d.H * 0.04, -d.shHalf * 0.98], pole: [-10, -30, 30], s: 'flat', w: 60 }, head: { pitch: 4 } },
    ],
  },
  bow: {
    id: 'bow', notes: 'bowing in respect: anticipation, bend from the hips with joined hands, hold, recover', dur: 2.2, blendIn: 0.3, blendOut: 0.5,
    keys: (d) => {
      const h = { ik: [d.H * 0.12, -d.H * 0.05, -d.shHalf * 0.98] as V3, pole: [-10, -30, 30] as V3, s: 'flat' as HandShape, w: 60 };
      return [
        { t: 0, ...stand(d), L: h, R: h },
        { t: 0.15, ...stand(d), L: h, R: h, lean: -3, head: { pitch: -4 } },
        { t: 0.5, ease: 'inOutCubic', root: [-6, -2, 0], lean: 38, chest: 8, head: { pitch: 10 }, L: h, R: h, ...stand(d) },
        { t: 0.7, root: [-6, -2, 0], lean: 38, chest: 8, head: { pitch: 10 }, L: h, R: h, ...stand(d) },
        { t: 1, ease: 'inOutSine', lean: 2, L: h, R: h, ...stand(d) },
      ];
    },
  },
  kneel: {
    id: 'kneel', notes: 'lower onto one knee (left foot forward, right knee down), torso upright, hands joined', dur: 1.4, blendIn: 0.1, blendOut: 0.4, hold: true,
    keys: (d) => {
      const kneeH = d.shin + d.ankleH * 0.4;
      return [
        { t: 0, ...stand(d) },
        { t: 0.3, root: [0, -6, 0], lean: 10, fL: { foot: [24, 0, d.hipHalf] }, fR: { foot: [-6, 0, d.hipHalf] } },
        { t: 0.75, ease: 'inOutCubic', root: [-8, -(d.hipH - kneeH - d.thigh * 0.1), 0], lean: 6, fL: { foot: [d.thigh * 0.75, 0, d.hipHalf] }, fR: { foot: [-d.shin * 0.95, -d.ankleH * 0.55, d.hipHalf], pitch: -55 },
          L: { p: 40, a: 6, e: 60, s: 'flat' }, R: { p: 25, a: 8, e: 30 } },
        { t: 1, root: [-8, -(d.hipH - kneeH - d.thigh * 0.1), 0], lean: 2, head: { pitch: 8 }, fL: { foot: [d.thigh * 0.75, 0, d.hipHalf] }, fR: { foot: [-d.shin * 0.95, -d.ankleH * 0.55, d.hipHalf], pitch: -55 },
          L: { ik: [d.H * 0.12, -d.H * 0.06, -d.shHalf * 0.98], pole: [-10, -30, 30], s: 'flat', w: 60 }, R: { ik: [d.H * 0.12, -d.H * 0.06, -d.shHalf * 0.98], pole: [-10, -30, 30], s: 'flat', w: 60 } },
      ];
    },
  },
  rise: {
    id: 'rise', notes: 'rise from kneel/seat: lean forward over feet, push up, settle', dur: 1.2, blendIn: 0.05, blendOut: 0.3,
    keys: (d, b, p) => {
      const seat = (p.seat ?? 0.46) * 100;
      return [
        { t: 0, root: [-6, -(d.hipH - seat), 0], lean: 4, fL: { foot: [d.thigh * 0.85, 0, d.hipHalf] }, fR: { foot: [d.thigh * 0.8, 0, d.hipHalf] }, L: { p: 30, a: 10, e: 70 }, R: { p: 30, a: 10, e: 70 } },
        { t: 0.35, ease: 'inOutSine', root: [8, -(d.hipH - seat) * 0.9, 0], lean: 34, fL: { foot: [d.thigh * 0.5, 0, d.hipHalf] }, fR: { foot: [d.thigh * 0.45, 0, d.hipHalf] }, L: { p: 45, a: 10, e: 30 }, R: { p: 45, a: 10, e: 30 } },
        { t: 0.8, ease: 'outCubic', root: [2, -2, 0], lean: 6, fL: { foot: [d.thigh * 0.2, 0, d.hipHalf] }, fR: { foot: [d.thigh * 0.1, 0, d.hipHalf] } },
        { t: 1, ...stand(d) },
      ];
    },
  },
  sit: {
    id: 'sit', notes: 'sit down onto a seat of height p.seat metres: anticipation lean, lower, settle back', dur: 1.3, blendIn: 0.05, blendOut: 0.4, hold: true,
    keys: (d, b, p) => {
      const seat = (p.seat ?? 0.46) * 100;
      return [
        { t: 0, ...stand(d) },
        { t: 0.25, root: [2, -4, 0], lean: 12, ...stand(d) },
        { t: 0.7, ease: 'inOutSine', root: [-6, -(d.hipH - seat), 0], lean: 22, fL: { foot: [d.thigh * 0.85, 0, d.hipHalf * 1.2] }, fR: { foot: [d.thigh * 0.8, 0, d.hipHalf * 1.2] }, L: { p: 25, a: 12, e: 35, s: 'open' }, R: { p: 25, a: 12, e: 35, s: 'open' } },
        { t: 1, ease: 'outCubic', root: [-6, -(d.hipH - seat), 0], lean: -2, chest: -3, head: { pitch: -2 }, fL: { foot: [d.thigh * 0.85, 0, d.hipHalf * 1.3] }, fR: { foot: [d.thigh * 0.8, 0, d.hipHalf * 1.3] }, L: onThigh(d), R: onThigh(d) },
      ];
    },
  },

  sitCross: {
    id: 'sitCross', notes: 'stand -> sit cross-legged on the floor (sukhasana), hands settle on the knees', dur: 1.8, blendIn: 0.05, blendOut: 0.4, hold: true,
    keys: (d) => sitDownKeys(d, crossLegs(d), { lean: 2, chest: -3, head: { pitch: 3 }, L: onKnee(d, 'relaxed'), R: onKnee(d, 'relaxed') }),
  },
  meditate: {
    id: 'meditate', notes: 'seated cross-legged, spine tall, hands in jnana mudra on the knees, slow breath, head slightly bowed', dur: 4, blendIn: 0.6, blendOut: 0.6, hold: true,
    keys: seatedClip(crossLegs, (d, u) => ({ lean: 1, chest: -4 - Math.sin(u * Math.PI * 2) * 1.5, shrug: Math.sin(u * Math.PI * 2) * 0.8, head: { pitch: 9 }, L: onKnee(d), R: onKnee(d) }), 4),
  },
  pooja: {
    id: 'pooja', notes: 'seated cross-legged prayer: hands join at the chest, raise toward the brow, bow, return', dur: 3.2, blendIn: 0.5, blendOut: 0.5, hold: true,
    keys: (d) => {
      const L0 = crossLegs(d);
      return [
        { t: 0, ...L0, lean: 2, L: onKnee(d, 'relaxed'), R: onKnee(d, 'relaxed') },
        { t: 0.22, ease: 'inOutSine', ...L0, lean: 2, chest: -2, L: joined(d), R: joined(d) },
        { t: 0.45, ease: 'inOutSine', ...L0, lean: 4, head: { pitch: -2 }, L: joined(d, 0.13, 0.03), R: joined(d, 0.13, 0.03) },
        { t: 0.7, ease: 'inOutCubic', ...L0, lean: 26, chest: 6, head: { pitch: 10 }, L: joined(d, 0.17, -0.07), R: joined(d, 0.17, -0.07) },
        { t: 1, ease: 'inOutSine', ...L0, lean: 3, chest: -2, head: { pitch: 6 }, L: joined(d), R: joined(d) },
      ];
    },
  },
  aarti: {
    id: 'aarti', notes: 'seated cross-legged, both hands hold the aarti plate and circle it clockwise before the deity (loops cleanly)', dur: 2.4, blendIn: 0.5, blendOut: 0.5, hold: true,
    keys: seatedClip(crossLegs, (d, u) => {
      const a = u * Math.PI * 2, r = d.H * 0.055;
      const c: V3 = [d.H * 0.2, -d.H * 0.12 + Math.sin(a) * r, -d.shHalf * 0.55];
      const off = Math.cos(a) * r; // lateral swing (+ toward the figure's left)
      return {
        lean: 6, chest: -2, twistC: Math.cos(a) * 4, head: { pitch: 4, yaw: Math.cos(a) * 3 },
        L: { ik: [c[0], c[1], c[2] - off + d.H * 0.035], pole: [-20, -30, 40], s: 'grip', w: 20 },
        R: { ik: [c[0], c[1], c[2] + off + d.H * 0.035], pole: [-20, -30, 40], s: 'grip', w: 20 },
      };
    }, 8),
  },
  offerFlowers: {
    id: 'offerFlowers', notes: 'seated: cupped hands lift flowers to the brow, then offer them forward with a release (pushpanjali)', dur: 2.2, blendIn: 0.4, blendOut: 0.5, hold: true,
    keys: (d) => {
      const L0 = crossLegs(d);
      const cup = (f: number, u: number, s: HandShape = 'pinch'): ArmSpec => ({ ik: [d.H * f, d.H * u, -d.shHalf * 0.8], pole: [-15, -30, 35], s, w: 30 });
      return [
        { t: 0, ...L0, lean: 3, L: cup(0.14, -0.12), R: cup(0.14, -0.12) },
        { t: 0.35, ease: 'inOutSine', ...L0, lean: 1, head: { pitch: -4 }, L: cup(0.11, 0.07), R: cup(0.11, 0.07) },
        { t: 0.5, ...L0, lean: 1, head: { pitch: 2 }, L: cup(0.11, 0.08), R: cup(0.11, 0.08) },
        { t: 0.72, ease: 'outCubic', ...L0, lean: 20, chest: 4, head: { pitch: 12 }, L: cup(0.27, -0.06, 'open'), R: cup(0.27, -0.06, 'open') },
        { t: 1, ease: 'inOutSine', ...L0, lean: 4, head: { pitch: 6 }, L: joined(d), R: joined(d) },
      ];
    },
  },
  despair: {
    id: 'despair', notes: 'grief overwhelms: knees give, sink onto the heels, shoulders fall, head bowed into one hand (Arjuna on the chariot)', dur: 2.2, blendIn: 0.1, blendOut: 0.5, hold: true,
    keys: (d) => {
      const H0 = heelSit(d);
      const brow: ArmSpec = { ik: [d.H * 0.13, d.H * 0.02, -d.shHalf * 0.55], pole: [-5, -45, 35], s: 'open', w: 75 };
      return [
        { t: 0, ...stand(d), lean: 8, head: { pitch: 14 } },
        { t: 0.22, root: [0, -6, 0], lean: 14, head: { pitch: 18 }, shrug: -2, ...stand(d), L: { p: 15, a: 10, e: 30 }, R: { p: 30, a: 10, e: 60, s: 'open' } },
        { t: 0.6, ease: 'inCubic', ...H0, lean: 26, chest: 14, head: { pitch: 26 }, shrug: -3, L: onThigh(d), R: brow },
        { t: 0.78, ease: 'outCubic', ...H0, root: [H0.root![0], H0.root![1] + 2, 0], lean: 20, chest: 12, head: { pitch: 24 }, shrug: -3, L: onThigh(d), R: brow },
        { t: 1, ease: 'inOutSine', ...H0, lean: 22, chest: 14, head: { pitch: 28, tilt: -5 }, shrug: -4, L: onThigh(d), R: brow },
      ];
    },
  },
  sitHeels: {
    id: 'sitHeels', notes: 'stand -> kneel and sit back on the heels (vajrasana), hands on the thighs', dur: 1.7, blendIn: 0.05, blendOut: 0.4, hold: true,
    keys: (d) => sitDownKeys(d, heelSit(d), { lean: 2, chest: -2, L: onThigh(d), R: onThigh(d) }),
  },
  prayHeels: {
    id: 'prayHeels', notes: 'seated on the heels, palms joined, head bowed in prayer', dur: 1.4, blendIn: 0.5, blendOut: 0.5, hold: true,
    keys: (d) => [
      { t: 0, ...heelSit(d), lean: 2, L: onThigh(d), R: onThigh(d) },
      { t: 0.5, ease: 'inOutSine', ...heelSit(d), lean: 3, head: { pitch: 10 }, L: joined(d), R: joined(d) },
      { t: 1, ...heelSit(d), lean: 4, head: { pitch: 14 }, L: joined(d), R: joined(d) },
    ],
  },
  pranam: {
    id: 'pranam', notes: 'from sitting on the heels: fold forward, palms slide out on the floor, brow toward the ground, hold, rise', dur: 3.0, blendIn: 0.5, blendOut: 0.5, hold: true,
    keys: (d) => {
      const H0 = heelSit(d);
      const floor = (f: number): ArmSpec => ({ ik: [d.H * f, -d.H * 0.2, -d.shHalf * 0.15], pole: [-10, 20, 30], s: 'flat', w: -70 });
      return [
        { t: 0, ...H0, lean: 3, L: joined(d), R: joined(d) },
        { t: 0.4, ease: 'inOutCubic', ...H0, root: [(H0.root![0]) + 4, H0.root![1] - 2, 0], lean: 72, chest: 10, head: { pitch: 10 }, L: floor(0.16), R: floor(0.16) },
        { t: 0.7, ...H0, root: [(H0.root![0]) + 4, H0.root![1] - 2, 0], lean: 76, chest: 12, head: { pitch: 14 }, L: floor(0.17), R: floor(0.17) },
        { t: 1, ease: 'inOutCubic', ...H0, lean: 3, head: { pitch: 6 }, L: joined(d), R: joined(d) },
      ];
    },
  },
  give: {
    id: 'give', notes: 'hand an object forward (right hand). Ownership transfers at u=0.6 (see Scene handoff)', dur: 1.4, blendIn: 0.2, blendOut: 0.4, upperOnly: true,
    keys: (d) => [
      { t: 0, R: { p: 30, a: 10, e: 70, s: 'grip' } },
      { t: 0.15, R: { p: 25, a: 10, e: 85, s: 'grip' }, lean: -2 },
      { t: 0.55, ease: 'inOutSine', R: { p: 72, a: 6, e: 18, s: 'grip', w: -10 }, lean: 8, head: { pitch: 8 } },
      { t: 0.7, R: { p: 72, a: 6, e: 18, s: 'open', w: -10 }, lean: 8, head: { pitch: 8 } },
      { t: 1, R: { p: 25, a: 10, e: 30, s: 'relaxed' }, lean: 2 },
    ],
  },
  receive: {
    id: 'receive', notes: 'reach forward palm up, close on the object, draw it in', dur: 1.4, blendIn: 0.2, blendOut: 0.4, upperOnly: true,
    keys: () => [
      { t: 0, R: { p: 20, a: 10, e: 20 } },
      { t: 0.45, ease: 'inOutSine', R: { p: 68, a: 6, e: 22, s: 'open', w: -40 }, lean: 6, head: { pitch: 10 } },
      { t: 0.62, R: { p: 70, a: 6, e: 22, s: 'grip', w: -20 }, lean: 6, head: { pitch: 8 } },
      { t: 1, R: { p: 35, a: 10, e: 80, s: 'grip' }, lean: 0 },
    ],
  },
  // ----- archery (body yaw faces the target; chest twists so the bow shoulder leads) -----
  bowReady: {
    id: 'bowReady', notes: 'archer stance: bow lowered and canted, arrow nocked, string hand resting on the string', dur: 0.8, blendIn: 0.4, blendOut: 0.4, hold: true,
    keys: (d, b, p) => [archerKey(d, (p.aim ?? 0) - 20, 0, false, p.side)],
  },
  bowDraw: {
    id: 'bowDraw', notes: 'raise the bow while drawing (anticipation dip, then one smooth pull) to the anchor at the cheek; hold at end', dur: 1.2, blendIn: 0.3, blendOut: 0.4, hold: true,
    keys: (d, b, p) => {
      const A = p.aim ?? 0, S = p.side;
      return [
        archerKey(d, A - 20, 0, false, S),
        { ...archerKey(d, A - 23, 0.04, false, S), t: 0.14, ease: 'inOutSine' },     // settle / breathe in
        { ...archerKey(d, A - 6, 0.35, false, S), t: 0.5, ease: 'inOutSine' },       // raise + start the pull
        { ...archerKey(d, A, 0.92, false, S), t: 0.85, ease: 'outCubic' },           // pull to the cheek
        { ...archerKey(d, A, 1, false, S), t: 1, ease: 'inOutSine' },                // settle into full draw
      ];
    },
  },
  bowRelease: {
    id: 'bowRelease', notes: 'release: string hand flies back past the ear (follow-through), bow arm kicks forward and recoils, then lowers', dur: 1.0, blendIn: 0.0, blendOut: 0.5,
    keys: (d, b, p) => {
      const A = p.aim ?? 0, S = p.side;
      return [
        { ...archerKey(d, A, 1, false, S), t: 0 },
        { ...archerKey(d, A + 2, 1.3, true, S), t: 0.08, ease: 'outCubic' },
        { ...archerKey(d, A + 4, 1.36, true, S), t: 0.3, ease: 'outCubic' },
        { ...archerKey(d, A - 4, 1.2, true, S), t: 0.55, ease: 'inOutSine' },
        { ...archerKey(d, A - 18, 0.05, false, S), t: 1, ease: 'inOutSine' },
      ];
    },
  },
  // ----- mace -----
  maceRest: {
    id: 'maceRest', notes: 'mace resting on the right shoulder, head behind', dur: 1, blendIn: 0.4, blendOut: 0.4, upperOnly: true, hold: true,
    keys: (d) => [{ t: 0, R: { ik: [8, -d.upper * 0.15, 4], pole: [-10, -40, 30], s: 'grip', w: 70 } }],
  },
  maceSwing: {
    id: 'maceSwing', notes: 'two-hand overhead strike: wind-up (anticipation), arc, impact, recovery; stable wide footwork', dur: 1.3, blendIn: 0.25, blendOut: 0.4,
    keys: (d) => {
      const ft = { fL: { foot: [22, 0, d.hipHalf * 1.4] as V3 }, fR: { foot: [-22, 0, d.hipHalf * 1.4] as V3 } };
      return [
        { t: 0, ...ft, root: [0, -5, 0], R: { p: 40, a: 10, e: 60, s: 'grip' }, L: { p: 40, a: 10, e: 60, s: 'grip' } },
        { t: 0.35, ...ft, ease: 'inOutSine', root: [-6, -4, 0], lean: -14, twistC: -25, R: { p: 175, a: 12, e: 40, s: 'grip' }, L: { p: 170, a: 8, e: 45, s: 'grip' }, head: { pitch: -6 } },
        { t: 0.55, ...ft, ease: 'inCubic', root: [8, -12, 0], lean: 32, twistC: 10, R: { p: 70, a: 6, e: 5, s: 'grip' }, L: { p: 72, a: 4, e: 8, s: 'grip' } },
        { t: 0.68, ...ft, root: [9, -13, 0], lean: 36, twistC: 12, R: { p: 62, a: 6, e: 6, s: 'grip' }, L: { p: 64, a: 4, e: 8, s: 'grip' } },
        { t: 1, ...ft, ease: 'inOutSine', root: [0, -5, 0], lean: 6, R: { p: 40, a: 10, e: 60, s: 'grip' }, L: { p: 40, a: 10, e: 60, s: 'grip' } },
      ];
    },
  },
  swordStrike: {
    id: 'swordStrike', notes: 'diagonal cut: chamber high, step, cut through, recover guard', dur: 1.0, blendIn: 0.2, blendOut: 0.4,
    keys: (d) => [
      { t: 0, R: { p: 50, a: 20, e: 70, s: 'grip' }, fL: { foot: [16, 0, d.hipHalf * 1.3] }, fR: { foot: [-16, 0, d.hipHalf * 1.3] } },
      { t: 0.35, R: { p: 160, a: 25, e: 70, s: 'grip' }, twistC: -20, lean: -6, fL: { foot: [16, 0, d.hipHalf * 1.3] }, fR: { foot: [-16, 0, d.hipHalf * 1.3] } },
      { t: 0.6, ease: 'inCubic', R: { p: 45, a: 5, e: 5, s: 'grip' }, twistC: 18, lean: 18, root: [10, -8, 0], fL: { foot: [34, 0, d.hipHalf * 1.3] }, fR: { foot: [-16, 0, d.hipHalf * 1.3] } },
      { t: 1, R: { p: 55, a: 20, e: 65, s: 'grip' }, root: [6, -4, 0], fL: { foot: [30, 0, d.hipHalf * 1.3] }, fR: { foot: [-14, 0, d.hipHalf * 1.3] } },
    ],
  },
  block: {
    id: 'block', notes: 'raise forearm/shield across the head, brace', dur: 0.8, blendIn: 0.12, blendOut: 0.4, hold: true,
    keys: (d) => [{ t: 0, L: { p: 120, a: 20, e: 70, s: 'fist' }, R: { p: 40, a: 15, e: 60, s: 'grip' }, lean: -4, root: [-3, -6, 0], fL: { foot: [14, 0, d.hipHalf * 1.4] }, fR: { foot: [-20, 0, d.hipHalf * 1.4] } }],
  },
  spearThrust: {
    id: 'spearThrust', notes: 'pull back, lunge, extend, recover', dur: 1.0, blendIn: 0.2, blendOut: 0.4,
    keys: (d) => [
      { t: 0, R: { p: 70, a: 10, e: 60, s: 'grip' }, L: { p: 60, a: 5, e: 40, s: 'grip' }, fL: { foot: [18, 0, d.hipHalf * 1.3] }, fR: { foot: [-18, 0, d.hipHalf * 1.3] } },
      { t: 0.35, R: { p: 40, a: 10, e: 100, s: 'grip' }, L: { p: 50, a: 5, e: 60, s: 'grip' }, lean: -6, root: [-6, -4, 0], fL: { foot: [18, 0, d.hipHalf * 1.3] }, fR: { foot: [-18, 0, d.hipHalf * 1.3] } },
      { t: 0.6, ease: 'inCubic', R: { p: 85, a: 5, e: 2, s: 'grip' }, L: { p: 80, a: 5, e: 10, s: 'grip' }, lean: 20, root: [14, -10, 0], fL: { foot: [40, 0, d.hipHalf * 1.3] }, fR: { foot: [-18, 0, d.hipHalf * 1.3], pitch: -20, toePivot: true } },
      { t: 1, R: { p: 70, a: 10, e: 50, s: 'grip' }, L: { p: 60, a: 5, e: 40, s: 'grip' }, root: [6, -4, 0], fL: { foot: [34, 0, d.hipHalf * 1.3] }, fR: { foot: [-14, 0, d.hipHalf * 1.3] } },
    ],
  },
  conch: {
    id: 'conch', notes: 'raise the conch to the lips with both hands, chest expands', dur: 2.0, blendIn: 0.4, blendOut: 0.5, upperOnly: true, hold: true,
    keys: (d) => [{ t: 0, R: { ik: [d.H * 0.1, d.H * 0.065, -d.shHalf * 0.7], pole: [-10, -30, 40], s: 'grip', w: 40 }, L: { ik: [d.H * 0.14, d.H * 0.07, -d.shHalf * 0.9], pole: [-10, -30, 40], s: 'grip', w: 40 }, chest: -6, head: { pitch: -10 } }],
  },
  // ----- whole-body dynamics -----
  jump: {
    id: 'jump', notes: 'crouch (anticipation), extend, airborne tuck, land with compression, settle', dur: 1.2, blendIn: 0.1, blendOut: 0.25,
    keys: (d) => [
      { t: 0, ...stand(d) },
      { t: 0.22, ease: 'inOutSine', root: [2, -d.thigh * 0.45, 0], lean: 28, L: { p: -35, a: 10, e: 20 }, R: { p: -35, a: 10, e: 20 }, fL: { foot: [6, 0, d.hipHalf] }, fR: { foot: [-6, 0, d.hipHalf] } },
      { t: 0.34, ease: 'outCubic', root: [0, 2, 0], lean: -4, L: { p: 150, a: 15, e: 10, s: 'open' }, R: { p: 150, a: 15, e: 10, s: 'open' }, fL: { foot: [-2, 0, d.hipHalf], pitch: -40, toePivot: true }, fR: { foot: [-6, 0, d.hipHalf], pitch: -40, toePivot: true } },
      { t: 0.55, root: [0, 6, 0], lean: 12, L: { p: 70, a: 15, e: 40 }, R: { p: 70, a: 15, e: 40 }, fL: { foot: [14, d.thigh * 0.55, d.hipHalf] }, fR: { foot: [4, d.thigh * 0.45, d.hipHalf] } },
      { t: 0.76, ease: 'inCubic', root: [0, -d.thigh * 0.4, 0], lean: 24, L: { p: 45, a: 25, e: 30 }, R: { p: 45, a: 25, e: 30 }, fL: { foot: [10, 0, d.hipHalf * 1.3] }, fR: { foot: [-10, 0, d.hipHalf * 1.3] } },
      { t: 1, ease: 'inOutSine', ...stand(d) },
    ],
    airborne: (u, p) => {
      const a = 0.32, b = 0.76;
      if (u < a || u > b) return 0;
      const x = (u - a) / (b - a);
      return 4 * x * (1 - x) * (p.height ?? 0.7);
    },
  },
  fall: {
    id: 'fall', notes: 'non-graphic fall: stagger back, knees buckle, sit-fall to the ground, settle (no injury shown)', dur: 1.6, blendIn: 0.1, blendOut: 0.5, hold: true,
    keys: (d) => [
      { t: 0, ...stand(d) },
      { t: 0.2, ease: 'outCubic', root: [-10, -3, 0], lean: -18, head: { pitch: -12 }, L: { p: 60, a: 35, e: 30, s: 'open' }, R: { p: 50, a: 35, e: 30, s: 'open' }, fL: { foot: [10, 0, d.hipHalf * 1.4] }, fR: { foot: [-22, 0, d.hipHalf * 1.4] } },
      { t: 0.55, ease: 'inCubic', root: [-14, -d.hipH * 0.5, 0], lean: 10, head: { pitch: 8 }, L: { p: 20, a: 30, e: 30 }, R: { p: 10, a: 30, e: 30 }, fL: { foot: [22, 0, d.hipHalf * 1.4] }, fR: { foot: [4, 0, d.hipHalf * 1.4] } },
      { t: 0.8, ease: 'outCubic', root: [-18, -(d.hipH - 10), 0], lean: -22, head: { pitch: 10 }, L: { p: -30, a: 25, e: 10, s: 'open' }, R: { p: -35, a: 25, e: 10, s: 'open' }, fL: { foot: [d.thigh + 12, 0, d.hipHalf * 1.4] }, fR: { foot: [d.thigh + 4, 0, d.hipHalf * 1.4] } },
      { t: 1, root: [-18, -(d.hipH - 10), 0], lean: -18, head: { pitch: 16 }, L: { p: -30, a: 25, e: 10, s: 'open' }, R: { p: -35, a: 25, e: 10, s: 'open' }, fL: { foot: [d.thigh + 14, 0, d.hipHalf * 1.4] }, fR: { foot: [d.thigh + 6, 0, d.hipHalf * 1.4] } },
    ],
  },
  fly: {
    id: 'fly', notes: 'elevated flight (only for narrated celestial travel): body inclined forward, arms forward, legs trail', dur: 1, blendIn: 0.5, blendOut: 0.5, hold: true,
    keys: (d) => [{ t: 0, lean: 62, chest: -8, head: { pitch: -40 }, L: { p: 150, a: 12, e: 12, s: 'flat' }, R: { p: 130, a: 14, e: 20, s: 'flat' }, fL: { foot: [-30, 18, d.hipHalf], pitch: -50 }, fR: { foot: [-38, 8, d.hipHalf], pitch: -55 } }],
    airborne: (u, p) => (p.height ?? 3) * Math.min(1, u * 4),
  },
  lookAround: {
    id: 'lookAround', notes: 'head turns left then right, searching', dur: 2.4, blendIn: 0.3, blendOut: 0.4, upperOnly: true,
    keys: () => [{ t: 0, head: { yaw: 0 } }, { t: 0.3, head: { yaw: 45 } }, { t: 0.7, head: { yaw: -45 } }, { t: 1, head: { yaw: 0 } }],
  },
  grieve: {
    id: 'grieve', notes: 'head bowed, hand to the face, shoulders drop', dur: 2, blendIn: 0.6, blendOut: 0.6, upperOnly: true, hold: true,
    keys: (d) => [{ t: 0, lean: 14, chest: 10, head: { pitch: 26, tilt: -6 }, shrug: -2, R: { ik: [d.H * 0.1, d.H * 0.085, -d.shHalf * 0.6], pole: [-10, -40, 30], s: 'flat', w: 70 }, L: { p: 10, a: 6, e: 30 } }],
  },
};

// archery key: draw ∈ [0..1.4]; 0 = string hand resting on the string at the bow, 1 = full draw at the cheek,
// > 1 = follow-through after the release. `side` = the BOW hand ('L' default; 'R' mirrors the whole stance,
// used for archers who face screen-left so their chest, not their back, is toward camera).
function archerKey(d: Dims, aim: number, draw: number, released = false, side?: 'L' | 'R'): KeySpec {
  const a = (aim * Math.PI) / 180;
  const reach = d.upper + d.fore * 0.97;
  const bowHand: V3 = [Math.cos(a) * reach, Math.sin(a) * reach, -d.shHalf * 0.25];
  // string rest point (draw 0): just behind the bow hand, along the aim line, in the draw shoulder's frame
  const rest: V3 = [bowHand[0] + d.shHalf * 1.55 - 16, bowHand[1] + 1, -d.shHalf * 1.15];
  // anchor: the string hand at the cheek / jaw line, a little below the eye
  const anchor: V3 = [d.shHalf * 1.05 + 7, d.H * 0.085, -d.shHalf * 0.92];
  const k = Math.min(draw, 1), over = Math.max(0, draw - 1);
  const dh: V3 = [lerp(rest[0], anchor[0], k) - over * 30, lerp(rest[1], anchor[1], k) + over * 3, lerp(rest[2], anchor[2], k) + over * 9];
  // draw elbow: points straight back at shoulder height when drawn (in line with the arrow), low when resting
  const elbowPole: V3 = [-60, lerp(-30, 4, k) + over * 8, lerp(18, 8, k)];
  const key: KeySpec = {
    t: 0,
    root: [0, -3 - k * 1.5, 0], lean: 3 - aim * 0.12, chest: -k * 2, twistP: 28, twistC: lerp(50, 62, k), head: { yaw: -40, pitch: -aim * 0.6, tilt: 4 + k * 3 },
    L: { ik: bowHand, pole: [-10, -40, 40], s: 'grip', w: 0 },
    R: { ik: dh, pole: elbowPole, s: released ? 'open' : 'pinch', w: released ? -25 : lerp(-10, 12, k) },
    fL: { foot: [d.H * 0.11, 0, d.hipHalf * 1.1] }, fR: { foot: [-d.H * 0.1, 0, d.hipHalf * 1.4] },
  };
  return side === 'R' ? mirrorKey(key) : key;
}
/** swap left/right limbs and negate yaw-like angles: a mirror-image stance (left-handed version of a clip) */
export function mirrorKey(k: KeySpec): KeySpec {
  const m: any = { ...k, L: k.R, R: k.L, fL: k.fR, fR: k.fL };
  if (k.twistP !== undefined) m.twistP = -k.twistP;
  if (k.twistC !== undefined) m.twistC = -k.twistC;
  if (k.bend !== undefined) m.bend = -k.bend;
  if (k.head) m.head = { ...k.head, yaw: -(k.head.yaw ?? 0), tilt: -(k.head.tilt ?? 0) };
  return m;
}

// ---------- evaluation ----------
const clipCache = new Map<string, { key: KeySpec; pose: Pose }[]>();
export const actionPose = (b: Build, id: string, u: number, p: ActionParams = {}): Pose => {
  const a = ACTIONS[id] ?? ACTIONS.idle;
  const ck = id + JSON.stringify(p) + b.height + b.shoulderW + b.hipW;
  let keys = clipCache.get(ck);
  if (!keys) {
    const d = dims(b);
    keys = a.keys(d, b, p).map((k) => ({ key: k, pose: keyToPose(b, k) }));
    clipCache.set(ck, keys);
  }
  const t = clamp(u);
  if (t <= keys[0].key.t) return keys[0].pose;
  for (let i = 0; i < keys.length - 1; i++) {
    const A = keys[i], B = keys[i + 1];
    if (t <= B.key.t) return mixPose(A.pose, B.pose, ease(B.key.ease ?? 'inOutSine', (t - A.key.t) / Math.max(1e-6, B.key.t - A.key.t)));
  }
  return keys[keys.length - 1].pose;
};
