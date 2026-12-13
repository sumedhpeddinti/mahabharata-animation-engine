// Character registry: stable ids, alias lookup, validation, immutable access.
import { CharacterDef, CharacterVariant, Costume } from './schema';

const REG = new Map<string, CharacterDef>();
const ALIAS = new Map<string, string>();
export const registryWarnings: string[] = [];

const deepFreeze = <T,>(o: T): T => {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const k of Object.keys(o as any)) deepFreeze((o as any)[k]);
  }
  return o;
};

export const validateCharacter = (c: CharacterDef): string[] => {
  const e: string[] = [];
  if (!/^[a-z][a-z0-9_]*$/.test(c.id)) e.push(`id "${c.id}" must be lowercase letters/digits/_`);
  if (!c.name) e.push('name is required');
  if (!c.build || !(c.build.height > 50 && c.build.height < 400)) e.push('build.height must be 50..400 cm');
  if (!c.skin?.base || !c.skin?.shade) e.push('skin.base and skin.shade are required');
  if (!c.variants?.default) e.push('variants.default costume is required');
  if (!c.gait) e.push('gait profile id is required');
  if (!c.sourceNotes) e.push('sourceNotes required (record what is source-backed vs interpretation)');
  for (const [k, v] of Object.entries(c.variants ?? {})) {
    if (!v.lower || !v.upper || !v.drape || !v.crown || !v.jewel) e.push(`variant "${k}" must define lower, upper, drape, crown, jewel`);
  }
  return e;
};

export const registerCharacter = (c: CharacterDef) => {
  const errs = validateCharacter(c);
  if (errs.length) throw new Error(`Character "${c.id}" invalid:\n - ${errs.join('\n - ')}`);
  if (REG.has(c.id)) throw new Error(`Duplicate character id "${c.id}"`);
  REG.set(c.id, deepFreeze(c));
  for (const a of [c.name, ...c.aliases]) {
    const key = a.toLowerCase();
    if (ALIAS.has(key) && ALIAS.get(key) !== c.id) registryWarnings.push(`alias "${a}" already maps to ${ALIAS.get(key)}`);
    else ALIAS.set(key, c.id);
  }
  return c;
};

/** look up by id or any alias (case-insensitive). Unknown ids fall back to a visible placeholder. */
export const getCharacter = (idOrAlias: string): CharacterDef => {
  const id = REG.has(idOrAlias) ? idOrAlias : ALIAS.get(idOrAlias.toLowerCase());
  const c = id ? REG.get(id) : undefined;
  if (!c) {
    registryWarnings.push(`unknown character "${idOrAlias}" — rendering placeholder`);
    return REG.get('placeholder')!;
  }
  return c;
};
export const getVariant = (idOrAlias: string, variant = 'default'): CharacterVariant => {
  const def = getCharacter(idOrAlias);
  const costume: Costume = def.variants[variant] ?? def.variants.default;
  if (!def.variants[variant]) registryWarnings.push(`${def.id}: variant "${variant}" missing, using default`);
  return { def, costume, variant: def.variants[variant] ? variant : 'default' };
};
export const allCharacters = () => [...REG.values()];
/** a plain-text character-sheet summary for review / handover */
export const characterSummary = (id: string) => {
  const c = getCharacter(id);
  return `${c.name} [${c.id}] aliases: ${c.aliases.join(', ') || '-'}\nrole: ${c.role}; life stage: ${c.lifeStage}; archetype: ${c.archetype}; gait: ${c.gait}\nheight ${c.build.height}cm; variants: ${Object.keys(c.variants).join(', ')}\nnotes: ${c.sourceNotes}`;
};
