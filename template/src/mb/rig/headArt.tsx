// Illustrated storybook head driven by the 3D skeleton.
//
// The face itself is drawn by art/Head.tsx: hand-designed front, three-quarter and profile
// layouts that blend as the head turns (large almond eyes with lids and lashes, filled brows,
// nose line, coloured lips, cheek shading, forehead marks, hair cap with strands, ears, earrings,
// crowns). This adapter only measures the solved head frame — where the head is on screen, which
// way it faces, how far it is turned, how it is rolled — and maps our CharacterDef onto the art
// parameters. One head design therefore works for every camera angle and every pose.
import React from 'react';
import { V3, v3, clamp, f1 } from '../core/math';
import { P, Z } from './skeleton';
import { DrawCtx, Part } from './types';
import { CharacterDef, Costume } from '../characters/schema';
import { Head, HeadBack } from '../art/Head';
import type { CharacterDesign, CostumeSpec, Expression, FaceSpec, HairStyle, Headwear } from '../art/types';
import { Expr } from './expressions';

/** our cranium radius (cm) -> art units (art skull radius is ~62) */
const ART_R = 60;

const JAW: Record<string, [number, number]> = { oval: [0.96, 1], square: [1.05, 0.98], heavy: [1.1, 1.06], pointed: [0.9, 1.06], soft: [0.98, 0.96], gaunt: [0.92, 1.04] };
const EYE: Record<string, [number, number]> = { large: [1.16, 1], almond: [1.06, 3], round: [1.12, 0], narrow: [0.96, -2], heavyLid: [1.02, 1] };

export const artDesign = (def: CharacterDef): CharacterDesign => {
  const f = def.face, h = def.hair;
  const female = def.archetype === 'female' || def.archetype === 'femaleElder';
  const [jaw, chin] = JAW[f.jaw] ?? JAW.oval;
  const [eye, tilt] = EYE[f.eye] ?? EYE.almond;
  const mark = f.tilak === 'urdhva' ? 'tilakU' : f.tilak === 'dot' ? (female ? 'bindi' : 'tilakLine') : f.tilak === 'tripundra' ? 'tripundra' : 'none';
  const face: FaceSpec = {
    jaw, chin, eye: eye * (female ? 1.06 : 1) * (def.lifeStage === 'child' ? 1.12 : 1), eyeTilt: tilt, brow: clamp(f.brow / 1.7, 0.6, 1.8), browTilt: f.browTilt,
    nose: (f.nose === 'broad' ? 1.2 : f.nose === 'button' ? 0.85 : f.nose === 'aquiline' || f.nose === 'long' ? 1.12 : 1) * f.noseLen,
    lips: 0.8 + f.lip * 0.5, iris: f.eyeColor ?? '#3A2214', kohl: female || f.eye === 'large', mark,
    age: f.ageLines,
    moustache: h.facial === 'mustache' ? (def.archetype === 'broad' || def.archetype === 'heavy' ? 'royal' : 'full') : h.facial === 'beard' || h.facial === 'longBeard' ? 'full' : h.facial === 'goatee' ? 'thin' : undefined,
    beard: h.facial === 'longBeard' ? 'long' : h.facial === 'beard' || h.facial === 'goatee' ? 'short' : undefined,
  };
  return { species: 'human', female, skin: def.skin.base, hairColor: h.color, body: { head: 0.455 }, face };
};

const HAIR: Record<string, HairStyle> = { shoulderWavy: 'long', long: 'loose', topKnot: 'short', bun: 'bun', braid: 'braid', short: 'short', cropped: 'short', jata: 'short', bald: 'bald', curls: 'long' };

export const artCostume = (def: CharacterDef, c: Costume): CostumeSpec => {
  const cr = c.crown, j = c.jewel;
  let headwear: Headwear = 'none';
  if (cr.type === 'mukuta') headwear = cr.feather ? 'mukutaPeacock' : 'kirita';
  else if (cr.type === 'tall') headwear = 'lanka';
  else if (cr.type === 'band') headwear = 'circlet';
  else if (cr.type === 'tiara') headwear = 'queen';
  else if (cr.type === 'turban') headwear = 'turban';
  else if (def.hair.style === 'jata') headwear = 'jata';
  else if (def.hair.style === 'topKnot') headwear = 'beads';
  const level = j.level ?? (j.necklace === 'hara' ? 3 : j.earring && j.earring !== 'none' ? 2 : j.necklace && j.necklace !== 'none' ? 1 : 0);
  const gem = cr.gem ?? j.gem ?? '#B3202C';
  const gold = /^#(D9A93A|D8AE48|E2A83A)$/i.test(cr.color) ? undefined : cr.color;
  return {
    headwear, hair: HAIR[def.hair.style] ?? 'short', trim: gem, sash: c.drape.color, jewellery: (j.earring === 'none' ? 0 : Math.max(1, Math.min(3, level))) as 0 | 1 | 2 | 3,
    headColor: cr.type === 'turban' ? cr.color : undefined, gem, metal: cr.type === 'turban' ? undefined : gold, blindfold: c.blindfold,
  };
};

