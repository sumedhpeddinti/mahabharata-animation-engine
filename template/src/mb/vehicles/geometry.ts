// Vehicle geometry shared by the timeline (mount slots) and the renderer.
import { VehicleDef } from '../scene/types';

export const VEH = {
  chariot: {
    wheelR: 0.78, platformY: 0.95, axleX: -0.25, platformLen: 1.7, railH: 0.62,
    yokeX: 2.35, horseX: 3.45, horseGap: 0.55,
  },
  horse: { withers: 1.58, bodyLen: 2.1 },
};

/** world offset [dx, dy, dz] of a mount slot for a vehicle facing dir (+1 right / −1 left) */
export const vehicleSlot = (v: VehicleDef, slot: 'driver' | 'warrior', dir: number): [number, number, number] => {
  if (v.kind === 'horse') return [-0.1 * dir, VEH.horse.withers - 0.25, 0];
  const c = VEH.chariot;
  return slot === 'driver' ? [0.42 * dir, c.platformY, -0.05] : [-0.38 * dir, c.platformY, 0.05];
};
