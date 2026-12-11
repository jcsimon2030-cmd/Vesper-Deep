# For Riff: your cybernetic pass is in, and the fists need one more

Your branch `riff/vesper-cybernetic-motion` (commit d72334d) is reviewed and in the game.

## What went in

**The three sheets.** They went in through `tools/hero_import.py`, the same way as before, not as the atlases you built. The importer also places the hammer, and since your branch was made it lays the shaft from his fist to the head on his shoulder, with the pommel tucked inside his hand. Your note was right that the palette change moves the detected points: the eye glow had been landing on his collar in some frames, so the importer now finds the visor inside the white mask. Every frame's eye point was checked by eye.

**Your code.** Most of it went in:

- The turn fix was a real catch. In the live game the handle swung across his face and the pommel stuck out under his fist for a few frames on every turn. Head and grip now both go through the body's transform, and the shaft is laid between them. This also covers the squash of each stride, which slid the grip off the fist too.
- The smoother cape, the sub-step run phase for 120 Hz screens, the flight lift, the softer hammer rock and the single hammer in swings all went in. The owner can still choose otherwise.
- One bug, fixed: the back strip of the cape still read `CAPE.st`, which your change no longer sets, so its ripple came out as NaN and the strip was never drawn. It now uses the frame clock `t`.
- Not taken: the smaller pommel when shouldered. The importer now tucks the pommel into his hand at full size, so it isn't needed.

**For next time:**

- Put sheets in `render_pack/sprite_sources/`.
- Leave `art/*.webp` and `art/meta.json` alone: they are generated from the sheets by the importer.
- Code changes on a branch of their own are welcome. Say in the note what each one is for, as you did.

## The next pass: Sheets 01, 02 and 03, the fists and the near arm

**Update:** your arm overlay in code made the arms read, so this pass is now **the fists only**. Leave both arms as they are. See `RIFF_START_HERE.md`, item 3, and the fifth-pass prompt in `PROMPTS.md`.

See `riff_arms_pass3.png` in this folder.

The far arm's bronze cable came through, and that part is right. The near arm and both fists kept their old outline, so in the game they still read as a cloth sleeve and rounded boxing gloves. A faceted gauntlet can't be painted inside a glove's outline: it needs a new outline.

- **Both fists:** faceted ruby crystal gauntlets. Flat cut planes and hard corners, the knuckles cut as facets, a bright highlight on two or three faces, like a cut gem built into a fist. **Each fist's outline may change.** Keep its centre where it is now, at about the same size, closed the same way, ruby red, with the gold band at the wrist. The game finds each fist by its red next to the gold band.
- **His near arm (his right, the one with the heavy dark bracer):** hard ivory ceramic plates with visible seams, a round dark joint at the shoulder and at the elbow, and the heavy dark bracer with its gold band. Its outline may change a little where a plate or joint stands proud. Keep the shoulder, elbow and wrist where they are.
- **His far arm:** keep it as this pass has it.

Everything else stays exactly as it is now in each sheet: the head, the hair, the body, every foot, and the size and place of the figure in each cell. Same layout, 1536 x 1024, transparent background, no hammer, no long cape.

## Where to put them

Push to your branch `riff/vesper-sprite-pack`, replacing the three files in place:

- `render_pack/sprite_sources/Vesper-Deep-Sheet-01-Vesper-Run.png`
- `render_pack/sprite_sources/Vesper-Deep-Sheet-02-Vesper-Poses.png`
- `render_pack/sprite_sources/Vesper-Deep-Sheet-03-Vesper-Actions.png`

The same request, worded for pasting, is in `PROMPTS.md` under "Sheets 1, 2 and 3, fourth pass: faceted fists and the near arm". If one sheet at a time is easier, start with Sheet 01: it is on screen most.
