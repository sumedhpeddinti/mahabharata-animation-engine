// Spatial-staging fixtures (spec §31–38): each one is a reusable ShotDef exercised by the QA renders.
import '../characters/cast';
import { ShotDef } from '../scene/types';

/** two warriors at opposite ends of Kurukshetra (110 m apart), seen in one extreme-wide */
export const FX_DUEL_WIDE: ShotDef = {
  id: 'fxDuelWide', loc: 'kurukshetra', dur: 4, purpose: 'geography', beat: 'Arjuna and Karna face each other across the field',
  actors: [
    { id: 'arjuna', char: 'arjuna', variant: 'battle', at: [-55, 20], face: 'karna', base: 'bowReady', expr: 'determination' },
    { id: 'karna', char: 'karna', variant: 'battle', at: [55, 20], face: 'arjuna', base: 'bowReady', expr: 'determination' },
  ],
  // oblique geography angle: camera orbits 55° so Arjuna is near-left and Karna far-right — the
  // 110 m gap reads as depth AND screen direction (Pandavas left, Kauravas right) in a 9:16 frame.
  cam: [{ t: 0, shot: 'extremeWide', between: ['arjuna', 'karna'], yaw: 72, height: 7 }],
};

/** close-up of one warrior while the opponent stays off-screen, 110 m away (continuity preserved) */
export const FX_DUEL_CU: ShotDef = { ...FX_DUEL_WIDE, id: 'fxDuelCU', purpose: 'reaction', cam: [{ t: 0, shot: 'mcu', on: 'arjuna', lead: 0.35 }] };
/** reverse: the opponent's close-up, opposite screen direction (180° line respected) */
export const FX_DUEL_REV: ShotDef = { ...FX_DUEL_WIDE, id: 'fxDuelRev', purpose: 'reaction', cam: [{ t: 0, shot: 'mcu', on: 'karna', lead: -0.35 }] };

/** actors at near / mid / far / very far depths in a forest */
export const FX_DEPTHS: ShotDef = {
  id: 'fxDepths', loc: 'forest', dur: 3, purpose: 'geography', beat: 'depth test',
  actors: [
    { id: 'bhima', char: 'bhima', at: [-0.7, 4], face: 'draupadi' },
    { id: 'draupadi', char: 'draupadi', variant: 'exile', at: [0.9, 9], face: 'bhima' },
    { id: 'yudhishthira', char: 'yudhishthira', at: [-2.5, 22], face: 90 },
    { id: 'nakula', char: 'nakula', at: [4, 45], face: 180 },
    { id: 'sahadeva', char: 'sahadeva', at: [-8, 80], face: 0 },
  ],
  cam: [{ t: 0, shot: 'full', on: [0, 8], size: 6, dist: 16, lookAt: 1.3, ay: 0.5 }],
};

/** a pull-back from a close-up to an extreme-wide reveal (continuous camera move) */
export const FX_PULLBACK: ShotDef = {
  ...FX_DUEL_WIDE, id: 'fxPullback', purpose: 'reveal', dur: 5,
  cam: [
    { t: 0, shot: 'cu', on: 'arjuna' },
    { t: 0.6, shot: 'cu', on: 'arjuna' },
    { t: 4.4, shot: 'establishing', on: [-45, 60], ease: 'inOutCubic' },
  ],
};

/** Krishna walks across the Hastinapura road toward Yudhishthira and stops facing him */
export const FX_WALK_TOWARD: ShotDef = {
  id: 'fxWalkToward', loc: 'hastinapura', dur: 7, purpose: 'action', beat: 'Krishna approaches Yudhishthira',
  actors: [
    { id: 'krishna', char: 'krishna', path: [{ t: 0, x: -11, z: 12 }, { t: 5.5, x: -1.3, z: 10, ease: 'inOutSine' }], face: 'yudhishthira', expr: 'composure' },
    { id: 'yudhishthira', char: 'yudhishthira', at: [1.3, 10], face: 'krishna', expr: [{ t: 0, e: 'neutral' }, { t: 4.5, e: 'joy' }], acts: [{ t: 5.4, id: 'namaste' }] },
  ],
  cam: [{ t: 0, shot: 'wide', between: ['krishna', 'yudhishthira'], size: 6 }, { t: 6, shot: 'full', between: ['krishna', 'yudhishthira'] }],
};

export const FIXTURES: ShotDef[] = [FX_DUEL_WIDE, FX_DUEL_CU, FX_DUEL_REV, FX_DEPTHS, FX_PULLBACK, FX_WALK_TOWARD];
