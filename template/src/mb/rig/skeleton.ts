// Articulated skeleton: pivot hierarchy, FK/IK and view projection.
//
// Body-local frame (centimetres):  f = forward, u = up, l = character's LEFT.
// Root = ground point under the pelvis. Hierarchy:
//   root -> pelvis -> (hipL/R -> kneeL/R -> ankleL/R -> toe) and pelvis -> waist -> chest(shoulder line)
//   chest -> neck -> head;  chest -> shoulderL/R -> elbowL/R -> wristL/R -> hand
// Each pose is a set of joint angles (spine/head) and limb END targets (hands, feet) solved with
// two-bone IK, so limbs always keep their lengths and blending two poses never stretches a limb.
//
// View: the body is turned by a yaw ψ (degrees) and orthographically projected:
//   ψ = 0 faces screen-right (profile), 90 faces the camera (front), 180 faces left, 270 back.
//   Any value in between is a three-quarter view; turning is continuous.
import { Build } from '../characters/schema';
import { V3, v3, rad, clamp, lerp, V2 } from '../core/math';

export type HandShape = 'relaxed' | 'fist' | 'open' | 'point' | 'grip' | 'flat' | 'pinch' | 'mudra';
export type ArmPose = {
  /** wrist target relative to the shoulder joint: [forward, up, outward] cm */
  hand: V3;
  /** 0..1: pull the wrist target toward a point on the same-side KNEE (seated hands-on-knees) */
  kneeW?: number;
  /** offset from the knee joint for kneeW [forward, up, outward] cm */
  kneeOff?: V3;
  /** elbow pole hint relative to shoulder [forward, up, outward] */
  pole?: V3;
  /** hand pitch relative to the forearm (deg) */
  wrist?: number;
  shape?: HandShape;
};
export type LegPose = {
  /** ankle target relative to root ground point: [forward, up, outward] cm */
  foot: V3;
  /** foot pitch, deg: + toes up (heel strike), - heel up (toe-off) */
  pitch?: number;
  /** toe pivot: when true the foot rotates about the toe instead of the ankle (heel-rise) */
  toePivot?: boolean;
  /** knee pole hint relative to the hip [forward, up, outward] cm (default: knee bends forward) */
  knee?: V3;
  /** foot heading, deg about the vertical: + toes turn outward, - toes turn inward (crossed legs) */
  yaw?: number;
};
export type Pose = {
  root: V3; // pelvis offset (f, u, l) in cm: u<0 crouches
  lean: number; // lower spine pitch, deg (+ forward)
  chest: number; // upper spine pitch relative to lower
  bend: number; // lateral bend, deg (+ toward left)
  twistP: number; // pelvis yaw (+ left hip forward)
  twistC: number; // chest yaw (+ left shoulder forward)
  hipDrop: number; // pelvis lateral tilt deg
  shrug: number; // shoulder raise cm
  head: { pitch: number; yaw: number; tilt: number };
  armL: ArmPose; armR: ArmPose;
  legL: LegPose; legR: LegPose;
};

export type Dims = {
  H: number; hipH: number; ankleH: number; thigh: number; shin: number; footL: number;
  upper: number; fore: number; handL: number; spine: number; neckL: number; hipHalf: number; shHalf: number;
};
export const dims = (b: Build): Dims => {
  const H = b.height;
  const hipH = H * b.legRatio;
  const ankleH = H * 0.042;
  const legL = hipH - ankleH;
  return {
    H, hipH, ankleH,
    thigh: legL * 0.515, shin: legL * 0.485, footL: H * 0.148,
    upper: H * 0.172, fore: H * 0.148, handL: H * 0.1,
    spine: H * 0.815 - hipH, neckL: H * 0.045, hipHalf: b.hipW * 0.27, shHalf: b.shoulderW / 2,
  };
};

