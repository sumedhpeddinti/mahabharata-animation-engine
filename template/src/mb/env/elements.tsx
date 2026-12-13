// Environment element library. Every element is authored in METRES around its ground anchor
// (origin = base centre, -y = up) and placed in the world at (x, z). The renderer projects the
// anchor and scales by k (design px per metre), so all elements share one perspective.
import React from 'react';
import { flameEl } from '../props/held';
import { f1, rng, smoothClosed, smoothOpen, V2, lerp } from '../core/math';
import { mix, shade, tint } from './color';

export type WorldObj = { kind: string; x: number; z: number; y?: number; s?: number; seed?: number; p?: Record<string, any>; flip?: boolean; id?: string };
export type RI = {
  k: number; ow: number; t: number; seed: number; detail: 'full' | 'mid' | 'low';
  c: (col: string) => string; // applies depth haze
  ink: string;
};
type Renderer = (o: WorldObj, r: RI) => React.ReactNode;

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const P = (pts: V2[]) => 'M' + pts.map(([x, y]) => `${r3(x)},${r3(y)}`).join('L') + 'Z';
const sw = (r: RI, m = 1) => (r.detail === 'low' ? 0 : r.ow * m);

// ---------------- natural ----------------
const mountains: Renderer = (o, r) => {
  const p = o.p ?? {};
  const w = p.w ?? 3000, h = p.h ?? 600, n = p.peaks ?? 7;
  const rnd = rng(o.seed ?? 3);
  const pts: V2[] = [[-w / 2, 0]];
  for (let i = 0; i <= n * 2; i++) {
    const x = -w / 2 + (w * i) / (n * 2);
    const peak = i % 2 === 1;
    pts.push([x, -(peak ? h * (0.55 + 0.45 * rnd()) : h * (0.2 + 0.25 * rnd()))]);
  }
  pts.push([w / 2, 0]);
  const col = r.c(p.col ?? '#7C8AA0');
  const els: React.ReactNode[] = [<path key="m" d={smoothClosed(pts, 0.22)} fill={col} />];
  // lit faces: lighter left flanks of each peak
  for (let i = 1; i < pts.length - 2; i += 2) {
    const a = pts[i], pk = pts[i + 1], b = pts[i + 2];
    if (!pk || !b) continue;
    if (pk[1] < a[1]) els.push(<path key={'l' + i} d={P([pk, [lerp(a[0], pk[0], 0.35), lerp(a[1], pk[1], 0.35) + h * 0.05], [lerp(pk[0], b[0], 0.15), 0], [pk[0] - h * 0.05, 0]])} fill={r.c(tint(p.col ?? '#7C8AA0', 0.18))} opacity={0.8} />);
  }
  if (p.snow) {
    for (let i = 1; i < pts.length - 1; i++) {
      const pk = pts[i];
      if (pk[1] < -h * 0.72) els.push(<path key={'s' + i} d={P([[pk[0], pk[1]], [pk[0] - h * 0.16, pk[1] + h * 0.2], [pk[0] - h * 0.04, pk[1] + h * 0.15], [pk[0] + h * 0.03, pk[1] + h * 0.22], [pk[0] + h * 0.14, pk[1] + h * 0.18]])} fill={r.c('#F2F0EA')} />);
    }
  }
  return <g>{els}</g>;
};
const hills: Renderer = (o, r) => {
  const p = o.p ?? {};
  const w = p.w ?? 600, h = p.h ?? 60;
  const rnd = rng(o.seed ?? 5);
  const pts: V2[] = [[-w / 2, 0]];
  const n = p.n ?? 5;
  for (let i = 0; i <= n; i++) pts.push([-w / 2 + (w * i) / n, -h * (0.45 + 0.55 * rnd())]);
  pts.push([w / 2, 0]);
  return <path d={smoothClosed(pts, 0.5)} fill={r.c(p.col ?? '#8A9A6A')} />;
};

