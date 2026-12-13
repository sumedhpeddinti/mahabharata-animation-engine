// World space + camera projection (the 2.5D stage).
//
// AXES (documented convention, used everywhere in Mahabharata mode):
//   x : metres, left (-) to right (+) across the stage
//   y : metres, height above the ground plane (0 = ground)
//   z : metres, depth AWAY from the camera side of the stage (larger z = farther)
// An actor's world position is its ground-contact anchor (x, 0, z) — the point between its feet.
// Screen position is ALWAYS derived from (world position, camera) through project(); it is never stored.
//
// Camera model: a pinhole camera looking along +z with a vertical lens-shift (so verticals stay
// vertical, as in hand-drawn epic staging). It is described by a framing spec that a director
// understands (target, how many metres are visible, camera distance, camera height, where the
// target sits on screen) and solved into a projection.
import { H, W, clamp, ease, EaseName, lerp, V3 } from '../core/math';

export type CamSpec = {
  /** world point the camera frames (x, y=height, z) */
  target: V3;
  /** metres of world visible vertically at the target's depth (0.5 = close-up of a face, 300 = vast) */
  size: number;
  /** camera distance to the target's depth plane in metres (controls perspective strength) */
  dist: number;
  /** camera height above ground in metres */
  height: number;
  /** where the target point appears on screen, in design px (540x960 canvas) */
  anchor?: [number, number];
  /** optional dutch roll in degrees (rarely used) */
  roll?: number;
  /** camera orbit around the target's vertical axis, degrees (+ = camera swings to screen-left of the
   *  subject, i.e. we see more of things on the right). Used for over-the-shoulder and angled
   *  reverses. Keep within about ±40°: scenery cards are billboards. */
  yaw?: number;
};

export type Cam = {
  camX: number; camZ: number; camH: number; f: number; horizonY: number; roll: number;
  /** orbit: rotation about (tx, tz) */
  yaw: number; cy: number; sy: number; tx: number; tz: number;
  spec: CamSpec;
};

export const DEFAULT_ANCHOR: [number, number] = [W / 2, H * 0.42];

export const solveCamera = (spec: CamSpec): Cam => {
  const [ax, ay] = spec.anchor ?? DEFAULT_ANCHOR;
  const d = Math.max(0.4, spec.dist);
  const ppm = H / Math.max(0.05, spec.size); // pixels per metre at target depth
  const f = ppm * d;
  const [tx, ty, tz] = spec.target;
  const camX = tx - (ax - W / 2) / ppm;
  const camZ = tz - d;
  const camH = spec.height;
  const horizonY = ay - ppm * (camH - ty);
  const yaw = spec.yaw ?? 0;
  const a = (yaw * Math.PI) / 180;
  return { camX, camZ, camH, f, horizonY, roll: spec.roll ?? 0, yaw, cy: Math.cos(a), sy: Math.sin(a), tx, tz, spec };
};
/** world (x,z) -> camera-aligned (x,z) (identity when yaw = 0) */
export const toCam = (cam: Cam, x: number, z: number): [number, number] => {
  if (!cam.yaw) return [x, z];
  const dx = x - cam.tx, dz = z - cam.tz;
  return [cam.tx + dx * cam.cy - dz * cam.sy, cam.tz + dx * cam.sy + dz * cam.cy];
};
/** body yaw as seen through this camera */
export const screenYaw = (cam: Cam, worldYaw: number) => worldYaw - cam.yaw;

export type Proj = { x: number; y: number; k: number; dz: number; ok: boolean };
export const NEAR = 0.35;
/** project a world point to the design canvas. k = design px per metre at that depth. */
export const project = (cam: Cam, x0: number, y: number, z0: number): Proj => {
  const [x, z] = toCam(cam, x0, z0);
  const dz = z - cam.camZ;
  if (dz < NEAR) return { x: 0, y: 0, k: 0, dz, ok: false };
  const k = cam.f / dz;
  return { x: W / 2 + k * (x - cam.camX), y: cam.horizonY + k * (cam.camH - y), k, dz, ok: true };
};
/** inverse: screen point at a given depth -> world x/y */
export const unprojectAtDepth = (cam: Cam, sx: number, sy: number, z: number) => {
  const dz = z - cam.camZ;
  const k = cam.f / dz;
  return { x: cam.camX + (sx - W / 2) / k, y: cam.camH - (sy - cam.horizonY) / k };
};
/** ground depth (z) seen at screen row sy (sy must be below the horizon) */
export const groundZAtScreenY = (cam: Cam, sy: number) => {
  const dy = sy - cam.horizonY;
  if (dy <= 0.01) return Infinity;
  return cam.camZ + (cam.f * cam.camH) / dy;
};

