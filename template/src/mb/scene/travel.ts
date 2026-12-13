// Travel sequences: show a journey between two distant locations instead of teleporting.
//
//   A  departure  — origin location, camera pulls out from the traveller to a wide/establishing view
//   B  journey    — a generated JOURNEY WORLD (origin at x=0, destination at x=D, terrain between),
//                   aerial tracking of the traveller crossing it (time-lapse: legs/hooves keep cadence)
//   C+D arrival   — destination location: aerial reveal of the landmark, then push in to the
//                   traveller arriving (one continuous scene, so the push-in is seamless)
//
// `dur` ≈ 1 s gives the short form (6 / 6 / 18 frames at 30 fps: whip-out, streak, reveal+push-in);
// longer durations give the cinematic form with dissolves.
import { getLocation, Location, mixPalette, registerLocation } from '../env/locations';
import { WorldObj } from '../env/elements';
import { smooth } from '../core/math';
import { ActorDef, ShotDef, VehicleDef } from './types';
import { cutScene, FilmShot, single } from './film';

const ROAD_Z = 20;
const at2 = (loc: Location, a?: string | [number, number]): [number, number] =>
  Array.isArray(a) ? a : a ? loc.landmarks[a] ?? [0, 20] : (Object.values(loc.landmarks)[0] ?? [0, 20]);

const journeyCache = new Map<string, Location>();
/** a long strip world: origin scenery around x=0, destination scenery around x=D, connecting land between */
export const journeyWorld = (fromId: string, toId: string, D = 700, fromAt?: string | [number, number], toAt?: string | [number, number]): Location => {
  const key = `journey:${fromId}>${toId}:${D}`;
  const hit = journeyCache.get(key);
  if (hit) return hit;
  const A = getLocation(fromId), B = getLocation(toId);
  if (A.interior || B.interior) throw new Error(`journeyWorld: '${A.interior ? fromId : toId}' is an interior — travel from/to its exterior location instead`);
  const pa = at2(A, fromAt), pb = at2(B, toAt);
  const shift = (o: WorldObj, dx: number, dz: number): WorldObj => ({ ...o, x: o.x + dx, z: o.z > 900 ? o.z : o.z + dz });
  const objs: WorldObj[] = [
    ...A.objects.map((o) => shift(o, -pa[0], ROAD_Z - pa[1])).filter((o) => o.x < D * 0.3 || (o.z > 900 && o.x < D * 0.5)),
    ...B.objects.map((o) => shift(o, D - pb[0], ROAD_Z - pb[1])).filter((o) => o.x > D * 0.7 || (o.z > 900 && o.x >= D * 0.5)),
  ];
  // connecting country: rolling hills, groves along the road, a river crossing midway
  for (let i = 0; i < 6; i++) objs.push({ kind: 'hills', x: D * (0.15 + i * 0.16), z: 520 + (i % 3) * 180, p: { w: 420, h: 30 + (i % 2) * 18, col: i % 2 ? '#93A27A' : '#A3AC84' }, seed: 70 + i });
  for (let i = 0; i < 9; i++) objs.push({ kind: 'treeline', x: D * (0.2 + i * 0.075), z: 160 + (i % 3) * 70, p: { w: 70, h: 12, col: '#5E7A44' }, seed: 90 + i });
  const regions = [
    { kind: 'river' as const, pts: [[D * 0.5 - 9, -60], [D * 0.5 + 9, -60], [D * 0.5 + 30, 1200], [D * 0.5 + 10, 1200]] as [number, number][], col: '#6E9EB4', edge: '#D8CFB8', water: true },
    { kind: 'road' as const, pts: [[-120, ROAD_Z - 3], [D + 120, ROAD_Z - 3], [D + 120, ROAD_Z + 3], [-120, ROAD_Z + 3]] as [number, number][], col: '#C8B080', edge: '#9C8456' },
  ];
  const loc: Location = {
    id: key, name: `Journey ${A.name} → ${B.name}`, notes: 'generated journey world (travel sequences)',
    palette: A.palette, paletteAt: (x) => mixPalette(A.palette, B.palette, smooth(D * 0.3, D * 0.7, x)),
    hazeDist: Math.max(A.hazeDist, 600), hazeMax: A.hazeMax, sun: A.sun, clouds: 4,
    regions, objects: objs,
    scatter: [
      { kind: 'grass', p: { col: '#7E8A4A' }, cell: 2.6, chance: 0.45, z: [-6, 70], x: [-150, D + 150], s: [0.7, 1.3] },
      { kind: 'tree', cell: 26, chance: 0.3, z: [32, 300], x: [D * 0.25, D * 0.75], s: [0.8, 1.2], pick: { key: 'species', values: ['mango', 'sal', 'banyan', 'ashoka'] }, avoid: [[D * 0.5 - 30, -60, D * 0.5 + 40, 1200]], seed: 5 },
      { kind: 'rock', p: { col: '#8E8270' }, cell: 14, chance: 0.2, z: [-6, 120], x: [-150, D + 150], s: [0.2, 0.6] },
    ],
    landmarks: { origin: [0, ROAD_Z], destination: [D, ROAD_Z], ford: [D * 0.5, ROAD_Z] },
    bounds: { x: [-300, D + 300], z: [-40, 1500] },
  };
  journeyCache.set(key, loc);
  return loc;
};

export type TravelOpts = {
  id: string;
  /** traveller (character id + variant) */
  char: string; variant?: string;
  from: { loc: string; at?: string | [number, number] };
  to: { loc: string; at?: string | [number, number] };
  mode?: 'walk' | 'chariot';
  /** charioteer for chariot mode */
  driver?: { char: string; variant?: string };
  /** total seconds (≈1 → short form) */
  dur?: number;
  /** film time of the first frame */
  start?: number;
  /** journey length in the generated world (m) */
  distance?: number;
  beat?: string;
};

