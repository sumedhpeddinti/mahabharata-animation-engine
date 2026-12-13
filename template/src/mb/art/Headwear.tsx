/** Crowns, helmets, top-knots. Drawn in head space and locked to the skull, so they cannot drift when the head turns. */
import React from 'react';
import { INK, P, lite, shade } from './theme';
import { clamp, rad } from './math';
import type { Headwear, V2 } from './types';

type Props = { kind: Headwear; yaw: number; col: (c: string) => string; trim: string; /** veil, turban or headband cloth */ cloth: string; /** set only when the outfit names a head colour */ own?: string; hair: string; lod: 0 | 1 | 2; w: number; lag: V2; /** crown metal (gold by default; silver/bronze for some houses) */ metal?: string };

export const HeadwearArt: React.FC<Props> = ({ kind, yaw, col, trim, cloth, own, hair, lod, w, lag, metal }) => {
  if (kind === 'none') return null;
  const M = metal ?? P.gold.base;
  const G = col(M), GL = col(metal ? lite(M, 0.5) : P.gold.light), GD = col(metal ? shade(M, 0.4) : P.gold.dark), gem = col(trim === P.gold.base ? '#B3202C' : trim);
  const away = yaw > 100;
  // the centre jewel slides round the band as the head turns; the band itself leans back slightly
  const cx = away ? 0 : Math.sin(rad(Math.min(yaw, 90))) * 25, tx = away ? 0 : -clamp(yaw / 88) * 6, sx = 1 - clamp((away ? 0 : yaw) / 88) * 0.06;
  const fine = lod > 0, st = { stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const };
  const band = (y = 0, h = 14) => (
    <g>
      <path d={`M-51 ${-25 + y}Q0 ${-42 + y} 51 ${-25 + y}L50 ${-25 - h + y}Q0 ${-42 - h + y} -50 ${-25 - h + y}Z`} fill={G} {...st} />
      {fine && [-36, -22, -8, 8, 22, 36].map((x) => <circle key={x} cx={x} cy={-35 + y + Math.abs(x) * 0.15 - h / 2 + 5} r={2.6} fill={Math.abs(x) === 22 ? gem : GL} />)}
    </g>
  );
  const jewel = (x: number, y: number, s = 1, c = gem) => (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M0 -15Q12 -3 8 7Q0 14 -8 7Q-12 -3 0 -15Z" fill={GL} stroke={INK} strokeWidth={w * 0.55} />
      <ellipse cy={1} rx={4.4} ry={6} fill={c} />
      {fine && <circle cx={-1.4} cy={-1.4} r={1.3} fill="#fff" />}
    </g>
  );
  const wrap = (kids: React.ReactNode) => <g transform={`translate(${tx},0) rotate(${away ? 0 : -clamp(yaw / 88) * 5}) scale(${sx},1)`}>{kids}</g>;

  switch (kind) {
    case 'kirita': // tall tiered royal crown
      return wrap(<>
        <path d="M-43 -42C-47 -72 -34 -94 -19 -116Q0 -130 19 -116C34 -94 47 -72 43 -42Q0 -58 -43 -42Z" fill={G} {...st} />
        <path d="M10 -51C26 -50 36 -48 43 -42C47 -72 34 -94 19 -116Q14 -120 8 -122C22 -98 26 -74 10 -51Z" fill={GD} opacity={0.55} />
        {fine && <path d="M-41 -66Q0 -82 41 -66M-32 -90Q0 -104 32 -90" fill="none" stroke={INK} strokeWidth={w * 0.6} />}
        {fine && [-24, 0, 24].map((x) => <path key={x} d={`M${x * 0.9 + cx * 0.3} -70q7 -9 0 -18q-7 9 0 18Z`} fill={x ? GL : gem} stroke={INK} strokeWidth={w * 0.4} />)}
        <path d="M-9 -121Q0 -127 9 -121L5 -134Q0 -154 -5 -134Z" fill={GL} {...st} />
        <path d="M-48 -38Q-62 -58 -50 -76Q-42 -60 -38 -48Z M48 -38Q62 -58 50 -76Q42 -60 38 -48Z" fill={GL} stroke={INK} strokeWidth={w * 0.7} strokeLinejoin="round" />
        {band()}{jewel(cx, -52, 1.25)}
      </>);
    case 'mukutaPeacock': { // Krishna's crown: tiered kirita with a peacock feather tucked at the side
      const sway = lag.x * 0.6;
      return wrap(<>
        <g transform={`translate(${-14 - cx * 0.2},-104) rotate(${-14 + sway})`}>
          <path d="M0 6Q-9 -30 -3 -62Q10 -40 6 6Z" fill={col('#2F7A4A')} {...st} />
          <path d="M-2 0Q-4 -30 1 -58" fill="none" stroke={col('#9CC46A')} strokeWidth={w * 0.6} />
          <ellipse cx={0} cy={-44} rx={9} ry={12} fill={col('#1F6E8C')} stroke={INK} strokeWidth={w * 0.6} />
          <ellipse cx={0} cy={-43} rx={5.6} ry={7.4} fill={col('#E2B13A')} />
          <ellipse cx={0} cy={-42} rx={3.2} ry={4.4} fill={col('#16305E')} />
        </g>
        <path d="M-43 -42C-47 -68 -36 -86 -20 -104Q0 -116 20 -104C36 -86 47 -68 43 -42Q0 -58 -43 -42Z" fill={G} {...st} />
        <path d="M10 -51C26 -50 36 -48 43 -42C47 -68 36 -86 20 -104Q14 -108 8 -110C22 -88 26 -70 10 -51Z" fill={GD} opacity={0.55} />
        {fine && <path d="M-41 -64Q0 -79 41 -64M-30 -86Q0 -99 30 -86" fill="none" stroke={INK} strokeWidth={w * 0.6} />}
        {fine && [-30, -15, 0, 15, 30].map((x) => <circle key={x} cx={x + cx * 0.2} cy={-71 + Math.abs(x) * 0.12} r={2.4} fill={Math.abs(x) === 15 ? gem : GL} />)}
        {fine && [-18, 0, 18].map((x) => <path key={'p' + x} d={`M${x * 0.9 + cx * 0.3} -88q6 -8 0 -15q-6 7 0 15Z`} fill={x ? GL : gem} stroke={INK} strokeWidth={w * 0.4} />)}
        <path d="M-8 -109Q0 -114 8 -109L4 -120Q0 -136 -4 -120Z" fill={GL} {...st} />
        <path d="M-48 -38Q-60 -56 -50 -72Q-42 -58 -38 -48Z M48 -38Q60 -56 50 -72Q42 -58 38 -48Z" fill={GL} stroke={INK} strokeWidth={w * 0.7} strokeLinejoin="round" />
        {band()}{jewel(cx, -52, 1.2)}
      </>);
    }
    case 'circlet': // warrior prince's jewelled headband with a small front crest
      return wrap(<>
        {band(2, 12)}
        <path d={`M${cx - 9} -42Q${cx} -66 ${cx + 9} -42Z`} fill={G} stroke={INK} strokeWidth={w * 0.7} strokeLinejoin="round" />
        {jewel(cx, -44, 0.85)}
      </>);
    case 'prince': // low open crown
      return wrap(<>
        <path d="M-47 -38Q-50 -66 -34 -78Q-30 -62 -21 -56Q-18 -82 0 -100Q18 -82 21 -56Q30 -62 34 -78Q50 -66 47 -38Q0 -56 -47 -38Z" fill={G} {...st} />
        {fine && <path d="M0 -92Q9 -78 0 -62Q-9 -78 0 -92Z" fill={gem} stroke={INK} strokeWidth={w * 0.4} transform={`translate(${cx * 0.5},0)`} />}
        {band()}{jewel(cx, -48, 0.9, GL)}
      </>);
    case 'queen': // tiara with a forehead drop
      return wrap(<>
        <path d="M-49 -36Q-44 -58 -30 -62Q-18 -60 -13 -68Q-6 -88 0 -92Q6 -88 13 -68Q18 -60 30 -62Q44 -58 49 -36Q0 -60 -49 -36Z" fill={G} {...st} />
        {fine && [-30, -15, 15, 30].map((x) => <circle key={x} cx={x} cy={-55 + Math.abs(x) * 0.14} r={3.4} fill={GL} stroke={INK} strokeWidth={w * 0.35} />)}
        {jewel(cx * 0.8, -67, 0.95)}
        {!away && <><path d={`M${cx} -52L${cx * 1.05} -34`} stroke={GD} strokeWidth={w * 0.7} /><circle cx={cx * 1.05} cy={-31} r={4.6} fill={GL} stroke={INK} strokeWidth={w * 0.4} /></>}
      </>);
    case 'lanka': // spired, dark-gold, flame silhouette
      return wrap(<>
        <path d="M-48 -38L-60 -84Q-40 -78 -34 -66L-30 -104Q-14 -92 -11 -78L0 -142L11 -78Q14 -92 30 -104L34 -66Q40 -78 60 -84L48 -38Q0 -56 -48 -38Z" fill={col('#CF8E2C')} {...st} />
        <path d="M0 -134L9 -74Q8 -56 0 -54Z M30 -97L31 -58L20 -60Q20 -84 30 -97Z M54 -78L45 -44L38 -54Q42 -70 54 -78Z" fill={GD} opacity={0.75} />
        {fine && <path d="M-28 -62Q0 -78 28 -62" fill="none" stroke={INK} strokeWidth={w * 0.6} />}
        {band(0, 13)}{jewel(cx, -53, 1.3, col('#B3202C'))}
      </>);
    case 'vanara': // light diadem
      return wrap(<>
        <path d="M-40 -42Q-20 -64 -13 -62Q-6 -96 0 -106Q6 -96 13 -62Q20 -64 40 -42Q0 -58 -40 -42Z" fill={G} {...st} />
        {fine && <path d="M0 -94Q7 -80 0 -66Q-7 -80 0 -94Z" fill={gem} stroke={INK} strokeWidth={w * 0.4} />}
        {band(0, 12)}{jewel(cx, -46, 0.95, col('#2F7F7C'))}
      </>);
    case 'helmetAyodhya':
      return wrap(<>
        <path d="M-51 -22C-56 -62 -30 -82 0 -84C30 -82 56 -62 51 -22Q0 -42 -51 -22Z" fill={col('#D19A44')} {...st} />
        <path d="M18 -80C44 -72 55 -52 51 -22Q42 -27 30 -30Q42 -56 18 -80Z" fill={GD} opacity={0.6} />
        <path d="M-6 -82Q0 -112 -14 -120Q10 -124 8 -82Z" fill={gem} {...st} />{band(2, 10)}
      </>);
    case 'helmetLanka':
      return wrap(<>
        <path d="M-48 -44Q-86 -56 -84 -96Q-64 -76 -40 -70Z M48 -44Q86 -56 84 -96Q64 -76 40 -70Z" fill={col('#E9DCC0')} {...st} />
        <path d="M-52 -20C-56 -60 -32 -78 0 -84C32 -78 56 -60 52 -20Q0 -42 -52 -20Z" fill={col('#4E5568')} {...st} />
        <path d="M-5 -84L0 -104L5 -84L4 -38H-4Z" fill={col('#8E2B2B')} stroke={INK} strokeWidth={w * 0.6} />
      </>);
    case 'turban': { // court turban with a jewel
      const t = col(own ?? P.cloth.ivory);
      return wrap(<>
        <path d="M-54 -24C-64 -60 -34 -90 2 -88C40 -88 62 -60 53 -24Q0 -46 -54 -24Z" fill={t} {...st} />
        <path d="M-54 -30Q-10 -80 40 -78M-50 -44Q-20 -84 10 -87M-38 -33Q10 -66 54 -52" fill="none" stroke={shade(t, 0.3)} strokeWidth={w * 0.7} />
        {jewel(cx * 0.9, -56, 1.1)}
      </>);
    }
    case 'pagri': { // everyday wound cloth: side knot and a loose tail
      const t = col(cloth), tail = lag.x * 0.8;
      return wrap(<>
        <path d={`M-44 -46Q-66 -34 ${-66 + tail} -2L${-50 + tail} 6Q-48 -20 -34 -36Z`} fill={shade(t, 0.16)} {...st} />
        <path d="M-53 -22C-60 -52 -38 -74 0 -76C38 -76 60 -52 52 -22Q0 -42 -53 -22Z" fill={t} {...st} />
        <path d="M-52 -30Q-6 -46 50 -62M-40 -60Q6 -44 53 -36M-20 -73Q20 -62 48 -64" fill="none" stroke={shade(t, 0.32)} strokeWidth={w * 0.75} strokeLinecap="round" />
        <circle cx={-44} cy={-48} r={11} fill={t} {...st} />
      </>);
    }
    case 'veil': { // sari end drawn over the hair; the part behind the shoulders is in Head.tsx
      const t = col(cloth), e = col(trim), k = clamp(yaw / 42), m = clamp((yaw - 42) / 46), q = (f: number, h: number, z: number) => (yaw <= 42 ? f + (h - f) * k : h + (z - h) * m);
      if (away) return <path d={`M-54 -10C-62 -56 -34 -76 0 -77C34 -76 62 -56 54 -10Q72 60 ${62 + lag.x} 122Q0 138 ${-62 + lag.x} 122Q-72 60 -54 -10Z`} fill={t} {...st} />;
      const rim = `M${q(-40, -33, -14)} 44Q${q(-50, -40, -14)} 4 ${q(-38, -26, -4)} -22Q${q(-22, -8, 8)} -44 ${q(0, 13, 24)} -50Q${q(24, 32, 33)} -44 ${q(39, 41, 37)} -22`;
      return (
        <g>
          <path d={`${rim}${yaw < 60 ? `Q${q(50, 46, 42)} 4 ${q(40, 43, 40)} ${q(44, 10, -10)}L${q(54, 47, 43)} ${q(48, 8, -12)}Q${q(64, 54, 48)} -20 ${q(52, 46, 42)} -46` : `L${q(52, 46, 43)} -34`}Q${q(34, 34, 28)} -76 ${q(0, 2, -2)} -78Q${q(-44, -48, -50)} -74 ${q(-57, -59, -62)} -24Q${q(-64, -66, -66)} 16 ${q(-56, -56, -48)} 62Z`} fill={t} {...st} />
          <path d={rim} fill="none" stroke={INK} strokeWidth={w * 2.6} /><path d={rim} fill="none" stroke={e} strokeWidth={w * 1.7} />
          {fine && <path d={`M${q(-30, -34, -34)} -62Q${q(-50, -50, -48)} -20 ${q(-52, -52, -44)} 36M${q(-6, -10, -14)} -70Q${q(-36, -32, -26)} -50 ${q(-46, -42, -30)} -8`} fill="none" stroke={shade(t, 0.3)} strokeWidth={w * 0.6} strokeLinecap="round" />}
        </g>
      );
    }
    case 'jata': { // sage's piled, matted locks
      const t = col(hair);
      return (
        <g>
          <g transform={`translate(${away ? 0 : -clamp(yaw / 88) * 10},0) rotate(${lag.x * 0.4})`}>
            <path d="M-30 -50Q-46 -62 -38 -76Q-44 -92 -28 -98Q-24 -116 -4 -113Q16 -122 24 -104Q42 -98 37 -80Q46 -64 30 -50Q0 -58 -30 -50Z" fill={t} {...st} />
            <path d="M-34 -74Q-10 -62 36 -78M-26 -94Q0 -80 28 -100M-12 -110Q2 -98 14 -114" fill="none" stroke={lite(t, 0.34)} strokeWidth={w * 0.7} strokeLinecap="round" />
            <path d="M-33 -58Q0 -44 33 -58L32 -49Q0 -36 -32 -49Z" fill={col('#7A3A1C')} stroke={INK} strokeWidth={w * 0.6} />
            {fine && [-22, -8, 8, 22].map((x) => <circle key={x} cx={x} cy={-49 + x * x * -0.008} r={3.6} fill={col('#B5703C')} stroke={INK} strokeWidth={w * 0.35} />)}
          </g>
        </g>
      );
    }
    case 'feathers': { // forest people: woven band, leaves and feathers
      const t = col(cloth);
      return wrap(<>
        {[[-20, -22, '#E9DDBE'], [20, 20, '#D9A23A'], [0, 0, '#3F8A7A']].map(([x, r, f]) => <g key={x} transform={`translate(${+x - 6},-44) rotate(${+r - 8 + lag.x * 0.5})`}><path d="M0 4Q-12 -22 0 -52Q12 -22 0 4Z" fill={col(String(f))} {...st} /><path d="M0 0V-44" stroke={INK} strokeWidth={w * 0.4} /></g>)}
        <path d="M-51 -25Q0 -42 51 -25L50 -38Q0 -55 -50 -38Z" fill={t} {...st} />
        {fine && <path d="M-42 -41L-34 -30L-24 -45L-14 -34L-4 -48L6 -35L16 -47L26 -32L36 -43L44 -30" fill="none" stroke={lite(t, 0.55)} strokeWidth={w * 0.7} />}
      </>);
    }
    case 'horns': // curved horns growing from the brow
      return wrap(<>
        {([-1, 1] as const).map((s) => <g key={s} transform={`scale(${s},1)`}><path d="M24 -46Q44 -52 52 -72Q58 -92 44 -108Q76 -100 74 -70Q70 -42 42 -34Z" fill={col(own ?? '#D9C6A0')} {...st} />{fine && <path d="M38 -43Q46 -42 52 -36M49 -55Q60 -52 66 -48M55 -70Q66 -70 73 -66" fill="none" stroke={INK} strokeWidth={w * 0.5} />}</g>)}
      </>);
    case 'flowerCrown': {
      const f = [-44, -31, -17, 0, 17, 31, 44];
      return wrap(<>
        <path d="M-51 -28Q0 -46 51 -28" fill="none" stroke={INK} strokeWidth={w * 3.4} /><path d="M-51 -28Q0 -46 51 -28" fill="none" stroke={col(P.foliage.base)} strokeWidth={w * 2} />
        {f.map((x, i) => <g key={x} transform={`translate(${x},${-39 + x * x * 0.0046})`}><circle r={i % 2 ? 7 : 9} fill={col(['#FFF4DC', '#E9823A', '#E0627A'][i % 3])} stroke={INK} strokeWidth={w * 0.5} />{fine && <circle r={2.8} fill={G} />}</g>)}
      </>);
    }
    case 'tikka': // bride or dancer: chain on the parting, side chains, flowers behind
      return (
        <g>
          {[-46, -38, -27].map((x, i) => <circle key={x} cx={x - clamp(yaw / 88) * 8} cy={-40 - i * 9} r={7} fill={col(i % 2 ? '#F08A5A' : '#FFF6E2')} stroke={INK} strokeWidth={w * 0.45} />)}
          {!away && <>
            <path d={`M${cx * 0.7} -60L${cx} -36M${cx} -38Q${cx * 0.4 - 26} -44 ${-42 + cx * 0.5} -18M${cx} -38Q${cx * 0.8 + 24} -42 ${43 - cx * 0.1} -20`} fill="none" stroke={INK} strokeWidth={w * 1.5} /><path d={`M${cx * 0.7} -60L${cx} -36M${cx} -38Q${cx * 0.4 - 26} -44 ${-42 + cx * 0.5} -18M${cx} -38Q${cx * 0.8 + 24} -42 ${43 - cx * 0.1} -20`} fill="none" stroke={G} strokeWidth={w * 0.9} />
            <circle cx={cx} cy={-32} r={7.4} fill={G} stroke={INK} strokeWidth={w * 0.6} /><circle cx={cx} cy={-32} r={3.2} fill={col('#B3202C')} />
          </>}
        </g>
      );
    case 'rays': // crown of standing flames for a god of light or fire
      return wrap(<>
        {[-40, 40, -27, 27, -13, 13, 0].map((x) => <path key={x} transform={`translate(${x},-38) rotate(${x * 0.9})`} d={`M-11 4Q-15 -22 0 ${-62 + Math.abs(x) * 0.7}Q15 -22 11 4Z`} fill={Math.abs(x) % 2 ? GL : G} {...st} />)}
        {fine && [-27, 0, 27].map((x) => <path key={x} transform={`translate(${x},-40) rotate(${x * 0.9})`} d="M-5 2Q-7 -14 0 -32Q7 -14 5 2Z" fill={col('#E2682E')} />)}
        {band()}{jewel(cx, -50, 1.1, col('#C4232C'))}
      </>);
    case 'beads': // ascetic's top-knot with a bead band
      return (
        <g>
          <g transform={`translate(${away ? 0 : -clamp(yaw / 88) * 10},0) rotate(${lag.x * 0.5})`}>
            <path d="M-21 -60C-31 -78 -27 -102 0 -106C27 -102 31 -78 21 -60Q0 -54 -21 -60Z" fill={col('#33201A')} {...st} />
            <path d="M-21 -82Q0 -70 22 -84M-15 -97Q2 -86 19 -95" fill="none" stroke={lite(col('#33201A'), 0.3)} strokeWidth={w * 0.65} strokeLinecap="round" />
            <path d="M-23 -66Q0 -56 23 -66L22 -59Q0 -49 -22 -59Z" fill={col(trim)} stroke={INK} strokeWidth={w * 0.6} />
            {fine && [-14, 0, 14].map((x) => <circle key={x} cx={x} cy={-58.5 + (x ? -1.4 : 0)} r={3.7} fill={col(x ? '#FFF1D0' : P.gold.base)} stroke={INK} strokeWidth={w * 0.35} />)}
          </g>
          {fine && !away && [-38, -26, -13, 0, 13, 26, 38].map((x) => <circle key={x} cx={x + tx * 0.4} cy={-39 + x * x * 0.0082} r={3.5} fill={col('#7A3A1C')} stroke={INK} strokeWidth={w * 0.35} />)}
        </g>
      );
    case 'knot': // warrior's half-knot: swept back, tied with cloth, long hair left loose below
      return (
        <g>
          <g transform={`translate(${away ? 0 : -4 - clamp(yaw / 88) * 8},${away ? 8 : 10}) rotate(${(away ? 0 : -12 - clamp(yaw / 88) * 20) + lag.x * 0.3})`}>
            <path d="M-13 -62Q-34 -78 -30 -96Q-14 -92 -4 -86Q4 -106 22 -104Q26 -84 13 -62Z" fill={col('#4A2A1C')} {...st} /><path d="M-15 -70Q0 -62 15 -70L14 -59Q0 -52 -14 -59Z" fill={col(trim)} stroke={INK} strokeWidth={w * 0.6} />
          </g>
          {!away && <path d={`M${-47 + tx} -26Q${cx * 0.4} -50 ${46 + tx * 0.4} -27L${45 + tx * 0.4} -35Q${cx * 0.4} -59 ${-46 + tx} -35Z`} fill={col(trim)} stroke={INK} strokeWidth={w * 0.7} strokeLinejoin="round" />}
        </g>
      );
    case 'flowers': // jasmine along the parting
      return (
        <g>
          {[-42, -32, -20, -7, 6].map((x, i) => <g key={x} transform={`translate(${x - clamp(yaw / 88) * 14 + 4},${-46 - Math.sqrt(Math.max(0, 1 - (x / 54) ** 2)) * 17 + 2})`}><circle r={6.4} fill={col(i % 2 ? '#FFF6E2' : '#F08A5A')} stroke={INK} strokeWidth={w * 0.45} /><circle r={2} fill={col(P.gold.base)} /></g>)}
          {!away && <><path d={`M${cx * 0.75} -58L${cx} -34`} stroke={GD} strokeWidth={w * 0.7} /><path d={`M${cx} -37q5 6 0 11q-5 -5 0 -11Z`} fill={G} stroke={INK} strokeWidth={w * 0.4} /></>}
        </g>
      );
    default: return null;
  }
};