const TREE_PAL: Record<string, [string, string, string]> = {
  banyan: ['#3E6B3A', '#2F5530', '#558A4A'], sal: ['#4A7A3A', '#355A2C', '#62904A'], mango: ['#3A6A36', '#2A4E28', '#4F8446'],
  ashoka: ['#2F5A34', '#244627', '#467A44'], palm: ['#4C7E3A', '#365F2A', '#6A9E4E'], pine: ['#2E5040', '#223D31', '#3E6A54'],
  bush: ['#4E7A3E', '#3A5E2E', '#689A52'], dry: ['#8A7A4A', '#6A5A34', '#A6956A'], flowering: ['#4A7A3A', '#355A2C', '#E07A8A'],
};
const tree: Renderer = (o, r) => {
  const p = o.p ?? {};
  const sp = p.species ?? 'sal';
  const s = o.s ?? 1;
  const rnd = rng(o.seed ?? 9);
  const [c1, c2, c3] = (TREE_PAL[sp] ?? TREE_PAL.sal).map((x) => r.c(x));
  const trunk = r.c(p.trunk ?? '#5A3E2A');
  const ow = sw(r);
  const ink = r.ink;
  const sway = Math.sin(r.t * 0.8 + (o.seed ?? 0)) * 0.02 * s;
  const blob = (cx: number, cy: number, rx: number, ry: number, col: string, key: string, n = 9) => {
    const pts: V2[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = 0.82 + 0.3 * rnd();
      pts.push([cx + Math.cos(a) * rx * rr, cy + Math.sin(a) * ry * rr]);
    }
    return <path key={key} d={smoothClosed(pts, 0.55)} fill={col} stroke={ow ? ink : 'none'} strokeWidth={ow} />;
  };
  if (sp === 'palm') {
    const H = 9 * s;
    const lean = (rnd() - 0.5) * 1.6 * s;
    const top: V2 = [lean + sway * 10, -H];
    const els: React.ReactNode[] = [<path key="t" d={`M${f1(-0.18 * s)},0 Q${f1(lean * 0.3)},${f1(-H * 0.5)} ${f1(top[0] - 0.1 * s)},${f1(top[1])} L${f1(top[0] + 0.1 * s)},${f1(top[1])} Q${f1(lean * 0.3 + 0.3 * s)},${f1(-H * 0.5)} ${f1(0.18 * s)},0Z`} fill={trunk} stroke={ow ? ink : 'none'} strokeWidth={ow} />];
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI + (i / 6) * Math.PI + (rnd() - 0.5) * 0.3;
      const L = (2.4 + rnd()) * s;
      const e: V2 = [top[0] + Math.cos(a) * L, top[1] + Math.sin(a) * L * 0.6 + L * 0.35];
      const m: V2 = [top[0] + Math.cos(a) * L * 0.55, top[1] + Math.sin(a) * L * 0.6 - 0.25 * s];
      els.push(<path key={'f' + i} d={`M${f1(top[0])},${f1(top[1])}Q${f1(m[0])},${f1(m[1] - 0.5 * s)} ${f1(e[0])},${f1(e[1])}Q${f1(m[0])},${f1(m[1] + 0.25 * s)} ${f1(top[0])},${f1(top[1])}Z`} fill={i % 2 ? c1 : c3} stroke={ow ? ink : 'none'} strokeWidth={ow * 0.8} />);
    }
    return <g>{els}</g>;
  }
  if (sp === 'pine') {
    const H = 12 * s;
    const els: React.ReactNode[] = [<rect key="t" x={-0.2 * s} y={-H * 0.3} width={0.4 * s} height={H * 0.3} fill={trunk} />];
    for (let i = 0; i < 4; i++) {
      const y0 = -H * (0.15 + i * 0.2), w = (2.6 - i * 0.5) * s;
      els.push(<path key={'p' + i} d={P([[-w, y0], [sway * 10, y0 - H * 0.32], [w, y0]])} fill={i % 2 ? c1 : c2} stroke={ow ? ink : 'none'} strokeWidth={ow} strokeLinejoin="round" />);
    }
    return <g>{els}</g>;
  }
  if (sp === 'bush' || sp === 'reed') {
    if (sp === 'reed') {
      const els: React.ReactNode[] = [];
      for (let i = 0; i < 7; i++) {
        const x = (rnd() - 0.5) * 1.2 * s, h = (0.8 + rnd() * 0.9) * s;
        els.push(<path key={i} d={`M${f1(x)},0 Q${f1(x + 0.1 * s)},${f1(-h * 0.6)} ${f1(x + 0.25 * s + sway * 8)},${f1(-h)}`} fill="none" stroke={i % 2 ? c1 : c3} strokeWidth={0.06 * s} strokeLinecap="round" />);
      }
      return <g>{els}</g>;
    }
    return <g>{blob(0, -0.55 * s, 1.0 * s, 0.6 * s, c2, 'a')}{blob(-0.4 * s, -0.75 * s, 0.6 * s, 0.45 * s, c1, 'b')}{blob(0.35 * s, -0.8 * s, 0.5 * s, 0.4 * s, c3, 'c')}</g>;
  }
  // broadleaf species
  const H = (sp === 'banyan' ? 9 : sp === 'ashoka' ? 10 : sp === 'mango' ? 8 : 11) * s;
  const W = (sp === 'banyan' ? 7.5 : sp === 'ashoka' ? 2.6 : sp === 'mango' ? 5 : 4.2) * s;
  const tw = (sp === 'banyan' ? 0.75 : 0.38) * s;
  const els: React.ReactNode[] = [];
  els.push(<path key="tr" d={`M${f1(-tw)},0 C${f1(-tw * 0.7)},${f1(-H * 0.3)} ${f1(-tw * 0.4)},${f1(-H * 0.5)} ${f1(-tw * 0.2 + sway * 4)},${f1(-H * 0.62)} L${f1(tw * 0.2 + sway * 4)},${f1(-H * 0.62)} C${f1(tw * 0.4)},${f1(-H * 0.5)} ${f1(tw * 0.7)},${f1(-H * 0.3)} ${f1(tw)},0Z`} fill={trunk} stroke={ow ? ink : 'none'} strokeWidth={ow} />);
  if (sp === 'banyan' && r.detail !== 'low') {
    for (let i = 0; i < 6; i++) {
      const x = (rnd() - 0.5) * W * 1.4;
      els.push(<path key={'ar' + i} d={`M${f1(x)},${f1(-H * 0.55)}L${f1(x + (rnd() - 0.5) * 0.3)},0`} stroke={shade(trunk, 0.1)} strokeWidth={0.12 * s} />);
    }
  }
  const nB = sp === 'ashoka' ? 4 : 6;
  for (let i = 0; i < nB; i++) {
    const cx = (rnd() - 0.5) * W * 0.9 + sway * 8, cy = -H * (0.58 + 0.36 * rnd());
    const rx = W * (0.28 + 0.16 * rnd()), ry = rx * (sp === 'ashoka' ? 1.5 : 0.72);
    els.push(blob(cx, cy, rx, ry, i < 2 ? c2 : i % 2 ? c1 : c3, 'c' + i));
  }
  if (sp === 'flowering' && r.detail === 'full') {
    for (let i = 0; i < 14; i++) els.push(<circle key={'fl' + i} cx={(rnd() - 0.5) * W * 1.1} cy={-H * (0.55 + 0.4 * rnd())} r={0.14 * s} fill={r.c('#F2A0B0')} />);
  }
  return <g>{els}</g>;
};
/** distant forest band: a bumpy canopy silhouette with two tones (cheap stand-in for hundreds of trees) */
const treeline: Renderer = (o, r) => {
  const p = o.p ?? {};
  const w = p.w ?? 300, h = p.h ?? 14;
  const rnd = rng(o.seed ?? 17);
  const n = Math.max(8, Math.round(w / (h * 0.55)));
  const top: V2[] = [];
  for (let i = 0; i <= n; i++) top.push([-w / 2 + (w * i) / n, -h * (0.6 + 0.4 * rnd())]);
  const back: V2[] = [[-w / 2, 0], ...top, [w / 2, 0]];
  const front: V2[] = [[-w / 2, 0], ...top.map(([x, y], i) => [x + (w / n) * 0.5, y * (0.55 + 0.25 * ((i * 7) % 3) / 2)] as V2), [w / 2, 0]];
  const col = p.col ?? '#3E5E3A';
  return <g><path d={smoothClosed(back, 0.5)} fill={r.c(col)} /><path d={smoothClosed(front, 0.5)} fill={r.c(shade(col, 0.18))} /></g>;
};
const rock: Renderer = (o, r) => {
  const s = o.s ?? 1;
  const rnd = rng(o.seed ?? 11);
  const pts: V2[] = [];
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    pts.push([Math.cos(a) * s * (0.8 + 0.4 * rnd()), Math.sin(a) * s * (0.55 + 0.3 * rnd())]);
  }
  const col = r.c(o.p?.col ?? '#8A8070');
  return <g><path d={smoothClosed(pts, 0.4)} fill={col} stroke={sw(r) ? r.ink : 'none'} strokeWidth={sw(r)} /><path d={smoothClosed(pts.slice(0, 4).concat([[0, 0]]), 0.4)} fill={tint(col, 0.15)} opacity={0.7} /></g>;
};
const grass: Renderer = (o, r) => {
  const s = o.s ?? 1;
  const col = r.c(o.p?.col ?? '#6E8A44');
  const sway = Math.sin(r.t * 1.4 + (o.seed ?? 0)) * 0.05;
  return <path d={`M${-0.3 * s},0 L${(-0.18 + sway) * s},${-0.45 * s} L${-0.05 * s},0 L${(0.05 + sway) * s},${-0.6 * s} L${0.12 * s},0 L${(0.28 + sway) * s},${-0.4 * s} L${0.32 * s},0Z`} fill={col} />;
};

