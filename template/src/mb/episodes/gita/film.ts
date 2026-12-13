// Demo episode: "Arjuna's despair" (opening of the Bhagavad Gita), staged against the MP3 + SRT.
// Source of truth: public/mb/gita/voice.mp3 + voice.srt → tools/mb_ingest.py → ingest.json.
// Every beat below is keyed to a caption; nothing is invented beyond what the narration says.
//
// Continuity: ONE scene (one world, one clock) seen through seven camera windows. The chariot's
// position, Arjuna's slump and Krishna's turn are the same timeline in every shot.
import '../../characters/cast';
import ingest from './ingest.json';
import { Cap } from '../../../data';
import { cutScene, makeFilm, SceneDef, speakFrom, wrapCaps } from '../../scene/film';

const caps = ingest.caps as Cap[];
const rms = ingest.rms as number[];
const C = (i: number) => caps[i]; // caption i: {s, e}

// Chariot holds on the Pandava side, drives forward during the narration of line 3, halts mid-field.
const DRIVE0 = C(2).s + 0.3, DRIVE1 = C(2).e - 0.4;

export const SC_GITA: SceneDef = {
  id: 'gita', loc: 'kurukshetra', dur: ingest.dur,
  vehicles: [{ id: 'ch', kind: 'chariot', dir: 1, horses: 4, color: '#C9A04A', flag: { col: '#C8A23A', emblem: 'hanuman' },
    path: [{ t: 0, x: -62, z: 24 }, { t: DRIVE0, x: -62, z: 24 }, { t: DRIVE1, x: -8, z: 24, ease: 'inOutSine' }] }],
  actors: [
    { id: 'krishna', char: 'krishna', variant: 'charioteer', mount: { vehicle: 'ch', slot: 'driver' }, face: 0,
      faceKeys: [{ t: 0, yaw: 0 }, { t: C(4).s - 0.5, yaw: 80 }], // stage cheat: turns toward Arjuna (screen-left, behind him) but stays open to camera
      expr: [{ t: 0, e: 'composure' }, { t: C(4).s - 0.4, e: 'compassion' }, { t: C(4).s + 2.6, e: 'determination' }],
      acts: [{ t: C(4).s + 0.2, id: 'talk' }, { t: C(4).s + 2.4, id: 'point' }],
      speak: speakFrom(caps, ['Krishna']) },
    { id: 'arjuna', char: 'arjuna', variant: 'battle', mount: { vehicle: 'ch', slot: 'warrior' }, face: 0, base: 'bowReady',
      expr: [{ t: 0, e: 'determination' }, { t: C(3).s - 0.3, e: 'grief' }],
      acts: [{ t: C(1).s + 0.2, id: 'talk', dur: 1.6 }, { t: C(3).s + 0.3, id: 'talk', dur: 2.2 }, { t: C(3).e - 2.2, id: 'despair' }],
      // he casts aside the Gandiva as he sinks down
      props: { bow: { carry: 'hand', side: 'L', color: '#7A4A22', until: C(3).e - 1.75 } },
      speak: speakFrom(caps, ['Arjuna']) },
    // Kaurava elders in front of their ranks, watching the chariot come
    { id: 'bhishma', char: 'bhishma', variant: 'battle', at: [30, 21], face: 'ch', base: 'bowReady', expr: 'composure' },
    { id: 'drona', char: 'drona', at: [35, 26], face: 'ch', base: 'alert', expr: 'focus' },
  ],
};

export const FILM_GITA = makeFilm('gita', cutScene(SC_GITA, [
  // 1 narration: establishing geography — both armies, the chariot small on the Pandava side
  { t0: 0, t1: C(1).s - 0.3, purpose: 'establishing', beat: caps[0].t,
    cam: [{ t: 0, shot: 'establishing', between: ['ch', 'bhishma'], yaw: 70, height: 16 }, { t: C(1).s - 0.3, shot: 'extremeWide', between: ['ch', 'bhishma'], yaw: 66, height: 9 }] },
  // 2 Arjuna speaks to his charioteer (medium close-up, front three-quarter)
  { t0: C(1).s - 0.3, t1: C(2).s, purpose: 'dialogue', beat: caps[1].t,
    cam: [{ t: 0, shot: 'mcu', on: 'arjuna', yaw: -45, lead: 0.15 }, { t: C(2).s - C(1).s + 0.3, shot: 'mcu', on: 'arjuna', yaw: -40, lead: 0.15, size: 0.9 }] },
  // 3 narration: the chariot rolls forward (tracking)
  { t0: C(2).s, t1: C(2).s + 3.2, purpose: 'travel', beat: caps[2].t,
    cam: [{ t: 0, shot: 'wide', on: 'ch', dx: 2.1, size: 10.5, dist: 22, height: 2.2, lookAt: 1.7, yaw: -22, ay: 0.52 }, { t: 3.2, shot: 'wide', on: 'ch', dx: 2.1, size: 11, dist: 23, height: 2.4, lookAt: 1.7, yaw: -16, ay: 0.52 }] },
  // 3b reverse: Bhishma and Drona before the Kaurava ranks as the chariot halts (180° line kept: they face screen-left)
  { t0: C(2).s + 3.2, t1: C(3).s, purpose: 'reaction', beat: 'before Bhishma and Drona',
    cam: [{ t: 0, shot: 'wide', between: ['bhishma', 'drona'], yaw: 40, size: 7 }, { t: C(3).s - C(2).s - 3.2, shot: 'wide', between: ['bhishma', 'drona'], yaw: 40, size: 6 }] },
  // 4 Arjuna's despair: close-up, slow push
  { t0: C(3).s, t1: C(4).s - 0.6, purpose: 'reaction', beat: caps[3].t,
    // the camera holds on his face, then sinks WITH him as his knees give (he ends seated on the chariot floor)
    cam: [{ t: 0, shot: 'mcu', on: 'arjuna', yaw: -45, lead: 0.1 }, { t: C(3).e - 2.2 - C(3).s, shot: 'mcu', on: 'arjuna', yaw: -42, lead: 0.2 },
      // high angle over the chariot rail: he has collapsed inside the ratha (a diminished, overhead view)
      { t: C(3).e - 0.9 - C(3).s, shot: 'mcu', on: 'arjuna', yaw: -40, lead: 0.95, lookAt: 1.05, size: 1.3, height: 3.6, dist: 3.6, ease: 'inOutSine' },
      { t: C(4).s - C(3).s - 0.6, shot: 'mcu', on: 'arjuna', yaw: -38, lead: 0.95, lookAt: 1.05, size: 1.2, height: 3.8, dist: 3.6 }] },
  // 5 Krishna turns to him and speaks
  { t0: C(4).s - 0.6, t1: C(4).s + 3.0, purpose: 'dialogue', beat: caps[4].t,
    cam: [{ t: 0, shot: 'mcu', on: 'krishna', yaw: -55, lead: -0.1 }] },
  // 6 pull out: the chariot alone between the two armies
  { t0: C(4).s + 3.0, t1: ingest.dur, purpose: 'reveal', beat: 'the chariot between the armies',
    cam: [{ t: 0, shot: 'medium', between: ['krishna', 'arjuna'], yaw: -30 }, { t: ingest.dur - C(4).s - 3.0, shot: 'extremeWide', on: 'ch', yaw: 20, height: 10, ease: 'inOutCubic' }] },
], 0, rms, ingest.fps), { audio: 'mb/gita/voice.mp3', captions: wrapCaps(caps), rms });
