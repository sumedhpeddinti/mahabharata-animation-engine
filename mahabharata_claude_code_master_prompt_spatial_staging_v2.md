# Master Prompt for Claude Code: Complete Mahabharata Animation-System Upgrade

**Deliverable:** Upgrade the existing `bhul-bill-video-builder` skill into a reusable, production-oriented 2D illustrated animation system for Mahabharata stories. This document contains 3,210 numbered implementation requirements, including a critical spatial-staging and camera-distance addendum. Treat them as engineering, art-direction, animation, documentation, and visual-QA instructions that must be implemented and verified in the repository.

**How to use:** Open the actual existing skill directory in Claude Code, make the uploaded project available in that workspace, and paste this entire prompt. Give Claude Code permission to inspect and edit the project, install dependencies only when justified, render test frames, and run the existing video workflow. Do not paste only a summary of this prompt.

## Project facts to verify before editing
The supplied skill is a Remotion + React + TypeScript project. Its current documented workflow accepts a voice MP3 and matching SRT, builds a vertical 1080×1920 video at 30 fps, and uses a 540×960 design canvas. The existing skill files include `SKILL.md`, `template/src/figures.tsx`, `kit.tsx`, `scenes.tsx`, `data.ts`, `Video.tsx`, `chrome.tsx`, `theme.ts`, `Root.tsx`, and supporting render tools. Confirm every path in the real workspace before using it; do not assume the repository is unchanged.

The current code has limited character poses and simplified crowd figures. The purpose of this upgrade is to replace that limitation with an extensible character-art, rigging, gait, environment, prop, camera, and scene-authoring system. Preserve the existing MP3/SRT workflow and make the Mahabharata visual mode additive and maintainable.

## Non-negotiable project rules
- This is an implementation task. Do not stop after writing advice, an architecture proposal, or a design document.
- Inspect the whole skill before editing, then make changes in staged, testable modules.
- Do not replace the existing project with an unrelated app or rebuild the workflow from scratch without a measured reason.
- Do not break MP3 ingestion, SRT wording, caption timing, audio duration, RMS/lip-sync, SFX, Remotion composition registration, or final MP4 delivery.
- The supplied MP3 and SRT remain the source of truth for each episode. This skill animates a supplied narration; it does not invent, rewrite, or expand the story.
- Do not add an event, character, relationship, weapon, location, quotation, death, injury, or divine action that the narration does not establish.
- Mahabharata traditions and retellings differ. Respect any source edition or regional version named by the user; do not silently merge conflicting accounts.
- If no source version is specified, use a restrained, broadly recognisable epic-inspired interpretation and avoid stating disputed visual details as universal facts.
- Make visuals beautiful through design, composition, linework, silhouette, material treatment, and animation rather than expensive rendering effects.
- No heavy 3D, real-time cloth simulation, global illumination, volumetric lighting, costly blur stacks, or obligatory drop shadows.
- Flat colour, selective cel shading, layered SVG illustration, deterministic frame-based movement, and reusable vector parts are the preferred rendering approach.
- Keep all animation deterministic: the same input frame and data must always produce the same output.
- Never claim a character, gait, location, or transition works until it has been rendered and visually inspected.
- When a feature cannot be completed, implement the best working version, document the limitation, and continue with other useful work.

## Required overall result
Build a reusable Mahabharata animation toolkit that allows an episode creator to stage narrative scenes with consistent characters, individual walk cycles, differentiated movement styles, expressive acting, weapons and prop interactions, distinct locations, layered backgrounds, camera language, seamless cuts, narration-synchronised captions, and fast rendering. A developer must be able to add a new character or location through documented steps without copying an entire scene or writing a one-off animation system.

## 3,000 core numbered implementation requirements

## 1. Mission, scope, and required production outcome
These requirements define what the upgrade must accomplish. Treat them as acceptance constraints, not optional inspiration.
0001. Create a dedicated Mahabharata visual mode without deleting the legacy video mode.
0002. Make the new mode suitable for a continuing series rather than a single demonstration video.
0003. Prioritise the clarity of the narrated event over decorative motion.
0004. Ensure each scene communicates one readable story beat at phone-screen size.
0005. Give every principal character a recognisable silhouette before facial details are visible.
0006. Give each recurring location a recognisable architectural or natural landmark.
0007. Create reusable character rigs rather than embedding independent character drawings in scenes.
0008. Create reusable environment kits rather than redrawing the same palace or forest in each episode.
0009. Create reusable movement profiles rather than animating each walk from scratch.
0010. Create reusable action choreography blocks for recurring action types.
0011. Keep the style premium, hand-illustrated, expressive, and suitable for a serious epic.
0012. Avoid the visual language of a generic corporate explainer or infographic.
0013. Avoid a stick-figure aesthetic for any named or foreground character.
0014. Avoid making all male characters share the same torso, face, beard, crown, and gait.
0015. Avoid making all female characters share one face, body shape, hairstyle, and costume.
0016. Avoid making every antagonist look monstrous or every hero look identical.
0017. Let age, role, temperament, physical ability, and narrative context shape the design.
0018. Give quiet scenes the same attention to visual quality as battle scenes.
0019. Give political, emotional, devotional, domestic, and philosophical scenes distinct visual treatment.
0020. Keep character acting understandable without relying on dialogue text.
0021. Keep costume and prop details legible at the final vertical output resolution.
0022. Use detail strategically: most detail belongs near the focal character or important object.
0023. Use simpler shapes for distant crowds and scenery to preserve render speed.
0024. Use a stable identity guide so different episodes look like one series.
0025. Use a stable scene grammar so users can recognise the visual language across episodes.
0026. Allow episode-specific costume variants without changing a character identity.
0027. Allow a new character to inherit a rig archetype while retaining a distinct design.
0028. Allow a new background to reuse architecture and foliage modules without looking like a recolour.
0029. Ensure camera framing supports the mobile 9:16 composition.
0030. Keep title chips, page branding, and captions clear of faces and essential action.
0031. Keep all essential visual information within the defined safe area.
0032. Preserve 30 fps unless the existing pipeline or user explicitly requires another rate.
0033. Preserve the 1080×1920 final output unless the user requests otherwise.
0034. Keep the internal 540×960 coordinate system if it remains the best fit for the template.
0035. Use explicit scale conversion so line widths and detail remain predictable.
0036. Build a small but complete representative test episode before expanding the full asset library.
0037. Build a reusable test character that proves the new-character workflow.
0038. Build a second test location that proves the background workflow.
0039. Build a gait test sheet with multiple body types and characters.
0040. Build an interaction test scene with two characters passing and exchanging an object.
0041. Build an action test scene with a controlled weapon movement and clear staging.
0042. Build an environment test scene with foreground, middle-ground, and distant layers.
0043. Measure render time on the actual available environment rather than guessing.
0044. Keep the implementation understandable to a future developer who did not write it.
0045. Document what is genuinely implemented and what remains planned.
0046. Prefer a reliable, visually strong system over an unfinished list of ambitious features.
0047. Ensure a new story episode can reuse the toolkit through scene data and composition.
0048. Ensure a new character can be added without modifying existing character files unnecessarily.
0049. Ensure a new location can be added without changing unrelated scenes.
0050. Ensure the user can select an appropriate character variant in a scene.
0051. Ensure the animation engine can place characters at a consistent ground level.
0052. Ensure characters can face left, right, camera, and a three-quarter direction.
0053. Ensure actors can move in screen space without their feet sliding uncontrollably.
0054. Ensure props remain attached to the intended hand or body attachment point.
0055. Ensure character depth order can be adjusted for foreground and background staging.
0056. Ensure crowd figures never replace a principal character rig in close shots.
0057. Ensure scene code describes storytelling and layout rather than low-level anatomy.
0058. Keep visual code modular enough to refine the look without rewriting scene timing.
0059. Keep scene timing and illustration components independent wherever practical.
0060. Keep audio and caption data independent from character art data.
0061. Provide sensible defaults so a scene author does not have to configure every tiny animation detail.
0062. Provide explicit overrides for unusual story actions.
0063. Provide safe fallback rendering when an optional costume or prop asset is missing.
0064. Prevent missing asset data from crashing the entire episode render.
0065. Prevent duplicate SVG IDs when the same character or prop appears more than once.
0066. Prevent inconsistent random variation between separate renders of the same frame.
0067. Prevent clipping of crowns, bows, flags, hair, and weapons at the edge of the frame.
0068. Prevent characters from covering important captions or scene tags.
0069. Prevent background detail from visually overpowering the speaker.
0070. Prevent unnecessary animation from distracting from narration.
0071. Use animation to clarify intent, physical action, and emotional state.
0072. Use the smallest effect that achieves the desired visual result.
0073. Keep the codebase free of placeholder-only modules at completion.
0074. Keep the skill instructions aligned with the actual project behaviour.
0075. Run real visual tests before declaring the upgrade finished.
0076. Provide a truthful final implementation report with tested and untested items separated.
0077. Keep the upgrade extensible for future episodes and supporting characters.
0078. Keep the final project fast enough for practical repeated production.
0079. Create a final preview that compares the old visual system with the new art direction using the same scene beat.
0080. Ensure the system can produce both restrained intimate episodes and large-scale battlefield episodes from the same underlying component library.

## 2. Full repository audit and safe migration
Audit the existing skill before implementation. Treat the following as a mandatory discovery checklist.
0081. Find the actual skill root and record its absolute path before editing.
0082. Read the complete `SKILL.md`, not only its opening paragraph.
0083. List every file inside the skill directory and identify its role.
0084. Inspect the complete `template/src` directory and supporting tools.
0085. Inspect package scripts, dependency versions, and Remotion configuration.
0086. Inspect the composition ID and composition registration path.
0087. Inspect the current `Person` implementation and every prop it accepts.
0088. Inspect the current `Mini` implementation and where crowd figures are used.
0089. Inspect the shared `Stage` component and the SVG coordinate system.
0090. Inspect `useT`, local time helpers, interpolation helpers, and spring helpers.
0091. Inspect the current palette and identify which colours are hard-coded in components.
0092. Inspect `scenes.tsx` and map all reusable example scene patterns.
0093. Inspect `data.ts` and identify the current caption, speaker, and sound data contracts.
0094. Inspect `chrome.tsx` and document the caption and scene-tag safe areas.
0095. Inspect audio duration calculation and RMS data generation.
0096. Inspect any code that derives scene boundaries from SRT timestamps.
0097. Inspect SFX generation and how audio layers are composed.
0098. Inspect the render command and browser executable detection.
0099. Inspect all current font loading and Unicode handling.
0100. Inspect existing output file naming and delivery procedure.
0101. Run the current type-check before changing code and record existing failures.
0102. Render one baseline still from the current project and inspect it.
0103. Create a concise architecture map of current modules and dependencies.
0104. Identify code that can be retained without modification.
0105. Identify code that needs a compatibility wrapper.
0106. Identify code that must be refactored for reusable rigs.
0107. Identify code that must be refactored for environment layers.
0108. Identify code that must be refactored for animation profiles.
0109. Identify code that must be refactored for camera control.
0110. Identify code that must be refactored for scene metadata.
0111. Identify all currently implicit assumptions about language or narration.
0112. Identify any Bangla-only instructions that should remain legacy-specific.
0113. Identify any scene examples that are not suitable for Mahabharata mode.
0114. Identify any asset paths that assume a fixed working directory.
0115. Identify any browser APIs or nondeterministic values used during rendering.
0116. Identify any SVG filters that may cause expensive render cost.
0117. Identify any repeated inline shapes that should become reusable components.
0118. Identify any shared SVG definitions that may collide when duplicated.
0119. Identify any animation helper that relies on wall-clock time.
0120. Identify any current layout that assumes only one or two characters per scene.
0121. Identify whether the current camera is fixed or can be moved safely.
0122. Identify the actual maximum practical Remotion concurrency on this machine.
0123. Check Node, npm, ffmpeg, Python, NumPy, and Chromium availability.
0124. Check available memory and CPU threads before selecting render concurrency.
0125. Check installed font packages and fallback font behaviour.
0126. Check whether generated SFX assets are static or created during each render.
0127. Check whether current backgrounds are recreated on every frame or memoised.
0128. Check whether large SVG groups are needlessly animated.
0129. Check whether scene components can be split without changing output timing.
0130. Write down the existing MP3-to-MP4 workflow before making changes.
0131. Keep the original project recoverable until the new mode passes its test suite.
0132. Use a separate branch or a reversible sequence of small commits when available.
0133. Create backups before replacing a high-risk shared module.
0134. Do not rename existing public APIs without updating every call site.
0135. Add new modules beside current ones before moving legacy functionality.
0136. Run type checks after each significant module migration.
0137. Run a baseline render again after shared helpers change.
0138. Keep an implementation log of files changed and tests run.
0139. Do not install an animation library unless its benefit is demonstrated.
0140. Do not install a large art dependency for basic SVG functionality.
0141. Do not rely on network resources during frame rendering.
0142. Do not rely on external image URLs for required character assets.
0143. Keep all essential fonts and assets locally available in the project.
0144. Check that the final render can run in the same environment as the original skill.
0145. Preserve the original composition name or provide a tested compatibility alias.
0146. Confirm the CLI command still resolves the expected Remotion composition.
0147. Create a small migration note before editing the character API.
0148. Keep current example scenes labelled as examples rather than canonical story scenes.
0149. Identify the best place for character registry exports.
0150. Identify the best place for environment registry exports.
0151. Identify the best place for gait and action profile exports.
0152. Identify the best place for camera and transition helpers.
0153. Identify the best place for test fixtures and visual test scenes.
0154. Identify where the New Character Guide should live.
0155. Identify where the New Background Guide should live.
0156. Identify where the Mahabharata style guide should live.
0157. Identify whether skill metadata needs a Mahabharata-use description.
0158. Keep user-facing instructions concise while keeping developer guides detailed.
0159. Use actual repository findings rather than assuming the previous file layout is unchanged.
0160. Check package-lock consistency and avoid an unreviewed major dependency upgrade during the visual refactor.

## 3. Mahabharata source fidelity, chronology, and cultural care
The Mahabharata has multiple textual and performance traditions. Follow the episode source and avoid unsupported certainty.
0161. Treat the episode MP3 and SRT as authoritative for what the video depicts.
0162. Never silently rewrite SRT wording to improve the narration.
0163. Never insert a line of dialogue that does not exist in the narration.
0164. Never add a plot event simply because it is familiar from a television adaptation.
0165. Never combine conflicting regional versions without an explicit user decision.
0166. Add a source-tradition setting that can record a named edition or retelling.
0167. Allow the setting to remain unspecified when the user has not named a source.
0168. Distinguish a visual interpretation from a claim of historical reconstruction.
0169. Do not describe all traditional visual conventions as historically verified facts.
0170. Keep source-dependent costume and weapon choices configurable.
0171. Keep names and spellings consistent with the supplied SRT.
0172. Preserve the user’s pronunciation and transliteration when provided.
0173. Keep alternate names linked to a stable character ID rather than creating duplicate people.
0174. Distinguish a character title from a separate character identity.
0175. Distinguish Devavrata as a young character from Bhishma in old age through a life-stage variant.
0176. Distinguish Krishna as diplomat, guide, and charioteer through context-specific blocking rather than changing identity.
0177. Do not show a character at a location before the narration places them there.
0178. Do not show a weapon before it appears in the narration or source context.
0179. Do not depict a death, injury, or vow before its narrative beat.
0180. Do not change the order of the narrated events for visual convenience.
0181. Do not imply a character’s inner thoughts unless the narration communicates them.
0182. Do not invent a quotation and attribute it to Vyasa or a named source.
0183. Do not label a passage as a direct Sanskrit quotation unless exact text is supplied and verified.
0184. When the narration quotes a verse, show only the supplied wording unless asked otherwise.
0185. When an exact verse is not supplied, use visual storytelling rather than fabricated text.
0186. Keep the Bhagavad Gita scene visually composed and respectful when included.
0187. Do not insert a universal religious interpretation into a narration that is simply retelling events.
0188. Do not flatten philosophical dialogue into a generic action montage.
0189. Do not turn a moral dilemma into a simplistic hero-versus-villain graphic.
0190. Depict complex characters with emotional nuance where the narration supports it.
0191. Do not imply that every action by a revered figure is beyond narrative examination.
0192. Do not use parody or modern meme imagery in a serious epic scene unless explicitly requested.
0193. Do not use present-day uniforms, guns, buildings, vehicles, or logos as visual shorthand.
0194. Do not use European medieval armour or castles as default ancient Indian visual language.
0195. Do not treat all kingdoms as visually interchangeable gold palaces.
0196. Do not assume all warriors wear identical armour.
0197. Do not assume every character has a crown or royal jewellery.
0198. Do not give ascetics lavish royal ornaments without narrative reason.
0199. Do not add supernatural anatomy or extra limbs unless the source and scene require it.
0200. Do not make the full cast blue-skinned or gold-skinned by default.
0201. Use source-sensitive restraint for divine, semi-divine, and extraordinary births.
0202. Keep the difference between divine presence and decorative glow clear.
0203. Use visual motifs purposefully rather than adding random sacred symbols.
0204. Keep the portrayal dignified and culturally respectful.
0205. Use no graphic gore; communicate battlefield stakes through framing, reaction, dust, damage, and aftermath.
0206. Keep any injury visual non-gratuitous and proportional to the supplied narration.
0207. Use a consistent visual rule for weapons being carried, drawn, released, or put away.
0208. Keep character relationships coherent in blocking and eye lines.
0209. Keep family relationships and alliances coherent when staging groups.
0210. Keep each army’s allegiance readable through banners, armour accents, and formation placement.
0211. Do not invent a flag or insignia and claim it is canonical.
0212. Mark invented design details internally as art-direction choices when source certainty is low.
0213. Keep a source note for any major visual decision that depends on a particular retelling.
0214. If two versions disagree, avoid showing the disputed detail unless the episode names a version.
0215. Use the same convention for chronology across the whole episode.
0216. Keep childhood and adult versions distinct where the narration spans time.
0217. Use costume and body proportion changes to signal ageing without changing core identity.
0218. Keep the Kurukshetra battle chronology aligned to the narration rather than forcing a fixed day structure.
0219. Do not assume all eighteen days are depicted in every battle episode.
0220. Do not depict the Chakravyuha or other formations inaccurately for convenience.
0221. Do not show a chariot action from an impossible physical position.
0222. Do not show archery with the arrow on the wrong side of the bow.
0223. Do not show a mace wielder holding the weapon like a sword.
0224. Do not show reins disconnected from the charioteer or horse team.
0225. Use clear visual conventions for conch blowing, vows, dice play, court assembly, and exile.
0226. Preserve the narration’s emotional emphasis even when a scene has several named characters.
0227. Keep scene tags as navigation aids, not as invented story claims.
0228. Keep visual storytelling subordinate to the source narrative.
0229. If the narration is ambiguous, choose a neutral framing rather than a false certainty.
0230. If the episode has a user-supplied visual reference, use it as a design constraint but not as a source for unseen story facts.
0231. If no reference image exists, use a coherent original interpretation rather than copying a known television design.
0232. Never copy protected character artwork or another creator’s exact scene composition.
0233. Document the visual system as an original interpretation of an epic narrative.
0234. Distinguish Pandava and Kaurava identities through source-aware costume and banner systems without inventing definitive historical uniforms.
0235. Keep aliases and disguised identities during the Virata episode linked to their correct character identities when narrated.
0236. Keep life-stage transitions and different names for one person connected through explicit identity metadata.
0237. Avoid sensationalised or voyeuristic staging of court humiliation, grief, or other traumatic episodes.
0238. Use a source-aware approach to dice, court ritual, vows, assemblies, and marriage ceremonies.
0239. Do not assume that a famous scene must use a popular television adaptation’s visual staging.
0240. Distinguish divine manifestations, celestial weapons, and ordinary physical action with separate visual rules.

## 4. Overall art direction, illustration grammar, and visual polish
The final look should be detailed and premium, but intentionally lightweight to render.
0241. Create an illustrated 2D epic-storybook look with confident, deliberate shapes.
0242. Use hand-designed silhouettes instead of generic template bodies.
0243. Use readable anatomy with clear shoulder, chest, waist, pelvis, and limb relationships.
0244. Use selective internal linework to clarify joints, cloth, armour, and facial structure.
0245. Use a consistent outer contour weight across characters at the same apparent scale.
0246. Use lighter internal detail strokes than the main silhouette outline.
0247. Use flat base colours with limited cel-shading regions.
0248. Use highlights as designed shape accents rather than global lighting effects.
0249. Keep facial details readable at the normal phone viewing size.
0250. Keep ornament density lower on distant characters than on close-up characters.
0251. Use controlled asymmetry so costumes do not feel mechanically mirrored.
0252. Use layered shapes for garment hems, collars, belts, shawls, armour, and jewellery.
0253. Use shape language to distinguish warrior, ruler, sage, attendant, archer, and charioteer.
0254. Use richer line detail for principal characters than for crowd figures.
0255. Use coherent material styles for skin, cloth, metal, wood, leather, stone, water, and vegetation.
0256. Use a limited palette with named tokens rather than ad hoc colour literals.
0257. Create separate palette families for major kingdoms and environments.
0258. Use warm ivory and muted mineral colours for palace interiors where appropriate.
0259. Use deep forest greens and earth tones for forest locations.
0260. Use controlled blues and sea greens for coastal or water settings.
0261. Use dusty ochre, dry earth, and muted sky tones for the Kurukshetra battlefield.
0262. Use refined materials and deliberate patterning for Indraprastha.
0263. Use a distinct architectural language for Hastinapura.
0264. Use a distinct coastal identity for Dwaraka.
0265. Use a distinct court identity for Panchala and Matsya.
0266. Keep gold as an accent rather than filling every surface with gold.
0267. Keep skin palettes consistent per character and life-stage variant.
0268. Keep fabric patterns readable and avoid moire-like dense detail.
0269. Keep background contrast lower than foreground acting faces.
0270. Use depth separation through overlapping shapes and colour grouping.
0271. Use clear foreground, middle-ground, and far-background layers.
0272. Use strong negative space around faces, hands, weapons, and important props.
0273. Keep important silhouettes clear against both light and dark backgrounds.
0274. Use a deliberate composition rather than centring every character.
0275. Vary camera distance and staging while preserving visual consistency.
0276. Use decorative motifs to identify a location or role, not as random filler.
0277. Use carved patterns sparingly on columns, doors, thrones, and chariot panels.
0278. Use fabric border patterns that remain stable when the character moves.
0279. Use non-photorealistic simplification for distant landscapes.
0280. Use static illustrated texture shapes only when they do not raise render cost materially.
0281. Avoid noisy grain as a default look.
0282. Avoid vignette as an automatic treatment for every scene.
0283. Avoid bloom, lens flare, chromatic aberration, and artificial film damage.
0284. Avoid photorealistic textures mixed with flat cartoon characters.
0285. Avoid generic AI-fantasy concept-art visual language.
0286. Avoid excessive ornamental complexity that obscures anatomy.
0287. Avoid decorative particles in every divine or emotional scene.
0288. Avoid thick black outlines if deep warm ink gives a more refined result.
0289. Avoid gradients that band or look inconsistent across SVG layers.
0290. Avoid using blur to hide poorly drawn layer edges.
0291. Ensure the design still looks complete in a static frame.
0292. Ensure the design has enough visual interest without movement.
0293. Create a style board with palette, line weights, facial language, cloth language, and environment examples.
0294. Create a style comparison sheet for close-up, medium, wide, and distant scale.
0295. Create a sample scene using the final style before building the complete cast.
0296. Check the style at 100 percent scale and at a reduced phone-preview scale.
0297. Check that the illustration remains clear in a compressed H.264 export.
0298. Check the style with both light and dark scene backgrounds.
0299. Check the style with multiple skin tones and costume families.
0300. Check the style with male, female, child, elder, and non-human characters when required.
0301. Check that no one character has an unrelated drawing style.
0302. Keep the art direction coherent across dialogue, travel, battle, and philosophical scenes.
0303. Create an explicit visual rule for how divine manifestations differ from ordinary scenes.
0304. Create an explicit visual rule for dream, memory, or flashback scenes if used.
0305. Create a restrained visual grammar for emotional intensity rather than relying on filters.
0306. Create a material and colour reference page that scene authors can consult.
0307. Keep all style-guide examples tied to components that actually exist in the code.
0308. Create a visual hierarchy rule for face, hands, weapon, costume, and background detail so focal information always wins.
0309. Create an age-design rule for children, adults, middle-aged characters, and elders that changes proportions subtly and consistently.
0310. Create a body-shape rule that distinguishes athletic archers, broad mace fighters, sages, rulers, attendants, and travellers.
0311. Create a facial-design rule for different jaw shapes, nose profiles, eye shapes, brow forms, and facial-hair patterns across the cast.
0312. Create a perspective rule for how crowns, ears, jewellery, bows, quivers, and shoulder ornaments change between front and profile views.
0313. Create a line-weight rule that prevents facial details and ornament lines from becoming too heavy in close-ups.
0314. Create a garment-fold rule that uses fold direction to show gravity, drape, and motion without noisy scribbles.
0315. Create a decorative-pattern rule that scales motifs cleanly and avoids flicker when the scene camera moves.
0316. Create an atmosphere rule that uses palette and layer separation rather than expensive haze or blur effects.
0317. Create a battlefield readability rule that reduces distant detail while keeping standards, chariots, formations, and focal fighters distinct.
0318. Create a palace readability rule that uses a small number of recognisable architectural motifs instead of repeating generic columns everywhere.
0319. Create an emotional-scene palette rule that supports grief, tension, devotion, and calm without overpowering skin and costume colours.
0320. Create a final style-audit sheet showing the same character against palace, forest, and battlefield backgrounds.

## 5. Palette, material treatment, and shape-language system
Build a material vocabulary so that the same object type looks consistent across the series.
0321. For skin and complexion, Create a three-tone palette with a base fill, a compact highlight, and a selective shade shape.
0322. For skin and complexion, Define a linework treatment that makes the material readable without photorealistic texture.
0323. For skin and complexion, Define how the material changes appearance in close, medium, and distant shots.
0324. For skin and complexion, Define a movement rule so the material follows its parent object without drifting.
0325. For skin and complexion, Define a phone-size readability rule for its smallest decorative details.
0326. For skin and complexion, Define a restrained accent colour that can be reused across scenes consistently.
0327. For skin and complexion, Define a reusable SVG component or token instead of repeating arbitrary paths.
0328. For skin and complexion, Define a fallback simplified rendering for crowd or distant compositions.
0329. For skin and complexion, Define a contrast test against both warm and cool background palettes.
0330. For skin and complexion, Define an inspection frame that proves the material style works at final scale.
0331. For cotton and fine cloth, Create a three-tone palette with a base fill, a compact highlight, and a selective shade shape.
0332. For cotton and fine cloth, Define a linework treatment that makes the material readable without photorealistic texture.
0333. For cotton and fine cloth, Define how the material changes appearance in close, medium, and distant shots.
0334. For cotton and fine cloth, Define a movement rule so the material follows its parent object without drifting.
0335. For cotton and fine cloth, Define a phone-size readability rule for its smallest decorative details.
0336. For cotton and fine cloth, Define a restrained accent colour that can be reused across scenes consistently.
0337. For cotton and fine cloth, Define a reusable SVG component or token instead of repeating arbitrary paths.
0338. For cotton and fine cloth, Define a fallback simplified rendering for crowd or distant compositions.
0339. For cotton and fine cloth, Define a contrast test against both warm and cool background palettes.
0340. For cotton and fine cloth, Define an inspection frame that proves the material style works at final scale.
0341. For silk and ceremonial fabric, Create a three-tone palette with a base fill, a compact highlight, and a selective shade shape.
0342. For silk and ceremonial fabric, Define a linework treatment that makes the material readable without photorealistic texture.
0343. For silk and ceremonial fabric, Define how the material changes appearance in close, medium, and distant shots.
0344. For silk and ceremonial fabric, Define a movement rule so the material follows its parent object without drifting.
0345. For silk and ceremonial fabric, Define a phone-size readability rule for its smallest decorative details.
0346. For silk and ceremonial fabric, Define a restrained accent colour that can be reused across scenes consistently.
0347. For silk and ceremonial fabric, Define a reusable SVG component or token instead of repeating arbitrary paths.
0348. For silk and ceremonial fabric, Define a fallback simplified rendering for crowd or distant compositions.
0349. For silk and ceremonial fabric, Define a contrast test against both warm and cool background palettes.
0350. For silk and ceremonial fabric, Define an inspection frame that proves the material style works at final scale.
0351. For leather and straps, Create a three-tone palette with a base fill, a compact highlight, and a selective shade shape.
0352. For leather and straps, Define a linework treatment that makes the material readable without photorealistic texture.
0353. For leather and straps, Define how the material changes appearance in close, medium, and distant shots.
0354. For leather and straps, Define a movement rule so the material follows its parent object without drifting.
0355. For leather and straps, Define a phone-size readability rule for its smallest decorative details.
0356. For leather and straps, Define a restrained accent colour that can be reused across scenes consistently.
0357. For leather and straps, Define a reusable SVG component or token instead of repeating arbitrary paths.
0358. For leather and straps, Define a fallback simplified rendering for crowd or distant compositions.
0359. For leather and straps, Define a contrast test against both warm and cool background palettes.
0360. For leather and straps, Define an inspection frame that proves the material style works at final scale.
0361. For bronze and copper, Create a three-tone palette with a base fill, a compact highlight, and a selective shade shape.
0362. For bronze and copper, Define a linework treatment that makes the material readable without photorealistic texture.
0363. For bronze and copper, Define how the material changes appearance in close, medium, and distant shots.
0364. For bronze and copper, Define a movement rule so the material follows its parent object without drifting.
0365. For bronze and copper, Define a phone-size readability rule for its smallest decorative details.
0366. For bronze and copper, Define a restrained accent colour that can be reused across scenes consistently.
0367. For bronze and copper, Define a reusable SVG component or token instead of repeating arbitrary paths.
0368. For bronze and copper, Define a fallback simplified rendering for crowd or distant compositions.
0369. For bronze and copper, Define a contrast test against both warm and cool background palettes.
0370. For bronze and copper, Define an inspection frame that proves the material style works at final scale.
0371. For gold and jewellery, Create a three-tone palette with a base fill, a compact highlight, and a selective shade shape.
0372. For gold and jewellery, Define a linework treatment that makes the material readable without photorealistic texture.
0373. For gold and jewellery, Define how the material changes appearance in close, medium, and distant shots.
0374. For gold and jewellery, Define a movement rule so the material follows its parent object without drifting.
0375. For gold and jewellery, Define a phone-size readability rule for its smallest decorative details.
0376. For gold and jewellery, Define a restrained accent colour that can be reused across scenes consistently.
0377. For gold and jewellery, Define a reusable SVG component or token instead of repeating arbitrary paths.
0378. For gold and jewellery, Define a fallback simplified rendering for crowd or distant compositions.
0379. For gold and jewellery, Define a contrast test against both warm and cool background palettes.
0380. For gold and jewellery, Define an inspection frame that proves the material style works at final scale.
0381. For iron and weapon metal, Create a three-tone palette with a base fill, a compact highlight, and a selective shade shape.
0382. For iron and weapon metal, Define a linework treatment that makes the material readable without photorealistic texture.
0383. For iron and weapon metal, Define how the material changes appearance in close, medium, and distant shots.
0384. For iron and weapon metal, Define a movement rule so the material follows its parent object without drifting.
0385. For iron and weapon metal, Define a phone-size readability rule for its smallest decorative details.
0386. For iron and weapon metal, Define a restrained accent colour that can be reused across scenes consistently.
0387. For iron and weapon metal, Define a reusable SVG component or token instead of repeating arbitrary paths.
0388. For iron and weapon metal, Define a fallback simplified rendering for crowd or distant compositions.
0389. For iron and weapon metal, Define a contrast test against both warm and cool background palettes.
0390. For iron and weapon metal, Define an inspection frame that proves the material style works at final scale.
0391. For carved wood, Create a three-tone palette with a base fill, a compact highlight, and a selective shade shape.
0392. For carved wood, Define a linework treatment that makes the material readable without photorealistic texture.
0393. For carved wood, Define how the material changes appearance in close, medium, and distant shots.
0394. For carved wood, Define a movement rule so the material follows its parent object without drifting.
0395. For carved wood, Define a phone-size readability rule for its smallest decorative details.
0396. For carved wood, Define a restrained accent colour that can be reused across scenes consistently.
0397. For carved wood, Define a reusable SVG component or token instead of repeating arbitrary paths.
0398. For carved wood, Define a fallback simplified rendering for crowd or distant compositions.
0399. For carved wood, Define a contrast test against both warm and cool background palettes.
0400. For carved wood, Define an inspection frame that proves the material style works at final scale.

## 6. Typed character schema and registry design
Separate character identity data from SVG drawing, rigging, animation, and scene composition.
0401. Add a typed field group for character identity and aliases; do not encode this information in a scene component.
0402. Validate required identity and aliases data when a character is registered.
0403. Provide a documented default for optional identity and aliases values without hiding missing important data.
0404. Keep identity and aliases stable across camera views unless a view-specific override is explicitly supplied.
0405. Allow identity and aliases to vary by life stage or costume variant without changing the stable character ID.
0406. Keep identity and aliases available to scene planning and character-sheet generation.
0407. Add a visual regression fixture that exercises identity and aliases.
0408. Add a clear developer note describing how to extend identity and aliases for a new character.
0409. Prevent scene-specific edits from mutating the shared registered identity and aliases data.
0410. Ensure identity and aliases can be exported in a character-sheet summary for review.
0411. Add a typed field group for character role and relationships; do not encode this information in a scene component.
0412. Validate required role and relationships data when a character is registered.
0413. Provide a documented default for optional role and relationships values without hiding missing important data.
0414. Keep role and relationships stable across camera views unless a view-specific override is explicitly supplied.
0415. Allow role and relationships to vary by life stage or costume variant without changing the stable character ID.
0416. Keep role and relationships available to scene planning and character-sheet generation.
0417. Add a visual regression fixture that exercises role and relationships.
0418. Add a clear developer note describing how to extend role and relationships for a new character.
0419. Prevent scene-specific edits from mutating the shared registered role and relationships data.
0420. Ensure role and relationships can be exported in a character-sheet summary for review.
0421. Add a typed field group for character age and life stage; do not encode this information in a scene component.
0422. Validate required age and life stage data when a character is registered.
0423. Provide a documented default for optional age and life stage values without hiding missing important data.
0424. Keep age and life stage stable across camera views unless a view-specific override is explicitly supplied.
0425. Allow age and life stage to vary by life stage or costume variant without changing the stable character ID.
0426. Keep age and life stage available to scene planning and character-sheet generation.
0427. Add a visual regression fixture that exercises age and life stage.
0428. Add a clear developer note describing how to extend age and life stage for a new character.
0429. Prevent scene-specific edits from mutating the shared registered age and life stage data.
0430. Ensure age and life stage can be exported in a character-sheet summary for review.
0431. Add a typed field group for character body proportions and build; do not encode this information in a scene component.
0432. Validate required body proportions and build data when a character is registered.
0433. Provide a documented default for optional body proportions and build values without hiding missing important data.
0434. Keep body proportions and build stable across camera views unless a view-specific override is explicitly supplied.
0435. Allow body proportions and build to vary by life stage or costume variant without changing the stable character ID.
0436. Keep body proportions and build available to scene planning and character-sheet generation.
0437. Add a visual regression fixture that exercises body proportions and build.
0438. Add a clear developer note describing how to extend body proportions and build for a new character.
0439. Prevent scene-specific edits from mutating the shared registered body proportions and build data.
0440. Ensure body proportions and build can be exported in a character-sheet summary for review.
0441. Add a typed field group for character skin and complexion palette; do not encode this information in a scene component.
0442. Validate required skin and complexion palette data when a character is registered.
0443. Provide a documented default for optional skin and complexion palette values without hiding missing important data.
0444. Keep skin and complexion palette stable across camera views unless a view-specific override is explicitly supplied.
0445. Allow skin and complexion palette to vary by life stage or costume variant without changing the stable character ID.
0446. Keep skin and complexion palette available to scene planning and character-sheet generation.
0447. Add a visual regression fixture that exercises skin and complexion palette.
0448. Add a clear developer note describing how to extend skin and complexion palette for a new character.
0449. Prevent scene-specific edits from mutating the shared registered skin and complexion palette data.
0450. Ensure skin and complexion palette can be exported in a character-sheet summary for review.
0451. Add a typed field group for character head and facial structure; do not encode this information in a scene component.
0452. Validate required head and facial structure data when a character is registered.
0453. Provide a documented default for optional head and facial structure values without hiding missing important data.
0454. Keep head and facial structure stable across camera views unless a view-specific override is explicitly supplied.
0455. Allow head and facial structure to vary by life stage or costume variant without changing the stable character ID.
0456. Keep head and facial structure available to scene planning and character-sheet generation.
0457. Add a visual regression fixture that exercises head and facial structure.
0458. Add a clear developer note describing how to extend head and facial structure for a new character.
0459. Prevent scene-specific edits from mutating the shared registered head and facial structure data.
0460. Ensure head and facial structure can be exported in a character-sheet summary for review.
0461. Add a typed field group for character hair and facial hair; do not encode this information in a scene component.
0462. Validate required hair and facial hair data when a character is registered.
0463. Provide a documented default for optional hair and facial hair values without hiding missing important data.
0464. Keep hair and facial hair stable across camera views unless a view-specific override is explicitly supplied.
0465. Allow hair and facial hair to vary by life stage or costume variant without changing the stable character ID.
0466. Keep hair and facial hair available to scene planning and character-sheet generation.
0467. Add a visual regression fixture that exercises hair and facial hair.
0468. Add a clear developer note describing how to extend hair and facial hair for a new character.
0469. Prevent scene-specific edits from mutating the shared registered hair and facial hair data.
0470. Ensure hair and facial hair can be exported in a character-sheet summary for review.
0471. Add a typed field group for character costume layers and variants; do not encode this information in a scene component.
0472. Validate required costume layers and variants data when a character is registered.
0473. Provide a documented default for optional costume layers and variants values without hiding missing important data.
0474. Keep costume layers and variants stable across camera views unless a view-specific override is explicitly supplied.
0475. Allow costume layers and variants to vary by life stage or costume variant without changing the stable character ID.
0476. Keep costume layers and variants available to scene planning and character-sheet generation.
0477. Add a visual regression fixture that exercises costume layers and variants.
0478. Add a clear developer note describing how to extend costume layers and variants for a new character.
0479. Prevent scene-specific edits from mutating the shared registered costume layers and variants data.
0480. Ensure costume layers and variants can be exported in a character-sheet summary for review.
0481. Add a typed field group for character jewellery and ornaments; do not encode this information in a scene component.
0482. Validate required jewellery and ornaments data when a character is registered.
0483. Provide a documented default for optional jewellery and ornaments values without hiding missing important data.
0484. Keep jewellery and ornaments stable across camera views unless a view-specific override is explicitly supplied.
0485. Allow jewellery and ornaments to vary by life stage or costume variant without changing the stable character ID.
0486. Keep jewellery and ornaments available to scene planning and character-sheet generation.
0487. Add a visual regression fixture that exercises jewellery and ornaments.
0488. Add a clear developer note describing how to extend jewellery and ornaments for a new character.
0489. Prevent scene-specific edits from mutating the shared registered jewellery and ornaments data.
0490. Ensure jewellery and ornaments can be exported in a character-sheet summary for review.
0491. Add a typed field group for character weapons and carried props; do not encode this information in a scene component.
0492. Validate required weapons and carried props data when a character is registered.
0493. Provide a documented default for optional weapons and carried props values without hiding missing important data.
0494. Keep weapons and carried props stable across camera views unless a view-specific override is explicitly supplied.
0495. Allow weapons and carried props to vary by life stage or costume variant without changing the stable character ID.
0496. Keep weapons and carried props available to scene planning and character-sheet generation.
0497. Add a visual regression fixture that exercises weapons and carried props.
0498. Add a clear developer note describing how to extend weapons and carried props for a new character.
0499. Prevent scene-specific edits from mutating the shared registered weapons and carried props data.
0500. Ensure weapons and carried props can be exported in a character-sheet summary for review.

## 7. Complete new-character creation workflow and approval gates
This is one of the most important requirements. The skill must teach a developer how to create an entirely new character from zero and prove that the workflow works.
0501. New-character workflow, story research and source: Record the character’s name forms, source tradition, narrated role, relationships, age at this point, and what the episode actually establishes.
0502. New-character workflow, story research and source: Add the design to the registry with a stable unique ID and a human-readable display name.
0503. New-character workflow, story research and source: Render this stage independently and inspect it before moving to the next stage.
0504. New-character workflow, story research and source: Store the resulting data in a reusable asset definition rather than a one-off scene JSX block.
0505. New-character workflow, story research and source: Validate the result at 540×960 design size and 1080×1920 output size.
0506. New-character workflow, story research and source: Record any source uncertainty or deliberate artistic interpretation in the character notes.
0507. New-character workflow, story research and source: Ensure the stage can be revised without changing unrelated characters.
0508. New-character workflow, story research and source: Add a regression image or fixture to detect accidental visual drift.
0509. New-character workflow, story research and source: Do not approve the asset while anatomy, attachment points, or costume layering are visibly broken.
0510. New-character workflow, story research and source: Document the exact registry and component files that were changed.
0511. New-character workflow, design brief: Write a one-paragraph art brief that describes identity, temperament, role, visual priority, and the emotion the character should communicate.
0512. New-character workflow, design brief: Keep alternate spellings and titles as aliases rather than separate registry entries.
0513. New-character workflow, design brief: Render this stage independently and inspect it before moving to the next stage.
0514. New-character workflow, design brief: Store the resulting data in a reusable asset definition rather than a one-off scene JSX block.
0515. New-character workflow, design brief: Validate the result at 540×960 design size and 1080×1920 output size.
0516. New-character workflow, design brief: Record any source uncertainty or deliberate artistic interpretation in the character notes.
0517. New-character workflow, design brief: Ensure the stage can be revised without changing unrelated characters.
0518. New-character workflow, design brief: Add a regression image or fixture to detect accidental visual drift.
0519. New-character workflow, design brief: Do not approve the asset while anatomy, attachment points, or costume layering are visibly broken.
0520. New-character workflow, design brief: Document the exact registry and component files that were changed.
0521. New-character workflow, silhouette: Draw a black silhouette sheet at small size and make the character recognisable through head shape, shoulders, clothing outline, height, and carried objects.
0522. New-character workflow, silhouette: Add one canonical neutral three-quarter pose for quick visual comparison.
0523. New-character workflow, silhouette: Render this stage independently and inspect it before moving to the next stage.
0524. New-character workflow, silhouette: Store the resulting data in a reusable asset definition rather than a one-off scene JSX block.
0525. New-character workflow, silhouette: Validate the result at 540×960 design size and 1080×1920 output size.
0526. New-character workflow, silhouette: Record any source uncertainty or deliberate artistic interpretation in the character notes.
0527. New-character workflow, silhouette: Ensure the stage can be revised without changing unrelated characters.
0528. New-character workflow, silhouette: Add a regression image or fixture to detect accidental visual drift.
0529. New-character workflow, silhouette: Do not approve the asset while anatomy, attachment points, or costume layering are visibly broken.
0530. New-character workflow, silhouette: Document the exact registry and component files that were changed.
0531. New-character workflow, body archetype: Choose or define a body archetype with explicit height, shoulder width, torso length, pelvis width, limb length, and centre of mass.
0532. New-character workflow, body archetype: Add one consistent scale reference beside a known existing character.
0533. New-character workflow, body archetype: Render this stage independently and inspect it before moving to the next stage.
0534. New-character workflow, body archetype: Store the resulting data in a reusable asset definition rather than a one-off scene JSX block.
0535. New-character workflow, body archetype: Validate the result at 540×960 design size and 1080×1920 output size.
0536. New-character workflow, body archetype: Record any source uncertainty or deliberate artistic interpretation in the character notes.
0537. New-character workflow, body archetype: Ensure the stage can be revised without changing unrelated characters.
0538. New-character workflow, body archetype: Add a regression image or fixture to detect accidental visual drift.
0539. New-character workflow, body archetype: Do not approve the asset while anatomy, attachment points, or costume layering are visibly broken.
0540. New-character workflow, body archetype: Document the exact registry and component files that were changed.
0541. New-character workflow, face: Define head shape, eye spacing, brow angle, nose bridge, nose tip, mouth width, jaw, cheek shape, ears, and any facial hair.
0542. New-character workflow, face: Add a face crop that can be compared against the character’s other episodes.
0543. New-character workflow, face: Render this stage independently and inspect it before moving to the next stage.
0544. New-character workflow, face: Store the resulting data in a reusable asset definition rather than a one-off scene JSX block.
0545. New-character workflow, face: Validate the result at 540×960 design size and 1080×1920 output size.
0546. New-character workflow, face: Record any source uncertainty or deliberate artistic interpretation in the character notes.
0547. New-character workflow, face: Ensure the stage can be revised without changing unrelated characters.
0548. New-character workflow, face: Add a regression image or fixture to detect accidental visual drift.
0549. New-character workflow, face: Do not approve the asset while anatomy, attachment points, or costume layering are visibly broken.
0550. New-character workflow, face: Document the exact registry and component files that were changed.
0551. New-character workflow, hair and headgear: Design hair volume, hairline, parting, braid or bun structure, crown or headcloth, and attachment points.
0552. New-character workflow, hair and headgear: Add a full-body crop showing all costume layers and footwear.
0553. New-character workflow, hair and headgear: Render this stage independently and inspect it before moving to the next stage.
0554. New-character workflow, hair and headgear: Store the resulting data in a reusable asset definition rather than a one-off scene JSX block.
0555. New-character workflow, hair and headgear: Validate the result at 540×960 design size and 1080×1920 output size.
0556. New-character workflow, hair and headgear: Record any source uncertainty or deliberate artistic interpretation in the character notes.
0557. New-character workflow, hair and headgear: Ensure the stage can be revised without changing unrelated characters.
0558. New-character workflow, hair and headgear: Add a regression image or fixture to detect accidental visual drift.
0559. New-character workflow, hair and headgear: Do not approve the asset while anatomy, attachment points, or costume layering are visibly broken.
0560. New-character workflow, hair and headgear: Document the exact registry and component files that were changed.
0561. New-character workflow, base costume: Define the innermost garment, drape direction, neckline, sleeve treatment, waist fastening, lower garment, and visible fabric edges.
0562. New-character workflow, base costume: Add a small-size silhouette preview that remains recognisable.
0563. New-character workflow, base costume: Render this stage independently and inspect it before moving to the next stage.
0564. New-character workflow, base costume: Store the resulting data in a reusable asset definition rather than a one-off scene JSX block.
0565. New-character workflow, base costume: Validate the result at 540×960 design size and 1080×1920 output size.
0566. New-character workflow, base costume: Record any source uncertainty or deliberate artistic interpretation in the character notes.
0567. New-character workflow, base costume: Ensure the stage can be revised without changing unrelated characters.
0568. New-character workflow, base costume: Add a regression image or fixture to detect accidental visual drift.
0569. New-character workflow, base costume: Do not approve the asset while anatomy, attachment points, or costume layering are visibly broken.
0570. New-character workflow, base costume: Document the exact registry and component files that were changed.
0571. New-character workflow, outer costume: Add shawls, capes, armour, belts, wraps, or ceremonial cloth in a documented front-to-back layer order.
0572. New-character workflow, outer costume: Add view metadata so camera-facing and profile drawings can be selected intentionally.
0573. New-character workflow, outer costume: Render this stage independently and inspect it before moving to the next stage.
0574. New-character workflow, outer costume: Store the resulting data in a reusable asset definition rather than a one-off scene JSX block.
0575. New-character workflow, outer costume: Validate the result at 540×960 design size and 1080×1920 output size.
0576. New-character workflow, outer costume: Record any source uncertainty or deliberate artistic interpretation in the character notes.
0577. New-character workflow, outer costume: Ensure the stage can be revised without changing unrelated characters.
0578. New-character workflow, outer costume: Add a regression image or fixture to detect accidental visual drift.
0579. New-character workflow, outer costume: Do not approve the asset while anatomy, attachment points, or costume layering are visibly broken.
0580. New-character workflow, outer costume: Document the exact registry and component files that were changed.
0581. New-character workflow, ornaments: Choose ornaments that reveal role and status; define neck, ear, wrist, upper-arm, waist, forehead, and ankle placement where relevant.
0582. New-character workflow, ornaments: Add a costume-variant ID without duplicating the base identity.
0583. New-character workflow, ornaments: Render this stage independently and inspect it before moving to the next stage.
0584. New-character workflow, ornaments: Store the resulting data in a reusable asset definition rather than a one-off scene JSX block.
0585. New-character workflow, ornaments: Validate the result at 540×960 design size and 1080×1920 output size.
0586. New-character workflow, ornaments: Record any source uncertainty or deliberate artistic interpretation in the character notes.
0587. New-character workflow, ornaments: Ensure the stage can be revised without changing unrelated characters.
0588. New-character workflow, ornaments: Add a regression image or fixture to detect accidental visual drift.
0589. New-character workflow, ornaments: Do not approve the asset while anatomy, attachment points, or costume layering are visibly broken.
0590. New-character workflow, ornaments: Document the exact registry and component files that were changed.
0591. New-character workflow, palette: Create named colour tokens and lock identity-critical colours while allowing scene lighting accents to vary.
0592. New-character workflow, palette: Add a test scene with the character standing beside an existing principal character.
0593. New-character workflow, palette: Render this stage independently and inspect it before moving to the next stage.
0594. New-character workflow, palette: Store the resulting data in a reusable asset definition rather than a one-off scene JSX block.
0595. New-character workflow, palette: Validate the result at 540×960 design size and 1080×1920 output size.
0596. New-character workflow, palette: Record any source uncertainty or deliberate artistic interpretation in the character notes.
0597. New-character workflow, palette: Ensure the stage can be revised without changing unrelated characters.
0598. New-character workflow, palette: Add a regression image or fixture to detect accidental visual drift.
0599. New-character workflow, palette: Do not approve the asset while anatomy, attachment points, or costume layering are visibly broken.
0600. New-character workflow, palette: Document the exact registry and component files that were changed.
0601. New-character workflow, props: Choose signature props only when supported by the narration or source; define grip points, scale, carry side, and stow position.
0602. New-character workflow, props: Add a rig-integrity test proving that all named pivots and attachment points resolve correctly.
0603. New-character workflow, props: Render this stage independently and inspect it before moving to the next stage.
0604. New-character workflow, props: Store the resulting data in a reusable asset definition rather than a one-off scene JSX block.
0605. New-character workflow, props: Validate the result at 540×960 design size and 1080×1920 output size.
0606. New-character workflow, props: Record any source uncertainty or deliberate artistic interpretation in the character notes.
0607. New-character workflow, props: Ensure the stage can be revised without changing unrelated characters.
0608. New-character workflow, props: Add a regression image or fixture to detect accidental visual drift.
0609. New-character workflow, props: Do not approve the asset while anatomy, attachment points, or costume layering are visibly broken.
0610. New-character workflow, props: Document the exact registry and component files that were changed.
0611. New-character workflow, turnaround: Create front, rear, left profile, right profile, and three-quarter view references that preserve facial and costume identity.
0612. New-character workflow, turnaround: Add a gait-blend test proving the character can enter and exit its walk without a visible pose pop.
0613. New-character workflow, turnaround: Render this stage independently and inspect it before moving to the next stage.
0614. New-character workflow, turnaround: Store the resulting data in a reusable asset definition rather than a one-off scene JSX block.
0615. New-character workflow, turnaround: Validate the result at 540×960 design size and 1080×1920 output size.
0616. New-character workflow, turnaround: Record any source uncertainty or deliberate artistic interpretation in the character notes.
0617. New-character workflow, turnaround: Ensure the stage can be revised without changing unrelated characters.
0618. New-character workflow, turnaround: Add a regression image or fixture to detect accidental visual drift.
0619. New-character workflow, turnaround: Do not approve the asset while anatomy, attachment points, or costume layering are visibly broken.
0620. New-character workflow, turnaround: Document the exact registry and component files that were changed.
0621. New-character workflow, expression sheet: Create neutral, listening, speaking, joy, grief, anger, fear, determination, surprise, compassion, and controlled-composure expressions.
0622. New-character workflow, expression sheet: Add a costume-overlap test proving no garment, hair, or ornament detaches during a turn.
0623. New-character workflow, expression sheet: Render this stage independently and inspect it before moving to the next stage.
0624. New-character workflow, expression sheet: Store the resulting data in a reusable asset definition rather than a one-off scene JSX block.
0625. New-character workflow, expression sheet: Validate the result at 540×960 design size and 1080×1920 output size.
0626. New-character workflow, expression sheet: Record any source uncertainty or deliberate artistic interpretation in the character notes.
0627. New-character workflow, expression sheet: Ensure the stage can be revised without changing unrelated characters.
0628. New-character workflow, expression sheet: Add a regression image or fixture to detect accidental visual drift.
0629. New-character workflow, expression sheet: Do not approve the asset while anatomy, attachment points, or costume layering are visibly broken.
0630. New-character workflow, expression sheet: Document the exact registry and component files that were changed.
0631. New-character workflow, pose sheet: Create neutral stand, relaxed stand, alert stand, walk contact, walk passing, walk push-off, turn, sit, kneel, bow, and signature action poses.
0632. New-character workflow, pose sheet: Add a prop-handling test proving the character can grip, carry, and release its signature prop.
0633. New-character workflow, pose sheet: Render this stage independently and inspect it before moving to the next stage.
0634. New-character workflow, pose sheet: Store the resulting data in a reusable asset definition rather than a one-off scene JSX block.
0635. New-character workflow, pose sheet: Validate the result at 540×960 design size and 1080×1920 output size.
0636. New-character workflow, pose sheet: Record any source uncertainty or deliberate artistic interpretation in the character notes.
0637. New-character workflow, pose sheet: Ensure the stage can be revised without changing unrelated characters.
0638. New-character workflow, pose sheet: Add a regression image or fixture to detect accidental visual drift.
0639. New-character workflow, pose sheet: Do not approve the asset while anatomy, attachment points, or costume layering are visibly broken.
0640. New-character workflow, pose sheet: Document the exact registry and component files that were changed.
0641. New-character workflow, gait profile: Choose a gait archetype and tune cadence, stride, foot angle, hip shift, shoulder counter-rotation, arm swing, head stability, and cloth follow-through.
0642. New-character workflow, gait profile: Add a final approval checklist that records which views and movements were actually inspected.
0643. New-character workflow, gait profile: Render this stage independently and inspect it before moving to the next stage.
0644. New-character workflow, gait profile: Store the resulting data in a reusable asset definition rather than a one-off scene JSX block.
0645. New-character workflow, gait profile: Validate the result at 540×960 design size and 1080×1920 output size.
0646. New-character workflow, gait profile: Record any source uncertainty or deliberate artistic interpretation in the character notes.
0647. New-character workflow, gait profile: Ensure the stage can be revised without changing unrelated characters.
0648. New-character workflow, gait profile: Add a regression image or fixture to detect accidental visual drift.
0649. New-character workflow, gait profile: Do not approve the asset while anatomy, attachment points, or costume layering are visibly broken.
0650. New-character workflow, gait profile: Document the exact registry and component files that were changed.

## 8. Articulated body rig, anatomy, and pivot hierarchy
Build a true modular rig. Characters must not be single flat images that only slide, rotate, or scale.
0651. Create a reusable rig part for skull and head with explicit local coordinates and a named pivot.
0652. Define the parent-child transform relationship for skull and head so rotations follow believable anatomy.
0653. Add a neutral-pose alignment test for skull and head in front, side, and three-quarter views.
0654. Add a motion-range constraint for skull and head to prevent obvious joint inversion.
0655. Add a silhouette test confirming skull and head does not create gaps at the body outline.
0656. Ensure costume layers attached to skull and head follow its transform without detaching.
0657. Ensure skull and head scales correctly for child, adult, elderly, lean, broad, and heavy archetypes.
0658. Ensure skull and head can be simplified at distant scale while preserving the body silhouette.
0659. Ensure the skull and head rendering uses local transform groups instead of repeatedly recalculating global positions.
0660. Document how a future rig archetype can reuse or override skull and head.
0661. Create a reusable rig part for neck with explicit local coordinates and a named pivot.
0662. Define the parent-child transform relationship for neck so rotations follow believable anatomy.
0663. Add a neutral-pose alignment test for neck in front, side, and three-quarter views.
0664. Add a motion-range constraint for neck to prevent obvious joint inversion.
0665. Add a silhouette test confirming neck does not create gaps at the body outline.
0666. Ensure costume layers attached to neck follow its transform without detaching.
0667. Ensure neck scales correctly for child, adult, elderly, lean, broad, and heavy archetypes.
0668. Ensure neck can be simplified at distant scale while preserving the body silhouette.
0669. Ensure the neck rendering uses local transform groups instead of repeatedly recalculating global positions.
0670. Document how a future rig archetype can reuse or override neck.
0671. Create a reusable rig part for rib cage and chest with explicit local coordinates and a named pivot.
0672. Define the parent-child transform relationship for rib cage and chest so rotations follow believable anatomy.
0673. Add a neutral-pose alignment test for rib cage and chest in front, side, and three-quarter views.
0674. Add a motion-range constraint for rib cage and chest to prevent obvious joint inversion.
0675. Add a silhouette test confirming rib cage and chest does not create gaps at the body outline.
0676. Ensure costume layers attached to rib cage and chest follow its transform without detaching.
0677. Ensure rib cage and chest scales correctly for child, adult, elderly, lean, broad, and heavy archetypes.
0678. Ensure rib cage and chest can be simplified at distant scale while preserving the body silhouette.
0679. Ensure the rib cage and chest rendering uses local transform groups instead of repeatedly recalculating global positions.
0680. Document how a future rig archetype can reuse or override rib cage and chest.
0681. Create a reusable rig part for abdomen and waist with explicit local coordinates and a named pivot.
0682. Define the parent-child transform relationship for abdomen and waist so rotations follow believable anatomy.
0683. Add a neutral-pose alignment test for abdomen and waist in front, side, and three-quarter views.
0684. Add a motion-range constraint for abdomen and waist to prevent obvious joint inversion.
0685. Add a silhouette test confirming abdomen and waist does not create gaps at the body outline.
0686. Ensure costume layers attached to abdomen and waist follow its transform without detaching.
0687. Ensure abdomen and waist scales correctly for child, adult, elderly, lean, broad, and heavy archetypes.
0688. Ensure abdomen and waist can be simplified at distant scale while preserving the body silhouette.
0689. Ensure the abdomen and waist rendering uses local transform groups instead of repeatedly recalculating global positions.
0690. Document how a future rig archetype can reuse or override abdomen and waist.
0691. Create a reusable rig part for pelvis and hips with explicit local coordinates and a named pivot.
0692. Define the parent-child transform relationship for pelvis and hips so rotations follow believable anatomy.
0693. Add a neutral-pose alignment test for pelvis and hips in front, side, and three-quarter views.
0694. Add a motion-range constraint for pelvis and hips to prevent obvious joint inversion.
0695. Add a silhouette test confirming pelvis and hips does not create gaps at the body outline.
0696. Ensure costume layers attached to pelvis and hips follow its transform without detaching.
0697. Ensure pelvis and hips scales correctly for child, adult, elderly, lean, broad, and heavy archetypes.
0698. Ensure pelvis and hips can be simplified at distant scale while preserving the body silhouette.
0699. Ensure the pelvis and hips rendering uses local transform groups instead of repeatedly recalculating global positions.
0700. Document how a future rig archetype can reuse or override pelvis and hips.
0701. Create a reusable rig part for left and right upper arms with explicit local coordinates and a named pivot.
0702. Define the parent-child transform relationship for left and right upper arms so rotations follow believable anatomy.
0703. Add a neutral-pose alignment test for left and right upper arms in front, side, and three-quarter views.
0704. Add a motion-range constraint for left and right upper arms to prevent obvious joint inversion.
0705. Add a silhouette test confirming left and right upper arms does not create gaps at the body outline.
0706. Ensure costume layers attached to left and right upper arms follow its transform without detaching.
0707. Ensure left and right upper arms scales correctly for child, adult, elderly, lean, broad, and heavy archetypes.
0708. Ensure left and right upper arms can be simplified at distant scale while preserving the body silhouette.
0709. Ensure the left and right upper arms rendering uses local transform groups instead of repeatedly recalculating global positions.
0710. Document how a future rig archetype can reuse or override left and right upper arms.
0711. Create a reusable rig part for left and right forearms with explicit local coordinates and a named pivot.
0712. Define the parent-child transform relationship for left and right forearms so rotations follow believable anatomy.
0713. Add a neutral-pose alignment test for left and right forearms in front, side, and three-quarter views.
0714. Add a motion-range constraint for left and right forearms to prevent obvious joint inversion.
0715. Add a silhouette test confirming left and right forearms does not create gaps at the body outline.
0716. Ensure costume layers attached to left and right forearms follow its transform without detaching.
0717. Ensure left and right forearms scales correctly for child, adult, elderly, lean, broad, and heavy archetypes.
0718. Ensure left and right forearms can be simplified at distant scale while preserving the body silhouette.
0719. Ensure the left and right forearms rendering uses local transform groups instead of repeatedly recalculating global positions.
0720. Document how a future rig archetype can reuse or override left and right forearms.
0721. Create a reusable rig part for hands and fingers with explicit local coordinates and a named pivot.
0722. Define the parent-child transform relationship for hands and fingers so rotations follow believable anatomy.
0723. Add a neutral-pose alignment test for hands and fingers in front, side, and three-quarter views.
0724. Add a motion-range constraint for hands and fingers to prevent obvious joint inversion.
0725. Add a silhouette test confirming hands and fingers does not create gaps at the body outline.
0726. Ensure costume layers attached to hands and fingers follow its transform without detaching.
0727. Ensure hands and fingers scales correctly for child, adult, elderly, lean, broad, and heavy archetypes.
0728. Ensure hands and fingers can be simplified at distant scale while preserving the body silhouette.
0729. Ensure the hands and fingers rendering uses local transform groups instead of repeatedly recalculating global positions.
0730. Document how a future rig archetype can reuse or override hands and fingers.
0731. Create a reusable rig part for left and right thighs with explicit local coordinates and a named pivot.
0732. Define the parent-child transform relationship for left and right thighs so rotations follow believable anatomy.
0733. Add a neutral-pose alignment test for left and right thighs in front, side, and three-quarter views.
0734. Add a motion-range constraint for left and right thighs to prevent obvious joint inversion.
0735. Add a silhouette test confirming left and right thighs does not create gaps at the body outline.
0736. Ensure costume layers attached to left and right thighs follow its transform without detaching.
0737. Ensure left and right thighs scales correctly for child, adult, elderly, lean, broad, and heavy archetypes.
0738. Ensure left and right thighs can be simplified at distant scale while preserving the body silhouette.
0739. Ensure the left and right thighs rendering uses local transform groups instead of repeatedly recalculating global positions.
0740. Document how a future rig archetype can reuse or override left and right thighs.
0741. Create a reusable rig part for shins, ankles, and feet with explicit local coordinates and a named pivot.
0742. Define the parent-child transform relationship for shins, ankles, and feet so rotations follow believable anatomy.
0743. Add a neutral-pose alignment test for shins, ankles, and feet in front, side, and three-quarter views.
0744. Add a motion-range constraint for shins, ankles, and feet to prevent obvious joint inversion.
0745. Add a silhouette test confirming shins, ankles, and feet does not create gaps at the body outline.
0746. Ensure costume layers attached to shins, ankles, and feet follow its transform without detaching.
0747. Ensure shins, ankles, and feet scales correctly for child, adult, elderly, lean, broad, and heavy archetypes.
0748. Ensure shins, ankles, and feet can be simplified at distant scale while preserving the body silhouette.
0749. Ensure the shins, ankles, and feet rendering uses local transform groups instead of repeatedly recalculating global positions.
0750. Document how a future rig archetype can reuse or override shins, ankles, and feet.

## 9. Face construction, expressions, gaze, and acting
Faces must be expressive and consistent. Avoid one generic eye-and-mouth design for the whole cast.
0751. For the neutral composure expression, tune and render the brow shape as a separate inspectable facial feature.
0752. For the neutral composure expression, tune and render the eyelid and eye aperture as a separate inspectable facial feature.
0753. For the neutral composure expression, tune and render the pupil direction as a separate inspectable facial feature.
0754. For the neutral composure expression, tune and render the mouth shape as a separate inspectable facial feature.
0755. For the neutral composure expression, tune and render the cheek and jaw line as a separate inspectable facial feature.
0756. For the neutral composure expression, tune and render the head tilt as a separate inspectable facial feature.
0757. For the neutral composure expression, tune and render the blink timing as a separate inspectable facial feature.
0758. For the neutral composure expression, tune and render the small-size readability as a separate inspectable facial feature.
0759. For the neutral composure expression, tune and render the transition from neutral as a separate inspectable facial feature.
0760. For the neutral composure expression, tune and render the consistency across views as a separate inspectable facial feature.
0761. For the listening attention expression, tune and render the brow shape as a separate inspectable facial feature.
0762. For the listening attention expression, tune and render the eyelid and eye aperture as a separate inspectable facial feature.
0763. For the listening attention expression, tune and render the pupil direction as a separate inspectable facial feature.
0764. For the listening attention expression, tune and render the mouth shape as a separate inspectable facial feature.
0765. For the listening attention expression, tune and render the cheek and jaw line as a separate inspectable facial feature.
0766. For the listening attention expression, tune and render the head tilt as a separate inspectable facial feature.
0767. For the listening attention expression, tune and render the blink timing as a separate inspectable facial feature.
0768. For the listening attention expression, tune and render the small-size readability as a separate inspectable facial feature.
0769. For the listening attention expression, tune and render the transition from neutral as a separate inspectable facial feature.
0770. For the listening attention expression, tune and render the consistency across views as a separate inspectable facial feature.
0771. For the speaking expression, tune and render the brow shape as a separate inspectable facial feature.
0772. For the speaking expression, tune and render the eyelid and eye aperture as a separate inspectable facial feature.
0773. For the speaking expression, tune and render the pupil direction as a separate inspectable facial feature.
0774. For the speaking expression, tune and render the mouth shape as a separate inspectable facial feature.
0775. For the speaking expression, tune and render the cheek and jaw line as a separate inspectable facial feature.
0776. For the speaking expression, tune and render the head tilt as a separate inspectable facial feature.
0777. For the speaking expression, tune and render the blink timing as a separate inspectable facial feature.
0778. For the speaking expression, tune and render the small-size readability as a separate inspectable facial feature.
0779. For the speaking expression, tune and render the transition from neutral as a separate inspectable facial feature.
0780. For the speaking expression, tune and render the consistency across views as a separate inspectable facial feature.
0781. For the quiet joy expression, tune and render the brow shape as a separate inspectable facial feature.
0782. For the quiet joy expression, tune and render the eyelid and eye aperture as a separate inspectable facial feature.
0783. For the quiet joy expression, tune and render the pupil direction as a separate inspectable facial feature.
0784. For the quiet joy expression, tune and render the mouth shape as a separate inspectable facial feature.
0785. For the quiet joy expression, tune and render the cheek and jaw line as a separate inspectable facial feature.
0786. For the quiet joy expression, tune and render the head tilt as a separate inspectable facial feature.
0787. For the quiet joy expression, tune and render the blink timing as a separate inspectable facial feature.
0788. For the quiet joy expression, tune and render the small-size readability as a separate inspectable facial feature.
0789. For the quiet joy expression, tune and render the transition from neutral as a separate inspectable facial feature.
0790. For the quiet joy expression, tune and render the consistency across views as a separate inspectable facial feature.
0791. For the grief and tears expression, tune and render the brow shape as a separate inspectable facial feature.
0792. For the grief and tears expression, tune and render the eyelid and eye aperture as a separate inspectable facial feature.
0793. For the grief and tears expression, tune and render the pupil direction as a separate inspectable facial feature.
0794. For the grief and tears expression, tune and render the mouth shape as a separate inspectable facial feature.
0795. For the grief and tears expression, tune and render the cheek and jaw line as a separate inspectable facial feature.
0796. For the grief and tears expression, tune and render the head tilt as a separate inspectable facial feature.
0797. For the grief and tears expression, tune and render the blink timing as a separate inspectable facial feature.
0798. For the grief and tears expression, tune and render the small-size readability as a separate inspectable facial feature.
0799. For the grief and tears expression, tune and render the transition from neutral as a separate inspectable facial feature.
0800. For the grief and tears expression, tune and render the consistency across views as a separate inspectable facial feature.
0801. For the controlled anger expression, tune and render the brow shape as a separate inspectable facial feature.
0802. For the controlled anger expression, tune and render the eyelid and eye aperture as a separate inspectable facial feature.
0803. For the controlled anger expression, tune and render the pupil direction as a separate inspectable facial feature.
0804. For the controlled anger expression, tune and render the mouth shape as a separate inspectable facial feature.
0805. For the controlled anger expression, tune and render the cheek and jaw line as a separate inspectable facial feature.
0806. For the controlled anger expression, tune and render the head tilt as a separate inspectable facial feature.
0807. For the controlled anger expression, tune and render the blink timing as a separate inspectable facial feature.
0808. For the controlled anger expression, tune and render the small-size readability as a separate inspectable facial feature.
0809. For the controlled anger expression, tune and render the transition from neutral as a separate inspectable facial feature.
0810. For the controlled anger expression, tune and render the consistency across views as a separate inspectable facial feature.
0811. For the fear and uncertainty expression, tune and render the brow shape as a separate inspectable facial feature.
0812. For the fear and uncertainty expression, tune and render the eyelid and eye aperture as a separate inspectable facial feature.
0813. For the fear and uncertainty expression, tune and render the pupil direction as a separate inspectable facial feature.
0814. For the fear and uncertainty expression, tune and render the mouth shape as a separate inspectable facial feature.
0815. For the fear and uncertainty expression, tune and render the cheek and jaw line as a separate inspectable facial feature.
0816. For the fear and uncertainty expression, tune and render the head tilt as a separate inspectable facial feature.
0817. For the fear and uncertainty expression, tune and render the blink timing as a separate inspectable facial feature.
0818. For the fear and uncertainty expression, tune and render the small-size readability as a separate inspectable facial feature.
0819. For the fear and uncertainty expression, tune and render the transition from neutral as a separate inspectable facial feature.
0820. For the fear and uncertainty expression, tune and render the consistency across views as a separate inspectable facial feature.
0821. For the determination expression, tune and render the brow shape as a separate inspectable facial feature.
0822. For the determination expression, tune and render the eyelid and eye aperture as a separate inspectable facial feature.
0823. For the determination expression, tune and render the pupil direction as a separate inspectable facial feature.
0824. For the determination expression, tune and render the mouth shape as a separate inspectable facial feature.
0825. For the determination expression, tune and render the cheek and jaw line as a separate inspectable facial feature.
0826. For the determination expression, tune and render the head tilt as a separate inspectable facial feature.
0827. For the determination expression, tune and render the blink timing as a separate inspectable facial feature.
0828. For the determination expression, tune and render the small-size readability as a separate inspectable facial feature.
0829. For the determination expression, tune and render the transition from neutral as a separate inspectable facial feature.
0830. For the determination expression, tune and render the consistency across views as a separate inspectable facial feature.

## 10. Costume, jewellery, hair, and secondary detail system
Costume design must be layered, reusable, source-aware, and stable through motion.
0831. For the base garment, define front-to-back stacking order and exact attachment points.
0832. For the base garment, define a restrained base/highlight/shade palette with material-specific linework.
0833. For the base garment, create a neutral-pose and walking-pose continuity check.
0834. For the base garment, ensure the garment does not intersect the torso or limbs during turns.
0835. For the base garment, define whether it is rigid, body-attached, or follows secondary motion.
0836. For the base garment, define a simplified distant-shot version that preserves the silhouette.
0837. For the base garment, define how it changes across age or costume variants without altering identity.
0838. For the base garment, render a close-up sample and inspect seams, folds, and ornament overlap.
0839. For the base garment, avoid random flapping or independent drifting during movement.
0840. For the base garment, document how it is extended for a newly created character.
0841. For the upper garment or tunic, define front-to-back stacking order and exact attachment points.
0842. For the upper garment or tunic, define a restrained base/highlight/shade palette with material-specific linework.
0843. For the upper garment or tunic, create a neutral-pose and walking-pose continuity check.
0844. For the upper garment or tunic, ensure the garment does not intersect the torso or limbs during turns.
0845. For the upper garment or tunic, define whether it is rigid, body-attached, or follows secondary motion.
0846. For the upper garment or tunic, define a simplified distant-shot version that preserves the silhouette.
0847. For the upper garment or tunic, define how it changes across age or costume variants without altering identity.
0848. For the upper garment or tunic, render a close-up sample and inspect seams, folds, and ornament overlap.
0849. For the upper garment or tunic, avoid random flapping or independent drifting during movement.
0850. For the upper garment or tunic, document how it is extended for a newly created character.
0851. For the lower garment or dhoti-style wrap, define front-to-back stacking order and exact attachment points.
0852. For the lower garment or dhoti-style wrap, define a restrained base/highlight/shade palette with material-specific linework.
0853. For the lower garment or dhoti-style wrap, create a neutral-pose and walking-pose continuity check.
0854. For the lower garment or dhoti-style wrap, ensure the garment does not intersect the torso or limbs during turns.
0855. For the lower garment or dhoti-style wrap, define whether it is rigid, body-attached, or follows secondary motion.
0856. For the lower garment or dhoti-style wrap, define a simplified distant-shot version that preserves the silhouette.
0857. For the lower garment or dhoti-style wrap, define how it changes across age or costume variants without altering identity.
0858. For the lower garment or dhoti-style wrap, render a close-up sample and inspect seams, folds, and ornament overlap.
0859. For the lower garment or dhoti-style wrap, avoid random flapping or independent drifting during movement.
0860. For the lower garment or dhoti-style wrap, document how it is extended for a newly created character.
0861. For the saree or long draped garment, define front-to-back stacking order and exact attachment points.
0862. For the saree or long draped garment, define a restrained base/highlight/shade palette with material-specific linework.
0863. For the saree or long draped garment, create a neutral-pose and walking-pose continuity check.
0864. For the saree or long draped garment, ensure the garment does not intersect the torso or limbs during turns.
0865. For the saree or long draped garment, define whether it is rigid, body-attached, or follows secondary motion.
0866. For the saree or long draped garment, define a simplified distant-shot version that preserves the silhouette.
0867. For the saree or long draped garment, define how it changes across age or costume variants without altering identity.
0868. For the saree or long draped garment, render a close-up sample and inspect seams, folds, and ornament overlap.
0869. For the saree or long draped garment, avoid random flapping or independent drifting during movement.
0870. For the saree or long draped garment, document how it is extended for a newly created character.
0871. For the shawl, uttariya, or over-cloth, define front-to-back stacking order and exact attachment points.
0872. For the shawl, uttariya, or over-cloth, define a restrained base/highlight/shade palette with material-specific linework.
0873. For the shawl, uttariya, or over-cloth, create a neutral-pose and walking-pose continuity check.
0874. For the shawl, uttariya, or over-cloth, ensure the garment does not intersect the torso or limbs during turns.
0875. For the shawl, uttariya, or over-cloth, define whether it is rigid, body-attached, or follows secondary motion.
0876. For the shawl, uttariya, or over-cloth, define a simplified distant-shot version that preserves the silhouette.
0877. For the shawl, uttariya, or over-cloth, define how it changes across age or costume variants without altering identity.
0878. For the shawl, uttariya, or over-cloth, render a close-up sample and inspect seams, folds, and ornament overlap.
0879. For the shawl, uttariya, or over-cloth, avoid random flapping or independent drifting during movement.
0880. For the shawl, uttariya, or over-cloth, document how it is extended for a newly created character.
0881. For the belt, sash, and waist fastening, define front-to-back stacking order and exact attachment points.
0882. For the belt, sash, and waist fastening, define a restrained base/highlight/shade palette with material-specific linework.
0883. For the belt, sash, and waist fastening, create a neutral-pose and walking-pose continuity check.
0884. For the belt, sash, and waist fastening, ensure the garment does not intersect the torso or limbs during turns.
0885. For the belt, sash, and waist fastening, define whether it is rigid, body-attached, or follows secondary motion.
0886. For the belt, sash, and waist fastening, define a simplified distant-shot version that preserves the silhouette.
0887. For the belt, sash, and waist fastening, define how it changes across age or costume variants without altering identity.
0888. For the belt, sash, and waist fastening, render a close-up sample and inspect seams, folds, and ornament overlap.
0889. For the belt, sash, and waist fastening, avoid random flapping or independent drifting during movement.
0890. For the belt, sash, and waist fastening, document how it is extended for a newly created character.
0891. For the armour and protective layers, define front-to-back stacking order and exact attachment points.
0892. For the armour and protective layers, define a restrained base/highlight/shade palette with material-specific linework.
0893. For the armour and protective layers, create a neutral-pose and walking-pose continuity check.
0894. For the armour and protective layers, ensure the garment does not intersect the torso or limbs during turns.
0895. For the armour and protective layers, define whether it is rigid, body-attached, or follows secondary motion.
0896. For the armour and protective layers, define a simplified distant-shot version that preserves the silhouette.
0897. For the armour and protective layers, define how it changes across age or costume variants without altering identity.
0898. For the armour and protective layers, render a close-up sample and inspect seams, folds, and ornament overlap.
0899. For the armour and protective layers, avoid random flapping or independent drifting during movement.
0900. For the armour and protective layers, document how it is extended for a newly created character.
0901. For the crown, headcloth, or hair ornament, define front-to-back stacking order and exact attachment points.
0902. For the crown, headcloth, or hair ornament, define a restrained base/highlight/shade palette with material-specific linework.
0903. For the crown, headcloth, or hair ornament, create a neutral-pose and walking-pose continuity check.
0904. For the crown, headcloth, or hair ornament, ensure the garment does not intersect the torso or limbs during turns.
0905. For the crown, headcloth, or hair ornament, define whether it is rigid, body-attached, or follows secondary motion.
0906. For the crown, headcloth, or hair ornament, define a simplified distant-shot version that preserves the silhouette.
0907. For the crown, headcloth, or hair ornament, define how it changes across age or costume variants without altering identity.
0908. For the crown, headcloth, or hair ornament, render a close-up sample and inspect seams, folds, and ornament overlap.
0909. For the crown, headcloth, or hair ornament, avoid random flapping or independent drifting during movement.
0910. For the crown, headcloth, or hair ornament, document how it is extended for a newly created character.

## 11. Principal character bible: distinct designs and reusable assets
Create these as dedicated identities, not recoloured copies. Where the narration does not require a character, do not force them into the episode.
0911. Krishna: calm, alert, compassionate, strategically perceptive; use a source-consistent complexion, hair, ornaments, and optional peacock-feather or crown details only where appropriate. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
0912. Krishna: calm, alert, compassionate, strategically perceptive; use a source-consistent complexion, hair, ornaments, and optional peacock-feather or crown details only where appropriate. Create a facial close-up reference with front, profile, and three-quarter expression variants.
0913. Krishna: calm, alert, compassionate, strategically perceptive; use a source-consistent complexion, hair, ornaments, and optional peacock-feather or crown details only where appropriate. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
0914. Krishna: calm, alert, compassionate, strategically perceptive; use a source-consistent complexion, hair, ornaments, and optional peacock-feather or crown details only where appropriate. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
0915. Krishna: calm, alert, compassionate, strategically perceptive; use a source-consistent complexion, hair, ornaments, and optional peacock-feather or crown details only where appropriate. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
0916. Krishna: calm, alert, compassionate, strategically perceptive; use a source-consistent complexion, hair, ornaments, and optional peacock-feather or crown details only where appropriate. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
0917. Krishna: calm, alert, compassionate, strategically perceptive; use a source-consistent complexion, hair, ornaments, and optional peacock-feather or crown details only where appropriate. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
0918. Krishna: calm, alert, compassionate, strategically perceptive; use a source-consistent complexion, hair, ornaments, and optional peacock-feather or crown details only where appropriate. Create a character-specific listening, speaking, reacting, and turning performance sheet.
0919. Krishna: calm, alert, compassionate, strategically perceptive; use a source-consistent complexion, hair, ornaments, and optional peacock-feather or crown details only where appropriate. Create a scale comparison beside at least two other principal cast members to protect proportions.
0920. Krishna: calm, alert, compassionate, strategically perceptive; use a source-consistent complexion, hair, ornaments, and optional peacock-feather or crown details only where appropriate. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.
0921. Arjuna: athletic, focused archer; use a distinctive archer silhouette, disciplined stance, bow handling, quiver placement, and controlled gaze. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
0922. Arjuna: athletic, focused archer; use a distinctive archer silhouette, disciplined stance, bow handling, quiver placement, and controlled gaze. Create a facial close-up reference with front, profile, and three-quarter expression variants.
0923. Arjuna: athletic, focused archer; use a distinctive archer silhouette, disciplined stance, bow handling, quiver placement, and controlled gaze. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
0924. Arjuna: athletic, focused archer; use a distinctive archer silhouette, disciplined stance, bow handling, quiver placement, and controlled gaze. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
0925. Arjuna: athletic, focused archer; use a distinctive archer silhouette, disciplined stance, bow handling, quiver placement, and controlled gaze. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
0926. Arjuna: athletic, focused archer; use a distinctive archer silhouette, disciplined stance, bow handling, quiver placement, and controlled gaze. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
0927. Arjuna: athletic, focused archer; use a distinctive archer silhouette, disciplined stance, bow handling, quiver placement, and controlled gaze. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
0928. Arjuna: athletic, focused archer; use a distinctive archer silhouette, disciplined stance, bow handling, quiver placement, and controlled gaze. Create a character-specific listening, speaking, reacting, and turning performance sheet.
0929. Arjuna: athletic, focused archer; use a distinctive archer silhouette, disciplined stance, bow handling, quiver placement, and controlled gaze. Create a scale comparison beside at least two other principal cast members to protect proportions.
0930. Arjuna: athletic, focused archer; use a distinctive archer silhouette, disciplined stance, bow handling, quiver placement, and controlled gaze. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.
0931. Yudhishthira: measured eldest Pandava; convey steadiness, restraint, dignity, and a balanced non-aggressive stance. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
0932. Yudhishthira: measured eldest Pandava; convey steadiness, restraint, dignity, and a balanced non-aggressive stance. Create a facial close-up reference with front, profile, and three-quarter expression variants.
0933. Yudhishthira: measured eldest Pandava; convey steadiness, restraint, dignity, and a balanced non-aggressive stance. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
0934. Yudhishthira: measured eldest Pandava; convey steadiness, restraint, dignity, and a balanced non-aggressive stance. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
0935. Yudhishthira: measured eldest Pandava; convey steadiness, restraint, dignity, and a balanced non-aggressive stance. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
0936. Yudhishthira: measured eldest Pandava; convey steadiness, restraint, dignity, and a balanced non-aggressive stance. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
0937. Yudhishthira: measured eldest Pandava; convey steadiness, restraint, dignity, and a balanced non-aggressive stance. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
0938. Yudhishthira: measured eldest Pandava; convey steadiness, restraint, dignity, and a balanced non-aggressive stance. Create a character-specific listening, speaking, reacting, and turning performance sheet.
0939. Yudhishthira: measured eldest Pandava; convey steadiness, restraint, dignity, and a balanced non-aggressive stance. Create a scale comparison beside at least two other principal cast members to protect proportions.
0940. Yudhishthira: measured eldest Pandava; convey steadiness, restraint, dignity, and a balanced non-aggressive stance. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.
0941. Bhima: powerfully built and physically grounded; use broad shoulders, strong forearms, stable feet, and weight-bearing movement. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
0942. Bhima: powerfully built and physically grounded; use broad shoulders, strong forearms, stable feet, and weight-bearing movement. Create a facial close-up reference with front, profile, and three-quarter expression variants.
0943. Bhima: powerfully built and physically grounded; use broad shoulders, strong forearms, stable feet, and weight-bearing movement. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
0944. Bhima: powerfully built and physically grounded; use broad shoulders, strong forearms, stable feet, and weight-bearing movement. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
0945. Bhima: powerfully built and physically grounded; use broad shoulders, strong forearms, stable feet, and weight-bearing movement. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
0946. Bhima: powerfully built and physically grounded; use broad shoulders, strong forearms, stable feet, and weight-bearing movement. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
0947. Bhima: powerfully built and physically grounded; use broad shoulders, strong forearms, stable feet, and weight-bearing movement. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
0948. Bhima: powerfully built and physically grounded; use broad shoulders, strong forearms, stable feet, and weight-bearing movement. Create a character-specific listening, speaking, reacting, and turning performance sheet.
0949. Bhima: powerfully built and physically grounded; use broad shoulders, strong forearms, stable feet, and weight-bearing movement. Create a scale comparison beside at least two other principal cast members to protect proportions.
0950. Bhima: powerfully built and physically grounded; use broad shoulders, strong forearms, stable feet, and weight-bearing movement. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.
0951. Nakula: refined, agile, composed; distinguish him through face, costume, posture, and precise movement rather than stereotypes. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
0952. Nakula: refined, agile, composed; distinguish him through face, costume, posture, and precise movement rather than stereotypes. Create a facial close-up reference with front, profile, and three-quarter expression variants.
0953. Nakula: refined, agile, composed; distinguish him through face, costume, posture, and precise movement rather than stereotypes. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
0954. Nakula: refined, agile, composed; distinguish him through face, costume, posture, and precise movement rather than stereotypes. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
0955. Nakula: refined, agile, composed; distinguish him through face, costume, posture, and precise movement rather than stereotypes. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
0956. Nakula: refined, agile, composed; distinguish him through face, costume, posture, and precise movement rather than stereotypes. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
0957. Nakula: refined, agile, composed; distinguish him through face, costume, posture, and precise movement rather than stereotypes. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
0958. Nakula: refined, agile, composed; distinguish him through face, costume, posture, and precise movement rather than stereotypes. Create a character-specific listening, speaking, reacting, and turning performance sheet.
0959. Nakula: refined, agile, composed; distinguish him through face, costume, posture, and precise movement rather than stereotypes. Create a scale comparison beside at least two other principal cast members to protect proportions.
0960. Nakula: refined, agile, composed; distinguish him through face, costume, posture, and precise movement rather than stereotypes. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.
0961. Sahadeva: observant, thoughtful, restrained; make his identity distinct from Nakula in facial structure, silhouette, and acting. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
0962. Sahadeva: observant, thoughtful, restrained; make his identity distinct from Nakula in facial structure, silhouette, and acting. Create a facial close-up reference with front, profile, and three-quarter expression variants.
0963. Sahadeva: observant, thoughtful, restrained; make his identity distinct from Nakula in facial structure, silhouette, and acting. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
0964. Sahadeva: observant, thoughtful, restrained; make his identity distinct from Nakula in facial structure, silhouette, and acting. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
0965. Sahadeva: observant, thoughtful, restrained; make his identity distinct from Nakula in facial structure, silhouette, and acting. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
0966. Sahadeva: observant, thoughtful, restrained; make his identity distinct from Nakula in facial structure, silhouette, and acting. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
0967. Sahadeva: observant, thoughtful, restrained; make his identity distinct from Nakula in facial structure, silhouette, and acting. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
0968. Sahadeva: observant, thoughtful, restrained; make his identity distinct from Nakula in facial structure, silhouette, and acting. Create a character-specific listening, speaking, reacting, and turning performance sheet.
0969. Sahadeva: observant, thoughtful, restrained; make his identity distinct from Nakula in facial structure, silhouette, and acting. Create a scale comparison beside at least two other principal cast members to protect proportions.
0970. Sahadeva: observant, thoughtful, restrained; make his identity distinct from Nakula in facial structure, silhouette, and acting. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.
0971. Draupadi: strong, intelligent, dignified; build a distinct face, expressive eyes, layered draped costume, and purposeful gestures. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
0972. Draupadi: strong, intelligent, dignified; build a distinct face, expressive eyes, layered draped costume, and purposeful gestures. Create a facial close-up reference with front, profile, and three-quarter expression variants.
0973. Draupadi: strong, intelligent, dignified; build a distinct face, expressive eyes, layered draped costume, and purposeful gestures. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
0974. Draupadi: strong, intelligent, dignified; build a distinct face, expressive eyes, layered draped costume, and purposeful gestures. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
0975. Draupadi: strong, intelligent, dignified; build a distinct face, expressive eyes, layered draped costume, and purposeful gestures. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
0976. Draupadi: strong, intelligent, dignified; build a distinct face, expressive eyes, layered draped costume, and purposeful gestures. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
0977. Draupadi: strong, intelligent, dignified; build a distinct face, expressive eyes, layered draped costume, and purposeful gestures. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
0978. Draupadi: strong, intelligent, dignified; build a distinct face, expressive eyes, layered draped costume, and purposeful gestures. Create a character-specific listening, speaking, reacting, and turning performance sheet.
0979. Draupadi: strong, intelligent, dignified; build a distinct face, expressive eyes, layered draped costume, and purposeful gestures. Create a scale comparison beside at least two other principal cast members to protect proportions.
0980. Draupadi: strong, intelligent, dignified; build a distinct face, expressive eyes, layered draped costume, and purposeful gestures. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.
0981. Karna: disciplined warrior with a distinct silhouette; depict armour and earrings only in the correct source and life-stage context. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
0982. Karna: disciplined warrior with a distinct silhouette; depict armour and earrings only in the correct source and life-stage context. Create a facial close-up reference with front, profile, and three-quarter expression variants.
0983. Karna: disciplined warrior with a distinct silhouette; depict armour and earrings only in the correct source and life-stage context. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
0984. Karna: disciplined warrior with a distinct silhouette; depict armour and earrings only in the correct source and life-stage context. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
0985. Karna: disciplined warrior with a distinct silhouette; depict armour and earrings only in the correct source and life-stage context. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
0986. Karna: disciplined warrior with a distinct silhouette; depict armour and earrings only in the correct source and life-stage context. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
0987. Karna: disciplined warrior with a distinct silhouette; depict armour and earrings only in the correct source and life-stage context. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
0988. Karna: disciplined warrior with a distinct silhouette; depict armour and earrings only in the correct source and life-stage context. Create a character-specific listening, speaking, reacting, and turning performance sheet.
0989. Karna: disciplined warrior with a distinct silhouette; depict armour and earrings only in the correct source and life-stage context. Create a scale comparison beside at least two other principal cast members to protect proportions.
0990. Karna: disciplined warrior with a distinct silhouette; depict armour and earrings only in the correct source and life-stage context. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.
0991. Bhishma: elder statesman and formidable warrior; create distinct elder anatomy, white hair, beard, stance, and life-stage costume variants. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
0992. Bhishma: elder statesman and formidable warrior; create distinct elder anatomy, white hair, beard, stance, and life-stage costume variants. Create a facial close-up reference with front, profile, and three-quarter expression variants.
0993. Bhishma: elder statesman and formidable warrior; create distinct elder anatomy, white hair, beard, stance, and life-stage costume variants. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
0994. Bhishma: elder statesman and formidable warrior; create distinct elder anatomy, white hair, beard, stance, and life-stage costume variants. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
0995. Bhishma: elder statesman and formidable warrior; create distinct elder anatomy, white hair, beard, stance, and life-stage costume variants. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
0996. Bhishma: elder statesman and formidable warrior; create distinct elder anatomy, white hair, beard, stance, and life-stage costume variants. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
0997. Bhishma: elder statesman and formidable warrior; create distinct elder anatomy, white hair, beard, stance, and life-stage costume variants. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
0998. Bhishma: elder statesman and formidable warrior; create distinct elder anatomy, white hair, beard, stance, and life-stage costume variants. Create a character-specific listening, speaking, reacting, and turning performance sheet.
0999. Bhishma: elder statesman and formidable warrior; create distinct elder anatomy, white hair, beard, stance, and life-stage costume variants. Create a scale comparison beside at least two other principal cast members to protect proportions.
1000. Bhishma: elder statesman and formidable warrior; create distinct elder anatomy, white hair, beard, stance, and life-stage costume variants. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.
1001. Drona: teacher and commander; give him a recognisable sage-warrior blend, age cues, facial hair, and controlled martial posture. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
1002. Drona: teacher and commander; give him a recognisable sage-warrior blend, age cues, facial hair, and controlled martial posture. Create a facial close-up reference with front, profile, and three-quarter expression variants.
1003. Drona: teacher and commander; give him a recognisable sage-warrior blend, age cues, facial hair, and controlled martial posture. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
1004. Drona: teacher and commander; give him a recognisable sage-warrior blend, age cues, facial hair, and controlled martial posture. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
1005. Drona: teacher and commander; give him a recognisable sage-warrior blend, age cues, facial hair, and controlled martial posture. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
1006. Drona: teacher and commander; give him a recognisable sage-warrior blend, age cues, facial hair, and controlled martial posture. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
1007. Drona: teacher and commander; give him a recognisable sage-warrior blend, age cues, facial hair, and controlled martial posture. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
1008. Drona: teacher and commander; give him a recognisable sage-warrior blend, age cues, facial hair, and controlled martial posture. Create a character-specific listening, speaking, reacting, and turning performance sheet.
1009. Drona: teacher and commander; give him a recognisable sage-warrior blend, age cues, facial hair, and controlled martial posture. Create a scale comparison beside at least two other principal cast members to protect proportions.
1010. Drona: teacher and commander; give him a recognisable sage-warrior blend, age cues, facial hair, and controlled martial posture. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.
1011. Duryodhana: proud, forceful, politically central; distinguish his face, stance, mace handling, and costume from other Kauravas. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
1012. Duryodhana: proud, forceful, politically central; distinguish his face, stance, mace handling, and costume from other Kauravas. Create a facial close-up reference with front, profile, and three-quarter expression variants.
1013. Duryodhana: proud, forceful, politically central; distinguish his face, stance, mace handling, and costume from other Kauravas. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
1014. Duryodhana: proud, forceful, politically central; distinguish his face, stance, mace handling, and costume from other Kauravas. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
1015. Duryodhana: proud, forceful, politically central; distinguish his face, stance, mace handling, and costume from other Kauravas. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
1016. Duryodhana: proud, forceful, politically central; distinguish his face, stance, mace handling, and costume from other Kauravas. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
1017. Duryodhana: proud, forceful, politically central; distinguish his face, stance, mace handling, and costume from other Kauravas. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
1018. Duryodhana: proud, forceful, politically central; distinguish his face, stance, mace handling, and costume from other Kauravas. Create a character-specific listening, speaking, reacting, and turning performance sheet.
1019. Duryodhana: proud, forceful, politically central; distinguish his face, stance, mace handling, and costume from other Kauravas. Create a scale comparison beside at least two other principal cast members to protect proportions.
1020. Duryodhana: proud, forceful, politically central; distinguish his face, stance, mace handling, and costume from other Kauravas. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.
1021. Dushasana: recognisable as a separate Kaurava figure; do not duplicate Duryodhana with a colour swap. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
1022. Dushasana: recognisable as a separate Kaurava figure; do not duplicate Duryodhana with a colour swap. Create a facial close-up reference with front, profile, and three-quarter expression variants.
1023. Dushasana: recognisable as a separate Kaurava figure; do not duplicate Duryodhana with a colour swap. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
1024. Dushasana: recognisable as a separate Kaurava figure; do not duplicate Duryodhana with a colour swap. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
1025. Dushasana: recognisable as a separate Kaurava figure; do not duplicate Duryodhana with a colour swap. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
1026. Dushasana: recognisable as a separate Kaurava figure; do not duplicate Duryodhana with a colour swap. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
1027. Dushasana: recognisable as a separate Kaurava figure; do not duplicate Duryodhana with a colour swap. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
1028. Dushasana: recognisable as a separate Kaurava figure; do not duplicate Duryodhana with a colour swap. Create a character-specific listening, speaking, reacting, and turning performance sheet.
1029. Dushasana: recognisable as a separate Kaurava figure; do not duplicate Duryodhana with a colour swap. Create a scale comparison beside at least two other principal cast members to protect proportions.
1030. Dushasana: recognisable as a separate Kaurava figure; do not duplicate Duryodhana with a colour swap. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.
1031. Shakuni: strategic court figure; use a deliberate posture, distinctive costume and props only when grounded in the narration. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
1032. Shakuni: strategic court figure; use a deliberate posture, distinctive costume and props only when grounded in the narration. Create a facial close-up reference with front, profile, and three-quarter expression variants.
1033. Shakuni: strategic court figure; use a deliberate posture, distinctive costume and props only when grounded in the narration. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
1034. Shakuni: strategic court figure; use a deliberate posture, distinctive costume and props only when grounded in the narration. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
1035. Shakuni: strategic court figure; use a deliberate posture, distinctive costume and props only when grounded in the narration. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
1036. Shakuni: strategic court figure; use a deliberate posture, distinctive costume and props only when grounded in the narration. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
1037. Shakuni: strategic court figure; use a deliberate posture, distinctive costume and props only when grounded in the narration. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
1038. Shakuni: strategic court figure; use a deliberate posture, distinctive costume and props only when grounded in the narration. Create a character-specific listening, speaking, reacting, and turning performance sheet.
1039. Shakuni: strategic court figure; use a deliberate posture, distinctive costume and props only when grounded in the narration. Create a scale comparison beside at least two other principal cast members to protect proportions.
1040. Shakuni: strategic court figure; use a deliberate posture, distinctive costume and props only when grounded in the narration. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.
1041. Kunti: maternal authority and emotional restraint; design a mature woman with distinct age, face, drape, and gestures. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
1042. Kunti: maternal authority and emotional restraint; design a mature woman with distinct age, face, drape, and gestures. Create a facial close-up reference with front, profile, and three-quarter expression variants.
1043. Kunti: maternal authority and emotional restraint; design a mature woman with distinct age, face, drape, and gestures. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
1044. Kunti: maternal authority and emotional restraint; design a mature woman with distinct age, face, drape, and gestures. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
1045. Kunti: maternal authority and emotional restraint; design a mature woman with distinct age, face, drape, and gestures. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
1046. Kunti: maternal authority and emotional restraint; design a mature woman with distinct age, face, drape, and gestures. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
1047. Kunti: maternal authority and emotional restraint; design a mature woman with distinct age, face, drape, and gestures. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
1048. Kunti: maternal authority and emotional restraint; design a mature woman with distinct age, face, drape, and gestures. Create a character-specific listening, speaking, reacting, and turning performance sheet.
1049. Kunti: maternal authority and emotional restraint; design a mature woman with distinct age, face, drape, and gestures. Create a scale comparison beside at least two other principal cast members to protect proportions.
1050. Kunti: maternal authority and emotional restraint; design a mature woman with distinct age, face, drape, and gestures. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.
1051. Gandhari: queen and mother; represent her blindfold consistently where the selected tradition and scene establish it. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
1052. Gandhari: queen and mother; represent her blindfold consistently where the selected tradition and scene establish it. Create a facial close-up reference with front, profile, and three-quarter expression variants.
1053. Gandhari: queen and mother; represent her blindfold consistently where the selected tradition and scene establish it. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
1054. Gandhari: queen and mother; represent her blindfold consistently where the selected tradition and scene establish it. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
1055. Gandhari: queen and mother; represent her blindfold consistently where the selected tradition and scene establish it. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
1056. Gandhari: queen and mother; represent her blindfold consistently where the selected tradition and scene establish it. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
1057. Gandhari: queen and mother; represent her blindfold consistently where the selected tradition and scene establish it. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
1058. Gandhari: queen and mother; represent her blindfold consistently where the selected tradition and scene establish it. Create a character-specific listening, speaking, reacting, and turning performance sheet.
1059. Gandhari: queen and mother; represent her blindfold consistently where the selected tradition and scene establish it. Create a scale comparison beside at least two other principal cast members to protect proportions.
1060. Gandhari: queen and mother; represent her blindfold consistently where the selected tradition and scene establish it. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.
1061. Dhritarashtra: elder king; define age, posture, eye treatment, attendants, and throne interactions with dignity. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
1062. Dhritarashtra: elder king; define age, posture, eye treatment, attendants, and throne interactions with dignity. Create a facial close-up reference with front, profile, and three-quarter expression variants.
1063. Dhritarashtra: elder king; define age, posture, eye treatment, attendants, and throne interactions with dignity. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
1064. Dhritarashtra: elder king; define age, posture, eye treatment, attendants, and throne interactions with dignity. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
1065. Dhritarashtra: elder king; define age, posture, eye treatment, attendants, and throne interactions with dignity. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
1066. Dhritarashtra: elder king; define age, posture, eye treatment, attendants, and throne interactions with dignity. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
1067. Dhritarashtra: elder king; define age, posture, eye treatment, attendants, and throne interactions with dignity. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
1068. Dhritarashtra: elder king; define age, posture, eye treatment, attendants, and throne interactions with dignity. Create a character-specific listening, speaking, reacting, and turning performance sheet.
1069. Dhritarashtra: elder king; define age, posture, eye treatment, attendants, and throne interactions with dignity. Create a scale comparison beside at least two other principal cast members to protect proportions.
1070. Dhritarashtra: elder king; define age, posture, eye treatment, attendants, and throne interactions with dignity. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.
1071. Vidura: wise minister; use an observant, modest, composed design distinct from royal and warrior costumes. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
1072. Vidura: wise minister; use an observant, modest, composed design distinct from royal and warrior costumes. Create a facial close-up reference with front, profile, and three-quarter expression variants.
1073. Vidura: wise minister; use an observant, modest, composed design distinct from royal and warrior costumes. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
1074. Vidura: wise minister; use an observant, modest, composed design distinct from royal and warrior costumes. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
1075. Vidura: wise minister; use an observant, modest, composed design distinct from royal and warrior costumes. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
1076. Vidura: wise minister; use an observant, modest, composed design distinct from royal and warrior costumes. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
1077. Vidura: wise minister; use an observant, modest, composed design distinct from royal and warrior costumes. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
1078. Vidura: wise minister; use an observant, modest, composed design distinct from royal and warrior costumes. Create a character-specific listening, speaking, reacting, and turning performance sheet.
1079. Vidura: wise minister; use an observant, modest, composed design distinct from royal and warrior costumes. Create a scale comparison beside at least two other principal cast members to protect proportions.
1080. Vidura: wise minister; use an observant, modest, composed design distinct from royal and warrior costumes. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.
1081. Sanjaya: narrator and witness; support speaking and listening poses and keep his visual identity distinct from Vidura. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
1082. Sanjaya: narrator and witness; support speaking and listening poses and keep his visual identity distinct from Vidura. Create a facial close-up reference with front, profile, and three-quarter expression variants.
1083. Sanjaya: narrator and witness; support speaking and listening poses and keep his visual identity distinct from Vidura. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
1084. Sanjaya: narrator and witness; support speaking and listening poses and keep his visual identity distinct from Vidura. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
1085. Sanjaya: narrator and witness; support speaking and listening poses and keep his visual identity distinct from Vidura. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
1086. Sanjaya: narrator and witness; support speaking and listening poses and keep his visual identity distinct from Vidura. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
1087. Sanjaya: narrator and witness; support speaking and listening poses and keep his visual identity distinct from Vidura. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
1088. Sanjaya: narrator and witness; support speaking and listening poses and keep his visual identity distinct from Vidura. Create a character-specific listening, speaking, reacting, and turning performance sheet.
1089. Sanjaya: narrator and witness; support speaking and listening poses and keep his visual identity distinct from Vidura. Create a scale comparison beside at least two other principal cast members to protect proportions.
1090. Sanjaya: narrator and witness; support speaking and listening poses and keep his visual identity distinct from Vidura. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.
1091. Abhimanyu: young warrior; design a younger physique and confident yet youthful movement distinct from Arjuna. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
1092. Abhimanyu: young warrior; design a younger physique and confident yet youthful movement distinct from Arjuna. Create a facial close-up reference with front, profile, and three-quarter expression variants.
1093. Abhimanyu: young warrior; design a younger physique and confident yet youthful movement distinct from Arjuna. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
1094. Abhimanyu: young warrior; design a younger physique and confident yet youthful movement distinct from Arjuna. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
1095. Abhimanyu: young warrior; design a younger physique and confident yet youthful movement distinct from Arjuna. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
1096. Abhimanyu: young warrior; design a younger physique and confident yet youthful movement distinct from Arjuna. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
1097. Abhimanyu: young warrior; design a younger physique and confident yet youthful movement distinct from Arjuna. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
1098. Abhimanyu: young warrior; design a younger physique and confident yet youthful movement distinct from Arjuna. Create a character-specific listening, speaking, reacting, and turning performance sheet.
1099. Abhimanyu: young warrior; design a younger physique and confident yet youthful movement distinct from Arjuna. Create a scale comparison beside at least two other principal cast members to protect proportions.
1100. Abhimanyu: young warrior; design a younger physique and confident yet youthful movement distinct from Arjuna. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.
1101. Subhadra: distinct royal woman; create her own facial structure, draped costume, hair, jewellery, and emotional acting. Create a canonical full-body three-quarter master design with a readable silhouette and clear ground contact.
1102. Subhadra: distinct royal woman; create her own facial structure, draped costume, hair, jewellery, and emotional acting. Create a facial close-up reference with front, profile, and three-quarter expression variants.
1103. Subhadra: distinct royal woman; create her own facial structure, draped costume, hair, jewellery, and emotional acting. Create a front and rear turnaround that preserves hair, costume, ornaments, and prop placement.
1104. Subhadra: distinct royal woman; create her own facial structure, draped costume, hair, jewellery, and emotional acting. Create a side-view reference that corrects the face, ear, nose, headgear, and shoulder overlap for profile staging.
1105. Subhadra: distinct royal woman; create her own facial structure, draped costume, hair, jewellery, and emotional acting. Create a costume layer diagram showing every garment, armour component, ornament, and attachment point.
1106. Subhadra: distinct royal woman; create her own facial structure, draped costume, hair, jewellery, and emotional acting. Create a neutral standing pose, relaxed pose, alert pose, and signature story-relevant pose.
1107. Subhadra: distinct royal woman; create her own facial structure, draped costume, hair, jewellery, and emotional acting. Create a character-specific walk profile with stride, cadence, body bounce, hip shift, arm swing, and head behaviour.
1108. Subhadra: distinct royal woman; create her own facial structure, draped costume, hair, jewellery, and emotional acting. Create a character-specific listening, speaking, reacting, and turning performance sheet.
1109. Subhadra: distinct royal woman; create her own facial structure, draped costume, hair, jewellery, and emotional acting. Create a scale comparison beside at least two other principal cast members to protect proportions.
1110. Subhadra: distinct royal woman; create her own facial structure, draped costume, hair, jewellery, and emotional acting. Create a source-aware variant policy for life stage, armour state, travel clothing, court clothing, and battle clothing.

## 12. Supporting cast and extensible character coverage
Supporting characters must be easy to add, visually distinct, and consistent with the same asset pipeline.
1111. Balarama (powerful elder brother; define a distinctive build, face, clothing, and weapon handling): Give the character a unique silhouette, face, and palette instead of reusing a principal character.
1112. Balarama (powerful elder brother; define a distinctive build, face, clothing, and weapon handling): Create a neutral standing and three-quarter reference pose for comparison.
1113. Balarama (powerful elder brother; define a distinctive build, face, clothing, and weapon handling): Define the source-supported costume, ornaments, weapon, and signature prop.
1114. Balarama (powerful elder brother; define a distinctive build, face, clothing, and weapon handling): Define one ordinary walk, one purposeful walk, and one reaction pose.
1115. Balarama (powerful elder brother; define a distinctive build, face, clothing, and weapon handling): Define the character’s default facial expression and two scene-specific alternatives.
1116. Balarama (powerful elder brother; define a distinctive build, face, clothing, and weapon handling): Define their height and build against the principal cast scale chart.
1117. Balarama (powerful elder brother; define a distinctive build, face, clothing, and weapon handling): Define a front, profile, and rear view or a deliberate staging workaround.
1118. Balarama (powerful elder brother; define a distinctive build, face, clothing, and weapon handling): Register aliases and life-stage variants under one stable identity where appropriate.
1119. Balarama (powerful elder brother; define a distinctive build, face, clothing, and weapon handling): Create a quick scene test with at least one principal character.
1120. Balarama (powerful elder brother; define a distinctive build, face, clothing, and weapon handling): Document source uncertainties and avoid adding unverified story details.
1121. Satyaki (warrior and ally; create a clear archer/warrior silhouette): Give the character a unique silhouette, face, and palette instead of reusing a principal character.
1122. Satyaki (warrior and ally; create a clear archer/warrior silhouette): Create a neutral standing and three-quarter reference pose for comparison.
1123. Satyaki (warrior and ally; create a clear archer/warrior silhouette): Define the source-supported costume, ornaments, weapon, and signature prop.
1124. Satyaki (warrior and ally; create a clear archer/warrior silhouette): Define one ordinary walk, one purposeful walk, and one reaction pose.
1125. Satyaki (warrior and ally; create a clear archer/warrior silhouette): Define the character’s default facial expression and two scene-specific alternatives.
1126. Satyaki (warrior and ally; create a clear archer/warrior silhouette): Define their height and build against the principal cast scale chart.
1127. Satyaki (warrior and ally; create a clear archer/warrior silhouette): Define a front, profile, and rear view or a deliberate staging workaround.
1128. Satyaki (warrior and ally; create a clear archer/warrior silhouette): Register aliases and life-stage variants under one stable identity where appropriate.
1129. Satyaki (warrior and ally; create a clear archer/warrior silhouette): Create a quick scene test with at least one principal character.
1130. Satyaki (warrior and ally; create a clear archer/warrior silhouette): Document source uncertainties and avoid adding unverified story details.
1131. Ashwatthama (younger warrior and Drona’s son; establish his own face and costume continuity): Give the character a unique silhouette, face, and palette instead of reusing a principal character.
1132. Ashwatthama (younger warrior and Drona’s son; establish his own face and costume continuity): Create a neutral standing and three-quarter reference pose for comparison.
1133. Ashwatthama (younger warrior and Drona’s son; establish his own face and costume continuity): Define the source-supported costume, ornaments, weapon, and signature prop.
1134. Ashwatthama (younger warrior and Drona’s son; establish his own face and costume continuity): Define one ordinary walk, one purposeful walk, and one reaction pose.
1135. Ashwatthama (younger warrior and Drona’s son; establish his own face and costume continuity): Define the character’s default facial expression and two scene-specific alternatives.
1136. Ashwatthama (younger warrior and Drona’s son; establish his own face and costume continuity): Define their height and build against the principal cast scale chart.
1137. Ashwatthama (younger warrior and Drona’s son; establish his own face and costume continuity): Define a front, profile, and rear view or a deliberate staging workaround.
1138. Ashwatthama (younger warrior and Drona’s son; establish his own face and costume continuity): Register aliases and life-stage variants under one stable identity where appropriate.
1139. Ashwatthama (younger warrior and Drona’s son; establish his own face and costume continuity): Create a quick scene test with at least one principal character.
1140. Ashwatthama (younger warrior and Drona’s son; establish his own face and costume continuity): Document source uncertainties and avoid adding unverified story details.
1141. Kripa (elder teacher and warrior; create a distinct age and facial-hair design): Give the character a unique silhouette, face, and palette instead of reusing a principal character.
1142. Kripa (elder teacher and warrior; create a distinct age and facial-hair design): Create a neutral standing and three-quarter reference pose for comparison.
1143. Kripa (elder teacher and warrior; create a distinct age and facial-hair design): Define the source-supported costume, ornaments, weapon, and signature prop.
1144. Kripa (elder teacher and warrior; create a distinct age and facial-hair design): Define one ordinary walk, one purposeful walk, and one reaction pose.
1145. Kripa (elder teacher and warrior; create a distinct age and facial-hair design): Define the character’s default facial expression and two scene-specific alternatives.
1146. Kripa (elder teacher and warrior; create a distinct age and facial-hair design): Define their height and build against the principal cast scale chart.
1147. Kripa (elder teacher and warrior; create a distinct age and facial-hair design): Define a front, profile, and rear view or a deliberate staging workaround.
1148. Kripa (elder teacher and warrior; create a distinct age and facial-hair design): Register aliases and life-stage variants under one stable identity where appropriate.
1149. Kripa (elder teacher and warrior; create a distinct age and facial-hair design): Create a quick scene test with at least one principal character.
1150. Kripa (elder teacher and warrior; create a distinct age and facial-hair design): Document source uncertainties and avoid adding unverified story details.
1151. Shikhandi (source-aware identity and costume design; do not flatten a complex narrative role into a generic silhouette): Give the character a unique silhouette, face, and palette instead of reusing a principal character.
1152. Shikhandi (source-aware identity and costume design; do not flatten a complex narrative role into a generic silhouette): Create a neutral standing and three-quarter reference pose for comparison.
1153. Shikhandi (source-aware identity and costume design; do not flatten a complex narrative role into a generic silhouette): Define the source-supported costume, ornaments, weapon, and signature prop.
1154. Shikhandi (source-aware identity and costume design; do not flatten a complex narrative role into a generic silhouette): Define one ordinary walk, one purposeful walk, and one reaction pose.
1155. Shikhandi (source-aware identity and costume design; do not flatten a complex narrative role into a generic silhouette): Define the character’s default facial expression and two scene-specific alternatives.
1156. Shikhandi (source-aware identity and costume design; do not flatten a complex narrative role into a generic silhouette): Define their height and build against the principal cast scale chart.
1157. Shikhandi (source-aware identity and costume design; do not flatten a complex narrative role into a generic silhouette): Define a front, profile, and rear view or a deliberate staging workaround.
1158. Shikhandi (source-aware identity and costume design; do not flatten a complex narrative role into a generic silhouette): Register aliases and life-stage variants under one stable identity where appropriate.
1159. Shikhandi (source-aware identity and costume design; do not flatten a complex narrative role into a generic silhouette): Create a quick scene test with at least one principal character.
1160. Shikhandi (source-aware identity and costume design; do not flatten a complex narrative role into a generic silhouette): Document source uncertainties and avoid adding unverified story details.
1161. Dhrishtadyumna (commander; define a distinct military profile and armour language): Give the character a unique silhouette, face, and palette instead of reusing a principal character.
1162. Dhrishtadyumna (commander; define a distinct military profile and armour language): Create a neutral standing and three-quarter reference pose for comparison.
1163. Dhrishtadyumna (commander; define a distinct military profile and armour language): Define the source-supported costume, ornaments, weapon, and signature prop.
1164. Dhrishtadyumna (commander; define a distinct military profile and armour language): Define one ordinary walk, one purposeful walk, and one reaction pose.
1165. Dhrishtadyumna (commander; define a distinct military profile and armour language): Define the character’s default facial expression and two scene-specific alternatives.
1166. Dhrishtadyumna (commander; define a distinct military profile and armour language): Define their height and build against the principal cast scale chart.
1167. Dhrishtadyumna (commander; define a distinct military profile and armour language): Define a front, profile, and rear view or a deliberate staging workaround.
1168. Dhrishtadyumna (commander; define a distinct military profile and armour language): Register aliases and life-stage variants under one stable identity where appropriate.
1169. Dhrishtadyumna (commander; define a distinct military profile and armour language): Create a quick scene test with at least one principal character.
1170. Dhrishtadyumna (commander; define a distinct military profile and armour language): Document source uncertainties and avoid adding unverified story details.
1171. Ghatotkacha (extraordinary and physically distinctive; use stylised nonhuman/heroic proportions only as required by the selected version): Give the character a unique silhouette, face, and palette instead of reusing a principal character.
1172. Ghatotkacha (extraordinary and physically distinctive; use stylised nonhuman/heroic proportions only as required by the selected version): Create a neutral standing and three-quarter reference pose for comparison.
1173. Ghatotkacha (extraordinary and physically distinctive; use stylised nonhuman/heroic proportions only as required by the selected version): Define the source-supported costume, ornaments, weapon, and signature prop.
1174. Ghatotkacha (extraordinary and physically distinctive; use stylised nonhuman/heroic proportions only as required by the selected version): Define one ordinary walk, one purposeful walk, and one reaction pose.
1175. Ghatotkacha (extraordinary and physically distinctive; use stylised nonhuman/heroic proportions only as required by the selected version): Define the character’s default facial expression and two scene-specific alternatives.
1176. Ghatotkacha (extraordinary and physically distinctive; use stylised nonhuman/heroic proportions only as required by the selected version): Define their height and build against the principal cast scale chart.
1177. Ghatotkacha (extraordinary and physically distinctive; use stylised nonhuman/heroic proportions only as required by the selected version): Define a front, profile, and rear view or a deliberate staging workaround.
1178. Ghatotkacha (extraordinary and physically distinctive; use stylised nonhuman/heroic proportions only as required by the selected version): Register aliases and life-stage variants under one stable identity where appropriate.
1179. Ghatotkacha (extraordinary and physically distinctive; use stylised nonhuman/heroic proportions only as required by the selected version): Create a quick scene test with at least one principal character.
1180. Ghatotkacha (extraordinary and physically distinctive; use stylised nonhuman/heroic proportions only as required by the selected version): Document source uncertainties and avoid adding unverified story details.
1181. Hidimba (distinct character design with source-aware nonhuman traits if narrated): Give the character a unique silhouette, face, and palette instead of reusing a principal character.
1182. Hidimba (distinct character design with source-aware nonhuman traits if narrated): Create a neutral standing and three-quarter reference pose for comparison.
1183. Hidimba (distinct character design with source-aware nonhuman traits if narrated): Define the source-supported costume, ornaments, weapon, and signature prop.
1184. Hidimba (distinct character design with source-aware nonhuman traits if narrated): Define one ordinary walk, one purposeful walk, and one reaction pose.
1185. Hidimba (distinct character design with source-aware nonhuman traits if narrated): Define the character’s default facial expression and two scene-specific alternatives.
1186. Hidimba (distinct character design with source-aware nonhuman traits if narrated): Define their height and build against the principal cast scale chart.
1187. Hidimba (distinct character design with source-aware nonhuman traits if narrated): Define a front, profile, and rear view or a deliberate staging workaround.
1188. Hidimba (distinct character design with source-aware nonhuman traits if narrated): Register aliases and life-stage variants under one stable identity where appropriate.
1189. Hidimba (distinct character design with source-aware nonhuman traits if narrated): Create a quick scene test with at least one principal character.
1190. Hidimba (distinct character design with source-aware nonhuman traits if narrated): Document source uncertainties and avoid adding unverified story details.
1191. Ekalavya (archer with a distinct forest-based costume and restrained identity details): Give the character a unique silhouette, face, and palette instead of reusing a principal character.
1192. Ekalavya (archer with a distinct forest-based costume and restrained identity details): Create a neutral standing and three-quarter reference pose for comparison.
1193. Ekalavya (archer with a distinct forest-based costume and restrained identity details): Define the source-supported costume, ornaments, weapon, and signature prop.
1194. Ekalavya (archer with a distinct forest-based costume and restrained identity details): Define one ordinary walk, one purposeful walk, and one reaction pose.
1195. Ekalavya (archer with a distinct forest-based costume and restrained identity details): Define the character’s default facial expression and two scene-specific alternatives.
1196. Ekalavya (archer with a distinct forest-based costume and restrained identity details): Define their height and build against the principal cast scale chart.
1197. Ekalavya (archer with a distinct forest-based costume and restrained identity details): Define a front, profile, and rear view or a deliberate staging workaround.
1198. Ekalavya (archer with a distinct forest-based costume and restrained identity details): Register aliases and life-stage variants under one stable identity where appropriate.
1199. Ekalavya (archer with a distinct forest-based costume and restrained identity details): Create a quick scene test with at least one principal character.
1200. Ekalavya (archer with a distinct forest-based costume and restrained identity details): Document source uncertainties and avoid adding unverified story details.
1201. Drupada (Panchala king; visually distinct from Hastinapura court figures): Give the character a unique silhouette, face, and palette instead of reusing a principal character.
1202. Drupada (Panchala king; visually distinct from Hastinapura court figures): Create a neutral standing and three-quarter reference pose for comparison.
1203. Drupada (Panchala king; visually distinct from Hastinapura court figures): Define the source-supported costume, ornaments, weapon, and signature prop.
1204. Drupada (Panchala king; visually distinct from Hastinapura court figures): Define one ordinary walk, one purposeful walk, and one reaction pose.
1205. Drupada (Panchala king; visually distinct from Hastinapura court figures): Define the character’s default facial expression and two scene-specific alternatives.
1206. Drupada (Panchala king; visually distinct from Hastinapura court figures): Define their height and build against the principal cast scale chart.
1207. Drupada (Panchala king; visually distinct from Hastinapura court figures): Define a front, profile, and rear view or a deliberate staging workaround.
1208. Drupada (Panchala king; visually distinct from Hastinapura court figures): Register aliases and life-stage variants under one stable identity where appropriate.
1209. Drupada (Panchala king; visually distinct from Hastinapura court figures): Create a quick scene test with at least one principal character.
1210. Drupada (Panchala king; visually distinct from Hastinapura court figures): Document source uncertainties and avoid adding unverified story details.

## 13. Walking animation engine: complete gait cycle and foot mechanics
Walking must be a real articulated gait, not a repeated slide, whole-body bob, or two rotating legs. Implement and visually test the full cycle.
1211. Walking phase contact: Place the lead foot on the ground with the heel or appropriate foot edge touching first; keep the foot stable through initial contact. Implement this as a named, deterministic phase in the reusable gait engine.
1212. Walking phase contact: Place the lead foot on the ground with the heel or appropriate foot edge touching first; keep the foot stable through initial contact. Expose a profile parameter for tuning this phase per character archetype.
1213. Walking phase contact: Place the lead foot on the ground with the heel or appropriate foot edge touching first; keep the foot stable through initial contact. Test this phase from front, side, and three-quarter camera views.
1214. Walking phase contact: Place the lead foot on the ground with the heel or appropriate foot edge touching first; keep the foot stable through initial contact. Render a frame at phase entry, midpoint, and exit for visual review.
1215. Walking phase contact: Place the lead foot on the ground with the heel or appropriate foot edge touching first; keep the foot stable through initial contact. Check that both legs alternate correctly over a complete two-step cycle.
1216. Walking phase contact: Place the lead foot on the ground with the heel or appropriate foot edge touching first; keep the foot stable through initial contact. Check that the pelvis and torso preserve the centre of mass over the support foot.
1217. Walking phase contact: Place the lead foot on the ground with the heel or appropriate foot edge touching first; keep the foot stable through initial contact. Check that clothing, jewellery, hair, and held objects remain attached during this phase.
1218. Walking phase contact: Place the lead foot on the ground with the heel or appropriate foot edge touching first; keep the foot stable through initial contact. Check that a walk can start and stop from this phase without a visible pose pop.
1219. Walking phase contact: Place the lead foot on the ground with the heel or appropriate foot edge touching first; keep the foot stable through initial contact. Check the phase at slow, normal, and brisk walking speeds.
1220. Walking phase contact: Place the lead foot on the ground with the heel or appropriate foot edge touching first; keep the foot stable through initial contact. Check that this phase behaves correctly for short, average, tall, elderly, and heavy characters.
1221. Walking phase loading: Transfer body weight over the planted foot and compress the support leg subtly without making the body collapse. Implement this as a named, deterministic phase in the reusable gait engine.
1222. Walking phase loading: Transfer body weight over the planted foot and compress the support leg subtly without making the body collapse. Expose a profile parameter for tuning this phase per character archetype.
1223. Walking phase loading: Transfer body weight over the planted foot and compress the support leg subtly without making the body collapse. Test this phase from front, side, and three-quarter camera views.
1224. Walking phase loading: Transfer body weight over the planted foot and compress the support leg subtly without making the body collapse. Render a frame at phase entry, midpoint, and exit for visual review.
1225. Walking phase loading: Transfer body weight over the planted foot and compress the support leg subtly without making the body collapse. Check that both legs alternate correctly over a complete two-step cycle.
1226. Walking phase loading: Transfer body weight over the planted foot and compress the support leg subtly without making the body collapse. Check that the pelvis and torso preserve the centre of mass over the support foot.
1227. Walking phase loading: Transfer body weight over the planted foot and compress the support leg subtly without making the body collapse. Check that clothing, jewellery, hair, and held objects remain attached during this phase.
1228. Walking phase loading: Transfer body weight over the planted foot and compress the support leg subtly without making the body collapse. Check that a walk can start and stop from this phase without a visible pose pop.
1229. Walking phase loading: Transfer body weight over the planted foot and compress the support leg subtly without making the body collapse. Check the phase at slow, normal, and brisk walking speeds.
1230. Walking phase loading: Transfer body weight over the planted foot and compress the support leg subtly without making the body collapse. Check that this phase behaves correctly for short, average, tall, elderly, and heavy characters.
1231. Walking phase mid-stance: Keep the support foot planted while the torso moves over it; prevent visible sliding across the floor. Implement this as a named, deterministic phase in the reusable gait engine.
1232. Walking phase mid-stance: Keep the support foot planted while the torso moves over it; prevent visible sliding across the floor. Expose a profile parameter for tuning this phase per character archetype.
1233. Walking phase mid-stance: Keep the support foot planted while the torso moves over it; prevent visible sliding across the floor. Test this phase from front, side, and three-quarter camera views.
1234. Walking phase mid-stance: Keep the support foot planted while the torso moves over it; prevent visible sliding across the floor. Render a frame at phase entry, midpoint, and exit for visual review.
1235. Walking phase mid-stance: Keep the support foot planted while the torso moves over it; prevent visible sliding across the floor. Check that both legs alternate correctly over a complete two-step cycle.
1236. Walking phase mid-stance: Keep the support foot planted while the torso moves over it; prevent visible sliding across the floor. Check that the pelvis and torso preserve the centre of mass over the support foot.
1237. Walking phase mid-stance: Keep the support foot planted while the torso moves over it; prevent visible sliding across the floor. Check that clothing, jewellery, hair, and held objects remain attached during this phase.
1238. Walking phase mid-stance: Keep the support foot planted while the torso moves over it; prevent visible sliding across the floor. Check that a walk can start and stop from this phase without a visible pose pop.
1239. Walking phase mid-stance: Keep the support foot planted while the torso moves over it; prevent visible sliding across the floor. Check the phase at slow, normal, and brisk walking speeds.
1240. Walking phase mid-stance: Keep the support foot planted while the torso moves over it; prevent visible sliding across the floor. Check that this phase behaves correctly for short, average, tall, elderly, and heavy characters.
1241. Walking phase heel-rise: Lift the rear heel as the body moves forward and prepare the toe-off without breaking ground contact early. Implement this as a named, deterministic phase in the reusable gait engine.
1242. Walking phase heel-rise: Lift the rear heel as the body moves forward and prepare the toe-off without breaking ground contact early. Expose a profile parameter for tuning this phase per character archetype.
1243. Walking phase heel-rise: Lift the rear heel as the body moves forward and prepare the toe-off without breaking ground contact early. Test this phase from front, side, and three-quarter camera views.
1244. Walking phase heel-rise: Lift the rear heel as the body moves forward and prepare the toe-off without breaking ground contact early. Render a frame at phase entry, midpoint, and exit for visual review.
1245. Walking phase heel-rise: Lift the rear heel as the body moves forward and prepare the toe-off without breaking ground contact early. Check that both legs alternate correctly over a complete two-step cycle.
1246. Walking phase heel-rise: Lift the rear heel as the body moves forward and prepare the toe-off without breaking ground contact early. Check that the pelvis and torso preserve the centre of mass over the support foot.
1247. Walking phase heel-rise: Lift the rear heel as the body moves forward and prepare the toe-off without breaking ground contact early. Check that clothing, jewellery, hair, and held objects remain attached during this phase.
1248. Walking phase heel-rise: Lift the rear heel as the body moves forward and prepare the toe-off without breaking ground contact early. Check that a walk can start and stop from this phase without a visible pose pop.
1249. Walking phase heel-rise: Lift the rear heel as the body moves forward and prepare the toe-off without breaking ground contact early. Check the phase at slow, normal, and brisk walking speeds.
1250. Walking phase heel-rise: Lift the rear heel as the body moves forward and prepare the toe-off without breaking ground contact early. Check that this phase behaves correctly for short, average, tall, elderly, and heavy characters.
1251. Walking phase toe-off: Push from the toe with a controlled ankle rotation and release the foot cleanly from the ground. Implement this as a named, deterministic phase in the reusable gait engine.
1252. Walking phase toe-off: Push from the toe with a controlled ankle rotation and release the foot cleanly from the ground. Expose a profile parameter for tuning this phase per character archetype.
1253. Walking phase toe-off: Push from the toe with a controlled ankle rotation and release the foot cleanly from the ground. Test this phase from front, side, and three-quarter camera views.
1254. Walking phase toe-off: Push from the toe with a controlled ankle rotation and release the foot cleanly from the ground. Render a frame at phase entry, midpoint, and exit for visual review.
1255. Walking phase toe-off: Push from the toe with a controlled ankle rotation and release the foot cleanly from the ground. Check that both legs alternate correctly over a complete two-step cycle.
1256. Walking phase toe-off: Push from the toe with a controlled ankle rotation and release the foot cleanly from the ground. Check that the pelvis and torso preserve the centre of mass over the support foot.
1257. Walking phase toe-off: Push from the toe with a controlled ankle rotation and release the foot cleanly from the ground. Check that clothing, jewellery, hair, and held objects remain attached during this phase.
1258. Walking phase toe-off: Push from the toe with a controlled ankle rotation and release the foot cleanly from the ground. Check that a walk can start and stop from this phase without a visible pose pop.
1259. Walking phase toe-off: Push from the toe with a controlled ankle rotation and release the foot cleanly from the ground. Check the phase at slow, normal, and brisk walking speeds.
1260. Walking phase toe-off: Push from the toe with a controlled ankle rotation and release the foot cleanly from the ground. Check that this phase behaves correctly for short, average, tall, elderly, and heavy characters.
1261. Walking phase swing: Move the free leg forward using hip and knee pivots; keep the foot orientation readable and avoid robotic straight-leg swings. Implement this as a named, deterministic phase in the reusable gait engine.
1262. Walking phase swing: Move the free leg forward using hip and knee pivots; keep the foot orientation readable and avoid robotic straight-leg swings. Expose a profile parameter for tuning this phase per character archetype.
1263. Walking phase swing: Move the free leg forward using hip and knee pivots; keep the foot orientation readable and avoid robotic straight-leg swings. Test this phase from front, side, and three-quarter camera views.
1264. Walking phase swing: Move the free leg forward using hip and knee pivots; keep the foot orientation readable and avoid robotic straight-leg swings. Render a frame at phase entry, midpoint, and exit for visual review.
1265. Walking phase swing: Move the free leg forward using hip and knee pivots; keep the foot orientation readable and avoid robotic straight-leg swings. Check that both legs alternate correctly over a complete two-step cycle.
1266. Walking phase swing: Move the free leg forward using hip and knee pivots; keep the foot orientation readable and avoid robotic straight-leg swings. Check that the pelvis and torso preserve the centre of mass over the support foot.
1267. Walking phase swing: Move the free leg forward using hip and knee pivots; keep the foot orientation readable and avoid robotic straight-leg swings. Check that clothing, jewellery, hair, and held objects remain attached during this phase.
1268. Walking phase swing: Move the free leg forward using hip and knee pivots; keep the foot orientation readable and avoid robotic straight-leg swings. Check that a walk can start and stop from this phase without a visible pose pop.
1269. Walking phase swing: Move the free leg forward using hip and knee pivots; keep the foot orientation readable and avoid robotic straight-leg swings. Check the phase at slow, normal, and brisk walking speeds.
1270. Walking phase swing: Move the free leg forward using hip and knee pivots; keep the foot orientation readable and avoid robotic straight-leg swings. Check that this phase behaves correctly for short, average, tall, elderly, and heavy characters.
1271. Walking phase passing: Pass the free foot near the support foot with correct leg overlap and a clear knee bend. Implement this as a named, deterministic phase in the reusable gait engine.
1272. Walking phase passing: Pass the free foot near the support foot with correct leg overlap and a clear knee bend. Expose a profile parameter for tuning this phase per character archetype.
1273. Walking phase passing: Pass the free foot near the support foot with correct leg overlap and a clear knee bend. Test this phase from front, side, and three-quarter camera views.
1274. Walking phase passing: Pass the free foot near the support foot with correct leg overlap and a clear knee bend. Render a frame at phase entry, midpoint, and exit for visual review.
1275. Walking phase passing: Pass the free foot near the support foot with correct leg overlap and a clear knee bend. Check that both legs alternate correctly over a complete two-step cycle.
1276. Walking phase passing: Pass the free foot near the support foot with correct leg overlap and a clear knee bend. Check that the pelvis and torso preserve the centre of mass over the support foot.
1277. Walking phase passing: Pass the free foot near the support foot with correct leg overlap and a clear knee bend. Check that clothing, jewellery, hair, and held objects remain attached during this phase.
1278. Walking phase passing: Pass the free foot near the support foot with correct leg overlap and a clear knee bend. Check that a walk can start and stop from this phase without a visible pose pop.
1279. Walking phase passing: Pass the free foot near the support foot with correct leg overlap and a clear knee bend. Check the phase at slow, normal, and brisk walking speeds.
1280. Walking phase passing: Pass the free foot near the support foot with correct leg overlap and a clear knee bend. Check that this phase behaves correctly for short, average, tall, elderly, and heavy characters.
1281. Walking phase next-contact: Land the opposite foot in the next stride with stable timing and no sudden teleporting. Implement this as a named, deterministic phase in the reusable gait engine.
1282. Walking phase next-contact: Land the opposite foot in the next stride with stable timing and no sudden teleporting. Expose a profile parameter for tuning this phase per character archetype.
1283. Walking phase next-contact: Land the opposite foot in the next stride with stable timing and no sudden teleporting. Test this phase from front, side, and three-quarter camera views.
1284. Walking phase next-contact: Land the opposite foot in the next stride with stable timing and no sudden teleporting. Render a frame at phase entry, midpoint, and exit for visual review.
1285. Walking phase next-contact: Land the opposite foot in the next stride with stable timing and no sudden teleporting. Check that both legs alternate correctly over a complete two-step cycle.
1286. Walking phase next-contact: Land the opposite foot in the next stride with stable timing and no sudden teleporting. Check that the pelvis and torso preserve the centre of mass over the support foot.
1287. Walking phase next-contact: Land the opposite foot in the next stride with stable timing and no sudden teleporting. Check that clothing, jewellery, hair, and held objects remain attached during this phase.
1288. Walking phase next-contact: Land the opposite foot in the next stride with stable timing and no sudden teleporting. Check that a walk can start and stop from this phase without a visible pose pop.
1289. Walking phase next-contact: Land the opposite foot in the next stride with stable timing and no sudden teleporting. Check the phase at slow, normal, and brisk walking speeds.
1290. Walking phase next-contact: Land the opposite foot in the next stride with stable timing and no sudden teleporting. Check that this phase behaves correctly for short, average, tall, elderly, and heavy characters.
1291. Walking phase pelvis: Rotate and shift the pelvis subtly to transfer weight between legs rather than translating the full body as one block. Implement this as a named, deterministic phase in the reusable gait engine.
1292. Walking phase pelvis: Rotate and shift the pelvis subtly to transfer weight between legs rather than translating the full body as one block. Expose a profile parameter for tuning this phase per character archetype.
1293. Walking phase pelvis: Rotate and shift the pelvis subtly to transfer weight between legs rather than translating the full body as one block. Test this phase from front, side, and three-quarter camera views.
1294. Walking phase pelvis: Rotate and shift the pelvis subtly to transfer weight between legs rather than translating the full body as one block. Render a frame at phase entry, midpoint, and exit for visual review.
1295. Walking phase pelvis: Rotate and shift the pelvis subtly to transfer weight between legs rather than translating the full body as one block. Check that both legs alternate correctly over a complete two-step cycle.
1296. Walking phase pelvis: Rotate and shift the pelvis subtly to transfer weight between legs rather than translating the full body as one block. Check that the pelvis and torso preserve the centre of mass over the support foot.
1297. Walking phase pelvis: Rotate and shift the pelvis subtly to transfer weight between legs rather than translating the full body as one block. Check that clothing, jewellery, hair, and held objects remain attached during this phase.
1298. Walking phase pelvis: Rotate and shift the pelvis subtly to transfer weight between legs rather than translating the full body as one block. Check that a walk can start and stop from this phase without a visible pose pop.
1299. Walking phase pelvis: Rotate and shift the pelvis subtly to transfer weight between legs rather than translating the full body as one block. Check the phase at slow, normal, and brisk walking speeds.
1300. Walking phase pelvis: Rotate and shift the pelvis subtly to transfer weight between legs rather than translating the full body as one block. Check that this phase behaves correctly for short, average, tall, elderly, and heavy characters.
1301. Walking phase torso: Counter-rotate the upper torso against the pelvis in a restrained amount to create natural balance. Implement this as a named, deterministic phase in the reusable gait engine.
1302. Walking phase torso: Counter-rotate the upper torso against the pelvis in a restrained amount to create natural balance. Expose a profile parameter for tuning this phase per character archetype.
1303. Walking phase torso: Counter-rotate the upper torso against the pelvis in a restrained amount to create natural balance. Test this phase from front, side, and three-quarter camera views.
1304. Walking phase torso: Counter-rotate the upper torso against the pelvis in a restrained amount to create natural balance. Render a frame at phase entry, midpoint, and exit for visual review.
1305. Walking phase torso: Counter-rotate the upper torso against the pelvis in a restrained amount to create natural balance. Check that both legs alternate correctly over a complete two-step cycle.
1306. Walking phase torso: Counter-rotate the upper torso against the pelvis in a restrained amount to create natural balance. Check that the pelvis and torso preserve the centre of mass over the support foot.
1307. Walking phase torso: Counter-rotate the upper torso against the pelvis in a restrained amount to create natural balance. Check that clothing, jewellery, hair, and held objects remain attached during this phase.
1308. Walking phase torso: Counter-rotate the upper torso against the pelvis in a restrained amount to create natural balance. Check that a walk can start and stop from this phase without a visible pose pop.
1309. Walking phase torso: Counter-rotate the upper torso against the pelvis in a restrained amount to create natural balance. Check the phase at slow, normal, and brisk walking speeds.
1310. Walking phase torso: Counter-rotate the upper torso against the pelvis in a restrained amount to create natural balance. Check that this phase behaves correctly for short, average, tall, elderly, and heavy characters.
1311. Walking phase shoulders: Let shoulders counter-swing opposite the legs while keeping weapon and costume constraints intact. Implement this as a named, deterministic phase in the reusable gait engine.
1312. Walking phase shoulders: Let shoulders counter-swing opposite the legs while keeping weapon and costume constraints intact. Expose a profile parameter for tuning this phase per character archetype.
1313. Walking phase shoulders: Let shoulders counter-swing opposite the legs while keeping weapon and costume constraints intact. Test this phase from front, side, and three-quarter camera views.
1314. Walking phase shoulders: Let shoulders counter-swing opposite the legs while keeping weapon and costume constraints intact. Render a frame at phase entry, midpoint, and exit for visual review.
1315. Walking phase shoulders: Let shoulders counter-swing opposite the legs while keeping weapon and costume constraints intact. Check that both legs alternate correctly over a complete two-step cycle.
1316. Walking phase shoulders: Let shoulders counter-swing opposite the legs while keeping weapon and costume constraints intact. Check that the pelvis and torso preserve the centre of mass over the support foot.
1317. Walking phase shoulders: Let shoulders counter-swing opposite the legs while keeping weapon and costume constraints intact. Check that clothing, jewellery, hair, and held objects remain attached during this phase.
1318. Walking phase shoulders: Let shoulders counter-swing opposite the legs while keeping weapon and costume constraints intact. Check that a walk can start and stop from this phase without a visible pose pop.
1319. Walking phase shoulders: Let shoulders counter-swing opposite the legs while keeping weapon and costume constraints intact. Check the phase at slow, normal, and brisk walking speeds.
1320. Walking phase shoulders: Let shoulders counter-swing opposite the legs while keeping weapon and costume constraints intact. Check that this phase behaves correctly for short, average, tall, elderly, and heavy characters.
1321. Walking phase arms: Swing arms from the shoulders with a slight elbow bend; do not animate them as detached straight rods. Implement this as a named, deterministic phase in the reusable gait engine.
1322. Walking phase arms: Swing arms from the shoulders with a slight elbow bend; do not animate them as detached straight rods. Expose a profile parameter for tuning this phase per character archetype.
1323. Walking phase arms: Swing arms from the shoulders with a slight elbow bend; do not animate them as detached straight rods. Test this phase from front, side, and three-quarter camera views.
1324. Walking phase arms: Swing arms from the shoulders with a slight elbow bend; do not animate them as detached straight rods. Render a frame at phase entry, midpoint, and exit for visual review.
1325. Walking phase arms: Swing arms from the shoulders with a slight elbow bend; do not animate them as detached straight rods. Check that both legs alternate correctly over a complete two-step cycle.
1326. Walking phase arms: Swing arms from the shoulders with a slight elbow bend; do not animate them as detached straight rods. Check that the pelvis and torso preserve the centre of mass over the support foot.
1327. Walking phase arms: Swing arms from the shoulders with a slight elbow bend; do not animate them as detached straight rods. Check that clothing, jewellery, hair, and held objects remain attached during this phase.
1328. Walking phase arms: Swing arms from the shoulders with a slight elbow bend; do not animate them as detached straight rods. Check that a walk can start and stop from this phase without a visible pose pop.
1329. Walking phase arms: Swing arms from the shoulders with a slight elbow bend; do not animate them as detached straight rods. Check the phase at slow, normal, and brisk walking speeds.
1330. Walking phase arms: Swing arms from the shoulders with a slight elbow bend; do not animate them as detached straight rods. Check that this phase behaves correctly for short, average, tall, elderly, and heavy characters.
1331. Walking phase hands: Keep fingers and palms relaxed or purposeful according to whether the character carries a prop. Implement this as a named, deterministic phase in the reusable gait engine.
1332. Walking phase hands: Keep fingers and palms relaxed or purposeful according to whether the character carries a prop. Expose a profile parameter for tuning this phase per character archetype.
1333. Walking phase hands: Keep fingers and palms relaxed or purposeful according to whether the character carries a prop. Test this phase from front, side, and three-quarter camera views.
1334. Walking phase hands: Keep fingers and palms relaxed or purposeful according to whether the character carries a prop. Render a frame at phase entry, midpoint, and exit for visual review.
1335. Walking phase hands: Keep fingers and palms relaxed or purposeful according to whether the character carries a prop. Check that both legs alternate correctly over a complete two-step cycle.
1336. Walking phase hands: Keep fingers and palms relaxed or purposeful according to whether the character carries a prop. Check that the pelvis and torso preserve the centre of mass over the support foot.
1337. Walking phase hands: Keep fingers and palms relaxed or purposeful according to whether the character carries a prop. Check that clothing, jewellery, hair, and held objects remain attached during this phase.
1338. Walking phase hands: Keep fingers and palms relaxed or purposeful according to whether the character carries a prop. Check that a walk can start and stop from this phase without a visible pose pop.
1339. Walking phase hands: Keep fingers and palms relaxed or purposeful according to whether the character carries a prop. Check the phase at slow, normal, and brisk walking speeds.
1340. Walking phase hands: Keep fingers and palms relaxed or purposeful according to whether the character carries a prop. Check that this phase behaves correctly for short, average, tall, elderly, and heavy characters.
1341. Walking phase head: Stabilise the head with subtle vertical movement and gaze control; avoid a bouncing bobble-head effect. Implement this as a named, deterministic phase in the reusable gait engine.
1342. Walking phase head: Stabilise the head with subtle vertical movement and gaze control; avoid a bouncing bobble-head effect. Expose a profile parameter for tuning this phase per character archetype.
1343. Walking phase head: Stabilise the head with subtle vertical movement and gaze control; avoid a bouncing bobble-head effect. Test this phase from front, side, and three-quarter camera views.
1344. Walking phase head: Stabilise the head with subtle vertical movement and gaze control; avoid a bouncing bobble-head effect. Render a frame at phase entry, midpoint, and exit for visual review.
1345. Walking phase head: Stabilise the head with subtle vertical movement and gaze control; avoid a bouncing bobble-head effect. Check that both legs alternate correctly over a complete two-step cycle.
1346. Walking phase head: Stabilise the head with subtle vertical movement and gaze control; avoid a bouncing bobble-head effect. Check that the pelvis and torso preserve the centre of mass over the support foot.
1347. Walking phase head: Stabilise the head with subtle vertical movement and gaze control; avoid a bouncing bobble-head effect. Check that clothing, jewellery, hair, and held objects remain attached during this phase.
1348. Walking phase head: Stabilise the head with subtle vertical movement and gaze control; avoid a bouncing bobble-head effect. Check that a walk can start and stop from this phase without a visible pose pop.
1349. Walking phase head: Stabilise the head with subtle vertical movement and gaze control; avoid a bouncing bobble-head effect. Check the phase at slow, normal, and brisk walking speeds.
1350. Walking phase head: Stabilise the head with subtle vertical movement and gaze control; avoid a bouncing bobble-head effect. Check that this phase behaves correctly for short, average, tall, elderly, and heavy characters.
1351. Walking phase cloth: Apply small delayed follow-through to loose fabric while keeping waist attachment and overlap stable. Implement this as a named, deterministic phase in the reusable gait engine.
1352. Walking phase cloth: Apply small delayed follow-through to loose fabric while keeping waist attachment and overlap stable. Expose a profile parameter for tuning this phase per character archetype.
1353. Walking phase cloth: Apply small delayed follow-through to loose fabric while keeping waist attachment and overlap stable. Test this phase from front, side, and three-quarter camera views.
1354. Walking phase cloth: Apply small delayed follow-through to loose fabric while keeping waist attachment and overlap stable. Render a frame at phase entry, midpoint, and exit for visual review.
1355. Walking phase cloth: Apply small delayed follow-through to loose fabric while keeping waist attachment and overlap stable. Check that both legs alternate correctly over a complete two-step cycle.
1356. Walking phase cloth: Apply small delayed follow-through to loose fabric while keeping waist attachment and overlap stable. Check that the pelvis and torso preserve the centre of mass over the support foot.
1357. Walking phase cloth: Apply small delayed follow-through to loose fabric while keeping waist attachment and overlap stable. Check that clothing, jewellery, hair, and held objects remain attached during this phase.
1358. Walking phase cloth: Apply small delayed follow-through to loose fabric while keeping waist attachment and overlap stable. Check that a walk can start and stop from this phase without a visible pose pop.
1359. Walking phase cloth: Apply small delayed follow-through to loose fabric while keeping waist attachment and overlap stable. Check the phase at slow, normal, and brisk walking speeds.
1360. Walking phase cloth: Apply small delayed follow-through to loose fabric while keeping waist attachment and overlap stable. Check that this phase behaves correctly for short, average, tall, elderly, and heavy characters.
1361. Walking phase foot-lock: Use a foot-lock interval during stance so planted feet remain fixed in world or stage coordinates. Implement this as a named, deterministic phase in the reusable gait engine.
1362. Walking phase foot-lock: Use a foot-lock interval during stance so planted feet remain fixed in world or stage coordinates. Expose a profile parameter for tuning this phase per character archetype.
1363. Walking phase foot-lock: Use a foot-lock interval during stance so planted feet remain fixed in world or stage coordinates. Test this phase from front, side, and three-quarter camera views.
1364. Walking phase foot-lock: Use a foot-lock interval during stance so planted feet remain fixed in world or stage coordinates. Render a frame at phase entry, midpoint, and exit for visual review.
1365. Walking phase foot-lock: Use a foot-lock interval during stance so planted feet remain fixed in world or stage coordinates. Check that both legs alternate correctly over a complete two-step cycle.
1366. Walking phase foot-lock: Use a foot-lock interval during stance so planted feet remain fixed in world or stage coordinates. Check that the pelvis and torso preserve the centre of mass over the support foot.
1367. Walking phase foot-lock: Use a foot-lock interval during stance so planted feet remain fixed in world or stage coordinates. Check that clothing, jewellery, hair, and held objects remain attached during this phase.
1368. Walking phase foot-lock: Use a foot-lock interval during stance so planted feet remain fixed in world or stage coordinates. Check that a walk can start and stop from this phase without a visible pose pop.
1369. Walking phase foot-lock: Use a foot-lock interval during stance so planted feet remain fixed in world or stage coordinates. Check the phase at slow, normal, and brisk walking speeds.
1370. Walking phase foot-lock: Use a foot-lock interval during stance so planted feet remain fixed in world or stage coordinates. Check that this phase behaves correctly for short, average, tall, elderly, and heavy characters.
1371. Walking phase stride: Derive stride length from body height, speed, and character gait profile instead of one global constant. Implement this as a named, deterministic phase in the reusable gait engine.
1372. Walking phase stride: Derive stride length from body height, speed, and character gait profile instead of one global constant. Expose a profile parameter for tuning this phase per character archetype.
1373. Walking phase stride: Derive stride length from body height, speed, and character gait profile instead of one global constant. Test this phase from front, side, and three-quarter camera views.
1374. Walking phase stride: Derive stride length from body height, speed, and character gait profile instead of one global constant. Render a frame at phase entry, midpoint, and exit for visual review.
1375. Walking phase stride: Derive stride length from body height, speed, and character gait profile instead of one global constant. Check that both legs alternate correctly over a complete two-step cycle.
1376. Walking phase stride: Derive stride length from body height, speed, and character gait profile instead of one global constant. Check that the pelvis and torso preserve the centre of mass over the support foot.
1377. Walking phase stride: Derive stride length from body height, speed, and character gait profile instead of one global constant. Check that clothing, jewellery, hair, and held objects remain attached during this phase.
1378. Walking phase stride: Derive stride length from body height, speed, and character gait profile instead of one global constant. Check that a walk can start and stop from this phase without a visible pose pop.
1379. Walking phase stride: Derive stride length from body height, speed, and character gait profile instead of one global constant. Check the phase at slow, normal, and brisk walking speeds.
1380. Walking phase stride: Derive stride length from body height, speed, and character gait profile instead of one global constant. Check that this phase behaves correctly for short, average, tall, elderly, and heavy characters.
1381. Walking phase cadence: Derive step timing from desired travel speed and stride length so faster walks do not simply stretch the legs. Implement this as a named, deterministic phase in the reusable gait engine.
1382. Walking phase cadence: Derive step timing from desired travel speed and stride length so faster walks do not simply stretch the legs. Expose a profile parameter for tuning this phase per character archetype.
1383. Walking phase cadence: Derive step timing from desired travel speed and stride length so faster walks do not simply stretch the legs. Test this phase from front, side, and three-quarter camera views.
1384. Walking phase cadence: Derive step timing from desired travel speed and stride length so faster walks do not simply stretch the legs. Render a frame at phase entry, midpoint, and exit for visual review.
1385. Walking phase cadence: Derive step timing from desired travel speed and stride length so faster walks do not simply stretch the legs. Check that both legs alternate correctly over a complete two-step cycle.
1386. Walking phase cadence: Derive step timing from desired travel speed and stride length so faster walks do not simply stretch the legs. Check that the pelvis and torso preserve the centre of mass over the support foot.
1387. Walking phase cadence: Derive step timing from desired travel speed and stride length so faster walks do not simply stretch the legs. Check that clothing, jewellery, hair, and held objects remain attached during this phase.
1388. Walking phase cadence: Derive step timing from desired travel speed and stride length so faster walks do not simply stretch the legs. Check that a walk can start and stop from this phase without a visible pose pop.
1389. Walking phase cadence: Derive step timing from desired travel speed and stride length so faster walks do not simply stretch the legs. Check the phase at slow, normal, and brisk walking speeds.
1390. Walking phase cadence: Derive step timing from desired travel speed and stride length so faster walks do not simply stretch the legs. Check that this phase behaves correctly for short, average, tall, elderly, and heavy characters.

## 14. Individual walking styles for the principal characters
Every major character needs their own gait profile. This section is mandatory: do not apply one generic walk cycle to the entire cast.
1391. Krishna gait profile (relaxed, balanced, assured, economical; avoid theatrical swagger unless the scene calls for it): Choose a natural stride length proportional to this character’s body and role.
1392. Krishna gait profile (relaxed, balanced, assured, economical; avoid theatrical swagger unless the scene calls for it): Choose a comfortable walking cadence that does not look identical to the other cast members.
1393. Krishna gait profile (relaxed, balanced, assured, economical; avoid theatrical swagger unless the scene calls for it): Define the amount of pelvis rotation and lateral weight shift appropriate to the character.
1394. Krishna gait profile (relaxed, balanced, assured, economical; avoid theatrical swagger unless the scene calls for it): Define shoulder counter-rotation and arm swing while respecting costume and held props.
1395. Krishna gait profile (relaxed, balanced, assured, economical; avoid theatrical swagger unless the scene calls for it): Define foot angle, toe direction, and support width for a stable contact silhouette.
1396. Krishna gait profile (relaxed, balanced, assured, economical; avoid theatrical swagger unless the scene calls for it): Define head stability and gaze behaviour so the character can look ahead or at another actor.
1397. Krishna gait profile (relaxed, balanced, assured, economical; avoid theatrical swagger unless the scene calls for it): Define body bounce amplitude and timing so the gait has weight without exaggerated bobbing.
1398. Krishna gait profile (relaxed, balanced, assured, economical; avoid theatrical swagger unless the scene calls for it): Define clothing and hair follow-through specific to the character’s costume design.
1399. Krishna gait profile (relaxed, balanced, assured, economical; avoid theatrical swagger unless the scene calls for it): Define how the walk changes from relaxed to purposeful without changing identity.
1400. Krishna gait profile (relaxed, balanced, assured, economical; avoid theatrical swagger unless the scene calls for it): Define how the walk accelerates into a run and decelerates into a stop.
1401. Krishna gait profile (relaxed, balanced, assured, economical; avoid theatrical swagger unless the scene calls for it): Define a start pose and end pose that blend cleanly with the idle stance.
1402. Krishna gait profile (relaxed, balanced, assured, economical; avoid theatrical swagger unless the scene calls for it): Define how the character walks while carrying their signature weapon or prop.
1403. Krishna gait profile (relaxed, balanced, assured, economical; avoid theatrical swagger unless the scene calls for it): Define a turn-in-place transition from this gait without feet crossing unnaturally.
1404. Krishna gait profile (relaxed, balanced, assured, economical; avoid theatrical swagger unless the scene calls for it): Define a front, side, and three-quarter animation test for this character.
1405. Krishna gait profile (relaxed, balanced, assured, economical; avoid theatrical swagger unless the scene calls for it): Define a contact sheet showing a complete left-right cycle and label its frame phases.
1406. Arjuna gait profile (alert, athletic, forward-ready; shoulders remain prepared for bow handling and gaze anticipates direction): Choose a natural stride length proportional to this character’s body and role.
1407. Arjuna gait profile (alert, athletic, forward-ready; shoulders remain prepared for bow handling and gaze anticipates direction): Choose a comfortable walking cadence that does not look identical to the other cast members.
1408. Arjuna gait profile (alert, athletic, forward-ready; shoulders remain prepared for bow handling and gaze anticipates direction): Define the amount of pelvis rotation and lateral weight shift appropriate to the character.
1409. Arjuna gait profile (alert, athletic, forward-ready; shoulders remain prepared for bow handling and gaze anticipates direction): Define shoulder counter-rotation and arm swing while respecting costume and held props.
1410. Arjuna gait profile (alert, athletic, forward-ready; shoulders remain prepared for bow handling and gaze anticipates direction): Define foot angle, toe direction, and support width for a stable contact silhouette.
1411. Arjuna gait profile (alert, athletic, forward-ready; shoulders remain prepared for bow handling and gaze anticipates direction): Define head stability and gaze behaviour so the character can look ahead or at another actor.
1412. Arjuna gait profile (alert, athletic, forward-ready; shoulders remain prepared for bow handling and gaze anticipates direction): Define body bounce amplitude and timing so the gait has weight without exaggerated bobbing.
1413. Arjuna gait profile (alert, athletic, forward-ready; shoulders remain prepared for bow handling and gaze anticipates direction): Define clothing and hair follow-through specific to the character’s costume design.
1414. Arjuna gait profile (alert, athletic, forward-ready; shoulders remain prepared for bow handling and gaze anticipates direction): Define how the walk changes from relaxed to purposeful without changing identity.
1415. Arjuna gait profile (alert, athletic, forward-ready; shoulders remain prepared for bow handling and gaze anticipates direction): Define how the walk accelerates into a run and decelerates into a stop.
1416. Arjuna gait profile (alert, athletic, forward-ready; shoulders remain prepared for bow handling and gaze anticipates direction): Define a start pose and end pose that blend cleanly with the idle stance.
1417. Arjuna gait profile (alert, athletic, forward-ready; shoulders remain prepared for bow handling and gaze anticipates direction): Define how the character walks while carrying their signature weapon or prop.
1418. Arjuna gait profile (alert, athletic, forward-ready; shoulders remain prepared for bow handling and gaze anticipates direction): Define a turn-in-place transition from this gait without feet crossing unnaturally.
1419. Arjuna gait profile (alert, athletic, forward-ready; shoulders remain prepared for bow handling and gaze anticipates direction): Define a front, side, and three-quarter animation test for this character.
1420. Arjuna gait profile (alert, athletic, forward-ready; shoulders remain prepared for bow handling and gaze anticipates direction): Define a contact sheet showing a complete left-right cycle and label its frame phases.
1421. Yudhishthira gait profile (measured, calm, upright, deliberate; minimise unnecessary bounce and aggressive arm swing): Choose a natural stride length proportional to this character’s body and role.
1422. Yudhishthira gait profile (measured, calm, upright, deliberate; minimise unnecessary bounce and aggressive arm swing): Choose a comfortable walking cadence that does not look identical to the other cast members.
1423. Yudhishthira gait profile (measured, calm, upright, deliberate; minimise unnecessary bounce and aggressive arm swing): Define the amount of pelvis rotation and lateral weight shift appropriate to the character.
1424. Yudhishthira gait profile (measured, calm, upright, deliberate; minimise unnecessary bounce and aggressive arm swing): Define shoulder counter-rotation and arm swing while respecting costume and held props.
1425. Yudhishthira gait profile (measured, calm, upright, deliberate; minimise unnecessary bounce and aggressive arm swing): Define foot angle, toe direction, and support width for a stable contact silhouette.
1426. Yudhishthira gait profile (measured, calm, upright, deliberate; minimise unnecessary bounce and aggressive arm swing): Define head stability and gaze behaviour so the character can look ahead or at another actor.
1427. Yudhishthira gait profile (measured, calm, upright, deliberate; minimise unnecessary bounce and aggressive arm swing): Define body bounce amplitude and timing so the gait has weight without exaggerated bobbing.
1428. Yudhishthira gait profile (measured, calm, upright, deliberate; minimise unnecessary bounce and aggressive arm swing): Define clothing and hair follow-through specific to the character’s costume design.
1429. Yudhishthira gait profile (measured, calm, upright, deliberate; minimise unnecessary bounce and aggressive arm swing): Define how the walk changes from relaxed to purposeful without changing identity.
1430. Yudhishthira gait profile (measured, calm, upright, deliberate; minimise unnecessary bounce and aggressive arm swing): Define how the walk accelerates into a run and decelerates into a stop.
1431. Yudhishthira gait profile (measured, calm, upright, deliberate; minimise unnecessary bounce and aggressive arm swing): Define a start pose and end pose that blend cleanly with the idle stance.
1432. Yudhishthira gait profile (measured, calm, upright, deliberate; minimise unnecessary bounce and aggressive arm swing): Define how the character walks while carrying their signature weapon or prop.
1433. Yudhishthira gait profile (measured, calm, upright, deliberate; minimise unnecessary bounce and aggressive arm swing): Define a turn-in-place transition from this gait without feet crossing unnaturally.
1434. Yudhishthira gait profile (measured, calm, upright, deliberate; minimise unnecessary bounce and aggressive arm swing): Define a front, side, and three-quarter animation test for this character.
1435. Yudhishthira gait profile (measured, calm, upright, deliberate; minimise unnecessary bounce and aggressive arm swing): Define a contact sheet showing a complete left-right cycle and label its frame phases.
1436. Bhima gait profile (heavy, powerful, grounded; use a wider base, clear weight transfer, controlled shoulder mass, and stable foot contact): Choose a natural stride length proportional to this character’s body and role.
1437. Bhima gait profile (heavy, powerful, grounded; use a wider base, clear weight transfer, controlled shoulder mass, and stable foot contact): Choose a comfortable walking cadence that does not look identical to the other cast members.
1438. Bhima gait profile (heavy, powerful, grounded; use a wider base, clear weight transfer, controlled shoulder mass, and stable foot contact): Define the amount of pelvis rotation and lateral weight shift appropriate to the character.
1439. Bhima gait profile (heavy, powerful, grounded; use a wider base, clear weight transfer, controlled shoulder mass, and stable foot contact): Define shoulder counter-rotation and arm swing while respecting costume and held props.
1440. Bhima gait profile (heavy, powerful, grounded; use a wider base, clear weight transfer, controlled shoulder mass, and stable foot contact): Define foot angle, toe direction, and support width for a stable contact silhouette.
1441. Bhima gait profile (heavy, powerful, grounded; use a wider base, clear weight transfer, controlled shoulder mass, and stable foot contact): Define head stability and gaze behaviour so the character can look ahead or at another actor.
1442. Bhima gait profile (heavy, powerful, grounded; use a wider base, clear weight transfer, controlled shoulder mass, and stable foot contact): Define body bounce amplitude and timing so the gait has weight without exaggerated bobbing.
1443. Bhima gait profile (heavy, powerful, grounded; use a wider base, clear weight transfer, controlled shoulder mass, and stable foot contact): Define clothing and hair follow-through specific to the character’s costume design.
1444. Bhima gait profile (heavy, powerful, grounded; use a wider base, clear weight transfer, controlled shoulder mass, and stable foot contact): Define how the walk changes from relaxed to purposeful without changing identity.
1445. Bhima gait profile (heavy, powerful, grounded; use a wider base, clear weight transfer, controlled shoulder mass, and stable foot contact): Define how the walk accelerates into a run and decelerates into a stop.
1446. Bhima gait profile (heavy, powerful, grounded; use a wider base, clear weight transfer, controlled shoulder mass, and stable foot contact): Define a start pose and end pose that blend cleanly with the idle stance.
1447. Bhima gait profile (heavy, powerful, grounded; use a wider base, clear weight transfer, controlled shoulder mass, and stable foot contact): Define how the character walks while carrying their signature weapon or prop.
1448. Bhima gait profile (heavy, powerful, grounded; use a wider base, clear weight transfer, controlled shoulder mass, and stable foot contact): Define a turn-in-place transition from this gait without feet crossing unnaturally.
1449. Bhima gait profile (heavy, powerful, grounded; use a wider base, clear weight transfer, controlled shoulder mass, and stable foot contact): Define a front, side, and three-quarter animation test for this character.
1450. Bhima gait profile (heavy, powerful, grounded; use a wider base, clear weight transfer, controlled shoulder mass, and stable foot contact): Define a contact sheet showing a complete left-right cycle and label its frame phases.
1451. Nakula gait profile (light, refined, balanced; use smooth foot placement and restrained upper-body motion): Choose a natural stride length proportional to this character’s body and role.
1452. Nakula gait profile (light, refined, balanced; use smooth foot placement and restrained upper-body motion): Choose a comfortable walking cadence that does not look identical to the other cast members.
1453. Nakula gait profile (light, refined, balanced; use smooth foot placement and restrained upper-body motion): Define the amount of pelvis rotation and lateral weight shift appropriate to the character.
1454. Nakula gait profile (light, refined, balanced; use smooth foot placement and restrained upper-body motion): Define shoulder counter-rotation and arm swing while respecting costume and held props.
1455. Nakula gait profile (light, refined, balanced; use smooth foot placement and restrained upper-body motion): Define foot angle, toe direction, and support width for a stable contact silhouette.
1456. Nakula gait profile (light, refined, balanced; use smooth foot placement and restrained upper-body motion): Define head stability and gaze behaviour so the character can look ahead or at another actor.
1457. Nakula gait profile (light, refined, balanced; use smooth foot placement and restrained upper-body motion): Define body bounce amplitude and timing so the gait has weight without exaggerated bobbing.
1458. Nakula gait profile (light, refined, balanced; use smooth foot placement and restrained upper-body motion): Define clothing and hair follow-through specific to the character’s costume design.
1459. Nakula gait profile (light, refined, balanced; use smooth foot placement and restrained upper-body motion): Define how the walk changes from relaxed to purposeful without changing identity.
1460. Nakula gait profile (light, refined, balanced; use smooth foot placement and restrained upper-body motion): Define how the walk accelerates into a run and decelerates into a stop.
1461. Nakula gait profile (light, refined, balanced; use smooth foot placement and restrained upper-body motion): Define a start pose and end pose that blend cleanly with the idle stance.
1462. Nakula gait profile (light, refined, balanced; use smooth foot placement and restrained upper-body motion): Define how the character walks while carrying their signature weapon or prop.
1463. Nakula gait profile (light, refined, balanced; use smooth foot placement and restrained upper-body motion): Define a turn-in-place transition from this gait without feet crossing unnaturally.
1464. Nakula gait profile (light, refined, balanced; use smooth foot placement and restrained upper-body motion): Define a front, side, and three-quarter animation test for this character.
1465. Nakula gait profile (light, refined, balanced; use smooth foot placement and restrained upper-body motion): Define a contact sheet showing a complete left-right cycle and label its frame phases.
1466. Sahadeva gait profile (quiet, observant, precise; use restrained stride and deliberate head/gaze shifts): Choose a natural stride length proportional to this character’s body and role.
1467. Sahadeva gait profile (quiet, observant, precise; use restrained stride and deliberate head/gaze shifts): Choose a comfortable walking cadence that does not look identical to the other cast members.
1468. Sahadeva gait profile (quiet, observant, precise; use restrained stride and deliberate head/gaze shifts): Define the amount of pelvis rotation and lateral weight shift appropriate to the character.
1469. Sahadeva gait profile (quiet, observant, precise; use restrained stride and deliberate head/gaze shifts): Define shoulder counter-rotation and arm swing while respecting costume and held props.
1470. Sahadeva gait profile (quiet, observant, precise; use restrained stride and deliberate head/gaze shifts): Define foot angle, toe direction, and support width for a stable contact silhouette.
1471. Sahadeva gait profile (quiet, observant, precise; use restrained stride and deliberate head/gaze shifts): Define head stability and gaze behaviour so the character can look ahead or at another actor.
1472. Sahadeva gait profile (quiet, observant, precise; use restrained stride and deliberate head/gaze shifts): Define body bounce amplitude and timing so the gait has weight without exaggerated bobbing.
1473. Sahadeva gait profile (quiet, observant, precise; use restrained stride and deliberate head/gaze shifts): Define clothing and hair follow-through specific to the character’s costume design.
1474. Sahadeva gait profile (quiet, observant, precise; use restrained stride and deliberate head/gaze shifts): Define how the walk changes from relaxed to purposeful without changing identity.
1475. Sahadeva gait profile (quiet, observant, precise; use restrained stride and deliberate head/gaze shifts): Define how the walk accelerates into a run and decelerates into a stop.
1476. Sahadeva gait profile (quiet, observant, precise; use restrained stride and deliberate head/gaze shifts): Define a start pose and end pose that blend cleanly with the idle stance.
1477. Sahadeva gait profile (quiet, observant, precise; use restrained stride and deliberate head/gaze shifts): Define how the character walks while carrying their signature weapon or prop.
1478. Sahadeva gait profile (quiet, observant, precise; use restrained stride and deliberate head/gaze shifts): Define a turn-in-place transition from this gait without feet crossing unnaturally.
1479. Sahadeva gait profile (quiet, observant, precise; use restrained stride and deliberate head/gaze shifts): Define a front, side, and three-quarter animation test for this character.
1480. Sahadeva gait profile (quiet, observant, precise; use restrained stride and deliberate head/gaze shifts): Define a contact sheet showing a complete left-right cycle and label its frame phases.
1481. Draupadi gait profile (poised, self-possessed, confident; keep draped cloth stable and gestures intentional, never reduce her to a decorative glide): Choose a natural stride length proportional to this character’s body and role.
1482. Draupadi gait profile (poised, self-possessed, confident; keep draped cloth stable and gestures intentional, never reduce her to a decorative glide): Choose a comfortable walking cadence that does not look identical to the other cast members.
1483. Draupadi gait profile (poised, self-possessed, confident; keep draped cloth stable and gestures intentional, never reduce her to a decorative glide): Define the amount of pelvis rotation and lateral weight shift appropriate to the character.
1484. Draupadi gait profile (poised, self-possessed, confident; keep draped cloth stable and gestures intentional, never reduce her to a decorative glide): Define shoulder counter-rotation and arm swing while respecting costume and held props.
1485. Draupadi gait profile (poised, self-possessed, confident; keep draped cloth stable and gestures intentional, never reduce her to a decorative glide): Define foot angle, toe direction, and support width for a stable contact silhouette.
1486. Draupadi gait profile (poised, self-possessed, confident; keep draped cloth stable and gestures intentional, never reduce her to a decorative glide): Define head stability and gaze behaviour so the character can look ahead or at another actor.
1487. Draupadi gait profile (poised, self-possessed, confident; keep draped cloth stable and gestures intentional, never reduce her to a decorative glide): Define body bounce amplitude and timing so the gait has weight without exaggerated bobbing.
1488. Draupadi gait profile (poised, self-possessed, confident; keep draped cloth stable and gestures intentional, never reduce her to a decorative glide): Define clothing and hair follow-through specific to the character’s costume design.
1489. Draupadi gait profile (poised, self-possessed, confident; keep draped cloth stable and gestures intentional, never reduce her to a decorative glide): Define how the walk changes from relaxed to purposeful without changing identity.
1490. Draupadi gait profile (poised, self-possessed, confident; keep draped cloth stable and gestures intentional, never reduce her to a decorative glide): Define how the walk accelerates into a run and decelerates into a stop.
1491. Draupadi gait profile (poised, self-possessed, confident; keep draped cloth stable and gestures intentional, never reduce her to a decorative glide): Define a start pose and end pose that blend cleanly with the idle stance.
1492. Draupadi gait profile (poised, self-possessed, confident; keep draped cloth stable and gestures intentional, never reduce her to a decorative glide): Define how the character walks while carrying their signature weapon or prop.
1493. Draupadi gait profile (poised, self-possessed, confident; keep draped cloth stable and gestures intentional, never reduce her to a decorative glide): Define a turn-in-place transition from this gait without feet crossing unnaturally.
1494. Draupadi gait profile (poised, self-possessed, confident; keep draped cloth stable and gestures intentional, never reduce her to a decorative glide): Define a front, side, and three-quarter animation test for this character.
1495. Draupadi gait profile (poised, self-possessed, confident; keep draped cloth stable and gestures intentional, never reduce her to a decorative glide): Define a contact sheet showing a complete left-right cycle and label its frame phases.
1496. Karna gait profile (disciplined, proud, controlled; use strong posture and steady stride with restrained arm motion): Choose a natural stride length proportional to this character’s body and role.
1497. Karna gait profile (disciplined, proud, controlled; use strong posture and steady stride with restrained arm motion): Choose a comfortable walking cadence that does not look identical to the other cast members.
1498. Karna gait profile (disciplined, proud, controlled; use strong posture and steady stride with restrained arm motion): Define the amount of pelvis rotation and lateral weight shift appropriate to the character.
1499. Karna gait profile (disciplined, proud, controlled; use strong posture and steady stride with restrained arm motion): Define shoulder counter-rotation and arm swing while respecting costume and held props.
1500. Karna gait profile (disciplined, proud, controlled; use strong posture and steady stride with restrained arm motion): Define foot angle, toe direction, and support width for a stable contact silhouette.
1501. Karna gait profile (disciplined, proud, controlled; use strong posture and steady stride with restrained arm motion): Define head stability and gaze behaviour so the character can look ahead or at another actor.
1502. Karna gait profile (disciplined, proud, controlled; use strong posture and steady stride with restrained arm motion): Define body bounce amplitude and timing so the gait has weight without exaggerated bobbing.
1503. Karna gait profile (disciplined, proud, controlled; use strong posture and steady stride with restrained arm motion): Define clothing and hair follow-through specific to the character’s costume design.
1504. Karna gait profile (disciplined, proud, controlled; use strong posture and steady stride with restrained arm motion): Define how the walk changes from relaxed to purposeful without changing identity.
1505. Karna gait profile (disciplined, proud, controlled; use strong posture and steady stride with restrained arm motion): Define how the walk accelerates into a run and decelerates into a stop.
1506. Karna gait profile (disciplined, proud, controlled; use strong posture and steady stride with restrained arm motion): Define a start pose and end pose that blend cleanly with the idle stance.
1507. Karna gait profile (disciplined, proud, controlled; use strong posture and steady stride with restrained arm motion): Define how the character walks while carrying their signature weapon or prop.
1508. Karna gait profile (disciplined, proud, controlled; use strong posture and steady stride with restrained arm motion): Define a turn-in-place transition from this gait without feet crossing unnaturally.
1509. Karna gait profile (disciplined, proud, controlled; use strong posture and steady stride with restrained arm motion): Define a front, side, and three-quarter animation test for this character.
1510. Karna gait profile (disciplined, proud, controlled; use strong posture and steady stride with restrained arm motion): Define a contact sheet showing a complete left-right cycle and label its frame phases.
1511. Bhishma gait profile (elderly but authoritative; tune stride length, joint range, and pace to the age and battle-state variant): Choose a natural stride length proportional to this character’s body and role.
1512. Bhishma gait profile (elderly but authoritative; tune stride length, joint range, and pace to the age and battle-state variant): Choose a comfortable walking cadence that does not look identical to the other cast members.
1513. Bhishma gait profile (elderly but authoritative; tune stride length, joint range, and pace to the age and battle-state variant): Define the amount of pelvis rotation and lateral weight shift appropriate to the character.
1514. Bhishma gait profile (elderly but authoritative; tune stride length, joint range, and pace to the age and battle-state variant): Define shoulder counter-rotation and arm swing while respecting costume and held props.
1515. Bhishma gait profile (elderly but authoritative; tune stride length, joint range, and pace to the age and battle-state variant): Define foot angle, toe direction, and support width for a stable contact silhouette.
1516. Bhishma gait profile (elderly but authoritative; tune stride length, joint range, and pace to the age and battle-state variant): Define head stability and gaze behaviour so the character can look ahead or at another actor.
1517. Bhishma gait profile (elderly but authoritative; tune stride length, joint range, and pace to the age and battle-state variant): Define body bounce amplitude and timing so the gait has weight without exaggerated bobbing.
1518. Bhishma gait profile (elderly but authoritative; tune stride length, joint range, and pace to the age and battle-state variant): Define clothing and hair follow-through specific to the character’s costume design.
1519. Bhishma gait profile (elderly but authoritative; tune stride length, joint range, and pace to the age and battle-state variant): Define how the walk changes from relaxed to purposeful without changing identity.
1520. Bhishma gait profile (elderly but authoritative; tune stride length, joint range, and pace to the age and battle-state variant): Define how the walk accelerates into a run and decelerates into a stop.
1521. Bhishma gait profile (elderly but authoritative; tune stride length, joint range, and pace to the age and battle-state variant): Define a start pose and end pose that blend cleanly with the idle stance.
1522. Bhishma gait profile (elderly but authoritative; tune stride length, joint range, and pace to the age and battle-state variant): Define how the character walks while carrying their signature weapon or prop.
1523. Bhishma gait profile (elderly but authoritative; tune stride length, joint range, and pace to the age and battle-state variant): Define a turn-in-place transition from this gait without feet crossing unnaturally.
1524. Bhishma gait profile (elderly but authoritative; tune stride length, joint range, and pace to the age and battle-state variant): Define a front, side, and three-quarter animation test for this character.
1525. Bhishma gait profile (elderly but authoritative; tune stride length, joint range, and pace to the age and battle-state variant): Define a contact sheet showing a complete left-right cycle and label its frame phases.
1526. Drona gait profile (formal, experienced, compact; keep the body economical and allow a controlled warrior readiness): Choose a natural stride length proportional to this character’s body and role.
1527. Drona gait profile (formal, experienced, compact; keep the body economical and allow a controlled warrior readiness): Choose a comfortable walking cadence that does not look identical to the other cast members.
1528. Drona gait profile (formal, experienced, compact; keep the body economical and allow a controlled warrior readiness): Define the amount of pelvis rotation and lateral weight shift appropriate to the character.
1529. Drona gait profile (formal, experienced, compact; keep the body economical and allow a controlled warrior readiness): Define shoulder counter-rotation and arm swing while respecting costume and held props.
1530. Drona gait profile (formal, experienced, compact; keep the body economical and allow a controlled warrior readiness): Define foot angle, toe direction, and support width for a stable contact silhouette.
1531. Drona gait profile (formal, experienced, compact; keep the body economical and allow a controlled warrior readiness): Define head stability and gaze behaviour so the character can look ahead or at another actor.
1532. Drona gait profile (formal, experienced, compact; keep the body economical and allow a controlled warrior readiness): Define body bounce amplitude and timing so the gait has weight without exaggerated bobbing.
1533. Drona gait profile (formal, experienced, compact; keep the body economical and allow a controlled warrior readiness): Define clothing and hair follow-through specific to the character’s costume design.
1534. Drona gait profile (formal, experienced, compact; keep the body economical and allow a controlled warrior readiness): Define how the walk changes from relaxed to purposeful without changing identity.
1535. Drona gait profile (formal, experienced, compact; keep the body economical and allow a controlled warrior readiness): Define how the walk accelerates into a run and decelerates into a stop.
1536. Drona gait profile (formal, experienced, compact; keep the body economical and allow a controlled warrior readiness): Define a start pose and end pose that blend cleanly with the idle stance.
1537. Drona gait profile (formal, experienced, compact; keep the body economical and allow a controlled warrior readiness): Define how the character walks while carrying their signature weapon or prop.
1538. Drona gait profile (formal, experienced, compact; keep the body economical and allow a controlled warrior readiness): Define a turn-in-place transition from this gait without feet crossing unnaturally.
1539. Drona gait profile (formal, experienced, compact; keep the body economical and allow a controlled warrior readiness): Define a front, side, and three-quarter animation test for this character.
1540. Drona gait profile (formal, experienced, compact; keep the body economical and allow a controlled warrior readiness): Define a contact sheet showing a complete left-right cycle and label its frame phases.
1541. Duryodhana gait profile (forceful, proud, broad-based; communicate confidence through posture without cartoonish stomping): Choose a natural stride length proportional to this character’s body and role.
1542. Duryodhana gait profile (forceful, proud, broad-based; communicate confidence through posture without cartoonish stomping): Choose a comfortable walking cadence that does not look identical to the other cast members.
1543. Duryodhana gait profile (forceful, proud, broad-based; communicate confidence through posture without cartoonish stomping): Define the amount of pelvis rotation and lateral weight shift appropriate to the character.
1544. Duryodhana gait profile (forceful, proud, broad-based; communicate confidence through posture without cartoonish stomping): Define shoulder counter-rotation and arm swing while respecting costume and held props.
1545. Duryodhana gait profile (forceful, proud, broad-based; communicate confidence through posture without cartoonish stomping): Define foot angle, toe direction, and support width for a stable contact silhouette.
1546. Duryodhana gait profile (forceful, proud, broad-based; communicate confidence through posture without cartoonish stomping): Define head stability and gaze behaviour so the character can look ahead or at another actor.
1547. Duryodhana gait profile (forceful, proud, broad-based; communicate confidence through posture without cartoonish stomping): Define body bounce amplitude and timing so the gait has weight without exaggerated bobbing.
1548. Duryodhana gait profile (forceful, proud, broad-based; communicate confidence through posture without cartoonish stomping): Define clothing and hair follow-through specific to the character’s costume design.
1549. Duryodhana gait profile (forceful, proud, broad-based; communicate confidence through posture without cartoonish stomping): Define how the walk changes from relaxed to purposeful without changing identity.
1550. Duryodhana gait profile (forceful, proud, broad-based; communicate confidence through posture without cartoonish stomping): Define how the walk accelerates into a run and decelerates into a stop.
1551. Duryodhana gait profile (forceful, proud, broad-based; communicate confidence through posture without cartoonish stomping): Define a start pose and end pose that blend cleanly with the idle stance.
1552. Duryodhana gait profile (forceful, proud, broad-based; communicate confidence through posture without cartoonish stomping): Define how the character walks while carrying their signature weapon or prop.
1553. Duryodhana gait profile (forceful, proud, broad-based; communicate confidence through posture without cartoonish stomping): Define a turn-in-place transition from this gait without feet crossing unnaturally.
1554. Duryodhana gait profile (forceful, proud, broad-based; communicate confidence through posture without cartoonish stomping): Define a front, side, and three-quarter animation test for this character.
1555. Duryodhana gait profile (forceful, proud, broad-based; communicate confidence through posture without cartoonish stomping): Define a contact sheet showing a complete left-right cycle and label its frame phases.
1556. Shakuni gait profile (measured, watchful, deliberate; use subtle upper-body acting and do not invent a cane or limp unless source-supported): Choose a natural stride length proportional to this character’s body and role.
1557. Shakuni gait profile (measured, watchful, deliberate; use subtle upper-body acting and do not invent a cane or limp unless source-supported): Choose a comfortable walking cadence that does not look identical to the other cast members.
1558. Shakuni gait profile (measured, watchful, deliberate; use subtle upper-body acting and do not invent a cane or limp unless source-supported): Define the amount of pelvis rotation and lateral weight shift appropriate to the character.
1559. Shakuni gait profile (measured, watchful, deliberate; use subtle upper-body acting and do not invent a cane or limp unless source-supported): Define shoulder counter-rotation and arm swing while respecting costume and held props.
1560. Shakuni gait profile (measured, watchful, deliberate; use subtle upper-body acting and do not invent a cane or limp unless source-supported): Define foot angle, toe direction, and support width for a stable contact silhouette.
1561. Shakuni gait profile (measured, watchful, deliberate; use subtle upper-body acting and do not invent a cane or limp unless source-supported): Define head stability and gaze behaviour so the character can look ahead or at another actor.
1562. Shakuni gait profile (measured, watchful, deliberate; use subtle upper-body acting and do not invent a cane or limp unless source-supported): Define body bounce amplitude and timing so the gait has weight without exaggerated bobbing.
1563. Shakuni gait profile (measured, watchful, deliberate; use subtle upper-body acting and do not invent a cane or limp unless source-supported): Define clothing and hair follow-through specific to the character’s costume design.
1564. Shakuni gait profile (measured, watchful, deliberate; use subtle upper-body acting and do not invent a cane or limp unless source-supported): Define how the walk changes from relaxed to purposeful without changing identity.
1565. Shakuni gait profile (measured, watchful, deliberate; use subtle upper-body acting and do not invent a cane or limp unless source-supported): Define how the walk accelerates into a run and decelerates into a stop.
1566. Shakuni gait profile (measured, watchful, deliberate; use subtle upper-body acting and do not invent a cane or limp unless source-supported): Define a start pose and end pose that blend cleanly with the idle stance.
1567. Shakuni gait profile (measured, watchful, deliberate; use subtle upper-body acting and do not invent a cane or limp unless source-supported): Define how the character walks while carrying their signature weapon or prop.
1568. Shakuni gait profile (measured, watchful, deliberate; use subtle upper-body acting and do not invent a cane or limp unless source-supported): Define a turn-in-place transition from this gait without feet crossing unnaturally.
1569. Shakuni gait profile (measured, watchful, deliberate; use subtle upper-body acting and do not invent a cane or limp unless source-supported): Define a front, side, and three-quarter animation test for this character.
1570. Shakuni gait profile (measured, watchful, deliberate; use subtle upper-body acting and do not invent a cane or limp unless source-supported): Define a contact sheet showing a complete left-right cycle and label its frame phases.

## 15. Locomotion, posture, and whole-body action library
Build reusable action clips that can be combined into different scene performances.
1571. Implement standing idle as a reusable pose sequence with explicit start, anticipation, action, settle, and end states.
1572. Implement standing idle with body-part pivots rather than transforming the character as one rigid image.
1573. Implement standing idle with timing controls that can be synchronised to narration beats.
1574. Implement standing idle with foot contact and centre-of-mass checks.
1575. Implement standing idle with costume and held-prop attachment checks.
1576. Implement standing idle for at least one light, one heavy, one elderly, and one female rig archetype.
1577. Implement standing idle so it can be interrupted or blended when the narration cuts to a new shot.
1578. Implement standing idle with deterministic frame-based interpolation and no wall-clock state.
1579. Render a start, middle, and end frame for standing idle and inspect the sequence.
1580. Document scene-authoring parameters for standing idle with sensible defaults.
1581. Implement turning in place as a reusable pose sequence with explicit start, anticipation, action, settle, and end states.
1582. Implement turning in place with body-part pivots rather than transforming the character as one rigid image.
1583. Implement turning in place with timing controls that can be synchronised to narration beats.
1584. Implement turning in place with foot contact and centre-of-mass checks.
1585. Implement turning in place with costume and held-prop attachment checks.
1586. Implement turning in place for at least one light, one heavy, one elderly, and one female rig archetype.
1587. Implement turning in place so it can be interrupted or blended when the narration cuts to a new shot.
1588. Implement turning in place with deterministic frame-based interpolation and no wall-clock state.
1589. Render a start, middle, and end frame for turning in place and inspect the sequence.
1590. Document scene-authoring parameters for turning in place with sensible defaults.
1591. Implement turning while walking as a reusable pose sequence with explicit start, anticipation, action, settle, and end states.
1592. Implement turning while walking with body-part pivots rather than transforming the character as one rigid image.
1593. Implement turning while walking with timing controls that can be synchronised to narration beats.
1594. Implement turning while walking with foot contact and centre-of-mass checks.
1595. Implement turning while walking with costume and held-prop attachment checks.
1596. Implement turning while walking for at least one light, one heavy, one elderly, and one female rig archetype.
1597. Implement turning while walking so it can be interrupted or blended when the narration cuts to a new shot.
1598. Implement turning while walking with deterministic frame-based interpolation and no wall-clock state.
1599. Render a start, middle, and end frame for turning while walking and inspect the sequence.
1600. Document scene-authoring parameters for turning while walking with sensible defaults.
1601. Implement starting a walk as a reusable pose sequence with explicit start, anticipation, action, settle, and end states.
1602. Implement starting a walk with body-part pivots rather than transforming the character as one rigid image.
1603. Implement starting a walk with timing controls that can be synchronised to narration beats.
1604. Implement starting a walk with foot contact and centre-of-mass checks.
1605. Implement starting a walk with costume and held-prop attachment checks.
1606. Implement starting a walk for at least one light, one heavy, one elderly, and one female rig archetype.
1607. Implement starting a walk so it can be interrupted or blended when the narration cuts to a new shot.
1608. Implement starting a walk with deterministic frame-based interpolation and no wall-clock state.
1609. Render a start, middle, and end frame for starting a walk and inspect the sequence.
1610. Document scene-authoring parameters for starting a walk with sensible defaults.
1611. Implement stopping from a walk as a reusable pose sequence with explicit start, anticipation, action, settle, and end states.
1612. Implement stopping from a walk with body-part pivots rather than transforming the character as one rigid image.
1613. Implement stopping from a walk with timing controls that can be synchronised to narration beats.
1614. Implement stopping from a walk with foot contact and centre-of-mass checks.
1615. Implement stopping from a walk with costume and held-prop attachment checks.
1616. Implement stopping from a walk for at least one light, one heavy, one elderly, and one female rig archetype.
1617. Implement stopping from a walk so it can be interrupted or blended when the narration cuts to a new shot.
1618. Implement stopping from a walk with deterministic frame-based interpolation and no wall-clock state.
1619. Render a start, middle, and end frame for stopping from a walk and inspect the sequence.
1620. Document scene-authoring parameters for stopping from a walk with sensible defaults.
1621. Implement running as a reusable pose sequence with explicit start, anticipation, action, settle, and end states.
1622. Implement running with body-part pivots rather than transforming the character as one rigid image.
1623. Implement running with timing controls that can be synchronised to narration beats.
1624. Implement running with foot contact and centre-of-mass checks.
1625. Implement running with costume and held-prop attachment checks.
1626. Implement running for at least one light, one heavy, one elderly, and one female rig archetype.
1627. Implement running so it can be interrupted or blended when the narration cuts to a new shot.
1628. Implement running with deterministic frame-based interpolation and no wall-clock state.
1629. Render a start, middle, and end frame for running and inspect the sequence.
1630. Document scene-authoring parameters for running with sensible defaults.
1631. Implement slowing from a run as a reusable pose sequence with explicit start, anticipation, action, settle, and end states.
1632. Implement slowing from a run with body-part pivots rather than transforming the character as one rigid image.
1633. Implement slowing from a run with timing controls that can be synchronised to narration beats.
1634. Implement slowing from a run with foot contact and centre-of-mass checks.
1635. Implement slowing from a run with costume and held-prop attachment checks.
1636. Implement slowing from a run for at least one light, one heavy, one elderly, and one female rig archetype.
1637. Implement slowing from a run so it can be interrupted or blended when the narration cuts to a new shot.
1638. Implement slowing from a run with deterministic frame-based interpolation and no wall-clock state.
1639. Render a start, middle, and end frame for slowing from a run and inspect the sequence.
1640. Document scene-authoring parameters for slowing from a run with sensible defaults.
1641. Implement sitting down as a reusable pose sequence with explicit start, anticipation, action, settle, and end states.
1642. Implement sitting down with body-part pivots rather than transforming the character as one rigid image.
1643. Implement sitting down with timing controls that can be synchronised to narration beats.
1644. Implement sitting down with foot contact and centre-of-mass checks.
1645. Implement sitting down with costume and held-prop attachment checks.
1646. Implement sitting down for at least one light, one heavy, one elderly, and one female rig archetype.
1647. Implement sitting down so it can be interrupted or blended when the narration cuts to a new shot.
1648. Implement sitting down with deterministic frame-based interpolation and no wall-clock state.
1649. Render a start, middle, and end frame for sitting down and inspect the sequence.
1650. Document scene-authoring parameters for sitting down with sensible defaults.
1651. Implement rising from a seat as a reusable pose sequence with explicit start, anticipation, action, settle, and end states.
1652. Implement rising from a seat with body-part pivots rather than transforming the character as one rigid image.
1653. Implement rising from a seat with timing controls that can be synchronised to narration beats.
1654. Implement rising from a seat with foot contact and centre-of-mass checks.
1655. Implement rising from a seat with costume and held-prop attachment checks.
1656. Implement rising from a seat for at least one light, one heavy, one elderly, and one female rig archetype.
1657. Implement rising from a seat so it can be interrupted or blended when the narration cuts to a new shot.
1658. Implement rising from a seat with deterministic frame-based interpolation and no wall-clock state.
1659. Render a start, middle, and end frame for rising from a seat and inspect the sequence.
1660. Document scene-authoring parameters for rising from a seat with sensible defaults.
1661. Implement kneeling as a reusable pose sequence with explicit start, anticipation, action, settle, and end states.
1662. Implement kneeling with body-part pivots rather than transforming the character as one rigid image.
1663. Implement kneeling with timing controls that can be synchronised to narration beats.
1664. Implement kneeling with foot contact and centre-of-mass checks.
1665. Implement kneeling with costume and held-prop attachment checks.
1666. Implement kneeling for at least one light, one heavy, one elderly, and one female rig archetype.
1667. Implement kneeling so it can be interrupted or blended when the narration cuts to a new shot.
1668. Implement kneeling with deterministic frame-based interpolation and no wall-clock state.
1669. Render a start, middle, and end frame for kneeling and inspect the sequence.
1670. Document scene-authoring parameters for kneeling with sensible defaults.
1671. Implement standing from kneeling as a reusable pose sequence with explicit start, anticipation, action, settle, and end states.
1672. Implement standing from kneeling with body-part pivots rather than transforming the character as one rigid image.
1673. Implement standing from kneeling with timing controls that can be synchronised to narration beats.
1674. Implement standing from kneeling with foot contact and centre-of-mass checks.
1675. Implement standing from kneeling with costume and held-prop attachment checks.
1676. Implement standing from kneeling for at least one light, one heavy, one elderly, and one female rig archetype.
1677. Implement standing from kneeling so it can be interrupted or blended when the narration cuts to a new shot.
1678. Implement standing from kneeling with deterministic frame-based interpolation and no wall-clock state.
1679. Render a start, middle, and end frame for standing from kneeling and inspect the sequence.
1680. Document scene-authoring parameters for standing from kneeling with sensible defaults.
1681. Implement bowing or offering respect as a reusable pose sequence with explicit start, anticipation, action, settle, and end states.
1682. Implement bowing or offering respect with body-part pivots rather than transforming the character as one rigid image.
1683. Implement bowing or offering respect with timing controls that can be synchronised to narration beats.
1684. Implement bowing or offering respect with foot contact and centre-of-mass checks.
1685. Implement bowing or offering respect with costume and held-prop attachment checks.
1686. Implement bowing or offering respect for at least one light, one heavy, one elderly, and one female rig archetype.
1687. Implement bowing or offering respect so it can be interrupted or blended when the narration cuts to a new shot.
1688. Implement bowing or offering respect with deterministic frame-based interpolation and no wall-clock state.
1689. Render a start, middle, and end frame for bowing or offering respect and inspect the sequence.
1690. Document scene-authoring parameters for bowing or offering respect with sensible defaults.

## 16. Hand acting, object exchange, and two-character interaction
A character must be able to interact with another actor and the environment, not simply stand beside them.
1691. For handshake or greeting, define the initiator, receiver, contact point, and action timing explicitly.
1692. For handshake or greeting, animate shoulder, elbow, wrist, palm, and finger orientation in sequence.
1693. For handshake or greeting, keep both characters’ eye lines directed toward the correct hand or object.
1694. For handshake or greeting, preserve object attachment during contact and transfer ownership only at the correct frame.
1695. For handshake or greeting, use anticipation and follow-through without unnecessary exaggerated motion.
1696. For handshake or greeting, check that hand silhouettes remain readable against costume and background.
1697. For handshake or greeting, test a close-up and a medium shot to confirm the action reads at both scales.
1698. For handshake or greeting, expose a reusable helper or scene API rather than hard-coding it into one episode.
1699. For handshake or greeting, support left-handed and right-handed variants where scene staging requires them.
1700. For handshake or greeting, document any special attachment points required by a new character.
1701. For handing over a scroll or object, define the initiator, receiver, contact point, and action timing explicitly.
1702. For handing over a scroll or object, animate shoulder, elbow, wrist, palm, and finger orientation in sequence.
1703. For handing over a scroll or object, keep both characters’ eye lines directed toward the correct hand or object.
1704. For handing over a scroll or object, preserve object attachment during contact and transfer ownership only at the correct frame.
1705. For handing over a scroll or object, use anticipation and follow-through without unnecessary exaggerated motion.
1706. For handing over a scroll or object, check that hand silhouettes remain readable against costume and background.
1707. For handing over a scroll or object, test a close-up and a medium shot to confirm the action reads at both scales.
1708. For handing over a scroll or object, expose a reusable helper or scene API rather than hard-coding it into one episode.
1709. For handing over a scroll or object, support left-handed and right-handed variants where scene staging requires them.
1710. For handing over a scroll or object, document any special attachment points required by a new character.
1711. For receiving an object, define the initiator, receiver, contact point, and action timing explicitly.
1712. For receiving an object, animate shoulder, elbow, wrist, palm, and finger orientation in sequence.
1713. For receiving an object, keep both characters’ eye lines directed toward the correct hand or object.
1714. For receiving an object, preserve object attachment during contact and transfer ownership only at the correct frame.
1715. For receiving an object, use anticipation and follow-through without unnecessary exaggerated motion.
1716. For receiving an object, check that hand silhouettes remain readable against costume and background.
1717. For receiving an object, test a close-up and a medium shot to confirm the action reads at both scales.
1718. For receiving an object, expose a reusable helper or scene API rather than hard-coding it into one episode.
1719. For receiving an object, support left-handed and right-handed variants where scene staging requires them.
1720. For receiving an object, document any special attachment points required by a new character.
1721. For pointing toward a distant place, define the initiator, receiver, contact point, and action timing explicitly.
1722. For pointing toward a distant place, animate shoulder, elbow, wrist, palm, and finger orientation in sequence.
1723. For pointing toward a distant place, keep both characters’ eye lines directed toward the correct hand or object.
1724. For pointing toward a distant place, preserve object attachment during contact and transfer ownership only at the correct frame.
1725. For pointing toward a distant place, use anticipation and follow-through without unnecessary exaggerated motion.
1726. For pointing toward a distant place, check that hand silhouettes remain readable against costume and background.
1727. For pointing toward a distant place, test a close-up and a medium shot to confirm the action reads at both scales.
1728. For pointing toward a distant place, expose a reusable helper or scene API rather than hard-coding it into one episode.
1729. For pointing toward a distant place, support left-handed and right-handed variants where scene staging requires them.
1730. For pointing toward a distant place, document any special attachment points required by a new character.
1731. For raising a hand to stop someone, define the initiator, receiver, contact point, and action timing explicitly.
1732. For raising a hand to stop someone, animate shoulder, elbow, wrist, palm, and finger orientation in sequence.
1733. For raising a hand to stop someone, keep both characters’ eye lines directed toward the correct hand or object.
1734. For raising a hand to stop someone, preserve object attachment during contact and transfer ownership only at the correct frame.
1735. For raising a hand to stop someone, use anticipation and follow-through without unnecessary exaggerated motion.
1736. For raising a hand to stop someone, check that hand silhouettes remain readable against costume and background.
1737. For raising a hand to stop someone, test a close-up and a medium shot to confirm the action reads at both scales.
1738. For raising a hand to stop someone, expose a reusable helper or scene API rather than hard-coding it into one episode.
1739. For raising a hand to stop someone, support left-handed and right-handed variants where scene staging requires them.
1740. For raising a hand to stop someone, document any special attachment points required by a new character.
1741. For folding hands in respect, define the initiator, receiver, contact point, and action timing explicitly.
1742. For folding hands in respect, animate shoulder, elbow, wrist, palm, and finger orientation in sequence.
1743. For folding hands in respect, keep both characters’ eye lines directed toward the correct hand or object.
1744. For folding hands in respect, preserve object attachment during contact and transfer ownership only at the correct frame.
1745. For folding hands in respect, use anticipation and follow-through without unnecessary exaggerated motion.
1746. For folding hands in respect, check that hand silhouettes remain readable against costume and background.
1747. For folding hands in respect, test a close-up and a medium shot to confirm the action reads at both scales.
1748. For folding hands in respect, expose a reusable helper or scene API rather than hard-coding it into one episode.
1749. For folding hands in respect, support left-handed and right-handed variants where scene staging requires them.
1750. For folding hands in respect, document any special attachment points required by a new character.
1751. For holding a bow or staff, define the initiator, receiver, contact point, and action timing explicitly.
1752. For holding a bow or staff, animate shoulder, elbow, wrist, palm, and finger orientation in sequence.
1753. For holding a bow or staff, keep both characters’ eye lines directed toward the correct hand or object.
1754. For holding a bow or staff, preserve object attachment during contact and transfer ownership only at the correct frame.
1755. For holding a bow or staff, use anticipation and follow-through without unnecessary exaggerated motion.
1756. For holding a bow or staff, check that hand silhouettes remain readable against costume and background.
1757. For holding a bow or staff, test a close-up and a medium shot to confirm the action reads at both scales.
1758. For holding a bow or staff, expose a reusable helper or scene API rather than hard-coding it into one episode.
1759. For holding a bow or staff, support left-handed and right-handed variants where scene staging requires them.
1760. For holding a bow or staff, document any special attachment points required by a new character.
1761. For touching a throne or seat, define the initiator, receiver, contact point, and action timing explicitly.
1762. For touching a throne or seat, animate shoulder, elbow, wrist, palm, and finger orientation in sequence.
1763. For touching a throne or seat, keep both characters’ eye lines directed toward the correct hand or object.
1764. For touching a throne or seat, preserve object attachment during contact and transfer ownership only at the correct frame.
1765. For touching a throne or seat, use anticipation and follow-through without unnecessary exaggerated motion.
1766. For touching a throne or seat, check that hand silhouettes remain readable against costume and background.
1767. For touching a throne or seat, test a close-up and a medium shot to confirm the action reads at both scales.
1768. For touching a throne or seat, expose a reusable helper or scene API rather than hard-coding it into one episode.
1769. For touching a throne or seat, support left-handed and right-handed variants where scene staging requires them.
1770. For touching a throne or seat, document any special attachment points required by a new character.

## 17. Combat choreography, archery, and readable action
Combat must feel intentional and physically staged. It should remain readable, non-gratuitous, and respectful of the narrated event.
1771. For bow aiming, storyboard the action into readable anticipation, execution, impact or release, and recovery beats.
1772. For bow aiming, keep the attacker’s centre of mass over a plausible support foot or chariot stance.
1773. For bow aiming, maintain correct hand grip, weapon orientation, and attachment points.
1774. For bow aiming, establish the target and direction before the action begins.
1775. For bow aiming, use clear silhouette staging so the weapon does not disappear behind the torso.
1776. For bow aiming, show the defender or environment reaction when the narration establishes impact.
1777. For bow aiming, avoid instant teleporting between the preparation and final pose.
1778. For bow aiming, preserve frame-to-frame continuity of weapon position and actor facing.
1779. For bow aiming, use restrained impact accents rather than costly full-screen effects.
1780. For bow aiming, render and inspect a full action contact sheet at the target frame rate.
1781. For bow draw, storyboard the action into readable anticipation, execution, impact or release, and recovery beats.
1782. For bow draw, keep the attacker’s centre of mass over a plausible support foot or chariot stance.
1783. For bow draw, maintain correct hand grip, weapon orientation, and attachment points.
1784. For bow draw, establish the target and direction before the action begins.
1785. For bow draw, use clear silhouette staging so the weapon does not disappear behind the torso.
1786. For bow draw, show the defender or environment reaction when the narration establishes impact.
1787. For bow draw, avoid instant teleporting between the preparation and final pose.
1788. For bow draw, preserve frame-to-frame continuity of weapon position and actor facing.
1789. For bow draw, use restrained impact accents rather than costly full-screen effects.
1790. For bow draw, render and inspect a full action contact sheet at the target frame rate.
1791. For full bow draw hold, storyboard the action into readable anticipation, execution, impact or release, and recovery beats.
1792. For full bow draw hold, keep the attacker’s centre of mass over a plausible support foot or chariot stance.
1793. For full bow draw hold, maintain correct hand grip, weapon orientation, and attachment points.
1794. For full bow draw hold, establish the target and direction before the action begins.
1795. For full bow draw hold, use clear silhouette staging so the weapon does not disappear behind the torso.
1796. For full bow draw hold, show the defender or environment reaction when the narration establishes impact.
1797. For full bow draw hold, avoid instant teleporting between the preparation and final pose.
1798. For full bow draw hold, preserve frame-to-frame continuity of weapon position and actor facing.
1799. For full bow draw hold, use restrained impact accents rather than costly full-screen effects.
1800. For full bow draw hold, render and inspect a full action contact sheet at the target frame rate.
1801. For arrow release, storyboard the action into readable anticipation, execution, impact or release, and recovery beats.
1802. For arrow release, keep the attacker’s centre of mass over a plausible support foot or chariot stance.
1803. For arrow release, maintain correct hand grip, weapon orientation, and attachment points.
1804. For arrow release, establish the target and direction before the action begins.
1805. For arrow release, use clear silhouette staging so the weapon does not disappear behind the torso.
1806. For arrow release, show the defender or environment reaction when the narration establishes impact.
1807. For arrow release, avoid instant teleporting between the preparation and final pose.
1808. For arrow release, preserve frame-to-frame continuity of weapon position and actor facing.
1809. For arrow release, use restrained impact accents rather than costly full-screen effects.
1810. For arrow release, render and inspect a full action contact sheet at the target frame rate.
1811. For arrow flight, storyboard the action into readable anticipation, execution, impact or release, and recovery beats.
1812. For arrow flight, keep the attacker’s centre of mass over a plausible support foot or chariot stance.
1813. For arrow flight, maintain correct hand grip, weapon orientation, and attachment points.
1814. For arrow flight, establish the target and direction before the action begins.
1815. For arrow flight, use clear silhouette staging so the weapon does not disappear behind the torso.
1816. For arrow flight, show the defender or environment reaction when the narration establishes impact.
1817. For arrow flight, avoid instant teleporting between the preparation and final pose.
1818. For arrow flight, preserve frame-to-frame continuity of weapon position and actor facing.
1819. For arrow flight, use restrained impact accents rather than costly full-screen effects.
1820. For arrow flight, render and inspect a full action contact sheet at the target frame rate.
1821. For arrow impact on a non-graphic target, storyboard the action into readable anticipation, execution, impact or release, and recovery beats.
1822. For arrow impact on a non-graphic target, keep the attacker’s centre of mass over a plausible support foot or chariot stance.
1823. For arrow impact on a non-graphic target, maintain correct hand grip, weapon orientation, and attachment points.
1824. For arrow impact on a non-graphic target, establish the target and direction before the action begins.
1825. For arrow impact on a non-graphic target, use clear silhouette staging so the weapon does not disappear behind the torso.
1826. For arrow impact on a non-graphic target, show the defender or environment reaction when the narration establishes impact.
1827. For arrow impact on a non-graphic target, avoid instant teleporting between the preparation and final pose.
1828. For arrow impact on a non-graphic target, preserve frame-to-frame continuity of weapon position and actor facing.
1829. For arrow impact on a non-graphic target, use restrained impact accents rather than costly full-screen effects.
1830. For arrow impact on a non-graphic target, render and inspect a full action contact sheet at the target frame rate.
1831. For mace lift, storyboard the action into readable anticipation, execution, impact or release, and recovery beats.
1832. For mace lift, keep the attacker’s centre of mass over a plausible support foot or chariot stance.
1833. For mace lift, maintain correct hand grip, weapon orientation, and attachment points.
1834. For mace lift, establish the target and direction before the action begins.
1835. For mace lift, use clear silhouette staging so the weapon does not disappear behind the torso.
1836. For mace lift, show the defender or environment reaction when the narration establishes impact.
1837. For mace lift, avoid instant teleporting between the preparation and final pose.
1838. For mace lift, preserve frame-to-frame continuity of weapon position and actor facing.
1839. For mace lift, use restrained impact accents rather than costly full-screen effects.
1840. For mace lift, render and inspect a full action contact sheet at the target frame rate.
1841. For mace swing, storyboard the action into readable anticipation, execution, impact or release, and recovery beats.
1842. For mace swing, keep the attacker’s centre of mass over a plausible support foot or chariot stance.
1843. For mace swing, maintain correct hand grip, weapon orientation, and attachment points.
1844. For mace swing, establish the target and direction before the action begins.
1845. For mace swing, use clear silhouette staging so the weapon does not disappear behind the torso.
1846. For mace swing, show the defender or environment reaction when the narration establishes impact.
1847. For mace swing, avoid instant teleporting between the preparation and final pose.
1848. For mace swing, preserve frame-to-frame continuity of weapon position and actor facing.
1849. For mace swing, use restrained impact accents rather than costly full-screen effects.
1850. For mace swing, render and inspect a full action contact sheet at the target frame rate.
1851. For mace recovery, storyboard the action into readable anticipation, execution, impact or release, and recovery beats.
1852. For mace recovery, keep the attacker’s centre of mass over a plausible support foot or chariot stance.
1853. For mace recovery, maintain correct hand grip, weapon orientation, and attachment points.
1854. For mace recovery, establish the target and direction before the action begins.
1855. For mace recovery, use clear silhouette staging so the weapon does not disappear behind the torso.
1856. For mace recovery, show the defender or environment reaction when the narration establishes impact.
1857. For mace recovery, avoid instant teleporting between the preparation and final pose.
1858. For mace recovery, preserve frame-to-frame continuity of weapon position and actor facing.
1859. For mace recovery, use restrained impact accents rather than costly full-screen effects.
1860. For mace recovery, render and inspect a full action contact sheet at the target frame rate.
1861. For sword draw, storyboard the action into readable anticipation, execution, impact or release, and recovery beats.
1862. For sword draw, keep the attacker’s centre of mass over a plausible support foot or chariot stance.
1863. For sword draw, maintain correct hand grip, weapon orientation, and attachment points.
1864. For sword draw, establish the target and direction before the action begins.
1865. For sword draw, use clear silhouette staging so the weapon does not disappear behind the torso.
1866. For sword draw, show the defender or environment reaction when the narration establishes impact.
1867. For sword draw, avoid instant teleporting between the preparation and final pose.
1868. For sword draw, preserve frame-to-frame continuity of weapon position and actor facing.
1869. For sword draw, use restrained impact accents rather than costly full-screen effects.
1870. For sword draw, render and inspect a full action contact sheet at the target frame rate.
1871. For sword block, storyboard the action into readable anticipation, execution, impact or release, and recovery beats.
1872. For sword block, keep the attacker’s centre of mass over a plausible support foot or chariot stance.
1873. For sword block, maintain correct hand grip, weapon orientation, and attachment points.
1874. For sword block, establish the target and direction before the action begins.
1875. For sword block, use clear silhouette staging so the weapon does not disappear behind the torso.
1876. For sword block, show the defender or environment reaction when the narration establishes impact.
1877. For sword block, avoid instant teleporting between the preparation and final pose.
1878. For sword block, preserve frame-to-frame continuity of weapon position and actor facing.
1879. For sword block, use restrained impact accents rather than costly full-screen effects.
1880. For sword block, render and inspect a full action contact sheet at the target frame rate.
1881. For shield block, storyboard the action into readable anticipation, execution, impact or release, and recovery beats.
1882. For shield block, keep the attacker’s centre of mass over a plausible support foot or chariot stance.
1883. For shield block, maintain correct hand grip, weapon orientation, and attachment points.
1884. For shield block, establish the target and direction before the action begins.
1885. For shield block, use clear silhouette staging so the weapon does not disappear behind the torso.
1886. For shield block, show the defender or environment reaction when the narration establishes impact.
1887. For shield block, avoid instant teleporting between the preparation and final pose.
1888. For shield block, preserve frame-to-frame continuity of weapon position and actor facing.
1889. For shield block, use restrained impact accents rather than costly full-screen effects.
1890. For shield block, render and inspect a full action contact sheet at the target frame rate.
1891. For spear thrust, storyboard the action into readable anticipation, execution, impact or release, and recovery beats.
1892. For spear thrust, keep the attacker’s centre of mass over a plausible support foot or chariot stance.
1893. For spear thrust, maintain correct hand grip, weapon orientation, and attachment points.
1894. For spear thrust, establish the target and direction before the action begins.
1895. For spear thrust, use clear silhouette staging so the weapon does not disappear behind the torso.
1896. For spear thrust, show the defender or environment reaction when the narration establishes impact.
1897. For spear thrust, avoid instant teleporting between the preparation and final pose.
1898. For spear thrust, preserve frame-to-frame continuity of weapon position and actor facing.
1899. For spear thrust, use restrained impact accents rather than costly full-screen effects.
1900. For spear thrust, render and inspect a full action contact sheet at the target frame rate.
1901. For staff movement, storyboard the action into readable anticipation, execution, impact or release, and recovery beats.
1902. For staff movement, keep the attacker’s centre of mass over a plausible support foot or chariot stance.
1903. For staff movement, maintain correct hand grip, weapon orientation, and attachment points.
1904. For staff movement, establish the target and direction before the action begins.
1905. For staff movement, use clear silhouette staging so the weapon does not disappear behind the torso.
1906. For staff movement, show the defender or environment reaction when the narration establishes impact.
1907. For staff movement, avoid instant teleporting between the preparation and final pose.
1908. For staff movement, preserve frame-to-frame continuity of weapon position and actor facing.
1909. For staff movement, use restrained impact accents rather than costly full-screen effects.
1910. For staff movement, render and inspect a full action contact sheet at the target frame rate.
1911. For wrestling grapple, storyboard the action into readable anticipation, execution, impact or release, and recovery beats.
1912. For wrestling grapple, keep the attacker’s centre of mass over a plausible support foot or chariot stance.
1913. For wrestling grapple, maintain correct hand grip, weapon orientation, and attachment points.
1914. For wrestling grapple, establish the target and direction before the action begins.
1915. For wrestling grapple, use clear silhouette staging so the weapon does not disappear behind the torso.
1916. For wrestling grapple, show the defender or environment reaction when the narration establishes impact.
1917. For wrestling grapple, avoid instant teleporting between the preparation and final pose.
1918. For wrestling grapple, preserve frame-to-frame continuity of weapon position and actor facing.
1919. For wrestling grapple, use restrained impact accents rather than costly full-screen effects.
1920. For wrestling grapple, render and inspect a full action contact sheet at the target frame rate.
1921. For battlefield retreat, storyboard the action into readable anticipation, execution, impact or release, and recovery beats.
1922. For battlefield retreat, keep the attacker’s centre of mass over a plausible support foot or chariot stance.
1923. For battlefield retreat, maintain correct hand grip, weapon orientation, and attachment points.
1924. For battlefield retreat, establish the target and direction before the action begins.
1925. For battlefield retreat, use clear silhouette staging so the weapon does not disappear behind the torso.
1926. For battlefield retreat, show the defender or environment reaction when the narration establishes impact.
1927. For battlefield retreat, avoid instant teleporting between the preparation and final pose.
1928. For battlefield retreat, preserve frame-to-frame continuity of weapon position and actor facing.
1929. For battlefield retreat, use restrained impact accents rather than costly full-screen effects.
1930. For battlefield retreat, render and inspect a full action contact sheet at the target frame rate.

## 18. Weapons, chariots, horses, elephants, and transport
Vehicles and weapons are designed assets with attachment and motion systems, not decorative SVG stickers.
1931. For the single-horse chariot, create a reusable component with separate body, attachment, and movement layers.
1932. For the single-horse chariot, define correct scale relative to human characters and nearby architecture.
1933. For the single-horse chariot, define a stable ground or water contact line and avoid floating.
1934. For the single-horse chariot, animate translation and rotation through deterministic frame-based paths.
1935. For the single-horse chariot, keep riders, drivers, passengers, or handlers attached to their correct positions.
1936. For the single-horse chariot, define a simplified distant version for crowd and wide battlefield shots.
1937. For the single-horse chariot, define close-up parts that need articulation, such as wheels, reins, legs, flag cloth, or oars.
1938. For the single-horse chariot, define a motion test with start, travel, turn, stop, and settle states.
1939. For the single-horse chariot, define a source-aware visual note and do not invent unsupported ceremonial markings.
1940. For the single-horse chariot, check clipping, layer order, and caption-safe composition in 9:16 framing.
1941. For the four-horse chariot team, create a reusable component with separate body, attachment, and movement layers.
1942. For the four-horse chariot team, define correct scale relative to human characters and nearby architecture.
1943. For the four-horse chariot team, define a stable ground or water contact line and avoid floating.
1944. For the four-horse chariot team, animate translation and rotation through deterministic frame-based paths.
1945. For the four-horse chariot team, keep riders, drivers, passengers, or handlers attached to their correct positions.
1946. For the four-horse chariot team, define a simplified distant version for crowd and wide battlefield shots.
1947. For the four-horse chariot team, define close-up parts that need articulation, such as wheels, reins, legs, flag cloth, or oars.
1948. For the four-horse chariot team, define a motion test with start, travel, turn, stop, and settle states.
1949. For the four-horse chariot team, define a source-aware visual note and do not invent unsupported ceremonial markings.
1950. For the four-horse chariot team, check clipping, layer order, and caption-safe composition in 9:16 framing.
1951. For the chariot with archer and charioteer, create a reusable component with separate body, attachment, and movement layers.
1952. For the chariot with archer and charioteer, define correct scale relative to human characters and nearby architecture.
1953. For the chariot with archer and charioteer, define a stable ground or water contact line and avoid floating.
1954. For the chariot with archer and charioteer, animate translation and rotation through deterministic frame-based paths.
1955. For the chariot with archer and charioteer, keep riders, drivers, passengers, or handlers attached to their correct positions.
1956. For the chariot with archer and charioteer, define a simplified distant version for crowd and wide battlefield shots.
1957. For the chariot with archer and charioteer, define close-up parts that need articulation, such as wheels, reins, legs, flag cloth, or oars.
1958. For the chariot with archer and charioteer, define a motion test with start, travel, turn, stop, and settle states.
1959. For the chariot with archer and charioteer, define a source-aware visual note and do not invent unsupported ceremonial markings.
1960. For the chariot with archer and charioteer, check clipping, layer order, and caption-safe composition in 9:16 framing.
1961. For the royal procession chariot, create a reusable component with separate body, attachment, and movement layers.
1962. For the royal procession chariot, define correct scale relative to human characters and nearby architecture.
1963. For the royal procession chariot, define a stable ground or water contact line and avoid floating.
1964. For the royal procession chariot, animate translation and rotation through deterministic frame-based paths.
1965. For the royal procession chariot, keep riders, drivers, passengers, or handlers attached to their correct positions.
1966. For the royal procession chariot, define a simplified distant version for crowd and wide battlefield shots.
1967. For the royal procession chariot, define close-up parts that need articulation, such as wheels, reins, legs, flag cloth, or oars.
1968. For the royal procession chariot, define a motion test with start, travel, turn, stop, and settle states.
1969. For the royal procession chariot, define a source-aware visual note and do not invent unsupported ceremonial markings.
1970. For the royal procession chariot, check clipping, layer order, and caption-safe composition in 9:16 framing.
1971. For the horse rider, create a reusable component with separate body, attachment, and movement layers.
1972. For the horse rider, define correct scale relative to human characters and nearby architecture.
1973. For the horse rider, define a stable ground or water contact line and avoid floating.
1974. For the horse rider, animate translation and rotation through deterministic frame-based paths.
1975. For the horse rider, keep riders, drivers, passengers, or handlers attached to their correct positions.
1976. For the horse rider, define a simplified distant version for crowd and wide battlefield shots.
1977. For the horse rider, define close-up parts that need articulation, such as wheels, reins, legs, flag cloth, or oars.
1978. For the horse rider, define a motion test with start, travel, turn, stop, and settle states.
1979. For the horse rider, define a source-aware visual note and do not invent unsupported ceremonial markings.
1980. For the horse rider, check clipping, layer order, and caption-safe composition in 9:16 framing.
1981. For the elephant and mahout, create a reusable component with separate body, attachment, and movement layers.
1982. For the elephant and mahout, define correct scale relative to human characters and nearby architecture.
1983. For the elephant and mahout, define a stable ground or water contact line and avoid floating.
1984. For the elephant and mahout, animate translation and rotation through deterministic frame-based paths.
1985. For the elephant and mahout, keep riders, drivers, passengers, or handlers attached to their correct positions.
1986. For the elephant and mahout, define a simplified distant version for crowd and wide battlefield shots.
1987. For the elephant and mahout, define close-up parts that need articulation, such as wheels, reins, legs, flag cloth, or oars.
1988. For the elephant and mahout, define a motion test with start, travel, turn, stop, and settle states.
1989. For the elephant and mahout, define a source-aware visual note and do not invent unsupported ceremonial markings.
1990. For the elephant and mahout, check clipping, layer order, and caption-safe composition in 9:16 framing.
1991. For the war elephant formation, create a reusable component with separate body, attachment, and movement layers.
1992. For the war elephant formation, define correct scale relative to human characters and nearby architecture.
1993. For the war elephant formation, define a stable ground or water contact line and avoid floating.
1994. For the war elephant formation, animate translation and rotation through deterministic frame-based paths.
1995. For the war elephant formation, keep riders, drivers, passengers, or handlers attached to their correct positions.
1996. For the war elephant formation, define a simplified distant version for crowd and wide battlefield shots.
1997. For the war elephant formation, define close-up parts that need articulation, such as wheels, reins, legs, flag cloth, or oars.
1998. For the war elephant formation, define a motion test with start, travel, turn, stop, and settle states.
1999. For the war elephant formation, define a source-aware visual note and do not invent unsupported ceremonial markings.
2000. For the war elephant formation, check clipping, layer order, and caption-safe composition in 9:16 framing.
2001. For the palanquin, create a reusable component with separate body, attachment, and movement layers.
2002. For the palanquin, define correct scale relative to human characters and nearby architecture.
2003. For the palanquin, define a stable ground or water contact line and avoid floating.
2004. For the palanquin, animate translation and rotation through deterministic frame-based paths.
2005. For the palanquin, keep riders, drivers, passengers, or handlers attached to their correct positions.
2006. For the palanquin, define a simplified distant version for crowd and wide battlefield shots.
2007. For the palanquin, define close-up parts that need articulation, such as wheels, reins, legs, flag cloth, or oars.
2008. For the palanquin, define a motion test with start, travel, turn, stop, and settle states.
2009. For the palanquin, define a source-aware visual note and do not invent unsupported ceremonial markings.
2010. For the palanquin, check clipping, layer order, and caption-safe composition in 9:16 framing.
2011. For the river boat, create a reusable component with separate body, attachment, and movement layers.
2012. For the river boat, define correct scale relative to human characters and nearby architecture.
2013. For the river boat, define a stable ground or water contact line and avoid floating.
2014. For the river boat, animate translation and rotation through deterministic frame-based paths.
2015. For the river boat, keep riders, drivers, passengers, or handlers attached to their correct positions.
2016. For the river boat, define a simplified distant version for crowd and wide battlefield shots.
2017. For the river boat, define close-up parts that need articulation, such as wheels, reins, legs, flag cloth, or oars.
2018. For the river boat, define a motion test with start, travel, turn, stop, and settle states.
2019. For the river boat, define a source-aware visual note and do not invent unsupported ceremonial markings.
2020. For the river boat, check clipping, layer order, and caption-safe composition in 9:16 framing.
2021. For the walking standard-bearer, create a reusable component with separate body, attachment, and movement layers.
2022. For the walking standard-bearer, define correct scale relative to human characters and nearby architecture.
2023. For the walking standard-bearer, define a stable ground or water contact line and avoid floating.
2024. For the walking standard-bearer, animate translation and rotation through deterministic frame-based paths.
2025. For the walking standard-bearer, keep riders, drivers, passengers, or handlers attached to their correct positions.
2026. For the walking standard-bearer, define a simplified distant version for crowd and wide battlefield shots.
2027. For the walking standard-bearer, define close-up parts that need articulation, such as wheels, reins, legs, flag cloth, or oars.
2028. For the walking standard-bearer, define a motion test with start, travel, turn, stop, and settle states.
2029. For the walking standard-bearer, define a source-aware visual note and do not invent unsupported ceremonial markings.
2030. For the walking standard-bearer, check clipping, layer order, and caption-safe composition in 9:16 framing.
2031. For the conch and ceremonial object, create a reusable component with separate body, attachment, and movement layers.
2032. For the conch and ceremonial object, define correct scale relative to human characters and nearby architecture.
2033. For the conch and ceremonial object, define a stable ground or water contact line and avoid floating.
2034. For the conch and ceremonial object, animate translation and rotation through deterministic frame-based paths.
2035. For the conch and ceremonial object, keep riders, drivers, passengers, or handlers attached to their correct positions.
2036. For the conch and ceremonial object, define a simplified distant version for crowd and wide battlefield shots.
2037. For the conch and ceremonial object, define close-up parts that need articulation, such as wheels, reins, legs, flag cloth, or oars.
2038. For the conch and ceremonial object, define a motion test with start, travel, turn, stop, and settle states.
2039. For the conch and ceremonial object, define a source-aware visual note and do not invent unsupported ceremonial markings.
2040. For the conch and ceremonial object, check clipping, layer order, and caption-safe composition in 9:16 framing.
2041. For the battle standard and flag, create a reusable component with separate body, attachment, and movement layers.
2042. For the battle standard and flag, define correct scale relative to human characters and nearby architecture.
2043. For the battle standard and flag, define a stable ground or water contact line and avoid floating.
2044. For the battle standard and flag, animate translation and rotation through deterministic frame-based paths.
2045. For the battle standard and flag, keep riders, drivers, passengers, or handlers attached to their correct positions.
2046. For the battle standard and flag, define a simplified distant version for crowd and wide battlefield shots.
2047. For the battle standard and flag, define close-up parts that need articulation, such as wheels, reins, legs, flag cloth, or oars.
2048. For the battle standard and flag, define a motion test with start, travel, turn, stop, and settle states.
2049. For the battle standard and flag, define a source-aware visual note and do not invent unsupported ceremonial markings.
2050. For the battle standard and flag, check clipping, layer order, and caption-safe composition in 9:16 framing.

## 19. Layered environment and background architecture
Backgrounds must have real depth and location identity while remaining lightweight to render.
2051. Build far horizon and sky as an independent environment layer with a documented coordinate range.
2052. Give far horizon and sky a named palette family so locations can reuse its component without losing identity.
2053. Provide wide, medium, and close crop behaviour for far horizon and sky.
2054. Provide a parallax depth value for far horizon and sky when camera movement is enabled.
2055. Keep far horizon and sky static unless a meaningful scene action requires animation.
2056. Ensure far horizon and sky does not cross the character face or caption safe zones unexpectedly.
2057. Add a visual regression frame that checks far horizon and sky at final vertical resolution.
2058. Use reusable components for repeated structural shapes within far horizon and sky.
2059. Keep SVG complexity in far horizon and sky within a measured performance budget.
2060. Document how a new location customises far horizon and sky without copying the whole background.
2061. Build mountain and distant terrain as an independent environment layer with a documented coordinate range.
2062. Give mountain and distant terrain a named palette family so locations can reuse its component without losing identity.
2063. Provide wide, medium, and close crop behaviour for mountain and distant terrain.
2064. Provide a parallax depth value for mountain and distant terrain when camera movement is enabled.
2065. Keep mountain and distant terrain static unless a meaningful scene action requires animation.
2066. Ensure mountain and distant terrain does not cross the character face or caption safe zones unexpectedly.
2067. Add a visual regression frame that checks mountain and distant terrain at final vertical resolution.
2068. Use reusable components for repeated structural shapes within mountain and distant terrain.
2069. Keep SVG complexity in mountain and distant terrain within a measured performance budget.
2070. Document how a new location customises mountain and distant terrain without copying the whole background.
2071. Build city silhouette as an independent environment layer with a documented coordinate range.
2072. Give city silhouette a named palette family so locations can reuse its component without losing identity.
2073. Provide wide, medium, and close crop behaviour for city silhouette.
2074. Provide a parallax depth value for city silhouette when camera movement is enabled.
2075. Keep city silhouette static unless a meaningful scene action requires animation.
2076. Ensure city silhouette does not cross the character face or caption safe zones unexpectedly.
2077. Add a visual regression frame that checks city silhouette at final vertical resolution.
2078. Use reusable components for repeated structural shapes within city silhouette.
2079. Keep SVG complexity in city silhouette within a measured performance budget.
2080. Document how a new location customises city silhouette without copying the whole background.
2081. Build palace and fort architecture as an independent environment layer with a documented coordinate range.
2082. Give palace and fort architecture a named palette family so locations can reuse its component without losing identity.
2083. Provide wide, medium, and close crop behaviour for palace and fort architecture.
2084. Provide a parallax depth value for palace and fort architecture when camera movement is enabled.
2085. Keep palace and fort architecture static unless a meaningful scene action requires animation.
2086. Ensure palace and fort architecture does not cross the character face or caption safe zones unexpectedly.
2087. Add a visual regression frame that checks palace and fort architecture at final vertical resolution.
2088. Use reusable components for repeated structural shapes within palace and fort architecture.
2089. Keep SVG complexity in palace and fort architecture within a measured performance budget.
2090. Document how a new location customises palace and fort architecture without copying the whole background.
2091. Build trees and large vegetation as an independent environment layer with a documented coordinate range.
2092. Give trees and large vegetation a named palette family so locations can reuse its component without losing identity.
2093. Provide wide, medium, and close crop behaviour for trees and large vegetation.
2094. Provide a parallax depth value for trees and large vegetation when camera movement is enabled.
2095. Keep trees and large vegetation static unless a meaningful scene action requires animation.
2096. Ensure trees and large vegetation does not cross the character face or caption safe zones unexpectedly.
2097. Add a visual regression frame that checks trees and large vegetation at final vertical resolution.
2098. Use reusable components for repeated structural shapes within trees and large vegetation.
2099. Keep SVG complexity in trees and large vegetation within a measured performance budget.
2100. Document how a new location customises trees and large vegetation without copying the whole background.
2101. Build mid-ground buildings and structures as an independent environment layer with a documented coordinate range.
2102. Give mid-ground buildings and structures a named palette family so locations can reuse its component without losing identity.
2103. Provide wide, medium, and close crop behaviour for mid-ground buildings and structures.
2104. Provide a parallax depth value for mid-ground buildings and structures when camera movement is enabled.
2105. Keep mid-ground buildings and structures static unless a meaningful scene action requires animation.
2106. Ensure mid-ground buildings and structures does not cross the character face or caption safe zones unexpectedly.
2107. Add a visual regression frame that checks mid-ground buildings and structures at final vertical resolution.
2108. Use reusable components for repeated structural shapes within mid-ground buildings and structures.
2109. Keep SVG complexity in mid-ground buildings and structures within a measured performance budget.
2110. Document how a new location customises mid-ground buildings and structures without copying the whole background.
2111. Build courtyard or ground plane as an independent environment layer with a documented coordinate range.
2112. Give courtyard or ground plane a named palette family so locations can reuse its component without losing identity.
2113. Provide wide, medium, and close crop behaviour for courtyard or ground plane.
2114. Provide a parallax depth value for courtyard or ground plane when camera movement is enabled.
2115. Keep courtyard or ground plane static unless a meaningful scene action requires animation.
2116. Ensure courtyard or ground plane does not cross the character face or caption safe zones unexpectedly.
2117. Add a visual regression frame that checks courtyard or ground plane at final vertical resolution.
2118. Use reusable components for repeated structural shapes within courtyard or ground plane.
2119. Keep SVG complexity in courtyard or ground plane within a measured performance budget.
2120. Document how a new location customises courtyard or ground plane without copying the whole background.
2121. Build foreground trees, pillars, and frames as an independent environment layer with a documented coordinate range.
2122. Give foreground trees, pillars, and frames a named palette family so locations can reuse its component without losing identity.
2123. Provide wide, medium, and close crop behaviour for foreground trees, pillars, and frames.
2124. Provide a parallax depth value for foreground trees, pillars, and frames when camera movement is enabled.
2125. Keep foreground trees, pillars, and frames static unless a meaningful scene action requires animation.
2126. Ensure foreground trees, pillars, and frames does not cross the character face or caption safe zones unexpectedly.
2127. Add a visual regression frame that checks foreground trees, pillars, and frames at final vertical resolution.
2128. Use reusable components for repeated structural shapes within foreground trees, pillars, and frames.
2129. Keep SVG complexity in foreground trees, pillars, and frames within a measured performance budget.
2130. Document how a new location customises foreground trees, pillars, and frames without copying the whole background.
2131. Build interior walls, columns, and windows as an independent environment layer with a documented coordinate range.
2132. Give interior walls, columns, and windows a named palette family so locations can reuse its component without losing identity.
2133. Provide wide, medium, and close crop behaviour for interior walls, columns, and windows.
2134. Provide a parallax depth value for interior walls, columns, and windows when camera movement is enabled.
2135. Keep interior walls, columns, and windows static unless a meaningful scene action requires animation.
2136. Ensure interior walls, columns, and windows does not cross the character face or caption safe zones unexpectedly.
2137. Add a visual regression frame that checks interior walls, columns, and windows at final vertical resolution.
2138. Use reusable components for repeated structural shapes within interior walls, columns, and windows.
2139. Keep SVG complexity in interior walls, columns, and windows within a measured performance budget.
2140. Document how a new location customises interior walls, columns, and windows without copying the whole background.
2141. Build water, riverbank, or coastline as an independent environment layer with a documented coordinate range.
2142. Give water, riverbank, or coastline a named palette family so locations can reuse its component without losing identity.
2143. Provide wide, medium, and close crop behaviour for water, riverbank, or coastline.
2144. Provide a parallax depth value for water, riverbank, or coastline when camera movement is enabled.
2145. Keep water, riverbank, or coastline static unless a meaningful scene action requires animation.
2146. Ensure water, riverbank, or coastline does not cross the character face or caption safe zones unexpectedly.
2147. Add a visual regression frame that checks water, riverbank, or coastline at final vertical resolution.
2148. Use reusable components for repeated structural shapes within water, riverbank, or coastline.
2149. Keep SVG complexity in water, riverbank, or coastline within a measured performance budget.
2150. Document how a new location customises water, riverbank, or coastline without copying the whole background.

## 20. Complete new-background creation workflow
A developer must be able to create a completely new palace, forest, battlefield, village, riverbank, or other location by following a repeatable documented process.
2151. New-background workflow, source and setting: Identify the narrated location, its story role, source constraints, approximate environment type, and time context.
2152. New-background workflow, source and setting: Store reusable pieces as named environment assets, not copied scene markup.
2153. New-background workflow, source and setting: Render an isolated background preview with no characters and inspect composition.
2154. New-background workflow, source and setting: Render a character test and inspect contrast, ground contact, and scale.
2155. New-background workflow, source and setting: Check the environment at 540×960 and final 1080×1920 dimensions.
2156. New-background workflow, source and setting: Record landmark locations in a coordinate guide for shot continuity.
2157. New-background workflow, source and setting: Add a stable environment ID and a documented palette reference.
2158. New-background workflow, source and setting: Add at least one wide, medium, or close reuse example where appropriate.
2159. New-background workflow, source and setting: Check that camera movement does not reveal empty edges or layer gaps.
2160. New-background workflow, source and setting: Document the exact files and configuration needed to add another location.
2161. New-background workflow, visual brief: Write a short environment brief with mood, architecture, terrain, vegetation, climate cues, and key landmarks.
2162. New-background workflow, visual brief: Store reusable pieces as named environment assets, not copied scene markup.
2163. New-background workflow, visual brief: Render an isolated background preview with no characters and inspect composition.
2164. New-background workflow, visual brief: Render a character test and inspect contrast, ground contact, and scale.
2165. New-background workflow, visual brief: Check the environment at 540×960 and final 1080×1920 dimensions.
2166. New-background workflow, visual brief: Record landmark locations in a coordinate guide for shot continuity.
2167. New-background workflow, visual brief: Add a stable environment ID and a documented palette reference.
2168. New-background workflow, visual brief: Add at least one wide, medium, or close reuse example where appropriate.
2169. New-background workflow, visual brief: Check that camera movement does not reveal empty edges or layer gaps.
2170. New-background workflow, visual brief: Document the exact files and configuration needed to add another location.
2171. New-background workflow, location silhouette: Create a small black-and-white silhouette that makes the location recognisable in a wide shot.
2172. New-background workflow, location silhouette: Store reusable pieces as named environment assets, not copied scene markup.
2173. New-background workflow, location silhouette: Render an isolated background preview with no characters and inspect composition.
2174. New-background workflow, location silhouette: Render a character test and inspect contrast, ground contact, and scale.
2175. New-background workflow, location silhouette: Check the environment at 540×960 and final 1080×1920 dimensions.
2176. New-background workflow, location silhouette: Record landmark locations in a coordinate guide for shot continuity.
2177. New-background workflow, location silhouette: Add a stable environment ID and a documented palette reference.
2178. New-background workflow, location silhouette: Add at least one wide, medium, or close reuse example where appropriate.
2179. New-background workflow, location silhouette: Check that camera movement does not reveal empty edges or layer gaps.
2180. New-background workflow, location silhouette: Document the exact files and configuration needed to add another location.
2181. New-background workflow, palette plan: Choose a location palette and explain how it contrasts with the characters who will appear there.
2182. New-background workflow, palette plan: Store reusable pieces as named environment assets, not copied scene markup.
2183. New-background workflow, palette plan: Render an isolated background preview with no characters and inspect composition.
2184. New-background workflow, palette plan: Render a character test and inspect contrast, ground contact, and scale.
2185. New-background workflow, palette plan: Check the environment at 540×960 and final 1080×1920 dimensions.
2186. New-background workflow, palette plan: Record landmark locations in a coordinate guide for shot continuity.
2187. New-background workflow, palette plan: Add a stable environment ID and a documented palette reference.
2188. New-background workflow, palette plan: Add at least one wide, medium, or close reuse example where appropriate.
2189. New-background workflow, palette plan: Check that camera movement does not reveal empty edges or layer gaps.
2190. New-background workflow, palette plan: Document the exact files and configuration needed to add another location.
2191. New-background workflow, landmarks: Select two or three memorable landmarks that can recur across establishing, medium, and close shots.
2192. New-background workflow, landmarks: Store reusable pieces as named environment assets, not copied scene markup.
2193. New-background workflow, landmarks: Render an isolated background preview with no characters and inspect composition.
2194. New-background workflow, landmarks: Render a character test and inspect contrast, ground contact, and scale.
2195. New-background workflow, landmarks: Check the environment at 540×960 and final 1080×1920 dimensions.
2196. New-background workflow, landmarks: Record landmark locations in a coordinate guide for shot continuity.
2197. New-background workflow, landmarks: Add a stable environment ID and a documented palette reference.
2198. New-background workflow, landmarks: Add at least one wide, medium, or close reuse example where appropriate.
2199. New-background workflow, landmarks: Check that camera movement does not reveal empty edges or layer gaps.
2200. New-background workflow, landmarks: Document the exact files and configuration needed to add another location.
2201. New-background workflow, layer plan: Split the environment into sky, far depth, middle structures, ground, and foreground framing elements.
2202. New-background workflow, layer plan: Store reusable pieces as named environment assets, not copied scene markup.
2203. New-background workflow, layer plan: Render an isolated background preview with no characters and inspect composition.
2204. New-background workflow, layer plan: Render a character test and inspect contrast, ground contact, and scale.
2205. New-background workflow, layer plan: Check the environment at 540×960 and final 1080×1920 dimensions.
2206. New-background workflow, layer plan: Record landmark locations in a coordinate guide for shot continuity.
2207. New-background workflow, layer plan: Add a stable environment ID and a documented palette reference.
2208. New-background workflow, layer plan: Add at least one wide, medium, or close reuse example where appropriate.
2209. New-background workflow, layer plan: Check that camera movement does not reveal empty edges or layer gaps.
2210. New-background workflow, layer plan: Document the exact files and configuration needed to add another location.
2211. New-background workflow, asset inventory: List reusable doors, pillars, steps, trees, banners, lamps, seats, rocks, water edges, and other required props.
2212. New-background workflow, asset inventory: Store reusable pieces as named environment assets, not copied scene markup.
2213. New-background workflow, asset inventory: Render an isolated background preview with no characters and inspect composition.
2214. New-background workflow, asset inventory: Render a character test and inspect contrast, ground contact, and scale.
2215. New-background workflow, asset inventory: Check the environment at 540×960 and final 1080×1920 dimensions.
2216. New-background workflow, asset inventory: Record landmark locations in a coordinate guide for shot continuity.
2217. New-background workflow, asset inventory: Add a stable environment ID and a documented palette reference.
2218. New-background workflow, asset inventory: Add at least one wide, medium, or close reuse example where appropriate.
2219. New-background workflow, asset inventory: Check that camera movement does not reveal empty edges or layer gaps.
2220. New-background workflow, asset inventory: Document the exact files and configuration needed to add another location.
2221. New-background workflow, wide establishing composition: Build a complete wide shot showing the location shape, horizon, entrances, and relative scale.
2222. New-background workflow, wide establishing composition: Store reusable pieces as named environment assets, not copied scene markup.
2223. New-background workflow, wide establishing composition: Render an isolated background preview with no characters and inspect composition.
2224. New-background workflow, wide establishing composition: Render a character test and inspect contrast, ground contact, and scale.
2225. New-background workflow, wide establishing composition: Check the environment at 540×960 and final 1080×1920 dimensions.
2226. New-background workflow, wide establishing composition: Record landmark locations in a coordinate guide for shot continuity.
2227. New-background workflow, wide establishing composition: Add a stable environment ID and a documented palette reference.
2228. New-background workflow, wide establishing composition: Add at least one wide, medium, or close reuse example where appropriate.
2229. New-background workflow, wide establishing composition: Check that camera movement does not reveal empty edges or layer gaps.
2230. New-background workflow, wide establishing composition: Document the exact files and configuration needed to add another location.
2231. New-background workflow, medium composition: Build a mid-shot that supports two or more actors while preserving the same architectural landmarks.
2232. New-background workflow, medium composition: Store reusable pieces as named environment assets, not copied scene markup.
2233. New-background workflow, medium composition: Render an isolated background preview with no characters and inspect composition.
2234. New-background workflow, medium composition: Render a character test and inspect contrast, ground contact, and scale.
2235. New-background workflow, medium composition: Check the environment at 540×960 and final 1080×1920 dimensions.
2236. New-background workflow, medium composition: Record landmark locations in a coordinate guide for shot continuity.
2237. New-background workflow, medium composition: Add a stable environment ID and a documented palette reference.
2238. New-background workflow, medium composition: Add at least one wide, medium, or close reuse example where appropriate.
2239. New-background workflow, medium composition: Check that camera movement does not reveal empty edges or layer gaps.
2240. New-background workflow, medium composition: Document the exact files and configuration needed to add another location.
2241. New-background workflow, close composition: Build a close shot that provides suitable background detail without creating visual clutter behind faces.
2242. New-background workflow, close composition: Store reusable pieces as named environment assets, not copied scene markup.
2243. New-background workflow, close composition: Render an isolated background preview with no characters and inspect composition.
2244. New-background workflow, close composition: Render a character test and inspect contrast, ground contact, and scale.
2245. New-background workflow, close composition: Check the environment at 540×960 and final 1080×1920 dimensions.
2246. New-background workflow, close composition: Record landmark locations in a coordinate guide for shot continuity.
2247. New-background workflow, close composition: Add a stable environment ID and a documented palette reference.
2248. New-background workflow, close composition: Add at least one wide, medium, or close reuse example where appropriate.
2249. New-background workflow, close composition: Check that camera movement does not reveal empty edges or layer gaps.
2250. New-background workflow, close composition: Document the exact files and configuration needed to add another location.
2251. New-background workflow, movement plan: Define optional wind, water, foliage, banner, fire, or crowd motion only where it adds story value.
2252. New-background workflow, movement plan: Store reusable pieces as named environment assets, not copied scene markup.
2253. New-background workflow, movement plan: Render an isolated background preview with no characters and inspect composition.
2254. New-background workflow, movement plan: Render a character test and inspect contrast, ground contact, and scale.
2255. New-background workflow, movement plan: Check the environment at 540×960 and final 1080×1920 dimensions.
2256. New-background workflow, movement plan: Record landmark locations in a coordinate guide for shot continuity.
2257. New-background workflow, movement plan: Add a stable environment ID and a documented palette reference.
2258. New-background workflow, movement plan: Add at least one wide, medium, or close reuse example where appropriate.
2259. New-background workflow, movement plan: Check that camera movement does not reveal empty edges or layer gaps.
2260. New-background workflow, movement plan: Document the exact files and configuration needed to add another location.
2261. New-background workflow, validation: Test the background with different character scales, camera crops, lighting palettes, and caption zones.
2262. New-background workflow, validation: Store reusable pieces as named environment assets, not copied scene markup.
2263. New-background workflow, validation: Render an isolated background preview with no characters and inspect composition.
2264. New-background workflow, validation: Render a character test and inspect contrast, ground contact, and scale.
2265. New-background workflow, validation: Check the environment at 540×960 and final 1080×1920 dimensions.
2266. New-background workflow, validation: Record landmark locations in a coordinate guide for shot continuity.
2267. New-background workflow, validation: Add a stable environment ID and a documented palette reference.
2268. New-background workflow, validation: Add at least one wide, medium, or close reuse example where appropriate.
2269. New-background workflow, validation: Check that camera movement does not reveal empty edges or layer gaps.
2270. New-background workflow, validation: Document the exact files and configuration needed to add another location.

## 21. Mahabharata location bible and reusable environment presets
Create these locations as distinct assets. Do not merely recolour one generic palace or forest. Only implement a location when the episode or reusable library requires it.
2271. Location bible, Hastinapura (formal Kuru capital; monumental court spaces, guarded approaches, residential and administrative areas, and clear royal hierarchy): Create a wide establishing design with a unique silhouette and at least two reusable landmarks.
2272. Location bible, Hastinapura (formal Kuru capital; monumental court spaces, guarded approaches, residential and administrative areas, and clear royal hierarchy): Create a medium staging design that can fit a dialogue between two or three characters.
2273. Location bible, Hastinapura (formal Kuru capital; monumental court spaces, guarded approaches, residential and administrative areas, and clear royal hierarchy): Create a close staging design for emotional conversation without busy detail behind faces.
2274. Location bible, Hastinapura (formal Kuru capital; monumental court spaces, guarded approaches, residential and administrative areas, and clear royal hierarchy): Define the far, middle, ground, and foreground layers and the depth order for each.
2275. Location bible, Hastinapura (formal Kuru capital; monumental court spaces, guarded approaches, residential and administrative areas, and clear royal hierarchy): Define the location-specific palette, material treatments, and architectural or landscape motifs.
2276. Location bible, Hastinapura (formal Kuru capital; monumental court spaces, guarded approaches, residential and administrative areas, and clear royal hierarchy): Define day, dusk, night, or other time variants only when useful and maintain the same spatial layout.
2277. Location bible, Hastinapura (formal Kuru capital; monumental court spaces, guarded approaches, residential and administrative areas, and clear royal hierarchy): Define the main entrance, movement path, and safe areas where characters can walk or stand.
2278. Location bible, Hastinapura (formal Kuru capital; monumental court spaces, guarded approaches, residential and administrative areas, and clear royal hierarchy): Define landmark coordinates so cuts between shots remain spatially consistent.
2279. Location bible, Hastinapura (formal Kuru capital; monumental court spaces, guarded approaches, residential and administrative areas, and clear royal hierarchy): Define local prop assets and identify which can be shared with other places.
2280. Location bible, Hastinapura (formal Kuru capital; monumental court spaces, guarded approaches, residential and administrative areas, and clear royal hierarchy): Create an inspection sheet showing the location at final 9:16 crop with a character for scale.
2281. Location bible, Indraprastha (prosperous and refined city; distinctive avenues, palace spaces, gardens, and the Maya Sabha where narrated): Create a wide establishing design with a unique silhouette and at least two reusable landmarks.
2282. Location bible, Indraprastha (prosperous and refined city; distinctive avenues, palace spaces, gardens, and the Maya Sabha where narrated): Create a medium staging design that can fit a dialogue between two or three characters.
2283. Location bible, Indraprastha (prosperous and refined city; distinctive avenues, palace spaces, gardens, and the Maya Sabha where narrated): Create a close staging design for emotional conversation without busy detail behind faces.
2284. Location bible, Indraprastha (prosperous and refined city; distinctive avenues, palace spaces, gardens, and the Maya Sabha where narrated): Define the far, middle, ground, and foreground layers and the depth order for each.
2285. Location bible, Indraprastha (prosperous and refined city; distinctive avenues, palace spaces, gardens, and the Maya Sabha where narrated): Define the location-specific palette, material treatments, and architectural or landscape motifs.
2286. Location bible, Indraprastha (prosperous and refined city; distinctive avenues, palace spaces, gardens, and the Maya Sabha where narrated): Define day, dusk, night, or other time variants only when useful and maintain the same spatial layout.
2287. Location bible, Indraprastha (prosperous and refined city; distinctive avenues, palace spaces, gardens, and the Maya Sabha where narrated): Define the main entrance, movement path, and safe areas where characters can walk or stand.
2288. Location bible, Indraprastha (prosperous and refined city; distinctive avenues, palace spaces, gardens, and the Maya Sabha where narrated): Define landmark coordinates so cuts between shots remain spatially consistent.
2289. Location bible, Indraprastha (prosperous and refined city; distinctive avenues, palace spaces, gardens, and the Maya Sabha where narrated): Define local prop assets and identify which can be shared with other places.
2290. Location bible, Indraprastha (prosperous and refined city; distinctive avenues, palace spaces, gardens, and the Maya Sabha where narrated): Create an inspection sheet showing the location at final 9:16 crop with a character for scale.
2291. Location bible, Khandavaprastha (landscape before transformation; communicate its condition through terrain and settlement rather than reusing finished Indraprastha): Create a wide establishing design with a unique silhouette and at least two reusable landmarks.
2292. Location bible, Khandavaprastha (landscape before transformation; communicate its condition through terrain and settlement rather than reusing finished Indraprastha): Create a medium staging design that can fit a dialogue between two or three characters.
2293. Location bible, Khandavaprastha (landscape before transformation; communicate its condition through terrain and settlement rather than reusing finished Indraprastha): Create a close staging design for emotional conversation without busy detail behind faces.
2294. Location bible, Khandavaprastha (landscape before transformation; communicate its condition through terrain and settlement rather than reusing finished Indraprastha): Define the far, middle, ground, and foreground layers and the depth order for each.
2295. Location bible, Khandavaprastha (landscape before transformation; communicate its condition through terrain and settlement rather than reusing finished Indraprastha): Define the location-specific palette, material treatments, and architectural or landscape motifs.
2296. Location bible, Khandavaprastha (landscape before transformation; communicate its condition through terrain and settlement rather than reusing finished Indraprastha): Define day, dusk, night, or other time variants only when useful and maintain the same spatial layout.
2297. Location bible, Khandavaprastha (landscape before transformation; communicate its condition through terrain and settlement rather than reusing finished Indraprastha): Define the main entrance, movement path, and safe areas where characters can walk or stand.
2298. Location bible, Khandavaprastha (landscape before transformation; communicate its condition through terrain and settlement rather than reusing finished Indraprastha): Define landmark coordinates so cuts between shots remain spatially consistent.
2299. Location bible, Khandavaprastha (landscape before transformation; communicate its condition through terrain and settlement rather than reusing finished Indraprastha): Define local prop assets and identify which can be shared with other places.
2300. Location bible, Khandavaprastha (landscape before transformation; communicate its condition through terrain and settlement rather than reusing finished Indraprastha): Create an inspection sheet showing the location at final 9:16 crop with a character for scale.
2301. Location bible, Khandava forest (dense forest with varied tree silhouettes, clear depth, open clearings, and source-appropriate fire or action only when narrated): Create a wide establishing design with a unique silhouette and at least two reusable landmarks.
2302. Location bible, Khandava forest (dense forest with varied tree silhouettes, clear depth, open clearings, and source-appropriate fire or action only when narrated): Create a medium staging design that can fit a dialogue between two or three characters.
2303. Location bible, Khandava forest (dense forest with varied tree silhouettes, clear depth, open clearings, and source-appropriate fire or action only when narrated): Create a close staging design for emotional conversation without busy detail behind faces.
2304. Location bible, Khandava forest (dense forest with varied tree silhouettes, clear depth, open clearings, and source-appropriate fire or action only when narrated): Define the far, middle, ground, and foreground layers and the depth order for each.
2305. Location bible, Khandava forest (dense forest with varied tree silhouettes, clear depth, open clearings, and source-appropriate fire or action only when narrated): Define the location-specific palette, material treatments, and architectural or landscape motifs.
2306. Location bible, Khandava forest (dense forest with varied tree silhouettes, clear depth, open clearings, and source-appropriate fire or action only when narrated): Define day, dusk, night, or other time variants only when useful and maintain the same spatial layout.
2307. Location bible, Khandava forest (dense forest with varied tree silhouettes, clear depth, open clearings, and source-appropriate fire or action only when narrated): Define the main entrance, movement path, and safe areas where characters can walk or stand.
2308. Location bible, Khandava forest (dense forest with varied tree silhouettes, clear depth, open clearings, and source-appropriate fire or action only when narrated): Define landmark coordinates so cuts between shots remain spatially consistent.
2309. Location bible, Khandava forest (dense forest with varied tree silhouettes, clear depth, open clearings, and source-appropriate fire or action only when narrated): Define local prop assets and identify which can be shared with other places.
2310. Location bible, Khandava forest (dense forest with varied tree silhouettes, clear depth, open clearings, and source-appropriate fire or action only when narrated): Create an inspection sheet showing the location at final 9:16 crop with a character for scale.
2311. Location bible, Dwaraka (coastal royal city; distinguish it through sea horizon, harbour or shoreline elements, city walls, and maritime identity): Create a wide establishing design with a unique silhouette and at least two reusable landmarks.
2312. Location bible, Dwaraka (coastal royal city; distinguish it through sea horizon, harbour or shoreline elements, city walls, and maritime identity): Create a medium staging design that can fit a dialogue between two or three characters.
2313. Location bible, Dwaraka (coastal royal city; distinguish it through sea horizon, harbour or shoreline elements, city walls, and maritime identity): Create a close staging design for emotional conversation without busy detail behind faces.
2314. Location bible, Dwaraka (coastal royal city; distinguish it through sea horizon, harbour or shoreline elements, city walls, and maritime identity): Define the far, middle, ground, and foreground layers and the depth order for each.
2315. Location bible, Dwaraka (coastal royal city; distinguish it through sea horizon, harbour or shoreline elements, city walls, and maritime identity): Define the location-specific palette, material treatments, and architectural or landscape motifs.
2316. Location bible, Dwaraka (coastal royal city; distinguish it through sea horizon, harbour or shoreline elements, city walls, and maritime identity): Define day, dusk, night, or other time variants only when useful and maintain the same spatial layout.
2317. Location bible, Dwaraka (coastal royal city; distinguish it through sea horizon, harbour or shoreline elements, city walls, and maritime identity): Define the main entrance, movement path, and safe areas where characters can walk or stand.
2318. Location bible, Dwaraka (coastal royal city; distinguish it through sea horizon, harbour or shoreline elements, city walls, and maritime identity): Define landmark coordinates so cuts between shots remain spatially consistent.
2319. Location bible, Dwaraka (coastal royal city; distinguish it through sea horizon, harbour or shoreline elements, city walls, and maritime identity): Define local prop assets and identify which can be shared with other places.
2320. Location bible, Dwaraka (coastal royal city; distinguish it through sea horizon, harbour or shoreline elements, city walls, and maritime identity): Create an inspection sheet showing the location at final 9:16 crop with a character for scale.
2321. Location bible, Mathura (urban royal setting with its own street, gate, and palace identity; do not reuse Dwaraka assets as a substitute): Create a wide establishing design with a unique silhouette and at least two reusable landmarks.
2322. Location bible, Mathura (urban royal setting with its own street, gate, and palace identity; do not reuse Dwaraka assets as a substitute): Create a medium staging design that can fit a dialogue between two or three characters.
2323. Location bible, Mathura (urban royal setting with its own street, gate, and palace identity; do not reuse Dwaraka assets as a substitute): Create a close staging design for emotional conversation without busy detail behind faces.
2324. Location bible, Mathura (urban royal setting with its own street, gate, and palace identity; do not reuse Dwaraka assets as a substitute): Define the far, middle, ground, and foreground layers and the depth order for each.
2325. Location bible, Mathura (urban royal setting with its own street, gate, and palace identity; do not reuse Dwaraka assets as a substitute): Define the location-specific palette, material treatments, and architectural or landscape motifs.
2326. Location bible, Mathura (urban royal setting with its own street, gate, and palace identity; do not reuse Dwaraka assets as a substitute): Define day, dusk, night, or other time variants only when useful and maintain the same spatial layout.
2327. Location bible, Mathura (urban royal setting with its own street, gate, and palace identity; do not reuse Dwaraka assets as a substitute): Define the main entrance, movement path, and safe areas where characters can walk or stand.
2328. Location bible, Mathura (urban royal setting with its own street, gate, and palace identity; do not reuse Dwaraka assets as a substitute): Define landmark coordinates so cuts between shots remain spatially consistent.
2329. Location bible, Mathura (urban royal setting with its own street, gate, and palace identity; do not reuse Dwaraka assets as a substitute): Define local prop assets and identify which can be shared with other places.
2330. Location bible, Mathura (urban royal setting with its own street, gate, and palace identity; do not reuse Dwaraka assets as a substitute): Create an inspection sheet showing the location at final 9:16 crop with a character for scale.
2331. Location bible, Gokula or pastoral settlement (use pastoral structures and open land only when the episode source brings the story to this setting): Create a wide establishing design with a unique silhouette and at least two reusable landmarks.
2332. Location bible, Gokula or pastoral settlement (use pastoral structures and open land only when the episode source brings the story to this setting): Create a medium staging design that can fit a dialogue between two or three characters.
2333. Location bible, Gokula or pastoral settlement (use pastoral structures and open land only when the episode source brings the story to this setting): Create a close staging design for emotional conversation without busy detail behind faces.
2334. Location bible, Gokula or pastoral settlement (use pastoral structures and open land only when the episode source brings the story to this setting): Define the far, middle, ground, and foreground layers and the depth order for each.
2335. Location bible, Gokula or pastoral settlement (use pastoral structures and open land only when the episode source brings the story to this setting): Define the location-specific palette, material treatments, and architectural or landscape motifs.
2336. Location bible, Gokula or pastoral settlement (use pastoral structures and open land only when the episode source brings the story to this setting): Define day, dusk, night, or other time variants only when useful and maintain the same spatial layout.
2337. Location bible, Gokula or pastoral settlement (use pastoral structures and open land only when the episode source brings the story to this setting): Define the main entrance, movement path, and safe areas where characters can walk or stand.
2338. Location bible, Gokula or pastoral settlement (use pastoral structures and open land only when the episode source brings the story to this setting): Define landmark coordinates so cuts between shots remain spatially consistent.
2339. Location bible, Gokula or pastoral settlement (use pastoral structures and open land only when the episode source brings the story to this setting): Define local prop assets and identify which can be shared with other places.
2340. Location bible, Gokula or pastoral settlement (use pastoral structures and open land only when the episode source brings the story to this setting): Create an inspection sheet showing the location at final 9:16 crop with a character for scale.
2341. Location bible, Panchala and Kampilya (royal city and court with its own architecture, assembly space, and ceremony staging): Create a wide establishing design with a unique silhouette and at least two reusable landmarks.
2342. Location bible, Panchala and Kampilya (royal city and court with its own architecture, assembly space, and ceremony staging): Create a medium staging design that can fit a dialogue between two or three characters.
2343. Location bible, Panchala and Kampilya (royal city and court with its own architecture, assembly space, and ceremony staging): Create a close staging design for emotional conversation without busy detail behind faces.
2344. Location bible, Panchala and Kampilya (royal city and court with its own architecture, assembly space, and ceremony staging): Define the far, middle, ground, and foreground layers and the depth order for each.
2345. Location bible, Panchala and Kampilya (royal city and court with its own architecture, assembly space, and ceremony staging): Define the location-specific palette, material treatments, and architectural or landscape motifs.
2346. Location bible, Panchala and Kampilya (royal city and court with its own architecture, assembly space, and ceremony staging): Define day, dusk, night, or other time variants only when useful and maintain the same spatial layout.
2347. Location bible, Panchala and Kampilya (royal city and court with its own architecture, assembly space, and ceremony staging): Define the main entrance, movement path, and safe areas where characters can walk or stand.
2348. Location bible, Panchala and Kampilya (royal city and court with its own architecture, assembly space, and ceremony staging): Define landmark coordinates so cuts between shots remain spatially consistent.
2349. Location bible, Panchala and Kampilya (royal city and court with its own architecture, assembly space, and ceremony staging): Define local prop assets and identify which can be shared with other places.
2350. Location bible, Panchala and Kampilya (royal city and court with its own architecture, assembly space, and ceremony staging): Create an inspection sheet showing the location at final 9:16 crop with a character for scale.
2351. Location bible, Kurukshetra battlefield (vast open ground with horizon depth, formations, standards, dust tones, and multiple staging zones): Create a wide establishing design with a unique silhouette and at least two reusable landmarks.
2352. Location bible, Kurukshetra battlefield (vast open ground with horizon depth, formations, standards, dust tones, and multiple staging zones): Create a medium staging design that can fit a dialogue between two or three characters.
2353. Location bible, Kurukshetra battlefield (vast open ground with horizon depth, formations, standards, dust tones, and multiple staging zones): Create a close staging design for emotional conversation without busy detail behind faces.
2354. Location bible, Kurukshetra battlefield (vast open ground with horizon depth, formations, standards, dust tones, and multiple staging zones): Define the far, middle, ground, and foreground layers and the depth order for each.
2355. Location bible, Kurukshetra battlefield (vast open ground with horizon depth, formations, standards, dust tones, and multiple staging zones): Define the location-specific palette, material treatments, and architectural or landscape motifs.
2356. Location bible, Kurukshetra battlefield (vast open ground with horizon depth, formations, standards, dust tones, and multiple staging zones): Define day, dusk, night, or other time variants only when useful and maintain the same spatial layout.
2357. Location bible, Kurukshetra battlefield (vast open ground with horizon depth, formations, standards, dust tones, and multiple staging zones): Define the main entrance, movement path, and safe areas where characters can walk or stand.
2358. Location bible, Kurukshetra battlefield (vast open ground with horizon depth, formations, standards, dust tones, and multiple staging zones): Define landmark coordinates so cuts between shots remain spatially consistent.
2359. Location bible, Kurukshetra battlefield (vast open ground with horizon depth, formations, standards, dust tones, and multiple staging zones): Define local prop assets and identify which can be shared with other places.
2360. Location bible, Kurukshetra battlefield (vast open ground with horizon depth, formations, standards, dust tones, and multiple staging zones): Create an inspection sheet showing the location at final 9:16 crop with a character for scale.
2361. Location bible, Upaplavya (pre-war gathering location; make its camp, court, and preparation spaces distinct from Kurukshetra itself): Create a wide establishing design with a unique silhouette and at least two reusable landmarks.
2362. Location bible, Upaplavya (pre-war gathering location; make its camp, court, and preparation spaces distinct from Kurukshetra itself): Create a medium staging design that can fit a dialogue between two or three characters.
2363. Location bible, Upaplavya (pre-war gathering location; make its camp, court, and preparation spaces distinct from Kurukshetra itself): Create a close staging design for emotional conversation without busy detail behind faces.
2364. Location bible, Upaplavya (pre-war gathering location; make its camp, court, and preparation spaces distinct from Kurukshetra itself): Define the far, middle, ground, and foreground layers and the depth order for each.
2365. Location bible, Upaplavya (pre-war gathering location; make its camp, court, and preparation spaces distinct from Kurukshetra itself): Define the location-specific palette, material treatments, and architectural or landscape motifs.
2366. Location bible, Upaplavya (pre-war gathering location; make its camp, court, and preparation spaces distinct from Kurukshetra itself): Define day, dusk, night, or other time variants only when useful and maintain the same spatial layout.
2367. Location bible, Upaplavya (pre-war gathering location; make its camp, court, and preparation spaces distinct from Kurukshetra itself): Define the main entrance, movement path, and safe areas where characters can walk or stand.
2368. Location bible, Upaplavya (pre-war gathering location; make its camp, court, and preparation spaces distinct from Kurukshetra itself): Define landmark coordinates so cuts between shots remain spatially consistent.
2369. Location bible, Upaplavya (pre-war gathering location; make its camp, court, and preparation spaces distinct from Kurukshetra itself): Define local prop assets and identify which can be shared with other places.
2370. Location bible, Upaplavya (pre-war gathering location; make its camp, court, and preparation spaces distinct from Kurukshetra itself): Create an inspection sheet showing the location at final 9:16 crop with a character for scale.
2371. Location bible, Virata or Matsya court (distinct palace and service spaces; support the incognito-period context when narrated): Create a wide establishing design with a unique silhouette and at least two reusable landmarks.
2372. Location bible, Virata or Matsya court (distinct palace and service spaces; support the incognito-period context when narrated): Create a medium staging design that can fit a dialogue between two or three characters.
2373. Location bible, Virata or Matsya court (distinct palace and service spaces; support the incognito-period context when narrated): Create a close staging design for emotional conversation without busy detail behind faces.
2374. Location bible, Virata or Matsya court (distinct palace and service spaces; support the incognito-period context when narrated): Define the far, middle, ground, and foreground layers and the depth order for each.
2375. Location bible, Virata or Matsya court (distinct palace and service spaces; support the incognito-period context when narrated): Define the location-specific palette, material treatments, and architectural or landscape motifs.
2376. Location bible, Virata or Matsya court (distinct palace and service spaces; support the incognito-period context when narrated): Define day, dusk, night, or other time variants only when useful and maintain the same spatial layout.
2377. Location bible, Virata or Matsya court (distinct palace and service spaces; support the incognito-period context when narrated): Define the main entrance, movement path, and safe areas where characters can walk or stand.
2378. Location bible, Virata or Matsya court (distinct palace and service spaces; support the incognito-period context when narrated): Define landmark coordinates so cuts between shots remain spatially consistent.
2379. Location bible, Virata or Matsya court (distinct palace and service spaces; support the incognito-period context when narrated): Define local prop assets and identify which can be shared with other places.
2380. Location bible, Virata or Matsya court (distinct palace and service spaces; support the incognito-period context when narrated): Create an inspection sheet showing the location at final 9:16 crop with a character for scale.
2381. Location bible, Varnavata and Lakshagriha (settlement and house environment with a clear interior/exterior layout and story-specific prop staging): Create a wide establishing design with a unique silhouette and at least two reusable landmarks.
2382. Location bible, Varnavata and Lakshagriha (settlement and house environment with a clear interior/exterior layout and story-specific prop staging): Create a medium staging design that can fit a dialogue between two or three characters.
2383. Location bible, Varnavata and Lakshagriha (settlement and house environment with a clear interior/exterior layout and story-specific prop staging): Create a close staging design for emotional conversation without busy detail behind faces.
2384. Location bible, Varnavata and Lakshagriha (settlement and house environment with a clear interior/exterior layout and story-specific prop staging): Define the far, middle, ground, and foreground layers and the depth order for each.
2385. Location bible, Varnavata and Lakshagriha (settlement and house environment with a clear interior/exterior layout and story-specific prop staging): Define the location-specific palette, material treatments, and architectural or landscape motifs.
2386. Location bible, Varnavata and Lakshagriha (settlement and house environment with a clear interior/exterior layout and story-specific prop staging): Define day, dusk, night, or other time variants only when useful and maintain the same spatial layout.
2387. Location bible, Varnavata and Lakshagriha (settlement and house environment with a clear interior/exterior layout and story-specific prop staging): Define the main entrance, movement path, and safe areas where characters can walk or stand.
2388. Location bible, Varnavata and Lakshagriha (settlement and house environment with a clear interior/exterior layout and story-specific prop staging): Define landmark coordinates so cuts between shots remain spatially consistent.
2389. Location bible, Varnavata and Lakshagriha (settlement and house environment with a clear interior/exterior layout and story-specific prop staging): Define local prop assets and identify which can be shared with other places.
2390. Location bible, Varnavata and Lakshagriha (settlement and house environment with a clear interior/exterior layout and story-specific prop staging): Create an inspection sheet showing the location at final 9:16 crop with a character for scale.
2391. Location bible, Ekachakra (town and household environment suitable for quieter narrative scenes): Create a wide establishing design with a unique silhouette and at least two reusable landmarks.
2392. Location bible, Ekachakra (town and household environment suitable for quieter narrative scenes): Create a medium staging design that can fit a dialogue between two or three characters.
2393. Location bible, Ekachakra (town and household environment suitable for quieter narrative scenes): Create a close staging design for emotional conversation without busy detail behind faces.
2394. Location bible, Ekachakra (town and household environment suitable for quieter narrative scenes): Define the far, middle, ground, and foreground layers and the depth order for each.
2395. Location bible, Ekachakra (town and household environment suitable for quieter narrative scenes): Define the location-specific palette, material treatments, and architectural or landscape motifs.
2396. Location bible, Ekachakra (town and household environment suitable for quieter narrative scenes): Define day, dusk, night, or other time variants only when useful and maintain the same spatial layout.
2397. Location bible, Ekachakra (town and household environment suitable for quieter narrative scenes): Define the main entrance, movement path, and safe areas where characters can walk or stand.
2398. Location bible, Ekachakra (town and household environment suitable for quieter narrative scenes): Define landmark coordinates so cuts between shots remain spatially consistent.
2399. Location bible, Ekachakra (town and household environment suitable for quieter narrative scenes): Define local prop assets and identify which can be shared with other places.
2400. Location bible, Ekachakra (town and household environment suitable for quieter narrative scenes): Create an inspection sheet showing the location at final 9:16 crop with a character for scale.
2401. Location bible, Kamyaka forest (exile forest with camp clearings, trees, paths, and shelters distinct from every other forest): Create a wide establishing design with a unique silhouette and at least two reusable landmarks.
2402. Location bible, Kamyaka forest (exile forest with camp clearings, trees, paths, and shelters distinct from every other forest): Create a medium staging design that can fit a dialogue between two or three characters.
2403. Location bible, Kamyaka forest (exile forest with camp clearings, trees, paths, and shelters distinct from every other forest): Create a close staging design for emotional conversation without busy detail behind faces.
2404. Location bible, Kamyaka forest (exile forest with camp clearings, trees, paths, and shelters distinct from every other forest): Define the far, middle, ground, and foreground layers and the depth order for each.
2405. Location bible, Kamyaka forest (exile forest with camp clearings, trees, paths, and shelters distinct from every other forest): Define the location-specific palette, material treatments, and architectural or landscape motifs.
2406. Location bible, Kamyaka forest (exile forest with camp clearings, trees, paths, and shelters distinct from every other forest): Define day, dusk, night, or other time variants only when useful and maintain the same spatial layout.
2407. Location bible, Kamyaka forest (exile forest with camp clearings, trees, paths, and shelters distinct from every other forest): Define the main entrance, movement path, and safe areas where characters can walk or stand.
2408. Location bible, Kamyaka forest (exile forest with camp clearings, trees, paths, and shelters distinct from every other forest): Define landmark coordinates so cuts between shots remain spatially consistent.
2409. Location bible, Kamyaka forest (exile forest with camp clearings, trees, paths, and shelters distinct from every other forest): Define local prop assets and identify which can be shared with other places.
2410. Location bible, Kamyaka forest (exile forest with camp clearings, trees, paths, and shelters distinct from every other forest): Create an inspection sheet showing the location at final 9:16 crop with a character for scale.
2411. Location bible, Dvaita forest (separate forest and lake environment with its own landmark composition): Create a wide establishing design with a unique silhouette and at least two reusable landmarks.
2412. Location bible, Dvaita forest (separate forest and lake environment with its own landmark composition): Create a medium staging design that can fit a dialogue between two or three characters.
2413. Location bible, Dvaita forest (separate forest and lake environment with its own landmark composition): Create a close staging design for emotional conversation without busy detail behind faces.
2414. Location bible, Dvaita forest (separate forest and lake environment with its own landmark composition): Define the far, middle, ground, and foreground layers and the depth order for each.
2415. Location bible, Dvaita forest (separate forest and lake environment with its own landmark composition): Define the location-specific palette, material treatments, and architectural or landscape motifs.
2416. Location bible, Dvaita forest (separate forest and lake environment with its own landmark composition): Define day, dusk, night, or other time variants only when useful and maintain the same spatial layout.
2417. Location bible, Dvaita forest (separate forest and lake environment with its own landmark composition): Define the main entrance, movement path, and safe areas where characters can walk or stand.
2418. Location bible, Dvaita forest (separate forest and lake environment with its own landmark composition): Define landmark coordinates so cuts between shots remain spatially consistent.
2419. Location bible, Dvaita forest (separate forest and lake environment with its own landmark composition): Define local prop assets and identify which can be shared with other places.
2420. Location bible, Dvaita forest (separate forest and lake environment with its own landmark composition): Create an inspection sheet showing the location at final 9:16 crop with a character for scale.
2421. Location bible, Gandhamadana or Himalayan landscape (mountain scale, rocky paths, distant peaks, and sparse vegetation with controlled depth): Create a wide establishing design with a unique silhouette and at least two reusable landmarks.
2422. Location bible, Gandhamadana or Himalayan landscape (mountain scale, rocky paths, distant peaks, and sparse vegetation with controlled depth): Create a medium staging design that can fit a dialogue between two or three characters.
2423. Location bible, Gandhamadana or Himalayan landscape (mountain scale, rocky paths, distant peaks, and sparse vegetation with controlled depth): Create a close staging design for emotional conversation without busy detail behind faces.
2424. Location bible, Gandhamadana or Himalayan landscape (mountain scale, rocky paths, distant peaks, and sparse vegetation with controlled depth): Define the far, middle, ground, and foreground layers and the depth order for each.
2425. Location bible, Gandhamadana or Himalayan landscape (mountain scale, rocky paths, distant peaks, and sparse vegetation with controlled depth): Define the location-specific palette, material treatments, and architectural or landscape motifs.
2426. Location bible, Gandhamadana or Himalayan landscape (mountain scale, rocky paths, distant peaks, and sparse vegetation with controlled depth): Define day, dusk, night, or other time variants only when useful and maintain the same spatial layout.
2427. Location bible, Gandhamadana or Himalayan landscape (mountain scale, rocky paths, distant peaks, and sparse vegetation with controlled depth): Define the main entrance, movement path, and safe areas where characters can walk or stand.
2428. Location bible, Gandhamadana or Himalayan landscape (mountain scale, rocky paths, distant peaks, and sparse vegetation with controlled depth): Define landmark coordinates so cuts between shots remain spatially consistent.
2429. Location bible, Gandhamadana or Himalayan landscape (mountain scale, rocky paths, distant peaks, and sparse vegetation with controlled depth): Define local prop assets and identify which can be shared with other places.
2430. Location bible, Gandhamadana or Himalayan landscape (mountain scale, rocky paths, distant peaks, and sparse vegetation with controlled depth): Create an inspection sheet showing the location at final 9:16 crop with a character for scale.
2431. Location bible, Ganga riverbank (water edge, steps or natural bank, reeds, distant horizon, and clear character staging areas): Create a wide establishing design with a unique silhouette and at least two reusable landmarks.
2432. Location bible, Ganga riverbank (water edge, steps or natural bank, reeds, distant horizon, and clear character staging areas): Create a medium staging design that can fit a dialogue between two or three characters.
2433. Location bible, Ganga riverbank (water edge, steps or natural bank, reeds, distant horizon, and clear character staging areas): Create a close staging design for emotional conversation without busy detail behind faces.
2434. Location bible, Ganga riverbank (water edge, steps or natural bank, reeds, distant horizon, and clear character staging areas): Define the far, middle, ground, and foreground layers and the depth order for each.
2435. Location bible, Ganga riverbank (water edge, steps or natural bank, reeds, distant horizon, and clear character staging areas): Define the location-specific palette, material treatments, and architectural or landscape motifs.
2436. Location bible, Ganga riverbank (water edge, steps or natural bank, reeds, distant horizon, and clear character staging areas): Define day, dusk, night, or other time variants only when useful and maintain the same spatial layout.
2437. Location bible, Ganga riverbank (water edge, steps or natural bank, reeds, distant horizon, and clear character staging areas): Define the main entrance, movement path, and safe areas where characters can walk or stand.
2438. Location bible, Ganga riverbank (water edge, steps or natural bank, reeds, distant horizon, and clear character staging areas): Define landmark coordinates so cuts between shots remain spatially consistent.
2439. Location bible, Ganga riverbank (water edge, steps or natural bank, reeds, distant horizon, and clear character staging areas): Define local prop assets and identify which can be shared with other places.
2440. Location bible, Ganga riverbank (water edge, steps or natural bank, reeds, distant horizon, and clear character staging areas): Create an inspection sheet showing the location at final 9:16 crop with a character for scale.
2441. Location bible, Yamuna river setting (river landscape with recognisable shoreline, water path, and vegetation distinct from Ganga scenes): Create a wide establishing design with a unique silhouette and at least two reusable landmarks.
2442. Location bible, Yamuna river setting (river landscape with recognisable shoreline, water path, and vegetation distinct from Ganga scenes): Create a medium staging design that can fit a dialogue between two or three characters.
2443. Location bible, Yamuna river setting (river landscape with recognisable shoreline, water path, and vegetation distinct from Ganga scenes): Create a close staging design for emotional conversation without busy detail behind faces.
2444. Location bible, Yamuna river setting (river landscape with recognisable shoreline, water path, and vegetation distinct from Ganga scenes): Define the far, middle, ground, and foreground layers and the depth order for each.
2445. Location bible, Yamuna river setting (river landscape with recognisable shoreline, water path, and vegetation distinct from Ganga scenes): Define the location-specific palette, material treatments, and architectural or landscape motifs.
2446. Location bible, Yamuna river setting (river landscape with recognisable shoreline, water path, and vegetation distinct from Ganga scenes): Define day, dusk, night, or other time variants only when useful and maintain the same spatial layout.
2447. Location bible, Yamuna river setting (river landscape with recognisable shoreline, water path, and vegetation distinct from Ganga scenes): Define the main entrance, movement path, and safe areas where characters can walk or stand.
2448. Location bible, Yamuna river setting (river landscape with recognisable shoreline, water path, and vegetation distinct from Ganga scenes): Define landmark coordinates so cuts between shots remain spatially consistent.
2449. Location bible, Yamuna river setting (river landscape with recognisable shoreline, water path, and vegetation distinct from Ganga scenes): Define local prop assets and identify which can be shared with other places.
2450. Location bible, Yamuna river setting (river landscape with recognisable shoreline, water path, and vegetation distinct from Ganga scenes): Create an inspection sheet showing the location at final 9:16 crop with a character for scale.

## 22. Prop library, object handling, and interaction anchors
Build reusable props that characters can hold, place, receive, draw, or interact with.
2451. For thrones and seats, create a reusable asset family with stable scale and named variants.
2452. For thrones and seats, define front, side, and three-quarter views where the object may be handled.
2453. For thrones and seats, define attachment points or interaction anchors for hands and other props.
2454. For thrones and seats, define a correct front-to-back drawing order when held by a character.
2455. For thrones and seats, define a static version and a small number of meaningful animated states.
2456. For thrones and seats, keep decorative detail legible without introducing unnecessary path complexity.
2457. For thrones and seats, verify proportions beside a human character and a standard environment object.
2458. For thrones and seats, document source-dependent variations and avoid asserting invented details as canonical.
2459. For thrones and seats, include a test that checks clipping and layer order during movement.
2460. For thrones and seats, expose the asset through a reusable registry or component API.
2461. For court pillars, doors, and steps, create a reusable asset family with stable scale and named variants.
2462. For court pillars, doors, and steps, define front, side, and three-quarter views where the object may be handled.
2463. For court pillars, doors, and steps, define attachment points or interaction anchors for hands and other props.
2464. For court pillars, doors, and steps, define a correct front-to-back drawing order when held by a character.
2465. For court pillars, doors, and steps, define a static version and a small number of meaningful animated states.
2466. For court pillars, doors, and steps, keep decorative detail legible without introducing unnecessary path complexity.
2467. For court pillars, doors, and steps, verify proportions beside a human character and a standard environment object.
2468. For court pillars, doors, and steps, document source-dependent variations and avoid asserting invented details as canonical.
2469. For court pillars, doors, and steps, include a test that checks clipping and layer order during movement.
2470. For court pillars, doors, and steps, expose the asset through a reusable registry or component API.
2471. For scrolls, manuscripts, and writing tools, create a reusable asset family with stable scale and named variants.
2472. For scrolls, manuscripts, and writing tools, define front, side, and three-quarter views where the object may be handled.
2473. For scrolls, manuscripts, and writing tools, define attachment points or interaction anchors for hands and other props.
2474. For scrolls, manuscripts, and writing tools, define a correct front-to-back drawing order when held by a character.
2475. For scrolls, manuscripts, and writing tools, define a static version and a small number of meaningful animated states.
2476. For scrolls, manuscripts, and writing tools, keep decorative detail legible without introducing unnecessary path complexity.
2477. For scrolls, manuscripts, and writing tools, verify proportions beside a human character and a standard environment object.
2478. For scrolls, manuscripts, and writing tools, document source-dependent variations and avoid asserting invented details as canonical.
2479. For scrolls, manuscripts, and writing tools, include a test that checks clipping and layer order during movement.
2480. For scrolls, manuscripts, and writing tools, expose the asset through a reusable registry or component API.
2481. For dice, board, and game pieces, create a reusable asset family with stable scale and named variants.
2482. For dice, board, and game pieces, define front, side, and three-quarter views where the object may be handled.
2483. For dice, board, and game pieces, define attachment points or interaction anchors for hands and other props.
2484. For dice, board, and game pieces, define a correct front-to-back drawing order when held by a character.
2485. For dice, board, and game pieces, define a static version and a small number of meaningful animated states.
2486. For dice, board, and game pieces, keep decorative detail legible without introducing unnecessary path complexity.
2487. For dice, board, and game pieces, verify proportions beside a human character and a standard environment object.
2488. For dice, board, and game pieces, document source-dependent variations and avoid asserting invented details as canonical.
2489. For dice, board, and game pieces, include a test that checks clipping and layer order during movement.
2490. For dice, board, and game pieces, expose the asset through a reusable registry or component API.
2491. For bows, arrows, quivers, and bowstrings, create a reusable asset family with stable scale and named variants.
2492. For bows, arrows, quivers, and bowstrings, define front, side, and three-quarter views where the object may be handled.
2493. For bows, arrows, quivers, and bowstrings, define attachment points or interaction anchors for hands and other props.
2494. For bows, arrows, quivers, and bowstrings, define a correct front-to-back drawing order when held by a character.
2495. For bows, arrows, quivers, and bowstrings, define a static version and a small number of meaningful animated states.
2496. For bows, arrows, quivers, and bowstrings, keep decorative detail legible without introducing unnecessary path complexity.
2497. For bows, arrows, quivers, and bowstrings, verify proportions beside a human character and a standard environment object.
2498. For bows, arrows, quivers, and bowstrings, document source-dependent variations and avoid asserting invented details as canonical.
2499. For bows, arrows, quivers, and bowstrings, include a test that checks clipping and layer order during movement.
2500. For bows, arrows, quivers, and bowstrings, expose the asset through a reusable registry or component API.
2501. For maces, swords, spears, shields, and standards, create a reusable asset family with stable scale and named variants.
2502. For maces, swords, spears, shields, and standards, define front, side, and three-quarter views where the object may be handled.
2503. For maces, swords, spears, shields, and standards, define attachment points or interaction anchors for hands and other props.
2504. For maces, swords, spears, shields, and standards, define a correct front-to-back drawing order when held by a character.
2505. For maces, swords, spears, shields, and standards, define a static version and a small number of meaningful animated states.
2506. For maces, swords, spears, shields, and standards, keep decorative detail legible without introducing unnecessary path complexity.
2507. For maces, swords, spears, shields, and standards, verify proportions beside a human character and a standard environment object.
2508. For maces, swords, spears, shields, and standards, document source-dependent variations and avoid asserting invented details as canonical.
2509. For maces, swords, spears, shields, and standards, include a test that checks clipping and layer order during movement.
2510. For maces, swords, spears, shields, and standards, expose the asset through a reusable registry or component API.
2511. For conch shells, ritual vessels, and lamps, create a reusable asset family with stable scale and named variants.
2512. For conch shells, ritual vessels, and lamps, define front, side, and three-quarter views where the object may be handled.
2513. For conch shells, ritual vessels, and lamps, define attachment points or interaction anchors for hands and other props.
2514. For conch shells, ritual vessels, and lamps, define a correct front-to-back drawing order when held by a character.
2515. For conch shells, ritual vessels, and lamps, define a static version and a small number of meaningful animated states.
2516. For conch shells, ritual vessels, and lamps, keep decorative detail legible without introducing unnecessary path complexity.
2517. For conch shells, ritual vessels, and lamps, verify proportions beside a human character and a standard environment object.
2518. For conch shells, ritual vessels, and lamps, document source-dependent variations and avoid asserting invented details as canonical.
2519. For conch shells, ritual vessels, and lamps, include a test that checks clipping and layer order during movement.
2520. For conch shells, ritual vessels, and lamps, expose the asset through a reusable registry or component API.
2521. For tents, camp tools, and battlefield supplies, create a reusable asset family with stable scale and named variants.
2522. For tents, camp tools, and battlefield supplies, define front, side, and three-quarter views where the object may be handled.
2523. For tents, camp tools, and battlefield supplies, define attachment points or interaction anchors for hands and other props.
2524. For tents, camp tools, and battlefield supplies, define a correct front-to-back drawing order when held by a character.
2525. For tents, camp tools, and battlefield supplies, define a static version and a small number of meaningful animated states.
2526. For tents, camp tools, and battlefield supplies, keep decorative detail legible without introducing unnecessary path complexity.
2527. For tents, camp tools, and battlefield supplies, verify proportions beside a human character and a standard environment object.
2528. For tents, camp tools, and battlefield supplies, document source-dependent variations and avoid asserting invented details as canonical.
2529. For tents, camp tools, and battlefield supplies, include a test that checks clipping and layer order during movement.
2530. For tents, camp tools, and battlefield supplies, expose the asset through a reusable registry or component API.

## 23. Camera language, framing, and cinematic composition
Use a deliberate visual language: establish, reveal, react, move, and emphasise without random zooming.
2531. For the extreme wide establishing shot, define focal point, camera bounds, character scale, and safe crop.
2532. For the extreme wide establishing shot, define a default position that keeps the main action inside the vertical frame.
2533. For the extreme wide establishing shot, keep the caption zone clear and do not hide important hands or props.
2534. For the extreme wide establishing shot, define a controlled camera move or a deliberate static composition.
2535. For the extreme wide establishing shot, define how background layers respond to camera movement.
2536. For the extreme wide establishing shot, test the framing with two, three, and multiple characters as appropriate.
2537. For the extreme wide establishing shot, inspect headroom, footroom, weapon clearance, and edge clipping.
2538. For the extreme wide establishing shot, provide a reusable camera preset for scene authors.
2539. For the extreme wide establishing shot, ensure no sudden camera jump occurs when the shot begins or ends.
2540. For the extreme wide establishing shot, create a still-frame QA case at the final output size.
2541. For the wide group composition, define focal point, camera bounds, character scale, and safe crop.
2542. For the wide group composition, define a default position that keeps the main action inside the vertical frame.
2543. For the wide group composition, keep the caption zone clear and do not hide important hands or props.
2544. For the wide group composition, define a controlled camera move or a deliberate static composition.
2545. For the wide group composition, define how background layers respond to camera movement.
2546. For the wide group composition, test the framing with two, three, and multiple characters as appropriate.
2547. For the wide group composition, inspect headroom, footroom, weapon clearance, and edge clipping.
2548. For the wide group composition, provide a reusable camera preset for scene authors.
2549. For the wide group composition, ensure no sudden camera jump occurs when the shot begins or ends.
2550. For the wide group composition, create a still-frame QA case at the final output size.
2551. For the medium two-character dialogue, define focal point, camera bounds, character scale, and safe crop.
2552. For the medium two-character dialogue, define a default position that keeps the main action inside the vertical frame.
2553. For the medium two-character dialogue, keep the caption zone clear and do not hide important hands or props.
2554. For the medium two-character dialogue, define a controlled camera move or a deliberate static composition.
2555. For the medium two-character dialogue, define how background layers respond to camera movement.
2556. For the medium two-character dialogue, test the framing with two, three, and multiple characters as appropriate.
2557. For the medium two-character dialogue, inspect headroom, footroom, weapon clearance, and edge clipping.
2558. For the medium two-character dialogue, provide a reusable camera preset for scene authors.
2559. For the medium two-character dialogue, ensure no sudden camera jump occurs when the shot begins or ends.
2560. For the medium two-character dialogue, create a still-frame QA case at the final output size.
2561. For the medium single-character performance, define focal point, camera bounds, character scale, and safe crop.
2562. For the medium single-character performance, define a default position that keeps the main action inside the vertical frame.
2563. For the medium single-character performance, keep the caption zone clear and do not hide important hands or props.
2564. For the medium single-character performance, define a controlled camera move or a deliberate static composition.
2565. For the medium single-character performance, define how background layers respond to camera movement.
2566. For the medium single-character performance, test the framing with two, three, and multiple characters as appropriate.
2567. For the medium single-character performance, inspect headroom, footroom, weapon clearance, and edge clipping.
2568. For the medium single-character performance, provide a reusable camera preset for scene authors.
2569. For the medium single-character performance, ensure no sudden camera jump occurs when the shot begins or ends.
2570. For the medium single-character performance, create a still-frame QA case at the final output size.
2571. For the close-up emotional reaction, define focal point, camera bounds, character scale, and safe crop.
2572. For the close-up emotional reaction, define a default position that keeps the main action inside the vertical frame.
2573. For the close-up emotional reaction, keep the caption zone clear and do not hide important hands or props.
2574. For the close-up emotional reaction, define a controlled camera move or a deliberate static composition.
2575. For the close-up emotional reaction, define how background layers respond to camera movement.
2576. For the close-up emotional reaction, test the framing with two, three, and multiple characters as appropriate.
2577. For the close-up emotional reaction, inspect headroom, footroom, weapon clearance, and edge clipping.
2578. For the close-up emotional reaction, provide a reusable camera preset for scene authors.
2579. For the close-up emotional reaction, ensure no sudden camera jump occurs when the shot begins or ends.
2580. For the close-up emotional reaction, create a still-frame QA case at the final output size.
2581. For the extreme close-up of hand or object, define focal point, camera bounds, character scale, and safe crop.
2582. For the extreme close-up of hand or object, define a default position that keeps the main action inside the vertical frame.
2583. For the extreme close-up of hand or object, keep the caption zone clear and do not hide important hands or props.
2584. For the extreme close-up of hand or object, define a controlled camera move or a deliberate static composition.
2585. For the extreme close-up of hand or object, define how background layers respond to camera movement.
2586. For the extreme close-up of hand or object, test the framing with two, three, and multiple characters as appropriate.
2587. For the extreme close-up of hand or object, inspect headroom, footroom, weapon clearance, and edge clipping.
2588. For the extreme close-up of hand or object, provide a reusable camera preset for scene authors.
2589. For the extreme close-up of hand or object, ensure no sudden camera jump occurs when the shot begins or ends.
2590. For the extreme close-up of hand or object, create a still-frame QA case at the final output size.
2591. For the low-angle authority or scale shot, define focal point, camera bounds, character scale, and safe crop.
2592. For the low-angle authority or scale shot, define a default position that keeps the main action inside the vertical frame.
2593. For the low-angle authority or scale shot, keep the caption zone clear and do not hide important hands or props.
2594. For the low-angle authority or scale shot, define a controlled camera move or a deliberate static composition.
2595. For the low-angle authority or scale shot, define how background layers respond to camera movement.
2596. For the low-angle authority or scale shot, test the framing with two, three, and multiple characters as appropriate.
2597. For the low-angle authority or scale shot, inspect headroom, footroom, weapon clearance, and edge clipping.
2598. For the low-angle authority or scale shot, provide a reusable camera preset for scene authors.
2599. For the low-angle authority or scale shot, ensure no sudden camera jump occurs when the shot begins or ends.
2600. For the low-angle authority or scale shot, create a still-frame QA case at the final output size.
2601. For the high-angle formation or environment shot, define focal point, camera bounds, character scale, and safe crop.
2602. For the high-angle formation or environment shot, define a default position that keeps the main action inside the vertical frame.
2603. For the high-angle formation or environment shot, keep the caption zone clear and do not hide important hands or props.
2604. For the high-angle formation or environment shot, define a controlled camera move or a deliberate static composition.
2605. For the high-angle formation or environment shot, define how background layers respond to camera movement.
2606. For the high-angle formation or environment shot, test the framing with two, three, and multiple characters as appropriate.
2607. For the high-angle formation or environment shot, inspect headroom, footroom, weapon clearance, and edge clipping.
2608. For the high-angle formation or environment shot, provide a reusable camera preset for scene authors.
2609. For the high-angle formation or environment shot, ensure no sudden camera jump occurs when the shot begins or ends.
2610. For the high-angle formation or environment shot, create a still-frame QA case at the final output size.

## 24. Scene cuts, transitions, and continuity editing
Make scene changes feel professionally edited. Do not decorate every cut with an effect.
2611. For the hard cut on narration pause, define the incoming and outgoing composition so the edit feels intentional.
2612. For the hard cut on narration pause, preserve screen direction unless a motivated change is established.
2613. For the hard cut on narration pause, check that character identity, costume variant, prop state, and location remain continuous.
2614. For the hard cut on narration pause, align the cut with a real narration pause or meaningful speech beat.
2615. For the hard cut on narration pause, avoid a transition effect that competes with the story or slows rendering.
2616. For the hard cut on narration pause, ensure the outgoing and incoming frames do not expose a blank SVG or composition gap.
2617. For the hard cut on narration pause, verify caption timing and scene-tag timing across the boundary.
2618. For the hard cut on narration pause, include a contact sheet with frames immediately before and after the edit.
2619. For the hard cut on narration pause, provide a reusable helper or documented manual staging recipe.
2620. For the hard cut on narration pause, ensure the camera and character movement remain deterministic.
2621. For the match cut on movement direction, define the incoming and outgoing composition so the edit feels intentional.
2622. For the match cut on movement direction, preserve screen direction unless a motivated change is established.
2623. For the match cut on movement direction, check that character identity, costume variant, prop state, and location remain continuous.
2624. For the match cut on movement direction, align the cut with a real narration pause or meaningful speech beat.
2625. For the match cut on movement direction, avoid a transition effect that competes with the story or slows rendering.
2626. For the match cut on movement direction, ensure the outgoing and incoming frames do not expose a blank SVG or composition gap.
2627. For the match cut on movement direction, verify caption timing and scene-tag timing across the boundary.
2628. For the match cut on movement direction, include a contact sheet with frames immediately before and after the edit.
2629. For the match cut on movement direction, provide a reusable helper or documented manual staging recipe.
2630. For the match cut on movement direction, ensure the camera and character movement remain deterministic.
2631. For the cut on a character reaction, define the incoming and outgoing composition so the edit feels intentional.
2632. For the cut on a character reaction, preserve screen direction unless a motivated change is established.
2633. For the cut on a character reaction, check that character identity, costume variant, prop state, and location remain continuous.
2634. For the cut on a character reaction, align the cut with a real narration pause or meaningful speech beat.
2635. For the cut on a character reaction, avoid a transition effect that competes with the story or slows rendering.
2636. For the cut on a character reaction, ensure the outgoing and incoming frames do not expose a blank SVG or composition gap.
2637. For the cut on a character reaction, verify caption timing and scene-tag timing across the boundary.
2638. For the cut on a character reaction, include a contact sheet with frames immediately before and after the edit.
2639. For the cut on a character reaction, provide a reusable helper or documented manual staging recipe.
2640. For the cut on a character reaction, ensure the camera and character movement remain deterministic.
2641. For the cut from wide to close, define the incoming and outgoing composition so the edit feels intentional.
2642. For the cut from wide to close, preserve screen direction unless a motivated change is established.
2643. For the cut from wide to close, check that character identity, costume variant, prop state, and location remain continuous.
2644. For the cut from wide to close, align the cut with a real narration pause or meaningful speech beat.
2645. For the cut from wide to close, avoid a transition effect that competes with the story or slows rendering.
2646. For the cut from wide to close, ensure the outgoing and incoming frames do not expose a blank SVG or composition gap.
2647. For the cut from wide to close, verify caption timing and scene-tag timing across the boundary.
2648. For the cut from wide to close, include a contact sheet with frames immediately before and after the edit.
2649. For the cut from wide to close, provide a reusable helper or documented manual staging recipe.
2650. For the cut from wide to close, ensure the camera and character movement remain deterministic.
2651. For the cut from a prop detail to a character, define the incoming and outgoing composition so the edit feels intentional.
2652. For the cut from a prop detail to a character, preserve screen direction unless a motivated change is established.
2653. For the cut from a prop detail to a character, check that character identity, costume variant, prop state, and location remain continuous.
2654. For the cut from a prop detail to a character, align the cut with a real narration pause or meaningful speech beat.
2655. For the cut from a prop detail to a character, avoid a transition effect that competes with the story or slows rendering.
2656. For the cut from a prop detail to a character, ensure the outgoing and incoming frames do not expose a blank SVG or composition gap.
2657. For the cut from a prop detail to a character, verify caption timing and scene-tag timing across the boundary.
2658. For the cut from a prop detail to a character, include a contact sheet with frames immediately before and after the edit.
2659. For the cut from a prop detail to a character, provide a reusable helper or documented manual staging recipe.
2660. For the cut from a prop detail to a character, ensure the camera and character movement remain deterministic.
2661. For the location reveal transition, define the incoming and outgoing composition so the edit feels intentional.
2662. For the location reveal transition, preserve screen direction unless a motivated change is established.
2663. For the location reveal transition, check that character identity, costume variant, prop state, and location remain continuous.
2664. For the location reveal transition, align the cut with a real narration pause or meaningful speech beat.
2665. For the location reveal transition, avoid a transition effect that competes with the story or slows rendering.
2666. For the location reveal transition, ensure the outgoing and incoming frames do not expose a blank SVG or composition gap.
2667. For the location reveal transition, verify caption timing and scene-tag timing across the boundary.
2668. For the location reveal transition, include a contact sheet with frames immediately before and after the edit.
2669. For the location reveal transition, provide a reusable helper or documented manual staging recipe.
2670. For the location reveal transition, ensure the camera and character movement remain deterministic.
2671. For the time passage transition, define the incoming and outgoing composition so the edit feels intentional.
2672. For the time passage transition, preserve screen direction unless a motivated change is established.
2673. For the time passage transition, check that character identity, costume variant, prop state, and location remain continuous.
2674. For the time passage transition, align the cut with a real narration pause or meaningful speech beat.
2675. For the time passage transition, avoid a transition effect that competes with the story or slows rendering.
2676. For the time passage transition, ensure the outgoing and incoming frames do not expose a blank SVG or composition gap.
2677. For the time passage transition, verify caption timing and scene-tag timing across the boundary.
2678. For the time passage transition, include a contact sheet with frames immediately before and after the edit.
2679. For the time passage transition, provide a reusable helper or documented manual staging recipe.
2680. For the time passage transition, ensure the camera and character movement remain deterministic.
2681. For the memory or flashback transition, define the incoming and outgoing composition so the edit feels intentional.
2682. For the memory or flashback transition, preserve screen direction unless a motivated change is established.
2683. For the memory or flashback transition, check that character identity, costume variant, prop state, and location remain continuous.
2684. For the memory or flashback transition, align the cut with a real narration pause or meaningful speech beat.
2685. For the memory or flashback transition, avoid a transition effect that competes with the story or slows rendering.
2686. For the memory or flashback transition, ensure the outgoing and incoming frames do not expose a blank SVG or composition gap.
2687. For the memory or flashback transition, verify caption timing and scene-tag timing across the boundary.
2688. For the memory or flashback transition, include a contact sheet with frames immediately before and after the edit.
2689. For the memory or flashback transition, provide a reusable helper or documented manual staging recipe.
2690. For the memory or flashback transition, ensure the camera and character movement remain deterministic.

## 25. Narrative scene planning and visual storytelling
Translate the supplied narration into specific visual beats. The scene plan must not create new story facts.
2691. For arrival or location establishment, select the minimum composition needed to communicate the narrated event clearly.
2692. For arrival or location establishment, identify the focal character and the most important prop or environment feature.
2693. For arrival or location establishment, choose a shot size and acting pose that supports the emotional beat.
2694. For arrival or location establishment, keep all visible characters consistent with the narrated chronology.
2695. For arrival or location establishment, place movement on meaningful words or pauses rather than animating constantly.
2696. For arrival or location establishment, create a clear opening image and a clear ending image for the scene.
2697. For arrival or location establishment, maintain one primary visual idea rather than overcrowding the scene.
2698. For arrival or location establishment, use props, setting, and body language to show the idea without adding text.
2699. For arrival or location establishment, ensure the scene has a visual continuity link to its predecessor and successor.
2700. For arrival or location establishment, inspect whether the scene makes sense with audio muted and captions hidden.
2701. For character introduction, select the minimum composition needed to communicate the narrated event clearly.
2702. For character introduction, identify the focal character and the most important prop or environment feature.
2703. For character introduction, choose a shot size and acting pose that supports the emotional beat.
2704. For character introduction, keep all visible characters consistent with the narrated chronology.
2705. For character introduction, place movement on meaningful words or pauses rather than animating constantly.
2706. For character introduction, create a clear opening image and a clear ending image for the scene.
2707. For character introduction, maintain one primary visual idea rather than overcrowding the scene.
2708. For character introduction, use props, setting, and body language to show the idea without adding text.
2709. For character introduction, ensure the scene has a visual continuity link to its predecessor and successor.
2710. For character introduction, inspect whether the scene makes sense with audio muted and captions hidden.
2711. For dialogue or counsel, select the minimum composition needed to communicate the narrated event clearly.
2712. For dialogue or counsel, identify the focal character and the most important prop or environment feature.
2713. For dialogue or counsel, choose a shot size and acting pose that supports the emotional beat.
2714. For dialogue or counsel, keep all visible characters consistent with the narrated chronology.
2715. For dialogue or counsel, place movement on meaningful words or pauses rather than animating constantly.
2716. For dialogue or counsel, create a clear opening image and a clear ending image for the scene.
2717. For dialogue or counsel, maintain one primary visual idea rather than overcrowding the scene.
2718. For dialogue or counsel, use props, setting, and body language to show the idea without adding text.
2719. For dialogue or counsel, ensure the scene has a visual continuity link to its predecessor and successor.
2720. For dialogue or counsel, inspect whether the scene makes sense with audio muted and captions hidden.
2721. For vow, decision, or revelation, select the minimum composition needed to communicate the narrated event clearly.
2722. For vow, decision, or revelation, identify the focal character and the most important prop or environment feature.
2723. For vow, decision, or revelation, choose a shot size and acting pose that supports the emotional beat.
2724. For vow, decision, or revelation, keep all visible characters consistent with the narrated chronology.
2725. For vow, decision, or revelation, place movement on meaningful words or pauses rather than animating constantly.
2726. For vow, decision, or revelation, create a clear opening image and a clear ending image for the scene.
2727. For vow, decision, or revelation, maintain one primary visual idea rather than overcrowding the scene.
2728. For vow, decision, or revelation, use props, setting, and body language to show the idea without adding text.
2729. For vow, decision, or revelation, ensure the scene has a visual continuity link to its predecessor and successor.
2730. For vow, decision, or revelation, inspect whether the scene makes sense with audio muted and captions hidden.
2731. For emotional reaction, select the minimum composition needed to communicate the narrated event clearly.
2732. For emotional reaction, identify the focal character and the most important prop or environment feature.
2733. For emotional reaction, choose a shot size and acting pose that supports the emotional beat.
2734. For emotional reaction, keep all visible characters consistent with the narrated chronology.
2735. For emotional reaction, place movement on meaningful words or pauses rather than animating constantly.
2736. For emotional reaction, create a clear opening image and a clear ending image for the scene.
2737. For emotional reaction, maintain one primary visual idea rather than overcrowding the scene.
2738. For emotional reaction, use props, setting, and body language to show the idea without adding text.
2739. For emotional reaction, ensure the scene has a visual continuity link to its predecessor and successor.
2740. For emotional reaction, inspect whether the scene makes sense with audio muted and captions hidden.
2741. For battle or physical confrontation, select the minimum composition needed to communicate the narrated event clearly.
2742. For battle or physical confrontation, identify the focal character and the most important prop or environment feature.
2743. For battle or physical confrontation, choose a shot size and acting pose that supports the emotional beat.
2744. For battle or physical confrontation, keep all visible characters consistent with the narrated chronology.
2745. For battle or physical confrontation, place movement on meaningful words or pauses rather than animating constantly.
2746. For battle or physical confrontation, create a clear opening image and a clear ending image for the scene.
2747. For battle or physical confrontation, maintain one primary visual idea rather than overcrowding the scene.
2748. For battle or physical confrontation, use props, setting, and body language to show the idea without adding text.
2749. For battle or physical confrontation, ensure the scene has a visual continuity link to its predecessor and successor.
2750. For battle or physical confrontation, inspect whether the scene makes sense with audio muted and captions hidden.

## 26. Audio, SRT captions, speaker identity, and sync preservation
Preserve the video builder’s core input workflow. Visual upgrades must not damage narration accuracy.
2751. For caption wording, preserve the existing data contract unless a backwards-compatible improvement is required.
2752. For caption wording, validate timing against the supplied MP3 and SRT rather than visual guesswork.
2753. For caption wording, keep the final output aligned to the voice duration and established ending hold.
2754. For caption wording, test the result with the actual language and script in the supplied SRT.
2755. For caption wording, document any changes in the skill instructions and render checklist.
2756. For caption wording, ensure Mahabharata visual mode does not assume the narration language is Hindi or Sanskrit.
2757. For caption wording, avoid overlays that hide character faces, hands, or essential scene information.
2758. For caption wording, render a test with both dialogue and non-dialogue narration.
2759. For caption wording, verify all timestamps remain deterministic after scene cuts are adjusted.
2760. For caption wording, provide a clear fallback if the speaker identity is unknown.
2761. For caption timing, preserve the existing data contract unless a backwards-compatible improvement is required.
2762. For caption timing, validate timing against the supplied MP3 and SRT rather than visual guesswork.
2763. For caption timing, keep the final output aligned to the voice duration and established ending hold.
2764. For caption timing, test the result with the actual language and script in the supplied SRT.
2765. For caption timing, document any changes in the skill instructions and render checklist.
2766. For caption timing, ensure Mahabharata visual mode does not assume the narration language is Hindi or Sanskrit.
2767. For caption timing, avoid overlays that hide character faces, hands, or essential scene information.
2768. For caption timing, render a test with both dialogue and non-dialogue narration.
2769. For caption timing, verify all timestamps remain deterministic after scene cuts are adjusted.
2770. For caption timing, provide a clear fallback if the speaker identity is unknown.
2771. For speaker mapping, preserve the existing data contract unless a backwards-compatible improvement is required.
2772. For speaker mapping, validate timing against the supplied MP3 and SRT rather than visual guesswork.
2773. For speaker mapping, keep the final output aligned to the voice duration and established ending hold.
2774. For speaker mapping, test the result with the actual language and script in the supplied SRT.
2775. For speaker mapping, document any changes in the skill instructions and render checklist.
2776. For speaker mapping, ensure Mahabharata visual mode does not assume the narration language is Hindi or Sanskrit.
2777. For speaker mapping, avoid overlays that hide character faces, hands, or essential scene information.
2778. For speaker mapping, render a test with both dialogue and non-dialogue narration.
2779. For speaker mapping, verify all timestamps remain deterministic after scene cuts are adjusted.
2780. For speaker mapping, provide a clear fallback if the speaker identity is unknown.
2781. For lip-sync and mouth movement, preserve the existing data contract unless a backwards-compatible improvement is required.
2782. For lip-sync and mouth movement, validate timing against the supplied MP3 and SRT rather than visual guesswork.
2783. For lip-sync and mouth movement, keep the final output aligned to the voice duration and established ending hold.
2784. For lip-sync and mouth movement, test the result with the actual language and script in the supplied SRT.
2785. For lip-sync and mouth movement, document any changes in the skill instructions and render checklist.
2786. For lip-sync and mouth movement, ensure Mahabharata visual mode does not assume the narration language is Hindi or Sanskrit.
2787. For lip-sync and mouth movement, avoid overlays that hide character faces, hands, or essential scene information.
2788. For lip-sync and mouth movement, render a test with both dialogue and non-dialogue narration.
2789. For lip-sync and mouth movement, verify all timestamps remain deterministic after scene cuts are adjusted.
2790. For lip-sync and mouth movement, provide a clear fallback if the speaker identity is unknown.
2791. For SFX and ambient audio, preserve the existing data contract unless a backwards-compatible improvement is required.
2792. For SFX and ambient audio, validate timing against the supplied MP3 and SRT rather than visual guesswork.
2793. For SFX and ambient audio, keep the final output aligned to the voice duration and established ending hold.
2794. For SFX and ambient audio, test the result with the actual language and script in the supplied SRT.
2795. For SFX and ambient audio, document any changes in the skill instructions and render checklist.
2796. For SFX and ambient audio, ensure Mahabharata visual mode does not assume the narration language is Hindi or Sanskrit.
2797. For SFX and ambient audio, avoid overlays that hide character faces, hands, or essential scene information.
2798. For SFX and ambient audio, render a test with both dialogue and non-dialogue narration.
2799. For SFX and ambient audio, verify all timestamps remain deterministic after scene cuts are adjusted.
2800. For SFX and ambient audio, provide a clear fallback if the speaker identity is unknown.

## 27. Fast rendering, performance budgets, and deterministic output
The goal is a great-looking video that renders reliably on the available machine. Avoid expensive effects by default.
2801. Measure render cost associated with SVG path count on a representative scene before and after the refactor.
2802. Set a practical budget for SVG path count and document how the budget is checked.
2803. Provide a lower-detail fallback for SVG path count in distant or wide shots.
2804. Keep SVG path count deterministic and avoid recomputing static values every frame.
2805. Profile a worst-case test scene that uses SVG path count heavily.
2806. Keep visual quality while optimising SVG path count; do not remove all detail as the first solution.
2807. Document any trade-off between visual fidelity and the render time of SVG path count.
2808. Check that SVG path count does not increase memory use enough to destabilise Remotion rendering.
2809. Check that SVG path count behaves correctly when render concurrency is reduced.
2810. Add a simple regression metric or test for SVG path count where feasible.
2811. Measure render cost associated with animated transforms on a representative scene before and after the refactor.
2812. Set a practical budget for animated transforms and document how the budget is checked.
2813. Provide a lower-detail fallback for animated transforms in distant or wide shots.
2814. Keep animated transforms deterministic and avoid recomputing static values every frame.
2815. Profile a worst-case test scene that uses animated transforms heavily.
2816. Keep visual quality while optimising animated transforms; do not remove all detail as the first solution.
2817. Document any trade-off between visual fidelity and the render time of animated transforms.
2818. Check that animated transforms does not increase memory use enough to destabilise Remotion rendering.
2819. Check that animated transforms behaves correctly when render concurrency is reduced.
2820. Add a simple regression metric or test for animated transforms where feasible.
2821. Measure render cost associated with crowd and army figures on a representative scene before and after the refactor.
2822. Set a practical budget for crowd and army figures and document how the budget is checked.
2823. Provide a lower-detail fallback for crowd and army figures in distant or wide shots.
2824. Keep crowd and army figures deterministic and avoid recomputing static values every frame.
2825. Profile a worst-case test scene that uses crowd and army figures heavily.
2826. Keep visual quality while optimising crowd and army figures; do not remove all detail as the first solution.
2827. Document any trade-off between visual fidelity and the render time of crowd and army figures.
2828. Check that crowd and army figures does not increase memory use enough to destabilise Remotion rendering.
2829. Check that crowd and army figures behaves correctly when render concurrency is reduced.
2830. Add a simple regression metric or test for crowd and army figures where feasible.
2831. Measure render cost associated with environment layer count on a representative scene before and after the refactor.
2832. Set a practical budget for environment layer count and document how the budget is checked.
2833. Provide a lower-detail fallback for environment layer count in distant or wide shots.
2834. Keep environment layer count deterministic and avoid recomputing static values every frame.
2835. Profile a worst-case test scene that uses environment layer count heavily.
2836. Keep visual quality while optimising environment layer count; do not remove all detail as the first solution.
2837. Document any trade-off between visual fidelity and the render time of environment layer count.
2838. Check that environment layer count does not increase memory use enough to destabilise Remotion rendering.
2839. Check that environment layer count behaves correctly when render concurrency is reduced.
2840. Add a simple regression metric or test for environment layer count where feasible.
2841. Measure render cost associated with filters and gradients on a representative scene before and after the refactor.
2842. Set a practical budget for filters and gradients and document how the budget is checked.
2843. Provide a lower-detail fallback for filters and gradients in distant or wide shots.
2844. Keep filters and gradients deterministic and avoid recomputing static values every frame.
2845. Profile a worst-case test scene that uses filters and gradients heavily.
2846. Keep visual quality while optimising filters and gradients; do not remove all detail as the first solution.
2847. Document any trade-off between visual fidelity and the render time of filters and gradients.
2848. Check that filters and gradients does not increase memory use enough to destabilise Remotion rendering.
2849. Check that filters and gradients behaves correctly when render concurrency is reduced.
2850. Add a simple regression metric or test for filters and gradients where feasible.
2851. Measure render cost associated with asset duplication on a representative scene before and after the refactor.
2852. Set a practical budget for asset duplication and document how the budget is checked.
2853. Provide a lower-detail fallback for asset duplication in distant or wide shots.
2854. Keep asset duplication deterministic and avoid recomputing static values every frame.
2855. Profile a worst-case test scene that uses asset duplication heavily.
2856. Keep visual quality while optimising asset duplication; do not remove all detail as the first solution.
2857. Document any trade-off between visual fidelity and the render time of asset duplication.
2858. Check that asset duplication does not increase memory use enough to destabilise Remotion rendering.
2859. Check that asset duplication behaves correctly when render concurrency is reduced.
2860. Add a simple regression metric or test for asset duplication where feasible.

## 28. Code architecture, typed APIs, and scene-authoring interfaces
Scene creators should compose reusable systems rather than manually author every SVG body part.
2861. Create a clear module boundary for character registry and schemas with a documented public API.
2862. Add typed data contracts for character registry and schemas and avoid loosely typed scene-wide objects.
2863. Add a small isolated test fixture for character registry and schemas.
2864. Ensure character registry and schemas can be extended without importing episode-specific scene code.
2865. Document how future contributors add a feature to character registry and schemas without breaking existing presets.
2866. Keep all frame-dependent values derived from the Remotion frame and composition FPS.
2867. Keep stable IDs and prevent duplicate registrations in character registry and schemas.
2868. Keep a sensible fallback behaviour for optional values in character registry and schemas.
2869. Run TypeScript validation after editing character registry and schemas.
2870. Add at least one visual regression or rendered example for character registry and schemas.
2871. Create a clear module boundary for rig and view renderer with a documented public API.
2872. Add typed data contracts for rig and view renderer and avoid loosely typed scene-wide objects.
2873. Add a small isolated test fixture for rig and view renderer.
2874. Ensure rig and view renderer can be extended without importing episode-specific scene code.
2875. Document how future contributors add a feature to rig and view renderer without breaking existing presets.
2876. Keep all frame-dependent values derived from the Remotion frame and composition FPS.
2877. Keep stable IDs and prevent duplicate registrations in rig and view renderer.
2878. Keep a sensible fallback behaviour for optional values in rig and view renderer.
2879. Run TypeScript validation after editing rig and view renderer.
2880. Add at least one visual regression or rendered example for rig and view renderer.
2881. Create a clear module boundary for gait, action, and gesture engine with a documented public API.
2882. Add typed data contracts for gait, action, and gesture engine and avoid loosely typed scene-wide objects.
2883. Add a small isolated test fixture for gait, action, and gesture engine.
2884. Ensure gait, action, and gesture engine can be extended without importing episode-specific scene code.
2885. Document how future contributors add a feature to gait, action, and gesture engine without breaking existing presets.
2886. Keep all frame-dependent values derived from the Remotion frame and composition FPS.
2887. Keep stable IDs and prevent duplicate registrations in gait, action, and gesture engine.
2888. Keep a sensible fallback behaviour for optional values in gait, action, and gesture engine.
2889. Run TypeScript validation after editing gait, action, and gesture engine.
2890. Add at least one visual regression or rendered example for gait, action, and gesture engine.
2891. Create a clear module boundary for environment and prop registry with a documented public API.
2892. Add typed data contracts for environment and prop registry and avoid loosely typed scene-wide objects.
2893. Add a small isolated test fixture for environment and prop registry.
2894. Ensure environment and prop registry can be extended without importing episode-specific scene code.
2895. Document how future contributors add a feature to environment and prop registry without breaking existing presets.
2896. Keep all frame-dependent values derived from the Remotion frame and composition FPS.
2897. Keep stable IDs and prevent duplicate registrations in environment and prop registry.
2898. Keep a sensible fallback behaviour for optional values in environment and prop registry.
2899. Run TypeScript validation after editing environment and prop registry.
2900. Add at least one visual regression or rendered example for environment and prop registry.
2901. Create a clear module boundary for scene, camera, and transition layer with a documented public API.
2902. Add typed data contracts for scene, camera, and transition layer and avoid loosely typed scene-wide objects.
2903. Add a small isolated test fixture for scene, camera, and transition layer.
2904. Ensure scene, camera, and transition layer can be extended without importing episode-specific scene code.
2905. Document how future contributors add a feature to scene, camera, and transition layer without breaking existing presets.
2906. Keep all frame-dependent values derived from the Remotion frame and composition FPS.
2907. Keep stable IDs and prevent duplicate registrations in scene, camera, and transition layer.
2908. Keep a sensible fallback behaviour for optional values in scene, camera, and transition layer.
2909. Run TypeScript validation after editing scene, camera, and transition layer.
2910. Add at least one visual regression or rendered example for scene, camera, and transition layer.

## 29. Visual QA, regression testing, and rendered acceptance evidence
A type-check is necessary but not sufficient. Actual images and video frames must be inspected.
2911. Create a reproducible test fixture for character sheet and turnaround using real production components.
2912. Render all key frames for character sheet and turnaround at the composition frame rate.
2913. Create a contact sheet for character sheet and turnaround and inspect it visually rather than relying only on code output.
2914. Check anatomy, pivots, overlap, attachment points, and silhouette for character sheet and turnaround.
2915. Check camera crop, caption safety, and vertical composition for character sheet and turnaround.
2916. Check that the output of character sheet and turnaround is deterministic across two renders of the same frames.
2917. Write down defects found in character sheet and turnaround and fix the defects before marking the test passed.
2918. Keep a baseline image for character sheet and turnaround so future refactors can detect visual regressions.
2919. Confirm that character sheet and turnaround uses no unsupported network asset or machine-specific path.
2920. Record the exact render command and test result for character sheet and turnaround.
2921. Create a reproducible test fixture for complete walk cycle using real production components.
2922. Render all key frames for complete walk cycle at the composition frame rate.
2923. Create a contact sheet for complete walk cycle and inspect it visually rather than relying only on code output.
2924. Check anatomy, pivots, overlap, attachment points, and silhouette for complete walk cycle.
2925. Check camera crop, caption safety, and vertical composition for complete walk cycle.
2926. Check that the output of complete walk cycle is deterministic across two renders of the same frames.
2927. Write down defects found in complete walk cycle and fix the defects before marking the test passed.
2928. Keep a baseline image for complete walk cycle so future refactors can detect visual regressions.
2929. Confirm that complete walk cycle uses no unsupported network asset or machine-specific path.
2930. Record the exact render command and test result for complete walk cycle.
2931. Create a reproducible test fixture for multi-character interaction using real production components.
2932. Render all key frames for multi-character interaction at the composition frame rate.
2933. Create a contact sheet for multi-character interaction and inspect it visually rather than relying only on code output.
2934. Check anatomy, pivots, overlap, attachment points, and silhouette for multi-character interaction.
2935. Check camera crop, caption safety, and vertical composition for multi-character interaction.
2936. Check that the output of multi-character interaction is deterministic across two renders of the same frames.
2937. Write down defects found in multi-character interaction and fix the defects before marking the test passed.
2938. Keep a baseline image for multi-character interaction so future refactors can detect visual regressions.
2939. Confirm that multi-character interaction uses no unsupported network asset or machine-specific path.
2940. Record the exact render command and test result for multi-character interaction.
2941. Create a reproducible test fixture for weapon or prop action using real production components.
2942. Render all key frames for weapon or prop action at the composition frame rate.
2943. Create a contact sheet for weapon or prop action and inspect it visually rather than relying only on code output.
2944. Check anatomy, pivots, overlap, attachment points, and silhouette for weapon or prop action.
2945. Check camera crop, caption safety, and vertical composition for weapon or prop action.
2946. Check that the output of weapon or prop action is deterministic across two renders of the same frames.
2947. Write down defects found in weapon or prop action and fix the defects before marking the test passed.
2948. Keep a baseline image for weapon or prop action so future refactors can detect visual regressions.
2949. Confirm that weapon or prop action uses no unsupported network asset or machine-specific path.
2950. Record the exact render command and test result for weapon or prop action.
2951. Create a reproducible test fixture for new background and camera move using real production components.
2952. Render all key frames for new background and camera move at the composition frame rate.
2953. Create a contact sheet for new background and camera move and inspect it visually rather than relying only on code output.
2954. Check anatomy, pivots, overlap, attachment points, and silhouette for new background and camera move.
2955. Check camera crop, caption safety, and vertical composition for new background and camera move.
2956. Check that the output of new background and camera move is deterministic across two renders of the same frames.
2957. Write down defects found in new background and camera move and fix the defects before marking the test passed.
2958. Keep a baseline image for new background and camera move so future refactors can detect visual regressions.
2959. Confirm that new background and camera move uses no unsupported network asset or machine-specific path.
2960. Record the exact render command and test result for new background and camera move.
2961. Create a reproducible test fixture for full MP3/SRT end-to-end render using real production components.
2962. Render all key frames for full MP3/SRT end-to-end render at the composition frame rate.
2963. Create a contact sheet for full MP3/SRT end-to-end render and inspect it visually rather than relying only on code output.
2964. Check anatomy, pivots, overlap, attachment points, and silhouette for full MP3/SRT end-to-end render.
2965. Check camera crop, caption safety, and vertical composition for full MP3/SRT end-to-end render.
2966. Check that the output of full MP3/SRT end-to-end render is deterministic across two renders of the same frames.
2967. Write down defects found in full MP3/SRT end-to-end render and fix the defects before marking the test passed.
2968. Keep a baseline image for full MP3/SRT end-to-end render so future refactors can detect visual regressions.
2969. Confirm that full MP3/SRT end-to-end render uses no unsupported network asset or machine-specific path.
2970. Record the exact render command and test result for full MP3/SRT end-to-end render.

## 30. Documentation, rollout, acceptance, and final handover
Finish with implementation evidence and maintainable documentation, not an aspirational feature list.
2971. Update `SKILL.md` to explain the Mahabharata mode and preserve accurate input requirements.
2972. Keep the legacy mode documented and recoverable.
2973. Write a New Character Creation Guide with the complete workflow and one non-canonical test example.
2974. Write a New Background Creation Guide with a location-sheet template and validation checklist.
2975. Write a Character Rig and Anatomy Guide that explains all pivots and attachment points.
2976. Write a Gait and Walking Style Guide with phase definitions and per-character profile examples.
2977. Write an Acting and Gesture Guide for dialogue, reactions, object exchange, and emotional performance.
2978. Write an Action Choreography Guide for archery, mace movement, sword movement, and battlefield staging.
2979. Write a Location and Environment Bible with palette, landmarks, layer order, and reusable props.
2980. Write a Camera and Scene Continuity Guide with shot presets and cut rules.
2981. Write a Performance Guide with measured budgets and low-detail fallbacks.
2982. Write a Render and Visual QA Checklist that future runs can follow.
2983. Include a small fictional test character clearly labelled as a test fixture, not an epic character.
2984. Use the test character to prove registration, turnaround, costume, expressions, walk, and prop attachment.
2985. Use a second test location to prove that a developer can add a new environment independently.
2986. Use a test gait reel to demonstrate at least four visibly distinct character movement styles.
2987. Use a test scene to demonstrate a two-character handoff and eye-line continuity.
2988. Use a test action to demonstrate bow draw, release, and a controlled non-graphic impact beat.
2989. Use a test wide shot to demonstrate layered environment depth and a small crowd.
2990. Run `npx tsc --noEmit` and record the result.
2991. Render stills for every new character view and key movement state.
2992. Render a representative full-length test video using real MP3 and SRT input when available.
2993. Use ffprobe to verify final dimensions, frame rate, codec, and duration.
2994. Inspect several final MP4 frames after encoding to catch export-specific defects.
2995. Measure render duration and document the hardware and concurrency used.
2996. List all implemented characters, environments, gait profiles, actions, and camera helpers.
2997. List all unimplemented or partially implemented items honestly.
2998. Give exact steps to add the next character and the next location.
2999. Give exact commands to run the skill and produce a test render.
3000. Do not declare completion until the code, documentation, and rendered evidence agree.

## CRITICAL SPATIAL STAGING AND CAMERA-DISTANCE ADDENDUM

**Priority: fix this before expanding the character or location library.** A recurring visual defect in the current output is that characters who are meant to be far apart are composed as if they are standing shoulder-to-shoulder. They remain almost the same on-screen size, are pulled into one convenient group, and perform actions inside a cramped shared frame. This destroys battlefield scale, geography, travel, threat, and dramatic tension. Do not treat this as a cosmetic zoom effect. It requires a real scene-blocking model, persistent world-space positions, camera framing, depth-aware scale, and shot-by-shot visual direction.

The target is a 2D illustrated, camera-directed stage that behaves like a coherent 2.5D world. It must remain fast to render with SVG/React/Remotion. Do not introduce a heavyweight 3D engine merely to solve composition. Use explicit world coordinates, a ground plane, depth layers, camera transforms, projection rules, and deterministic shot data. A character's position in the world must not be rewritten just because the camera zooms or pans.

### 31. World-space stage and persistent geography

3001. Audit the current scene renderer to discover why distant characters are being placed beside one another or kept at the same visual scale.
3002. Trace the complete pipeline from scene data to actor placement, actor scale, SVG transform, camera transform, and final frame composition.
3003. Identify every helper that automatically centres, distributes, clusters, fits, or normalises multiple characters into a shared composition.
3004. Do not use a generic horizontal flex row, evenly spaced character lineup, equal-width group layout, or crowd-layout helper for dramatic story blocking.
3005. Create an explicit world-space coordinate system for every scene that needs more than one actor or meaningful geography.
3006. Store each actor's world position independently from its projected screen position.
3007. Use a documented ground-plane coordinate model, with horizontal world position and depth position separated from character height.
3008. Define one consistent convention for axes and document it in the scene-authoring guide.
3009. Keep world coordinates stable when the camera pans, zooms, tracks, or cuts to a new shot.
3010. Never move two actors closer together simply because both need to be visible in the same frame.
3011. Never preserve equal character sizes merely to make distant opponents easier to recognise.
3012. Never infer that two characters are close because both are speaking in the same narration segment.
3013. Make narrative distance explicit in scene data: adjacent, conversational, room-distance, courtyard-distance, battlefield-distance, horizon-distance, or off-screen.
3014. Allow exact world coordinates to override semantic distance presets.
3015. Add named stage layouts for a private conversation, council hall, forest path, palace courtyard, riverbank, chariot encounter, battlefield duel, army formation, and long-distance confrontation.
3016. Give every layout a stage boundary, ground plane, landmarks, depth bands, and default camera bounds.
3017. Add a scene scale reference so a person, chariot, horse, tree, doorway, palace gate, and distant hill have plausible relative sizes.
3018. Keep the same world scale across shots within one continuous location unless a deliberate stylised transition is declared.
3019. Preserve actor world positions between consecutive shots when the story has not moved them.
3020. Make a character's screen location a result of world position and camera state, not the only stored position.
3021. Represent a character entering or leaving a scene as a real movement across the stage or a deliberate off-screen cut, not an unexplained screen-coordinate jump.
3022. Support actors positioned beyond the current camera frame so the camera can reveal them with a pan or zoom-out.
3023. Support a large battlefield where most actors are outside the current close-up view.
3024. Support an actor standing in the far background while another actor occupies the foreground without forcing them into one plane.
3025. Add a debug option that draws the ground plane, world axes, actor anchors, stage bounds, and camera frame.
3026. Keep debug guides disabled in final renders.
3027. Define a stable ground-contact anchor at each character's foot position.
3028. Place the root rig at the ground-contact anchor; do not use the centre of the SVG drawing as the actor's world position.
3029. Keep head height, body height, weapon reach, and ground contact consistent across scale changes.
3030. Add regression tests proving camera changes do not mutate actor world positions.

### 32. Depth, perspective, and believable character scale

3031. Implement a deterministic projection function that maps world position and camera state to screen position and rendered scale.
3032. Use a 2.5D perspective model appropriate for a hand-illustrated 2D epic rather than treating every actor as a flat sticker on one screen plane.
3033. Make depth affect apparent character scale in wide shots: characters farther away should normally appear smaller.
3034. Make depth affect vertical ground placement so actors farther into the scene sit higher on the projected ground plane where appropriate.
3035. Use a controlled perspective curve so faraway characters remain visible and do not collapse to unreadable pixels.
3036. Define a minimum readable scale for named characters in wide shots, but do not use that minimum to make them appear physically adjacent.
3037. When minimum scale is needed for readability, use a motivated cut or insert shot rather than breaking the spatial scale of the wide shot.
3038. Keep foreground characters larger than background characters when their world depth indicates that relationship.
3039. Keep the same character's proportions unchanged as the camera moves; scale the complete rig uniformly unless a deliberate perspective or foreshortening treatment is authored.
3040. Scale line widths, costume details, weapon details, and facial detail sensibly so distant figures simplify rather than becoming thick, noisy silhouettes.
3041. Add distance-based detail levels: full-detail foreground rig, simplified middle-distance rig, and readable silhouette or crowd rig for extreme distance.
3042. Preserve the same costume colours and silhouette identity at every detail level.
3043. Do not swap a named character for a generic crowd figure in a medium shot or close-up.
3044. Use atmospheric colour reduction only as a light illustrated depth cue; do not rely on blur or shadows.
3045. Establish perspective landmarks such as receding paths, rows of tents, chariot lines, tree rows, palace columns, walls, and ground markings.
3046. Ensure those landmarks converge consistently toward the authored horizon or vanishing region.
3047. Do not apply perspective independently to each background object in a way that breaks the scene's shared geography.
3048. Ensure the feet of all grounded actors meet the same projected ground plane at their depth.
3049. Prevent floating characters, sliding feet, mismatched horizon placement, and actors who appear to stand on different slopes without cause.
3050. Add visual tests with near, middle, and far actors in the same shot.
3051. Add a test where the same character walks from far depth to near depth and grows smoothly through the projection function.
3052. Add a test where the camera zooms while actor-to-actor world distance remains unchanged.
3053. Add a test where a character crosses behind a foreground tree or chariot and is occluded in the correct order.
3054. Use explicit depth sorting for actors, props, vehicles, and environment layers.
3055. Support a character passing behind another character without their limbs or weapons incorrectly drawing over the foreground character.
3056. Support an arrow or spear passing in front of or behind a character based on its authored flight path.
3057. Use stable depth values rather than relying on incidental React component order.
3058. Ensure the ground plane can show long distances across the vertical 9:16 composition.
3059. Keep the horizon and distant landmarks visible in wide battlefield and travel shots when the story calls for them.
3060. Validate perspective at final 1080×1920 output size, not only on the smaller design canvas.

### 33. Camera system: framing, zoom, pan, track, and reveal

3061. Create a reusable camera state with world-space position, target point, zoom level, viewport dimensions, and optional camera bounds.
3062. Separate camera state from actor state so camera movement never drags actors through the world.
3063. Implement camera framing from an explicit target point or target actor without automatically centring every actor in the scene.
3064. Support close-up, medium close-up, medium, full-body, wide, extreme-wide, over-the-shoulder, two-shot, and establishing-shot presets.
3065. Give every camera preset documented framing rules and intended narrative use.
3066. In an establishing shot, show enough environment to explain where the characters are and how far apart they stand.
3067. In an extreme-wide battlefield shot, allow the principal characters to occupy only a small fraction of the frame when that is physically appropriate.
3068. Do not zoom in automatically just because a character is small in the wide composition.
3069. Do not zoom out automatically to include every speaking character at once.
3070. Let the director choose which actor or landmark the camera follows in each shot.
3071. Support a camera lock on Arjuna while Karna remains far away or entirely off-screen.
3072. Support a camera lock on Karna while Arjuna remains far away or entirely off-screen.
3073. Support a camera move that reveals the distance between the two without changing their world positions.
3074. Support a slow push-in toward a single character for an emotional or dramatic beat.
3075. Support a pull-back that reveals the surrounding army, palace, forest, or battlefield.
3076. Support a lateral pan across a large environment while all world objects remain fixed.
3077. Support a tracking camera that follows a moving actor while the environment scrolls at the correct relative rate.
3078. Support a tracking shot in which a walking character stays near one screen position while the landscape passes behind them.
3079. Support a camera that begins on a close-up and pulls back to reveal another character far across the field.
3080. Support a camera that begins on a wide shot and pushes toward a distant character without changing the character's world location.
3081. Use easing curves for camera moves, with explicit duration and start/end states.
3082. Avoid sudden linear camera jumps unless the cut is intentionally abrupt.
3083. Avoid overshoot or bounce on solemn epic camera movements unless the shot calls for stylisation.
3084. Keep the camera movement motivated by narration, eye-line, action, geography, or emotional emphasis.
3085. Avoid zooming continuously without a story reason.
3086. Avoid using a camera zoom to disguise poor actor staging.
3087. Add camera bounds so a pan cannot expose an unfinished canvas edge or empty stage unintentionally.
3088. Add safe framing rules so important faces, weapons, and captions are not cropped accidentally.
3089. Keep the 9:16 format in mind: use vertical depth, foreground framing, elevated viewpoints, and deliberate negative space.
3090. Test camera presets with two actors at conversational distance and at battlefield distance.

### 34. Shot blocking and staging for distant characters

3091. Require each multi-character scene to include a blocking plan before final animation is authored.
3092. The blocking plan must state where each character stands in world space, which direction they face, what they look at, their distance from other actors, and which camera shot covers them.
3093. Write a shot list for any event that contains characters separated by a meaningful distance.
3094. Do not stage distant opponents as a default side-by-side two-shot.
3095. Use an extreme-wide or wide establishing shot first when the audience needs to understand the geography.
3096. Place the opposing characters on clearly separated sides or depth positions in the authored world layout.
3097. Leave visible negative space between distant characters in the wide composition.
3098. Use environmental scale cues such as flags, chariots, soldiers, standards, tents, trees, dust, terrain, and the battlefield horizon to communicate distance.
3099. Do not fill the space between distant characters with decorative clutter that makes the distance unreadable.
3100. Do not position both actors on the same baseline unless the scene explicitly requires a side-by-side arrangement.
3101. Use opposing eye-lines so each character looks toward the other character's actual projected location.
3102. Preserve screen direction across consecutive shots: if one character is on screen-left looking right, the opposing character should normally be on screen-right looking left in the reverse shot.
3103. Define a 180-degree line or axis for dialogue and confrontation scenes.
3104. Do not cross the axis casually between a shot and its reverse angle.
3105. When crossing the axis is narratively desired, use a neutral wide shot or camera move to re-establish geography.
3106. Use over-the-shoulder shots to show the viewed character at the correct distance rather than putting both characters on the same visual plane.
3107. Use a point-of-view shot from the archer's position to show the opponent small and distant when appropriate.
3108. Use a reverse point-of-view shot from the opponent's position to show the incoming threat.
3109. Use inserts for the bow hand, drawn string, arrowhead, wheel, reins, footprints, flags, or reaction without losing the geography of the scene.
3110. Return to the established wide shot after a close-up sequence when the spatial relationship needs to be understood again.
3111. Keep a continuity map for each location that tracks entrances, exits, landmarks, actor positions, and screen direction.
3112. Do not teleport characters between the left and right sides of the battlefield between adjacent shots.
3113. When an actor changes position during a cut, establish the movement in a travelling shot or make the time jump explicit.
3114. Make the camera show only the characters relevant to the current dramatic beat.
3115. Allow one character to be off-screen while their voice or action remains narratively present.
3116. Do not shrink every character into a cramped group merely to show that they are all present.
3117. When an army contains many figures, use formations and scale layers rather than a row of equally sized people.
3118. Stage army ranks at different depths, with a clear front line, middle ranks, and distant formations.
3119. Use controlled overlap and silhouette separation so individual bodies do not merge into one unreadable cluster.
3120. Render a dedicated spatial-blocking test reel with a conversation, a long-distance confrontation, and a battlefield wide shot.

### 35. Archery, projectile travel, and battlefield geography

3121. Treat an archery exchange as a sequence of distinct actions and camera shots, not two characters placed side-by-side repeatedly firing arrows.
3122. Establish the archer's exact world position, facing direction, target position, target distance, and intended line of fire.
3123. Make the bow point toward the target's projected world direction rather than toward an arbitrary screen direction.
3124. Keep the bow, drawing hand, string, arrow, shoulders, torso, and feet coordinated during the draw.
3125. Show the archer aiming along the line between the archer and target.
3126. Use an archer close-up only after the establishing geography has been made clear or when the audience already understands it.
3127. Show the arrow leaving the bow with a clear release and follow-through.
3128. Animate the arrow along a deterministic path between world-space start and end points.
3129. Make arrow speed, arc, scale, and depth projection coherent with the scene's distance and perspective model.
3130. Avoid an arrow that appears to travel only a few pixels when the target is supposed to be far away.
3131. Avoid stretching an arrow across the screen in a way that makes it look like a flat line pasted over the image.
3132. Use a dedicated projectile camera shot when it improves comprehension, but keep its direction and continuity consistent with the established geography.
3133. Show a target-side reaction or defensive movement only when it is supported by the narrated event.
3134. Do not add impacts, wounds, deaths, or consequences that are not established by the supplied story source.
3135. Use sound and visual timing only when the existing audio and SFX workflow supports them; do not fabricate narration.
3136. Use a cut to the target's distant reaction rather than forcing the entire arrow flight and both full-size characters into one cramped shot.
3137. Keep the target's size consistent with its depth in wide shots.
3138. Use flags, chariots, soldiers, terrain, and landmarks to show the scale of the distance between opposing warriors.
3139. Provide similar geography-aware staging for spears, thrown weapons, mace movement, charging horses, and chariot approaches.
3140. Build and visually inspect a long-distance archery test with a wide shot, archer close-up, arrow travel insert, target reverse shot, and returning geography shot.

### 36. Location-to-location travel and one-second journey transitions

3141. Add a reusable travel-transition component for showing a character journeying from one place to another; it must communicate movement through geography, not merely replace one background with another.
3142. Support a quick approximately one-second travel transition for routine narration, with longer two-to-four-second versions for important journeys.
3143. Treat the one-second version as approximately 30 frames at 30 fps and make its timing configurable.
3144. A typical one-second travel transition may use about 6 frames to establish the departure location, 6 frames to pull back or reveal the route, 10 frames for a tracking or match-move across the landscape, and 8 frames to reveal and push into the destination; tune these timings to the actual shot.
3145. Begin with the character clearly anchored in the departure location, with a recognizable environmental landmark.
3146. Pull the camera back enough to reveal the character in relation to the surrounding environment.
3147. Show a brief readable travel cue: the character walking, riding, flying, travelling by chariot, moving along a path, passing terrain, or crossing a stylised route line that belongs to the visual world.
3148. Move the camera or environment in a controlled tracking shot so the audience senses travel direction and distance.
3149. Reveal a distinct destination environment with its own architecture, vegetation, terrain, palette, and landmark.
3150. End by pushing in or reframing on the same character at the destination, preserving identity, costume, carried objects, and travel direction.
3151. When the journey is long, use a motivated match cut or time-compressed landscape passage rather than making the character cross an enormous map in an implausibly short time.
3152. Do not make the character appear to teleport from the origin to the destination with only a background swap.
3153. Do not use a modern road map, GPS pin, UI route card, or infographic unless the user explicitly requests that visual style.
3154. Prefer illustrated terrain, winding paths, rivers, hills, forests, bridges, distant settlements, passing trees, or a moving chariot silhouette to communicate travel.
3155. Allow travel mode to depend on the story: walking, running, horseback, chariot, boat, flying, or a montage of changing locations.
3156. Preserve screen direction through the travel move unless the camera deliberately arcs around the character.
3157. Keep the character's feet, horse legs, chariot wheels, reins, and body motion coordinated with the chosen travel mode.
3158. Use a seamless transition between the departure and destination shots, matching motion direction, character pose, camera velocity, and colour continuity where practical.
3159. If the narration jumps between places without describing the journey, use a concise visual travel bridge only if it does not invent a specific event or route that the source does not establish.
3160. If the exact route is unknown or disputed, show a non-specific landscape montage rather than inventing a named road or geographic detail.
3161. Support a character travelling alone, with companions, with an army, or in a vehicle.
3162. Support travel transitions between palace interior and exterior, city and forest, forest and river, kingdom and battlefield, and other registered environments.
3163. Provide a transition data structure with origin location, destination location, traveller IDs, travel mode, direction, duration, camera path, environment layers, and optional route landmarks.
3164. Make travel transitions deterministic and seekable at any frame for Remotion rendering.
3165. Ensure a travel transition can be rendered independently as a test composition.
3166. Create at least three test transitions: a person walking between two locations, a chariot journey, and a fast aerial or elevated travel move if appropriate to the character and story.
3167. Render the one-second version at final frame rate and inspect the departure, travel midpoint, and arrival frames.
3168. Confirm the transition is understandable without captions or explanatory text.
3169. Confirm the transition does not look like a slideshow of unrelated backgrounds.
3170. Confirm that the arrival shot places the character at the correct depth and scale in the destination environment.

### 37. Scene data contract and spatial authoring examples

3171. Define typed scene data for actor world positions, depth, facing, ground contact, movement path, rig identity, and visual detail level.
3172. Define typed camera data for shot type, world-space position, target, zoom, easing, start frame, end frame, and camera bounds.
3173. Define typed blocking data for actor-to-actor relationships, distance category, screen direction, eye-line target, and foreground/background role.
3174. Define typed travel-transition data for origin, destination, travel mode, duration, route cue, and camera path.
3175. Keep these schemas independent of the visual components that render them.
3176. Make scene authors explicitly choose a layout preset or provide world positions when meaningful distance is involved.
3177. Add validation warnings when two actors marked as battlefield-distance are rendered at nearly equal scale and adjacent screen positions in an establishing shot.
3178. Add validation warnings when opposing characters face away from each other despite an authored confrontation.
3179. Add validation warnings when the camera is too tight to communicate a scene tagged as an establishing shot.
3180. Add validation warnings when a travel transition changes location without any travel cue, match cut, or explicit hard-cut declaration.
3181. Provide an illustrative test fixture with two warriors placed at opposite ends of a large battlefield; do not use a side-by-side character row.
3182. Provide an illustrative close-up shot that frames only the first warrior while preserving the second warrior's world position off-screen.
3183. Provide an illustrative reverse shot that frames only the second warrior while preserving the first warrior's world position off-screen.
3184. Provide an illustrative wide shot that reveals both warriors at believable relative scale with visible battlefield space between them.
3185. Provide an illustrative arrow-flight shot that connects the archer's world position to the target's world position.
3186. Provide an illustrative camera pull-back that reveals both warriors without moving either actor.
3187. Provide an illustrative one-second travel shot showing the same traveller at origin, moving through an environment, and arriving at a distinct destination.
3188. Document the difference between actor movement, camera movement, world-space distance, screen-space distance, and a cut.
3189. Document how to author a new spatial layout without changing character art or animation rig code.
3190. Document how to author a travel transition between any two registered locations.

### 38. Mandatory spatial visual QA and acceptance tests

3191. Render a wide battlefield frame with two named warriors separated by a large world-space distance.
3192. Verify the characters do not appear shoulder-to-shoulder or on the same scale plane unless the layout explicitly requests it.
3193. Verify the visible landscape between them communicates the scale of the battlefield.
3194. Render a medium shot of the first warrior and verify the opposing warrior can correctly be outside the frame.
3195. Render a reverse medium shot of the opposing warrior and verify screen direction and eye-line continuity.
3196. Render a camera pull-back and verify both actors remain in their original world positions while the environment becomes visible.
3197. Render a camera push-in and verify only framing changes, not actor world coordinates or proportions.
3198. Render a near/middle/far character test and verify scale and ground placement change coherently with depth.
3199. Render a long-distance archery sequence and verify the archer, arrow, and target share a consistent direction and spatial path.
3200. Render a travel transition of approximately one second and inspect its full 30-frame progression.
3201. Compare first, middle, and final frames of the travel transition to ensure motion is continuous and destination arrival is readable.
3202. Render every spatial test at the final 1080×1920 output resolution.
3203. Create a contact sheet of the key wide, medium, close-up, reverse, projectile, and travel frames.
3204. Inspect the contact sheet for character scale, camera crop, horizon consistency, eye-lines, screen direction, and depth ordering.
3205. Inspect motion at normal playback speed; a contact sheet alone cannot prove camera movement is fluid.
3206. Inspect frame-by-frame around cuts to catch jumps, actor teleportation, scale pops, and broken direction continuity.
3207. Confirm camera and travel animations are deterministic when rendering individual frames out of order.
3208. Confirm all spatial projection and camera calculations are lightweight enough for the existing Remotion workflow.
3209. Measure the render-time impact of depth scaling, camera moves, and travel transitions.
3210. Do not mark the spatial-staging defect fixed until the wide battlefield, reverse-shot, arrow-flight, camera-pull-back, and travel-transition tests have been rendered and visually approved.

**Mandatory priority order:** Fix the world-space stage and camera projection first. Then fix character depth and scale. Then build blocking and shot coverage. Then implement projectile paths and location-to-location travel. Only after those tests pass should the project expand the number of character presets or decorative background assets. A beautiful character placed incorrectly in space is still a failed scene.

**Visual rule to remember:** When two characters are far apart in the story, the audience must be able to feel that distance in the image. Do not solve every scene by placing all named characters next to one another. Establish the world, choose the camera, show the distance, and then cut to the person or action that matters.


## Required implementation sequence
**Spatial-staging priority:** Before expanding the character or background library, implement and pass addendum requirements 3001–3210. The current defect where distant characters are shown adjacent at similar scale is a blocking composition failure, not a cosmetic issue.
1. Audit the current project and write a short repository map with baseline checks.
2. Preserve the existing workflow and add a feature flag or mode switch for Mahabharata visuals.
3. Establish art direction, palettes, scale rules, and the style guide.
4. Implement typed schemas and stable registries for characters, environments, props, and animation profiles.
5. Implement the articulated rig, view handling, and facial expression system.
6. Implement the new-character pipeline and produce a complete test character sheet.
7. Implement walking mechanics and character-specific gait profiles; render and inspect the test reel.
8. Implement additional movement, gestures, object interaction, and basic action choreography.
9. Implement reusable vehicles, weapons, and attachment anchors needed by the narrated material.
10. Implement the environment kit and new-background workflow; build a second test location.
11. Implement camera presets, transitions, scene metadata, and continuity checks.
12. Integrate Mahabharata presets into scene authoring without changing the MP3/SRT contract.
13. Run type checks, visual test renders, full render tests, and performance measurements.
14. Update `SKILL.md` and all developer guides to describe only features that actually work.
15. Deliver a truthful handover report and leave the project in a runnable state.

## Required test reel
- Create a short internal test reel that is not presented as a canonical story episode.
- Include Krishna, Arjuna, Bhima, Draupadi, Bhishma, Karna, and at least one supporting character.
- Include front, side, three-quarter, and back character references where supported.
- Include distinct walk cycles for at least Krishna, Arjuna, Bhima, Draupadi, and Bhishma.
- Include a start-walk, steady walk, stop, turn, and run transition.
- Include a seated-to-standing action and a kneeling or respectful gesture.
- Include one two-character object exchange with readable eye lines and hand contact.
- Include an archery action with draw, hold, release, flight, and recovery phases.
- Include a mace action with preparation, arc, recovery, and stable footwork.
- Include a chariot shot with wheel, horse, reins, driver, and passenger continuity.
- Include Hastinapura, Indraprastha, a forest setting, and a Kurukshetra-style open battlefield.
- Include a camera establishing shot, medium dialogue shot, close-up, and motivated cut.
- Include caption overlays and narration timing using the original workflow.
- Include a crowd shot with deterministic variation and readable depth.
- Render and inspect the complete reel at final output resolution.

## Final response required from Claude Code
At completion, report:
- Which project files were inspected and changed.
- What architecture was added and what legacy functionality was preserved.
- Which principal and supporting character designs were actually implemented.
- Which views, expressions, costume variants, and props were actually rendered.
- Which walking profiles and movement actions were actually implemented and visually inspected.
- Which backgrounds and locations were actually created and validated.
- Which camera moves, transitions, and continuity tools were implemented.
- The exact test commands run and whether they passed.
- The exact render settings, output resolution, frame rate, and measured render time.
- Any known defects, deferred work, or features that are only partially working.
- The exact step-by-step procedure for adding one more character.
- The exact step-by-step procedure for adding one more background.
- The exact command to produce a test video from MP3 and SRT.

**Final quality target:** a coherent, fast-rendering, premium 2D Mahabharata animation system in which each character has a recognisable identity, distinct walk and acting style, reusable articulated movement, source-aware costume and props, and consistent appearance across shots; each location has its own layered visual identity; and every episode remains accurately synchronised to the supplied narration and SRT.

**Important interpretation:** The 3,000 core requirements plus 210 spatial-staging addendum requirements are a detailed acceptance and implementation checklist. They do not authorise Claude Code to generate 3,000 disconnected components or to claim every asset exists immediately. Implement the architecture first, prove it with the representative test reel, then expand the presets in small validated batches. If time or the environment prevents completing every character asset, clearly identify what is complete and what remains.