// ---------- interpolation ----------
/** blend two camera specs. Size and distance blend in log space so zooms feel even. */
export const mixSpec = (a: CamSpec, b: CamSpec, u: number): CamSpec => {
  const la = a.anchor ?? DEFAULT_ANCHOR, lb = b.anchor ?? DEFAULT_ANCHOR;
  const size = Math.exp(lerp(Math.log(a.size), Math.log(b.size), u));
  // re-targeting follows the zoom: on a pull-back the frame widens before it travels, on a push-in it
  // travels before it tightens, so the subject never leaves frame mid-move.
  // Screen-linear re-targeting: the reference subject (start target on a pull-back, end target on a
  // push-in) moves across the screen at a constant rate as a FRACTION OF THE FRAME, so zoom + pan
  // never throws the subject out of frame mid-move (a naive metre-lerp does).
  const pull = b.size >= a.size;
  const tgt = (i: 0 | 2) => {
    const A = a.target[i], B = b.target[i];
    if (Math.abs(Math.log(b.size / a.size)) < 0.1) return lerp(A, B, u);
    return pull ? A - u * ((A - B) / b.size) * size : B + (1 - u) * ((A - B) / a.size) * size;
  };
  const ut = Math.abs(Math.log(b.size / a.size)) < 0.1 ? u : clamp(pull ? (u * size) / b.size : 1 - ((1 - u) * size) / a.size, 0, 1);
  return {
    target: [tgt(0), lerp(a.target[1], b.target[1], u), tgt(2)],
    size,
    dist: Math.exp(lerp(Math.log(a.dist), Math.log(b.dist), u)),
    // horizon placement as a fraction of the frame interpolates linearly (camera height follows the zoom)
    height: lerp(a.target[1], b.target[1], u) + lerp((a.height - a.target[1]) / a.size, (b.height - b.target[1]) / b.size, u) * size,
    anchor: [lerp(la[0], lb[0], ut), lerp(la[1], lb[1], u)],
    roll: lerp(a.roll ?? 0, b.roll ?? 0, u),
    yaw: lerp(a.yaw ?? 0, b.yaw ?? 0, u),
  };
};

// ---------- framing presets ----------
// Each preset is a documented framing rule. `size` is how many metres are visible vertically at
// the subject; `dist` sets lens feel; `lookAt` is the height on the subject the camera frames.
export type ShotSize = 'ecu' | 'cu' | 'mcu' | 'medium' | 'full' | 'wide' | 'extremeWide' | 'establishing' | 'aerial';
export const SHOT: Record<ShotSize, { size: number; dist: number; height: number; lookAt: number; anchorY: number; use: string }> = {
  ecu: { size: 0.32, dist: 1.4, height: 1.5, lookAt: 1.55, anchorY: 0.4, use: 'extreme close-up of eyes, hand, bowstring or object insert' },
  cu: { size: 0.62, dist: 2.2, height: 1.6, lookAt: 1.6, anchorY: 0.4, use: 'emotional reaction; face + shoulders' },
  mcu: { size: 1.15, dist: 3.4, height: 1.6, lookAt: 1.6, anchorY: 0.4, use: 'speaking character, chest up' },
  medium: { size: 1.95, dist: 5.2, height: 1.5, lookAt: 1.32, anchorY: 0.4, use: 'waist/knee-up performance, gestures readable' },
  full: { size: 2.9, dist: 7, height: 1.4, lookAt: 0.95, anchorY: 0.45, use: 'full body, walk cycles, two-shots at conversational distance' },
  wide: { size: 9, dist: 16, height: 2.2, lookAt: 1.0, anchorY: 0.5, use: 'group or room geography; characters ~1/5 frame' },
  extremeWide: { size: 40, dist: 50, height: 8, lookAt: 2, anchorY: 0.55, use: 'battlefield / landscape geography; principals small' },
  establishing: { size: 90, dist: 110, height: 22, lookAt: 4, anchorY: 0.58, use: 'opening image of a location, horizon and landmarks' },
  aerial: { size: 260, dist: 260, height: 120, lookAt: 0, anchorY: 0.62, use: 'travel / map-like elevated view over terrain' },
};

/** build a CamSpec from a shot preset aimed at a world ground point (x, z) */
export const shotSpec = (size: ShotSize, x: number, z: number, o: Partial<CamSpec> & { lookAt?: number; ax?: number; ay?: number } = {}): CamSpec => {
  const p = SHOT[size];
  return {
    target: [x, o.lookAt ?? p.lookAt, z],
    size: o.size ?? p.size,
    dist: o.dist ?? p.dist,
    height: o.height ?? p.height,
    anchor: o.anchor ?? [o.ax ?? W / 2, (o.ay ?? p.anchorY) * H],
    roll: o.roll,
    yaw: o.yaw,
  };
};

// ---------- camera tracks ----------
export type CamKey = { t: number; spec: CamSpec; ease?: EaseName };
/** evaluate a camera track at time t (seconds, shot-local). Holds before first / after last key. */
export const evalCamTrack = (keys: CamKey[], t: number): CamSpec => {
  if (t <= keys[0].t) return keys[0].spec;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t <= b.t) return mixSpec(a.spec, b.spec, ease(b.ease ?? 'inOutSine', (t - a.t) / Math.max(1e-6, b.t - a.t)));
  }
  return keys[keys.length - 1].spec;
};

/** optional bounds: keep the camera target inside a stage region so pans never expose unfinished edges */
export const boundSpec = (s: CamSpec, b?: { x: [number, number]; z: [number, number] }): CamSpec =>
  b ? { ...s, target: [clamp(s.target[0], b.x[0], b.x[1]), s.target[1], clamp(s.target[2], b.z[0], b.z[1])] } : s;

/** subtle deterministic handheld drift (metres at target), off by default */
export const drift = (s: CamSpec, t: number, amt = 0): CamSpec =>
  amt ? { ...s, target: [s.target[0] + Math.sin(t * 0.9) * amt * s.size * 0.01, s.target[1] + Math.sin(t * 1.3 + 1) * amt * s.size * 0.006, s.target[2]] } : s;
