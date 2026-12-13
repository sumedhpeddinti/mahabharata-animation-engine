// Remotion player for a Film: shots + transitions + narration audio + captions.
// Captions are OFF by default (MB films are narrated visually); pass captions={true} to burn them in.
// Captions reuse the project's existing Overlay (same fonts, timing and style as StoryVideo);
// grain and vignette are off for MB films (flat, fast, crisp output).
import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Overlay, useFonts } from '../../chrome';
import { clamp } from '../core/math';
import { Canvas } from './Canvas';
import { Film, FilmShot } from './film';
import { ShotView } from './Shot';

const Layer: React.FC<{ fs: FilmShot; t: number; opacity?: number; debug?: boolean }> = ({ fs, t, opacity = 1, debug }) => (
  <AbsoluteFill style={{ opacity }}>
    <Canvas>
      <ShotView shot={fs.shot} t={clamp(t - fs.start, 0, fs.shot.dur) + fs.offset} uid={fs.shot.id} debug={debug} />
    </Canvas>
  </AbsoluteFill>
);

/** which shots are on screen at film time t, with opacities, plus a dip colour if any */
export const filmLayers = (film: Film, t: number) => {
  const S = film.shots;
  let i = S.findIndex((s, k) => t < s.start + s.dur || k === S.length - 1);
  if (i < 0) i = S.length - 1;
  const cur = S[i];
  const layers: { fs: FilmShot; o: number }[] = [];
  let dip: { color: string; a: number } | null = null;
  const tr = cur.in;
  const into = t - cur.start;
  if (i > 0 && tr && tr.kind === 'dissolve' && into < tr.dur) {
    // previous shot keeps running under the incoming one
    layers.push({ fs: S[i - 1], o: 1 });
    layers.push({ fs: cur, o: clamp(into / tr.dur, 0, 1) });
  } else layers.push({ fs: cur, o: 1 });
  // dips straddle the cut: fade out the end of the previous shot, fade in the next
  const nx = S[i + 1];
  if (tr && tr.kind === 'dip' && into < tr.dur / 2) dip = { color: tr.color ?? '#140C08', a: 1 - into / (tr.dur / 2) };
  if (nx && nx.in && nx.in.kind === 'dip') {
    const left = nx.start - t;
    if (left < nx.in.dur / 2) dip = { color: nx.in.color ?? '#140C08', a: 1 - left / (nx.in.dur / 2) };
  }
  return { layers, dip, index: i };
};

export const FilmView: React.FC<{ film: Film; debug?: boolean; captions?: boolean }> = ({ film, debug, captions = false }) => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const { layers, dip } = filmLayers(film, t);
  return (
    <AbsoluteFill style={{ background: '#140C08' }}>
      {layers.map((l) => <Layer key={l.fs.shot.id} fs={l.fs} t={t} opacity={l.o} debug={debug} />)}
      {dip && <AbsoluteFill style={{ background: dip.color, opacity: clamp(dip.a, 0, 1) }} />}
      {captions && film.captions && <Overlay caps={film.captions} tags={[]} grain={false} vignette={false} pageName="" capFont="'Palatino Linotype', 'Book Antiqua', Georgia, serif" />}
      {film.audio && <Audio src={staticFile(film.audio)} />}
    </AbsoluteFill>
  );
};
