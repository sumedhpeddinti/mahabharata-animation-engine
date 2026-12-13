// <ShotView/>: renders one shot at shot-local time t. Camera keys are resolved against actor
// positions AT THE CURRENT TIME, so a key "on: arjuna" tracks Arjuna as he moves.
import React from 'react';
import { clamp, ease, f1, H, lerp, smooth, V3, W } from '../core/math';
import { boundSpec, Cam, CamSpec, mixSpec, project, screenYaw, SHOT, shotSpec, solveCamera, toCam } from '../world/camera';
import { getLocation, Location } from '../env/locations';
import { Figure, lodFor } from '../rig/Figure';
import { arrowEls } from '../props/held';
import { mix } from '../env/color';
import { DepthItem, makeCtx, WorldCtx, WorldView } from './World';
import { ActorState, evalActor, sampleVehicle, samplePos, timeline } from './actor';
import { CamKeyDef, ProjectileDef, ShotDef } from './types';
import { vehicleItems } from '../vehicles/Vehicle';
import { getVariant } from '../characters/registry';

export const shotLoc = (s: ShotDef): Location => (typeof s.loc === 'string' ? getLocation(s.loc) : s.loc);

// ---------------- camera ----------------
const subjectPos = (shot: ShotDef, loc: Location, subj: string | [number, number], t: number): { x: number; z: number; h: number; y: number } => {
  if (Array.isArray(subj)) return { x: subj[0], z: subj[1], h: 1.8, y: 0 };
  if (subj.startsWith('proj:')) {
    // follow a projectile in flight (arrow insert shots)
    const pr = (shot.projectiles ?? []).find((q) => q.id === subj.slice(5));
    if (!pr) throw new Error(`shot '${shot.id}': no projectile '${subj}'`);
    const q = projectileAt(shot, pr, t);
    return { x: q[0], z: q[2], h: 0.6, y: Math.max(0, q[1] - 0.3) };
  }
  const tl = timeline(shot);
  const p = samplePos(tl, subj, t);
  if (p) {
    const a = (shot.actors ?? []).find((q) => q.id === subj);
    if (a) {
      const { def } = getVariant(a.char, a.variant ?? 'default');
      const tr = tl.actors.get(subj)!;
      const y = tr.y[Math.min(tr.y.length - 1, Math.max(0, Math.round(t * 60)))];
      return { x: p[0], z: p[1], h: def.build.height / 100, y };
    }
    return { x: p[0], z: p[1], h: 2.2, y: 0 };
  }
  const lm = loc.landmarks[subj];
  if (lm) return { x: lm[0], z: lm[1], h: 1.8, y: 0 };
  throw new Error(`shot '${shot.id}': camera subject '${subj}' is not an actor, vehicle or landmark`);
};

