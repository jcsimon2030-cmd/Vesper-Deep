# Cybernetic Vesper: motion handoff

Draft review only. Built on current main `68df9f1`, preserving Claude's latest imported cybernetic faces, arms, fists, and eyes. The three 1536 × 1024 source PNGs in this folder are original paint references; the renderer separates the hand layers from the current game atlases at load time. No new source paint or gameplay mechanics.

## Two hands on the hammer while running

This supersedes the free-arm pump. The front painted fist remains the primary grip. The second fist is positioned on the same straight shaft, 50 atlas pixels toward the hammer head, and its elbow bends to reach it. The brace rocks gently with the stride instead of the arms swinging independently. Both grip points share the same transform during turns and squash. The carried shaft remains 27% longer and the ruby cap stays hidden in carry. The cape stays behind the arms. The existing twelve painted steps and their planted contacts are unchanged; the brace has smooth in-between motion.

## The first hammer swing

The first light hit is the existing crystal jab, with the hammer shouldered. The first actual hammer sweep previously drew a weapon pivot outside the painted fists. The sweep now uses the same centre, facing, and interpolated angle for the paired painted gauntlets and the weapon, with the fingers drawn over the shaft. No second hammer or afterimage is added. The overhead poses and attack reach, timings, collision and damage are not retimed.

## Verified

- Chromium replay: 260 controlled game ticks, with positions, movement, health, wards, attack stages and authored body poses equal to the previous draft. No page errors.
- 192 carry samples in both directions, sampled twice per simulation tick: the support fist stayed on the visible shaft and no carry drew pommel pixels.
- 104 first-sweep samples in both directions, sampled twice per tick: exactly one weapon whose anchor and rotation matched the two-fist overlay.
- Standalone release and debug builds. The comparison is from the game renderer, not Fold footage. No merge or native package at this stage.
