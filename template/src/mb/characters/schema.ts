// Typed character schema. Identity data lives here, NOT in scenes.
// A scene only says which character id + variant + action; the rig renders it.

export type Archetype = 'lean' | 'athletic' | 'heavy' | 'broad' | 'elder' | 'female' | 'femaleElder' | 'child';

/** body proportions in centimetres / ratios. See archetypes.ts for documented defaults. */
export type Build = {
  height: number; // cm, standing
  headR: number; // cranium radius cm
  shoulderW: number; // shoulder joint to joint
  chestW: number; chestD: number;
  waistW: number; waistD: number;
  hipW: number; hipD: number;
  neck: number; // neck radius
  arm: number; // upper-arm radius at shoulder
  leg: number; // thigh radius at hip
  legRatio: number; // hip-joint height / height (≈0.5)
  bust?: number; // forward chest volume (female)
  belly?: number; // forward waist volume
  stoop?: number; // degrees of resting upper-back curve (elders)
};

export type FaceDef = {
  jaw: 'oval' | 'square' | 'heavy' | 'pointed' | 'soft' | 'gaunt';
  eye: 'almond' | 'round' | 'narrow' | 'heavyLid' | 'large';
  eyeGap: number; // 0.28..0.4 of head radius
  brow: number; // brow thickness 1..3
  browTilt: number; // resting brow angle, + = stern (inner down)
  nose: 'straight' | 'aquiline' | 'button' | 'broad' | 'long';
  noseLen: number; // 0.8..1.3
  mouthW: number; // 0.25..0.42 of head radius
  lip: number; // lip fullness 0..1
  cheek: number; // cheek fullness 0..1
  ageLines?: number; // 0..1 forehead/eye lines
  tilak?: 'urdhva' | 'dot' | 'tripundra' | 'none';
  eyeColor?: string;
};

export type HairDef = {
  color: string;
  shade?: string;
  style: 'shoulderWavy' | 'long' | 'topKnot' | 'bun' | 'braid' | 'short' | 'cropped' | 'jata' | 'bald' | 'curls';
  length: number; // 0..1 how far down the back
  volume: number; // 0..1
  facial: 'none' | 'mustache' | 'beard' | 'longBeard' | 'goatee' | 'stubble';
  facialColor?: string;
};

/** woven/printed cloth motif (tiled SVG pattern, drawn only at full detail) */
export type ClothPattern = 'butta' | 'dots' | 'zari' | 'stripes' | 'checks' | 'leaves' | 'peacock' | 'waves';
/** motif repeated along borders */
export type TrimMotif = 'lotus' | 'diamond' | 'leaf' | 'dots' | 'flame' | 'plain';
export type Lower = { type: 'dhoti' | 'saree' | 'robe' | 'loincloth' | 'trousers'; color: string; shade?: string; border?: string; length?: number; pattern?: ClothPattern; patternColor?: string; motif?: TrimMotif; border2?: string };
export type Upper = { type: 'bare' | 'armour' | 'blouse' | 'robe' | 'tunic'; color?: string; shade?: string; trim?: string; sleeve?: number };
export type Drape = { type: 'uttariya' | 'pallu' | 'shawl' | 'sash' | 'none'; color: string; border?: string; shade?: string; pattern?: ClothPattern; patternColor?: string };
export type Crown = { type: 'mukuta' | 'tall' | 'band' | 'tiara' | 'turban' | 'none'; color: string; gem?: string; feather?: boolean };
export type Jewel = { level?: 0 | 1 | 2 | 3; necklace?: 'hara' | 'beads' | 'pendant' | 'rudraksha' | 'none'; earring?: 'kundala' | 'stud' | 'jhumka' | 'none'; armlet?: boolean; bracelet?: boolean; anklet?: boolean; waist?: boolean; tikka?: boolean; gold?: string; gem?: string };
export type Costume = {
  lower: Lower; upper: Upper; drape: Drape; crown: Crown; jewel: Jewel;
  belt?: { color: string; tail?: boolean };
  foot?: 'bare' | 'sandal' | 'boot';
  armour?: { color: string; trim: string; shoulder?: boolean; bracer?: boolean };
  blindfold?: string;
};

export type PropSlot = 'bow' | 'quiver' | 'mace' | 'sword' | 'shield' | 'spear' | 'conch' | 'flute' | 'chakra' | 'staff' | 'scroll' | 'lotus' | 'thali';
export type CarriedProps = Partial<Record<PropSlot, { carry: 'hand' | 'back' | 'hip' | 'none'; side?: 'L' | 'R'; color?: string; /** shot time (s) at which the prop is put down / cast aside (no longer drawn) */ until?: number }>>;

export type SkinDef = { base: string; shade: string; light: string; lip: string; line?: string };

export type CharacterDef = {
  id: string; // stable unique id (lowercase)
  name: string; // display name, as in SRT spelling by default
  aliases: string[]; // alternate names / titles -> same identity
  role: string;
  relationships?: Record<string, string>;
  lifeStage: 'child' | 'youth' | 'adult' | 'middle' | 'elder';
  archetype: Archetype;
  temperament: string; // art brief one-liner
  sourceNotes: string; // what is source-backed vs. artistic interpretation
  canonical: boolean; // false for test/demo characters
  build: Build;
  skin: SkinDef;
  face: FaceDef;
  hair: HairDef;
  variants: Record<string, Costume> & { default: Costume };
  props: CarriedProps;
  gait: string; // gait profile id (see motion/gaitProfiles.ts)
  ink?: string; // outline colour (warm ink by default)
};

export type CharacterVariant = { def: CharacterDef; costume: Costume; variant: string };
