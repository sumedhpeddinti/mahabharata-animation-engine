# Mahabharata 2D cinematic engine — guide

The engine lives in `src/mb/` and sits beside the original Bangla story mode (`StoryVideo`), which is unchanged.
Every Mahabharata composition id starts with `MB-`. Output is 1080×1920, 30 fps. The design space is 540×960, the same as StoryVideo.

```
src/mb/
  core/math.ts            vectors, easing, seeded noise (no Math.random / clocks → deterministic)
  world/camera.ts         pinhole camera, shot presets (SHOT), mixSpec (camera moves), project()
  characters/             schema, archetypes (body builds), cast.ts (principals), create.ts (creation kit), extras.ts
  rig/                    skeleton + articulated figure: face.tsx, body.tsx, style.tsx (house style), Figure.tsx
  motion/                 gait.ts (walk/run profiles per character), actions.ts (pose clips)
  props/held.tsx          bow, arrows, quiver, mace, sword, spear, shield, conch, flute, scroll
  vehicles/               chariot + articulated horses (4-horse team, reins, rolling wheels, dust)
  env/                    elements.tsx (drawable world objects), locations.ts (location bible), color.ts
  scene/                  types.ts, actor.ts (timeline), Shot.tsx (rendering, framing solver, QA), film.ts / FilmPlayer.tsx (edit),
                          travel.ts (journey sequences), World.tsx (sky, ground, depth sorting)
  episodes/<ep>/          one folder per episode: ingest.json (from MP3+SRT) + film.ts (staging)
  tests/                  fixtures, cast sheet, character sheets, location sheets
tools/                    stills.mjs (render stills + contact sheet), mb_ingest.py (MP3+SRT → JSON), mb_tts_demo.py (test voice)
```

## 1. The core idea: a world, not a picture

Characters, horses, chariots, trees and buildings have **world positions in metres**:
- `x` points right (west → east at Kurukshetra);
- `z` points away from the camera (depth);
- `y` points up.

A camera (target, size, distance, height, yaw) projects the world. Distance and scale are therefore always consistent:
- Two warriors 110 m apart *are* 110 m apart.
- A close-up of one keeps the other 110 m away, off-screen.
- A pull-back reveals exactly what is between them.

Never position a character in screen pixels.

## 2. Episode workflow (MP3 + SRT → film)

1. Put the voice and SRT in `public/mb/<ep>/voice.mp3` and `voice.srt`.
   - In the SRT, write the speaker as a prefix (`Arjuna: …`). This drives lip-sync.
2. Ingest: `python tools/mb_ingest.py public/mb/<ep>/voice.mp3 public/mb/<ep>/voice.srt src/mb/episodes/<ep>/ingest.json`
   - It writes the duration, caption list and per-frame loudness.
3. Write `src/mb/episodes/<ep>/film.ts`. Copy `episodes/gita/film.ts`.
   - Make one `SceneDef` per continuous place and time.
   - Cut it into camera windows with `cutScene`.
   - Key every beat to a caption (`caps[i].s` / `.e`).
4. Register it: add the film to `FILMS` in `src/mb/compositions.tsx`.
5. Check:
   - `npx tsc --noEmit`
   - `node tools/stills.mjs out/check MB-film-<ep>:0,60,120,… --sheet sheet --scale 0.4`, then LOOK at `out/check/sheet.png`.
6. Render:
   ```
   npx remotion render src/index.ts MB-film-<ep> out/<ep>.mp4 --codec h264 --crf 20 --concurrency 8 --browser-executable=<chrome/edge>
   ```

The SRT is the source of truth: stage what the narration says. Do not add story events that the narration does not contain.

## 3. Adding a new character

Use the creation kit (`characters/create.ts`). Put the call in `characters/extras.ts`, or in an episode file that is imported before rendering.

```ts
import { createCharacter, COSTUME } from './create';
export const DUTA = createCharacter({
  id: 'duta', name: 'Royal Messenger', aliases: ['duta', 'messenger'], role: 'court courier of Hastinapura',
  archetype: 'lean', build: { height: 172 },          // lean | athletic | broad | heavy | elder | female | femaleElder | child
  skin: 'bronze',                                      // fair | wheat | bronze | dusky | deep | krishnaBlue | ash | '#hex'
  face: { jaw: 'oval', eye: 'almond', nose: 'long', brow: 1.9, browTilt: 2, tilak: 'dot' },
  hair: { style: 'short', facial: 'mustache' },
  costumes: {
    default: COSTUME.messenger({ main: '#2F6E8E', accent: '#EADFC4', trim: '#C8372D', pattern: 'stripes', motif: 'diamond' }),
    dusty:   COSTUME.messenger({ main: '#5E6E6A', accent: '#C9BB98', trim: '#8E4A2D' }),
  },
  props: { scroll: { carry: 'hand', side: 'R' } },
  gait: 'messenger',
});
```

