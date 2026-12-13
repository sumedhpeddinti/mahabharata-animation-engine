// Actor evaluation: turns authored ActorDefs into per-frame articulated state, deterministically.
// A shot "timeline" is integrated once (dt = 1/60 s) and cached, so gait phase (distance-driven,
// world-locked feet), turning, and facing are continuous no matter which frame Remotion renders.
import { clamp, deg, ease, EaseName, hashStr, lerp, lerpAngle, noise1, smooth, V3 } from '../core/math';
import { getVariant } from '../characters/registry';
import { CharacterDef, Costume } from '../characters/schema';
import { gaitFor, gaitPose, runAmount, strideLen } from '../motion/gait';
import { ACTIONS, actionPose } from '../motion/actions';
import { mixPose, mixUpper, Pose, standPose } from '../rig/skeleton';
import { Expr, EXPR, mixExpr } from '../rig/expressions';
import { HeldFn } from '../rig/Figure';
import { bowProp, conchProp, fluteProp, maceProp, quiverProp, shieldProp, spearProp, swordProp, scrollProp, thaliProp, flowersProp } from '../props/held';
import { ActorDef, PathKey, ShotDef, VehicleDef } from './types';
import { getLocation, Location } from '../env/locations';
import { vehicleSlot, VEH } from '../vehicles/geometry';

export const DT = 1 / 60;

// ---------------- paths ----------------
export const evalPath = (keys: PathKey[], t: number): [number, number] => {
  if (!keys.length) return [0, 0];
  if (t <= keys[0].t) return [keys[0].x, keys[0].z];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t <= b.t) {
      const u = ease((b.ease ?? 'inOutSine') as EaseName, (t - a.t) / Math.max(1e-6, b.t - a.t));
      return [lerp(a.x, b.x, u), lerp(a.z, b.z, u)];
    }
  }
  const l = keys[keys.length - 1];
  return [l.x, l.z];
};
const yawOf = (dx: number, dz: number) => ((deg(Math.atan2(-dz, dx)) % 360) + 360) % 360;
const cheatYaw = (yaw: number, cheat: number) => {
  const c = Math.cos((yaw * Math.PI) / 180);
  return yaw + cheat * c; // facing right (c>0) turns toward camera (+), facing left (c<0) turns toward camera (−)
};

// ---------------- timeline ----------------
type VTrack = { x: Float64Array; z: Float64Array; v: Float64Array; dist: Float64Array; dir: Float64Array };
/** gait speed after time-lapse. 'auto': exact (stride-locked feet) up to the natural cadence, capped above it */
const lapsed = (raw: number, lapse: number | 'auto' | undefined, cadence: number) =>
  lapse === 'auto' ? Math.min(raw, cadence) : raw / (lapse ?? 1);
type ATrack = { x: Float64Array; z: Float64Array; y: Float64Array; v: Float64Array; phase: Float64Array; yaw: Float64Array; turnAmt: Float64Array };
export type Timeline = { n: number; actors: Map<string, ATrack>; vehicles: Map<string, VTrack>; loc: Location };
// keyed on the shared actors array so every shot cut from one scene reuses one integrated timeline
const cache = new WeakMap<object, { tl: Timeline; dur: number; veh: unknown; loc: unknown }>();

const vehPos = (v: VehicleDef, t: number): [number, number] => (v.path ? evalPath(v.path, t) : v.at ?? [0, 0]);

