# Obsidian Sovereign animation pass

This draft replaces the Level 1 finale's placeholder rendering with an articulated, painted sprite rig. The model has six obsidian blade vanes on each wing, a separate eight-pointed halo, a closed helm, two jointed three-claw arms, and a hanging cable/root bundle. The heart and phase-two rose lighting are separate from the base material. No legs or character are hidden in the armor.

- `art/sovereign.webp` and `art/sovereign.json` are the 8-part game atlas and pixel regions.
- `src/76_sovereign.js` poses the same model for sleep, opening hover, dive, floor shockwave, debris call, barrage, slam, exposed recovery, rage, and defeat. Motion interpolates between poses and each wing vane articulates separately rather than swapping between flat drawings.
- `tools/sovereign_pack.py` recreates the atlas from the original transparent 1536 × 1024 eight-part sheet in row-major order: torso / vane / helm / halo, upper arm / forearm / claw / roots.
- The old render is only a fallback before the texture decodes. Boss state, collision boxes, attack timings, effects, and exit logic remain unchanged.

## Verify

Build with `python tools/build.py --debug`, then run `node tools/sovereigntest.mjs` with Playwright Chromium installed. The checks cover texture load, 22 phase/state combinations, a live dive parry in each phase, an ordinary attack against the downed boss, and the exit opening on defeat. This is browser QA, not a full level playthrough or a native Android test.
