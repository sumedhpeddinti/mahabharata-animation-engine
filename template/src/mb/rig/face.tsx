// Head, face, hair, facial hair, crowns and ear ornaments, built on a 3D head frame so every
// feature lands correctly in front, three-quarter, profile and back views.
import React from 'react';
import { V2, V3, v3, hull, smoothClosed, smoothOpen, clamp, f1, lerp } from '../core/math';
import { P, P2, Z } from './skeleton';
import { DrawCtx, Part } from './types';
import { GOLD, GEM, gemEl, lipColor, shadeW, lite, strand } from './style';
import { mix } from '../env/color';

type HP = { p: V2; z: number; nz: number };

export const headParts = (c: DrawCtx): Part[] => {
  const { j, v, def, costume, ex, ow, lod, ink } = c;
  const R = def.build.headR;
  const hf = j.headDir.f, hu = j.headDir.u, hl = j.headDir.l;
  const skin = def.skin;
  const parts: Part[] = [];
  const hc = j.headC;
  const hz = Z(v, hc);
  // head-local point (units of R) -> projected
  const pt = (f: number, u: number, l: number, scale = 1): HP => {
    const w: V3 = v3.add(hc, v3.add(v3.add(v3.mul(hf, f * R * scale), v3.mul(hu, u * R * scale)), v3.mul(hl, l * R * scale)));
    const q = P(v, w);
    const n = v3.norm(v3.add(v3.add(v3.mul(hf, f), v3.mul(hu, u)), v3.mul(hl, l)));
    return { p: [q[0], q[1]], z: q[2], nz: n[0] * v.s - n[2] * v.c };
  };
  const dirZ = (d: V3) => d[0] * v.s - d[2] * v.c; // z component of a body-local direction
  const facing = dirZ(hf); // +1 = face toward camera, -1 = away
  const c2 = P2(v, hc);
  const sideOf = (s: number) => dirZ(v3.mul(hl, s)); // + if that side's surface faces camera

  // ---- head shape: cranium circle + jaw points hull ----
  const jawT: Record<string, [number, number, number][]> = {
    oval: [[0.62, -1.06, 0], [0.02, -0.7, 0.74], [0.02, -0.7, -0.74], [0.64, -0.62, 0.6], [0.64, -0.62, -0.6]],
    square: [[0.6, -1.07, 0.22], [0.6, -1.07, -0.22], [0.02, -0.84, 0.8], [0.02, -0.84, -0.8], [0.6, -0.7, 0.66], [0.6, -0.7, -0.66]],
    heavy: [[0.62, -1.12, 0.26], [0.62, -1.12, -0.26], [0.06, -0.92, 0.86], [0.06, -0.92, -0.86], [0.6, -0.72, 0.72], [0.6, -0.72, -0.72]],
    pointed: [[0.68, -1.12, 0], [-0.08, -0.62, 0.7], [-0.08, -0.62, -0.7], [0.62, -0.6, 0.52], [0.62, -0.6, -0.52]],
    soft: [[0.6, -1.0, 0], [0.0, -0.62, 0.72], [0.0, -0.62, -0.72], [0.62, -0.6, 0.62], [0.62, -0.6, -0.62]],
    gaunt: [[0.64, -1.1, 0], [0.0, -0.76, 0.66], [0.0, -0.76, -0.66], [0.68, -0.6, 0.48], [0.68, -0.6, -0.48]],
  };
  const jaw = jawT[def.face.jaw] ?? jawT.oval;
  const ring: V2[] = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    ring.push([c2[0] + Math.cos(a) * R, c2[1] + Math.sin(a) * R]);
  }
  const jawP = jaw.map(([f, u, l]) => pt(f, u, l).p);
  const headPath = smoothClosed(hull([...ring, ...jawP]), 0.45);
  const strokeW = ow;

  // ---- neck (behind head) ----
  const nb = P2(v, j.neck);
  const nt = P2(v, v3.add(hc, v3.mul(hu, -0.55 * R)));
  const nr = def.build.neck;
  parts.push({
    key: 'neck', z: hz - 0.6,
    el: <path d={`M${f1(nb[0] - nr)},${f1(nb[1])}L${f1(nt[0] - nr * 0.92)},${f1(nt[1])}L${f1(nt[0] + nr * 0.92)},${f1(nt[1])}L${f1(nb[0] + nr)},${f1(nb[1])}Z`} fill={skin.base} stroke={ink} strokeWidth={strokeW} strokeLinejoin="round" />,
  });

  const hair = def.hair;
  // ---- back hair mass (long hair, buns) ----
  const backHair: React.ReactNode[] = [];
  let backZ = hz - 2;
  if (lod !== 'tiny' && ['shoulderWavy', 'long', 'jata', 'curls'].includes(hair.style) && hair.length > 0.05) {
    const L = hair.length;
    const sw = c.sway * 0.12;
    const pts3: [number, number, number][] = [
      [-0.15, 0.55, 1.02], [-0.15, 0.55, -1.02], [-0.55, -0.2, 1.0], [-0.55, -0.2, -1.0],
      [-0.72 - sw, -0.9 - L * 1.6, 0.78], [-0.72 - sw, -0.9 - L * 1.6, -0.78], [-0.85 - sw * 1.4, -1.0 - L * 2.2, 0.3], [-0.85 - sw * 1.4, -1.0 - L * 2.2, -0.3],
      [-0.8, 0.6, 0], [-0.4, 1.0, 0],
    ];
    const hp = pts3.map(([f, u, l]) => pt(f, u, l, 1 + hair.volume * 0.08));
    backZ = hp.reduce((s, q) => s + q.z, 0) / hp.length;
    const hh = hull(hp.map((q) => q.p));
    backHair.push(<path key="bh" d={smoothClosed(hh, 0.5)} fill={hair.color} stroke={ink} strokeWidth={strokeW} strokeLinejoin="round" />);
    if (lod === 'full') {
      // a few flowing strand lines for texture (cheap, no filters)
      for (const l of [-0.45, 0, 0.45]) {
        const a = pt(-0.6, -0.3, l).p, b = pt(-0.78 - sw, -0.7 - L * 1.5, l * 1.1).p, m = pt(-0.75, -0.55 - L * 0.6, l * 0.9 + 0.08).p;
        backHair.push(<path key={'s' + l} d={smoothOpen([a, m, b])} fill="none" stroke={hair.shade ?? '#0006'} strokeWidth={strokeW * 0.8} strokeLinecap="round" />);
      }
    }
  }
  if (hair.style === 'braid' && lod !== 'tiny') {
    const L = hair.length;
    const segs = 6;
    const br: React.ReactNode[] = [];
    let zsum = 0;
    for (let i = 0; i < segs; i++) {
      const u = -0.55 - (i / segs) * (1.2 + L * 3.2);
      const q = pt(-0.98 - i * 0.05 - c.sway * 0.05 * i, u, Math.sin(i * 1.7) * 0.05);
      zsum += q.z;
      br.push(<ellipse key={'b' + i} cx={q.p[0]} cy={q.p[1]} rx={R * 0.2} ry={R * 0.27} fill={hair.color} stroke={ink} strokeWidth={strokeW * 0.8} />);
    }
    backZ = zsum / segs;
    backHair.push(...br);
  }
  if (backHair.length) parts.push({ key: 'hairBack', z: backZ, el: <g>{backHair}</g> });

  // ---- bun / top-knot / jata crown of hair ----
  if (['bun', 'topKnot', 'jata'].includes(hair.style) && lod !== 'tiny') {
    const pos = hair.style === 'bun' ? pt(-0.82, 0.25, 0) : pt(-0.1, 1.02, 0);
    const r = R * (hair.style === 'jata' ? 0.55 : hair.style === 'bun' ? 0.42 : 0.36);
    parts.push({
      key: 'bun', z: pos.z < hz ? hz - 0.3 : hz + 0.35,
      el: (
        <g>
          <ellipse cx={pos.p[0]} cy={pos.p[1] - (hair.style === 'bun' ? 0 : r * 0.35)} rx={r} ry={r * (hair.style === 'jata' ? 1.05 : 0.85)} fill={hair.color} stroke={ink} strokeWidth={strokeW} />
          {lod === 'full' && hair.style === 'jata' && <path d={`M${f1(pos.p[0] - r * 0.6)},${f1(pos.p[1] - r * 0.4)}q${f1(r * 0.6)},${f1(-r * 0.5)} ${f1(r * 1.2)},0`} fill="none" stroke={hair.shade ?? '#0005'} strokeWidth={strokeW * 0.8} />}
        </g>
      ),
    });
  }

  // ---- head fill + ears + face ----
  const face: React.ReactNode[] = [];
  face.push(<path key="head" d={headPath} fill={skin.base} stroke={ink} strokeWidth={strokeW} strokeLinejoin="round" />);
  if (lod === 'full' || lod === 'mid') {
    // selective cel shade on the far/lower side of the face
    const sh = [pt(0.05, -0.2, -0.95 * Math.sign(v.c || 1)), pt(0.2, -0.8, -0.7 * Math.sign(v.c || 1)), pt(-0.5, -0.6, -0.6 * Math.sign(v.c || 1)), pt(-0.7, 0.2, -0.7 * Math.sign(v.c || 1))]
      .filter((q) => q.nz > -0.3).map((q) => q.p);
    if (sh.length >= 3) face.push(<path key="shade" d={smoothClosed(hull(sh), 0.5)} fill={skin.shade} opacity={0.8} />);
  }
  // ears: sculpted shell with an inner fold line
  for (const s of [1, -1]) {
    const vis = sideOf(s);
    if (vis > -0.05 && lod !== 'tiny') {
      const E = (f: number, u: number) => pt(f, u, s * 0.97).p;
      const shell = [E(0.04, 0.2), E(-0.14, 0.2), E(-0.24, 0.02), E(-0.2, -0.18), E(-0.08, -0.3), E(0.04, -0.25), E(0.08, -0.08), E(0.09, 0.1)];
      face.push(<path key={'ear' + s} d={smoothClosed(shell, 0.4)} fill={skin.base} stroke={ink} strokeWidth={strokeW * 0.85} strokeLinejoin="round" />);
      if (lod === 'full' && vis > 0.25) face.push(<path key={'earI' + s} d={smoothOpen([E(0.0, 0.12), E(-0.1, 0.03), E(-0.08, -0.15), E(0.0, -0.2)])} fill="none" stroke={shadeW(skin.base, 0.45)} strokeWidth={strokeW * 0.5} strokeLinecap="round" />);
    }
  }

  if (lod === 'full' || lod === 'mid') {
    const F = def.face;
    const full = lod === 'full';
    // ----- eyes: almond white, clipped iris + pupil + glint, kohl liner wedge with a wing, crease, lower lid -----
    const lidOpen = c.blink ? 0 : ex.lid;
    const upDir = P2(v, v3.add(hc, hu));
    const ang = Math.atan2(upDir[1] - c2[1], upDir[0] - c2[0]) + Math.PI / 2; // eye axis angle
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const upV: V2 = [upDir[0] - c2[0], upDir[1] - c2[1]];
    const upL = Math.hypot(upV[0], upV[1]) || 1;
    const upN: V2 = [upV[0] / upL, upV[1] / upL];
    const fsign = Math.sign(P2(v, v3.add(hc, hf))[0] - c2[0]) || 1;
    const female = def.archetype.startsWith('female');
    const eyeW = R * (F.eye === 'large' ? 0.42 : F.eye === 'narrow' ? 0.36 : F.eye === 'round' ? 0.36 : 0.38);
    const eyeHb = R * (F.eye === 'large' ? 0.165 : F.eye === 'narrow' ? 0.11 : F.eye === 'round' ? 0.16 : F.eye === 'heavyLid' ? 0.12 : 0.14);
    const mid0 = pt(0.95, 0.02, 0).p;
    const lineC = '#1A0D0B';
    for (const s of [1, -1]) {
      const e = pt(0.84, 0.03, s * F.eyeGap * 1.06);
      const nrm = clamp(dirZ(v3.norm(v3.add(v3.mul(hf, 0.86), v3.mul(hl, s * 0.5)))) * 1.25, -1, 1);
      if (nrm < -0.02) continue;
      const fs = clamp(nrm, 0.28, 1);
      const w = eyeW * fs, h = eyeHb * clamp(lidOpen, 0, 1.4) * (1 - ex.squint * 0.35);
      const tr = (x: number, y: number): V2 => [e.p[0] + x * cosA - y * sinA, e.p[1] + x * sinA + y * cosA];
      const dA = Math.hypot(tr(w / 2, 0)[0] - mid0[0], tr(w / 2, 0)[1] - mid0[1]), dB = Math.hypot(tr(-w / 2, 0)[0] - mid0[0], tr(-w / 2, 0)[1] - mid0[1]);
      const o = dA >= dB ? 1 : -1; // outer corner direction in eye-local x
      const xo = (o * w) / 2, xi = (-o * w) / 2, dx = xo - xi;
      const P_ = (x: number, y: number) => { const q = tr(x, y); return `${f1(q[0])},${f1(q[1])}`; };
      const wing = (female ? 0.3 : 0.16) * w;
      if (h < R * 0.025) {
        // closed lid: a single bold curved lash line
        face.push(<path key={'eyeC' + s} d={`M${P_(xi, 0)}Q${P_(xi + dx * 0.5, h * 2 + R * 0.04)} ${P_(xo, 0)}`} fill="none" stroke={lineC} strokeWidth={strokeW * 1.3} strokeLinecap="round" />);
        if (full) face.push(<path key={'eyeCr' + s} d={`M${P_(xi + dx * 0.15, -R * 0.06)}Q${P_(xi + dx * 0.5, -R * 0.1)} ${P_(xo - dx * 0.1, -R * 0.05)}`} fill="none" stroke={shadeW(skin.base, 0.4)} strokeWidth={strokeW * 0.5} strokeLinecap="round" />);
      } else {
        const lowK = 0.9 - ex.squint * 0.45;
        const upper = `M${P_(xi, 0)}C${P_(xi + dx * 0.22, -h * 1.45)} ${P_(xi + dx * 0.68, -h * 1.42)} ${P_(xo, -h * 0.12)}`;
        const shape = `${upper}C${P_(xo - dx * 0.22, h * lowK)} ${P_(xi + dx * 0.3, h * lowK)} ${P_(xi, 0)}Z`;
        const cid = `${c.uid}e${s > 0 ? 'r' : 'l'}`.replace(/[^a-zA-Z0-9]/g, '');
        // crease above the lid (skin shade)
        if (full) face.push(<path key={'cr' + s} d={`M${P_(xi + dx * 0.08, -h * 1.15)}C${P_(xi + dx * 0.3, -h * 2.35)} ${P_(xi + dx * 0.72, -h * 2.3)} ${P_(xo + o * wing * 0.25, -h * 0.9)}`} fill="none" stroke={shadeW(skin.base, 0.42)} strokeWidth={strokeW * 0.5} strokeLinecap="round" />);
        face.push(<path key={'eyeW' + s} d={shape} fill="#FFF9EC" />);
        const ir = Math.min(h * 1.08, w * 0.3);
        const gx = (ex.gaze[0] * fsign * o * 0.22 + (1 - fs) * 0.3 * fsign * o) * w * (fsign * o > 0 ? 1 : 1);
        const gy = ex.gaze[1] * h * 0.35;
        const ic = tr(xi + dx * 0.5 + (ex.gaze[0] * fsign * 0.22 + (1 - fs) * 0.3 * fsign) * w, -h * 0.12 + gy);
        void gx;
        const irisEls = (
          <g key={'ir' + s} clipPath={full ? `url(#${cid})` : undefined}>
            <circle cx={f1(ic[0])} cy={f1(ic[1])} r={ir.toFixed(2)} fill={F.eyeColor ?? '#3A2216'} />
            <circle cx={f1(ic[0])} cy={f1(ic[1])} r={(ir * 0.52).toFixed(2)} fill="#120808" />
            {full && <path d={upper + `C${P_(xi + dx * 0.68, -h * 0.75)} ${P_(xi + dx * 0.22, -h * 0.78)} ${P_(xi, 0)}Z`} fill="#5B3A44" opacity={0.25} />}
            {full && <circle cx={f1(ic[0] + ir * 0.32 * o)} cy={f1(ic[1] - ir * 0.38)} r={(ir * 0.28).toFixed(2)} fill="#FFFFFF" />}
          </g>
        );
        if (full) face.push(<clipPath key={'cp' + s} id={cid}><path d={shape} /></clipPath>);
        face.push(irisEls);
        // kohl liner: a filled wedge along the upper lid, thickening outward, ending in a wing
        const t = h * (female ? 0.55 : 0.42) + R * 0.012;
        face.push(<path key={'kohl' + s} d={`${upper}L${P_(xo + o * wing, -h * 0.55 - t * 0.6)}L${P_(xo - o * w * 0.04, -h * 0.12 - t)}C${P_(xi + dx * 0.68, -h * 1.42 - t)} ${P_(xi + dx * 0.22, -h * 1.45 - t * 0.6)} ${P_(xi - o * w * 0.03, -t * 0.25)}Z`} fill={lineC} stroke={lineC} strokeWidth={strokeW * 0.35} strokeLinejoin="round" />);
        // lower lid line (outer two-thirds; kohl for women)
        face.push(<path key={'low' + s} d={`M${P_(xo, -h * 0.12)}C${P_(xo - dx * 0.22, h * lowK)} ${P_(xi + dx * 0.4, h * lowK)} ${P_(xi + dx * 0.18, h * 0.45)}`} fill="none" stroke={lineC} strokeWidth={strokeW * (female ? 0.75 : 0.5)} strokeLinecap="round" />);
        if (full && ex.tear > 0.05) {
          const tp = tr(xi + dx * 0.35, h * 1.3);
          face.push(<path key={'tear' + s} d={`M${f1(tp[0])},${f1(tp[1])}q${f1(-R * 0.05)},${f1(R * 0.18)} 0,${f1(R * 0.26 * ex.tear)}q${f1(R * 0.07)},${f1(-R * 0.06)} 0,${f1(-R * 0.26 * ex.tear)}`} fill="#D8F0F4" stroke="#7FB6C4" strokeWidth={strokeW * 0.4} opacity={0.95} />);
        }
      }
      // ----- brows: filled tapered shapes (thick at the inner end, fine tip outside) -----
      const inner = pt(0.93, 0.29 + ex.browUp * 0.09 + ex.brow * 0.07 - Math.max(0, -ex.brow) * 0.05 - F.browTilt * 0.004, s * F.eyeGap * 0.42);
      const outer = pt(0.76, 0.3 + ex.browUp * 0.07 - ex.brow * 0.02 + F.browTilt * 0.003, s * F.eyeGap * 1.62);
      const mid = pt(0.88, 0.39 + ex.browUp * 0.1, s * F.eyeGap * 1.02);
      const th = R * 0.045 * F.brow * clamp(fs, 0.6, 1);
      const off = (q: V2, k: number): V2 => [q[0] - upN[0] * k, q[1] - upN[1] * k];
      const browC = def.hair.facialColor ?? (def.face.ageLines && def.face.ageLines > 0.4 ? def.hair.color : '#1F1210');
      face.push(<path key={'brow' + s} d={smoothClosed([inner.p, off(mid.p, -th * 0.15), outer.p, off(mid.p, th * 1.05), off(inner.p, th * 0.95)], 0.35)} fill={browC} stroke={browC} strokeWidth={strokeW * 0.25} strokeLinejoin="round" />);
    }
    // ----- nose -----
    const nl = F.noseLen;
    const noseT: Record<string, [number, number, number][]> = {
      straight: [[0.96, 0.12, 0], [1.06 + 0.1 * (nl - 1), -0.24 * nl, 0], [0.97, -0.33 * nl, 0]],
      aquiline: [[0.96, 0.12, 0], [1.05, -0.02, 0], [1.1 + 0.1 * (nl - 1), -0.26 * nl, 0], [0.97, -0.34 * nl, 0]],
      button: [[0.96, 0.05, 0], [1.03, -0.22, 0], [0.97, -0.3, 0]],
      broad: [[0.96, 0.1, 0], [1.07, -0.24 * nl, 0], [0.97, -0.34 * nl, 0]],
      long: [[0.96, 0.14, 0], [1.08, -0.32 * nl, 0], [0.97, -0.4 * nl, 0]],
    };
    const np = (noseT[F.nose] ?? noseT.straight).map(([f, u, l]) => pt(f, u, l).p);
    if (facing > -0.3) {
      face.push(<path key="noseF" d={'M' + np.map((q) => `${f1(q[0])},${f1(q[1])}`).join('L') + 'Z'} fill={skin.base} />);
      const np2 = facing > 0.7 ? np.slice(-2).map((q, i) => (i === 0 ? ([lerp(np[0][0], q[0], 0.55), lerp(np[0][1], q[1], 0.55)] as V2) : q)) : np;
      face.push(<path key="noseL" d={smoothOpen(facing > 0.7 ? [np2[0], np[np.length - 2], np[np.length - 1]] : np, 0.3)} fill="none" stroke={ink} strokeWidth={strokeW * 0.85} strokeLinecap="round" strokeLinejoin="round" opacity={facing > 0.7 ? 0.8 : 1} />);
      if (full && facing > 0.45) {
        for (const s of [1, -1]) {
          const w = pt(0.94, -0.3 * nl, s * (F.nose === 'broad' ? 0.17 : 0.12));
          face.push(<circle key={'nos' + s} cx={w.p[0]} cy={w.p[1]} r={R * 0.03} fill={ink} opacity={0.55} />);
        }
      }
    }
    // ----- cheeks -----
    if (full && ex.blush > 0.05) {
      for (const s of [1, -1]) {
        const q = pt(0.72, -0.35, s * 0.5);
        if (q.nz > 0) face.push(<ellipse key={'blush' + s} cx={q.p[0]} cy={q.p[1]} rx={R * 0.17} ry={R * 0.09} fill="#D9705A" opacity={0.22 * ex.blush} />);
      }
    }
    if (full && F.ageLines) {
      for (const k of [0.5, 0.6]) {
        const a = pt(0.86, k, 0.32), b = pt(0.86, k, -0.32), m = pt(0.92, k + 0.03, 0);
        if (facing > 0) face.push(<path key={'age' + k} d={smoothOpen([a.p, m.p, b.p])} fill="none" stroke={ink} strokeWidth={strokeW * 0.45} opacity={0.35 * F.ageLines} />);
      }
    }
    // ----- tilak / forehead marks -----
    if (full && F.tilak && F.tilak !== 'none' && facing > 0.1) {
      if (F.tilak === 'dot') {
        const q = pt(0.97, 0.24, 0);
        face.push(<circle key="tilak" cx={q.p[0]} cy={q.p[1]} r={R * 0.05} fill="#B02A1E" />);
      } else if (F.tilak === 'urdhva') {
        const a = pt(0.97, 0.2, 0), b = pt(0.9, 0.6, 0);
        face.push(<path key="tilak" d={`M${f1(a.p[0])},${f1(a.p[1])}L${f1(b.p[0])},${f1(b.p[1])}`} stroke="#C8501E" strokeWidth={R * 0.07} strokeLinecap="round" />);
      } else {
        for (const k of [0.42, 0.5, 0.58]) {
          const a = pt(0.9, k, 0.32), b = pt(0.9, k, -0.32), m = pt(0.96, k, 0);
          face.push(<path key={'tri' + k} d={smoothOpen([a.p, m.p, b.p])} fill="none" stroke="#EDE6D6" strokeWidth={R * 0.035} />);
        }
      }
    }
  }
  parts.push({ key: 'head', z: hz, el: <g>{face}</g> });

  // ---- facial hair ----
  const fh = def.hair.facial;
  if (fh !== 'none' && lod !== 'tiny') {
    const col = def.hair.facialColor ?? def.hair.color;
    const fx: React.ReactNode[] = [];
    if (fh === 'beard' || fh === 'longBeard' || fh === 'goatee' || fh === 'stubble') {
      const len = fh === 'longBeard' ? 2.1 : fh === 'beard' ? 1.35 : 1.2;
      const wide = fh === 'goatee' ? 0.4 : 1;
      const pp: [number, number, number][] = [
        [0.62, -0.42, 0.58 * wide], [0.62, -0.42, -0.58 * wide], [-0.06, -0.15, 0.86 * wide], [-0.06, -0.15, -0.86 * wide],
        [-0.02, -0.7, 0.78 * wide], [-0.02, -0.7, -0.78 * wide], [0.45, -len + 0.1, 0.38 * wide], [0.45, -len + 0.1, -0.38 * wide], [0.66, -len, 0],
      ];
      if (fh === 'goatee') pp.splice(2, 4);
      const bp = pp.map(([f, u, l]) => pt(f, u, l));
      const vis = bp.filter((q) => q.nz > -0.65);
      if (vis.length >= 3 && facing > -0.75) {
        fx.push(<path key="beard" d={smoothClosed(hull(vis.map((q) => q.p)), 0.5)} fill={col} stroke={ink} strokeWidth={strokeW} opacity={fh === 'stubble' ? 0.35 : 1} strokeLinejoin="round" />);
        if (lod === 'full' && fh !== 'stubble') {
          for (const l of [-0.3, 0, 0.3]) {
            const a = pt(0.6, -0.9, l).p, b = pt(0.6, -len + 0.25, l * 0.8).p;
            fx.push(<path key={'bs' + l} d={`M${f1(a[0])},${f1(a[1])}L${f1(b[0])},${f1(b[1])}`} stroke={def.hair.shade ?? '#0004'} strokeWidth={strokeW * 0.6} />);
          }
          // mouth opening area inside beard
        }
      }
    }
    if ((fh === 'mustache' || fh === 'beard' || fh === 'longBeard' || fh === 'goatee') && facing > -0.35) {
      const a = pt(0.86, -0.5, 0.42), m1 = pt(1.0, -0.4, 0.18), m = pt(1.02, -0.38, 0), m2 = pt(1.0, -0.4, -0.18), b = pt(0.86, -0.5, -0.42);
      fx.push(<path key="must" d={smoothOpen([a.p, m1.p, m.p, m2.p, b.p])} fill="none" stroke={col} strokeWidth={R * 0.11} strokeLinecap="round" />);
    }
    parts.push({ key: 'facial', z: facing > -0.4 ? hz + 0.2 : hz - 0.4, el: <g>{fx}</g> });
  }

  // ---- mouth (always over the beard): coloured lips with a cupid's bow, dark parting line ----
  if ((lod === 'full' || lod === 'mid') && facing > -0.3) {
    const F = def.face;
    const female = def.archetype.startsWith('female');
    const op = clamp(ex.open + c.mouth, 0, 1);
    const mw = F.mouthW * ex.wide;
    const sm = ex.smile;
    const lipC = mix(lipColor(skin.base, female), def.skin.lip, 0.35);
    const cy = -0.57;
    const L = pt(0.83, cy + sm * 0.07, mw), Rr = pt(0.83, cy + sm * 0.07, -mw);
    const midL = pt(0.97, cy - sm * 0.02, 0);
    const uh = 0.065 + F.lip * 0.04, lh = 0.085 + F.lip * 0.07;
    const pk1 = pt(0.96, cy + uh, mw * 0.32), pk2 = pt(0.96, cy + uh, -mw * 0.32), dip = pt(0.98, cy + uh * 0.65, 0);
    const lowB = pt(0.95, cy - lh - op * 0.22, 0);
    const Q = (q: HP) => `${f1(q.p[0])},${f1(q.p[1])}`;
    const m: React.ReactNode[] = [];
    if (op > 0.06) {
      const top = pt(0.96, cy + 0.01, 0), bot = pt(0.95, cy - 0.04 - op * 0.22, 0);
      m.push(<path key="mo" d={`M${Q(L)}Q${Q(top)} ${Q(Rr)}Q${Q(bot)} ${Q(L)}Z`} fill="#4A1218" stroke={ink} strokeWidth={strokeW * 0.6} strokeLinejoin="round" />);
      if (op > 0.25 && lod === 'full') m.push(<path key="teeth" d={`M${f1(lerp(L.p[0], Rr.p[0], 0.22))},${f1(lerp(L.p[1], Rr.p[1], 0.22))}Q${Q(top)} ${f1(lerp(L.p[0], Rr.p[0], 0.78))},${f1(lerp(L.p[1], Rr.p[1], 0.78))}`} fill="none" stroke="#FFF8EA" strokeWidth={R * 0.05} />);
      m.push(<path key="ul" d={`M${Q(L)}Q${Q(pk1)} ${Q(dip)}Q${Q(pk2)} ${Q(Rr)}Q${Q(top)} ${Q(L)}Z`} fill={lipC} />);
      m.push(<path key="ll" d={`M${Q(L)}Q${Q(bot)} ${Q(Rr)}Q${Q(lowB)} ${Q(L)}Z`} fill={lipC} />);
    } else {
      if (lod === 'full' || female) {
        m.push(<path key="ul" d={`M${Q(L)}Q${Q(pk1)} ${Q(dip)}Q${Q(pk2)} ${Q(Rr)}Q${Q(midL)} ${Q(L)}Z`} fill={lipC} />);
        m.push(<path key="ll" d={`M${Q(L)}Q${Q(midL)} ${Q(Rr)}Q${Q(lowB)} ${Q(L)}Z`} fill={lite(lipC, 0.08)} />);
      }
      m.push(<path key="ml" d={`M${Q(L)}Q${f1(midL.p[0])},${f1(midL.p[1] + R * 0.05 * sm)} ${Q(Rr)}`} fill="none" stroke={ink} strokeWidth={strokeW * 0.65} strokeLinecap="round" />);
      if (lod === 'full' && Math.abs(sm) > 0.3) for (const q of [L, Rr]) m.push(<circle key={'dim' + q.p[0]} cx={f1(q.p[0])} cy={f1(q.p[1])} r={R * 0.018} fill={ink} opacity={0.6} />);
    }
    parts.push({ key: 'mouth', z: hz + 0.3, el: <g>{m}</g> });
  }

  // ---- hair cap (front hairline traced on the sphere, arc over the top) ----
  if (hair.style !== 'bald') {
    const female = def.archetype.startsWith('female');
    const front = hair.style === 'cropped' ? 0.5 : female ? 0.36 : 0.42;
    const N = 36;
    const line: { q: HP; th: number }[] = [];
    for (let i = 0; i < N; i++) {
      const th = (i / N) * Math.PI * 2; // 0 = front
      const a = Math.abs(((th + Math.PI) % (Math.PI * 2)) - Math.PI); // 0..PI from front
      // hairline elevation profile: forehead -> temples -> above ears -> nape
      let e = a < 0.5 ? front : a < 1.2 ? lerp(front, 0.16, (a - 0.5) / 0.7) : a < 1.75 ? lerp(0.16, 0.12, (a - 1.2) / 0.55) : lerp(0.12, -0.5, (a - 1.75) / (Math.PI - 1.75));
      if (female && a < 0.25) e -= 0.06 * (1 - a / 0.25); // soft centre-parted hairline
      const ce = Math.sqrt(1 - e * e);
      const f = Math.cos(th) * ce, l = Math.sin(th) * ce;
      line.push({ q: pt(f, e, l, 1.03), th });
    }
    const vis = line.map((x) => x.q.nz >= 0);
    const anyVis = vis.some(Boolean), allVis = vis.every(Boolean);
    const vol = 1.04 + hair.volume * 0.12;
    const top = P2(v, v3.add(hc, v3.mul(hu, R)));
    const topAng = Math.atan2(top[1] - c2[1], top[0] - c2[0]);
    let d = '';
    if (!anyVis) {
      d = `M${f1(c2[0] + R * vol)},${f1(c2[1])}A${f1(R * vol)},${f1(R * vol)} 0 1 0 ${f1(c2[0] - R * vol)},${f1(c2[1])}A${f1(R * vol)},${f1(R * vol)} 0 1 0 ${f1(c2[0] + R * vol)},${f1(c2[1])}Z`;
    } else if (!allVis) {
      // rotate so the run of visible points is contiguous
      let start = vis.findIndex((x, i) => x && !vis[(i - 1 + N) % N]);
      const run: V2[] = [];
      for (let k = 0; k < N; k++) {
        const i = (start + k) % N;
        if (!vis[i]) break;
        run.push(line[i].q.p);
      }
      const a0 = Math.atan2(run[run.length - 1][1] - c2[1], run[run.length - 1][0] - c2[0]);
      const a1 = Math.atan2(run[0][1] - c2[1], run[0][0] - c2[0]);
      // sweep from a0 to a1 in the direction that passes the top
      const norm = (x: number) => ((x % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const ccw = norm(a1 - a0); // positive sweep length
      const topIn = norm(topAng - a0) <= ccw;
      const sweep = topIn ? ccw : -(Math.PI * 2 - ccw);
      const arc: V2[] = [];
      for (let k = 1; k < 14; k++) {
        const a = a0 + (sweep * k) / 14;
        arc.push([c2[0] + Math.cos(a) * R * vol, c2[1] + Math.sin(a) * R * vol]);
      }
      const all = [...run, ...arc];
      d = smoothClosed(all, 0.35);
    }
    if (d) {
      const capZ = facing < -0.2 ? hz + 0.4 : hz + 0.25;
      const capEls: React.ReactNode[] = [<path key="cap" d={d} fill={hair.color} stroke={ink} strokeWidth={strokeW} strokeLinejoin="round" />];
      if (lod === 'full' && female && facing > 0.3) {
        const a = pt(0.9, 0.42, 0).p, b = pt(0.3, 0.98, 0).p;
        capEls.push(<path key="part" d={`M${f1(a[0])},${f1(a[1])}L${f1(b[0])},${f1(b[1])}`} stroke="#B3261E" strokeWidth={R * 0.05} strokeLinecap="round" />);
      }
      if (lod === 'full' && hair.style === 'curls') {
        for (const [f, u, l] of [[0.6, 0.7, 0.4], [0.6, 0.7, -0.4], [0.2, 0.95, 0], [0.75, 0.45, 0]] as const) {
          const q = pt(f, u, l, 1.05);
          if (q.nz > 0.1) capEls.push(<circle key={`cu${f}${l}`} cx={q.p[0]} cy={q.p[1]} r={R * 0.16} fill="none" stroke={hair.shade ?? '#0005'} strokeWidth={strokeW * 0.7} />);
        }
      }
      parts.push({ key: 'hairCap', z: capZ, el: <g>{capEls}</g> });
    }
  }

  // ---- headwear ----
  const cr = costume.crown;
  if (cr && cr.type !== 'none' && lod !== 'tiny') {
    const ring = (e: number, rad: number, n = 20) => {
      const out: HP[] = [];
      for (let i = 0; i < n; i++) {
        const th = (i / n) * Math.PI * 2;
        out.push(pt(Math.cos(th) * rad, e, Math.sin(th) * rad));
      }
      return out;
    };
    const els: React.ReactNode[] = [];
    const gem = cr.gem ?? '#B3261E';
    const crownInk = ink;
    // visible front half of a ring, as a filled band between two elevations (jewelled headband)
    const bandPts = (e0: number, e1: number, rad0: number, rad1: number, n = 30) => {
      const lo: V2[] = [], hi: V2[] = [];
      let vis = 0;
      for (let i = 0; i <= n; i++) {
        const th = Math.PI + (i / n) * Math.PI * 2; // start at the back so the visible front arc is contiguous
        const a = pt(Math.cos(th) * rad0, e0, Math.sin(th) * rad0, 1.02), b = pt(Math.cos(th) * rad1, e1, Math.sin(th) * rad1, 1.02);
        if (a.nz > -0.06) { lo.push(a.p); hi.push(b.p); vis++; } else if (vis) break;
      }
      return { lo, hi, ok: lo.length > 2 };
    };
    const jewelRow = (e: number, rad: number, n: number, key: string, r = 0.045) => {
      const out: React.ReactNode[] = [];
      for (let i = 0; i < n; i++) {
        const th = (i / n) * Math.PI * 2;
        const q = pt(Math.cos(th) * rad, e, Math.sin(th) * rad, 1.03);
        if (q.nz > 0.15) out.push(<circle key={key + i} cx={f1(q.p[0])} cy={f1(q.p[1])} r={(R * r * clamp(q.nz * 1.2, 0.5, 1)).toFixed(2)} fill={i % 2 ? GEM.pearl : gem} stroke={crownInk} strokeWidth={ow * 0.35} />);
      }
      return out;
    };
    const gc = cr.color;
    if (cr.type === 'mukuta' || cr.type === 'tall') {
      const tall = cr.type === 'tall';
      const H1 = tall ? 2.05 : 1.75;
      // tiered cone: base ring -> waist -> tip
      const r0 = ring(0.56, 0.93), r1 = ring(0.95, 0.74), r2 = ring(1.35, 0.48), tip = pt(-0.02, H1, 0);
      const coneAll = [...r0, ...r1, ...r2].map((q) => q.p).concat([tip.p]);
      els.push(<path key="cone" d={smoothClosed(hull(coneAll), 0.2)} fill={gc} stroke={crownInk} strokeWidth={ow} strokeLinejoin="round" />);
      if (lod === 'full' || lod === 'mid') {
        // one shade shape on the side away from the light
        const cx = hull(coneAll).reduce((a, q) => a + q[0], 0) / hull(coneAll).length;
        const sh = coneAll.filter((q) => q[0] > cx + R * 0.12);
        if (sh.length > 2) els.push(<path key="cs" d={smoothClosed(hull([...sh, tip.p]), 0.2)} fill={GOLD.dark} opacity={0.45} />);
        // tier bands with bead rows
        for (const [e, rad, n] of [[0.95, 0.74, 14], [1.35, 0.48, 10]] as const) {
          const b = bandPts(e - 0.06, e + 0.04, rad + 0.03, rad, 22);
          if (b.ok) els.push(<path key={'tb' + e} d={smoothOpen(b.lo) + 'L' + smoothOpen([...b.hi].reverse()).slice(1) + 'Z'} fill={GOLD.light} stroke={crownInk} strokeWidth={ow * 0.6} strokeLinejoin="round" />);
          if (lod === 'full') els.push(<g key={'tj' + e}>{jewelRow(e - 0.01, rad + 0.03, n, 't' + e, 0.035)}</g>);
        }
        // finial
        els.push(<g key="fin"><circle cx={f1(tip.p[0])} cy={f1(tip.p[1])} r={(R * 0.1).toFixed(2)} fill={GOLD.light} stroke={crownInk} strokeWidth={ow * 0.6} /><path d={`M${f1(tip.p[0] - R * 0.06)},${f1(tip.p[1] - R * 0.06)}L${f1(tip.p[0])},${f1(tip.p[1] - R * 0.42)}L${f1(tip.p[0] + R * 0.06)},${f1(tip.p[1] - R * 0.06)}Z`} fill={gc} stroke={crownInk} strokeWidth={ow * 0.6} strokeLinejoin="round" /></g>);
      }
      // jewelled headband (always drawn over the cone base)
      const b = bandPts(0.36, 0.6, 1.03, 0.99);
      if (b.ok) els.push(<path key="hb" d={smoothOpen(b.lo) + 'L' + smoothOpen([...b.hi].reverse()).slice(1) + 'Z'} fill={GOLD.base} stroke={crownInk} strokeWidth={ow} strokeLinejoin="round" />);
      if (lod === 'full') els.push(<g key="hbj">{jewelRow(0.48, 1.04, 18, 'h')}</g>);
      // front crest: flame-shaped plate with a slit gem, teardrop gem at its base
      const cb = pt(0.98, 0.52, 0, 1.03);
      if (cb.nz > 0.05 && lod !== 'far') {
        const k = clamp(cb.nz * 1.3, 0.35, 1);
        const top = pt(0.86, tall ? 1.42 : 1.3, 0, 1.03), l1 = pt(0.97, 0.78, 0.28 * k, 1.03), r1 = pt(0.97, 0.78, -0.28 * k, 1.03);
        els.push(<path key="crest" d={`M${f1(l1.p[0])},${f1(l1.p[1])}Q${f1(lerp(l1.p[0], top.p[0], 0.5) - (r1.p[0] - l1.p[0]) * 0.15)},${f1(lerp(l1.p[1], top.p[1], 0.6))} ${f1(top.p[0])},${f1(top.p[1])}Q${f1(lerp(r1.p[0], top.p[0], 0.5) + (r1.p[0] - l1.p[0]) * 0.15)},${f1(lerp(r1.p[1], top.p[1], 0.6))} ${f1(r1.p[0])},${f1(r1.p[1])}Q${f1(cb.p[0])},${f1(cb.p[1] + R * 0.05)} ${f1(l1.p[0])},${f1(l1.p[1])}Z`} fill={GOLD.base} stroke={crownInk} strokeWidth={ow} strokeLinejoin="round" />);
        if (lod === 'full') {
          const s1 = pt(0.93, 1.12, 0, 1.03), s2 = pt(0.97, 0.86, 0, 1.03);
          els.push(<path key="slit" d={`M${f1(s1.p[0])},${f1(s1.p[1])}Q${f1(s1.p[0] + R * 0.06 * k)},${f1(lerp(s1.p[1], s2.p[1], 0.5))} ${f1(s2.p[0])},${f1(s2.p[1])}Q${f1(s1.p[0] - R * 0.06 * k)},${f1(lerp(s1.p[1], s2.p[1], 0.5))} ${f1(s1.p[0])},${f1(s1.p[1])}Z`} fill={GEM.ruby} />);
        }
        const g = pt(0.99, 0.6, 0, 1.04);
        els.push(<g key="tgem"><path d={`M${f1(g.p[0])},${f1(g.p[1] - R * 0.2)}Q${f1(g.p[0] + R * 0.15 * k)},${f1(g.p[1] + R * 0.02)} ${f1(g.p[0])},${f1(g.p[1] + R * 0.11)}Q${f1(g.p[0] - R * 0.15 * k)},${f1(g.p[1] + R * 0.02)} ${f1(g.p[0])},${f1(g.p[1] - R * 0.2)}Z`} fill={GOLD.light} stroke={crownInk} strokeWidth={ow * 0.7} /><ellipse cx={f1(g.p[0])} cy={f1(g.p[1] - R * 0.02)} rx={(R * 0.07 * k).toFixed(2)} ry={(R * 0.09).toFixed(2)} fill={gem} /></g>);
      }
      // side fans over the ears
      for (const sd of [1, -1]) {
        const q = pt(0.15, 0.62, sd * 0.98, 1.03);
        if (q.nz > 0.1 && lod === 'full') {
          const a = pt(0.3, 1.0, sd * 0.9, 1.03), b2 = pt(-0.05, 0.95, sd * 0.92, 1.03);
          els.push(<path key={'fan' + sd} d={`M${f1(q.p[0])},${f1(q.p[1])}L${f1(a.p[0])},${f1(a.p[1])}Q${f1((a.p[0] + b2.p[0]) / 2)},${f1(Math.min(a.p[1], b2.p[1]) - R * 0.12)} ${f1(b2.p[0])},${f1(b2.p[1])}Z`} fill={GOLD.base} stroke={crownInk} strokeWidth={ow * 0.7} strokeLinejoin="round" />);
        }
      }
    } else if (cr.type === 'band' || cr.type === 'tiara') {
      const b = bandPts(0.34, 0.5, 1.03, 1.0);
      if (b.ok) els.push(<path key="band" d={smoothOpen(b.lo) + 'L' + smoothOpen([...b.hi].reverse()).slice(1) + 'Z'} fill={gc} stroke={crownInk} strokeWidth={ow * 0.9} strokeLinejoin="round" />);
      if (lod === 'full') els.push(<g key="bj">{jewelRow(0.42, 1.04, 18, 'b', 0.038)}</g>);
      const g = pt(0.99, 0.43, 0, 1.03);
      if (g.nz > 0.1 && lod !== 'far') {
        const k = clamp(g.nz * 1.3, 0.35, 1);
        const top = pt(0.94, cr.type === 'tiara' ? 0.92 : 0.78, 0, 1.03);
        els.push(<path key="ti" d={`M${f1(g.p[0] - R * 0.2 * k)},${f1(g.p[1])}Q${f1(g.p[0] - R * 0.12 * k)},${f1(lerp(g.p[1], top.p[1], 0.6))} ${f1(top.p[0])},${f1(top.p[1])}Q${f1(g.p[0] + R * 0.12 * k)},${f1(lerp(g.p[1], top.p[1], 0.6))} ${f1(g.p[0] + R * 0.2 * k)},${f1(g.p[1])}Z`} fill={gc} stroke={crownInk} strokeWidth={ow * 0.7} strokeLinejoin="round" />);
        els.push(gemEl([g.p[0], g.p[1] - R * 0.1], R * 0.07, gem, crownInk, ow * 0.5, 'bg', GOLD.light));
      }
    } else if (cr.type === 'turban') {
      const t1 = ring(0.38, 1.08), t2 = ring(0.95, 0.95), t3 = ring(1.3, 0.55);
      els.push(<path key="tu" d={smoothClosed(hull([...t1, ...t2, ...t3].map((q) => q.p)), 0.5)} fill={cr.color} stroke={ink} strokeWidth={ow} />);
      const allT = hull([...t1, ...t2, ...t3].map((q) => q.p));
      if (lod === 'full' || lod === 'mid') {
        // shade on the side away from the light
        const cxT = allT.reduce((a, q) => a + q[0], 0) / allT.length;
        const sh = allT.filter((q) => q[0] > cxT + R * 0.15);
        if (sh.length > 2) els.push(<path key="tus" d={smoothClosed(hull(sh), 0.4)} fill={shadeW(cr.color, 0.3)} opacity={0.55} />);
        // wrapped cloth: diagonal folds crossing the front (visible half only)
        const shd = shadeW(cr.color, 0.4), hiC = lite(cr.color, 0.25);
        for (let k = 0; k < 4; k++) {
          const pts: V2[] = [];
          let st = false, en = false;
          for (let i = 0; i <= 28; i++) {
            const th = Math.PI + (i / 28) * Math.PI * 2;
            const e = 0.42 + k * 0.24 + 0.16 * Math.sin(th + k * 0.9);
            const rad = e < 0.95 ? 1.07 - (e - 0.38) * 0.2 : 0.95 - (e - 0.95) * 1.0;
            const q = pt(Math.cos(th) * rad, e, Math.sin(th) * rad, 1.03);
            if (q.nz > 0.02 && !en) { st = true; pts.push(q.p); } else if (st) en = true;
          }
          if (pts.length > 2) {
            els.push(<path key={'wf' + k} d={smoothOpen(pts)} fill="none" stroke={shd} strokeWidth={ow * 1.1} strokeLinecap="round" />);
            if (lod === 'full') els.push(<path key={'wh' + k} d={smoothOpen(pts.map((q) => [q[0], q[1] + R * 0.05] as V2))} fill="none" stroke={hiC} strokeWidth={ow * 0.7} strokeLinecap="round" opacity={0.8} />);
          }
        }
        // front brooch (sarpech)
        const fb = pt(0.97, 0.78, 0, 1.06);
        if (fb.nz > 0.1) els.push(gemEl(fb.p, R * 0.07, costume.jewel?.gem ?? GEM.ruby, ink, ow * 0.5, 'tub', GOLD.base));
      }
    }
    if (cr.feather && lod !== 'far') {
      const q = pt(-0.25, 1.35, 0.35);
      const a = -20 + c.sway * 4;
      els.push(
        <g key="feather" transform={`translate(${f1(q.p[0])},${f1(q.p[1])}) rotate(${a})`}>
          <path d={`M0,0 C${f1(R * 0.3)},${f1(-R * 0.6)} ${f1(R * 0.35)},${f1(-R * 1.2)} 0,${f1(-R * 1.45)} C${f1(-R * 0.35)},${f1(-R * 1.2)} ${f1(-R * 0.3)},${f1(-R * 0.6)} 0,0Z`} fill="#2F7A5A" stroke={ink} strokeWidth={ow * 0.7} />
          <ellipse cx={0} cy={-R * 1.05} rx={R * 0.2} ry={R * 0.26} fill="#E0B23C" />
          <ellipse cx={0} cy={-R * 1.05} rx={R * 0.12} ry={R * 0.16} fill="#1F4E8C" />
          <circle cx={0} cy={-R * 1.05} r={R * 0.05} fill="#101820" />
        </g>
      );
    }
    parts.push({ key: 'crown', z: facing < -0.2 ? hz + 0.45 : hz + 0.4, el: <g>{els}</g> });
  }
  if (costume.blindfold && lod !== 'tiny') {
    // folded cloth band wrapped round the eyes, knotted at the back with two tails
    const bc = costume.blindfold;
    const lo: V2[] = [], hi: V2[] = [], mid: V2[] = [];
    let started = false, ended = false;
    for (let i = 0; i <= 36; i++) {
      const th = Math.PI + (i / 36) * Math.PI * 2;
      const a1 = pt(Math.cos(th) * 1.05, -0.1, Math.sin(th) * 1.05), a2 = pt(Math.cos(th) * 1.04, 0.2, Math.sin(th) * 1.04);
      if (a1.nz > -0.04 && !ended) { started = true; lo.push(a1.p); hi.push(a2.p); mid.push(pt(Math.cos(th) * 1.055, 0.05, Math.sin(th) * 1.055).p); } else if (started) ended = true;
    }
    const els: React.ReactNode[] = [];
    if (lo.length > 2) {
      const d = smoothOpen(lo) + 'L' + smoothOpen([...hi].reverse()).slice(1) + 'Z';
      els.push(<path key="bf" d={d} fill={bc} stroke={ink} strokeWidth={ow} strokeLinejoin="round" />);
      if (lod === 'full') els.push(<path key="bff" d={smoothOpen(mid)} fill="none" stroke={shadeW(bc, 0.3)} strokeWidth={ow * 0.7} strokeLinecap="round" />);
    }
    parts.push({ key: 'blind', z: hz + 0.45, el: <g>{els}</g> });
    // knot + tails at the back of the head (visible from the side/back)
    const k = pt(-1.04, 0.05, 0);
    if (k.nz > -0.6) {
      const t1: V2 = [k.p[0] + R * 0.12 - c.sway * R * 0.04, k.p[1] + R * 0.75], t2: V2 = [k.p[0] - R * 0.14 - c.sway * R * 0.06, k.p[1] + R * 0.62];
      const tail = (t: V2, key: string) => <path key={key} d={`M${f1(k.p[0])},${f1(k.p[1])}Q${f1((k.p[0] + t[0]) / 2 + R * 0.08)},${f1((k.p[1] + t[1]) / 2)} ${f1(t[0])},${f1(t[1])}`} fill="none" stroke={ink} strokeWidth={R * 0.13 + ow * 1.6} strokeLinecap="round" />;
      const tailC = (t: V2, key: string) => <path key={key} d={`M${f1(k.p[0])},${f1(k.p[1])}Q${f1((k.p[0] + t[0]) / 2 + R * 0.08)},${f1((k.p[1] + t[1]) / 2)} ${f1(t[0])},${f1(t[1])}`} fill="none" stroke={bc} strokeWidth={R * 0.13} strokeLinecap="round" />;
      parts.push({ key: 'blindK', z: k.nz > 0 ? hz + 0.46 : hz - 0.5, el: <g>{tail(t1, 'a')}{tail(t2, 'b')}{tailC(t1, 'c')}{tailC(t2, 'd')}<circle cx={f1(k.p[0])} cy={f1(k.p[1])} r={(R * 0.12).toFixed(2)} fill={bc} stroke={ink} strokeWidth={ow} /></g> });
    }
  }

  // ---- earrings: gold disc with a gem and a drop (kundala = large ring + disc) ----
  const er = costume.jewel?.earring;
  if (er && er !== 'none' && (lod === 'full' || lod === 'mid')) {
    for (const s of [1, -1]) {
      if (sideOf(s) < 0.0) continue;
      const q = pt(-0.03, -0.4, s * 0.99);
      const gold = costume.jewel.gold ?? GOLD.base;
      const gm = costume.jewel.gem ?? GEM.ruby;
      const swing = c.sway * R * 0.05;
      const x = q.p[0] + swing, y = q.p[1];
      const r = R * (er === 'kundala' ? 0.15 : 0.11);
      const el = (
        <g>
          {er === 'kundala' && <circle cx={f1(x)} cy={f1(y + r * 1.1)} r={(r * 1.45).toFixed(2)} fill="none" stroke={ink} strokeWidth={(R * 0.075 + ow).toFixed(2)} />}
          {er === 'kundala' && <circle cx={f1(x)} cy={f1(y + r * 1.1)} r={(r * 1.45).toFixed(2)} fill="none" stroke={gold} strokeWidth={(R * 0.075).toFixed(2)} />}
          <circle cx={f1(x)} cy={f1(y + r * 0.6)} r={r.toFixed(2)} fill={gold} stroke={ink} strokeWidth={ow * 0.6} />
          <circle cx={f1(x)} cy={f1(y + r * 0.6)} r={(r * 0.42).toFixed(2)} fill={gm} />
          {er !== 'stud' && <path d={`M${f1(x - r * 0.55)},${f1(y + r * 1.4)}L${f1(x)},${f1(y + r * 2.7)}L${f1(x + r * 0.55)},${f1(y + r * 1.4)}Z`} fill={gold} stroke={ink} strokeWidth={ow * 0.5} strokeLinejoin="round" />}
          {er === 'jhumka' && <path d={`M${f1(x - r * 0.9)},${f1(y + r * 2.6)}Q${f1(x)},${f1(y + r * 1.3)} ${f1(x + r * 0.9)},${f1(y + r * 2.6)}Z`} fill={gold} stroke={ink} strokeWidth={ow * 0.5} />}
        </g>
      );
      parts.push({ key: 'ear' + s, z: hz + 0.5, el });
    }
  }
  return parts;
};
