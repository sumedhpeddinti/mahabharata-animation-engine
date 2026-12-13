// Character creation kit: build a complete, validated, registered character from a short spec.
//
//   createCharacter({
//     id: 'duta', name: 'Royal Messenger', role: 'court courier', archetype: 'lean',
//     skin: 'wheat', face: { eye: 'almond', nose: 'long' }, hair: { style: 'short', facial: 'mustache' },
//     costumes: { default: COSTUME.messenger({ main: '#2F6E8E', accent: '#E3B341' }) },
//     props: { scroll: { carry: 'hand', side: 'R' } }, gait: 'messenger',
//   })
//
// Everything else (shade/highlight/lip colours, a sensible face, jewellery level, border trims)
// is derived, so new characters match the house style without hand-tuning every colour.
import { buildFrom } from './archetypes';
import { Archetype, Build, CarriedProps, CharacterDef, ClothPattern, Costume, FaceDef, HairDef, SkinDef, TrimMotif } from './schema';
import { registerCharacter } from './registry';
import { mix } from '../env/color';

const GOLD = '#D9A93A';

/** skin presets (base tone); shade, light and lip are derived */
export const SKIN_TONES = { fair: '#E2B48C', wheat: '#C9925F', bronze: '#B07A4C', dusky: '#8E5E3A', deep: '#6E4528', krishnaBlue: '#5C6B93', ash: '#B9A898' } as const;
export const skinFrom = (base: string): SkinDef => ({ base, shade: mix(base, '#3A1C2C', 0.24), light: mix(base, '#FFF1DC', 0.25), lip: mix(base, '#6E1E28', 0.4) });

type Pal = { main: string; accent?: string; trim?: string; pattern?: ClothPattern; motif?: TrimMotif; gold?: string; gem?: string };
const shadeOf = (c: string) => mix(c, '#3A1C2C', 0.22);
const base = (c: Partial<Costume> & Pick<Costume, 'lower'>): Costume => ({ upper: { type: 'bare' }, drape: { type: 'none', color: '#fff' }, crown: { type: 'none', color: GOLD }, jewel: { necklace: 'none', earring: 'none' }, foot: 'bare', ...c });

/** costume recipes by social role; every recipe takes a palette so one recipe serves many characters */
export const COSTUME = {
  royal: (p: Pal) => base({ lower: { type: 'dhoti', color: p.main, shade: shadeOf(p.main), border: p.trim ?? GOLD, length: 0.45, pattern: p.pattern ?? 'zari', motif: p.motif ?? 'lotus' }, drape: { type: 'uttariya', color: p.accent ?? GOLD, border: p.trim ?? p.main }, crown: { type: 'mukuta', color: p.gold ?? GOLD, gem: p.gem ?? '#B3202C' }, jewel: { level: 3, necklace: 'hara', earring: 'kundala', armlet: true, bracelet: true, gold: p.gold ?? GOLD, gem: p.gem }, belt: { color: p.trim ?? GOLD, tail: true }, foot: 'sandal' }),
  warrior: (p: Pal) => base({ lower: { type: 'dhoti', color: p.main, shade: shadeOf(p.main), border: p.trim ?? GOLD, length: 0.35, pattern: p.pattern, motif: p.motif ?? 'diamond' }, upper: { type: 'armour' }, armour: { color: p.accent ?? '#8E9AA0', trim: p.trim ?? GOLD, shoulder: true, bracer: true }, drape: { type: 'sash', color: p.trim ?? '#8E1F24' }, crown: { type: 'band', color: p.gold ?? GOLD, gem: p.gem }, jewel: { level: 1, necklace: 'none', earring: 'stud', gold: p.gold ?? GOLD }, belt: { color: p.trim ?? GOLD, tail: true }, foot: 'boot' }),
  courtier: (p: Pal) => base({ lower: { type: 'dhoti', color: p.main, shade: shadeOf(p.main), border: p.trim ?? GOLD, length: 0.6, pattern: p.pattern ?? 'dots', motif: p.motif ?? 'leaf' }, drape: { type: 'shawl', color: p.accent ?? '#7A5A3A', border: p.trim }, crown: { type: 'turban', color: p.accent ?? '#8E1F24' }, jewel: { level: 2, necklace: 'pendant', earring: 'stud', gold: p.gold ?? GOLD, gem: p.gem }, belt: { color: p.trim ?? GOLD }, foot: 'sandal' }),
  sage: (p: Pal) => base({ lower: { type: 'dhoti', color: p.main, shade: shadeOf(p.main), border: p.trim, length: 0.7, motif: p.motif ?? 'plain' }, drape: { type: 'shawl', color: p.accent ?? '#C9772F' }, jewel: { necklace: 'rudraksha', earring: 'none' }, foot: 'bare' }),
  commoner: (p: Pal) => base({ lower: { type: 'dhoti', color: p.main, shade: shadeOf(p.main), border: p.trim, length: 0.3, pattern: p.pattern, motif: p.motif ?? 'plain' }, drape: { type: p.accent ? 'sash' : 'none', color: p.accent ?? '#fff' }, jewel: { necklace: 'beads', earring: 'none', gold: '#B7914A' }, foot: 'bare' }),
  queen: (p: Pal) => base({ lower: { type: 'saree', color: p.main, shade: shadeOf(p.main), border: p.trim ?? GOLD, pattern: p.pattern ?? 'butta', motif: p.motif ?? 'lotus' }, upper: { type: 'blouse', color: p.accent ?? shadeOf(p.main), trim: GOLD }, drape: { type: 'pallu', color: p.main, border: p.trim ?? GOLD, pattern: p.pattern ?? 'butta' }, crown: { type: 'tiara', color: p.gold ?? GOLD, gem: p.gem ?? '#B3202C' }, jewel: { level: 3, necklace: 'hara', earring: 'jhumka', armlet: true, bracelet: true, anklet: true, tikka: true, gold: p.gold ?? GOLD, gem: p.gem }, foot: 'bare' }),
  attendant: (p: Pal) => base({ lower: { type: 'saree', color: p.main, shade: shadeOf(p.main), border: p.trim ?? '#B7914A', motif: p.motif ?? 'dots' }, upper: { type: 'blouse', color: p.accent ?? shadeOf(p.main) }, drape: { type: 'pallu', color: p.main, border: p.trim }, jewel: { level: 1, necklace: 'beads', earring: 'stud', bracelet: true, gold: '#C8A65A' }, foot: 'bare' }),
  messenger: (p: Pal) => base({ lower: { type: 'dhoti', color: p.main, shade: shadeOf(p.main), border: p.trim ?? GOLD, length: 0.25, pattern: p.pattern ?? 'stripes', motif: p.motif ?? 'diamond' }, upper: { type: 'tunic', color: p.accent ?? '#E7DCC0', shade: shadeOf(p.accent ?? '#E7DCC0'), trim: p.trim ?? GOLD, sleeve: 0.3 }, drape: { type: 'sash', color: p.trim ?? GOLD }, crown: { type: 'turban', color: p.main }, jewel: { level: 1, necklace: 'pendant', earring: 'stud', bracelet: true, gold: p.gold ?? GOLD, gem: p.gem }, belt: { color: p.trim ?? GOLD, tail: true }, foot: 'sandal' }),
  guard: (p: Pal) => base({ lower: { type: 'dhoti', color: p.main, shade: shadeOf(p.main), border: p.trim ?? GOLD, length: 0.3, motif: p.motif ?? 'diamond' }, upper: { type: 'armour' }, armour: { color: p.accent ?? '#9A8A6A', trim: p.trim ?? GOLD, shoulder: true, bracer: true }, crown: { type: 'turban', color: p.trim ?? '#8E1F24' }, jewel: { level: 1, necklace: 'none', earring: 'stud', armlet: true, gold: p.gold ?? GOLD }, belt: { color: p.trim ?? GOLD }, foot: 'sandal' }),
};