export const travelSequence = (o: TravelOpts): FilmShot[] => {
  const T = o.dur ?? 6;
  const short = T <= 1.6;
  const start = o.start ?? 0;
  const D = o.distance ?? 700;
  const fA = short ? 0.2 : 0.24, fB = short ? 0.2 : 0.36;
  const dA = T * fA, dB = T * fB, dCD = T - dA - dB;
  const chariot = o.mode === 'chariot';
  const walkV = chariot ? 7 : 1.45;
  const A = getLocation(o.from.loc), B = getLocation(o.to.loc);
  const p0 = at2(A, o.from.at), p1 = at2(B, o.to.at);
  const traveller = (path: { t: number; x: number; z: number; ease?: any }[], lapse: number | 'auto' = 'auto', id = 'trav'): { actors: ActorDef[]; vehicles: VehicleDef[]; subj: string } => {
    if (!chariot) return { actors: [{ id, char: o.char, variant: o.variant, path, lapse, cadence: walkV }], vehicles: [], subj: id };
    return {
      vehicles: [{ id: 'ch', kind: 'chariot', dir: 1, horses: 4, color: '#C9A04A', path, lapse, cadence: walkV }],
      actors: [
        { id: 'drv', char: o.driver?.char ?? 'krishna', variant: o.driver?.variant ?? 'charioteer', mount: { vehicle: 'ch', slot: 'driver' }, face: 0 },
        { id, char: o.char, variant: o.variant, mount: { vehicle: 'ch', slot: 'warrior' }, face: 0 },
      ],
      subj: 'ch',
    };
  };
  // ---- A: departure (origin world) ----
  // real walking pace while the camera is close (feet planted, no sliding), then the time-lapse
  // speed-up only once the camera has pulled out far enough that it reads as 'covering distance'
  const closeA = dA * 0.45, runA = walkV * closeA + walkV * (dA - closeA) * (short ? 6 : 2);
  const ta = traveller([{ t: 0, x: p0[0], z: p0[1] }, { t: closeA, x: p0[0] + walkV * closeA, z: p0[1] }, { t: dA, x: p0[0] + runA, z: p0[1], ease: 'in' }]);
  const shotA: ShotDef = {
    id: `${o.id}_depart`, loc: o.from.loc, dur: dA, purpose: 'travel', beat: o.beat ?? `departure from ${A.name}`,
    actors: ta.actors, vehicles: ta.vehicles,
    cam: [{ t: 0, shot: chariot ? 'wide' : 'full', on: ta.subj, lead: 0.25, yaw: chariot ? -50 : -20 }, { t: dA, shot: 'establishing', on: ta.subj, lead: 0.2, ease: 'inCubic' }],
  };
  // ---- B: journey world ----
  const jw = journeyWorld(o.from.loc, o.to.loc, D, o.from.at, o.to.at);
  const x0 = D * 0.1, x1 = D * 0.9;
  const lapseB = (x1 - x0) / dB / walkV;
  void lapseB;
  const tb = traveller([{ t: 0, x: x0, z: ROAD_Z }, { t: dB, x: x1, z: ROAD_Z }]);
  const shotB: ShotDef = {
    id: `${o.id}_journey`, loc: jw, dur: dB, purpose: 'travel', beat: o.beat ?? `journey to ${B.name}`,
    actors: tb.actors, vehicles: tb.vehicles,
    cam: [{ t: 0, shot: 'aerial', on: tb.subj, lead: 0.25, size: chariot ? 120 : 80, dist: 160, height: 70 }, { t: dB, shot: 'aerial', on: tb.subj, lead: 0.25, size: chariot ? 120 : 80, dist: 160, height: 70 }],
  };
  // ---- C+D: arrival (destination world, one continuous scene) ----
  const approach = chariot ? 46 : 24;
  const reveal = short ? dCD * 0.4 : dCD * 0.45;
  // far (aerial reveal): covers the approach quickly; close (push-in): a real walk that decelerates to a
  // stop, so the feet stay planted on the ground the camera is looking at
  const stopT = dCD * 0.88, endX = p1[0] - (chariot ? 6 : 1.2);
  const closeC = Math.max(0.2, stopT - reveal), walkC = walkV * closeC * 0.62; // decel: avg speed ≈ 0.62 × walk
  const tc = traveller([
    { t: 0, x: endX - approach, z: p1[1] },
    { t: reveal, x: endX - walkC, z: p1[1] },
    { t: stopT, x: endX, z: p1[1], ease: 'out' },
  ]);
  const sceneCD = { id: `${o.id}_arrive`, loc: o.to.loc, dur: dCD, actors: tc.actors, vehicles: tc.vehicles };
  const cd = cutScene(sceneCD, [{
    t0: 0, t1: dCD, purpose: 'reveal', beat: o.beat ?? `arrival at ${B.name}`, id: `${o.id}_arrive`,
    in: short ? { kind: 'cut' } : { kind: 'dissolve', dur: Math.min(0.5, dB * 0.3) },
    cam: [
      { t: 0, shot: 'aerial', on: p1, size: 160 },
      { t: reveal, shot: 'establishing', on: tc.subj, lead: 0.1, ease: 'inOutSine' },
      { t: dCD, shot: chariot ? 'wide' : 'full', on: tc.subj, lead: 0.1, yaw: chariot ? -50 : -28, ease: 'outCubic' },
    ],
  }], start + dA + dB);
  return [
    single(shotA, start),
    single(shotB, start + dA, short ? { kind: 'cut' } : { kind: 'dissolve', dur: Math.min(0.5, dA * 0.3) }),
    ...cd,
  ];
};

void registerLocation;
