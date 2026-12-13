// Storybook drawing tokens shared by the illustrated head, headwear and hand (ported from the
// Ramayana builder so both projects share one house style). Units: an adult is ~300 "art units".
export const LINE = { silhouette: 2.5, inner: 1.5, fine: 0.95 } as const;
export const INK = '#2B1611';
export const P = {
  gold: { base: '#E2A83A', light: '#FBDD84', dark: '#A86B1E' },
  cloth: { ivory: '#F4E6C8' },
  foliage: { base: '#4F8147', light: '#86AD55', dark: '#2C5238' },
} as const;
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const cache = new Map<string, string>();
/** mix two #rrggbb colours (memoised: hot render path) */
export const mix = (a: string, b: string, k: number): string => {
  if (k <= 0) return a;
  const key = a + b + k.toFixed(3);
  const hit = cache.get(key);
  if (hit) return hit;
  const A = hex(a), B = hex(b);
  const out = '#' + A.map((x, i) => Math.round(x + (B[i] - x) * Math.min(1, k)).toString(16).padStart(2, '0')).join('');
  cache.set(key, out);
  return out;
};
export const shade = (c: string, k = 0.28) => mix(c, '#3A1830', k);
export const lite = (c: string, k = 0.35) => mix(c, '#FFF3D0', k);
