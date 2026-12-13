// Shot / scene data model (pure data — authored per episode, rendered by <ShotView/>).
// All positions are WORLD metres in the shot's location. Times are SHOT-LOCAL seconds.
import { EaseName, V3 } from '../core/math';
import { ShotSize, CamSpec } from '../world/camera';
import { ExprName } from '../rig/expressions';
import { ActionParams } from '../motion/actions';
import { HeldFn } from '../rig/Figure';
import { PropSlot } from '../characters/schema';

export type PathKey = { t: number; x: number; z: number; ease?: EaseName };
export type ActKey = {
  t: number; id: string;
  /** seconds (default: clip's own duration) */
  dur?: number; p?: ActionParams;
  /** for hold clips: when to blend back out (default: hold until the next act or shot end) */
  until?: number;
};
export type FaceKey = { t: number; yaw?: number; to?: string | [number, number]; cheat?: number };
export type ExprKey = { t: number; e: ExprName };

export type PropOverride = Partial<Record<PropSlot, { carry: 'hand' | 'back' | 'hip' | 'none'; side?: 'L' | 'R'; color?: string; until?: number }>>;

export type ActorDef = {
  /** id unique within the shot (usually the character id) */
  id: string;
  /** character id or alias in the registry */
  char: string; variant?: string;
  /** static position [x, z] or a path of timed world positions */
  at?: [number, number];
  path?: PathKey[];
  /** facing: yaw degrees (0 right, 90 toward camera, 180 left, 270 away), or an actor id / point to face */
  face?: number | string | [number, number];
  faceKeys?: FaceKey[];
  /** degrees to cheat a profile facing toward camera (classic staging; default 18) */
  cheat?: number;
  /** stance clip when not performing an action (idle, proud, alert, bowReady, maceRest ...) */
  base?: string; baseP?: ActionParams;
  acts?: ActKey[];
  expr?: ExprName | ExprKey[];
  /** lip-sync windows [t0, t1] (shot-local seconds) */
  speak?: [number, number][];
  /** gait override (profile id) */
  gait?: string;
  /** prop overrides; `held` adds explicit prop renderers */
  props?: PropOverride; held?: HeldFn[];
  /** stand on a vehicle slot (position follows the vehicle) */
  mount?: { vehicle: string; slot: 'driver' | 'warrior' };
  /** world height offset (m), e.g. standing on a dais */
  y?: number;
  /** debug label override */
  label?: string;
  /** time-lapse for journeys. A number: covers ground `lapse`× faster than the legs suggest.
   *  'auto' (recommended): legs are exact (no foot sliding) up to `cadence` m/s, and only above that
   *  speed — when the camera is far away — does the gait keep a natural cadence while covering more ground. */
  lapse?: number | 'auto';
  /** natural gait speed for lapse 'auto' (m/s, default 1.45 walking) */
  cadence?: number;
};

export type VehicleDef = {
  id: string; kind: 'chariot' | 'horse';
  path?: PathKey[]; at?: [number, number];
  /** +1 faces +x (screen right), -1 faces -x */
  dir?: 1 | -1;
  horses?: number; color?: string; flag?: { col: string; emblem?: string };
  /** time-lapse factor (see ActorDef.lapse); 'auto' caps the wheel/hoof cadence at `cadence` m/s (default 7) */
  lapse?: number | 'auto';
  cadence?: number;
};

export type ProjectileDef = {
  id: string; kind: 'arrow' | 'spear';
  /** launch time and flight duration (s) */
  t: number; dur: number;
  /** from: actor id (bow hand) or world point [x, y, z]; to: actor id (chest) or world point */
  from: string | V3; to: string | V3;
  /** apex height above the straight line (m); default from distance */
  arc?: number;
  /** what happens at the end: 'dust' (ground), 'deflect' (on shield/armour), 'none' */
  impact?: 'dust' | 'deflect' | 'none';
  /** keep the arrow stuck in the ground after landing */
  stick?: boolean;
};

/** camera key: either a full CamSpec or a framing relative to actors/landmarks (resolved per frame → tracking) */
export type CamKeyDef = {
  t: number; ease?: EaseName;
  spec?: CamSpec;
  shot?: ShotSize;
  /** subject: actor id, vehicle id, landmark name, or [x, z] */
  on?: string | [number, number];
  /** two subjects to frame together (size grows to fit their separation) */
  between?: [string | [number, number], string | [number, number]];
  /** offsets / overrides */
  dx?: number; dz?: number; size?: number; dist?: number; height?: number; lookAt?: number; ax?: number; ay?: number; yaw?: number;
  /** horizontal lead room: shift the subject off-centre (−1 .. 1 of half-frame) */
  lead?: number;
};

export type ShotDef = {
  id: string;
  /** location id (or a Location built at runtime, e.g. a journey world) */
  loc: string | import('../env/locations').Location;
  dur: number; // seconds
  cam: CamKeyDef[];
  actors?: ActorDef[]; vehicles?: VehicleDef[]; projectiles?: ProjectileDef[];
  /** shot purpose (documentation + validation) */
  purpose?: 'establishing' | 'geography' | 'dialogue' | 'reaction' | 'insert' | 'action' | 'travel' | 'reveal' | 'transition';
  /** story beat / narration this shot visualises */
  beat?: string;
  /** camera bounds override */
  bounds?: { x: [number, number]; z: [number, number] };
  /** title card text in the frame (rarely) */
  label?: string;
  /** voice amplitude for lip-sync: rms[i] at `fps`, film time = scene time + shift */
  audio?: { rms: number[]; fps: number; shift: number };
};

/** an edit: shots in order with transitions */
export type Transition = { kind: 'cut' } | { kind: 'dissolve'; dur: number } | { kind: 'dip'; dur: number; color?: string } | { kind: 'wipe'; dur: number };
export type EditItem = { shot: ShotDef; in?: Transition };