/** our facial controls -> art expression */
export const artExpr = (e: Expr, mouth: number, pitch: number): Expression => ({
  browIn: e.brow * 8 + e.browUp * 4,
  browOut: e.browUp * 5 - Math.max(0, e.brow) * 3 + Math.max(0, -e.brow) * 3,
  eye: e.lid,
  low: e.squint * 0.7,
  curve: 0.08 + e.smile * 0.9,
  open: e.open,
  width: e.wide,
  tear: e.tear,
  lookX: e.gaze[0],
  lookY: clamp(e.gaze[1] + pitch / 40, -1, 1),
});

const dir = (c: DrawCtx, d: V3) => P(c.v, d); // projection is linear: works for directions too

export const headPartsArt = (c: DrawCtx): Part[] => {
  const { j, v, def, costume, ow, lod, ink } = c;
  if (lod === 'tiny') return [];
  const R = def.build.headR;
  const hc = P(v, v3.add(j.headC, v3.mul(j.headDir.u, -0.28 * R)));
  const f = dir(c, j.headDir.f), u = dir(c, j.headDir.u);
  const yaw = (Math.atan2(Math.abs(f[0]), f[2]) * 180) / Math.PI; // 0 facing camera .. 90 profile .. 180 away
  const hf = f[0] >= 0 ? 1 : -1;
  const roll = (Math.atan2(u[0], -u[1]) * 180) / Math.PI;
  const k = R / ART_R;
  const d = artDesign(def);
  // ink: the art draws 2.5/body.head art units; make that equal our silhouette width
  d.body = { head: (2.5 * k) / Math.max(ow, 1e-4) };
  const cs = artCostume(def, costume);
  const pitch = j.pose.head.pitch;
  const e = artExpr(c.ex, c.mouth, pitch);
  const alod: 0 | 1 | 2 = lod === 'full' ? 2 : lod === 'mid' ? 1 : 0;
  const uid = ('h' + c.uid).replace(/[^a-zA-Z0-9]/g, '');
  const lag = { x: clamp(-c.sway * 6 - c.speed * 2, -14, 14) * hf, y: 0 };
  const props = { d, cs, yaw, e, blink: c.blink ? 1 : 0, mouth: c.mouth, lod: alod, col: (x: string) => x, light: hf as 1 | -1, uid, lag };
  const T = `translate(${f1(hc[0])},${f1(hc[1])}) rotate(${f1(roll)}) scale(${(k * hf).toFixed(4)},${k.toFixed(4)})`;
  const hz = Z(v, j.headC);
  const parts: Part[] = [];
  // neck: tapered sides only (no bottom edge, so it melts into the chest), with the shade side
  const nb = P(v, v3.add(j.neck, v3.mul(j.upDir, -R * 0.35))), nt = P(v, v3.add(j.headC, v3.mul(j.headDir.u, -0.55 * R)));
  const nr = def.build.neck * 1.05;
  const L0: [number, number] = [nb[0] - nr * 1.2, nb[1]], L1: [number, number] = [nt[0] - nr * 0.92, nt[1]], R1: [number, number] = [nt[0] + nr * 0.92, nt[1]], R0: [number, number] = [nb[0] + nr * 1.2, nb[1]];
  parts.push({
    key: 'neck', z: hz - 0.6,
    el: <g>
      <path d={`M${f1(L0[0])},${f1(L0[1])}L${f1(L1[0])},${f1(L1[1])}L${f1(R1[0])},${f1(R1[1])}L${f1(R0[0])},${f1(R0[1])}Z`} fill={def.skin.base} />
      <path d={`M${f1(nt[0] - hf * nr * 0.9)},${f1(nt[1])}L${f1(nb[0] - hf * nr * 1.15)},${f1(nb[1])}L${f1(nb[0] - hf * nr * 0.1)},${f1(nb[1])}L${f1(nt[0])},${f1(nt[1] + R * 0.3)}Z`} fill={def.skin.shade} opacity={0.7} />
      <path d={`M${f1(L0[0])},${f1(L0[1])}L${f1(L1[0])},${f1(L1[1])}M${f1(R1[0])},${f1(R1[1])}L${f1(R0[0])},${f1(R0[1])}`} fill="none" stroke={ink} strokeWidth={ow} strokeLinecap="round" />
    </g>,
  });
  const back = v3.add(j.headC, v3.mul(j.headDir.f, -0.9 * R));
  parts.push({ key: 'hairBack', z: Math.min(Z(v, back), hz - 1.2), el: <g transform={T}><HeadBack {...props} /></g> });
  parts.push({ key: 'head', z: hz, el: <g transform={T}><Head {...props} /></g> });
  return parts;
};