// ---------- helpers ----------
/** two-bone IK in 3D. returns middle joint. */
export const ik2 = (a: V3, t: V3, l1: number, l2: number, pole: V3): { mid: V3; end: V3 } => {
  let d = v3.sub(t, a);
  let dist = v3.len(d);
  const maxR = l1 + l2 - 0.01;
  const minR = Math.abs(l1 - l2) + 0.5;
  const dir = v3.norm(d);
  if (dist > maxR) dist = maxR;
  if (dist < minR) dist = minR;
  const end = v3.add(a, v3.mul(dir, dist));
  const x = (l1 * l1 + dist * dist - l2 * l2) / (2 * dist);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const pa = v3.sub(pole, a);
  let perp = v3.sub(pa, v3.mul(dir, v3.dot(pa, dir)));
  if (v3.len(perp) < 1e-4) perp = [1, 0, 0];
  perp = v3.norm(perp);
  return { mid: v3.add(v3.add(a, v3.mul(dir, x)), v3.mul(perp, h)), end };
};
/** FK convenience: arm target from angles (deg). pitch 0 = hanging, 90 = forward, 180 = up; abd = outward */
export const armFK = (d: Dims, pitch: number, abd: number, elbow: number, extra: Partial<ArmPose> = {}): ArmPose => {
  const p1 = rad(pitch), a = rad(abd), p2 = rad(pitch + elbow);
  const e: V3 = [Math.sin(p1) * Math.cos(a) * d.upper, -Math.cos(p1) * Math.cos(a) * d.upper, Math.sin(a) * d.upper];
  const h: V3 = v3.add(e, [Math.sin(p2) * Math.cos(a) * d.fore, -Math.cos(p2) * Math.cos(a) * d.fore, Math.sin(a) * d.fore * 0.9]);
  // pole: the elbow itself pushed a little further from the shoulder-wrist line (preserves bend side)
  const mid = v3.mul(h, 0.5);
  const pole = v3.add(e, v3.mul(v3.sub(e, mid), 2));
  return { hand: h, pole, wrist: 0, shape: 'relaxed', ...extra };
};

// ---------- solved skeleton ----------
export type Joints = {
  root: V3; pelvis: V3; waist: V3; chest: V3; neck: V3; headC: V3;
  hip: { L: V3; R: V3 }; knee: { L: V3; R: V3 }; ankle: { L: V3; R: V3 }; toe: { L: V3; R: V3 }; heel: { L: V3; R: V3 };
  sh: { L: V3; R: V3 }; elbow: { L: V3; R: V3 }; wrist: { L: V3; R: V3 }; handTip: { L: V3; R: V3 };
  upDir: V3; // upper spine direction
  lowDir: V3;
  headDir: { f: V3; u: V3; l: V3 }; // head frame in body-local coords
  pose: Pose; d: Dims;
};

const spineDir = (pitchDeg: number, bendDeg: number): V3 => {
  const p = rad(pitchDeg), b = rad(bendDeg);
  return v3.norm([Math.sin(p) * Math.cos(b), Math.cos(p) * Math.cos(b), Math.sin(b)]);
};