**What you specify, and what is derived:**
- Shade, highlight and lip colours are derived from the skin tone.
- Costume recipes: `royal`, `warrior`, `courtier`, `sage`, `commoner`, `queen`, `attendant`, `messenger`, `guard`.
- Every costume field can be overridden:
  - `lower`: dhoti, saree, robe, loincloth or trousers, with `pattern` (butta, dots, zari, stripes, checks, leaves, peacock, waves), `motif` border row (lotus, diamond, leaf, dots, flame), `border`, `border2` and `length`;
  - `upper`, `drape` (uttariya, pallu, shawl, sash, with a pattern), `crown` (mukuta, tall, band, tiara, turban);
  - `jewel`: `level` 0–3, necklace, earrings, armlets, bangles, anklets, tikka;
  - `belt` (with hanging tails), `armour`, `blindfold`.
- Principal cast are full `CharacterDef`s in `cast.ts`. They need `canonical: true` and `sourceNotes` saying what is textual and what is artistic interpretation.

**Model sheet:** add a composition to `compositions.tsx`:

```tsx
<Composition id="MB-Sheet-<id>" component={CharacterSheet as any} durationInFrames={SHEET_PAGES} {...V} defaultProps={{ id: '<id>' }} />
```

Then render frames 0–5:

| Frame | Page |
|---|---|
| 0 | Turnaround (front, ¾, side, ¾-back, back) |
| 1 | Expressions |
| 2 | Poses |
| 3 | Scale lineup against the cast |
| 4 | Silhouette |
| 5 | Walk cycle |

The silhouette page must read as a distinct shape. The scale page must look right next to Arjuna, Bhima and Draupadi.

**Variants change costume only.** Use variants for life stages and situations (`battle`, `exile`, `charioteer`, …). A character's identity (face, build, palette family) never changes between variants.

## 4. Creating a new walking style

Gaits live in `motion/gait.ts`, in the `GAITS` table. Each profile is a few numbers:

```ts
messenger: P({ id: 'messenger', notes: 'hurried courier: quick light steps, forward lean, active arms',
  stride: 0.78, speed: 1.6, bounce: 2.4, pelvisTwist: 7, chestCounter: 7, armSwing: 24, elbow: 30, lean: 7, headBob: 0.35, lift: 8 }),
```

| Field | Meaning |
|---|---|
| `stride` | Stride length (relative to leg length) |
| `speed` | Natural walking speed, m/s |
| `bounce` | Vertical bob, cm |
| `pelvisTwist`, `chestCounter` | Hip and shoulder counter-rotation |
| `armSwing`, `elbow` | Arm swing and elbow bend |
| `lean` | Forward lean |
| `headBob` | Head stabilisation |
| `lift` | Foot clearance |
| `width` | Stance width |
| `duty` | Ground contact share of the cycle |
| `run` | `{ stride, duty, lean, arm, knee }`, the profile when running |

Feet are world-locked: the cycle phase integrates distance divided by stride, so feet never skate at any speed. Running blends in automatically above about 1.35× the natural speed.

Set `gait: '<id>'` on the character, or `gait` on an `ActorDef` for one shot. Check it on the character sheet (page 5) and with `MB-fxGaits`.

## 5. Adding expressions and actions

**Expressions:** `rig/expressions.ts`, the `EXPR` table. An expression is a set of face controls:
- `brow`, `browUp`, `lid`, `squint`, `smile`, `open`, `wide`;
- `gaze`, `tear`, `blush`, `tilt`.

Built in: neutral, listening, speaking, joy, grief, anger, fear, determination, surprise, compassion, composure, focus, pain, `devotion` (soft downcast gaze and a gentle smile) and `prayer` (eyes closed).

Add an entry, then use it as `expr: 'name'` or `expr: [{ t, e: 'name' }]` on an actor.

**Actions:** `motion/actions.ts`, the `ACTIONS` table. An action is:
- a duration;
- blend in and blend out times;
- `upperOnly` (layers over walking);
- `hold` (keeps the last pose);
- `keys(d, build, params)`: timed keys of body controls:
  - lean, crouch, chest/pelvis twist, head pitch/yaw/tilt;
  - arms as FK angles (`{ p, a, e }`) or IK targets (`{ ik: [x, y, z], pole }`);
  - hand shapes (fist, open, flat, point, grip, pinch, relaxed).

Add anticipation and follow-through as extra keys. See `bowRelease`, `maceSwing` and `jump`.