export const resolveCamKey = (shot: ShotDef, loc: Location, k: CamKeyDef, t: number): CamSpec => {
  if (k.spec) return k.spec;
  const size = k.shot ?? 'full';
  const pre = SHOT[size];
  let x = 0, z = 0, h = 1.8, y = 0, sz = k.size ?? pre.size;
  if (k.between) {
    const a = subjectPos(shot, loc, k.between[0], t), b = subjectPos(shot, loc, k.between[1], t);
    x = (a.x + b.x) / 2; z = (a.z + b.z) / 2; h = Math.max(a.h, b.h); y = Math.max(a.y, b.y);
    const yr = ((k.yaw ?? 0) * Math.PI) / 180;
    const dxc = Math.abs((a.x - b.x) * Math.cos(yr) - (a.z - b.z) * Math.sin(yr));
    const need = (dxc + 2.2) * 1.18 * (H / W);
    sz = Math.max(sz, need);
  } else if (k.on) {
    const a = subjectPos(shot, loc, k.on, t);
    x = a.x; z = a.z; h = a.h; y = a.y;
  }
  const hs = h / 1.8;
  const dist = (k.dist ?? pre.dist) * (sz / (k.size ?? pre.size));
  const lead = k.lead ?? 0;
  const spec0 = shotSpec(size, x + (k.dx ?? 0), z + (k.dz ?? 0), {
    size: sz, dist, height: (k.height ?? pre.height * (size === 'ecu' || size === 'cu' || size === 'mcu' || size === 'medium' ? hs : 1)) + y,
    lookAt: (k.lookAt ?? pre.lookAt * (pre.size < 5 ? hs : 1)) + y,
    ax: W / 2 - lead * W * 0.25, ay: k.ay, yaw: k.yaw,
  });
  if (!k.between) return spec0;
  // projective fit: both subjects (feet to head) inside a safe frame, whatever the angle/perspective
  const A = subjectPos(shot, loc, k.between[0], t), B = subjectPos(shot, loc, k.between[1], t);
  let s = spec0;
  const mx = W * 0.12, my = H * 0.1;
  for (let it = 0; it < 16; it++) {
    const c = solveCamera(s);
    const pts = [A, B].flatMap((q) => [project(c, q.x, q.y, q.z), project(c, q.x, q.y + q.h * 1.05, q.z)]);
    if (pts.some((p) => !p.ok)) { s = { ...s, size: s.size * 1.4, dist: s.dist * 1.4 }; continue; }
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const p0 = pts[xs.indexOf(x0)], p1 = pts[xs.indexOf(x1)];
    const fx = (x1 - x0) / (W - 2 * mx), fy = (y1 - y0) / (H - 2 * my);
    const f = Math.max(fx, fy);
    const anc = s.anchor ?? [W / 2, H * 0.5];
    // lateral camera shift with parallax: near points move k_near per metre, far points k_far
    const ppm = H / s.size;
    const dc = (x0 + x1 - W) / (p0.k + p1.k);
    let ax = anc[0] - dc * ppm, ay = anc[1];
    if (y1 > H - my) ay -= y1 - (H - my);
    if (y0 < my) ay += my - y0;
    s = { ...s, anchor: [ax, ay] };
    if (f > 1.0 || f < 0.55) { const g = clamp(f / 0.85, 0.5, 2.5); s = { ...s, size: s.size * g, dist: s.dist * g, anchor: [W / 2 + (ax - W / 2) / g, ay] }; }
    else if (Math.abs((x0 + x1) / 2 - W / 2) < 2) break;
  }
  return s;
};

export const shotCamera = (shot: ShotDef, t: number): Cam => {
  const loc = shotLoc(shot);
  const keys = shot.cam;
  let spec: CamSpec;
  if (t <= keys[0].t || keys.length === 1) spec = resolveCamKey(shot, loc, keys[0], t);
  else {
    spec = resolveCamKey(shot, loc, keys[keys.length - 1], t);
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (t <= b.t) {
        const u = ease(b.ease ?? 'inOutSine', (t - a.t) / Math.max(1e-6, b.t - a.t));
        spec = mixSpec(resolveCamKey(shot, loc, a, t), resolveCamKey(shot, loc, b, t), u);
        break;
      }
    }
  }
  if (shot.bounds) spec = boundSpec(spec, shot.bounds);
  return solveCamera(spec);
};

