// Location bible: reusable, world-space environments. Every location is a WORLD (metres), not a
// picture: a ground plane with regions (roads, rivers, floors), placed objects at real depths,
// procedural scatter (grass, stones, trees) and named landmarks for blocking. Any camera framing
// — close-up to aerial — is rendered from the same data, so continuity holds across shots.
//
// Depth bands (documented convention):
//   foreground   z <  8 m   (props, grass, frame-edge trees: only drawn when the camera is close)
//   midground    8 – 120 m (buildings, armies, groves — where action happens)
//   background   120 – 900 m (city skyline, treelines, hills)
//   far / sky    > 900 m   (mountain ranges, sun, clouds)
import { WorldObj } from './elements';
import { mix } from './color';

export type GroundRegion = {
  kind: 'river' | 'road' | 'pond' | 'field' | 'floor' | 'carpet' | 'sea' | 'sand' | 'snow';
  /** polygon on the ground plane, [x, z] metres */
  pts: [number, number][];
  col: string; edge?: string;
  /** water ripples */
  water?: boolean;
  /** stone paving: slab size in metres (joints drawn in perspective, clipped to the region) */
  paving?: number;
};
export type Scatter = {
  kind: string; p?: Record<string, any>;
  /** grid cell size (m); one candidate per cell */
  cell: number; chance: number;
  z: [number, number]; x?: [number, number];
  s: [number, number];
  /** reject points inside these rectangles [x0,z0,x1,z1] (keeps roads/clearings clear) */
  avoid?: [number, number, number, number][];
  /** variant pick for p.species etc */
  pick?: { key: string; values: any[] };
  seed?: number;
};
export type Palette = {
  skyTop: string; skyHorizon: string; groundNear: string; groundFar: string; haze: string;
  sun?: string; cloud?: string; interiorBack?: string;
};
export type Location = {
  id: string; name: string; aliases?: string[]; notes: string;
  palette: Palette;
  /** metres over which haze reaches 63% of hazeMax */
  hazeDist: number; hazeMax: number;
  sun?: { x: number; alt: number; r: number };
  clouds?: number;
  regions: GroundRegion[];
  objects: WorldObj[];
  scatter: Scatter[];
  landmarks: Record<string, [number, number]>;
  /** camera target bounds */
  bounds: { x: [number, number]; z: [number, number] };
  interior?: boolean;
  /** optional palette override by camera target x (used by journey worlds) */
  paletteAt?: (x: number) => Palette;
};

const REG = new Map<string, Location>();
export const registerLocation = (l: Location) => {
  if (REG.has(l.id)) throw new Error(`location '${l.id}' already registered`);
  REG.set(l.id, l);
  for (const a of l.aliases ?? []) REG.set(a, l);
  return l;
};
export const getLocation = (id: string): Location => {
  const l = REG.get(id);
  if (!l) throw new Error(`unknown location '${id}'. Known: ${[...new Set(REG.values())].map((x) => x.id).join(', ')}`);
  return l;
};
export const allLocations = () => [...new Set(REG.values())];
export const landmark = (loc: string | Location, name: string): [number, number] => {
  const l = typeof loc === 'string' ? getLocation(loc) : loc;
  const p = l.landmarks[name];
  if (!p) throw new Error(`location '${l.id}' has no landmark '${name}'`);
  return p;
};

// ---------- shared kits ----------
const grassScatter = (col = '#6E8A44', z: [number, number] = [-6, 70], x: [number, number] = [-200, 200]): Scatter => ({ kind: 'grass', p: { col }, cell: 2.2, chance: 0.55, z, x, s: [0.7, 1.4] });
const stoneScatter = (col = '#8A8070', z: [number, number] = [-6, 90]): Scatter => ({ kind: 'rock', p: { col }, cell: 9, chance: 0.22, z, x: [-300, 300], s: [0.15, 0.45] });
const far = (o: Partial<WorldObj> & { kind: string; x: number; z: number }): WorldObj => o as WorldObj;