export const timeline = (shot: ShotDef): Timeline => {
  const key: object = shot.actors ?? shot;
  const hit = cache.get(key);
  if (hit && hit.dur === shot.dur && hit.veh === shot.vehicles && hit.loc === shot.loc) return hit.tl;
  const n = Math.ceil(shot.dur / DT) + 2;
  const loc = typeof shot.loc === 'string' ? getLocation(shot.loc) : shot.loc;
  const vehicles = new Map<string, VTrack>();
  for (const v of shot.vehicles ?? []) {
    const tr: VTrack = { x: new Float64Array(n), z: new Float64Array(n), v: new Float64Array(n), dist: new Float64Array(n), dir: new Float64Array(n) };
    let dist = 0, dir = v.dir ?? 1;
    for (let i = 0; i < n; i++) {
      const [x, z] = vehPos(v, i * DT);
      const [x2, z2] = vehPos(v, i * DT + DT);
      const sp = lapsed(Math.hypot(x2 - x, z2 - z) / DT, v.lapse, v.cadence ?? 7); // time-lapse: wheels & hooves keep a natural cadence
      if (Math.abs(x2 - x) > 1e-4) dir = x2 > x ? 1 : -1;
      if (v.dir) dir = v.dir;
      tr.x[i] = x; tr.z[i] = z; tr.v[i] = sp; tr.dist[i] = dist; tr.dir[i] = dir;
      dist += sp * DT;
    }
    vehicles.set(v.id, tr);
  }
  const actors = new Map<string, ATrack>();
  const defs = shot.actors ?? [];
  // pass 1: raw positions
  for (const a of defs) {
    const tr: ATrack = { x: new Float64Array(n), z: new Float64Array(n), y: new Float64Array(n), v: new Float64Array(n), phase: new Float64Array(n), yaw: new Float64Array(n), turnAmt: new Float64Array(n) };
    for (let i = 0; i < n; i++) {
      const t = i * DT;
      let x: number, z: number, y = a.y ?? 0;
      if (a.mount) {
        const vt = vehicles.get(a.mount.vehicle);
        const vd = (shot.vehicles ?? []).find((q) => q.id === a.mount!.vehicle);
        if (vt && vd) {
          const s = vehicleSlot(vd, a.mount.slot, vt.dir[i]);
          x = vt.x[i] + s[0]; z = vt.z[i] + s[2]; y += s[1];
        } else [x, z] = a.at ?? [0, 0];
      } else if (a.path) [x, z] = evalPath(a.path, t);
      else [x, z] = a.at ?? [0, 0];
      tr.x[i] = x; tr.z[i] = z; tr.y[i] = y;
    }
    for (let i = 0; i < n; i++) {
      const j = Math.min(n - 1, i + 1), k = Math.max(0, i - 1);
      tr.v[i] = a.mount ? 0 : lapsed(Math.hypot(tr.x[j] - tr.x[k], tr.z[j] - tr.z[k]) / ((j - k) * DT || DT), a.lapse, a.cadence ?? 1.45);
    }
    actors.set(a.id, tr);
  }
  // pass 2: facing + gait phase integration
  const posOf = (id: string | [number, number], i: number): [number, number] | null => {
    if (Array.isArray(id)) return id;
    const o = actors.get(id);
    if (o) return [o.x[i], o.z[i]];
    const v = vehicles.get(id);
    if (v) return [v.x[i], v.z[i]];
    if (loc.landmarks[id]) return loc.landmarks[id];
    return null;
  };
  for (const a of defs) {
    const tr = actors.get(a.id)!;
    const { def } = getVariant(a.char, a.variant ?? 'default');
    const g = gaitFor(a.gait ?? def.gait);
    // staging cheat: faces turn ~18° toward camera (classic staging). Archers too: the draw opens the chest
    // toward the draw-hand side, so give an archer who faces screen-left a mirrored stance (props.bow.side 'R').
    const cheat = a.cheat ?? 18;
    const targetYaw = (i: number, prev: number): number => {
      const t = i * DT;
      if (tr.v[i] > 0.22) {
        const j = Math.min(n - 1, i + 2), k = Math.max(0, i - 2);
        return yawOf(tr.x[j] - tr.x[k], tr.z[j] - tr.z[k]);
      }
      if (a.mount) {
        const vt = vehicles.get(a.mount.vehicle);
        const base = vt && vt.dir[i] < 0 ? 180 : 0;
        if (!a.faceKeys && a.face === undefined) return cheatYaw(base, cheat);
      }
      let spec: number | string | [number, number] | undefined = a.face;
      let ch = cheat;
      if (a.faceKeys) {
        for (const fk of a.faceKeys) if (fk.t <= t) { spec = fk.yaw ?? fk.to; ch = fk.cheat ?? cheat; }
      }
      if (typeof spec === 'number') return spec;
      if (spec !== undefined) {
        const p = posOf(spec, i);
        if (p) {
          const dx = p[0] - tr.x[i], dz = p[1] - tr.z[i];
          if (Math.hypot(dx, dz) > 0.05) return cheatYaw(yawOf(dx, dz), ch);
        }
      }
      return prev;
    };
    let yaw = targetYaw(0, 20);
    let phase = (hashStr(a.id) % 100) / 400;
    for (let i = 0; i < n; i++) {
      const ty = targetYaw(i, yaw);
      const d = ((((ty - yaw) % 360) + 540) % 360) - 180;
      const maxStep = 330 * DT;
      const step = clamp(d * (1 - Math.exp(-DT / 0.09)), -maxStep, maxStep);
      const turning = i === 0 ? 0 : Math.abs(step) / DT; // deg/s
      yaw = i === 0 ? ty : yaw + step;
      tr.yaw[i] = yaw;
      const v = tr.v[i];
      // turning in place takes small steps
      const turnV = !a.mount && v < 0.3 ? clamp(turning / 260, 0, 1) * 0.55 : 0;
      tr.turnAmt[i] = turnV;
      const vEff = Math.max(v, turnV);
      const run = runAmount(g, vEff);
      const S = strideLen(def.build, g, Math.max(vEff, 0.3), run);
      tr.phase[i] = phase;
      phase += (vEff / S) * DT;
    }
  }
  const tl = { n, actors, vehicles, loc };
  cache.set(key, { tl, dur: shot.dur, veh: shot.vehicles, loc: shot.loc });
  return tl;
};