Use an action as `acts: [{ t: 2.0, id: 'bowDraw' }, { t: 3.1, id: 'bowRelease' }]`.

Built-in actions:
- **Gestures:** idle, proud, alert, talk, point, stopHand, bless, namaste, bow, give, receive, lookAround, grieve, conch.
- **Body:** kneel, rise, sit (on a seat of height `p.seat` m), jump, fall, fly.
- **Floor sitting and worship:**
  - `sitCross`: stand → sit cross-legged (sukhasana), hands settle on the knees;
  - `meditate`: seated, jnana mudra on the knees, slow breathing;
  - `pooja`: seated, palms join at the chest, rise toward the brow, bow, return;
  - `aarti`: seated, both hands carry the aarti plate in a clockwise circle (loops; give `dur` to change the speed);
  - `offerFlowers`: seated, cupped hands lift flowers to the brow, then release them forward;
  - `sitHeels`: stand → kneel and sit back on the heels (vajrasana);
  - `prayHeels`: on the heels, palms joined, head bowed;
  - `pranam`: from the heels, fold forward with palms on the floor, then rise.

  The seated clips repeat the full seated legs on every key, so you can chain them in any order: `acts: [{ t: 2.6, id: 'sitCross' }, { t: 4.6, id: 'pooja' }, { t: 8, id: 'aarti', dur: 2.6 }]`. To stand up again use `rise`.

**Seated posture tools** (for writing new seated clips):
- `crossLegs(d)` and `heelSit(d)` in `motion/actions.ts` return the pelvis drop and both feet for the two floor postures.
- Leg keys accept `knee: [f, u, l]`, a knee-direction hint relative to the hip (cross-legged knees point outward), and `yaw`, the foot heading in degrees (negative turns the toes inward, 180 puts the foot flat behind for heel-sitting).
- Arm IK keys accept `knee: [f, u, l]`. The hand then targets a point relative to that side's knee instead of the shoulder, so hands rest exactly on the knees whatever the body does.
- Cloth never goes through the floor. Drape ends and sash tails that would go below the ground lie flat and pool outward. A sari spreads over the lap and the folded legs when the pelvis drops.

Check any new clip on the action sheet: `node tools/stills.mjs out/as MB-ActionSheet:<index> --props '{"id":"draupadi","yaw":40,"variant":"default"}'`. It shows the clip at 9 moments; the index is the clip's position in `ACTION_LIST` in `tests/ActionSheet.tsx`.
- **Combat:** bowReady, bowDraw, bowRelease, maceRest, maceSwing, swordStrike, block, spearThrust.

## 6. Creating a new location

Locations are registered in `env/locations.ts` (copy an existing one). A location is world data:
- `palette`: sky gradient, near and far ground, haze, sun, clouds;
- `hazeDist` / `hazeMax`: atmospheric perspective by distance;
- `regions`: ground polygons in metres (roads, rivers with ripples, fields, floors, carpets);
- `objects`: placed elements (`env/elements.tsx`):
  - terrain: mountains, hills, treeline, tree (banyan / sal / mango / ashoka / palm / pine / bush / reed / dry / flowering), rock, grass, lotus;
  - architecture: palace (styles: hastina, indra, dwaraka, panchala, matsya, village, ashram), cityscape, fortWall, hut, tent, pavilion, temple, ghat, well, column, hallWall;
  - props and features: banner, army, dust, throne, lamp, boat, haystack, fence, firePit;
- `scatter`: procedural grass, trees and stones per world cell. Only the cells inside the camera's view are generated, so near grass is never drawn huge;
- `landmarks`: named blocking points (`pandavaFront`, `gate`, `throne`, …). Use these in shots, not raw numbers;
- `bounds`: the camera safety box.

**Depth bands:**

| Band | Depth | Contents |
|---|---|---|
| Foreground | z < 8 m | Props and grass, only near the camera |
| Midground | 8–120 m | Where action happens |
| Background | 120–900 m | City skylines, treelines, hills |
| Far | > 900 m | Mountain ranges |

**Adding a new kind of object:** add a renderer to `ELEMENTS` in `elements.tsx`, plus its height in `elementHeight`. Draw in metres at the object's origin. Use `RI.c(color)` for the haze-adjusted colour and `RI.ink` for outlines, and respect `RI.detail` (full / mid / low) so distant copies stay cheap.

**Check:** every location gets an automatic `MB-loc-<id>` composition: a 4-second lateral dolly that shows the layer parallax.

## 7. Camera shots and moves

Shot presets are in `world/camera.ts`, in the `SHOT` table:

| Preset | Size (m visible vertically) | Distance (m) |
|---|---|---|
| ecu | 0.32 | 1.4 |
| cu | 0.62 | 2.2 |
| mcu | 1.0 | 3.2 |
| medium | 1.7 | 4.8 |
| full | 2.9 | 7 |
| wide | 9 | 16 |
| extremeWide | 40 | 50 |
| establishing | 90 | 110 |
| aerial | 260 | 260 |

A camera key frames a subject. Camera keys are re-resolved every frame, so a key `on` a moving subject is a tracking shot:

```ts
{ t: 0, shot: 'mcu', on: 'arjuna', yaw: -45, lead: 0.3 }                  // front-¾ close-up, lead room to the right
{ t: 0, shot: 'extremeWide', between: ['arjuna', 'karna'], yaw: 72 }       // fits both (framing solver, any distance)
{ t: 0, shot: 'wide', on: 'ch', dx: 1.9, yaw: -62 }                        // vehicle; dx offsets the target in metres
{ t: 0, shot: 'medium', on: 'proj:a1' }                                    // follow an arrow in flight
{ t: 0, spec: { target: [x, y, z], size, dist, height, anchor: [px, py] } } // fully manual
```

**Subjects:** actor id, vehicle id, landmark name, `[x, z]`, or `proj:<projectile id>`.

**Key options:**
- `yaw` orbits the camera around the subject. Positive moves to the subject's left side. Use it to show a face: a character's screen facing is world yaw minus camera yaw.
- `lead` gives lead room.
- `size`, `dist` and `height` override the preset.

**Moves:**
- Give several keys with `ease`. Between keys the camera blends by `mixSpec`, which keeps the subject on its screen path, blends size and distance in log space, and keeps the horizon stable.
- Push-in: wide → mcu on the same subject.
- Pull-out: cu → establishing.
- Pan: the same shot with the subject at different `dx`.
- Orbit: change `yaw`.
- Crane: change `height`.

**New move types:** write a function that returns a `CamKeyDef[]`, for example an orbit helper that emits keys with an increasing yaw.

**Staging rules the QA check enforces** (`validateShot`, shown in the debug overlay):
- An establishing shot must show geography (size ≥ 25 m).
- A travel shot needs a beat.
- No overlapping actors.
- Characters marked as facing each other must face each other.
- Archery opponents in Kurukshetra action shots must be at least 12 m apart.
- Subjects must stay inside the location bounds.

Render a shot with `debug: true` (composition props) to see the ground grid, labels, distances and camera data.

**Keep the 180° line:**
- Pandavas are on the west (screen-left), Kauravas on the east (screen-right).
- In a reverse shot, the subject faces the opposite screen direction. Use the opposite sign of `yaw` and `lead`.

## 8. Creating a cinematic scene

```ts
export const SC: SceneDef = { id, loc: 'kurukshetra', dur, actors: [...], vehicles: [...], projectiles: [...] };
export const FILM = makeFilm('ep', cutScene(SC, [
  { t0: 0,   t1: 4.2, purpose: 'establishing', cam: [ { t: 0, shot: 'establishing', between: ['ch', 'bhishma'] } ] },
  { t0: 4.2, t1: 7.9, purpose: 'dialogue',     cam: [ { t: 0, shot: 'mcu', on: 'arjuna', yaw: -45 } ] },
  { t0: 7.9, t1: 11,  purpose: 'reaction', in: { kind: 'dissolve', dur: 0.3 }, cam: [ ... ] },
], 0, rms, 30), { audio: 'mb/<ep>/voice.mp3', captions: wrapCaps(caps), rms });
```

**Actors:**
- Position: `at: [x, z]` (static) or `path: [{ t, x, z, ease }]`. The character walks with their own gait, turns, and steps in place while turning.
- `face`: a yaw, an actor or vehicle id, or a point. `faceKeys` change facing over time.
- `base` is the stance; `acts` are timed actions.
- `expr` takes an expression name or timed keys.
- `speak: speakFrom(caps, ['Arjuna'])`: lip-sync windows from the SRT speaker. The mouth follows the voice loudness.
- `mount: { vehicle, slot: 'driver' | 'warrior' }` rides a chariot.
- `props` overrides carried props.

**Vehicles:** `{ id, kind: 'chariot' | 'horse', path, horses, flag, lapse }`.

**Projectiles:** `{ id, kind: 'arrow', t, dur, from: actorId, to: actorId | [x, y, z], arc, impact: 'deflect' | 'dust', stick }`.
- An arrow leaves the bow hand and flies a ballistic arc.
- It is drawn readable even in extreme-wide shots (at least 7 px long, with a speed trail).
- Time the archer: `bowDraw`, then `bowRelease`, then the projectile `t` just after the release.