// ======================================================================================
// HASTINAPURA — Kuru capital: red-sandstone & cream, curved shikhara roofs, fort wall, road to gate
// ======================================================================================
registerLocation({
  id: 'hastinapura', name: 'Hastinapura (city approach)', aliases: ['hastinapur'],
  notes: 'Kuru capital seen from the royal road: fortified wall with gate, great palace beyond, city skyline, Ganga plain. Warm ochre/red palette, old and powerful.',
  palette: { skyTop: '#7FA6C9', skyHorizon: '#F3DDB4', groundNear: '#A8925E', groundFar: '#C9B887', haze: '#E9D9B8', sun: '#FFF1C9', cloud: '#FBF3E4' },
  hazeDist: 700, hazeMax: 0.75, sun: { x: 0.78, alt: 230, r: 22 }, clouds: 5,
  regions: [
    { kind: 'road', pts: [[-4, -20], [4, -20], [6, 100], [-6, 100]], col: '#C8B080', edge: '#9C8456', paving: 1.6 },
    { kind: 'floor', pts: [[-26, 78], [26, 78], [26, 100], [-26, 100]], col: '#CDB78C', edge: '#9C8456', paving: 1.4 },
    { kind: 'field', pts: [[-400, 40], [-30, 40], [-30, 95], [-400, 95]], col: '#B4A96A' },
    { kind: 'field', pts: [[30, 30], [400, 30], [400, 95], [30, 95]], col: '#9EA867' },
  ],
  objects: [
    far({ kind: 'mountains', x: 300, z: 3200, p: { w: 4200, h: 260, peaks: 9, col: '#9AA6B8' }, seed: 4 }),
    far({ kind: 'hills', x: -500, z: 1400, p: { w: 1400, h: 70, col: '#9DA486' }, seed: 8 }),
    far({ kind: 'cityscape', x: 0, z: 420, p: { w: 700, h: 26, style: 'hastina', n: 40 }, seed: 12 }),
    far({ kind: 'treeline', x: -420, z: 300, p: { w: 500, h: 16, col: '#55704A' }, seed: 3 }),
    far({ kind: 'treeline', x: 460, z: 320, p: { w: 500, h: 18, col: '#4E6A45' }, seed: 5 }),
    far({ kind: 'palace', x: 0, z: 190, p: { style: 'hastina', w: 110, h: 40, cols: 11 }, seed: 1 }),
    far({ kind: 'fortWall', x: 0, z: 100, p: { style: 'hastina', w: 280, h: 10, gate: true, towers: [-140, -70, 70, 140] } }),
    far({ kind: 'banner', x: -9, z: 99, s: 1.2, p: { col: '#8E1F24', emblem: '#D9A93A' }, seed: 1 }),
    far({ kind: 'banner', x: 9, z: 99, s: 1.2, p: { col: '#8E1F24', emblem: '#D9A93A' }, seed: 2 }),
    far({ kind: 'tree', x: -14, z: 22, s: 1.1, p: { species: 'banyan' }, seed: 21 }),
    far({ kind: 'tree', x: 16, z: 34, s: 1.0, p: { species: 'mango' }, seed: 22 }),
    far({ kind: 'tree', x: -20, z: 60, s: 1.0, p: { species: 'ashoka' }, seed: 23 }),
    far({ kind: 'tree', x: 22, z: 70, s: 1.0, p: { species: 'ashoka' }, seed: 24 }),
    far({ kind: 'temple', x: -45, z: 80, s: 1.1, p: { style: 'hastina' } }),
  ],
  scatter: [
    { ...grassScatter('#8A8F4E'), avoid: [[-7, -30, 7, 110]] },
    stoneScatter(),
    { kind: 'tree', cell: 26, chance: 0.4, z: [40, 95], x: [-260, 260], s: [0.8, 1.2], pick: { key: 'species', values: ['mango', 'sal', 'ashoka'] }, avoid: [[-30, 0, 30, 110]] },
  ],
  landmarks: { road: [0, 10], gate: [0, 97], palace: [0, 185], temple: [-45, 78], fieldL: [-60, 60] },
  bounds: { x: [-200, 200], z: [-20, 200] },
});


