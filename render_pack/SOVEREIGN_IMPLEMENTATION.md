# Obsidian Sovereign animation pass

This draft replaces the Level 1 finale's placeholder rendering with an articulated, painted sprite rig. The model has six obsidian blade vanes on each wing, a separate eight-pointed halo, a closed helm, two jointed three-claw arms, and a hanging cable/root bundle. The heart and phase-two rose lighting are separate from the base material. No legs or character are hidden in the armor.

- `art/sovereign.webp` and `art/sovereign.json` are the 8-part game atlas and pixel regions.
- `src/76_sovereign.js` poses the same model for sleep, opening hover, dive, floor shockwave, debris call, barrage, slam, exposed recovery, rage, and defeat. Motion interpolates between poses and each wing vane articulates separately rather than swapping between flat drawings.
- `tools/sovereign_pack.py` recreates the atlas from the original transparent 1536 × 1024 eight-part sheet in row-major order: torso / vane / helm / halo, upper arm / forearm / claw / roots. On main that sheet is left out to keep the repository light; it is `render_pack/sprite_sources/Vesper-Deep-Sovereign-Parts.png` on Riff's branch `riff/obsidian-sovereign`.
- The old render is only a fallback before the texture decodes. Original dive, shockwave, ceiling drop, slam, and barrage still use their existing attack timings. The new fight rules are listed below.

## Verify

Build with `python tools/build.py --debug`, then run `node tools/sovereigntest.mjs` with Playwright Chromium installed. The checks cover texture load, 33 phase/state combinations, both phases’ regular Guard dive parries, the new attacks and player counters, the half-health transition, normal damage while exposed, then rescue, victory and save/reload. This is browser QA, not a full level playthrough or a native Android test.

## Encounter revision

- **Phase I:** The wing rake commits to one direction and lights the exact low lane before making a gold sweep. Jump over it, or bait it and punish the lowered core. No passive hover damage.
- **50% health:** The outer shell folds and sheds. The inner body spreads, the upper three blade vanes per side detach, and a second counter-rotating halo opens. The next phase starts after a protected, harmless molt. Old hit regions and projectiles clear before the reveal.
- **Phase II:** Red crystal pillars lock three columns before they strike. Move into the gap, then punish the boss as it drops. The gold heart lance aims once and holds the firing line; parry the visible projectile back with Ward, and the return knocks it to the ground. It still uses the double dive, barrage, ceiling drop, and dive slam.
- **Rescue:** The Sovereign is an empty shell, not a trapped host. Three woodland birds are visibly held in the lattice cages around the Sanctum. When the shell breaks, the cages burst apart one by one and the birds fly free, with their game chirps. Victory opens the exit and saves the three distinct birds together; unlike the Tuned, they do not add to the people count. Existing completed saves get those three slots without replaying the scene or counting twice. Level 1 now holds eight armored bird rescues and three boss rescues.
