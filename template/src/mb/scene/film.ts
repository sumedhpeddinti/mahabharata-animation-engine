// Film = an edit of shots over one or more continuous SCENES.
//
// A SceneDef is one world with one clock: location, actors, vehicles, projectiles. Shots never own
// the action; they are camera windows [t0, t1] onto the scene clock. Cutting from a wide to a
// close-up therefore cannot break continuity: positions, facing, gait phase and props are the same
// integrated timeline seen through another lens.
import { Cap } from '../../data';
import { CamKeyDef, ShotDef, Transition } from './types';

export type SceneDef = Omit<ShotDef, 'cam' | 'purpose' | 'beat' | 'label'>;

export type CutDef = {
  /** scene-clock window */
  t0: number; t1: number;
  /** camera keys, times relative to the cut start (0 = first frame of the cut) */
  cam: CamKeyDef[];
  in?: Transition;
  purpose?: ShotDef['purpose']; beat?: string; id?: string;
};

export type FilmShot = { shot: ShotDef; start: number; dur: number; offset: number; in?: Transition };
export type Film = {
  id: string;
  shots: FilmShot[];
  dur: number;
  /** staticFile path of the narration / dialogue track (e.g. "mb/ep01/voice.mp3") */
  audio?: string;
  captions?: Cap[];
  /** loudness per frame (tools/make_rms.py or tools/mb_ingest.py) */
  rms?: number[];
  /** extra silence after the last shot */
  tail?: number;
};

/** Cut a scene into shots. `start` is the film time at which the first cut begins.
 *  The scene clock and the film clock stay locked: film time = start + (scene time − cuts[0].t0). */
export const cutScene = (scene: SceneDef, cuts: CutDef[], start = 0, rms?: number[], fps = 30): FilmShot[] => {
  const shift = start - cuts[0].t0;
  return cuts.map((c, i) => {
    const shot: ShotDef = {
      ...scene,
      id: c.id ?? `${scene.id}_${i + 1}`,
      cam: c.cam.map((k) => ({ ...k, t: k.t + c.t0 })),
      purpose: c.purpose,
      beat: c.beat,
      audio: rms ? { rms, fps, shift } : undefined,
    };
    // the actors/vehicles arrays are shared by reference -> one timeline for the whole scene
    return { shot, start: c.t0 + shift, dur: c.t1 - c.t0, offset: c.t0, in: c.in };
  });
};

/** A self-contained shot (its own clock starting at 0) placed at film time `start`. */
export const single = (shot: ShotDef, start: number, inT?: Transition, rms?: number[], fps = 30): FilmShot => ({
  shot: rms ? { ...shot, audio: { rms, fps, shift: start } } : shot, start, dur: shot.dur, offset: 0, in: inT,
});

export const makeFilm = (id: string, shots: FilmShot[], o: Partial<Film> = {}): Film => {
  const sorted = [...shots].sort((a, b) => a.start - b.start);
  const end = Math.max(...sorted.map((s) => s.start + s.dur));
  return { id, shots: sorted, dur: end + (o.tail ?? 0), ...o };
};

/** Film-level QA: gaps, overlaps, transitions longer than shots, and per-shot spatial warnings. */
export const filmWarnings = (f: Film): string[] => {
  const out: string[] = [];
  for (let i = 1; i < f.shots.length; i++) {
    const a = f.shots[i - 1], b = f.shots[i];
    const gap = b.start - (a.start + a.dur);
    if (gap > 1 / 60) out.push(`gap of ${gap.toFixed(2)} s before ${b.shot.id}`);
    if (gap < -1 / 60) out.push(`${a.shot.id} overlaps ${b.shot.id} by ${(-gap).toFixed(2)} s`);
    const td = b.in && b.in.kind !== 'cut' ? b.in.dur : 0;
    if (td > Math.min(a.dur, b.dur)) out.push(`transition into ${b.shot.id} longer than a shot`);
  }
  return out;
};

// ---------------- SRT ----------------
const tc = (s: string) => {
  const m = s.trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/);
  if (!m) return 0;
  return +m[1] * 3600 + +m[2] * 60 + +m[3] + +m[4] / 1000;
};
/** Parse SRT text. A leading "Name:" on a cue becomes the speaker (`who`); `{word}` emphasis is kept. */
export const parseSrt = (text: string): Cap[] => {
  const blocks = text.replace(/\r/g, '').split(/\n\s*\n/);
  const caps: Cap[] = [];
  for (const b of blocks) {
    const lines = b.split('\n').filter((l) => l.trim() !== '');
    const ti = lines.findIndex((l) => l.includes('-->'));
    if (ti < 0) continue;
    const [a, e] = lines[ti].split('-->');
    let body = lines.slice(ti + 1).join('\n').trim();
    let who: string | undefined;
    const m = body.match(/^([A-Za-zऀ-ॿঀ-৿ .'-]{2,24}):\s*/);
    if (m) { who = m[1].trim(); body = body.slice(m[0].length); }
    caps.push({ s: tc(a), e: tc(e), t: body, who });
  }
  return caps;
};

/** speak windows for an actor from captions whose speaker matches any of `names` */
export const speakFrom = (caps: Cap[], names: string[], shift = 0): [number, number][] =>
  caps.filter((c) => c.who && names.some((n) => n.toLowerCase() === c.who!.toLowerCase())).map((c) => [c.s - shift, c.e - shift]);

/** Wrap captions for the 9:16 frame: ≤ `max` chars per line, ≤ 2 lines per card. Longer cues are
 *  split into consecutive cards, timed in proportion to their text length (speech is ~uniform). */
export const wrapCaps = (caps: Cap[], max = 26): Cap[] => {
  const out: Cap[] = [];
  for (const c of caps) {
    const wrap = (text: string) => {
      const lines: string[] = [];
      let cur = '';
      for (const w of text.split(/\s+/).filter(Boolean)) {
        const plain = (cur + ' ' + w).replace(/[{}]/g, '').trim();
        if (cur && plain.length > max) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
      }
      if (cur) lines.push(cur);
      return lines;
    };
    // prefer card breaks at sentence ends; only long sentences are broken mid-way
    const sentences = c.t.replace(/\n/g, ' ').split(/(?<=[.!?।])\s+/).filter(Boolean);
    const cards: string[] = [];
    let pend: string[] = [];
    for (const sn of sentences) {
      const L = wrap(sn);
      if (pend.length && pend.length + L.length <= 2) { pend.push(...L); continue; }
      if (pend.length) cards.push(pend.join('\n'));
      pend = [];
      for (let i = 0; i < L.length; i += 2) { const chunk = L.slice(i, i + 2); if (chunk.length === 2 || i + 2 < L.length) cards.push(chunk.join('\n')); else pend = chunk; }
    }
    if (pend.length) cards.push(pend.join('\n'));
    const total = cards.reduce((a, x) => a + x.length, 0);
    let t = c.s;
    cards.forEach((txt, i) => {
      const d = (c.e - c.s) * (txt.length / total);
      out.push({ s: t, e: i === cards.length - 1 ? c.e : t + d - 0.05, t: txt, who: c.who });
      t += d;
    });
  }
  return out;
};