const sample = (arr: Float64Array, t: number) => {
  const f = clamp(t / DT, 0, arr.length - 1.001);
  const i = Math.floor(f);
  return lerp(arr[i], arr[i + 1], f - i);
};
export const samplePos = (tl: Timeline, id: string, t: number): [number, number] | null => {
  const a = tl.actors.get(id);
  if (a) return [sample(a.x, t), sample(a.z, t)];
  const v = tl.vehicles.get(id);
  if (v) return [sample(v.x, t), sample(v.z, t)];
  return null;
};
export const sampleVehicle = (tl: Timeline, id: string, t: number) => {
  const v = tl.vehicles.get(id)!;
  const f = clamp(t / DT, 0, v.x.length - 1.001);
  const i = Math.floor(f);
  return { x: sample(v.x, t), z: sample(v.z, t), v: sample(v.v, t), dist: sample(v.dist, t), dir: v.dir[i] };
};

// ---------------- per-frame actor state ----------------
export type ActorState = {
  id: string; label: string; def: CharacterDef; costume: Costume;
  x: number; y: number; z: number; yaw: number; v: number;
  pose: Pose; expr: Expr; mouth: number; blink: boolean; sway: number; held: HeldFn[];
  /** world point of the bow/draw hand region (for projectiles), metres */
  hand: V3; chest: V3;
};

const actWeight = (a: ActorDef, idx: number, t: number) => {
  const k = a.acts![idx];
  const def = ACTIONS[k.id] ?? ACTIONS.idle;
  const dur = k.dur ?? def.dur;
  const tin = smooth(k.t, k.t + Math.max(0.001, def.blendIn), t);
  let tout = 1;
  if (k.until !== undefined) tout = 1 - smooth(k.until, k.until + def.blendOut, t);
  else if (!def.hold) tout = 1 - smooth(k.t + dur, k.t + dur + def.blendOut, t);
  return { w: tin * tout, u: clamp((t - k.t) / dur), def };
};

