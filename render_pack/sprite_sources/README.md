# Vesper Deep sprite source archive

All **15 original transparent PNG sheets, 144 frames**: W and 1–10 are the 108 frames from the original production queue; sheets 11–14 add 36 bird frames. The originals are preserved byte for byte. These are source sheets, not the in-game atlases in `art/`.

Every file is 1536 × 1024 RGBA. The 12-frame sheets are 4 columns × 3 rows; the eight-frame sheets are 4 columns × 2 rows. Frame numbers in the notes below are one-based. For the bird sheets, use the pose sequence below rather than an engine guide; those four sheets were designed from the bird concepts on the blank grids.

| Sheet | Original PNG | Frames | Notes |
|---|---|---:|---|
| W | [Vesper-Deep-Sheet-W-Warden.png](Vesper-Deep-Sheet-W-Warden.png) | 12 | Isolated game importer cut all 12 frames and shield anchors; guide overlap score 0.948–0.988. No in-game animation sign-off. |
| 1 | [Vesper-Deep-Sheet-01-Vesper-Run.png](Vesper-Deep-Sheet-01-Vesper-Run.png) | 12 | Foot bottoms differ from the mannequin by –2 to +7 canvas pixels at 1536×1024. Current run importer emitted 12 frames and per-frame sockets; verify in-game alignment. |
| 2 | [Vesper-Deep-Sheet-02-Vesper-Poses.png](Vesper-Deep-Sheet-02-Vesper-Poses.png) | 8 | Ready stance grip was raised but remains farther back than the guide. Re-anchor the hammer on frame 1 before use. |
| 3 | [Vesper-Deep-Sheet-03-Vesper-Actions.png](Vesper-Deep-Sheet-03-Vesper-Actions.png) | 8 | Punch/recoil were moved away from the vertical cut lines. The adjacent pose placement also shifted. Re-register pivots against the intended action in game. |
| 4 | [Vesper-Deep-Sheet-04-Morrow.png](Vesper-Deep-Sheet-04-Morrow.png) | 8 | Four wingbeats, dive, strike, shelter, dazed. No external light-beam effect. |
| 5 | [Vesper-Deep-Sheet-05-Nell.png](Vesper-Deep-Sheet-05-Nell.png) | 8 | Idle and dialogue. Frame 3 lifts the needle. Same baseline across a row. |
| 6 | [Vesper-Deep-Sheet-06-Orren.png](Vesper-Deep-Sheet-06-Orren.png) | 8 | Idle and dialogue. Frame 3 puts chalk to his slate. Same baseline across a row. |
| 7 | [Vesper-Deep-Sheet-07-Rue.png](Vesper-Deep-Sheet-07-Rue.png) | 8 | Idle and dialogue. Frame 3 looks through the amber shard. The painting’s original screen-left orientation is retained; mirror during import if the engine expects right-facing NPCs. |
| 8 | [Vesper-Deep-Sheet-08-The-Cantor.png](Vesper-Deep-Sheet-08-The-Cantor.png) | 12 | One forward bell shockwave; suggest reach around one to two of his body widths. The engine should draw the wave, not the sprite. |
| 9 | [Vesper-Deep-Sheet-09-The-Seam-Regent.png](Vesper-Deep-Sheet-09-The-Seam-Regent.png) | 12 | Coordinated four-needle thrust, medium reach around one body width. The attack is not a persistent projectile. Pad the strike crop in frame 7. |
| 10 | [Vesper-Deep-Sheet-10-The-Mirror-Heir.png](Vesper-Deep-Sheet-10-The-Mirror-Heir.png) | 12 | Long blade thrust, roughly 1.5 body widths. The mirror wing opens before the strike and folds as he recovers. Reflections outside the mirror remain an engine effect. Use a connected crop for frame 7; blade tip goes slightly past the default cut. |
| 11 | [Vesper-Deep-Sheet-11-Cyborg-Patrol-Bird.png](Vesper-Deep-Sheet-11-Cyborg-Patrol-Bird.png) | 8 | Frames 1–4 wingbeat; 5 perch, 6 alert, 7 dive, 8 recovery. |
| 12 | [Vesper-Deep-Sheet-12-Cyborg-Ambusher-Bird.png](Vesper-Deep-Sheet-12-Cyborg-Ambusher-Bird.png) | 8 | Frames 1–3 ceiling hang/release; 4 drop, 5 talon pounce, 6 recover, 7 climb, 8 re-grip. Align hooks to the ceiling point; ledge separate. |
| 13 | [Vesper-Deep-Sheet-13-Cyborg-Elite-Bird.png](Vesper-Deep-Sheet-13-Cyborg-Elite-Bird.png) | 12 | Frames 1–4 guarded flight; 5 wind-up, 6 commit, 7 full pulse pose, 8 recover; 9–12 hit to inactive shell. Align pivots to the chest core and keep pulse effects separate. Check the wide wing tips when slicing 7 and 8. |
| 14 | [Vesper-Deep-Sheet-14-Liberated-Woodland-Bird.png](Vesper-Deep-Sheet-14-Liberated-Woodland-Bird.png) | 8 | Frames 1–4 emergence, recovery, chirp and step; 5 hop, 6 lift, 7 downstroke, 8 fly-off. One organic bird, not Morrow. |

To import, start with the [Claude Code handoff](../CLAUDE_HANDOFF.md) and the original [pose specifications](../PROMPTS.md). All fifteen PNGs have real transparency and content in every expected cell. That's an asset-level check, not proof that every cell is ready to slice without review.
