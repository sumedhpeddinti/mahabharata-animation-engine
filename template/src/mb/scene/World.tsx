// World renderer: draws a Location + actors + vehicles + projectiles through ONE camera.
// Every element is positioned by project(world point, camera); nothing has a stored screen position.
// Draw order: sky -> sun/clouds -> ground gradient -> ground regions -> depth-sorted world items
// (scenery, scatter, actors, vehicles, projectiles; far to near).
import React from 'react';
import { clamp, f1, H, W, rng } from '../core/math';
import { Cam, groundZAtScreenY, NEAR, project, toCam } from '../world/camera';
import { ELEMENTS, elementHalfW, elementHeight, RI, WorldObj } from '../env/elements';
import { GroundRegion, Location, Palette, Scatter } from '../env/locations';
import { mix } from '../env/color';

export type DepthItem = { z: number; el: React.ReactNode; key: string; layer?: number };

export type WorldCtx = {
  cam: Cam; t: number; loc: Location; pal: Palette;
  /** haze amount at a camera-space distance */
  haze: (dz: number) => number;
};
export const makeCtx = (loc: Location, cam: Cam, t: number): WorldCtx => {
  const pal = loc.paletteAt ? loc.paletteAt(cam.spec.target[0]) : loc.palette;
  return { cam, t, loc, pal, haze: (dz: number) => clamp(loc.hazeMax * (1 - Math.exp(-Math.max(0, dz) / loc.hazeDist))) };
};