**Transitions** go in a cut's `in`: `{ kind: 'cut' }`, `{ kind: 'dissolve', dur }`, or `{ kind: 'dip', dur, color }`.

**Continuity is automatic:** every cut of one scene samples the same actor timeline. That covers position, facing, walk phase, the expression clock and props.

**Captions:** Mahabharata films do not burn in captions (`FilmView` has `captions = false`). The SRT still drives timing: speech, lip-sync and which character speaks. To show captions for one film, render it with `<FilmView film={...} captions />`. The original StoryVideo pipeline is unchanged.

## 9. Travel sequences

```ts
makeFilm('trip', travelSequence({ id: 'trip', char: 'arjuna', variant: 'battle', mode: 'chariot',
  from: { loc: 'hastinapura', at: 'road' }, to: { loc: 'kurukshetra', at: 'pandavaFront' }, dur: 8 }));
```

The sequence has four beats:
1. Departure: the camera pulls out from the traveller to the establishing view of the origin.
2. Journey: an aerial track across a generated journey world. Origin scenery is at x = 0 and destination scenery at x = D; between them are hills, groves, a river crossing and a road. The palette blends along the way. Time-lapse keeps legs, hooves and wheels at a natural cadence.
3. Reveal: an aerial reveal of the destination landmark.
4. Arrival: a push-in to the traveller arriving.

**Time-lapse and foot sliding:** set `lapse: 'auto'` (the default in travel sequences) on an actor or vehicle. Up to its natural speed (`cadence`, 1.45 m/s walking, 7 m/s chariot) the gait is locked to the distance covered, so feet stay planted on the ground. Only above that speed does the cadence stay natural while the figure covers more ground. The travel paths are built so that this only happens when the camera is far away (aerial and establishing views). Whenever the camera is close, the traveller moves at a real walking pace and slows to a stop on arrival. A fixed number (`lapse: 4`) is still accepted, but the feet slide in close shots.

**Rule for any moving shot you write:** if the camera is closer than `wide`, the path speed must be a believable gait speed (walk 1.2–1.6 m/s, run 3–6 m/s). The camera tracking the walker scrolls the background past him. That is correct, as long as his feet match the ground.

Duration controls the form:
- `dur ≈ 1` is the short form: 6 / 6 / 18 frames, hard cuts.
- Longer durations use dissolves.
- `mode`: `'walk'` or `'chariot'`.
- Interiors cannot be journey ends; travel to or from the exterior location, then cut inside.

## 10. Reusing characters and environments across episodes

- Characters (`cast.ts`, `extras.ts`, created with `createCharacter`) and locations (`locations.ts`) are global registries. Any episode references them by id or alias (`'Partha'` → arjuna, `'battlefield'` → kurukshetra).
- Episode-specific characters or locations belong in the episode folder, created or registered at the top of its `film.ts`. Move them to the shared files when a second episode needs them.
- Never fork a character for a new episode. Add a costume variant (`variants.exile`, `variants.battle`, …). The registry rejects duplicate ids.
- Keep blocking in landmarks (`'pandavaFront'`), so camera and actor positions survive location edits.

## 11. House illustration style (characters)

The style is an Indian storybook painting, shared with the Ramayana builder. The two projects use the same drawing kit for heads and hands (`src/mb/art/`), so characters from both look like they belong to the same book.

**Line and colour:**
- Bold warm-brown ink (`#2B1611`). Its width follows on-screen size (`inkWidth` in `rig/Figure.tsx`).
- Flat rich colour plus one warm shade shape (never grey): `shade()` mixes towards `#3A1830`, `lite()` towards `#FFF3D0`.
- Gold detail: `GOLD` and `GEM` in `rig/style.tsx`, and `P.gold` in `art/theme.ts`.

**Heads (`art/Head.tsx`, driven by `rig/headArt.tsx`):**
- The face outline, eyes, nose, mouth, ears and hairline are hand-drawn for three views: front, three-quarter and profile. The renderer blends between them as the head turns, so a turning head stays a designed drawing at every angle. A separate back-of-head drawing takes over past 100°.
- Eyes: almond white, a large iris with pupil and highlight clipped to the eye, a heavy upper-lid lash shape (kohl for women and for `eye: 'large'`), a lower lid and a lid crease.
- Filled tapered brows, a nose line, coloured lips (open mouth with teeth and tongue), a cheek shade strip, blush for women.
- Forehead marks: `tilakU` (Vaishnava U), `tilakLine`, `bindi`, `tripundra`.
- Moustache (`thin`, `full`, `royal`), beard (`short`, `long`), age lines, tears.
- Hair: a cap with highlight strands. Behind the body: long or loose hair, a braid with flowers, or a bun with a pearl ring.
- Headwear (`art/Headwear.tsx`): kirita, mukutaPeacock (Krishna), circlet, prince, queen, lanka, turban, pagri, veil, jata, beads (ascetic top-knot), knot, feathers, flowers, flowerCrown, tikka, horns, rays, helmets. `metal` recolours a crown, for example silver for Bhishma.
- Blindfold (Gandhari): a wrapped band clipped to the face, with a knot and tails at the back.