// Palace pooja room (interior): a shrine altar against a warm wall, lamps, a woven mat on a stone floor.
registerLocation({
  id: 'poojaRoom', name: 'Palace pooja room', aliases: ['shrine', 'puja'],
  notes: 'Intimate interior shrine: altar with linga, garland, kalash and brass samai lamps against a warm wall with jali windows; woven mat before it. Use for pooja, aarti, meditation, vows. Staging: the altar stands to the right of the seat, so a worshipper faces it in profile (yaw 0) and the camera can sit at yaw -20..-45 to see both face and shrine.',
  interior: true,
  palette: { skyTop: '#3A2418', skyHorizon: '#5A3A26', groundNear: '#9A7650', groundFar: '#B89068', haze: '#D2AA78', interiorBack: '#3A2418' },
  hazeDist: 80, hazeMax: 0.15,
  regions: [
    { kind: 'floor', pts: [[-20, -12], [20, -12], [20, 12], [-20, 12]], col: '#A88258', paving: 1.2 },
    { kind: 'carpet', pts: [[-1.2, 2.6], [0.2, 2.6], [0.2, 3.8], [-1.2, 3.8]], col: '#7A3A1E', edge: '#D9A93A' },
    { kind: 'carpet', pts: [[-3.3, 3.5], [-2.0, 3.5], [-2.0, 4.6], [-3.3, 4.6]], col: '#5A2A4A', edge: '#D9A93A' },
  ],
  objects: [
    far({ kind: 'hallWall', x: 0, z: 6.5, p: { style: 'hastina', w: 30, h: 7, windows: 3, curtain: '#8E1F24' } }),
    far({ kind: 'altar', x: 1.9, z: 3.2, s: 1.0, seed: 4 }),
    ...[-4.5, 4.5].map((x) => far({ kind: 'column', x, z: 5.6, p: { style: 'hastina', h: 6 } })),
    ...[-1.4, 3.6].map((x, i) => far({ kind: 'lamp', x, z: 5.4, s: 0.9, seed: 11 + i })),
  ],
  scatter: [],
  landmarks: { altar: [1.9, 3.2], seat: [-0.5, 3.2], seat2: [-2.6, 4.0], door: [-6, 1.5] },
  bounds: { x: [-6, 6], z: [-6, 6] },
});

// Hastinapura royal court interior
registerLocation({
  id: 'hastinapuraCourt', name: 'Hastinapura royal assembly hall', aliases: ['court', 'sabha'],
  notes: 'Pillared assembly hall: throne dais at the back, two colonnades receding in depth, jali windows with warm light, red carpet axis. Interior — no sky.',
  interior: true,
  palette: { skyTop: '#3A2418', skyHorizon: '#5A3A26', groundNear: '#8E6A48', groundFar: '#B08A60', haze: '#C9A57A', interiorBack: '#3A2418' },
  hazeDist: 120, hazeMax: 0.25,
  regions: [
    { kind: 'floor', pts: [[-30, -20], [30, -20], [30, 30], [-30, 30]], col: '#9C7A54' },
    { kind: 'carpet', pts: [[-2.2, -20], [2.2, -20], [2.2, 17], [-2.2, 17]], col: '#8E1F24', edge: '#D9A93A' },
  ],
  objects: [
    far({ kind: 'hallWall', x: 0, z: 22, p: { style: 'hastina', w: 60, h: 13, windows: 6, curtain: '#7A1E22' } }),
    far({ kind: 'throne', x: 0, z: 18.5, s: 1.0, p: { style: 'hastina' } }),
    ...[-14, -8, 8, 14].flatMap((x) => [3, 9, 15].map((z) => far({ kind: 'column', x, z, p: { style: 'hastina', h: 8 } }))),
    ...[-5, 5].map((x) => far({ kind: 'lamp', x, z: 17, s: 1.1, seed: x })),
    ...[-11, 11].map((x) => far({ kind: 'lamp', x, z: 6, s: 1.1, seed: x * 3 })),
  ],
  scatter: [],
  landmarks: { throne: [0, 18.2], dais: [0, 16.5], centre: [0, 8], left: [-5, 8], right: [5, 8], entry: [0, -4] },
  bounds: { x: [-12, 12], z: [-10, 20] },
});