export const evalActor = (shot: ShotDef, a: ActorDef, t: number): ActorState => {
  const tl = timeline(shot);
  const tr = tl.actors.get(a.id)!;
  const { def, costume } = getVariant(a.char, a.variant ?? 'default');
  const b = def.build;
  const g = gaitFor(a.gait ?? def.gait);
  const f = clamp(t / DT, 0, tl.n - 1.001);
  const i = Math.floor(f), fr = f - i;
  const x = lerp(tr.x[i], tr.x[i + 1], fr), z = lerp(tr.z[i], tr.z[i + 1], fr);
  let y = lerp(tr.y[i], tr.y[i + 1], fr);
  const v = lerp(tr.v[i], tr.v[i + 1], fr);
  const yaw = lerpAngle(tr.yaw[i], tr.yaw[i + 1], fr);
  const phase = lerp(tr.phase[i], tr.phase[i + 1], fr);
  const turnV = lerp(tr.turnAmt[i], tr.turnAmt[i + 1], fr);
  const vEff = Math.max(v, turnV);
  const seed = hashStr(a.id) % 1000;

  // 1. stance
  const baseId = a.base ?? 'idle';
  const bowSide = ({ ...def.props, ...(a.props ?? {}) } as any).bow?.side ?? 'L';
  const withSide = (id: string, p: Record<string, any> = {}) => (id.startsWith('bow') && id !== 'bow' ? { side: bowSide, ...p } : p);
  let pose: Pose = baseId === 'idle' ? standPose(b, { width: g.width }) : actionPose(b, baseId, 1, withSide(baseId, a.baseP));
  // 2. locomotion
  let sway = 0;
  const wl = smooth(0.03, 0.35, vEff);
  if (wl > 0) {
    const run = runAmount(g, vEff);
    const gs = gaitPose(b, g, phase, vEff, run);
    pose = mixPose(pose, gs.pose, wl);
    sway = gs.sway * wl;
  }
  // 3. actions (layered in authored order; hold clips persist under later clips)
  let air = 0;
  const flags: Record<string, number> = {};
  (a.acts ?? []).forEach((k, idx) => {
    if (t < k.t) return;
    const { w, u, def: ad } = actWeight(a, idx, t);
    if (w <= 0.001) return;
    const ap = actionPose(b, k.id, u, withSide(k.id, k.p));
    pose = ad.upperOnly ? mixUpper(pose, ap, w) : mixPose(pose, ap, w);
    if (ad.airborne) air += ad.airborne(u, k.p ?? {}) * w;
    flags[k.id] = u;
    flags[k.id + ':w'] = w;
  });
  y += air;
  // 4. breathing + idle life (tiny, deterministic)
  const br = Math.sin(t * 1.65 + seed) * (1 - wl);
  pose = { ...pose, chest: pose.chest + br * 1.1, shrug: pose.shrug + br * 0.5, head: { ...pose.head, pitch: pose.head.pitch + noise1(t * 0.35, seed) * 1.5 * (1 - wl), yaw: pose.head.yaw + noise1(t * 0.25, seed + 3) * 3 * (1 - wl) } };

  // expression
  let ex: Expr = EXPR.neutral;
  if (typeof a.expr === 'string') ex = EXPR[a.expr];
  else if (Array.isArray(a.expr) && a.expr.length) {
    let cur = EXPR[a.expr[0].e], prevE = cur, t0 = -1;
    for (const k of a.expr) if (k.t <= t) { prevE = cur; cur = EXPR[k.e]; t0 = k.t; }
    ex = t0 < 0 ? cur : mixExpr(prevE, cur, smooth(t0, t0 + 0.35, t));
  }
  if (ex.tilt) pose = { ...pose, head: { ...pose.head, tilt: pose.head.tilt + ex.tilt } };
  // speech
  let mouth = 0;
  for (const [s0, s1] of a.speak ?? []) {
    if (t >= s0 - 0.1 && t <= s1 + 0.1) {
      const env = smooth(s0 - 0.05, s0 + 0.06, t) * (1 - smooth(s1 - 0.06, s1 + 0.05, t));
      const au = shot.audio;
      if (au && au.rms.length) {
        // voice-driven: mouth follows the measured loudness of the narration track (slightly ahead, as speech is)
        const fi = (t + au.shift + 0.03) * au.fps;
        const i0 = clamp(Math.floor(fi), 0, au.rms.length - 1), i1 = clamp(i0 + 1, 0, au.rms.length - 1);
        const r = lerp(au.rms[i0], au.rms[i1], fi - Math.floor(fi));
        mouth = Math.max(mouth, env * clamp(Math.pow(r, 0.7) * 1.25, 0, 1));
      } else mouth = Math.max(mouth, env * (0.2 + 0.8 * Math.abs(noise1(t * 7.3, seed + 11))) * (0.6 + 0.4 * Math.abs(Math.sin(t * 3.1 + seed))));
    }
  }
  // blink every ~2.8–4.6 s
  const per = 2.8 + (seed % 18) / 10;
  const blink = ((t + seed * 0.37) % per) < 0.11;

  // props
  const held: HeldFn[] = [...(a.held ?? [])];
  const pr0 = { ...def.props, ...(a.props ?? {}) };
  // props with `until` are put down at that time (e.g. Arjuna casting aside his bow)
  const pr: typeof pr0 = {};
  for (const [k, v] of Object.entries(pr0)) if (v && !(v.until !== undefined && t >= v.until)) (pr as any)[k] = v;
  if (pr.bow && pr.bow.carry === 'hand') {
    // the most recent archery clip decides the arrow state
    let last: { id: string; u: number; t: number } | null = null;
    for (const k of a.acts ?? []) if (k.t <= t && (k.id === 'bowReady' || k.id === 'bowDraw' || k.id === 'bowRelease') && (!last || k.t >= last.t)) last = { id: k.id, u: flags[k.id] ?? 0, t: k.t };
    // the string hand holds the string from the first archery clip until the release snaps it free
    let nocked = false, hold = false, twang: number | undefined;
    if (last?.id === 'bowReady') { nocked = !(a.acts ?? []).find((k) => k.id === 'bowReady' && k.t === last!.t)?.p?.empty; hold = nocked; }
    if (last?.id === 'bowDraw') { nocked = true; hold = true; }
    if (last?.id === 'bowRelease') { const ts = t - last.t; nocked = ts < 0.02; hold = nocked; twang = nocked ? undefined : ts - 0.02; }
    held.push(bowProp({ side: pr.bow.side ?? 'L', color: pr.bow.color, nocked, hold, twang }));
  }
  if (pr.quiver && pr.quiver.carry === 'back') held.push(quiverProp({ color: pr.quiver.color }));
  if (pr.mace && pr.mace.carry === 'hand') held.push(maceProp({ side: pr.mace.side ?? 'R', color: pr.mace.color }));
  if (pr.sword && pr.sword.carry === 'hand') held.push(swordProp({ side: pr.sword.side ?? 'R' }));
  if (pr.spear && pr.spear.carry === 'hand') held.push(spearProp({ side: pr.spear.side ?? 'R' }));
  if (pr.shield && pr.shield.carry === 'hand') held.push(shieldProp({ color: pr.shield.color }));
  if (pr.flute && pr.flute.carry === 'hand') held.push(fluteProp());
  if (pr.scroll && pr.scroll.carry === 'hand') held.push(scrollProp({ side: pr.scroll.side }));
  if (flags['conch:w'] > 0.3) held.push(conchProp());
  // pooja: the aarti plate appears with the aarti clip; offered flowers leave the hands at u = 0.62
  if (flags['aarti:w'] > 0.3 || pr.thali?.carry === 'hand') held.push(thaliProp());
  if (flags['offerFlowers:w'] > 0.3) {
    const u = flags['offerFlowers'] ?? 0, rel = u > 0.62 ? (u - 0.62) * ACTIONS.offerFlowers.dur : undefined;
    if (rel === undefined || rel < 1.4) held.push(flowersProp({ release: rel }));
  }

  const H = b.height / 100;
  const ys = Math.sin((yaw * Math.PI) / 180), yc = Math.cos((yaw * Math.PI) / 180);
  return {
    id: a.id, label: a.label ?? def.name, def, costume, x, y, z, yaw, v, pose, expr: ex, mouth, blink, sway, held,
    hand: [x + yc * 0.45, y + H * 0.78, z - ys * 0.45], chest: [x, y + H * 0.7, z],
  };
};

export const actorExists = (shot: ShotDef, id: string) => (shot.actors ?? []).some((a) => a.id === id);
export { VEH };
