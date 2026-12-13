// Gait engine: a real articulated walk/run, driven by DISTANCE TRAVELLED so stance feet are
// world-locked (no foot sliding) at any speed.
//
// Cycle phase φ ∈ [0,1): one full left+right cycle. Left foot contacts at φ=0, right at φ=0.5.
// Named phases per leg (local phase p, stance fraction = duty):
//   contact   p≈0            heel strikes, toes up (heelStrike deg)
//   loading   0..0.12·duty   foot rolls flat, support knee flexes (bounce low point for walks)
//   midStance ..0.55·duty    support foot flat & locked, body passes over it (bounce high point)
//   heelRise  ..duty         heel lifts, foot pivots about the locked toe
//   toeOff    p=duty         toe leaves the ground (toeOff deg)
//   swing     duty..1        free leg swings via hip+knee (IK), foot clears by `lift`
//   passing   ≈(duty+1)/2    swing foot passes the support foot, knee most bent
//   next contact p→1
import { Build } from '../characters/schema';
import { clamp, lerp, smooth, TAU } from '../core/math';
import { armFK, dims, Pose, standPose } from '../rig/skeleton';

export type GaitProfile = {
  id: string; notes: string;
  stride: number; // step length as fraction of leg length at normal walk (0.55..0.85)
  speed: number; // comfortable walk speed m/s (cadence follows from speed / step)
  duty: number; // stance fraction for walking (0.58..0.66)
  bounce: number; // pelvis vertical bob cm
  lift: number; // swing foot clearance cm
  heelStrike: number; toeOff: number; // foot angles deg
  pelvisTwist: number; hipDrop: number; sway: number; // deg, deg, cm lateral weight shift
  chestCounter: number; armSwing: number; elbow: number; armOut: number; // deg
  lean: number; chestUp: number; // deg (+ forward); chestUp = proud chest (negative chest pitch)
  headBob: number; // 0 = perfectly stabilised head, 1 = follows body
  width: number; // step width multiplier
  cloth: number; // cloth follow-through multiplier
  run: { stride: number; duty: number; lean: number; arm: number; knee: number };
};

const base: GaitProfile = {
  id: 'neutral', notes: 'baseline human walk',
  stride: 0.72, speed: 1.3, duty: 0.62, bounce: 2.2, lift: 7, heelStrike: 16, toeOff: 28,
  pelvisTwist: 6, hipDrop: 3, sway: 1.6, chestCounter: 7, armSwing: 20, elbow: 14, armOut: 7,
  lean: 3, chestUp: 0, headBob: 0.3, width: 1, cloth: 1,
  run: { stride: 1.35, duty: 0.36, lean: 12, arm: 38, knee: 1 },
};
const P = (o: Partial<GaitProfile> & { id: string; notes: string }): GaitProfile => ({ ...base, ...o, run: { ...base.run, ...(o.run ?? {}) } });

