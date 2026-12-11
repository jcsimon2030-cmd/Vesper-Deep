# For Riff: new enemies, new enemy frames, and Vesper's claw

The owner's note on level 1: the enemies "all look the same" and "aren't really doing anything." Claude has given every enemy more moves in code, added one new enemy made of the dust itself, rebuilt where enemies stand, and built the claw. What code can't fix is the look: there are only three Tuned bodies in the game, and nine of the enemies are the same Tender. This note asks for the paintings that fix that.

Four sheets, in this order. Each one goes on your own branch, in `render_pack/sprite_sources/`, never on main.

| # | Sheet | What | Grid | Attach |
|---|---|---|---|---|
| 15 | `Vesper-Deep-Sheet-15-The-Lamplighter.png` | a new Tuned: very tall, carries a pole lantern | 4x3 (`grid_4x3.png`) | Sheet W (the Warden) for the look of the Tuned |
| 16 | `Vesper-Deep-Sheet-16-The-Penitent.png` | a new Tuned: low, crawls on floors, walls and ceilings | 4x3 | Sheet W |
| 17 | `Vesper-Deep-Sheet-17-Tuned-New-Moves.png` | new frames for the Warden, Tender and Courier moves that were added in code | 4x3 | Sheet W, and `foes_now.jpg` (the three Tuned as they are in the game, frames 0–11) |
| 18 | `Vesper-Deep-Sheet-18-Vesper-Claw.png` | eight poses of Vesper with the claw | 4x2 (`grid_4x2.png`) | Sheets 01–03, the design sheet |

Same rules as before:
- one figure per cell, all standing on the cell's floor line;
- the same size from frame to frame;
- a plain flat background that Claude can key out;
- no text in the cells.

## What the new build does (so the paintings match it)

All of this is built and tested in Claude's copy. It goes on main when the owner says yes.

- **The claw.** Vesper fires a three-pronged gold claw on a bronze cable from the gauntlet that is out in his punch (Sheet 03, frame 1). The hammer stays in his other hand.
  - At a bronze anchor ring hung from the rock, it reels him up to the ring.
  - At a light enemy, it drags the enemy to him, off balance.
  - At the Warden's shield, from the front, it wrenches the shield aside.
  - Rings hang in the Sunken Span. A new loft above it can only be reached with the claw.
- **The Warden** keeps its slam and gains a **shield rush**: it lowers its shield and charges about five tiles. It stops at ledges and walls.
- **The Tender** keeps its lunge and gains a **root snare**: it plants its blade, a gold mark shows under Vesper's feet, and dark thorns tipped with green crystal burst from the floor there.
- **The Courier** fires a **burst of three** bolts on every third shot, and **hops back** when Vesper gets close.
- **The patrol bird** drops a falling shot when it passes over him.
- **The Swarm (new, no painting needed).** Loose lattice dust:
  - it lies on the floor as a faint shimmer, and rises when Vesper comes near;
  - it hangs in the air as a dark knot threaded with teal lines around one lit crystal heart;
  - it pulls into a fist and throws a spear of dust;
  - struck, it blows open and the heart turns gold.

  The game draws it with code. If you ever want to paint it, a single sheet of the knot, the fist and the blown-open state would be welcome, but it is not needed.

## Sheet 15: The Lamplighter

A Tuned who once lit the choir's lamps. Very tall and thin, about one and a half times the Tender's height: the figure stands about 440 px in a 507 px cell. It carries a long pole with a caged lantern of singing crystal at the top, and the lantern is the brightest thing on it. Its robe hangs in strips, and lattice crystal grows along the pole and up one arm.

Its outline must read as **one tall vertical line** from across the room, unlike anything else in level 1.

| Cell | Pose |
|---|---|
| 0–3 | walk: slow, the pole planted and lifted like a staff, the lantern swinging a little |
| 4 | idle: the pole upright, the lantern at its height |
| 5 | **sweep tell:** the pole drawn back over its shoulder, the lantern low behind it |
| 6 | **sweep top:** the pole straight up, the body stretched to its full height |
| 7 | **sweep strike:** the pole brought down in front, the lantern near the floor at full reach, about two Vesper-widths ahead |
| 8 | **planted, open:** the pole stuck in the floor, the body bent over it, catching its breath |
| 9 | **kindle:** the lantern raised high in both hands, the light flaring. In the game this lights up the nearby Tuned. |
| 10 | hurt |
| 11 | down: crumpled, the lantern on its side, still glowing |

## Sheet 16: The Penitent