// ---------------- architecture ----------------
export type ArchStyle = { wall: string; wall2: string; roof: string; trim: string; accent: string; dome?: boolean; shikhara?: boolean; arches?: boolean };
export const ARCH: Record<string, ArchStyle> = {
  hastina: { wall: '#D8C3A0', wall2: '#BFA47C', roof: '#9A4A2E', trim: '#C49A3A', accent: '#7A2A1E', shikhara: true, arches: true },
  indra: { wall: '#EEEAE0', wall2: '#D6D0C2', roof: '#3E6E8E', trim: '#D9B44A', accent: '#2E5A7A', dome: true, arches: true },
  dwaraka: { wall: '#F0E2C4', wall2: '#D9C49C', roof: '#2E7A7A', trim: '#E0B84A', accent: '#C8602E', dome: true },
  panchala: { wall: '#D9B89A', wall2: '#BE9A78', roof: '#6A3A5A', trim: '#D0A040', accent: '#5A2A4A', shikhara: true },
  matsya: { wall: '#CDBB90', wall2: '#B09C70', roof: '#5A6A3A', trim: '#C8A048', accent: '#4A5A2A', arches: true },
  village: { wall: '#C8A27A', wall2: '#A9845C', roof: '#8A7A4A', trim: '#6B4A32', accent: '#8E4A2A' },
  ashram: { wall: '#C9AE84', wall2: '#A88C62', roof: '#9A8A5A', trim: '#6B4A32', accent: '#B3502E' },
};
const palace: Renderer = (o, r) => {
  const p = o.p ?? {};
  const st = ARCH[p.style ?? 'hastina'] ?? ARCH.hastina;
  const W = p.w ?? 60, H = p.h ?? 22;
  const c = r.c, ow = sw(r), ink = r.ink;
  const full = r.detail === 'full', low = r.detail === 'low';
  const els: React.ReactNode[] = [];
  const plinth = H * 0.12;
  els.push(<rect key="pl" x={-W / 2 - 2} y={-plinth} width={W + 4} height={plinth} fill={c(st.wall2)} stroke={ow ? ink : 'none'} strokeWidth={ow} />);
  // steps in the centre
  const sW = W * 0.22;
  for (let i = 0; i < 4; i++) els.push(<rect key={'st' + i} x={-sW / 2 - i * 0.8} y={-plinth + (plinth / 4) * i} width={sW + i * 1.6} height={plinth / 4} fill={c(i % 2 ? st.wall : tint(st.wall, 0.15))} stroke={ow ? ink : 'none'} strokeWidth={ow * 0.6} />);
  // main hall body
  const bodyH = H * 0.42;
  els.push(<rect key="b" x={-W / 2} y={-plinth - bodyH} width={W} height={bodyH} fill={c(st.wall)} stroke={ow ? ink : 'none'} strokeWidth={ow} />);
  // colonnade
  const nC = p.cols ?? 9;
  for (let i = 0; i < nC; i++) {
    const x = -W / 2 + (W / (nC - 1)) * i;
    if (!low) els.push(<rect key={'c' + i} x={x - 0.6} y={-plinth - bodyH} width={1.2} height={bodyH} fill={c(tint(st.wall, 0.2))} stroke={ow ? ink : 'none'} strokeWidth={ow * 0.6} />);
    if (i < nC - 1 && st.arches && !low) {
      const x2 = x + W / (nC - 1);
      const top = -plinth - bodyH * 0.82;
      els.push(<path key={'a' + i} d={`M${f1(x + 0.9)},${f1(-plinth)}V${f1(top + 2)}Q${f1((x + x2) / 2)},${f1(top - 2.2)} ${f1(x2 - 0.9)},${f1(top + 2)}V${f1(-plinth)}Z`} fill={c(shade(st.wall2, 0.35))} />);
    } else if (i < nC - 1 && !low) {
      els.push(<rect key={'d' + i} x={x + 0.9} y={-plinth - bodyH * 0.75} width={W / (nC - 1) - 1.8} height={bodyH * 0.75} fill={c(shade(st.wall2, 0.35))} />);
    }
  }
  // cornice
  els.push(<rect key="co" x={-W / 2 - 1.2} y={-plinth - bodyH - 1.2} width={W + 2.4} height={1.4} fill={c(st.trim)} stroke={ow ? ink : 'none'} strokeWidth={ow * 0.7} />);
  // upper storey
  const uW = W * 0.62, uH = H * 0.22, uy = -plinth - bodyH - 1.2;
  els.push(<rect key="u" x={-uW / 2} y={uy - uH} width={uW} height={uH} fill={c(st.wall)} stroke={ow ? ink : 'none'} strokeWidth={ow} />);
  if (!low) for (let i = 0; i < 6; i++) {
    // arched jharokha windows with a trim sill
    const wx = -uW / 2 + uW * (0.08 + i * 0.155), ww = uW * 0.07, wy = uy - uH * 0.18, wh = uH * 0.55;
    els.push(<g key={'w' + i}><path d={`M${f1(wx)},${f1(wy)}V${f1(wy - wh + ww / 2)}Q${f1(wx + ww / 2)},${f1(wy - wh - ww * 0.3)} ${f1(wx + ww)},${f1(wy - wh + ww / 2)}V${f1(wy)}Z`} fill={c(shade(st.wall2, 0.4))} stroke={ow ? ink : 'none'} strokeWidth={ow * 0.5} /><rect x={wx - ww * 0.2} y={wy} width={ww * 1.4} height={ww * 0.18} fill={c(st.trim)} /></g>);
  }
  els.push(<rect key="co2" x={-uW / 2 - 1} y={uy - uH - 1} width={uW + 2} height={1.1} fill={c(st.trim)} />);
  // roofs: central shikhara or dome, side pavilions (chhatris)
  const ry = uy - uH - 1;
  const crown = (cx: number, w: number, h: number, key: string) => {
    if (st.dome) {
      return <g key={key}><path d={`M${f1(cx - w / 2)},${f1(ry)}C${f1(cx - w / 2)},${f1(ry - h * 0.9)} ${f1(cx + w / 2)},${f1(ry - h * 0.9)} ${f1(cx + w / 2)},${f1(ry)}Z`} fill={c(st.roof)} stroke={ow ? ink : 'none'} strokeWidth={ow} /><path d={`M${f1(cx)},${f1(ry - h * 0.68)}V${f1(ry - h * 0.95)}`} stroke={c(st.trim)} strokeWidth={Math.max(0.3, w * 0.05)} /><circle cx={cx} cy={ry - h * 0.97} r={w * 0.05} fill={c(st.trim)} /></g>;
    }
    return <g key={key}><path d={`M${f1(cx - w / 2)},${f1(ry)}Q${f1(cx - w * 0.42)},${f1(ry - h * 0.6)} ${f1(cx - w * 0.08)},${f1(ry - h)}L${f1(cx + w * 0.08)},${f1(ry - h)}Q${f1(cx + w * 0.42)},${f1(ry - h * 0.6)} ${f1(cx + w / 2)},${f1(ry)}Z`} fill={c(st.roof)} stroke={ow ? ink : 'none'} strokeWidth={ow} />
      {!low && [0.3, 0.55, 0.78].map((k) => <path key={k} d={`M${f1(cx - w * (0.5 - k * 0.38))},${f1(ry - h * k)}H${f1(cx + w * (0.5 - k * 0.38))}`} stroke={c(shade(st.roof, 0.25))} strokeWidth={Math.max(0.2, w * 0.02)} />)}
      <circle cx={cx} cy={ry - h - w * 0.06} r={w * 0.07} fill={c(st.trim)} /></g>;
  };
  els.push(crown(0, uW * 0.42, H * 0.38, 'cr0'));
  els.push(crown(-uW * 0.4, uW * 0.18, H * 0.2, 'cr1'));
  els.push(crown(uW * 0.4, uW * 0.18, H * 0.2, 'cr2'));
  els.push(crown(-W * 0.44, W * 0.1, H * 0.15, 'cr3'));
  els.push(crown(W * 0.44, W * 0.1, H * 0.15, 'cr4'));
  // pennants
  if (full) {
    for (const x of [-W * 0.44, 0, W * 0.44]) {
      const top = x === 0 ? ry - H * 0.38 - 4 : ry - H * 0.15 - 2.5;
      const wv = Math.sin(r.t * 3 + x) * 0.4;
      els.push(<g key={'fl' + x}><path d={`M${f1(x)},${f1(top + 2)}V${f1(top - 2)}`} stroke={ink} strokeWidth={0.18} /><path d={`M${f1(x)},${f1(top - 2)}Q${f1(x + 1.2)},${f1(top - 2.4 + wv)} ${f1(x + 2.6)},${f1(top - 1.8 + wv)}L${f1(x)},${f1(top - 0.8)}Z`} fill={c(st.accent)} /></g>);
    }
  }
  // carved frieze band (sparingly)
  if (full) {
    const fy = -plinth - bodyH - 0.6;
    for (let i = 0; i < 24; i++) els.push(<circle key={'fr' + i} cx={-W / 2 + (W / 23) * i} cy={fy} r={0.28} fill={c(st.accent)} />);
  }
  return <g>{els}</g>;
};
const cityscape: Renderer = (o, r) => {
  const p = o.p ?? {};
  const st = ARCH[p.style ?? 'hastina'] ?? ARCH.hastina;
  const W = p.w ?? 400, H = p.h ?? 30;
  const rnd = rng(o.seed ?? 21);
  const els: React.ReactNode[] = [];
  const n = p.n ?? 22;
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + (W * (i + rnd() * 0.6)) / n;
    const w = (W / n) * (0.9 + rnd() * 0.8), h = H * (0.35 + rnd() * 0.65);
    const col = r.c(i % 3 === 0 ? st.wall2 : st.wall);
    els.push(<rect key={'b' + i} x={x - w / 2} y={-h} width={w} height={h} fill={col} />);
    if (rnd() < 0.55) {
      const th = h * (0.25 + rnd() * 0.35);
      els.push(st.dome && rnd() < 0.6
        ? <path key={'r' + i} d={`M${f1(x - w * 0.4)},${f1(-h)}C${f1(x - w * 0.4)},${f1(-h - th)} ${f1(x + w * 0.4)},${f1(-h - th)} ${f1(x + w * 0.4)},${f1(-h)}Z`} fill={r.c(st.roof)} />
        : <path key={'r' + i} d={`M${f1(x - w * 0.42)},${f1(-h)}L${f1(x)},${f1(-h - th)}L${f1(x + w * 0.42)},${f1(-h)}Z`} fill={r.c(st.roof)} />);
    }
    if (r.detail === 'full' && rnd() < 0.5) els.push(<rect key={'w' + i} x={x - w * 0.15} y={-h * 0.7} width={w * 0.3} height={h * 0.25} fill={r.c(shade(st.wall2, 0.35))} />);
  }
  return <g>{els}</g>;
};
const fortWall: Renderer = (o, r) => {
  // Fortified city wall: stone courses, merlons, tower bastions with chhatri pavilions, and an
  // optional great gateway (gopuram-style tiered tower, carved bands, torana arch, studded doors).
  // Detail is added only at 'full'/'mid' so far shots stay cheap.
  const p = o.p ?? {};
  const st = ARCH[p.style ?? 'hastina'] ?? ARCH.hastina;
  const W = p.w ?? 200, H = p.h ?? 9;
  const c = r.c, ow = sw(r), ink = r.ink, low = r.detail === 'low', full = r.detail === 'full';
  const S = ow ? ink : 'none';
  const els: React.ReactNode[] = [];
  // wall body + top walkway band + shade under the walkway
  els.push(<rect key="w" x={-W / 2} y={-H} width={W} height={H} fill={c(st.wall2)} stroke={S} strokeWidth={ow} />);
  if (!low) {
    els.push(<rect key="ws" x={-W / 2} y={-H} width={W} height={H * 0.14} fill={c(shade(st.wall2, 0.22))} />);
    els.push(<rect key="wb" x={-W / 2} y={-H - 0.5} width={W} height={0.9} fill={c(st.trim)} stroke={S} strokeWidth={ow * 0.6} />);
    // stone courses
    for (let k = 1; k < 4; k++) els.push(<path key={'sc' + k} d={`M${-W / 2},${f1(-H * (k / 4))}H${W / 2}`} stroke={c(shade(st.wall2, 0.18))} strokeWidth={0.12} />);
    if (full) for (let x = -W / 2 + 1.5; x < W / 2; x += 3) for (let k = 0; k < 4; k++) els.push(<path key={`j${f1(x)}_${k}`} d={`M${f1(x + (k % 2) * 1.5)},${f1(-H * (k / 4))}v${f1(-H / 4)}`} stroke={c(shade(st.wall2, 0.14))} strokeWidth={0.1} />);
  }
  // merlons (kanguras): rounded-top battlements
  const nM = Math.floor(W / 2.4);
  if (!low) for (let i = 0; i < nM; i++) {
    const x = -W / 2 + i * 2.4 + 0.3;
    els.push(<path key={'m' + i} d={`M${f1(x)},${f1(-H - 0.5)}v-1.1q0.9,-1 1.8,0v1.1Z`} fill={c(st.wall2)} stroke={S} strokeWidth={ow * 0.6} />);
  }
  // bastion towers with a chhatri (domed pavilion) on top
  const tw = 7, th = H * 1.5;
  const chhatri = (x: number, y: number, w: number, key: string) => (
    <g key={key}>
      <rect x={x - w / 2} y={y - w * 0.55} width={w} height={w * 0.55} fill={c(tint(st.wall, 0.1))} stroke={S} strokeWidth={ow * 0.7} />
      {!low && [-0.3, 0, 0.3].map((k) => <path key={k} d={`M${f1(x + k * w - w * 0.1)},${f1(y)}v${f1(-w * 0.32)}q${f1(w * 0.1)},${f1(-w * 0.14)} ${f1(w * 0.2)},0v${f1(w * 0.32)}Z`} fill={c(shade(st.wall2, 0.45))} />)}
      <rect x={x - w * 0.62} y={y - w * 0.62} width={w * 1.24} height={w * 0.1} fill={c(st.trim)} stroke={S} strokeWidth={ow * 0.5} />
      <path d={`M${f1(x - w * 0.52)},${f1(y - w * 0.62)}C${f1(x - w * 0.52)},${f1(y - w * 1.3)} ${f1(x + w * 0.52)},${f1(y - w * 1.3)} ${f1(x + w * 0.52)},${f1(y - w * 0.62)}Z`} fill={c(st.roof)} stroke={S} strokeWidth={ow * 0.7} />
      {!low && <path d={`M${f1(x + w * 0.12)},${f1(y - w * 1.08)}C${f1(x + w * 0.4)},${f1(y - w * 1.0)} ${f1(x + w * 0.5)},${f1(y - w * 0.8)} ${f1(x + w * 0.5)},${f1(y - w * 0.66)}`} fill="none" stroke={c(shade(st.roof, 0.3))} strokeWidth={w * 0.08} />}
      <path d={`M${f1(x)},${f1(y - w * 1.12)}v${f1(-w * 0.3)}`} stroke={c(st.trim)} strokeWidth={w * 0.07} />
      <circle cx={x} cy={y - w * 1.45} r={w * 0.07} fill={c(st.trim)} />
    </g>
  );
  for (const x of p.towers ?? [-W / 2, W / 2]) {
    els.push(<g key={'t' + x}>
      <path d={`M${x - tw / 2 - 0.6},0L${x - tw / 2},${-th}H${x + tw / 2}L${x + tw / 2 + 0.6},0Z`} fill={c(st.wall)} stroke={S} strokeWidth={ow} />
      {!low && <path d={`M${x + tw * 0.15},0L${x + tw * 0.15},${-th}H${x + tw / 2}L${x + tw / 2 + 0.6},0Z`} fill={c(shade(st.wall, 0.16))} />}
      {!low && <rect x={x - tw / 2 - 0.4} y={-th * 0.62} width={tw + 0.8} height={0.7} fill={c(st.trim)} />}
      {!low && <path d={`M${x - 0.7},${-th * 0.4}v-2q0.7,-1 1.4,0v2Z`} fill={c(shade(st.wall2, 0.5))} />}
      <rect x={x - tw / 2 - 0.8} y={-th - 0.8} width={tw + 1.6} height={0.9} fill={c(st.trim)} stroke={S} strokeWidth={ow * 0.6} />
      {chhatri(x, -th - 0.8, tw * 0.62, 'ch' + x)}
    </g>);
  }
  if (p.gate) {
    const gw = 11, gh = H * 2.05, GW = gw + 8;
    const g: React.ReactNode[] = [];
    // gate block with shade side
    g.push(<rect key="gb" x={-GW / 2} y={-gh} width={GW} height={gh} fill={c(st.wall)} stroke={S} strokeWidth={ow} />);
    if (!low) g.push(<rect key="gs" x={GW * 0.22} y={-gh} width={GW * 0.28} height={gh} fill={c(shade(st.wall, 0.14))} />);
    // doorway: torana frame, dark arch, studded wooden doors ajar
    const ay = -H * 0.62, ar = gw / 2;
    if (!low) g.push(<path key="tor" d={`M${-ar - 1.4},0V${ay}Q${-ar - 1.4},${ay - ar * 1.5} 0,${ay - ar * 1.7}Q${ar + 1.4},${ay - ar * 1.5} ${ar + 1.4},${ay}V0Z`} fill={c(st.trim)} stroke={S} strokeWidth={ow} />);
    g.push(<path key="arch" d={`M${-ar},0V${ay}Q${-ar},${ay - ar * 1.3} 0,${ay - ar * 1.45}Q${ar},${ay - ar * 1.3} ${ar},${ay}V0Z`} fill={c(shade(st.wall2, 0.62))} stroke={S} strokeWidth={ow} />);
    if (!low) {
      const door = (sx: number) => {
        const x0 = sx * ar, x1 = sx * ar * 0.42;
        const studs: React.ReactNode[] = [];
        if (full) for (let row = 1; row < 6; row++) for (let k = 0; k < 3; k++) studs.push(<circle key={`${row}_${k}`} cx={f1(x0 + (x1 - x0) * (0.2 + k * 0.3))} cy={f1(ay * (row / 6))} r={0.18} fill={c(GOLD_STUD)} />);
        return <g key={'d' + sx}><path d={`M${x0},0V${ay}L${x1},${ay + 1}V0Z`} fill={c('#6B3A20')} stroke={S} strokeWidth={ow * 0.8} /><path d={`M${f1((x0 + x1) / 2)},0V${f1(ay + 0.5)}`} stroke={c('#4A2614')} strokeWidth={0.15} />{studs}</g>;
      };
      g.push(door(-1), door(1));
    }
    // carved bands over the door
    const bands = [-H * 1.62, -H * 1.79, -H * 1.96];
    if (!low) bands.forEach((y, i) => {
      g.push(<rect key={'bd' + i} x={-GW / 2 - 0.4} y={y} width={GW + 0.8} height={0.8} fill={c(i === 1 ? st.accent : st.trim)} stroke={S} strokeWidth={ow * 0.5} />);
      if (full) for (let x = -GW / 2 + 0.8; x < GW / 2; x += 1.6) g.push(<circle key={`bc${i}_${f1(x)}`} cx={f1(x)} cy={f1(y + 0.4)} r={0.22} fill={c(i === 1 ? st.trim : st.accent)} />);
    });
    // niches with tiny lamp glow either side of the arch
    if (!low) for (const sx of [-1, 1]) g.push(<g key={'n' + sx}><path d={`M${f1(sx * (ar + 3.2) - 0.9)},${f1(-H * 0.55)}v-2.6q0.9,-1.3 1.8,0v2.6Z`} fill={c(shade(st.wall2, 0.5))} stroke={S} strokeWidth={ow * 0.5} /><circle cx={f1(sx * (ar + 3.2))} cy={f1(-H * 0.55 - 0.9)} r={0.35} fill={c('#F2C14E')} /></g>);
    // tiered gopuram roof: three receding storeys with pavilion rows, then a barrel crown
    let y = -gh, w = GW + 1.2;
    for (let t = 0; t < 3; t++) {
      const h = 2.6 - t * 0.3, w2 = w - 2.6;
      g.push(<path key={'tr' + t} d={`M${f1(-w / 2)},${f1(y)}L${f1(-w2 / 2)},${f1(y - h)}H${f1(w2 / 2)}L${f1(w / 2)},${f1(y)}Z`} fill={c(t % 2 ? st.wall : tint(st.wall, 0.08))} stroke={S} strokeWidth={ow * 0.8} />);
      if (!low) {
        g.push(<path key={'trs' + t} d={`M${f1(w2 * 0.2)},${f1(y - h)}H${f1(w2 / 2)}L${f1(w / 2)},${f1(y)}H${f1(w * 0.22)}Z`} fill={c(shade(st.wall, 0.15))} />);
        const n = Math.max(3, Math.round(w2 / 2.4));
        for (let k = 0; k < n; k++) { const x = -w2 / 2 + (w2 / n) * (k + 0.5); g.push(<path key={`tw${t}_${k}`} d={`M${f1(x - 0.45)},${f1(y - 0.3)}v${f1(-h * 0.55)}q0.45,-0.6 0.9,0v${f1(h * 0.55)}Z`} fill={c(shade(st.wall2, 0.45))} />); }
        g.push(<rect key={'trb' + t} x={-w2 / 2 - 0.3} y={y - h - 0.5} width={w2 + 0.6} height={0.5} fill={c(st.trim)} stroke={S} strokeWidth={ow * 0.4} />);
      }
      y -= h + 0.5; w = w2;
    }
    g.push(<path key="crown" d={`M${f1(-w / 2)},${f1(y)}C${f1(-w / 2)},${f1(y - 3.4)} ${f1(w / 2)},${f1(y - 3.4)} ${f1(w / 2)},${f1(y)}Z`} fill={c(st.roof)} stroke={S} strokeWidth={ow} />);
    if (!low) for (const k of [-0.25, 0, 0.25]) g.push(<g key={'kl' + k}><path d={`M${f1(k * w)},${f1(y - 2.4)}v-1.6`} stroke={c(st.trim)} strokeWidth={0.3} /><circle cx={f1(k * w)} cy={f1(y - 4.1)} r={0.42} fill={c(st.trim)} stroke={S} strokeWidth={ow * 0.4} /></g>);
    els.push(<g key="gate">{g}</g>);
  }
  return <g>{els}</g>;
};
const GOLD_STUD = '#D9A93A';
const hut: Renderer = (o, r) => {
  const s = o.s ?? 1;
  const st = ARCH[o.p?.style ?? 'village'];
  const c = r.c, ow = sw(r);
  const W = 4.2 * s, H = 2.3 * s;
  return (
    <g>
      <rect x={-W / 2} y={-H} width={W} height={H} fill={c(st.wall)} stroke={ow ? r.ink : 'none'} strokeWidth={ow} />
      <rect x={-W * 0.12} y={-H * 0.75} width={W * 0.24} height={H * 0.75} fill={c(shade(st.wall2, 0.45))} />
      <path d={`M${-W / 2 - 0.6 * s},${-H}Q${-W * 0.2},${-H - 1.6 * s} 0,${-H - 2.3 * s}Q${W * 0.2},${-H - 1.6 * s} ${W / 2 + 0.6 * s},${-H}Z`} fill={c(st.roof)} stroke={ow ? r.ink : 'none'} strokeWidth={ow} />
      {r.detail === 'full' && <path d={`M${-W / 2},${-H - 0.4 * s}Q0,${-H - 1.2 * s} ${W / 2},${-H - 0.4 * s}`} fill="none" stroke={c(shade(st.roof, 0.25))} strokeWidth={0.08 * s} />}
    </g>
  );
};
const tent: Renderer = (o, r) => {
  const s = o.s ?? 1;
  const col = r.c(o.p?.col ?? '#E8DCC2'), stripe = r.c(o.p?.stripe ?? '#8E1F24');
  const W = 5 * s, H = 3.6 * s;
  return (
    <g>
      <path d={`M${-W / 2},0L${-W * 0.35},${-H * 0.55}L0,${-H}L${W * 0.35},${-H * 0.55}L${W / 2},0Z`} fill={col} stroke={sw(r) ? r.ink : 'none'} strokeWidth={sw(r)} strokeLinejoin="round" />
      <path d={`M0,${-H}L${-W * 0.12},0H${W * 0.12}Z`} fill={r.c(shade(o.p?.col ?? '#E8DCC2', 0.35))} />
      <path d={`M${-W * 0.35},${-H * 0.55}H${W * 0.35}`} stroke={stripe} strokeWidth={0.25 * s} />
      <path d={`M0,${-H}V${-H - 1.2 * s}`} stroke={r.ink} strokeWidth={0.08 * s} />
      <path d={`M0,${-H - 1.2 * s}l${0.9 * s},${0.25 * s}l${-0.9 * s},${0.25 * s}Z`} fill={stripe} />
    </g>
  );
};
const banner: Renderer = (o, r) => {
  const s = o.s ?? 1;
  const H = (o.p?.h ?? 7) * s, col = r.c(o.p?.col ?? '#B3261E'), emblem = o.p?.emblem;
  const t = r.t * 2.4 + (o.seed ?? 0);
  const wv = (k: number) => Math.sin(t + k * 2.2) * 0.35 * s * k;
  const fw = 2.6 * s, fh = 1.6 * s;
  const pts: V2[] = [[0, -H], [fw * 0.5, -H + wv(0.5)], [fw, -H + wv(1)], [fw, -H + fh + wv(1)], [fw * 0.5, -H + fh + wv(0.5)], [0, -H + fh]];
  return (
    <g>
      <path d={`M0,0V${-H - 0.3 * s}`} stroke={r.c('#5A3E2A')} strokeWidth={0.12 * s} />
      <path d={smoothClosed(pts, 0.2)} fill={col} stroke={sw(r) ? r.ink : 'none'} strokeWidth={sw(r) * 0.7} />
      {emblem && r.detail !== 'low' && <circle cx={fw * 0.5} cy={-H + fh / 2 + wv(0.5)} r={fh * 0.24} fill={r.c(emblem)} />}
      <circle cx={0} cy={-H - 0.35 * s} r={0.15 * s} fill={r.c('#D9A93A')} />
    </g>
  );
};
/** an army block: rows x cols of simple soldiers (cheap, deterministic variation) */
const army: Renderer = (o, r) => {
  const p = o.p ?? {};
  const rows = p.rows ?? 4, cols = p.cols ?? 30, gap = p.gap ?? 1.3, team = r.c(p.col ?? '#8E1F24'), skin = r.c('#9A6A44');
  const rnd = rng(o.seed ?? 31);
  const els: React.ReactNode[] = [];
  const bob = (i: number) => (p.march ? Math.abs(Math.sin(r.t * 5 + i)) * 0.06 : 0);
  for (let rr = rows - 1; rr >= 0; rr--) {
    for (let cc = 0; cc < cols; cc++) {
      const i = rr * cols + cc;
      const x = (cc - (cols - 1) / 2) * gap + (rnd() - 0.5) * 0.35 + (rr % 2) * gap * 0.5;
      const y = -rr * (p.rowLift ?? 0) - bob(i);
      const h = 1.7 + rnd() * 0.15;
      const sx = x;
      els.push(<g key={i}>
        <rect x={sx - 0.22} y={y - h * 0.5} width={0.44} height={h * 0.5} fill={i % 3 ? team : r.c(shade(p.col ?? '#8E1F24', 0.25))} />
        <rect x={sx - 0.16} y={y - h * 0.5 - 0.05} width={0.32} height={h * 0.5} rx={0.1} transform={`translate(0,${h * 0.5})`} fill={r.c('#4A3A2A')} />
        <circle cx={sx} cy={y - h + 0.15} r={0.15} fill={skin} />
        {p.spears && <path d={`M${sx + 0.25},${y}V${y - h - 0.9}`} stroke={r.c('#5A4A34')} strokeWidth={0.05} />}
      </g>);
    }
  }
  return <g>{els}</g>;
};
const dust: Renderer = (o, r) => {
  const s = o.s ?? 1;
  const t = r.t * 0.5 + (o.seed ?? 0);
  const col = r.c(o.p?.col ?? '#D8C39A');
  return <g opacity={o.p?.op ?? 0.55}>{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={(i - 1.5) * 3 * s + Math.sin(t + i) * 0.8 * s} cy={-1.4 * s - Math.cos(t * 0.7 + i) * 0.4 * s} rx={2.8 * s} ry={1.5 * s} fill={col} />)}</g>;
};
// ---------------- interiors ----------------
const column: Renderer = (o, r) => {
  const p = o.p ?? {};
  const st = ARCH[p.style ?? 'hastina'] ?? ARCH.hastina;
  const H = p.h ?? 7, w = p.w ?? 0.7;
  const c = r.c, ow = sw(r);
  return (
    <g>
      <rect x={-w * 0.9} y={-0.5} width={w * 1.8} height={0.5} fill={c(st.wall2)} stroke={ow ? r.ink : 'none'} strokeWidth={ow} />
      <rect x={-w / 2} y={-H} width={w} height={H - 0.5} fill={c(st.wall)} stroke={ow ? r.ink : 'none'} strokeWidth={ow} />
      <rect x={w * 0.12} y={-H} width={w * 0.25} height={H - 0.5} fill={c(shade(st.wall, 0.12))} />
      {r.detail !== 'low' && [0.3, 0.62].map((k) => <rect key={k} x={-w * 0.55} y={-H * k - 0.12} width={w * 1.1} height={0.24} fill={c(st.trim)} />)}
      <path d={`M${-w * 1.1},${-H}L${-w * 0.5},${-H - 0.6}H${w * 0.5}L${w * 1.1},${-H}Z`} fill={c(st.trim)} stroke={ow ? r.ink : 'none'} strokeWidth={ow} />
    </g>
  );
};
const hallWall: Renderer = (o, r) => {
  const p = o.p ?? {};
  const st = ARCH[p.style ?? 'hastina'] ?? ARCH.hastina;
  const W = p.w ?? 40, H = p.h ?? 12;
  const c = r.c, ow = sw(r);
  const els: React.ReactNode[] = [<rect key="w" x={-W / 2} y={-H * 1.6} width={W} height={H * 1.6} fill={c(st.wall)} />];
  els.push(<rect key="dado" x={-W / 2} y={-1.2} width={W} height={1.2} fill={c(st.wall2)} />);
  const n = p.windows ?? 5;
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + (W * (i + 0.5)) / n, ww = (W / n) * 0.42, top = -H * 0.75;
    els.push(<path key={'win' + i} d={`M${f1(x - ww / 2)},${-H * 0.18}V${f1(top)}Q${f1(x)},${f1(top - ww * 0.9)} ${f1(x + ww / 2)},${f1(top)}V${-H * 0.18}Z`} fill={c(p.light ?? '#F3DFA8')} stroke={ow ? r.ink : 'none'} strokeWidth={ow} />);
    if (r.detail !== 'low') els.push(<path key={'jl' + i} d={`M${f1(x)},${-H * 0.18}V${f1(top - ww * 0.4)}M${f1(x - ww / 2)},${f1(top + 0.2)}H${f1(x + ww / 2)}`} stroke={c(st.trim)} strokeWidth={0.12} />);
  }
  els.push(<rect key="fr" x={-W / 2} y={-H} width={W} height={0.5} fill={c(st.trim)} />);
  if (p.curtain) for (let i = 0; i < n + 1; i++) {
    const x = -W / 2 + (W * i) / n;
    els.push(<path key={'cu' + i} d={`M${f1(x - 1.6)},${-H * 1.05}Q${f1(x)},${-H * 0.85} ${f1(x + 1.6)},${-H * 1.05}L${f1(x + 0.5)},${-H * 0.2}H${f1(x - 0.5)}Z`} fill={c(p.curtain)} opacity={0.95} />);
  }
  return <g>{els}</g>;
};
const throne: Renderer = (o, r) => {
  const s = o.s ?? 1;
  const st = ARCH[o.p?.style ?? 'hastina'] ?? ARCH.hastina;
  const c = r.c, ow = sw(r), gold = c(o.p?.gold ?? '#D9A93A'), cush = c(o.p?.cushion ?? '#8E1F24');
  return (
    <g>
      <rect x={-2.2 * s} y={-0.45 * s} width={4.4 * s} height={0.45 * s} fill={c(st.wall2)} stroke={ow ? r.ink : 'none'} strokeWidth={ow} />
      <rect x={-1.6 * s} y={-0.75 * s} width={3.2 * s} height={0.3 * s} fill={c(st.wall)} stroke={ow ? r.ink : 'none'} strokeWidth={ow} />
      <path d={`M${-0.75 * s},${-0.75 * s}V${-2.7 * s}Q0,${-3.4 * s} ${0.75 * s},${-2.7 * s}V${-0.75 * s}Z`} fill={gold} stroke={ow ? r.ink : 'none'} strokeWidth={ow} />
      <path d={`M${-0.55 * s},${-1.25 * s}V${-2.55 * s}Q0,${-3.05 * s} ${0.55 * s},${-2.55 * s}V${-1.25 * s}Z`} fill={cush} />
      <rect x={-0.85 * s} y={-1.25 * s} width={1.7 * s} height={0.5 * s} rx={0.1 * s} fill={cush} stroke={ow ? r.ink : 'none'} strokeWidth={ow} />
      {[-1, 1].map((k) => <g key={k}><rect x={k * 0.85 * s - 0.1 * s} y={-1.7 * s} width={0.2 * s} height={0.95 * s} fill={gold} /><circle cx={k * 0.85 * s} cy={-1.75 * s} r={0.16 * s} fill={gold} /></g>)}
      <path d={`M${-1.2 * s},${-3.3 * s}Q0,${-4.1 * s} ${1.2 * s},${-3.3 * s}`} fill="none" stroke={gold} strokeWidth={0.15 * s} />
    </g>
  );
};
const lamp: Renderer = (o, r) => {
  const s = o.s ?? 1;
  const fl = 0.85 + Math.sin(r.t * 9 + (o.seed ?? 0)) * 0.12;
  return (
    <g>
      <path d={`M0,0V${-1.4 * s}`} stroke={r.c('#8A6A2A')} strokeWidth={0.08 * s} />
      <path d={`M${-0.3 * s},${-1.4 * s}Q0,${-1.2 * s} ${0.3 * s},${-1.4 * s}Z`} fill={r.c('#C49A3A')} />
      <ellipse cx={0} cy={-1.58 * s} rx={0.08 * s} ry={0.2 * s * fl} fill="#FFC85A" />
      <circle cx={0} cy={-1.55 * s} r={0.45 * s} fill="#FFD98A" opacity={0.18} />
    </g>
  );
};
const ghat: Renderer = (o, r) => {
  const p = o.p ?? {};
  const W = p.w ?? 30, n = p.n ?? 5;
  const col = p.col ?? '#C8B48E';
  const els: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) els.push(<rect key={i} x={-W / 2} y={-(n - i) * 0.3} width={W} height={0.3} fill={r.c(i % 2 ? col : shade(col, 0.1))} stroke={sw(r) ? r.ink : 'none'} strokeWidth={sw(r) * 0.5} />);
  return <g>{els}</g>;
};
const boat: Renderer = (o, r) => {
  const s = o.s ?? 1;
  const bob = Math.sin(r.t * 1.6 + (o.seed ?? 0)) * 0.06 * s;
  return (
    <g transform={`translate(0,${bob})`}>
      <path d={`M${-3 * s},${-0.6 * s}Q0,${0.4 * s} ${3 * s},${-0.6 * s}L${2.5 * s},${-0.1 * s}Q0,${0.5 * s} ${-2.5 * s},${-0.1 * s}Z`} fill={r.c('#6B4A2A')} stroke={sw(r) ? r.ink : 'none'} strokeWidth={sw(r)} />
      <path d={`M${-1 * s},${-0.5 * s}Q0,${-1.6 * s} ${1 * s},${-0.5 * s}Z`} fill={r.c('#C8A26A')} />
    </g>
  );
};
const pavilion: Renderer = (o, r) => {
  const s = o.s ?? 1;
  const st = ARCH[o.p?.style ?? 'indra'] ?? ARCH.indra;
  const c = r.c, ow = sw(r);
  const W = 6 * s, H = 4 * s;
  return (
    <g>
      <rect x={-W / 2 - 0.4 * s} y={-0.5 * s} width={W + 0.8 * s} height={0.5 * s} fill={c(st.wall2)} stroke={ow ? r.ink : 'none'} strokeWidth={ow} />
      {[-1, -0.33, 0.33, 1].map((k) => <rect key={k} x={k * W / 2 - 0.2 * s} y={-H} width={0.4 * s} height={H - 0.5 * s} fill={c(st.wall)} stroke={ow ? r.ink : 'none'} strokeWidth={ow * 0.7} />)}
      <rect x={-W / 2 - 0.5 * s} y={-H - 0.4 * s} width={W + s} height={0.4 * s} fill={c(st.trim)} />
      <path d={`M${-W / 2 - 0.3 * s},${-H - 0.4 * s}C${-W / 2},${-H - 3.2 * s} ${W / 2},${-H - 3.2 * s} ${W / 2 + 0.3 * s},${-H - 0.4 * s}Z`} fill={c(st.roof)} stroke={ow ? r.ink : 'none'} strokeWidth={ow} />
      <circle cx={0} cy={-H - 2.75 * s} r={0.22 * s} fill={c(st.trim)} />
    </g>
  );
};
const temple: Renderer = (o, r) => {
  const s = o.s ?? 1;
  const st = ARCH[o.p?.style ?? 'hastina'] ?? ARCH.hastina;
  const c = r.c, ow = sw(r);
  return (
    <g>
      <rect x={-3 * s} y={-3 * s} width={6 * s} height={3 * s} fill={c(st.wall)} stroke={ow ? r.ink : 'none'} strokeWidth={ow} />
      <path d={`M${-2.6 * s},${-3 * s}Q${-2.4 * s},${-7 * s} ${-0.3 * s},${-9.5 * s}H${0.3 * s}Q${2.4 * s},${-7 * s} ${2.6 * s},${-3 * s}Z`} fill={c(st.roof)} stroke={ow ? r.ink : 'none'} strokeWidth={ow} />
      <circle cx={0} cy={-9.9 * s} r={0.45 * s} fill={c(st.trim)} />
      <rect x={-0.7 * s} y={-2.2 * s} width={1.4 * s} height={2.2 * s} fill={c(shade(st.wall2, 0.45))} />
    </g>
  );
};
const well: Renderer = (o, r) => {
  const s = o.s ?? 1;
  return <g><rect x={-0.9 * s} y={-0.8 * s} width={1.8 * s} height={0.8 * s} fill={r.c('#A88C62')} stroke={sw(r) ? r.ink : 'none'} strokeWidth={sw(r)} /><path d={`M${-0.8 * s},${-0.8 * s}V${-2 * s}H${0.8 * s}V${-0.8 * s}`} fill="none" stroke={r.c('#5A3E2A')} strokeWidth={0.1 * s} /></g>;
};
const haystack: Renderer = (o, r) => {
  const s = o.s ?? 1;
  return <path d={`M${-1.2 * s},0Q${-1.2 * s},${-2 * s} 0,${-2.4 * s}Q${1.2 * s},${-2 * s} ${1.2 * s},0Z`} fill={r.c('#C8A85A')} stroke={sw(r) ? r.ink : 'none'} strokeWidth={sw(r)} />;
};
const fence: Renderer = (o, r) => {
  const W = o.p?.w ?? 8;
  const els: React.ReactNode[] = [<path key="r" d={`M${-W / 2},-0.7H${W / 2}M${-W / 2},-0.35H${W / 2}`} stroke={r.c('#7A5A3A')} strokeWidth={0.08} />];
  for (let x = -W / 2; x <= W / 2; x += 1.2) els.push(<path key={x} d={`M${x},0V-0.95`} stroke={r.c('#6A4A2A')} strokeWidth={0.1} />);
  return <g>{els}</g>;
};
const lotus: Renderer = (o, r) => {
  const s = o.s ?? 1;
  return <g><ellipse cx={0} cy={0} rx={0.6 * s} ry={0.15 * s} fill={r.c('#3E6B3A')} /><path d={`M${-0.25 * s},${-0.05 * s}Q0,${-0.6 * s} ${0.25 * s},${-0.05 * s}Z`} fill={r.c('#F0A0B4')} /></g>;
};
const firePit: Renderer = (o, r) => {
  const s = o.s ?? 1;
  const f = Math.sin(r.t * 11 + (o.seed ?? 0)) * 0.1;
  return <g><ellipse cx={0} cy={0} rx={0.7 * s} ry={0.18 * s} fill={r.c('#5A4A3A')} /><path d={`M${-0.35 * s},0Q${-0.2 * s},${(-0.9 - f) * s} 0,${(-1.2 + f) * s}Q${0.2 * s},${(-0.9 + f) * s} ${0.35 * s},0Z`} fill="#F0A030" /><path d={`M${-0.15 * s},0Q0,${-0.7 * s} ${0.15 * s},0Z`} fill="#FFE08A" /></g>;
};


