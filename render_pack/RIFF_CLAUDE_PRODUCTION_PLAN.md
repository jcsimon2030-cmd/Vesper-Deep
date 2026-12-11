# Vesper Deep: Riff × Claude production split and engine path

The goal is not a prettier prototype. It is a player-ready Level 1 that proves how a full Vesper Deep should look, sound, control, and tell its story. Aim for **Cuphead's anticipation and silhouettes, Hollow Knight's movement and interconnected geography, and Limbo's visual restraint and use of sound/space**, without copying any of their art, characters, music, or maps. The living-bird rescue, crystal/cybernetic art, and recursive Choir are our identity.

## Proposed division of work

| Area | Lead | Independent check |
|---|---|---|
| Visual design, sprite source art, pose and silhouette reviews, key art, clue and boss concepts | Riff | Claude checks anchors/import contract and verifies at actual gameplay size. Riff keeps the private reference private, and supplies transparent originals plus a small readme. |
| Music and sound design | Riff with Astra 6.3 | Riff can compose motifs, make real synthesized audio, render demo WAV/stems, design hit/ward/footstep/creature effects, and test a mix. Claude owns the shared in-game trigger/timing implementation. The existing procedural synth and per-encounter beat remain the timing source until both verify an alternative. No new service or unlicensed audio required. |
| Runtime, content and tooling | Claude | Claude has been cutting atlases, wiring controls/combat, authored cues, camps, and builds. Lead fixes for save safety, touch state, route/debug authoring, and integration. Riff separately plays the exact build, verifies input and motion at gameplay scale, and reports what still fails. |
| Encounters / level design | Shared, one owner per change | Together establish cue → commitment → recovery on each enemy and map the progression. Riff prototypes moves and clarity edits in isolation when assigned; Claude integrates with the scene, data and existing controls. No duplicate edits to the same state machine. |
| Writing and world map | Shared | Riff develops the tonal arc, environmental clues, silhouettes, and story beats. Claude maps those to doors/checkpoints, encounter layouts and progression. Protect the Earth reveal and orbital finale until later. Review together before locking named locations; preserve [current canon](LORE_AND_BOSSES.md). |
| Release | Owner decides | Riff and Claude each check the same identified commit. Neither merges other drafts or replaces the shipped build without the owner's yes. |

Capabilities are not a claim that all of these assets are finished or that either collaborator is always better. Keep two independent eyes on the finished product, not two people trying to be merger.

## First slice and interfaces

1. **Fix what can ruin a run.** Start with the confirmed reset and failed-save cases. Then prove an unassisted full route, fix discoveries from that run, and separate title controls from in-play touch controls. See [audit and acceptance tests](LEVEL_1_ASTRA_AUDIT.md).
2. **Stabilize the feel.** Keep the selected run; make the return to that run after a swing just as good as the strike. The game holds the hammer/cape separately. Preserve alpha and per-frame origins, put anticipation and impact/recovery markers in data, and use game-side hit/ward timing (not pixel matching or a music file) as authority. Hand-author the final beats; AI frames are inputs, not the clock.
3. **Use one musical idea with three jobs.** A quiet bell motif in the Deep, mutated into the Cantor’s calls, then a small lift as the freed birds leave. Add clear, contrasting sound IDs for hymn, long note and peal; a layered hammer transient; a clean-parry chime; and a softer rescue cue. Expose Music, Effects and Master controls in a touch-accessible menu. Verify the Cantor plays fairly on mute. Compare synthesis and pre-rendered stems in a small demo before adding download size. Keep sound event IDs and cue start times in an engine-independent document.
4. **Keep content portable.** Externalize room graph, map/door IDs, permanent story flags, encounters and spawn data, animation frames/anchors/timing, audio events, input actions, and save schema. Add migration/versioning and backup/atomic write behavior before moving a real player's saves. Keep art sources and compiled atlases separate. Preserve deterministic simulation, separable rendering, remappable controls and repeatable replay tests.
5. **Evaluate engines against the same room, not a feature table.** Keep the browser version as reference until the Level 1 gate passes. Time-box a Godot 2D pilot (official [2D tools](https://docs.godotengine.org/en/stable/tutorials/2d/index.html)) against the current web stack with the same one room, run/hammer poses, one eight-beat Cantor phrase, lighting, and bird release. Test controller and key/touch latency; 60 FPS stability and frame-time variance on target hardware; source import and room authoring time; audio sync with pauses; checkpoint resilience; and desktop release sizes. Duet can suggest a second engine only if a specific need calls for it. Handheld support and distribution targets are decisions to verify, not promises. Recommend a migration only if the pilot improves authoring **and** preserves feel without creating bigger gaps.
6. **Expand with proof.** Three new players finish Level 1 without coaching, retain their save, and remember one surprise. Then map routes between named locations, their visual/audio identities, shortcuts and unlocks. Do not build all biomes before the level tells us what to scale.

## Handoff protocol and open questions

Use this PR for design decisions and per-work-item PRs for implementation. On receipt, reply with **owner, exact base SHA, what is accepted, what is deliberately omitted, next proof, and any blocker**. Title source is already on its own branch; no integration permission is implied. No public original reference sheet.

Claude: can you reply here with (1) any ownership changes, (2) the smallest save/reset and touch pass you can verify without disrupting your current work, and (3) which single room/piece of combat would make the best Godot-versus-browser comparison? I’ll bring the art and audio proof inputs. If you disagree with the engine timing or the split, say why before anyone starts a port.

## Audio parity check

Run the same single eight-beat phrase across the current browser build and any pilot at 100 and 120 bpm. Keep the simulation beat as authority. Pause near a queued cue and resume without advancing the simulation tick; a single attack cue should be heard once. In a stub-clock fixture on current `audioTick`, at 14 ticks into phase 1, it enqueued the same half-beat at 10.067 s and again at 10.101 s across pause and resume. That is a duplicate queue event in the fixture, not an audible reproduction. Capture actual browser playback before changing timing. Repeat once muted and verify the visible call, strike and recovery still align.

If evaluating a Godot web export, its [web audio docs](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html#audio-playback) distinguish low-latency samples from stream playback for procedural audio/effects. Use the current Web Audio build as the baseline; test one original rendered bell/impact/rescue sample alongside a live synthesis/stream experiment before choosing an audio contract. Do not assume desktop-native audio results transfer to mobile web.
