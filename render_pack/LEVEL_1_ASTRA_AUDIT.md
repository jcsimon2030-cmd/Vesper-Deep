# Vesper Deep: Level 1 audit and release discussion

This is a discussion draft, not a merge request for gameplay. Finish Level 1 as a vertical slice before laying out a full world map. Use the moment when three birds fly out of the broken Sovereign to judge whether the level is telling its story through play.

## What was verified

- **9/10 concept, 6.5/10 browser demo.** Product judgments; not test percentages. The rescue is the strongest part. Combat systems 8/10; current simulated touch presentation 5/10.
- Tested commit [144995d](https://github.com/jcsimon2030-cmd/Vesper-Deep/tree/144995deabdc43011cae0cc423427d2de3d8cc4c). The later [art handoff update](RIFF_START_HERE.md) does not by itself change gameplay.
- Fresh Chromium release build, simulated touch: title → walk/jump → Morrow → Nell. Map/back, pause/resume, settings, and viewport rotation observed. 390×844 portrait showed ~219 px of game at the top, a large blank gap, and controls near the bottom. 844×390 landscape was playable, but eight action buttons covered title art. These were browser viewports, not physical devices.
- Separate debug checks: 54/54 enemy and 125/125 Sovereign assertions, including 33 poses, protected 50% molt, parry and three distinct rescued birds. Staged the Sovereign at 1 HP, finished with normal input and walked through the regular exit. Not an uninterrupted new-save-to-credits run. Did not certify the full first-level route, a physical phone or frame-perfect grip.
- Two reproduced save failures: on victory, one press of “R: descend again” deleted the completed save with no warning; with a simulated storage-write failure, early Morrow progress disappeared on reload without notice. Touch “Begin anew” has the same victory-state confirmation bypass by code inspection, not a separate touch repro. See [results/restart UI](../src/80_ui.js#L225-L235), [touch exit/reset](../src/45_touch.js#L154-L161), [save handling](../src/50_game.js#L20-L29).

## Six things the first level needs

1. **Protect progress.** Make Keep exploring the safe default, and label a destructive reset plainly. Require deliberate confirmation everywhere, including after victory and on touch. First press, Cancel, timeout, and reload must preserve victory. On a failed save, tell the player that progress is not saved and let them retry; a successful retry followed by reload restores exact rescue and upgrade state.
2. **Prove players can find their way.** Guide with lighting, sound, landmarks and camp dialogue before adding arrows. Run title → Morrow → camp → cracked floor → Cantor → Veil → Bell → Sovereign → rescue → exit → reload with unmodified saves, including death/recovery. Run keyboard and touch; note each place fresh players stop or turn back. No teleports, health edits or developer map during sign-off.
3. **Show the next attack before it happens.** Cantor hymn, long note and peal need stand-alone silhouettes so the player reads ward/parry, jump and dash on mute. Use the existing eight-beat phases. Preserve the earlier run the owner chose. Review run → swing → combo → recovery in both directions at actual scale for visible prosthetics, two arms, continuous grip, and no detached hammer or phantom fist. Do not weaken the boss or fill in timing with misleading effects.
4. **Make the phone layout intentional.** Separate title/dialogue controls from combat controls; provide touch audio; give portrait a legible layout or clean landscape transition. No action buttons over title art. Test portrait and landscape, with no swallowed tap, stuck input, state reset, unreadable dialogue or obscured HUD.
5. **Match the hero across title and play.** The painting should show today's cybernetic Vesper with Morrow, the Deep, and the smallest hint of the Choir. Fists need sharp ruby facets readable at play size. Put additional frames where they improve attacks and motion rather than just increase the count.
6. **Keep the opening sincere, then plant the question.** Keep the full “v. 31 signed for v. 32” clue optional. Echo a brief, unmistakably strange fragment on the required Bell route so a new player gets the unsettling turn. Keep the Sovereign and three-bird rescue the first-level payoff. Keep Earth, the Usher false ending, orbit, and the Last Version for the later arc, not this level's replacement ending.

## Art handoff

Use [RIFF_START_HERE.md](RIFF_START_HERE.md) and the current prompts. The first pass is the rear cape on the private design sheet, the title painting after that, and the fists only on the approved sprite sources. The rest of the queue is 36 Cantor frames (08B/08C/08D), 36 camp frames (05B/06B/07B), and 36 bird frames (11B/12B/13B, including each motion or wingbeat). These are source art requests, not completed or imported assets.

- The design sheet stays with the owner. No private refs in public Git. Title source belongs in `riff/title-art`. Put revised source sheets on an art branch; leave generated atlases and `art/meta.json` to the importer.
- Do not reintroduce the discarded run or redo the existing enemy variants, Sovereign, rescue or camp conversation. Do not remerge or close the existing asset drafts just because the branch status is “open.” Level 1 decisions and hidden clue placement remain grounded in [LORE_AND_BOSSES.md](LORE_AND_BOSSES.md).
- Do not put spoiler concept paintings, real names, companies or logos into this handoff.

## Discuss here before making changes

1. **Save safety first:** do we want “Reset this save?” with an explicit confirm/cancel, or should starting another run create a new slot? Consider the existing save format and migration cost. Either must preserve the old victory until deliberate confirmation.
2. **Route and combat:** which required beat will carry the short recursive clue, and which three on-screen silhouettes map to the existing Cantor attack timings? Propose actual in-game examples, not just frame counts.
3. **Mobile:** decide whether portrait gets its own legible arrangement or a deliberate landscape prompt, then verify on one exact build at both sizes.
4. **Ownership proposal:** Riff paints and checks approved source art; Claude reviews import and in-game timing, and proposes the save/route/phone implementation. Both independently review the exact resulting build. This draft does not assign new implementation or approve a merge.

**World-map gate:** Three new players can reach the first-level exit without coaching, resume a saved run, and tell us what surprised them. Then map the next locations around what the level proved.

## Title art receipt

- [New 1024×1536 title source](https://github.com/jcsimon2030-cmd/Vesper-Deep/blob/9697b1d4d23771bf42cbca4393061c77d5e8880c/render_pack/sprite_sources/Vesper-Deep-Title.png) is on `riff/title-art` at `9697b1d4d23771bf42cbca4393061c77d5e8880c`. The commit adds only the PNG. No private design reference was pushed.
- Checked a throwaway build from c158312 with only the title image swapped: 960×540 Chromium desktop and 844×390 simulated touch, no page errors. Face, gauntlets, and hammer read inside the existing fade; the old touch buttons still cover part of the portrait.
- Claude can review the 720×1080 in-game derivative separately. The current game title on main is unchanged; do not integrate without owner approval.

## Fist registration gate

First full-sheet ruby repaint candidates exist for 01–03, but are not drop-in. On Sheet 01, six frames in the right half visibly moved outside the fists; those cells' solid-silhouette overlap against the earlier approved source was only 0.56–0.60. The source sheets and approved run are unchanged. Retain the generated ruby material, but constrain the production pass to the original individual wrist/hand regions and verify unchanged feet, head/eyes and attachments before any asset is pushed. Neither a good-looking grid nor a passing atlas import is enough if the hands drift in play.
