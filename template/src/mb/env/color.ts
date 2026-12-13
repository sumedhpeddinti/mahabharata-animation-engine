// Colour helpers (hex mixing for illustrated depth haze — no filters, no blur).
const cache = new Map<string, string>();
const hx = (c: string) => {
  const s = c.replace('#', '');
  const f = s.length === 3 ? s.split('').map((x) => x + x).join('') : s.slice(0, 6);
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
};
export const mix = (a: string, b: string, t: number) => {
  if (t <= 0.001) return a;
  if (t >= 0.999) return b;
  const key = a + b + Math.round(t * 50);
  const hit = cache.get(key);
  if (hit) return hit;
  const A = hx(a), B = hx(b), q = Math.round(t * 50) / 50;
  const r = '#' + A.map((v, i) => Math.round(v + (B[i] - v) * q).toString(16).padStart(2, '0')).join('');
  cache.set(key, r);
  return r;
};
export const shade = (c: string, t: number) => mix(c, '#1A1010', t);
export const tint = (c: string, t: number) => mix(c, '#FFF6E6', t);
