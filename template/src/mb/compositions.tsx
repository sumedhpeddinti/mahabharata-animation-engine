import React from 'react';
import { Composition } from 'remotion';
import { RigTest, CastSheet, CAST_IDS } from './tests/RigTest';
import { ShotComp } from './scene/ShotComp';
import { FIXTURES } from './tests/fixtures';
import { FX_CHARIOT, FX_GAITS, FILM_ARCHERY, FILM_TRAVEL_SHORT, FILM_TRAVEL_LONG, LOCATION_SHOTS, FILM_POOJA } from './tests/fixtures2';
import { CharacterSheet, SHEET_PAGES } from './tests/CharacterSheet';
import { ActionSheet, ACTION_LIST } from './tests/ActionSheet';
import { FilmView } from './scene/FilmPlayer';
import { FILM_GITA } from './episodes/gita/film';
import { Film } from './scene/film';

export const FILMS: Film[] = [FILM_GITA, FILM_ARCHERY, FILM_TRAVEL_SHORT, FILM_TRAVEL_LONG, FILM_POOJA];
const SHOTS = [...FIXTURES, FX_CHARIOT, FX_GAITS, ...LOCATION_SHOTS];

const V = { fps: 30, width: 1080, height: 1920 } as const;
export const MBCompositions: React.FC = () => (
  <>
    <Composition id="MB-CastSheet" component={CastSheet as any} durationInFrames={CAST_IDS.length} {...V} defaultProps={{ yaw: 28 }} />
    <Composition id="MB-Sheet-duta" component={CharacterSheet as any} durationInFrames={SHEET_PAGES} {...V} defaultProps={{ id: 'duta' }} />
    <Composition id="MB-Sheet-dvarapala" component={CharacterSheet as any} durationInFrames={SHEET_PAGES} {...V} defaultProps={{ id: 'dvarapala' }} />
    <Composition id="MB-ActionSheet" component={ActionSheet as any} durationInFrames={ACTION_LIST.length} {...V} defaultProps={{ id: 'arjuna', yaw: 20, variant: 'battle' }} />
    <Composition id="MB-RigTest" component={RigTest as any} durationInFrames={30} {...V} defaultProps={{ id: 'arjuna', variant: 'default' }} />
    {SHOTS.map((s) => (
      <Composition key={s.id} id={`MB-${s.id}`} component={ShotComp as any} durationInFrames={Math.round(s.dur * 30)} {...V} defaultProps={{ shot: s, debug: false }} />
    ))}
    {FILMS.map((f) => (
      <Composition key={f.id} id={`MB-film-${f.id}`} component={FilmView as any} durationInFrames={Math.ceil(f.dur * 30)} {...V} defaultProps={{ film: f, debug: false }} />
    ))}
  </>
);