// ======================================================================================
// INDRAPRASTHA — the Pandava city: white stone, blue domes, gardens and water
// ======================================================================================
registerLocation({
  id: 'indraprastha', name: 'Indraprastha (palace garden)', aliases: ['indraprasth'],
  notes: 'Bright, prosperous new city: white palace with blue domes behind a lotus pond, pavilions, flowering trees. Cooler, cleaner palette than Hastinapura.',
  palette: { skyTop: '#6FA8D6', skyHorizon: '#DDEBF0', groundNear: '#7E9A56', groundFar: '#A9BC80', haze: '#DCE8E4', sun: '#FFF8DC', cloud: '#FFFFFF' },
  hazeDist: 900, hazeMax: 0.7, sun: { x: 0.2, alt: 260, r: 20 }, clouds: 6,
  regions: [
    { kind: 'pond', pts: [[-26, 34], [26, 34], [30, 52], [-30, 52]], col: '#5A9AB0', edge: '#E6E0D0', water: true },
    { kind: 'road', pts: [[-3, -20], [3, -20], [3, 33], [-3, 33]], col: '#E2DACA', edge: '#B8AE98' },
    { kind: 'road', pts: [[-34, 52], [34, 52], [34, 58], [-34, 58]], col: '#E2DACA', edge: '#B8AE98' },
  ],
  objects: [
    far({ kind: 'mountains', x: -200, z: 3500, p: { w: 4000, h: 220, peaks: 8, col: '#A9B6C8' }, seed: 7 }),
    far({ kind: 'cityscape', x: 0, z: 380, p: { w: 600, h: 24, style: 'indra', n: 34 }, seed: 31 }),
    far({ kind: 'palace', x: 0, z: 95, p: { style: 'indra', w: 90, h: 32, cols: 11 }, seed: 2 }),
    far({ kind: 'pavilion', x: -32, z: 60, s: 1.1, p: { style: 'indra' } }),
    far({ kind: 'pavilion', x: 32, z: 60, s: 1.1, p: { style: 'indra' } }),
    ...[-22, -12, 12, 22].map((x, i) => far({ kind: 'lotus', x, z: 40 + (i % 2) * 6, s: 1.4 })),
    ...[-10, 10].map((x) => far({ kind: 'lotus', x, z: 46, s: 1.2 })),
    far({ kind: 'tree', x: -12, z: 18, s: 0.9, p: { species: 'flowering' }, seed: 41 }),
    far({ kind: 'tree', x: 13, z: 20, s: 0.9, p: { species: 'flowering' }, seed: 42 }),
    far({ kind: 'tree', x: -40, z: 30, s: 1.0, p: { species: 'palm' }, seed: 43 }),
    far({ kind: 'tree', x: 42, z: 34, s: 1.0, p: { species: 'palm' }, seed: 44 }),
    far({ kind: 'banner', x: -48, z: 94, s: 1.4, p: { col: '#2E5A7A', emblem: '#E8C55A' }, seed: 3 }),
    far({ kind: 'banner', x: 48, z: 94, s: 1.4, p: { col: '#2E5A7A', emblem: '#E8C55A' }, seed: 4 }),
  ],
  scatter: [
    { ...grassScatter('#6E9A4A', [-6, 30]), avoid: [[-4, -30, 4, 34]] },
    { kind: 'tree', cell: 16, chance: 0.45, z: [62, 90], x: [-180, 180], s: [0.7, 1.0], pick: { key: 'species', values: ['flowering', 'mango', 'palm'] }, avoid: [[-50, 55, 50, 92]] },
    { kind: 'tree', cell: 3.5, chance: 0.6, z: [8, 30], x: [-60, 60], s: [0.35, 0.5], p: { species: 'bush' }, avoid: [[-6, 0, 6, 34], [-30, 30, 30, 60]] },
  ],
  landmarks: { garden: [0, 10], pondEdge: [0, 31], palace: [0, 92], pavilionL: [-32, 58], pavilionR: [32, 58] },
  bounds: { x: [-120, 120], z: [-20, 100] },
});

// ======================================================================================
// FOREST — Kamyaka / Dvaita / Khandava (exile forests)
// ======================================================================================
const forestLoc = (id: string, name: string, notes: string, pal: Palette, treePal: string[], aliases: string[] = [], extra: WorldObj[] = []): Location => ({
  id, name, aliases, notes, palette: pal, hazeDist: 160, hazeMax: 0.72, sun: { x: 0.65, alt: 300, r: 18 }, clouds: 2,
  regions: [
    { kind: 'road', pts: [[-300, 2], [-40, 0], [0, 4], [40, 2], [300, 6], [300, 9], [40, 5.5], [0, 7], [-40, 3.5], [-300, 5]], col: '#9A845A' },
  ],
  objects: [
    far({ kind: 'mountains', x: 0, z: 2600, p: { w: 3600, h: 240, peaks: 7, col: '#8E9CAE' }, seed: 11 }),
    far({ kind: 'treeline', x: 0, z: 420, p: { w: 1400, h: 26, col: treePal[1] }, seed: 8 }),
    far({ kind: 'treeline', x: 60, z: 200, p: { w: 900, h: 22, col: treePal[0] }, seed: 9 }),
    far({ kind: 'treeline', x: -40, z: 95, p: { w: 600, h: 18, col: treePal[2] }, seed: 10 }),
    ...extra,
  ],
  scatter: [
    { kind: 'tree', cell: 9, chance: 0.75, z: [14, 85], x: [-260, 260], s: [0.8, 1.25], pick: { key: 'species', values: ['sal', 'banyan', 'sal', 'mango'] }, avoid: [[-300, -2, 300, 10], [-16, 10, 16, 26]], seed: 1 },
    { kind: 'tree', cell: 6, chance: 0.55, z: [-5, 14], x: [-260, 260], s: [0.45, 0.7], p: { species: 'bush' }, avoid: [[-300, -1, 300, 10], [-10, 0, 10, 14]], seed: 2 },
    grassScatter('#5E7A3A', [-6, 40], [-260, 260]),
    stoneScatter('#7E7666', [-6, 60]),
  ],
  landmarks: { clearing: [0, 16], path: [0, 5], pathW: [-60, 3], pathE: [60, 6] },
  bounds: { x: [-220, 220], z: [-10, 80] },
});
registerLocation(forestLoc('forest', 'Kamyaka forest', 'Exile forest: tall sal and banyan, a beaten path, dappled green; clearing for the ashram scenes.',
  { skyTop: '#86B0C9', skyHorizon: '#DDE6D2', groundNear: '#6E7A44', groundFar: '#8E9A62', haze: '#C9D6C0', sun: '#FFF6D8', cloud: '#F6F8F2' },
  ['#3E5E3A', '#557A55', '#34522F'], ['kamyaka', 'dvaita']));
