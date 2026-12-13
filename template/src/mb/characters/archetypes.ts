// Body archetypes: documented proportion defaults a new character inherits and then overrides.
import { Archetype, Build } from './schema';

export const ARCHETYPE: Record<Archetype, Build> = {
  // lean: refined, light build (Nakula, Sahadeva, messengers)
  lean: { height: 176, headR: 11.2, shoulderW: 38, chestW: 32, chestD: 21, waistW: 26, waistD: 18, hipW: 31, hipD: 20, neck: 5.4, arm: 5.0, leg: 7.6, legRatio: 0.505 },
  // athletic: archers and princes (Arjuna, Karna, Krishna)
  athletic: { height: 182, headR: 11.3, shoulderW: 42, chestW: 36, chestD: 23, waistW: 27, waistD: 19, hipW: 32, hipD: 21, neck: 5.8, arm: 5.8, leg: 8.2, legRatio: 0.505 },
  // broad: commanding warriors (Duryodhana, Balarama)
  broad: { height: 184, headR: 11.6, shoulderW: 45, chestW: 40, chestD: 26, waistW: 32, waistD: 23, hipW: 35, hipD: 23, neck: 6.6, arm: 6.6, leg: 9.0, legRatio: 0.5 },
  // heavy: mass and power (Bhima)
  heavy: { height: 190, headR: 12.0, shoulderW: 49, chestW: 45, chestD: 30, waistW: 37, waistD: 28, hipW: 38, hipD: 26, neck: 7.6, arm: 7.6, leg: 10.2, legRatio: 0.49, belly: 2 },
  // elder: aged authority (Bhishma, Drona, Dhritarashtra)
  elder: { height: 180, headR: 11.4, shoulderW: 40, chestW: 34, chestD: 23, waistW: 29, waistD: 21, hipW: 32, hipD: 21, neck: 5.6, arm: 5.2, leg: 7.6, legRatio: 0.5, stoop: 6 },
  // female: (Draupadi, Kunti younger variants)
  female: { height: 166, headR: 10.6, shoulderW: 33, chestW: 29, chestD: 21, waistW: 22, waistD: 16, hipW: 34, hipD: 22, neck: 4.6, arm: 4.3, leg: 7.4, legRatio: 0.515, bust: 3.5 },
  femaleElder: { height: 160, headR: 10.6, shoulderW: 32, chestW: 30, chestD: 22, waistW: 26, waistD: 19, hipW: 34, hipD: 22, neck: 4.6, arm: 4.4, leg: 7.2, legRatio: 0.51, bust: 2.5, stoop: 4 },
  child: { height: 120, headR: 10.0, shoulderW: 26, chestW: 22, chestD: 15, waistW: 19, waistD: 14, hipW: 21, hipD: 14, neck: 3.8, arm: 3.4, leg: 5.4, legRatio: 0.46 },
};

/** House style: storybook proportions. Heads are drawn ~24% larger than anatomical (≈5.8 heads
 *  tall instead of 7.5) so faces and expressions read on a phone in medium and wide shots. */
export const STYLE_HEAD = 1.32;
/** merge archetype defaults with character overrides (overrides win) */
export const buildFrom = (a: Archetype, o: Partial<Build> = {}): Build => {
  const b = { ...ARCHETYPE[a], ...o };
  return { ...b, headR: b.headR * STYLE_HEAD };
};