/** Pooja altar: two-tier stone pedestal, a carved shrine niche with a Shiva-linga on its base, a marigold
 *  garland swag, a kalash with mango leaves and coconut, two tall brass lamp stands (samai) with live
 *  flames, flowers, and a rangoli on the floor in front. p: { style, cloth } ; s scales (~1.8 m wide). */
const altar: Renderer = (o, r) => {
  const s = o.s ?? 1;
  const st = ARCH[o.p?.style ?? 'hastina'] ?? ARCH.hastina;
  const c = r.c, ow = sw(r), ink = ow ? r.ink : 'none';
  const gold = c('#D9A93A'), goldD = c('#A87A22'), cloth = c(o.p?.cloth ?? '#B3261E');
  const els: React.ReactNode[] = [];
  const P = (x: number, y: number) => `${f1(x * s)},${f1(y * s)}`;
  // rangoli on the floor (seen flattened)
  if (r.detail !== 'low') {
    els.push(<ellipse key="rg0" cx={0} cy={0.28 * s} rx={0.75 * s} ry={0.16 * s} fill={c('#F4E9D2')} />);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      els.push(<ellipse key={'rg' + i} cx={f1(Math.cos(a) * 0.5 * s)} cy={f1(0.28 * s + Math.sin(a) * 0.1 * s)} rx={0.11 * s} ry={0.035 * s} fill={c(i % 2 ? '#D9452B' : '#F29A1F')} />);
    }
    els.push(<ellipse key="rgc" cx={0} cy={0.28 * s} rx={0.2 * s} ry={0.045 * s} fill={c('#2F7A5A')} />);
  }
  // pedestal tiers with a draped cloth
  els.push(<rect key="t1" x={-0.95 * s} y={-0.32 * s} width={1.9 * s} height={0.32 * s} fill={c(st.wall2)} stroke={ink} strokeWidth={ow} />);
  els.push(<rect key="t2" x={-0.72 * s} y={-0.62 * s} width={1.44 * s} height={0.3 * s} fill={c(st.wall)} stroke={ink} strokeWidth={ow} />);
  els.push(<path key="cl" d={`M${P(-0.72, -0.62)}L${P(0.72, -0.62)}L${P(0.72, -0.44)}Q${P(0.36, -0.36)} ${P(0, -0.44)}Q${P(-0.36, -0.36)} ${P(-0.72, -0.44)}Z`} fill={cloth} stroke={ink} strokeWidth={ow} />);
  els.push(<path key="clb" d={`M${P(-0.72, -0.47)}Q${P(-0.36, -0.39)} ${P(0, -0.47)}Q${P(0.36, -0.39)} ${P(0.72, -0.47)}`} fill="none" stroke={gold} strokeWidth={0.025 * s} />);
  // shrine niche: pillars, cusped arch, dark interior
  els.push(<path key="nf" d={`M${P(-0.5, -0.62)}L${P(-0.5, -1.62)}Q${P(0, -2.3)} ${P(0.5, -1.62)}L${P(0.5, -0.62)}Z`} fill={c(st.wall)} stroke={ink} strokeWidth={ow} />);
  els.push(<path key="ni" d={`M${P(-0.36, -0.62)}L${P(-0.36, -1.62)}Q${P(0, -2.08)} ${P(0.36, -1.62)}L${P(0.36, -0.62)}Z`} fill={c('#3A2418')} stroke={gold} strokeWidth={0.03 * s} />);
  els.push(<path key="ns" d={`M${P(0, -2.3)}L${P(0, -2.5)}`} stroke={gold} strokeWidth={0.05 * s} />);
  els.push(<circle key="nk" cx={0} cy={-2.52 * s} r={0.06 * s} fill={gold} stroke={ink} strokeWidth={ow * 0.6} />);
  // linga on its yoni base, with tripundra and a flower
  els.push(<path key="yb" d={`M${P(-0.28, -0.62)}L${P(-0.24, -0.76)}L${P(0.34, -0.76)}L${P(0.4, -0.7)}L${P(0.28, -0.62)}Z`} fill={c('#4A4A52')} stroke={ink} strokeWidth={ow} />);
  els.push(<path key="lg" d={`M${P(-0.13, -0.76)}L${P(-0.13, -1.12)}Q${P(0, -1.3)} ${P(0.13, -1.12)}L${P(0.13, -0.76)}Z`} fill={c('#55555E')} stroke={ink} strokeWidth={ow} />);
  for (const k of [0, 1, 2]) els.push(<path key={'tp' + k} d={`M${P(-0.1, -1.02 - k * 0.04)}L${P(0.1, -1.02 - k * 0.04)}`} stroke={c('#F2ECE0')} strokeWidth={0.018 * s} />);
  els.push(<circle key="tpd" cx={0} cy={-1.07 * s} r={0.022 * s} fill={c('#C41E2A')} />);
  // marigold garland swag across the arch (bead chain)
  for (let i = 0; i <= 14; i++) {
    const u = i / 14, x = -0.46 + u * 0.92, y = -1.6 + Math.sin(u * Math.PI) * 0.28;
    els.push(<circle key={'gl' + i} cx={f1(x * s)} cy={f1(y * s)} r={0.045 * s} fill={c(i % 3 === 0 ? '#E0601E' : '#F29A1F')} stroke={ink} strokeWidth={ow * 0.4} />);
  }
  for (const x of [-0.46, 0.46]) for (let i = 1; i <= 5; i++) els.push(<circle key={'gd' + x + i} cx={f1(x * s)} cy={f1((-1.6 + i * 0.09) * s)} r={0.04 * s} fill={c(i % 2 ? '#F29A1F' : '#E0601E')} stroke={ink} strokeWidth={ow * 0.4} />);
  // kalash with mango leaves and coconut on the lower tier
  const kx = -0.55;
  els.push(<path key="ka" d={`M${P(kx - 0.08, -0.32)}Q${P(kx - 0.2, -0.44)} ${P(kx - 0.1, -0.54)}L${P(kx + 0.1, -0.54)}Q${P(kx + 0.2, -0.44)} ${P(kx + 0.08, -0.32)}Z`} fill={gold} stroke={ink} strokeWidth={ow} />);
  for (const a of [-50, -20, 20, 50]) els.push(<path key={'ml' + a} d={`M${P(kx, -0.56)}q${f1(Math.sin((a * Math.PI) / 180) * 0.16 * s)},${f1(-0.06 * s)} ${f1(Math.sin((a * Math.PI) / 180) * 0.22 * s)},${f1(0.02 * s)}`} fill={c('#3E7A3A')} stroke={ink} strokeWidth={ow * 0.6} />);
  els.push(<circle key="co" cx={f1(kx * s)} cy={-0.64 * s} r={0.08 * s} fill={c('#8A5A2E')} stroke={ink} strokeWidth={ow} />);
  // offering plate with fruit
  els.push(<ellipse key="pf" cx={0.55 * s} cy={-0.34 * s} rx={0.18 * s} ry={0.04 * s} fill={goldD} stroke={ink} strokeWidth={ow * 0.7} />);
  for (const [dx, col] of [[-0.07, '#E8B33A'], [0.06, '#C8402A'], [0, '#7AA83A']] as const) els.push(<circle key={'fr' + dx} cx={f1((0.55 + dx) * s)} cy={f1((-0.4 - (dx === 0 ? 0.05 : 0)) * s)} r={0.06 * s} fill={c(col)} stroke={ink} strokeWidth={ow * 0.6} />);
  // tall brass lamp stands (samai) either side, three flames each
  for (const x of [-1.2, 1.2]) {
    els.push(<path key={'ls' + x} d={`M${P(x - 0.16, 0)}L${P(x + 0.16, 0)}L${P(x + 0.05, -0.12)}L${P(x + 0.03, -1.1)}L${P(x - 0.03, -1.1)}L${P(x - 0.05, -0.12)}Z`} fill={gold} stroke={ink} strokeWidth={ow} />);
    els.push(<path key={'lb' + x} d={`M${P(x - 0.2, -1.1)}Q${P(x, -1.0)} ${P(x + 0.2, -1.1)}Z`} fill={goldD} stroke={ink} strokeWidth={ow} />);
    els.push(<path key={'lt' + x} d={`M${P(x, -1.12)}L${P(x, -1.34)}`} stroke={gold} strokeWidth={0.03 * s} />);
    els.push(<circle key={'lk' + x} cx={f1(x * s)} cy={-1.36 * s} r={0.035 * s} fill={gold} />);
    for (const dx of [-0.15, 0, 0.15]) els.push(flameEl([(x + dx) * s, -1.11 * s], 0.035 * s, r.t, (o.seed ?? 0) + x * 7 + dx * 31, r.ink, ow, `lf${x}${dx}`));
  }
  return <g>{els}</g>;
};