registerLocation(forestLoc('khandava', 'Khandava forest', 'Dense, dark primeval forest (before the burning). Deeper greens, heavier shade.',
  { skyTop: '#6F92A8', skyHorizon: '#C9D2BC', groundNear: '#55603A', groundFar: '#717C50', haze: '#AEBAA4', sun: '#FFF0C8', cloud: '#EEF0E6' },
  ['#2E4A2C', '#3E5E3A', '#253F24'], ['khandavaprastha']));

// rishi ashram — the documented "new background" example (see docs/NEW_LOCATION.md)
registerLocation({
  id: 'ashram', name: 'Rishi ashram (forest hermitage)',
  notes: 'Example of the new-location workflow: a clearing in the forest with thatched huts, a sacred fire, a banyan and a fence. Built only from existing elements + scatter rules.',
  palette: { skyTop: '#8DB4C8', skyHorizon: '#EFE6CC', groundNear: '#8C7E52', groundFar: '#9EA06A', haze: '#D8D8C0', sun: '#FFF2C8', cloud: '#FBF7EA' },
  hazeDist: 220, hazeMax: 0.7, sun: { x: 0.3, alt: 280, r: 18 }, clouds: 3,
  regions: [{ kind: 'sand', pts: [[-22, -6], [22, -6], [26, 30], [-26, 30]], col: '#B49E6E' }],
  objects: [
    far({ kind: 'mountains', x: 200, z: 2800, p: { w: 3600, h: 230, peaks: 7, col: '#97A4B4' }, seed: 15 }),
    far({ kind: 'treeline', x: 0, z: 260, p: { w: 1200, h: 22, col: '#4E6E48' }, seed: 12 }),
    far({ kind: 'treeline', x: 0, z: 80, p: { w: 700, h: 18, col: '#3E5E3A' }, seed: 13 }),
    far({ kind: 'tree', x: 10, z: 26, s: 1.25, p: { species: 'banyan' }, seed: 51 }),
    far({ kind: 'hut', x: -11, z: 22, s: 1.2, p: { style: 'ashram' } }),
    far({ kind: 'hut', x: -18, z: 30, s: 1.0, p: { style: 'ashram' } }),
    far({ kind: 'firePit', x: 0, z: 12, s: 1.0, seed: 3 }),
    far({ kind: 'fence', x: 0, z: 34, p: { w: 40 } }),
    far({ kind: 'well', x: 16, z: 14, s: 1.0 }),
  ],
  scatter: [
    { kind: 'tree', cell: 9, chance: 0.7, z: [36, 75], x: [-200, 200], s: [0.8, 1.2], pick: { key: 'species', values: ['sal', 'mango', 'sal'] }, seed: 3 },
    { kind: 'tree', cell: 8, chance: 0.6, z: [-5, 40], x: [-200, 200], s: [0.8, 1.1], pick: { key: 'species', values: ['sal', 'bush', 'mango'] }, avoid: [[-30, -10, 30, 40]], seed: 4 },
    { ...grassScatter('#7A8A46', [-6, 40], [-120, 120]), avoid: [[-22, -6, 22, 30]] },
  ],
  landmarks: { fire: [0, 12], hutDoor: [-11, 20], banyan: [10, 24], seatL: [-3, 11], seatR: [3, 11] },
  bounds: { x: [-60, 60], z: [-10, 40] },
});

