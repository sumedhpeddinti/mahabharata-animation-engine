// Movement / action fixtures: chariot travel, gait lineup, archery exchange (as a multi-shot film).
import '../characters/cast';
import { ShotDef } from '../scene/types';
import { cutScene, makeFilm, SceneDef } from '../scene/film';

/** chariot with four horses driven by Krishna, Arjuna standing as warrior; camera tracks, then widens */
export const FX_CHARIOT: ShotDef = {
  id: 'fxChariot', loc: 'kurukshetra', dur: 7, purpose: 'travel', beat: 'the chariot rolls out between the armies',
  vehicles: [{ id: 'ch', kind: 'chariot', dir: 1, horses: 4, color: '#C9A04A', flag: { col: '#C8A23A', emblem: 'hanuman' }, path: [{ t: 0, x: -48, z: 24 }, { t: 6.2, x: -6, z: 24, ease: 'inOutSine' }] }],
  actors: [
    { id: 'krishna', char: 'krishna', variant: 'charioteer', mount: { vehicle: 'ch', slot: 'driver' }, face: 0, expr: 'composure' },
    { id: 'arjuna', char: 'arjuna', variant: 'battle', mount: { vehicle: 'ch', slot: 'warrior' }, face: 0, base: 'bowReady', expr: 'determination' },
  ],
  cam: [
    { t: 0, shot: 'wide', on: 'ch', dx: 2.1, size: 10.5, dist: 22, height: 2.2, lookAt: 1.7, lead: 0, yaw: -22 },
    { t: 3.8, shot: 'wide', on: 'ch', dx: 2.1, size: 10.5, dist: 22, height: 2.2, lookAt: 1.7, lead: 0, yaw: -22 },
    { t: 7, shot: 'extremeWide', on: 'ch', lead: 0.1, yaw: 30, ease: 'inOutCubic' },
  ],
};

/** five characters crossing the frame at staggered depths with their own gaits */
export const FX_GAITS: ShotDef = {
  id: 'fxGaits', loc: 'hastinapura', dur: 6, purpose: 'geography', beat: 'gait comparison',
  actors: [
    { id: 'krishna', char: 'krishna', path: [{ t: 0, x: -4.2, z: 5 }, { t: 6, x: 3.6, z: 5 }] },
    { id: 'draupadi', char: 'draupadi', path: [{ t: 0, x: -3.0, z: 7.5 }, { t: 6, x: 3.0, z: 7.5 }] },
    { id: 'bhima', char: 'bhima', path: [{ t: 0, x: -5.6, z: 10 }, { t: 6, x: 3.4, z: 10 }] },
    { id: 'bhishma', char: 'bhishma', path: [{ t: 0, x: -2.4, z: 12.5 }, { t: 6, x: 2.4, z: 12.5 }] },
    { id: 'shakuni', char: 'shakuni', path: [{ t: 0, x: -4.6, z: 15 }, { t: 6, x: 1.6, z: 15 }] },
  ],
  cam: [{ t: 0, spec: { target: [-1.2, 1.0, 9], size: 8.5, dist: 15, height: 2.0, anchor: [270, 520] } } as any, { t: 6, spec: { target: [1.2, 1.0, 9], size: 8.5, dist: 15, height: 2.0, anchor: [270, 520] } } as any],
};

// ---------------- archery exchange (one scene, five camera windows) ----------------
export const SC_ARCHERY: SceneDef = {
  id: 'scArchery', loc: 'kurukshetra', dur: 8.4,
  actors: [
    { id: 'arjuna', char: 'arjuna', variant: 'battle', at: [-34, 22], face: 'karna', base: 'bowReady', expr: 'determination',
      acts: [{ t: 0.9, id: 'bowDraw' }, { t: 2.0, id: 'bowRelease' }, { t: 3.2, id: 'bowReady' }] },
    { id: 'karna', char: 'karna', variant: 'battle', at: [34, 22], face: 'arjuna', base: 'bowReady', expr: 'determination',
      // faces screen-left: a mirrored (bow in the right hand) stance keeps his chest, not his back, toward camera
      props: { bow: { carry: 'hand', side: 'R', color: '#5A3A1E' } },
      acts: [{ t: 3.6, id: 'block', dur: 0.7 }, { t: 4.6, id: 'bowDraw' }, { t: 5.7, id: 'bowRelease' }, { t: 6.9, id: 'bowReady' }] },
  ],
  projectiles: [
    { id: 'a1', kind: 'arrow', t: 2.05, dur: 1.7, from: 'arjuna', to: 'karna', impact: 'deflect' },
    { id: 'a2', kind: 'arrow', t: 5.75, dur: 1.6, from: 'karna', to: [-31.5, 0, 21], impact: 'dust', stick: true },
  ],
};
export const FILM_ARCHERY = makeFilm('archery', cutScene(SC_ARCHERY, [
  { t0: 0, t1: 1.4, purpose: 'geography', cam: [{ t: 0, shot: 'extremeWide', between: ['arjuna', 'karna'], yaw: 72, height: 7 }] },
  { t0: 1.4, t1: 2.25, purpose: 'action', cam: [{ t: 0, shot: 'full', on: 'arjuna', lead: 0.85, yaw: 0 }, { t: 0.85, shot: 'medium', on: 'arjuna', lead: 0.75, yaw: 0 }] },
  { t0: 2.25, t1: 3.3, purpose: 'insert', cam: [{ t: 0, shot: 'medium', on: 'proj:a1', lead: 0.25, yaw: 8 }] },
  { t0: 3.3, t1: 4.6, purpose: 'reaction', cam: [{ t: 0, shot: 'full', on: 'karna', lead: -0.85, yaw: 0 }] },
  { t0: 4.6, t1: 8.4, purpose: 'action', in: { kind: 'dissolve', dur: 0.25 }, cam: [{ t: 0, shot: 'full', on: 'karna', lead: -0.8 }, { t: 1.2, shot: 'wide', on: 'karna', lead: -0.6 }, { t: 3.6, shot: 'extremeWide', between: ['arjuna', 'karna'], yaw: 72, height: 7, ease: 'inOutCubic' }] },
]));