export const solve = (b: Build, pose: Pose): Joints => {
  const d = dims(b);
  const root: V3 = [0, 0, 0];
  const pelvis: V3 = [pose.root[0], d.hipH + pose.root[1], pose.root[2]];
  const lowDir = spineDir(pose.lean, pose.bend * 0.5);
  const upDir = spineDir(pose.lean + pose.chest + (b.stoop ?? 0), pose.bend);
  const waist = v3.add(pelvis, v3.mul(lowDir, d.spine * 0.36));
  const chest = v3.add(waist, v3.mul(upDir, d.spine * 0.64)); // shoulder line centre
  const neck = v3.add(chest, v3.mul(upDir, d.H * 0.02));
  const hp = rad(pose.lean + pose.chest + (b.stoop ?? 0) * 1.6 + pose.head.pitch);
  const headUp: V3 = v3.norm([Math.sin(hp), Math.cos(hp), Math.sin(rad(pose.head.tilt + pose.bend)) * 0.5]);
  const headC = v3.add(v3.add(neck, v3.mul(headUp, d.neckL + b.headR * 0.92)), [b.headR * 0.12, 0, 0]);
  // head frame
  // head frame. (f,u,l) is right-handed with l = f x u. Gaze pitch compensates most of the spine lean
  const hy = rad(pose.head.yaw + pose.twistC * 0.6);
  const gp = rad(pose.head.pitch + 0.25 * (pose.lean + pose.chest + (b.stoop ?? 0)));
  const hf: V3 = v3.norm([Math.cos(hy) * Math.cos(gp), -Math.sin(gp), Math.sin(hy) * Math.cos(gp)]);
  const tiltR = rad(pose.head.tilt + pose.bend * 0.5);
  // up: world-ish up re-orthogonalised against forward, then rolled by tilt about forward
  const up0 = v3.norm(v3.sub(headUp, v3.mul(hf, v3.dot(headUp, hf))));
  const left0 = v3.norm(v3.cross(hf, up0));
  const hu = v3.norm(v3.add(v3.mul(up0, Math.cos(tiltR)), v3.mul(left0, Math.sin(tiltR))));
  const hl = v3.norm(v3.cross(hf, hu));

  const sides = { L: 1, R: -1 } as const;
  const hip: any = {}, knee: any = {}, ankle: any = {}, toe: any = {}, heel: any = {};
  const sh: any = {}, elbow: any = {}, wrist: any = {}, handTip: any = {};
  const tp = rad(pose.twistP), tc = rad(pose.twistC), hd = rad(pose.hipDrop);
  for (const S of ['L', 'R'] as const) {
    const s = sides[S];
    // ----- legs -----
    const hipJ: V3 = v3.add(pelvis, [s * d.hipHalf * Math.sin(tp), s * d.hipHalf * Math.sin(hd) - 2, s * d.hipHalf * Math.cos(tp)]);
    hip[S] = hipJ;
    const lp = S === 'L' ? pose.legL : pose.legR;
    const pitch = rad(lp.pitch ?? 0);
    const fy = rad(lp.yaw ?? 0);
    const fd: V3 = [Math.cos(pitch) * Math.cos(fy), Math.sin(pitch), s * Math.cos(pitch) * Math.sin(fy)]; // along the sole, heel -> toe
    const nd: V3 = [Math.sin(pitch) * Math.cos(fy), -Math.cos(pitch), s * Math.sin(pitch) * Math.sin(fy)]; // from ankle down to the sole
    let ankleT: V3 = [lp.foot[0], lp.foot[1] + d.ankleH, s * lp.foot[2]];
    if (lp.toePivot) {
      // heel-rise: the toe stays where a flat foot's toe would be, ankle lifts around it
      const toeFlat: V3 = [lp.foot[0] + d.footL * 0.72, lp.foot[1], s * lp.foot[2]];
      ankleT = v3.sub(v3.sub(toeFlat, v3.mul(fd, d.footL * 0.72)), v3.mul(nd, d.ankleH));
    }
    const kneePole: V3 = lp.knee ? v3.add(hipJ, [lp.knee[0], lp.knee[1], s * lp.knee[2]]) : v3.add(hipJ, [60, -20, s * 4]);
    const legIK = ik2(hipJ, ankleT, d.thigh, d.shin, kneePole);
    knee[S] = legIK.mid;
    ankle[S] = legIK.end;
    toe[S] = v3.add(v3.add(legIK.end, v3.mul(fd, d.footL * 0.72)), v3.mul(nd, d.ankleH));
    heel[S] = v3.add(v3.add(legIK.end, v3.mul(fd, -d.footL * 0.24)), v3.mul(nd, d.ankleH));
    // ----- arms -----
    const shJ: V3 = v3.add(v3.add(chest, v3.mul(upDir, -d.H * 0.012 + pose.shrug)), [s * d.shHalf * Math.sin(tc), 0, s * d.shHalf * Math.cos(tc)]);
    sh[S] = shJ;
    const ap = S === 'L' ? pose.armL : pose.armR;
    let tgt: V3 = v3.add(shJ, [ap.hand[0], ap.hand[1], s * ap.hand[2]]);
    if (ap.kneeW) {
      const ko = ap.kneeOff ?? [0, 4, 0];
      tgt = v3.lerp(tgt, v3.add(knee[S], [ko[0], ko[1], s * ko[2]]), ap.kneeW);
    }
    const pole: V3 = ap.pole ? v3.add(shJ, [ap.pole[0], ap.pole[1], s * ap.pole[2]]) : v3.add(shJ, [-30, -15, s * 20]);
    const armIK = ik2(shJ, tgt, d.upper, d.fore, pole);
    elbow[S] = armIK.mid;
    wrist[S] = armIK.end;
    const fdir = v3.norm(v3.sub(armIK.end, armIK.mid));
    // wrist pitch rotates the hand about an axis ⟂ to forearm (approx in f-u plane)
    const w = rad(ap.wrist ?? 0);
    const hdir = v3.norm([fdir[0] * Math.cos(w) - fdir[1] * Math.sin(w), fdir[0] * Math.sin(w) + fdir[1] * Math.cos(w), fdir[2]]);
    handTip[S] = v3.add(armIK.end, v3.mul(hdir, d.handL));
  }
  return { root, pelvis, waist, chest, neck, headC, hip, knee, ankle, toe, heel, sh, elbow, wrist, handTip, upDir, lowDir, headDir: { f: hf, u: hu, l: hl }, pose, d };
};