// ======================================================================================
// KURUKSHETRA — open battle plain; Pandava army WEST (screen-left), Kaurava army EAST (screen-right)
// ======================================================================================
const armies = (side: -1 | 1, col: string, emblem: string): WorldObj[] => {
  const o: WorldObj[] = [];
  const blocks = [[72, 46], [62, 92], [105, 66], [90, 132], [150, 98], [130, 175]];
  blocks.forEach(([x, z], i) => o.push(far({ kind: 'army', x: side * x, z, p: { rows: 5, cols: 34, gap: 1.4, col, spears: true }, seed: i + (side > 0 ? 50 : 0) })));
  for (let i = 0; i < 9; i++) o.push(far({ kind: 'banner', x: side * (80 + i * 16), z: 42 + (i % 3) * 45, s: 1.6, p: { col, emblem, h: 8 }, seed: i + 7 * side }));
  for (let i = 0; i < 7; i++) o.push(far({ kind: 'tent', x: side * (120 + i * 40), z: 300 + (i % 2) * 40, s: 1.6, p: { stripe: col }, seed: i }));
  return o;
};
registerLocation({
  id: 'kurukshetra', name: 'Kurukshetra battlefield', aliases: ['battlefield'],
  notes: 'Vast open dusty plain under a pale sky. Pandava ranks to the WEST (x<0, screen-left), Kaurava ranks to the EAST (x>0, screen-right) — this is the 180° line for every battle scene. Duelling warriors stand 60–120 m apart.',
  palette: { skyTop: '#9CB2C4', skyHorizon: '#EBDCC0', groundNear: '#A68E64', groundFar: '#C7B48C', haze: '#E2D2B2', sun: '#FFF4D6', cloud: '#F4EDE0' },
  hazeDist: 520, hazeMax: 0.8, sun: { x: 0.55, alt: 210, r: 24 }, clouds: 3,
  regions: [],
  objects: [
    far({ kind: 'mountains', x: 0, z: 3600, p: { w: 5200, h: 180, peaks: 10, col: '#A6AEBA' }, seed: 21 }),
    far({ kind: 'hills', x: -700, z: 1600, p: { w: 1600, h: 55, col: '#ACA98E' }, seed: 22 }),
    far({ kind: 'hills', x: 800, z: 1800, p: { w: 1800, h: 60, col: '#A9A48A' }, seed: 23 }),
    ...armies(-1, '#C8A23A', '#F4E4B0'),
    ...armies(1, '#8E1F24', '#D9A93A'),
    far({ kind: 'dust', x: -110, z: 90, s: 5, p: { op: 0.35 }, seed: 1 }),
    far({ kind: 'dust', x: 120, z: 80, s: 5, p: { op: 0.35 }, seed: 2 }),
  ],
  scatter: [
    grassScatter('#9A8E56', [-6, 50], [-300, 300]),
    stoneScatter('#8E8270', [-6, 80]),
    { kind: 'tree', cell: 60, chance: 0.18, z: [150, 400], x: [-600, 600], s: [0.8, 1.1], p: { species: 'dry' }, seed: 9 },
  ],
  landmarks: { pandavaFront: [-55, 20], kauravaFront: [55, 20], centre: [0, 20], pandavaRear: [-120, 45], kauravaRear: [120, 45] },
  bounds: { x: [-250, 250], z: [-10, 200] },
});

// ======================================================================================
// GANGA RIVERBANK
// ======================================================================================
registerLocation({
  id: 'gangaBank', name: 'Banks of the Ganga', aliases: ['ganga', 'riverbank'],
  notes: 'Wide sacred river crossing the frame left-right; stone ghat steps in the foreground; boats; far bank treeline and a small temple. Soft, luminous palette.',
  palette: { skyTop: '#8CB2D2', skyHorizon: '#F6E4C8', groundNear: '#B8A27A', groundFar: '#C9BC98', haze: '#EADFCB', sun: '#FFF3D0', cloud: '#FFFAF0' },
  hazeDist: 800, hazeMax: 0.72, sun: { x: 0.7, alt: 120, r: 26 }, clouds: 4,
  regions: [
    { kind: 'river', pts: [[-2000, 22], [2000, 22], [2000, 240], [-2000, 240]], col: '#6E9EB4', edge: '#D8CFB8', water: true },
    { kind: 'sand', pts: [[-2000, 240], [2000, 240], [2000, 262], [-2000, 262]], col: '#D2C29A' },
  ],
  objects: [
    far({ kind: 'mountains', x: -300, z: 3800, p: { w: 4800, h: 220, peaks: 9, col: '#A8B4C6' }, seed: 31 }),
    far({ kind: 'treeline', x: 0, z: 270, p: { w: 2400, h: 18, col: '#5E7A52' }, seed: 30 }),
    far({ kind: 'temple', x: 70, z: 262, s: 1.4, p: { style: 'hastina' } }),
    far({ kind: 'ghat', x: 0, z: 20, p: { w: 40, n: 5 } }),
    far({ kind: 'boat', x: -30, z: 70, s: 1.4, seed: 1 }),
    far({ kind: 'boat', x: 50, z: 140, s: 1.4, seed: 2 }),
    far({ kind: 'tree', x: -24, z: 12, s: 1.2, p: { species: 'banyan' }, seed: 61 }),
    far({ kind: 'tree', x: 26, z: 8, s: 1.0, p: { species: 'palm' }, seed: 62 }),
    far({ kind: 'lamp', x: -6, z: 19, s: 0.9, seed: 1 }),
    far({ kind: 'lamp', x: 6, z: 19, s: 0.9, seed: 2 }),
  ],
  scatter: [{ ...grassScatter('#8E9A56', [-6, 18], [-200, 200]), avoid: [[-21, 10, 21, 22]] }, { kind: 'tree', cell: 1.6, chance: 0.4, z: [21, 23], x: [-200, 200], s: [0.6, 1], p: { species: 'reed' }, avoid: [[-22, 0, 22, 30]] }],
  landmarks: { ghatTop: [0, 15], waterEdge: [0, 21], bankL: [-40, 10], bankR: [40, 10] },
  bounds: { x: [-200, 200], z: [-10, 120] },
});

