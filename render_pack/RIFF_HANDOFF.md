# For Riff: what happened to your 15 sheets, and the one redo

Written after cutting your branch `riff/vesper-sprite-pack` (commit 6122da8) into the game. Main is ahead of your branch now: pull main first.

## What is in the game

| Sheet | Result |
| --- | --- |
| 01 Vesper, run | In the game. Twelve clean frames, on model. This sheet is the model for Vesper. |
| 02 Vesper, poses | In the game and every pose works. Needs the redo below. |
| 03 Vesper, actions | In the game and every pose works. Needs the redo below. |
| W Warden | In the game. Walk, strike, stagger and the armor coming off all play correctly. |
| 04 to 10 | Received, complete and clean. Not cut in yet; they follow once Vesper is finished. |
| 11 to 14, the birds | Received. They are a new enemy type, so they wait for the owner's decision. |

Your notes were right and are handled: the farther-back grip in Sheet 2, the punch and recoil moved off the cut lines in Sheet 3, and Rue facing screen-left (she is mirrored at import).

## The redo: Sheets 02 and 03, head only

See `vesper_head_sheet1_vs_2_3.png` in this folder. Left is your Sheet 01 head, which is right. Middle and right are the heads from Sheets 02 and 03.

In Sheets 02 and 03 his mask is rounder and smaller, and the eyes are soft almonds. In Sheet 01 the mask is cut in flat planes with a pointed chin, about a quarter of his height, and the eyes are sharp, angular and yellow. In the game the two are shown one after the other, so his face changes every time he stops running or attacks.

The cause is on this side: the pose guides for Sheets 02 and 03 were cut from the older sprites, which had the round mask. Where a guide's head disagrees with Sheet 01, Sheet 01 wins.

Repaint Sheets 02 and 03 with the Sheet 01 head in all sixteen frames:

- the mask in flat cut planes with the pointed chin, at the size it has in Sheet 01;
- the sharp angular yellow eyes of Sheet 01;
- the chin resting on the collar where it rests now, so the head stays in place.

Change nothing else. Every pose, hand and foot stays exactly where it is in your current Sheets 02 and 03, at the same size and in the same place in each cell. The game finds his fists, feet and eyes by position, so anything that moves has to be placed again by hand.

Unchanged from before: 1536 x 1024, transparent background, 4 columns by 2 rows, no hammer, no long cape.

## Where to put them

Push to your branch, replacing the two files in place:

- `render_pack/sprite_sources/Vesper-Deep-Sheet-02-Vesper-Poses.png`
- `render_pack/sprite_sources/Vesper-Deep-Sheet-03-Vesper-Actions.png`

The same request, worded for pasting, is in `PROMPTS.md` under "Sheets 2 and 3, second pass: the head from Sheet 1".