export const ELEMENTS: Record<string, Renderer> = {
  mountains, hills, treeline, tree, rock, grass, palace, cityscape, fortWall, hut, tent, banner, army, dust, column, hallWall, throne, lamp, ghat, boat, pavilion, temple, well, haystack, fence, lotus, firePit, altar,
};
/** approximate height in metres (for culling & LOD) */
export const elementHeight = (o: WorldObj) => {
  const s = o.s ?? 1, p = o.p ?? {};
  switch (o.kind) {
    case 'mountains': return p.h ?? 600; case 'hills': return p.h ?? 60; case 'treeline': return p.h ?? 14; case 'palace': return (p.h ?? 22) * 1.4; case 'cityscape': return (p.h ?? 30) * 1.5;
    case 'fortWall': return (p.h ?? 9) * 2.2 + 14; case 'tree': return 11 * s; case 'army': return 2.2; case 'banner': return (p.h ?? 7) * s; case 'hallWall': return (p.h ?? 12) * 1.6;
    case 'column': return p.h ?? 7; case 'temple': return 10 * s; case 'grass': return 0.6 * s; case 'rock': return 0.7 * s; case 'lotus': return 0.6 * s; case 'altar': return 2.6 * s; default: return 3 * s;
  }
};
/** approximate half-width in metres (for horizontal culling) */
export const elementHalfW = (o: WorldObj) => {
  const s = o.s ?? 1, p = o.p ?? {};
  switch (o.kind) {
    case 'mountains': return (p.w ?? 3000) / 2; case 'hills': return (p.w ?? 600) / 2; case 'treeline': return (p.w ?? 300) / 2; case 'palace': return (p.w ?? 60) / 2 + 3; case 'cityscape': return (p.w ?? 400) / 2;
    case 'fortWall': return (p.w ?? 200) / 2 + 4; case 'army': return ((p.cols ?? 30) * (p.gap ?? 1.3)) / 2 + 2; case 'hallWall': return (p.w ?? 40) / 2; case 'ghat': return (p.w ?? 30) / 2; case 'fence': return (p.w ?? 8) / 2;
    case 'tree': return 5 * s; default: return 4 * s;
  }
};