// ======================================================================================
// HIMALAYA / GANDHAMADANA
// ======================================================================================
registerLocation({
  id: 'himalaya', name: 'Himalaya / Gandhamadana', aliases: ['gandhamadana', 'mountains'],
  notes: 'High mountain pass: snow peaks close behind, pines and boulders, thin cold air (strong cool haze).',
  palette: { skyTop: '#5E8EC0', skyHorizon: '#DCE6F0', groundNear: '#8E8A78', groundFar: '#B6B8B0', haze: '#D8E2EC', sun: '#FFFFF0', cloud: '#FFFFFF' },
  hazeDist: 900, hazeMax: 0.6, sun: { x: 0.25, alt: 330, r: 18 }, clouds: 5,
  regions: [{ kind: 'snow', pts: [[-600, 140], [600, 140], [600, 400], [-600, 400]], col: '#E6EAEE' }],
  objects: [
    far({ kind: 'mountains', x: 0, z: 2600, p: { w: 4000, h: 900, peaks: 6, col: '#7E90AA', snow: true }, seed: 41 }),
    far({ kind: 'mountains', x: -400, z: 1200, p: { w: 2200, h: 380, peaks: 5, col: '#6E7E92', snow: true }, seed: 42 }),
    far({ kind: 'hills', x: 200, z: 420, p: { w: 1200, h: 70, col: '#7E8A7A' }, seed: 43 }),
  ],
  scatter: [
    { kind: 'tree', cell: 10, chance: 0.6, z: [12, 130], x: [-300, 300], s: [0.7, 1.2], p: { species: 'pine' }, avoid: [[-14, -10, 14, 20]], seed: 5 },
    { kind: 'rock', cell: 7, chance: 0.4, z: [-6, 100], x: [-300, 300], s: [0.4, 1.6], p: { col: '#8A8A86' }, seed: 6 },
    grassScatter('#7A8A5A', [-6, 25], [-200, 200]),
  ],
  landmarks: { pass: [0, 8], ridge: [0, 60] },
  bounds: { x: [-200, 200], z: [-10, 120] },
});

