import { FILM_GITA } from '../../src/mb/episodes/gita/film';
for (const c of FILM_GITA.captions ?? []) console.log(c.s.toFixed(2), c.e.toFixed(2), JSON.stringify(c.t), c.who ?? '');
