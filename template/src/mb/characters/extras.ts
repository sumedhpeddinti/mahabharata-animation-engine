// Supporting (non-canonical) characters made with the creation kit. Add new ones here, or in an
// episode's own file — any module that runs createCharacter before rendering.
import { createCharacter, COSTUME } from './create';

/** royal messenger (duta): lean, quick, travel-worn courier carrying a sealed palm-leaf letter */
export const DUTA = createCharacter({
  id: 'duta', name: 'Royal Messenger', aliases: ['duta', 'messenger', 'courier'], role: 'court courier of Hastinapura',
  archetype: 'lean', build: { height: 172 }, skin: 'bronze',
  face: { jaw: 'oval', eye: 'almond', nose: 'long', noseLen: 1.1, brow: 1.9, browTilt: 2, mouthW: 0.29, lip: 0.35, cheek: 0.25, tilak: 'dot' },
  hair: { color: '#22170F', style: 'short', length: 0.2, volume: 0.35, facial: 'mustache' },
  costumes: {
    default: COSTUME.messenger({ main: '#2F6E8E', accent: '#EADFC4', trim: '#C8372D', pattern: 'stripes', motif: 'diamond' }),
    dusty: COSTUME.messenger({ main: '#5E6E6A', accent: '#C9BB98', trim: '#8E4A2D', pattern: 'stripes', motif: 'plain' }),
  },
  props: { scroll: { carry: 'hand', side: 'R' } }, gait: 'messenger',
  temperament: 'urgent, deferential before kings, breathless after the road; quick light steps',
});

/** palace guard (dvarapala): broad, upright, spear at rest — a reusable crowd / court extra */
export const DVARAPALA = createCharacter({
  id: 'dvarapala', name: 'Palace Guard', aliases: ['guard', 'dvarapala'], role: 'gate guard of the royal palace',
  archetype: 'broad', skin: 'dusky',
  face: { jaw: 'square', eye: 'narrow', nose: 'broad', brow: 2.4, browTilt: 4, mouthW: 0.31, lip: 0.4, cheek: 0.5 },
  hair: { color: '#18110C', style: 'cropped', volume: 0.3, facial: 'mustache' },
  costumes: { default: COSTUME.guard({ main: '#8E1F24', accent: '#9A8A6A', trim: '#D9A93A' }) },
  props: { spear: { carry: 'hand', side: 'R' }, shield: { carry: 'hand', side: 'L' } }, gait: 'soldier',
  temperament: 'stolid, watchful, still unless ordered',
});