// ---------------- actors -> depth items ----------------
const actorItem = (w: WorldCtx, s: ActorState): DepthItem[] => {
  const p = project(w.cam, s.x, s.y, s.z);
  if (!p.ok) return [];
  const kcm = p.k / 100;
  const hpx = s.def.build.height * kcm;
  if (hpx < 1.2) return [];
  if (p.x + hpx < -10 || p.x - hpx > W + 10 || p.y - hpx * 1.3 > H || p.y < -hpx * 0.1 - 40) return [];
  const zc = toCam(w.cam, s.x, s.z)[1];
  const lod = lodFor(hpx);
  const amt = w.haze(p.dz) * 0.9;
  const yawS = screenYaw(w.cam, s.yaw);
  const items: DepthItem[] = [];
  // flat contact shadow on the ground (no blur): anchors the figure to its depth
  const g = project(w.cam, s.x, 0, s.z);
  if (g.ok) {
    const lift = clamp(1 - s.y * 0.35, 0.3, 1);
    items.push({ z: zc + 0.02, key: s.id + 'sh', layer: -1, el: <ellipse cx={f1(g.x)} cy={f1(g.y)} rx={f1(0.36 * g.k * lift)} ry={f1(0.07 * g.k * lift)} fill={mix('#3A2A1A', w.pal.haze, amt)} opacity={0.22 * lift} /> });
  }
  const fig = (sil?: string) => (
    <Figure def={s.def} costume={s.costume} pose={s.pose} yaw={yawS} k={kcm} expr={s.expr} mouth={s.mouth} blink={s.blink} t={w.t} sway={s.sway} speed={s.v} held={s.held} lod={lod} uid={s.id} silhouette={sil} />
  );
  items.push({
    z: zc, key: s.id,
    el: (
      <g transform={`translate(${f1(p.x)},${f1(p.y)}) scale(${kcm.toFixed(5)})`}>
        {fig()}
        {amt > 0.06 && <g opacity={amt.toFixed(2)}>{fig(w.pal.haze)}</g>}
      </g>
    ),
  });
  return items;
};