/** per-character gait profiles. Each is tuned to body, role and temperament (see style guide). */
export const GAITS: Record<string, GaitProfile> = {
  neutral: base,
  krishna: P({ id: 'krishna', notes: 'relaxed, balanced, assured, economical; light heel, easy arm swing, calm stable head', stride: 0.74, speed: 1.25, bounce: 1.6, pelvisTwist: 7, chestCounter: 8, armSwing: 18, elbow: 18, lean: 2, headBob: 0.15, sway: 1.8, cloth: 1.2 }),
  arjuna: P({ id: 'arjuna', notes: 'alert, athletic, forward-ready; brisk cadence, shoulders square for bow handling, gaze ahead', stride: 0.8, speed: 1.45, bounce: 2.0, pelvisTwist: 5, chestCounter: 5, armSwing: 16, elbow: 20, lean: 5, chestUp: 3, headBob: 0.1, lift: 8 }),
  yudhishthira: P({ id: 'yudhishthira', notes: 'measured, upright, deliberate; minimal bounce and restrained arms', stride: 0.66, speed: 1.05, bounce: 1.0, pelvisTwist: 4, chestCounter: 4, armSwing: 9, elbow: 22, lean: 0, chestUp: 4, headBob: 0.05, duty: 0.64 }),
  bhima: P({ id: 'bhima', notes: 'heavy, powerful, grounded; wide base, strong weight transfer and shoulder roll, flat-footed contact', stride: 0.7, speed: 1.3, bounce: 3.2, heelStrike: 9, toeOff: 20, pelvisTwist: 5, hipDrop: 4.5, sway: 4.2, chestCounter: 11, armSwing: 22, elbow: 24, armOut: 16, lean: 6, width: 1.55, headBob: 0.45, lift: 6 }),
  nakula: P({ id: 'nakula', notes: 'light, refined, balanced; smooth foot placement, restrained upper body', stride: 0.76, speed: 1.4, bounce: 1.7, heelStrike: 14, pelvisTwist: 6, chestCounter: 5, armSwing: 15, elbow: 12, lean: 2, headBob: 0.15, width: 0.85 }),
  sahadeva: P({ id: 'sahadeva', notes: 'quiet, observant, precise; restrained stride, slight forward attention', stride: 0.64, speed: 1.15, bounce: 1.3, pelvisTwist: 4, chestCounter: 4, armSwing: 10, elbow: 20, lean: 4, headBob: 0.1, width: 0.9 }),
  draupadi: P({ id: 'draupadi', notes: 'poised, self-possessed, confident; narrow line, controlled hip shift, stable drape, purposeful arms', stride: 0.6, speed: 1.15, bounce: 1.2, heelStrike: 10, pelvisTwist: 8, hipDrop: 4, sway: 1.4, chestCounter: 4, armSwing: 11, elbow: 24, armOut: 9, lean: 0, chestUp: 3, width: 0.55, headBob: 0.1, lift: 5, cloth: 1.3 }),
  karna: P({ id: 'karna', notes: 'disciplined, proud, controlled; steady long stride, chest lifted, restrained arms', stride: 0.82, speed: 1.4, bounce: 1.6, pelvisTwist: 5, chestCounter: 4, armSwing: 11, elbow: 14, lean: 1, chestUp: 5, headBob: 0.1 }),
  bhishma: P({ id: 'bhishma', notes: 'elderly but authoritative; shorter stride, slower pace, reduced joint range, upright will over a slight stoop', stride: 0.56, speed: 0.95, bounce: 1.1, heelStrike: 10, toeOff: 18, pelvisTwist: 4, chestCounter: 4, armSwing: 10, elbow: 18, lean: 3, chestUp: 2, headBob: 0.25, lift: 5, duty: 0.66 }),
  drona: P({ id: 'drona', notes: 'formal, experienced, compact; economical steps with warrior readiness', stride: 0.62, speed: 1.1, bounce: 1.2, pelvisTwist: 4, chestCounter: 5, armSwing: 12, elbow: 22, lean: 4, headBob: 0.15, duty: 0.64 }),
  duryodhana: P({ id: 'duryodhana', notes: 'forceful, proud, broad-based; chest out, shoulders rolling, confident without stomping', stride: 0.76, speed: 1.35, bounce: 2.4, pelvisTwist: 6, hipDrop: 3.5, sway: 3, chestCounter: 9, armSwing: 20, elbow: 16, armOut: 13, lean: -1, chestUp: 6, width: 1.3, headBob: 0.3 }),
  shakuni: P({ id: 'shakuni', notes: 'measured, watchful, deliberate; small steps, upper body leads slightly, hands kept close (no invented limp)', stride: 0.55, speed: 1.0, bounce: 1.0, pelvisTwist: 3, chestCounter: 6, armSwing: 6, elbow: 40, armOut: 4, lean: 7, headBob: 0.1, duty: 0.65 }),
  kunti: P({ id: 'kunti', notes: 'mature, restrained; short even steps, quiet arms', stride: 0.52, speed: 0.95, bounce: 0.9, pelvisTwist: 5, chestCounter: 3, armSwing: 7, elbow: 26, lean: 3, width: 0.6, headBob: 0.1, lift: 4 }),
  gandhari: P({ id: 'gandhari', notes: 'stoic, careful (blindfolded): short cautious steps, head level', stride: 0.48, speed: 0.85, bounce: 0.8, pelvisTwist: 4, chestCounter: 3, armSwing: 6, elbow: 30, lean: 1, width: 0.6, headBob: 0.05, lift: 4, duty: 0.68 }),
  elderKing: P({ id: 'elderKing', notes: 'heavy elder; slow, wide, careful', stride: 0.5, speed: 0.8, bounce: 1.2, pelvisTwist: 3, sway: 3, chestCounter: 4, armSwing: 8, elbow: 24, armOut: 12, lean: 4, width: 1.3, lift: 4, duty: 0.68 }),
  vidura: P({ id: 'vidura', notes: 'modest, composed; even steps, hands near the body', stride: 0.62, speed: 1.1, bounce: 1.2, pelvisTwist: 4, chestCounter: 4, armSwing: 9, elbow: 30, lean: 3, headBob: 0.1 }),
  messenger: P({ id: 'messenger', notes: 'hurried courier: quick light steps, forward lean, active arms', stride: 0.78, speed: 1.6, bounce: 2.4, pelvisTwist: 7, chestCounter: 7, armSwing: 24, elbow: 30, lean: 7, headBob: 0.35, lift: 8 }),
  soldier: P({ id: 'soldier', notes: 'marching foot soldier', stride: 0.74, speed: 1.4, bounce: 2.0, armSwing: 14, elbow: 25, lean: 2 }),
};
export const gaitFor = (id: string) => GAITS[id] ?? base;