`rig/headArt.tsx` measures the solved 3D head frame each frame:
- where the head is on screen;
- which way it faces (mirror);
- how far it is turned (0° front … 90° profile … 180° back);
- how it is rolled.

It then draws the art head there. `artDesign`, `artCostume` and `artExpr` translate our `CharacterDef`, `Costume` and `Expr` into art parameters. **To change how a face type looks, edit the tables at the top of `headArt.tsx`** (`JAW`, `EYE`, `HAIR`, the crown mapping), not every character.

**Hands (`art/Hand.tsx`):** a palm plus two-segment fingers and a thumb. Shapes: relaxed, open, fist, point, bless (abhaya), fold, cup, draw (bowstring hook). Rig shapes map through `ART_HAND` in `rig/body.tsx`. Hands shorten when the hand points at the camera.

**Cloth:**
- Woven pattern fills: butta, dots, zari, stripes, checks, leaves, peacock, waves.
- Border bands with a gold line and a motif row. Pleat fan with zigzag trim; fold lines in the shade colour.
- **Drapes** (uttariya, pallu, shawl, sash) are flat cloth bands, not ropes. Both edges are offset from a smooth centre line, the band widens towards the free end, and the end is square with a woven border block and fringe. There is a shade on the far edge, a gold edge line and a fold line. See `strip()` in `rig/body.tsx`, and the `w0` / `w1` / `end` options for the width profile.

**Proportions:** `STYLE_HEAD` (1.32) in `characters/archetypes.ts` scales every head. Adults are about 5.5 heads tall, as in the Ramayana builder. Children get bigger eyes automatically.

**Level of detail:** detail drops with on-screen size:
- full: everything, including patterns, studs and fringe;
- mid: illustrated head and hands, no motif rows or bead rows;
- far: illustrated head, simple hands, silhouette, colours and the main gold;
- tiny: a flat figure with a simple head.

A 6-pixel soldier and a 1,200-pixel close-up therefore both read well and render fast.

## 12. Rendering performance rules

- No SVG filters (blur, glow, grain, drop shadows) in MB films. Haze is a colour mix, and shadows are flat ellipses.
- Off-screen and sub-pixel items are culled. Scatter exists only in view cells, capped at 900 per rule.
- Cloth patterns are `<pattern>` tiles drawn only at full detail.
- Use `--concurrency` up to the number of cores.
- Measured: the 28 s Gita scene (843 frames) renders in 277 s with 8 workers on this machine. Single-frame cost:

| Shot type | Time per frame |
|---|---|
| Close-ups | 0.8–1.3 s |
| Kurukshetra wides with both armies | 1.5–2 s |
| Dense forest wides | 3–3.5 s |

## 13. QA checklist before delivering an episode

1. `npx tsc --noEmit` is clean.
2. A contact sheet with one still per shot and per caption has been looked at:
   - faces are visible in dialogue shots;
   - the 180° line is kept;
   - distances are plausible (warriors 50–120 m apart in battle);
   - nobody floats or slides;
   - captions are not cut off.
3. `debug: true` stills for any shot with warnings.
4. Render, then `ffprobe` shows 1080×1920 at 30 fps, and the duration equals the voice duration. Check audio with `volumedetect`.
5. Pull 4–8 frames from the MP4 at caption midpoints and confirm that the speaker's mouth is open on their lines and closed otherwise.

## 14. Drawing toolkit: add a new face feature, crown or hand shape

| You want | Edit | How |
|---|---|---|
| A new crown or headdress | `art/Headwear.tsx` | Add the name to `Headwear` in `art/types.ts`, then add a `case` that draws it in **head space**: skull centre (0, 0), radius about 62, facing +x, y down, top of the head at y = −62. Wrap it in `wrap(...)` so it leans with the head turn, use `band()` for the jewelled headband and `jewel(x, y, scale, colour)` for set stones. `cx` is where the front centre is at the current turn. Then map a `Costume.crown.type` to it in `artCostume` (`rig/headArt.tsx`). |
| A new forehead mark, beard or moustache | `art/Head.tsx` | Add the option to `FaceSpec` and draw it next to the existing ones. Use `q(front, threeQuarter, side)` for any x coordinate so it follows the head turn. |
| A new expression | `rig/expressions.ts` | Add an `EXPR` entry (brow, browUp, lid, squint, smile, open, wide, gaze, tear). `artExpr` converts it. Check it on sheet page 1. |
| A new hand shape | `art/Hand.tsx` | Add to `SHAPES`: palm path, fingers as `[baseX, baseY, knuckleX, knuckleY, tipX, tipY]`, and thumb. Hand space: wrist (0, 0), fingers along +x, about 25 units long. Then map a rig shape to it in `ART_HAND` (`rig/body.tsx`). |
| A new garment | `rig/body.tsx` | Build it from rig joints with `pr()` (project) and `zz()` (depth), and return parts `{ key, z, el }`. For hanging cloth, reuse `strip(points3D, width, colour, key, zBias, { w0, w1, end })`. |