// ---------------- projectiles ----------------
const projPoint = (shot: ShotDef, ref: string | V3, t: number, which: 'hand' | 'chest'): V3 => {
  if (Array.isArray(ref)) return ref;
  const a = (shot.actors ?? []).find((q) => q.id === ref);
  if (!a) throw new Error(`projectile ref '${ref}' is not an actor`);
  const st = evalActor(shot, a, t);
  return which === 'hand' ? st.hand : st.chest;
};
/** world position of a projectile at time t (clamped to launch / landing) */
export const projectileAt = (shot: ShotDef, pr: ProjectileDef, t: number): V3 => {
  const P0 = projPoint(shot, pr.from, pr.t, 'hand');
  const P1 = projPoint(shot, pr.to, pr.t + pr.dur, 'chest');
  const dist = Math.hypot(P1[0] - P0[0], P1[2] - P0[2]);
  const arc = pr.arc ?? dist * 0.07;
  const u = clamp((t - pr.t) / pr.dur, 0, 1);
  return [lerp(P0[0], P1[0], u), lerp(P0[1], P1[1], u) + arc * 4 * u * (1 - u), lerp(P0[2], P1[2], u)];
};
const projectileItems = (w: WorldCtx, shot: ShotDef, pr: ProjectileDef, t: number): DepthItem[] => {
  if (t < pr.t) return [];
  const P0 = projPoint(shot, pr.from, pr.t, 'hand');
  const P1 = projPoint(shot, pr.to, pr.t + pr.dur, 'chest');
  const dist = Math.hypot(P1[0] - P0[0], P1[2] - P0[2]);
  const arc = pr.arc ?? dist * 0.07;
  const at = (u: number): V3 => [lerp(P0[0], P1[0], u), lerp(P0[1], P1[1], u) + arc * 4 * u * (1 - u), lerp(P0[2], P1[2], u)];
  const u = (t - pr.t) / pr.dur;
  const items: DepthItem[] = [];
  const draw = (head: V3, tailU: number, key: string, op = 1) => {
    const tail = at(tailU);
    const a = project(w.cam, head[0], head[1], head[2]), b = project(w.cam, tail[0], tail[1], tail[2]);
    if (!a.ok || !b.ok) return;
    let ax = a.x, ay = a.y, bx = b.x, by = b.y;
    // keep the arrow readable in wides: at least 7 px long
    const L = Math.hypot(ax - bx, ay - by);
    if (L < 7) { const s = 7 / Math.max(L, 1e-3); bx = ax - (ax - bx) * s; by = ay - (ay - by) * s; }
    const k = Math.max(a.k, 7 / 0.95);
    const ow = clamp(0.6 + a.k * 0.004, 0.6, 1.4);
    const zc = toCam(w.cam, head[0], head[2])[1];
    // scale arrowEls (authored in cm-ish units) to screen px
    const sc = clamp(a.k / 100, 0.04, 3);
    const els = arrowEls([bx / sc, by / sc], [ax / sc, ay / sc], ow / sc, '#2A1810');
    items.push({ z: zc - 0.05, key, el: <g opacity={op}><g transform={`scale(${sc.toFixed(4)})`}>{els}</g></g> });
    void k;
  };
  if (u < 1) {
    const head = at(u);
    const du = clamp(0.95 / Math.max(dist, 1), 0.002, 0.5);
    // speed trail (flat lines)
    const tr0 = project(w.cam, ...at(Math.max(0, u - du * 4))), tr1 = project(w.cam, ...head);
    if (tr0.ok && tr1.ok) items.push({ z: toCam(w.cam, head[0], head[2])[1], key: pr.id + 'tr', el: <path d={`M${f1(tr0.x)},${f1(tr0.y)}L${f1(tr1.x)},${f1(tr1.y)}`} stroke="#FFF6E0" strokeWidth={1.1} opacity={0.55} strokeLinecap="round" /> });
    draw(head, Math.max(0, u - du), pr.id);
  } else {
    const te = t - pr.t - pr.dur;
    if (pr.stick !== false && pr.impact !== 'deflect') {
      // arrow stuck where it landed, tilted along its arrival direction
      const du = clamp(0.6 / Math.max(dist, 1), 0.002, 0.5);
      draw(at(1), 1 - du, pr.id + 'st');
    }
    if (pr.impact === 'deflect' && te < 0.8) {
      const q = te / 0.8;
      const head: V3 = [P1[0] - (P1[0] - P0[0]) * 0.04 * q * 6, P1[1] + Math.sin(q * Math.PI) * 1.2, P1[2]];
      const tail: V3 = [head[0] + 0.7, head[1] + 0.4 - q, head[2]];
      const a = project(w.cam, ...head), b = project(w.cam, ...tail);
      if (a.ok && b.ok) items.push({ z: toCam(w.cam, head[0], head[2])[1] - 0.1, key: pr.id + 'df', el: <path d={`M${f1(a.x)},${f1(a.y)}L${f1(b.x)},${f1(b.y)}`} stroke="#6B4423" strokeWidth={1.2} opacity={1 - q} /> });
      const c = project(w.cam, ...P1);
      if (c.ok && te < 0.25) {
        const r = 6 + te * 40;
        items.push({ z: toCam(w.cam, P1[0], P1[2])[1] - 0.2, key: pr.id + 'sp', el: <g stroke="#FFE7A0" strokeWidth={1.4} opacity={1 - te / 0.25}>{[0, 1, 2, 3, 4, 5].map((i) => { const ang = (i / 6) * Math.PI * 2; return <path key={i} d={`M${f1(c.x + Math.cos(ang) * r * 0.4)},${f1(c.y + Math.sin(ang) * r * 0.4)}L${f1(c.x + Math.cos(ang) * r)},${f1(c.y + Math.sin(ang) * r)}`} />; })}</g> });
      }
    }
    if ((pr.impact ?? 'dust') === 'dust' && te < 1.2) {
      const g = project(w.cam, P1[0], 0, P1[2]);
      if (g.ok) {
        const q = te / 1.2;
        items.push({ z: toCam(w.cam, P1[0], P1[2])[1] - 0.1, key: pr.id + 'du', el: <g opacity={(1 - q) * 0.7}>{[0, 1, 2].map((i) => <ellipse key={i} cx={f1(g.x + (i - 1) * g.k * (0.2 + q * 0.4))} cy={f1(g.y - g.k * (0.1 + q * 0.35 + i * 0.05))} rx={f1(g.k * (0.2 + q * 0.5))} ry={f1(g.k * (0.12 + q * 0.25))} fill={mix('#D8C39A', w.pal.haze, w.haze(g.dz))} />)}</g> });
      }
    }
  }
  return items;
};