// ---------------- helpers ----------------
const ihash = (a: number, b: number, c: number) => {
  let h = (a * 374761393 + b * 668265263 + c * 2246822519) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** ground polygon -> clipped, projected screen path (null when fully behind the camera) */
const projectGroundPoly = (cam: Cam, pts: [number, number][]): string | null => {
  const zc = cam.camZ + NEAR + 0.05;
  const cp = pts.map(([x, z]) => toCam(cam, x, z));
  const out: [number, number][] = [];
  for (let i = 0; i < cp.length; i++) {
    const a = cp[i], b = cp[(i + 1) % cp.length];
    const ain = a[1] >= zc, bin = b[1] >= zc;
    if (ain) out.push(a);
    if (ain !== bin) {
      const u = (zc - a[1]) / (b[1] - a[1]);
      out.push([a[0] + (b[0] - a[0]) * u, zc]);
    }
  }
  if (out.length < 3) return null;
  // project already camera-aligned points (yaw already applied)
  const s = out.map(([x, z]) => {
    const dz = z - cam.camZ;
    const k = cam.f / dz;
    return [W / 2 + k * (x - cam.camX), cam.horizonY + k * cam.camH] as [number, number];
  });
  return 'M' + s.map(([x, y]) => `${f1(clamp(x, -40000, 40000))},${f1(clamp(y, -40000, 40000))}`).join('L') + 'Z';
};

/** vertical gradient stops for a ground colour, hazed by the depth seen at each screen row */
const groundStops = (w: WorldCtx, near: string, far: string, n = 6) => {
  const { cam } = w;
  const y0 = Math.max(cam.horizonY, -200);
  const stops: { o: number; c: string }[] = [];
  for (let i = 0; i <= n; i++) {
    const o = i / n;
    const sy = y0 + (H - y0) * Math.pow(o, 1.6) + 0.02;
    const z = groundZAtScreenY(cam, sy);
    const dz = z - cam.camZ;
    const depthT = clamp(Math.log10(Math.max(1, dz)) / 3.2);
    const base = mix(near, far, depthT);
    stops.push({ o: Math.pow(o, 1.6), c: mix(base, w.pal.haze, w.haze(dz)) });
  }
  return { y0, stops };
};

// ---------------- sky ----------------
const Sky: React.FC<{ w: WorldCtx; uid: string }> = ({ w, uid }) => {
  const { cam, pal, loc, t } = w;
  const hy = cam.horizonY;
  if (loc.interior) return <rect x={0} y={0} width={W} height={H} fill={pal.interiorBack ?? pal.skyTop} />;
  const sky = `sky${uid}`;
  const els: React.ReactNode[] = [
    <defs key="d"><linearGradient id={sky} x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop offset="0" stopColor={pal.skyTop} /><stop offset="0.72" stopColor={mix(pal.skyTop, pal.skyHorizon, 0.65)} /><stop offset="1" stopColor={pal.skyHorizon} /></linearGradient></defs>,
    <rect key="s" x={0} y={Math.min(0, hy - 2000)} width={W} height={Math.max(4, hy + 4 - Math.min(0, hy - 2000))} fill={`url(#${sky})`} />,
  ];
  if (hy > 0) els.push(<rect key="sb" x={0} y={Math.max(0, hy - 900)} width={W} height={Math.min(900, hy) + 4} fill={`url(#${sky})`} />);
  if (loc.sun && hy > 20) {
    const sx = W * loc.sun.x - cam.yaw * 9, sy = hy - loc.sun.alt;
    els.push(<circle key="sunh" cx={sx} cy={sy} r={loc.sun.r * 2.2} fill={pal.sun ?? '#FFF4D6'} opacity={0.22} />);
    els.push(<circle key="sun" cx={sx} cy={sy} r={loc.sun.r} fill={pal.sun ?? '#FFF4D6'} />);
  }
  const nC = loc.clouds ?? 0;
  if (nC && hy > 40) {
    const rnd = rng(loc.id);
    for (let i = 0; i < nC; i++) {
      const span = W + 360;
      const bx = rnd() * span, by = hy - 60 - rnd() * Math.min(520, hy - 60);
      const x = ((((bx + t * (3 + i) - cam.camX * 0.04 - cam.yaw * 9) % span) + span) % span) - 180;
      const s = 0.6 + rnd() * 0.9;
      els.push(
        <g key={'c' + i} transform={`translate(${f1(x)},${f1(by)}) scale(${s.toFixed(3)})`} opacity={0.85}>
          <ellipse cx={0} cy={0} rx={70} ry={13} fill={pal.cloud ?? '#FFFFFF'} />
          <ellipse cx={-22} cy={-9} rx={30} ry={14} fill={pal.cloud ?? '#FFFFFF'} />
          <ellipse cx={18} cy={-12} rx={36} ry={17} fill={pal.cloud ?? '#FFFFFF'} />
        </g>,
      );
    }
  }
  return <g>{els}</g>;
};

// ---------------- ground ----------------
const Ground: React.FC<{ w: WorldCtx; uid: string }> = ({ w, uid }) => {
  const { cam, pal, loc } = w;
  if (cam.horizonY > H) return null;
  const g = groundStops(w, pal.groundNear, pal.groundFar);
  const id = `gr${uid}`;
  const els: React.ReactNode[] = [
    <defs key="d">
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={f1(g.y0)} x2="0" y2={H}>{g.stops.map((s, i) => <stop key={i} offset={f1(s.o * 100) + '%'} stopColor={s.c} />)}</linearGradient>
    </defs>,
    <rect key="g" x={0} y={f1(Math.max(-10, g.y0 - 1))} width={W} height={f1(H - Math.max(-10, g.y0 - 1) + 2)} fill={`url(#${id})`} />,
  ];
  loc.regions.forEach((r, i) => els.push(<Region key={'r' + i} r={r} w={w} id={`${id}r${i}`} />));
  return <g>{els}</g>;
};
const Region: React.FC<{ r: GroundRegion; w: WorldCtx; id: string }> = ({ r, w, id }) => {
  const d = projectGroundPoly(w.cam, r.pts);
  if (!d) return null;
  const g = groundStops(w, r.col, r.water ? mix(r.col, w.pal.skyHorizon, 0.45) : r.col, 4);
  const els: React.ReactNode[] = [
    <defs key="d"><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={f1(g.y0)} x2="0" y2={H}>{g.stops.map((s, i) => <stop key={i} offset={f1(s.o * 100) + '%'} stopColor={s.c} />)}</linearGradient></defs>,
    <path key="p" d={d} fill={`url(#${id})`} stroke={r.edge ? mix(r.edge, w.pal.haze, 0.3) : 'none'} strokeWidth={r.edge ? 0.9 : 0} />,
  ];
  if (r.kind === 'carpet' && r.edge) {
    // inner border line
    const inset = r.pts.map(([x, z], i, a) => {
      const cx = a.reduce((s, p) => s + p[0], 0) / a.length;
      return [x + Math.sign(cx - x) * 0.25, z] as [number, number];
    });
    const d2 = projectGroundPoly(w.cam, inset);
    if (d2) els.push(<path key="b" d={d2} fill="none" stroke={r.edge} strokeWidth={1} />);
  }
  if (r.water) els.push(<Ripples key="rp" r={r} w={w} />);
  if (r.paving) els.push(<Paving key="pv" r={r} w={w} d={d} id={id + 'c'} />);
  return <g>{els}</g>;
};
/** stone paving joints in perspective: cross joints every slab, running-bond long joints. One path. */
const Paving: React.FC<{ r: GroundRegion; w: WorldCtx; d: string; id: string }> = ({ r, w, d, id }) => {
  const { cam } = w, S = r.paving!;
  const xs = r.pts.map((p) => p[0]), zs = r.pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  let path = '';
  const zStart = Math.max(Math.min(...zs), Math.ceil((cam.camZ + 1) / S) * S), zEnd = Math.min(Math.max(...zs), cam.camZ + 160);
  let row = 0, n = 0;
  for (let z = Math.floor(zStart / S) * S; z < zEnd && n < 900; z += S, row++) {
    const a = project(cam, x0, 0, z), b = project(cam, x1, 0, z);
    if (!a.ok || !b.ok) continue;
    if (a.k * S < 2.2) break; // joints closer than ~2 px: texture would turn to noise
    path += `M${f1(a.x)},${f1(a.y)}L${f1(b.x)},${f1(b.y)}`; n++;
    for (let x = x0 + ((Math.floor(z / S) % 2) * S) / 2; x < x1; x += S) {
      const p = project(cam, x, 0, z), q = project(cam, x, 0, z + S);
      if (p.ok && q.ok) { path += `M${f1(p.x)},${f1(p.y)}L${f1(q.x)},${f1(q.y)}`; n++; }
    }
  }
  if (!path) return null;
  return (
    <g>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <path d={path} clipPath={`url(#${id})`} fill="none" stroke={mix(r.col, '#3A1C2C', 0.2)} strokeWidth={0.6} strokeLinecap="round" opacity={0.75} />
    </g>
  );
};
/** world-space ripple dashes on water (deterministic, animated) */
const Ripples: React.FC<{ r: GroundRegion; w: WorldCtx }> = ({ r, w }) => {
  const { cam, t } = w;
  const xs = r.pts.map((p) => p[0]), zs = r.pts.map((p) => p[1]);
  const z0 = Math.max(Math.min(...zs), cam.camZ + 1.5), z1 = Math.min(Math.max(...zs), cam.camZ + 2500);
  const out: React.ReactNode[] = [];
  const col = mix(w.pal.skyHorizon, '#FFFFFF', 0.4);
  let z = z0, row = 0;
  while (z < z1 && out.length < 160) {
    const dz = z - cam.camZ;
    const k = cam.f / dz;
    const halfW = W / 2 / k + 4;
    const n = 5;
    for (let i = 0; i < n; i++) {
      const u = ihash(row, i, 7);
      const x = cam.camX - halfW + u * halfW * 2 + Math.sin(t * 0.7 + row + i) * 0.4;
      if (x < Math.min(...xs) || x > Math.max(...xs)) continue;
      const len = (0.8 + u * 1.6) * Math.max(1, dz * 0.02);
      const p = project(cam, x, 0, z);
      if (!p.ok) continue;
      const op = 0.35 + 0.35 * Math.sin(t * 2 + u * 9);
      out.push(<path key={row + '_' + i} d={`M${f1(p.x - (len * p.k) / 2)},${f1(p.y)}h${f1(len * p.k)}`} stroke={col} strokeWidth={clamp(p.k * 0.05, 0.4, 2)} opacity={op} strokeLinecap="round" />);
    }
    z += Math.max(1.2, dz * 0.18);
    row++;
  }
  return <g>{out}</g>;
};

// ---------------- scenery items ----------------
const objItem = (w: WorldCtx, o: WorldObj, key: string): DepthItem | null => {
  const R = ELEMENTS[o.kind];
  if (!R) return null;
  const p = project(w.cam, o.x, o.y ?? 0, o.z);
  if (!p.ok) return null;
  const hpx = elementHeight(o) * p.k;
  if (hpx < 0.7) return null;
  const hw = elementHalfW(o) * p.k;
  if (p.x + hw < -30 || p.x - hw > W + 30) return null;
  if (p.y < -4 || p.y - hpx > H + 4) return null;
  const amt = w.haze(p.dz);
  const ri: RI = {
    k: p.k, ow: clamp(0.35 + hpx * 0.0035, 0.35, 1.3) / p.k, t: w.t, seed: o.seed ?? 0,
    detail: hpx > 140 ? 'full' : hpx > 28 ? 'mid' : 'low',
    c: (col: string) => mix(col, w.pal.haze, amt),
    ink: mix('#3A2618', w.pal.haze, amt * 0.9),
  };
  const fl = o.flip ? -1 : 1;
  return {
    z: toCam(w.cam, o.x, o.z)[1], key,
    el: <g key={key} transform={`translate(${f1(p.x)},${f1(p.y)}) scale(${(p.k * fl).toFixed(4)},${p.k.toFixed(4)})`}>{R(o, ri)}</g>,
  };
};

/** procedural scatter inside the camera frustum (deterministic per world cell) */
const scatterItems = (w: WorldCtx, s: Scatter, si: number): DepthItem[] => {
  const { cam } = w;
  const out: DepthItem[] = [];
  const probe: WorldObj = { kind: s.kind, x: 0, z: 0, s: s.s[1], p: s.p };
  const hEl = elementHeight(probe);
  const zMin = Math.max(s.z[0], cam.camZ + Math.max(0.8, cam.spec.dist * 0.55) - Math.abs(cam.yaw) * 0.05);
  const zMax = Math.min(s.z[1], cam.camZ + (cam.f * hEl) / 1.6);
  if (zMax <= zMin) return out;
  const c = s.cell;
  const seed = s.seed ?? si * 101 + 7;
  let budget = 900;
  for (let iz = Math.floor(zMin / c); iz <= Math.ceil(zMax / c); iz++) {
    const zc = iz * c;
    const dz = Math.max(0.6, zc - cam.camZ);
    const k = cam.f / dz;
    const half = W / 2 / k + elementHalfW(probe) + c;
    const cx = cam.camX + (cam.yaw ? (zc - cam.tz) * -cam.sy : 0);
    let x0 = Math.floor((cx - half) / c), x1 = Math.ceil((cx + half) / c);
    if (s.x) { x0 = Math.max(x0, Math.floor(s.x[0] / c)); x1 = Math.min(x1, Math.ceil(s.x[1] / c)); }
    for (let ix = x0; ix <= x1; ix++) {
      if (ihash(ix, iz, seed) > s.chance) continue;
      const x = (ix + ihash(ix, iz, seed + 1)) * c, z = (iz + ihash(ix, iz, seed + 2)) * c;
      if (z < s.z[0] || z > s.z[1]) continue;
      if (s.avoid?.some(([ax0, az0, ax1, az1]) => x > ax0 && x < ax1 && z > az0 && z < az1)) continue;
      const sc = s.s[0] + (s.s[1] - s.s[0]) * ihash(ix, iz, seed + 3);
      const p: Record<string, any> = { ...(s.p ?? {}) };
      if (s.pick) p[s.pick.key] = s.pick.values[Math.floor(ihash(ix, iz, seed + 4) * s.pick.values.length) % s.pick.values.length];
      const it = objItem(w, { kind: s.kind, x, z, s: sc, p, seed: (ix * 31 + iz * 17) & 1023, flip: ihash(ix, iz, seed + 5) > 0.5 }, `sc${si}_${ix}_${iz}`);
      // small scatter (grass, stones) never fills the lens
      if (it && hEl < 1.5 && (cam.f * hEl) / Math.max(0.1, z - cam.camZ) > H * 0.22) continue;
      if (it) { out.push(it); if (--budget <= 0) return out; }
    }
  }
  return out;
};

export const sceneryItems = (w: WorldCtx): DepthItem[] => {
  const items: DepthItem[] = [];
  w.loc.objects.forEach((o, i) => { const it = objItem(w, o, `o${i}`); if (it) items.push(it); });
  w.loc.scatter.forEach((s, i) => items.push(...scatterItems(w, s, i)));
  return items;
};

// ---------------- the world ----------------
export const WorldView: React.FC<{ w: WorldCtx; items: DepthItem[]; uid?: string; debug?: React.ReactNode }> = ({ w, items, uid = 'w', debug }) => {
  const all = [...sceneryItems(w), ...items];
  all.sort((a, b) => b.z - a.z || (a.layer ?? 0) - (b.layer ?? 0));
  return (
    <g>
      <Sky w={w} uid={uid} />
      <Ground w={w} uid={uid} />
      {all.map((it) => <React.Fragment key={it.key}>{it.el}</React.Fragment>)}
      {debug}
    </g>
  );
};