// ======================================================================================
// VILLAGE — Ekachakra
// ======================================================================================
registerLocation({
  id: 'village', name: 'Ekachakra village', aliases: ['ekachakra'],
  notes: 'Humble village: thatched mud huts, a well, haystacks, fences and fields. Earthy warm palette.',
  palette: { skyTop: '#8AB0CC', skyHorizon: '#F2E2C2', groundNear: '#A48A5C', groundFar: '#B9AE7E', haze: '#E6DAC0', sun: '#FFF0C8', cloud: '#FBF5EA' },
  hazeDist: 500, hazeMax: 0.7, sun: { x: 0.8, alt: 200, r: 20 }, clouds: 4,
  regions: [{ kind: 'road', pts: [[-200, 4], [200, 6], [200, 10], [-200, 8]], col: '#C2A878' }, { kind: 'field', pts: [[-300, 50], [300, 50], [300, 140], [-300, 140]], col: '#B8AC62' }],
  objects: [
    far({ kind: 'mountains', x: 0, z: 3000, p: { w: 4000, h: 200, peaks: 8, col: '#A2AEBE' }, seed: 51 }),
    far({ kind: 'treeline', x: 0, z: 240, p: { w: 1600, h: 18, col: '#5E7A4E' }, seed: 52 }),
    ...[[-22, 22], [-8, 28], [10, 24], [26, 32], [-34, 36], [40, 40]].map(([x, z], i) => far({ kind: 'hut', x, z, s: 1 + (i % 3) * 0.12, seed: i })),
    far({ kind: 'well', x: 2, z: 16 }), far({ kind: 'haystack', x: -14, z: 18, s: 1.1 }), far({ kind: 'haystack', x: 20, z: 17 }),
    far({ kind: 'fence', x: -20, z: 14, p: { w: 14 } }),
    far({ kind: 'tree', x: 34, z: 18, s: 1.1, p: { species: 'banyan' }, seed: 71 }),
    far({ kind: 'tree', x: -40, z: 24, s: 1.0, p: { species: 'palm' }, seed: 72 }),
  ],
  scatter: [{ ...grassScatter('#8A8E4E', [-6, 45], [-200, 200]), avoid: [[-200, 2, 200, 11]] }, { kind: 'tree', cell: 30, chance: 0.4, z: [60, 200], x: [-400, 400], s: [0.8, 1.1], pick: { key: 'species', values: ['mango', 'palm', 'sal'] } }],
  landmarks: { well: [2, 14], road: [0, 7], hut: [-8, 26] },
  bounds: { x: [-120, 120], z: [-10, 60] },
});

// ======================================================================================
// DWARAKA — Krishna's sea city
// ======================================================================================
registerLocation({
  id: 'dwaraka', name: 'Dwaraka (sea city)', aliases: ['dvaraka', 'dwarka'],
  notes: 'Island-coast city of Krishna: golden-cream walls, teal domes, the western sea behind, palms. Bright coastal light.',
  palette: { skyTop: '#5EA0D0', skyHorizon: '#F4E8D0', groundNear: '#C9B48A', groundFar: '#D8C8A0', haze: '#E8E6DA', sun: '#FFF6D8', cloud: '#FFFFFF' },
  hazeDist: 1000, hazeMax: 0.65, sun: { x: 0.85, alt: 180, r: 24 }, clouds: 5,
  regions: [
    { kind: 'sea', pts: [[-4000, 150], [4000, 150], [4000, 6000], [-4000, 6000]], col: '#3E8AA8', water: true },
    { kind: 'road', pts: [[-3, -20], [3, -20], [4, 70], [-4, 70]], col: '#E0CFA6', edge: '#B8A47C' },
  ],
  objects: [
    far({ kind: 'palace', x: 0, z: 110, p: { style: 'dwaraka', w: 100, h: 36, cols: 11 }, seed: 5 }),
    far({ kind: 'cityscape', x: -150, z: 130, p: { w: 160, h: 20, style: 'dwaraka', n: 14 }, seed: 52 }),
    far({ kind: 'cityscape', x: 150, z: 130, p: { w: 160, h: 20, style: 'dwaraka', n: 14 }, seed: 53 }),
    far({ kind: 'fortWall', x: 0, z: 72, p: { style: 'dwaraka', w: 260, h: 8, gate: true, towers: [-130, -60, 60, 130] } }),
    far({ kind: 'boat', x: -120, z: 400, s: 2, seed: 4 }), far({ kind: 'boat', x: 200, z: 600, s: 2, seed: 5 }),
    ...[-30, -18, 18, 30].map((x, i) => far({ kind: 'tree', x, z: 20 + i * 6, s: 1.0, p: { species: 'palm' }, seed: 80 + i })),
  ],
  scatter: [{ ...grassScatter('#9AA05A', [-6, 60], [-150, 150]), avoid: [[-5, -20, 5, 72]] }],
  landmarks: { gate: [0, 70], road: [0, 10], palace: [0, 105] },
  bounds: { x: [-150, 150], z: [-20, 110] },
});

/** palette blend helper used by journey worlds */
export const mixPalette = (a: Palette, b: Palette, t: number): Palette => ({
  skyTop: mix(a.skyTop, b.skyTop, t), skyHorizon: mix(a.skyHorizon, b.skyHorizon, t), groundNear: mix(a.groundNear, b.groundNear, t),
  groundFar: mix(a.groundFar, b.groundFar, t), haze: mix(a.haze, b.haze, t), sun: mix(a.sun ?? '#FFF4D6', b.sun ?? '#FFF4D6', t), cloud: mix(a.cloud ?? '#FFFFFF', b.cloud ?? '#FFFFFF', t),
});