Always check a change on the character sheet (pages 0–5) **and** in a wide shot. A detail that looks good in close-up must not turn to noise at 40 px.

## 15. Props, weapons, bows and arrows

Props are `HeldFn`s (`props/held.tsx`): functions that receive the solved rig and return parts attached to rig anchors (wrist, hand direction, upper back). They can never float away from a hand.

**Giving a character a prop:**
- Permanently: in the character's `props` (`characters/cast.ts`), for example `{ bow: { carry: 'hand', side: 'L', color: '#7A4A22' }, quiver: { carry: 'back' } }`.
- For one shot: `props: { mace: { carry: 'hand', side: 'R' } }` on the `ActorDef`.
- A one-off custom prop: `held: [myProp()]`.

**Available props:** `bowProp`, `quiverProp`, `maceProp`, `swordProp`, `spearProp`, `shieldProp`, `conchProp` (raised by the `conch` action), `fluteProp`, `scrollProp`, `thaliProp` and `flowersProp`.
- `thaliProp`: the aarti plate. It shows automatically during the `aarti` clip, or permanently with `props: { thali: { carry: 'hand' } }`. A brass plate carried level between both palms, with a lit diya, flowers, rice and a kumkum bowl.
- `flowersProp`: shows automatically during `offerFlowers`. Petals sit in the cupped hands and arc forward and fall after the release.
- `flameEl` and `diyaEl` are exported helpers for a flickering lamp flame or a clay or brass diya. Flames are deterministic in time, with no randomness.

**The bow:**
- A recurved stave perpendicular to the bow-hand forearm.
- The string runs tip to tip. While drawing, it bends to the drawing hand.
- The arrow is nocked on the string and rests across the bow hand.

The bow state comes from the archery actions automatically:

| Action | Effect |
|---|---|
| `bowReady` | Arrow nocked. Use `p: { empty: true }` for no arrow. |
| `bowDraw` | String pulled back with anticipation (`aim` = elevation). |
| `bowRelease` | The string snaps forward and the arrow leaves the bow. The draw hand follows through past the ear. |

**Arrows in flight** are `projectiles` on the shot (world space, so they cross the real distance between archers):

```ts
projectiles: [
  { id: 'a1', kind: 'arrow', t: 2.4, dur: 0.9, from: 'arjuna', to: 'karna', impact: 'deflect' },
  { id: 'a2', kind: 'arrow', t: 4.0, dur: 1.1, from: 'karna', to: [10, 0, 22], arc: 2.5, impact: 'dust', stick: true },
]
```

- An arrow leaves from the archer's bow hand and follows a ballistic arc (`arc` is the apex height in metres). It always points along its velocity.
- `impact`: `deflect` (spark and ricochet), `dust` (ground puff) or `none`. `stick` keeps it stuck in the ground.
- Time `t` must match the `bowRelease` key of the shooter, so the arrow leaves exactly when the string snaps.
- To follow an arrow with the camera, use the subject `proj:a1` in a camera key (for example an insert key `{ t: 0, shot: 'medium', on: 'proj:a1', lead: 0.25 }`, as in `tests/fixtures2.ts`).

**A new prop:**
1. Write `export const discusProp = (o = {}): HeldFn => (c) => { const h = hand(c, 'R'); return [{ key: 'disc', z: h.z + 0.2, el: <g>…</g> }]; };`
2. Draw in figure centimetres around `h.grip`, rotated along `h.dir`. Use `c.ow` for the ink width and `c.ink` for the ink colour, and keep fine detail behind `c.lod === 'full'`.
3. Add a slot to `PropSlot` (`characters/schema.ts`) and one line in `scene/actor.ts` (`if (pr.discus …) held.push(discusProp(…))`) if it should be selectable from character data.