// ---------------- debug overlay ----------------
const Debug: React.FC<{ w: WorldCtx; actors: ActorState[]; shot: ShotDef; warnings: string[] }> = ({ w, actors, shot, warnings }) => {
  const { cam } = w;
  const els: React.ReactNode[] = [];
  const tx = cam.spec.target[0], tz = cam.spec.target[2];
  const step = cam.spec.size > 60 ? 50 : cam.spec.size > 15 ? 10 : cam.spec.size > 4 ? 2 : 1;
  const R = step * 12;
  for (let i = -12; i <= 12; i++) {
    const gx = Math.round(tx / step) * step + i * step;
    const a = project(w.cam, gx, 0, Math.max(cam.camZ + 0.6, tz - R)), b = project(w.cam, gx, 0, tz + R);
    if (a.ok && b.ok) els.push(<path key={'gx' + i} d={`M${f1(a.x)},${f1(a.y)}L${f1(b.x)},${f1(b.y)}`} stroke="#00E0FF" strokeWidth={0.4} opacity={0.5} />);
    const gz = Math.round(tz / step) * step + i * step;
    if (gz > cam.camZ + 0.6) {
      const c = project(w.cam, tx - R, 0, gz), d = project(w.cam, tx + R, 0, gz);
      if (c.ok && d.ok) els.push(<path key={'gz' + i} d={`M${f1(c.x)},${f1(c.y)}L${f1(d.x)},${f1(d.y)}`} stroke="#00E0FF" strokeWidth={0.4} opacity={0.5} />);
    }
  }
  actors.forEach((s, i) => {
    const p = project(w.cam, s.x, 0, s.z);
    if (!p.ok) return;
    els.push(<g key={'a' + i}><circle cx={p.x} cy={p.y} r={2} fill="#FF2D6F" /><text x={p.x + 3} y={p.y + 9} fontSize={7} fill="#FF2D6F" fontFamily="monospace">{`${s.id} (${s.x.toFixed(1)},${s.z.toFixed(1)}) yaw${Math.round(s.yaw)}`}</text></g>);
    if (i > 0) {
      const q = actors[i - 1];
      const pq = project(w.cam, q.x, 0, q.z);
      if (pq.ok) {
        const d = Math.hypot(s.x - q.x, s.z - q.z);
        els.push(<g key={'d' + i}><path d={`M${f1(p.x)},${f1(p.y)}L${f1(pq.x)},${f1(pq.y)}`} stroke="#FFD000" strokeWidth={0.6} strokeDasharray="3 2" /><text x={(p.x + pq.x) / 2} y={(p.y + pq.y) / 2 - 3} fontSize={7} fill="#FFD000" fontFamily="monospace">{`${d.toFixed(1)} m`}</text></g>);
      }
    }
  });
  els.push(<rect key="bg" x={4} y={4} width={300} height={34 + warnings.length * 9} fill="#000" opacity={0.55} />);
  els.push(<text key="ci" x={8} y={14} fontSize={7.5} fill="#fff" fontFamily="monospace">{`shot ${shot.id}  t=${w.t.toFixed(2)}  size ${cam.spec.size.toFixed(1)}m dist ${cam.spec.dist.toFixed(1)}m h ${cam.spec.height.toFixed(1)} yaw ${(cam.spec.yaw ?? 0).toFixed(0)}`}</text>);
  els.push(<text key="ct" x={8} y={24} fontSize={7.5} fill="#fff" fontFamily="monospace">{`target (${cam.spec.target.map((v) => v.toFixed(1)).join(', ')})  horizonY ${cam.horizonY.toFixed(0)}`}</text>);
  els.push(<text key="cl" x={8} y={34} fontSize={7.5} fill="#fff" fontFamily="monospace">{`loc ${w.loc.id}  purpose ${shot.purpose ?? '-'}`}</text>);
  warnings.forEach((m, i) => els.push(<text key={'w' + i} x={8} y={43 + i * 9} fontSize={7} fill="#FFB000" fontFamily="monospace">{'⚠ ' + m}</text>));
  return <g>{els}</g>;
};