export type GaitState = { pose: Pose; sway: number; phase: number };

/** pose for walking/running at speed v (m/s), cycle phase φ. `run` 0..1 blends walk→run. */
export const gaitPose = (b: Build, g: GaitProfile, phase: number, v: number, run = 0, carry: { L?: boolean; R?: boolean } = {}): GaitState => {
  const d = dims(b);
  const legL = d.thigh + d.shin;
  const st = standPose(b, { width: g.width });
  const duty = lerp(g.duty, g.run.duty, run);
  const S = strideLen(b, g, v, run) * 100; // full cycle length cm
  const amp = clamp(v / 0.25, 0, 1); // fade gait in from rest
  const w = d.hipHalf * g.width * lerp(1.05, 0.8, run);
  const leg = (off: number, side: 1 | -1) => {
    const p = (((phase + off) % 1) + 1) % 1;
    let f: number, u: number, pitch: number, toePivot = false;
    if (p < duty) {
      const s = p / duty; // 0..1 through stance
      f = lerp(S * duty * 0.5, -S * duty * 0.5, s);
      u = 0;
      // contact: heel strike -> loading roll to flat
      pitch = s < 0.14 ? lerp(g.heelStrike * (1 - run * 0.7), 0, smooth(0, 0.14, s)) : 0;
      // heel-rise -> toe-off: pivot about the locked toe
      if (s > 0.62) {
        toePivot = true;
        pitch = -lerp(0, g.toeOff * (1 + run * 0.4), smooth(0.62, 1, s));
      }
    } else {
      const s = (p - duty) / (1 - duty); // 0..1 through swing
      const e = s * s * (3 - 2 * s);
      f = lerp(-S * duty * 0.5, S * duty * 0.5, e);
      const liftH = g.lift * (1 + run * 1.6 * g.run.knee) * (0.6 + 0.4 * clamp(v / g.speed, 0, 1.5));
      u = Math.sin(Math.PI * Math.min(1, s * 1.15)) * liftH;
      pitch = lerp(-g.toeOff * 0.8, g.heelStrike * (1 - run * 0.7), smooth(0.05, 0.95, s));
      if (run > 0) {
        // running swing: heel kicks up behind before the knee drives forward
        f -= Math.sin(Math.PI * Math.min(1, s * 1.6)) * S * 0.12 * run;
        u += Math.sin(Math.PI * Math.min(1, s * 1.4)) * legL * 0.22 * run;
      }
    }
    const fs = st[side === 1 ? 'legL' : 'legR'].foot;
    return {
      foot: [lerp(fs[0], f, amp), u * amp, lerp(fs[2], w, amp)] as [number, number, number],
      pitch: pitch * amp, toePivot: toePivot && amp > 0.5,
    };
  };
  const lg = leg(0, 1), rg = leg(0.5, -1);
  const c2 = Math.cos(TAU * phase);
  const s2 = Math.sin(TAU * phase);
  // pelvis bounce: walk = low at contacts (2x per cycle), run = low at mid-stance
  const c4 = Math.cos(2 * TAU * phase);
  const bounceWalk = -g.bounce * (1 + c4) * 0.5;
  const bounceRun = -g.bounce * 2.2 * (1 + Math.cos(2 * TAU * (phase - duty * 0.5))) * 0.5;
  const drop = (lerp(bounceWalk, bounceRun, run) - lerp(0, d.H * 0.035, run)) * amp;
  const armA = lerp(g.armSwing, g.run.arm, run) * amp * clamp(v / g.speed, 0.4, 1.4);
  const elb = lerp(g.elbow, 85, run);
  const swingArm = (sgn: number, carried?: boolean) => {
    const pitch = sgn * armA * (carried ? 0.35 : 1);
    return armFK(d, pitch, g.armOut + (carried ? 4 : 0), elb + Math.max(0, pitch) * 0.5 + (carried ? 25 : 0), { shape: run > 0.5 ? 'fist' : 'relaxed', wrist: -6 });
  };
  const pose: Pose = {
    ...st,
    root: [0, drop, g.sway * c2 * amp * (1 - run * 0.5)],
    lean: (g.lean + lerp(0, g.run.lean, run)) * amp + (st.lean ?? 0),
    chest: -g.chestUp + Math.sin(2 * TAU * phase) * 0.6 * amp,
    bend: 0,
    twistP: g.pelvisTwist * c2 * amp * (1 + run * 0.5),
    twistC: -g.chestCounter * c2 * amp * (1 + run * 0.6),
    hipDrop: g.hipDrop * s2 * amp,
    shrug: 0,
    head: { pitch: -(g.lean + g.run.lean * run) * 0.6 * amp - drop * (1 - g.headBob) * 0.05, yaw: g.chestCounter * c2 * amp * 0.3, tilt: -g.hipDrop * s2 * 0.4 * amp },
    armL: swingArm(-c2, carry.L), // left arm forward when the right leg is forward (φ≈0.5)
    armR: swingArm(c2, carry.R),
    legL: lg, legR: rg,
  };
  return { pose, sway: Math.sin(TAU * phase * 2 - 0.9) * 0.6 * g.cloth * amp + clamp(v / 3, 0, 1) * 0.6 * g.cloth, phase };
};

/** full-cycle stride length in metres at speed v */
export const strideLen = (b: Build, g: GaitProfile, v: number, run = 0) => {
  const legM = (b.height * b.legRatio) / 100;
  const k = lerp(g.stride, g.run.stride, run) * (0.75 + 0.25 * clamp(v / Math.max(0.3, g.speed * (1 + run * 1.8)), 0.4, 1.8));
  return 2 * legM * k;
};
/** run blend for a given speed: walk below ~1.25x comfortable speed, run above ~1.9x */
export const runAmount = (g: GaitProfile, v: number) => smooth(g.speed * 1.35, g.speed * 1.9, v);