**Chariot and horses:**
- Side-view horses and the chariot never foreshorten below 80% of their length. A flat side drawing squashed by a steep camera angle reads as a crumpled cut-out.
- The four horses fan out as in miniature painting: each farther horse is ahead, higher and slightly darker. Only the nearest horse shows its far-side legs.
- Frame the whole team: it is about 6.5 m long, so use `wide` with `size` ≥ 10 in portrait, camera yaw within ±25°, and `dx ≈ 2` to centre on the team rather than the chariot box.
- To film someone inside the chariot after they sit or kneel, raise the camera (`height` ≈ 3.5–4) and look down over the rail. From eye level the side panel hides them.
- `flag.emblem: 'hanuman'` draws Arjuna's Kapidhvaja emblem; any other value is a colour disc.
- A carried prop can be put down mid-scene with `until: <seconds>`, for example `props: { bow: { carry: 'hand', until: 19.5 } }` (Arjuna casting aside the Gandiva). The `despair` action sinks a character onto their heels, head bowed into one hand.

**Altar (`altar` element):**
- A two-tier pedestal with a cloth, and a shrine niche with a linga.
- A marigold garland, a kalash with mango leaves and coconut, and a fruit plate.
- Brass samai lamps with live flames, and a rangoli.
- Place it like any element: `{ kind: 'altar', x, z, s }`.

The `poojaRoom` location uses it. The altar stands to the right of the worshipper's mat, so the worshipper faces it in profile. Keep the camera at yaw −15…−45 there: interiors are walls of flat cut-outs and don't survive the camera turning 90°. See `FILM_POOJA` in `tests/fixtures2.ts` for a complete scene: walk in, sit, pray, aarti, flower offering, with five camera windows.

## 16. Building a background, step by step

Worked example: the Hastinapura gateway (`fortWall` with `gate: true` in `env/elements.tsx`).

1. **Plan the depth bands first.** Far: mountains (3200 m) and hills. Background: city skyline (420 m) and palace (190 m). Midground: fort wall and gate (100 m). Foreground: trees and banners (20–70 m), with the paved road and plaza on the ground.
2. **Ground before objects.** Add `regions`: polygons in metres. `paving: 1.6` draws stone joints in true perspective, clipped to the region, and stops when joints get closer than 2 px. Use `water: true` for animated ripples.
3. **One element per building type.** Draw in metres with the origin at ground centre and y up as negative. Build it from:
   - a body (flat fill and ink);
   - ONE shade side (`shade(colour, 0.15)` on the right third);
   - trim bands (`st.trim`);
   - openings (`shade(st.wall2, 0.45–0.6)`);
   - a roof (`st.roof`).
   Use the `ARCH` style table so the same building works for Hastinapura, Indraprastha, Dwaraka, Panchala and the rest.
4. **Detail tiers.** Joints, studs, bead rows and fringe go behind `r.detail === 'full'`. Bands and windows go behind `r.detail !== 'low'`. The silhouette and main colours are always drawn.
5. **Register the size** in `elementHeight` / `elementHalfW`, so off-screen copies are skipped.
6. **Check it:** render `MB-loc-<id>` (lateral dolly: the layers must slide at different speeds) and at least one close shot of a character in front of it.

The gateway uses this kit:
- stone courses and running-bond joints;
- rounded merlons;
- bastion towers with domed chhatri pavilions;
- a torana frame round a pointed arch;
- studded wooden doors standing ajar;
- three carved bands;
- lamp niches;
- a three-tier gopuram roof with pavilion rows and a barrel crown with kalasha finials.

Copy the pattern for temples, palace fronts or ghats.

## 17. Tools

| Tool | What it does |
|---|---|
| `node tools/stills.mjs out/x MB-film-gita:60,200 MB-CastSheet:0-17 --sheet name` | Bundles once and renders any frames of any composition to PNG (1080×1920). `--sheet` tiles them into a contact sheet. `--props '{"id":"bhima"}'` overrides props, for example to render any character's sheet through `MB-Sheet-duta`. |
| `python tools/mb_ingest.py public/mb/<ep>/voice.mp3 public/mb/<ep>/voice.srt src/mb/episodes/<ep>/ingest.json` | MP3 + SRT → duration, per-frame loudness (lip-sync) and captions with speakers (`Name:` prefixes). |
| `python tools/mb_tts_demo.py` | Builds a test voice track with Windows voices. For pipeline tests only; real episodes use your MP3. |
| `npx remotion render src/index.ts MB-film-<id> out/<id>.mp4 --codec h264 --crf 20 --concurrency 8` | Final render. Add `--browser-executable` if Chrome is not installed. |
| `npx remotion studio` | Scrub any composition interactively. |
| `MB-CastSheet`, `MB-Sheet-<id>`, `MB-loc-<id>`, `MB-fx*` | QA compositions: the whole cast, model sheets, location dollies and the spatial test fixtures. |