export type CharacterSpec = {
  id: string; name: string; role: string; aliases?: string[];
  archetype: Archetype; build?: Partial<Build>;
  lifeStage?: CharacterDef['lifeStage'];
  skin: keyof typeof SKIN_TONES | SkinDef | string;
  face?: Partial<FaceDef>; hair?: Partial<HairDef>;
  costumes: Record<string, Costume> & { default: Costume };
  props?: CarriedProps; gait?: string;
  temperament?: string; sourceNotes?: string;
  /** true only for figures from the epic (needs sourceNotes) */
  canonical?: boolean;
  relationships?: Record<string, string>;
};

const FACE_DEFAULT: FaceDef = { jaw: 'oval', eye: 'almond', eyeGap: 0.34, brow: 1.6, browTilt: 0, nose: 'straight', noseLen: 1, mouthW: 0.3, lip: 0.4, cheek: 0.4 };
const HAIR_DEFAULT: HairDef = { color: '#1E1610', style: 'short', length: 0.2, volume: 0.4, facial: 'none' };

/** build + validate + register; returns the CharacterDef (throws with a readable list of problems) */
export const createCharacter = (s: CharacterSpec): CharacterDef => {
  const female = s.archetype.startsWith('female');
  const skin: SkinDef = typeof s.skin === 'object' ? s.skin : skinFrom(SKIN_TONES[s.skin as keyof typeof SKIN_TONES] ?? s.skin);
  const def: CharacterDef = {
    id: s.id, name: s.name, aliases: s.aliases ?? [], role: s.role, relationships: s.relationships,
    lifeStage: s.lifeStage ?? (s.archetype.includes('lder') ? 'elder' : 'adult'), archetype: s.archetype,
    temperament: s.temperament ?? s.role, sourceNotes: s.sourceNotes ?? 'Non-canonical supporting character created with the character kit.',
    canonical: s.canonical ?? false,
    build: buildFrom(s.archetype, s.build ?? {}),
    skin,
    face: { ...FACE_DEFAULT, ...(female ? { eye: 'large', lip: 0.6, brow: 1.2, mouthW: 0.27 } : {}), ...s.face } as FaceDef,
    hair: { ...HAIR_DEFAULT, ...(female ? { style: 'braid', length: 0.8, volume: 0.6 } : {}), ...s.hair } as HairDef,
    variants: s.costumes, props: s.props ?? {}, gait: s.gait ?? (female ? 'kunti' : 'neutral'),
  };
  return registerCharacter(def);
};