// ---------- view projection ----------
export type View = { yaw: number; c: number; s: number };
export const view = (yawDeg: number): View => ({ yaw: yawDeg, c: Math.cos(rad(yawDeg)), s: Math.sin(rad(yawDeg)) });
/** body-local (f,u,l) -> screen x, y (SVG: y down), z (toward viewer) */
export const P = (v: View, p: V3): [number, number, number] => [p[0] * v.c + p[2] * v.s, -p[1], p[0] * v.s - p[2] * v.c];
export const P2 = (v: View, p: V3): V2 => [p[0] * v.c + p[2] * v.s, -p[1]];
export const Z = (v: View, p: V3) => p[0] * v.s - p[2] * v.c;
/** screen-space direction of the body's forward axis (+1 right, -1 left, ~0 front/back) */
export const fwdSign = (v: View) => v.c;

// ---------- pose utilities ----------
const mix3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const mixArm = (a: ArmPose, b: ArmPose, t: number): ArmPose => ({
  hand: mix3(a.hand, b.hand, t),
  kneeW: lerp(a.kneeW ?? 0, b.kneeW ?? 0, t) || undefined,
  kneeOff: a.kneeOff || b.kneeOff ? mix3(a.kneeOff ?? [0, 4, 0], b.kneeOff ?? [0, 4, 0], t) : undefined,
  pole: a.pole && b.pole ? mix3(a.pole, b.pole, t) : t < 0.5 ? a.pole : b.pole,
  wrist: lerp(a.wrist ?? 0, b.wrist ?? 0, t),
  shape: t < 0.5 ? a.shape : b.shape,
});
const mixLeg = (a: LegPose, b: LegPose, t: number): LegPose => ({
  foot: mix3(a.foot, b.foot, t),
  pitch: lerp(a.pitch ?? 0, b.pitch ?? 0, t),
  toePivot: t < 0.5 ? a.toePivot : b.toePivot,
  knee: a.knee || b.knee ? mix3(a.knee ?? [60, -20, 4], b.knee ?? [60, -20, 4], t) : undefined,
  yaw: lerp(a.yaw ?? 0, b.yaw ?? 0, t),
});
export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
  if (t <= 0) return a;
  if (t >= 1) return b;
  return {
    root: mix3(a.root, b.root, t),
    lean: lerp(a.lean, b.lean, t), chest: lerp(a.chest, b.chest, t), bend: lerp(a.bend, b.bend, t),
    twistP: lerp(a.twistP, b.twistP, t), twistC: lerp(a.twistC, b.twistC, t), hipDrop: lerp(a.hipDrop, b.hipDrop, t), shrug: lerp(a.shrug, b.shrug, t),
    head: { pitch: lerp(a.head.pitch, b.head.pitch, t), yaw: lerp(a.head.yaw, b.head.yaw, t), tilt: lerp(a.head.tilt, b.head.tilt, t) },
    armL: mixArm(a.armL, b.armL, t), armR: mixArm(a.armR, b.armR, t),
    legL: mixLeg(a.legL, b.legL, t), legR: mixLeg(a.legR, b.legR, t),
  };
};
/** upper-body-only blend: keeps legs/root from base, takes spine/arms/head from overlay */
export const mixUpper = (base: Pose, over: Pose, t: number): Pose => {
  const m = mixPose(base, over, t);
  return { ...m, root: base.root, legL: base.legL, legR: base.legR, twistP: base.twistP, hipDrop: base.hipDrop };
};

/** the neutral standing pose for a body */
export const standPose = (b: Build, o: Partial<{ width: number; armOut: number }> = {}): Pose => {
  const d = dims(b);
  const w = (o.width ?? 1) * d.hipHalf;
  return {
    root: [0, 0, 0], lean: 0, chest: 0, bend: 0, twistP: 0, twistC: 0, hipDrop: 0, shrug: 0,
    head: { pitch: 0, yaw: 0, tilt: 0 },
    armL: armFK(d, 6, 9 + (o.armOut ?? 0), 14),
    armR: armFK(d, 6, 9 + (o.armOut ?? 0), 14),
    legL: { foot: [1, 0, w * 1.05], pitch: 0 },
    legR: { foot: [-1, 0, w * 1.05], pitch: 0 },
  };
};
export const clampPose = (p: Pose): Pose => ({ ...p, lean: clamp(p.lean, -40, 95), chest: clamp(p.chest, -35, 60), head: { pitch: clamp(p.head.pitch, -45, 50), yaw: clamp(p.head.yaw, -80, 80), tilt: clamp(p.head.tilt, -30, 30) } });