// ---------------- travel ----------------
import { travelSequence } from '../scene/travel';
/** 1-second travel transition: Krishna walks out of Hastinapura and arrives in the forest */
export const FILM_TRAVEL_SHORT = makeFilm('travelShort', travelSequence({ id: 'tvS', char: 'krishna', from: { loc: 'hastinapura', at: 'road' }, to: { loc: 'forest' }, dur: 1.0 }), { tail: 0.5 });
/** cinematic journey: Krishna drives Arjuna's chariot from Hastinapura to Kurukshetra */
export const FILM_TRAVEL_LONG = makeFilm('travelLong', travelSequence({ id: 'tvL', char: 'arjuna', variant: 'battle', mode: 'chariot', from: { loc: 'hastinapura', at: 'road' }, to: { loc: 'kurukshetra', at: 'pandavaFront' }, dur: 8 }));

// ---------------- environment sheets: every location, lateral dolly to show layer parallax ----------------
import { allLocations } from '../env/locations';
import '../env/locations';
export const LOCATION_SHOTS: ShotDef[] = allLocations().map((l) => {
  const pref = ['centre', 'road', 'clearing', 'garden', 'ghatTop', 'well', 'pass', 'seatL'].find((k) => l.landmarks[k]);
  const [lx, lz] = pref ? l.landmarks[pref] : Object.values(l.landmarks)[0] ?? [0, 10];
  const sz = l.interior ? 7 : 16;
  return {
    id: `loc-${l.id}`, loc: l.id, dur: 4, purpose: 'establishing' as const, beat: `${l.name} — layer/parallax check`,
    cam: [
      { t: 0, shot: 'wide' as const, on: [lx - sz * 0.35, lz] as [number, number], size: sz, dist: sz * 1.9, height: l.interior ? 1.7 : 3.5 },
      { t: 4, shot: 'wide' as const, on: [lx + sz * 0.35, lz] as [number, number], size: sz, dist: sz * 1.9, height: l.interior ? 1.7 : 3.5 },
    ],
  };
});

// ---------------- pooja: walk in, sit, pray, aarti, flower offering (seated postures + pooja props) ----------------
export const SC_POOJA: SceneDef = {
  id: 'scPooja', loc: 'poojaRoom', dur: 15.4,
  actors: [
    { id: 'draupadi', char: 'draupadi', path: [{ t: 0, x: -4.6, z: 2.2 }, { t: 2.5, x: -0.5, z: 3.2, ease: 'out' }],
      faceKeys: [{ t: 2.4, to: [1.9, 3.2] }],
      acts: [{ t: 2.6, id: 'sitCross' }, { t: 4.6, id: 'pooja' }, { t: 8.0, id: 'aarti', dur: 2.6 }, { t: 10.6, id: 'aarti', dur: 2.6 }, { t: 13.2, id: 'offerFlowers' }],
      expr: [{ t: 0, e: 'composure' }, { t: 4.9, e: 'prayer' }, { t: 7.9, e: 'devotion' }] },
    { id: 'kunti', char: 'kunti', at: [-2.65, 4.05], face: [1.9, 3.6], base: 'prayHeels', expr: 'prayer' },
  ],
};
export const FILM_POOJA = makeFilm('pooja', cutScene(SC_POOJA, [
  { t0: 0, t1: 4.6, purpose: 'geography', cam: [{ t: 0, shot: 'wide', between: ['draupadi', [1.9, 3.2]], yaw: -15 }, { t: 4.6, shot: 'full', between: ['draupadi', [1.9, 3.2]], yaw: -30, lookAt: 1.1, size: 3.4, ease: 'inOutSine' }] },
  { t0: 4.6, t1: 6.0, purpose: 'insert', cam: [{ t: 0, shot: 'medium', on: [1.9, 3.2], yaw: -10, lookAt: 1.35, size: 2.8 }, { t: 1.4, shot: 'medium', on: [1.9, 3.2], yaw: -10, lookAt: 1.3, size: 2.4 }] },
  { t0: 6.0, t1: 8.0, purpose: 'reaction', cam: [{ t: 0, shot: 'medium', on: 'draupadi', yaw: -40, lookAt: 0.68, size: 1.25, lead: 0.15 }, { t: 2.0, shot: 'medium', on: 'draupadi', yaw: -40, lookAt: 0.72, size: 1.1, lead: 0.15 }] },
  { t0: 8.0, t1: 13.2, purpose: 'action', cam: [{ t: 0, shot: 'medium', on: 'draupadi', yaw: -35, lookAt: 0.7, size: 1.5, lead: 0.35 }, { t: 5.2, shot: 'medium', on: 'draupadi', yaw: -25, lookAt: 0.75, size: 1.8, lead: 0.45 }] },
  { t0: 13.2, t1: 15.4, purpose: 'establishing', in: { kind: 'dissolve', dur: 0.3 }, cam: [{ t: 0, shot: 'full', between: ['draupadi', [1.9, 3.2]], yaw: -30, lookAt: 1.0, size: 3.2 }, { t: 2.2, shot: 'wide', between: ['draupadi', [1.9, 3.2]], yaw: -15, ease: 'inOutSine' }] },
]), { tail: 0.4 });
