# For Riff: the story stills for level 1

The level 1 words are in the game (commit 2049766). The camp now talks about a crash, a cradle and a ticket, and the player sees none of them yet. These paintings close that gap.

**Send every one of these to the owner, in your chat. Never GitHub.** The repository is public and story paintings stay out of it. Claude makes the small in-game versions.

## Rules for all of them

- Same painted style as your title repaint (`art/title.webp` on main): deep teal and violet cave light, warm amber accents.
- **No lettering.** Leave every screen, card and label blank or blurred. Claude sets the words in the game so they read exactly. Painted text comes out garbled.
- No real people's likenesses, no company names, no logos, no flags, no year anywhere.
- In the memories Vesper is **before the ship**, and how he looked then is not decided yet (the mask, the arms). So keep him open: red hair, ordinary work clothes, face turned away or in shadow, arms out of frame or in a work coat and gloves.

## The five paintings

| # | What | Size | Where it goes in the game |
|---|---|---|---|
| S1 | **The crash, from inside.** Seen through a cracked round window: a bright shoreline far below, falling away, and fire licking the window's edge. One red warning light inside. Nobody visible. | 1920 x 1080 | The first seconds of a NEW DESCENT, with a radio line under it |
| S2 | **The crashed cradle.** A one-person escape pod, half buried in the cave floor, split open, still smoking. Ribbed white shell gone black at the scorch marks, one long gash, a seat inside with its straps cut, and a small round clock set in the panel above the seat, its face blank. Side view. | Transparent PNG, about four times as long as Vesper is tall (check against `grid_4x3.png` and his sheets) | In the level, up past the Nave, where Rue says it is |
| S3 | **The ticket.** A worn boarding card, close up on a dark cloth, a corner burned. A small ring-shaped emblem (a plain ring, not a real brand). Blank lines where the printing goes, and one round ink stamp in a script nobody can read. | 1600 x 900 | When Vesper looks inside the cradle |
| S4 | **Memory one: the buyout.** A plain workplace at shift change. A wall screen showing a rota (blank rows), one row lit red. Vesper stands before it, seen from behind. Beside him his supervisor, a woman with a tablet, reading it twice. Cold light. | 1920 x 1080 | At a rest stone early in the level |
| S5 | **Memory two: the offer.** A small room at night. A screen shows sunlight on a great ring in space above the world; one empty checkbox under it. Vesper's gloved hand on the screen, steady. | 1920 x 1080 | At a rest stone a few stops later |

## The words that go with them (Claude sets these; don't paint them)

- **S1:** a voice on the radio, breaking up: "...say again, seat four-one-seven..."
- **S3:** ACRE ABOVE · FIRST FLIGHT · SEAT 417 · VESPER · ONE WAY · CLEAN START ELECTED
- **S2 and S3 together:** the ticket and the cradle's clock tell how far apart the two flights were. The owner sets the exact readings later. No year on either.
- **S4:** BUYOUT ACCEPTED beside his name. "I believe you." She tries everything she has. The screen thanks her for her feedback. On Friday her name is gone from it too. Nobody did it. It was done in his name.
- **S5:** ACRE ABOVE. A seat above the world. Keep your skills. Leave the rest behind. One box: I consent to a clean start. His hand didn't shake. That's the part he remembers.

## Already running in the game (commit a392d0d)

S1, S4 and S5 play now as words on dark, in `src/78_scenes.js`: the radio line opens every NEW DESCENT, the buyout comes back at his second rest stone, the offer at his third. When the paintings arrive Claude drops each into `SCENE_ART` and the words lie over it, the painting at about half strength under a dark wash. So:

- **Keep the middle third of the frame quiet** (no faces, no bright light there): the words stack in a column at the centre.
- The painting is scaled to cover 16:9 and cropped at the edges on phones, so keep what matters inside the centre 80%.
- S2 and S3 are not in the game yet; they wait for the cradle.