// ---------------- the shot ----------------
export const evalShot = (shot: ShotDef, t: number) => {
  const actors = (shot.actors ?? []).map((a) => evalActor(shot, a, t));
  return actors;
};

export const ShotView: React.FC<{ shot: ShotDef; t: number; debug?: boolean; uid?: string }> = ({ shot, t, debug, uid = shot.id }) => {
  const loc = shotLoc(shot);
  const cam = shotCamera(shot, t);
  const w = makeCtx(loc, cam, t);
  const tl = timeline(shot);
  const actors = evalShot(shot, t);
  const items: DepthItem[] = [];
  for (const s of actors) items.push(...actorItem(w, s));
  for (const v of shot.vehicles ?? []) {
    const st = sampleVehicle(tl, v.id, t);
    const driver = (shot.actors ?? []).find((a) => a.mount?.vehicle === v.id && a.mount.slot === 'driver');
    items.push(...vehicleItems(w, v, st, driver ? [0.95, 1.95] : undefined, v.id));
  }
  for (const pr of shot.projectiles ?? []) items.push(...projectileItems(w, shot, pr, t));
  return <WorldView w={w} items={items} uid={uid.replace(/[^a-z0-9]/gi, '')} debug={debug ? <Debug w={w} actors={actors} shot={shot} warnings={validateShot(shot)} /> : undefined} />;
};

// ---------------- validation (spatial QA) ----------------
const vcache = new WeakMap<ShotDef, string[]>();
export const validateShot = (shot: ShotDef): string[] => {
  const hit = vcache.get(shot);
  if (hit) return hit;
  const out: string[] = [];
  const loc = shotLoc(shot);
  const acts = shot.actors ?? [];
  const tl = timeline(shot);
  const t0 = 0, cam0 = shotCamera(shot, t0);
  // establishing too tight
  if (shot.purpose === 'establishing' && cam0.spec.size < 25) out.push(`establishing shot frames only ${cam0.spec.size.toFixed(0)} m — too tight to show geography`);
  if (shot.purpose === 'travel' && !shot.beat) out.push('travel shot without a narration/visual cue (beat)');
  // opponents / confrontation checks
  const S = acts.map((a) => evalActor(shot, a, t0));
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
    const a = S[i], b = S[j];
    const d = Math.hypot(a.x - b.x, a.z - b.z);
    if (d < 0.55) out.push(`${a.id} and ${b.id} overlap (${d.toFixed(2)} m apart)`);
    const da = acts[i], db = acts[j];
    const faceEach = da.face === db.id && db.face === da.id;
    if (faceEach) {
      const ya = (Math.atan2(-(b.z - a.z), b.x - a.x) * 180) / Math.PI;
      const diff = Math.abs(((a.yaw - ya + 540) % 360) - 180);
      if (diff > 75) out.push(`${a.id} should face ${b.id} but faces away`);
    }
    if (loc.id === 'kurukshetra' && shot.purpose === 'action' && d < 12 && (da.base?.startsWith('bow') || db.base?.startsWith('bow'))) out.push(`archery opponents ${a.id}/${b.id} only ${d.toFixed(0)} m apart`);
  }
  // actors outside location bounds
  for (const s of S) {
    const b = loc.bounds;
    if (s.x < b.x[0] - 60 || s.x > b.x[1] + 60 || s.z < b.z[0] - 30 || s.z > b.z[1] + 60) out.push(`${s.id} is outside ${loc.id} bounds at (${s.x.toFixed(0)}, ${s.z.toFixed(0)})`);
  }
  void tl;
  vcache.set(shot, out);
  return out;
};
