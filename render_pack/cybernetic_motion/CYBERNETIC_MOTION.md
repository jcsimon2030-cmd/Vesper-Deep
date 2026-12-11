# Cybernetic Vesper: motion handoff

Draft review only. Built on main `df2c5bc`, preserving Claude's latest imported cybernetic art and separate bird integration. The three 1536 × 1024 source PNGs in this folder are original paint references; the renderer separates the hand layers from the current game atlases at load time. No new source paint or gameplay mechanics.

On main, the three source PNGs are left out to keep the repository light (the game reads the atlases, not these); they stay on Riff's branch `riff/level1-enemy-moves`.

## Two hands on the hammer while running

This supersedes the free-arm pump. The front painted fist remains the primary grip. The second fist is positioned on the same straight shaft, 50 atlas pixels toward the hammer head, and its elbow bends to reach it. The brace rocks gently with the stride instead of the arms swinging independently. Both grip points share the same transform during turns and squash. The carried shaft remains 27% longer and the ruby cap stays hidden in carry. The cape stays behind the arms. The existing twelve painted steps and their planted contacts are unchanged; the brace has smooth in-between motion.

## The first hammer swing

The first light hit is the existing crystal jab, with the hammer shouldered. The first actual hammer sweep previously drew a weapon pivot outside the painted fists. The sweep now uses the same centre, facing, and interpolated angle for the paired painted gauntlets and the weapon, with the fingers drawn over the shaft. No second hammer or afterimage is added. The overhead poses and attack reach, timings, collision and damage are not retimed.

## Verified

- Chromium replay: 260 controlled game ticks, with positions, movement, health, wards, attack stages and authored body poses equal to the previous draft. No page errors.
- 192 carry samples in both directions, sampled twice per simulation tick: the support fist stayed on the visible shaft and no carry drew pommel pixels.
- 104 first-sweep samples in both directions, sampled twice per tick: exactly one weapon whose anchor and rotation matched the two-fist overlay.
- Standalone release and debug builds. The comparison is from the game renderer, not Fold footage. No merge or native package at this stage.

## Follow-up: rebuild the grounded first sweep

The previous pivot fix could rotate the two fists with the hammer, but it left the elbows and shoulders parked in one painted pose. The grounded rising sweep now uses nine connected poses from load through recovery, interpolated through the waist and both arms. The far arm sits behind the torso, the near arm is connected through its own elbow, and each gauntlet keeps its place on the haft while turning at its wrist. The feet use the original planted cel. The slim trail follows the hammer so it no longer masks the transition.

Scope: grounded forward combo stage 1 (first hammer blow after the crystal jab). The two-handed run, airborne attacks, finisher, heavy attack, damage and active hit regions are not changed. Uses the same source art; the new poses are generated in the renderer, not new painted sheets.

Verified on the bird-integrated base: 260 replay ticks with identical attack regions and simulation, plus 136 diagnostic swing renders in both directions with four samples per tick. The comparison is deliberately slowed to reveal the pose changes.

## Follow-up: readable arm construction and cast scale

The two prosthetics now have different silhouettes at gameplay resolution: a segmented ivory forearm with an exposed bronze cable and stowed cyan port, and a heavy graphite hammer forearm with a bronze piston. Both retain the ruby fists, metal elbow bearings, and the established mask, hair and cape. The arm art is attached to the existing pose atlas and to the articulated two-hand run and first sweep; it does not add a third limb, a new weapon, or usable grapple controls.

Vesper's draw-only sprite is 14% larger. On the measured lineup, his idle silhouette is 98 game px instead of 86. Nell is 84, Rue 89 and Orren 109. The Tender (116) and Warden (124) retain their larger silhouettes; bird draws are unchanged. All ground anchors are preserved. Canvas render scale is separate from the existing simulation scale, so collision, reach, attack phases and NPC interactions aren't rescaled.
