# For Riff: a new title painting of Vesper

## Second pass: the hammer and his build (done: your 2f86421 is in the game)

Your painting is in the game as the title art, and the arms, fists, mask, cape, Morrow and the background are right. Two things are not, and the owner caught the first one straight away. `title_hammer_scale.jpg` shows both, with the game's Vesper and yours scaled to the same height.

1. **The hammer is far too small.** In yours, it is under half his height and its head is about a sixth of his height. In the game, the hammer is **as long as he is tall** and its head is **about half his height**: it is oversized on purpose. The brief below asked for it ("It is huge, as in the game"). Paint it at the game's size:
   - on his near shoulder, in his right fist, with the handle in plain sight from the fist up to the head;
   - the head **behind and above his shoulder**, mostly inside the painting's clear box (it may run a little past its top edge);
   - the same hammer otherwise: purple-grey head, gold bands, the red octagonal gem, a ribbed handle.
2. **His build.** You gave him long legs and a small mask. In the game and on the design sheet he is **stocky**: the mask is about **a quarter of his height** and sits straight on the collar, with a short, solid body under it. Match the game's proportions, so the title and play show the same hero.

Keep everything else exactly as it is: the pose, the camera, the lighting, Morrow, the towers and the background. Same size (1024 x 1536), same branch (`riff/title-art`), same file name. Claude makes the in-game version from it.

---

The owner's call: the title screen needs new art. The painting on the right of the title screen is the old Vesper: a plain blue suit and cartoon red fists, with no prosthetic arms. It no longer matches the Vesper in the game. `title_now.jpg` shows the screen as it is.

One painting replaces it. It goes where the old one is, on the right side of the title screen, beside the logo.

## The painting

- **1024 x 1536 (portrait, 2:3), no text, no logo, no frame or border.** Paint the background in; it is not a cut-out.
- **Vesper as he is in the game now, from your Sheet 01 and the owner's design sheet** (the owner attaches the design sheet; it is not in the repository). Fix the design sheet's back view first (`RIFF_DESIGN_SHEET_CAPE.md`) and paint from the corrected sheet:
  - the white faceted mask with glowing amber eyes, as on Sheet 01, sitting straight on the collar with no neck showing;
  - the huge red mane;
  - the short indigo mantle with the bronze clasp of three cyan gems;
  - the segmented ivory prosthetic arms: plates over dark round joints, a bronze cable along the far forearm;
  - dark bracers with gold bands, and faceted ruby crystal gauntlets (cut crystal with hard facets, not round gloves);
  - the navy bodysuit, brown boots, and the long indigo cape with its teal rim, lifting a little.
- **The hammer on his near shoulder, in his right fist,** with the handle in plain sight from his fist up to the head. It is the gem hammer from the design sheet: a purple-grey head, gold bands, the red octagonal gem, a ribbed handle. It is huge, as in the game.
- **Three-quarter view, turned toward the left of the picture,** toward the logo. He is standing, weight on one leg, calm and ready. He is not mid-swing.
- **Morrow at his shoulder,** a little above and behind him, as she flies in the game: celadon and ivory, violet wings, the amber seed.
- **Behind them, the Deep:** a dark crystal cave in deep blues and teals, the broken shapes of old bell towers, and cyan lattice dust drifting through the air. Far above, through a crack in the cave roof, one small cold light, very far away, as if something up there is listening. Keep it small and easy to miss; it is the first hint of the High Choir.
- **Mood:** ethereal, dark and gritty, techno meeting nature. Keep it serious; no jokes in this one.

## Where things go in the frame

The game fades the painting's edges into the live scene behind it: the left 30% fades in, the right 15% fades out, the top 14% fades in and the bottom 20% fades out. `title_guide.png` shows those zones.

- His mask, his gauntlets and the hammer's head must sit **inside the clear box**, the box that stays fully visible.
- Put Vesper's figure toward the right of the picture, so the fade on the left falls on cave and dust, not on him.
- Keep the edges dark and quiet: no bright shapes in the fade zones.

## Push it

Push it on your own branch, `riff/title-art`, as `render_pack/sprite_sources/Vesper-Deep-Title.png`.

## What the game does with it

Claude scales it to 720 x 1080 for the game (the most the canvas ever draws), checks it on the title screen at full size and on a phone, then puts it in when the owner says yes. The logo and the words stay as they are.

The same request, worded for pasting, is in `PROMPTS.md` under "The title painting".