A Tuned who crawls. It moves on hands and knees, its back grown over with a shell of lattice crystal. It is low and long: about 160 px tall and 360 px long in the cell.

Its outline must read as **one low horizontal line**, under Vesper's knee height. In the game it also clings to ceilings, so paint the ceiling poses upside down in their cells, with the hands and knees up against the top edge of the cell.

| Cell | Pose |
|---|---|
| 0–3 | crawl: a four-beat crawl cycle on the floor |
| 4 | idle: crouched, the head lifted and turned to listen |
| 5 | **scuttle tell:** pressed flat, the weight back on its haunches, coiled |
| 6 | **scuttle:** a low lunge along the floor, the arms reaching out flat in front. In the game Vesper has to jump it. |
| 7 | **on the ceiling:** upside down, clinging, the head hanging and turned down |
| 8 | **dropping:** it lets go of the ceiling and falls, the arms spread wide |
| 9 | **on its back, open:** flipped over after the drop, the limbs scrabbling, the shell on the floor |
| 10 | hurt |
| 11 | down |

## Sheet 17: new frames for the three Tuned

The same three bodies as now (`fr_tender`, `fr_courier`, `fr_warden` in the game). Keep each one's size and look exactly. These are extra frames for the new moves.

| Cell | Who | Pose |
|---|---|---|
| 0 | Warden | **rush tell:** the shield brought down and forward, the head tucked in behind it, one foot back |
| 1 | Warden | **rush stride A:** charging, leaning hard into the shield |
| 2 | Warden | **rush stride B:** the other foot forward |
| 3 | Warden | **shield wrenched:** the shield pulled out to the side and the arms flung wide, open to a blow (after the claw) |
| 4 | Tender | **root plant:** the blade driven point-down into the floor with both hands, kneeling over it |
| 5 | Tender | **root hold:** the same, with the shoulders hunched and the arms shaking, pushing down |
| 6 | Tender | **root pull:** wrenching the blade back out of the floor, off balance |
| 7 | Tender | **yanked:** pulled forward off its feet by the claw, stumbling, its arms out |
| 8 | Courier | **hop crouch:** crouched low, the cannon held close to the chest |
| 9 | Courier | **hop back:** in the air, moving backwards, the knees up and the cannon still pointed forward |
| 10 | Courier | **landing:** landing on its feet, one hand on the floor |
| 11 | Courier | **burst:** the cannon braced at the hip, the recoil of rapid fire |

## Sheet 18: Vesper's claw

Vesper exactly as in Sheets 01–03: the cybernetic arms, the ruby fists, the cape, the hammer. The claw fires from the fist that is out in Sheet 03, frame 1, and the hammer stays in the other hand. Paint the claw itself as a small three-pronged gold claw with a short length of bronze cable. The game draws the rest of the cable.

| Cell | Pose |
|---|---|
| 0 | **throw forward:** the arm shot straight out, the hand open, the claw just leaving it |
| 1 | **throw up:** the arm straight up over the head, the body stretched |
| 2 | **throw down-forward:** in the air, the arm flung down and forward |
| 3 | **reeled forward:** pulled along through the air almost flat, the arm out in front holding the cable, the hammer and cape trailing |
| 4 | **reeled up:** pulled straight up, the legs hanging and the cape streaming down |
| 5 | **let go:** the jump off the end of a reel, tucked, the hammer coming round |
| 6 | **haul:** standing, leaning back hard, hauling an enemy in on the cable |
| 7 | **wrench:** twisting the whole body to one side to rip a shield away |

## Prompts

Paste one of these with the sheet's attachments:

- **Sheet 15:** "A 4x3 sprite sheet on the attached grid: a new enemy for Vesper Deep called the Lamplighter, in the same painted style and with the same lattice-crystal corruption as the attached Warden. Very tall and thin, carrying a long pole with a caged crystal lantern at the top. Twelve poses, one per cell, standing on each cell's floor line, the same size in every frame, on a flat plain background. The poses are listed in the attached note, Sheet 15."
- **Sheet 16:** the same wording, "called the Penitent: a crawling figure on hands and knees with a shell of lattice crystal on its back", poses from Sheet 16.
- **Sheet 17:** "Twelve extra frames for the three existing enemies in the attached sheets, matching them exactly in size, colour and design", poses from Sheet 17.
- **Sheet 18:** "Eight poses of Vesper, matching the attached Sheets 01–03 exactly", poses from Sheet 18.

## What Claude does with them

Claude cuts and registers the frames with the importers, and times each pose to the moves above. Then Claude films each move frame by frame next to Vesper and sends the owner the contact sheets before anything goes to main.
