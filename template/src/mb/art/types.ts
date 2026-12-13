// Types used by the illustrated head / hand renderers (art units, y down, facing +x).
export type V2 = { x: number; y: number };
export type Species = 'human' | 'vanara' | 'bear' | 'rakshasa';
export type HairStyle = 'long' | 'topknot' | 'bun' | 'braid' | 'short' | 'loose' | 'bald' | 'fur';
export type Headwear = 'none' | 'kirita' | 'prince' | 'queen' | 'lanka' | 'vanara' | 'helmetAyodhya' | 'helmetLanka' | 'beads' | 'knot' | 'turban' | 'flowers'
  | 'veil' | 'jata' | 'feathers' | 'horns' | 'flowerCrown' | 'tikka' | 'pagri' | 'rays' | 'mukutaPeacock' | 'circlet' | 'warHelm';
export type FaceSpec = {
  jaw: number; chin: number; eye: number; eyeTilt: number; brow: number; browTilt: number; nose: number; lips: number;
  iris: string; kohl?: boolean; moustache?: 'thin' | 'royal' | 'full'; beard?: 'short' | 'long'; fangs?: boolean; age?: number;
  mark?: 'tilakU' | 'tilakLine' | 'bindi' | 'tripundra' | 'none';
};
export type CostumeSpec = {
  headwear: Headwear; hair: HairStyle; trim: string; sash: string; jewellery: 0 | 1 | 2 | 3;
  headColor?: string; gem?: string; metal?: string; blindfold?: string;
};
export type Proportions = { head: number };
export type CharacterDesign = {
  species: Species; female?: boolean; skin: string; fur?: string; hairColor: string; body: Proportions; face: FaceSpec;
};
export type Expression = { browIn: number; browOut: number; eye: number; low: number; curve: number; open: number; width: number; tear: number; lookX: number; lookY: number };
export type HandShape = 'relaxed' | 'open' | 'fist' | 'point' | 'bless' | 'fold' | 'cup' | 'draw';
