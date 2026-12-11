# Cybernetic Vesper: motion review

This is a review branch, not a release. It layers the new cybernetic turnaround onto the registered hero sprites. The white mask, body geometry and alpha silhouettes are kept; the asymmetrical machine arms and ruby knuckles are repainted. The source PNGs in this directory remain 1536 × 1024 with the original 12/8/8 cell layouts. In-game equipment is still separate.

## The apparent third arm

The old shoulder-carry path projected a red, fist-sized pommel beyond Vesper's right hand. It also computed the hammer's attachment using a different facing scale from the painted fist during turns. The shouldered pommel is tucked at the grip and reduced only in that pose; the shaft goes through the transformed hand in each facing, and the combat hammer stays full-size. The new default is one visible weapon silhouette rather than stacked weapon afterimages; the existing swing arc still shows the hit.

## Motion

The run keeps 12 authored frames and its 24-tick cycle at full speed. The visual substep, softer carry response and cape interpolation keep the upper body from snapping between frames. Only the two airborne frames in each half-stride get extra lift (up to 1.6px); the contacts and collider do not move. Swing angle interpolation affects the drawing only. Existing crate/level behavior, attack timings, hitboxes and controls are not retimed. Keep the existing pose anchors and gact grip/fist coordinates when reimporting these paint-only revisions; the palette changed, so re-detecting fists from RGB can change the calculated centers.

## Verified

- Built standalone release and debug HTML.
- A 260-tick input replay in Chromium matched the original simulation and hitboxes, including movement, jump, combo, slam, health and ward state. No page errors.
- Captured and reviewed game-renderer frames for right run, left run, punch/sweep/finisher and heavy slam. The split-screen preview is on a neutral background for readability. It is not footage from the user's Fold or a live deployment.
- The all-sprite reel shows 144 source frames across 15 sheets. This branch does not wire in any additional NPCs, bosses, bird rescue behavior, or grapple mechanics.

## Follow-up: the three-arm silhouette

Based on Claude's main `0e0a341` hand-fit grip anchors, with Riff's recolored cells preserved. The painted body has exactly two gauntlets. Earlier revisions still let the hammer's ruby pommel show beside the front gauntlet, especially near the start of the run. The lower split cape also crowded the rear arm.

- Shoulder carry crops out the ruby cap altogether and terminates the plain handle at the tracked fist, including mirrored/squeezed turns. The hammer head and collar keep their full scale; the full weapon remains visible in combat.
- Running uses one trailing piece of cloth behind the far arm. It cannot cross forward at a turn. The cape remains long in slower poses.
- Kept the cybernetic mask, ruby fists, all 28 frames, broad hammer, and eased run and combat motion. No changes to hitboxes, attacks, movement, or enemy logic.

Verified all 12 poses in both directions, 144 carry renders without cap pixels, and one hammer in the sweep. A 260-tick scripted game replay matched current main for position, velocity, HP, wards, attack stages, enemy state, and discrete poses. Release and debug builds passed. Browser only, not the Android build.

## Follow-up: running stride and hammer reach

- The free cybernetic arm is split from the same painted run atlas at load time. Its shoulder, elbow and forearm counter-swing with the legs. The forearm comes forward at hip height, not straight back into the cape. The render-only arm interpolation does not alter the original twelve body/contact poses, mask, or foot placement.
- In shoulder carry, the straight haft's head-to-hand span is 27% longer before pose transforms. The run's shallower carry angle puts the head farther back and the shaft through the gripping hand, with no exposed ruby cap. Full attack geometry, attack reach, timings and hammer head size are unchanged.
- Verified 192 carry draws in both directions: one articulated arm, one painted hammer hand, and no pommel pixels. A 260-tick Chromium replay matched the prior build's simulation, attack phases and pose selection exactly. Built and reviewed the preview; this is not an installed Android build.
