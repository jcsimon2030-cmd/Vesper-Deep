# Vesper Deep: production brief for the design chat

**Riff: what to do next, in order, is in `RIFF_START_HERE.md`.**

This is written for the ChatGPT chat that designed the cast. It already knows how everyone looks, so the brief only tells it what it can't know: how the game uses a drawing.

1. In that chat, paste **the brief** once (attach your Vesper design sheet again so it is in front of it).
2. Then send one sheet per message: attach the files in the table and paste that sheet's message.
3. Send every finished sheet back to me as the original PNG file (not a screenshot), with the sheet's name.

**Order that matters:** Vesper first. Sheet 1 is his run, the thing most wrong with him in the build today, and sheets 2 and 3 replace everything else he does. Sheet W, which replaces the rough stand-in Warden, comes after those.

| Sheet | What | Attach with the message |
|---|---|---|
| Brief | Paste once | your Vesper design sheet (or `hero_design_crop.png`) |
| 1 | Vesper's run cycle, 12 frames | `run_guide.png` |
| 2 | Vesper's poses, 8 frames | `poses_guide.png` |
| 3 | Vesper's actions, 8 frames | `actions_guide.png` |
| W | The Warden facing his shield, 12 frames | `warden_design.png`, then `warden_guide.png` |
| 4 | Morrow, 8 frames | your Morrow painting + `grid_4x2.png` |
| 5, 6, 7 | Nell, Orren, Rue, 8 frames each | your three-NPC painting + `grid_4x2.png` |
| 8, 9, 10 | The Cantor, the Seam Regent, the Mirror Heir, 12 frames each | your three-villain painting + `grid_4x3.png` |

---

## The brief (paste once)

```
You designed this game's cast: Vesper, Morrow, Nell, Orren, Rue, the Cantor, the Seam Regent and the Mirror Heir. Those designs are going into the playable build now, and this is the brief for the next stage: turning them into animation sheets the game can play.

I'm not asking for new designs. Your designs are the authority on how everyone looks. What you don't have yet is how the game uses a drawing, so that is what this brief covers.

HOW THE GAME USES A SHEET
- The game is a 2D side-view action platformer in HTML5 Canvas at 960 x 540. Characters stand about 100 to 130 pixels tall on screen, so every shape has to read at that size.
- An animation sheet is a grid of frames. The game cuts the grid apart by position, plays the frames in order, and pins each one to the ground by the character's feet. It mirrors the drawing to face the other way.
- So three things break a sheet however good it looks: a character who changes size from frame to frame, a character who drifts out of place in their cell, and a frame that crosses into its neighbour.

THE POSE GUIDES
With most requests I attach a pose guide: a grid with a rough figure in every cell. Some are flat-colour mannequins and some are old or cut-up art. They are ugly on purpose. They were worked out against the game's own movement, so:
- From the guide take exactly: the grid, the frame order, the pose, the figure's size, where it sits in its cell, which way it faces, and how high each foot is.
- From your design take everything else: the look, the colours, the materials, the line and the finish.
- Where the guide's drawing disagrees with your design, your design wins. Where your instinct disagrees with the guide's pose or placement, the guide wins. If you think a pose is wrong for the character, tell me in a sentence and draw it the guide's way anyway.

EVERY SHEET
- 3:2 landscape at the largest size you can make, transparent background, PNG.
- One character per sheet, one figure per cell, the same size and proportions in every cell.
- Clear empty space around every figure. Nothing cropped and nothing touching a neighbour.
- No text, numbers, labels, grid lines, borders, floor, cast shadows, glow halos, dust, sparks, beams or sound rings. The game adds every effect itself.
- Your painting style, simplified to hold at sprite size: bold dark outlines, flat cel shading with one shadow tone and small highlights, crisp edges.
- Hair, cloth, tails and feathers change a little in every frame, like one wave passing through them. That is what makes a character look alive in play.

VESPER, FOR THE ENGINE
How the build handles him:
- He is drawn side-on, facing right. His right arm (ivory shoulder plate, heavy dark bracer) is the one nearer the viewer and carries the hammer. His left arm (the segmented one with the bronze cable) is on the far side.
- No hammer in any frame. The game draws the hammer as its own piece so it can swing it. Where a hand holds the shaft, draw the fist closed in the same place around nothing.
- No long cape tail. The game draws it and moves it with his speed. Paint only the short mantle and the bronze clasp.
- Paint the three cyan gems in the clasp flat, with no glow. The game lights and dims them as his ward is spent.
- Two things have gone wrong in earlier attempts by other tools. The mask came out round: it keeps its flat cut planes and pointed chin at every angle, is about a quarter of his height, and sits on the collar with no neck showing. And the arms came out like cloth: they are hard ceramic and metal with visible joints.

HOW WE'LL WORK
- One sheet per message. I name the sheet, attach its guide and list the frames.
- Before the first sheet of each character, give me the five or six features you will hold constant in every frame, in your own words. That is our checklist.
- Check each sheet before you show it to me: the right number of cells, everyone the same size and in place, the right facing, and nothing in it that the game is meant to draw. If it fails, redo it first.
- Under each sheet, tell me in a line or two anything you changed from the guide and any frame you're unsure of.

Reply with Vesper's checklist and wait for the first sheet. Don't draw yet.
```

---

## Sheet 1: Vesper's run cycle (attach `run_guide.png`)

```
SHEET 1: VESPER, RUN CYCLE. 12 frames, 4 columns by 3 rows, read left to right, top to bottom. The guide is a flat-colour mannequin of him running, worked out so that his feet hold the ground at the game's run speed.

Paint Vesper over each mannequin, one for one. Keep from the guide, exactly:
- The legs. The lighter leg is his near (right) leg and the darker one is his far (left) leg. They swap front and back through the cycle, and no two frames share a pose.
- How high each foot is. In some frames one foot is planted and in others both are in the air. Don't bring any foot down to a ground line.
- His right fist closed in front of his chest, as if holding a shaft that rests on his right shoulder. The hand is empty.
- His left arm trailing behind him, with its gauntlet in view behind his back in every frame. Neither hand ever disappears.
- The forward lean and the height of his head.

The run should be smooth and flowing: long strides, very little bounce, and the mane and the back edge of the mantle streaming behind him.
```

## Sheet 2: Vesper's poses (attach `poses_guide.png`)

```
SHEET 2: VESPER, POSES. 8 frames, 4 columns by 2 rows. The guide shows an older version of him in each pose. Repaint all eight as your Vesper, in the same pose and the same place in each cell.

Top row: 1 standing ready. 2 winding up, both hands raised behind his head. 3 both hands straight overhead. 4 follow-through, bent low with both fists together near the ground in front of him.
Bottom row: 5 jumping up with knees tucked. 6 the top of the jump, curled. 7 falling with legs stretched and the mane blown upward. 8 landing in a deep crouch.

The old art holds a thin rod in several frames. Remove the rod and keep each hand closed exactly where it is.
```

## Sheet 3: Vesper's actions (attach `actions_guide.png`)

```
SHEET 3: VESPER, ACTIONS. 8 frames, 4 columns by 2 rows. The guide shows an older version of him in each pose. Repaint all eight as your Vesper, in the same pose and the same place in each cell.

Top row: 1 punch wind-up, one fist drawn back at the hip. 2 punch, one arm fully extended forward. 3 dash, the body stretched out flat and low, flying forward. 4 guard, both fists raised in front of the mask.
Bottom row: 5 hurt, knocked backward with the head thrown back and one foot off the ground. 6 wall slide, knees bent, one open hand reaching back and down. 7 skid, leaning back and braking with one open hand thrown forward. 8 two-handed swing, both fists together in front of the chest.

The old art holds a thin rod in several frames. Remove the rod and keep each hand closed exactly where it is. In frames 6 and 7 the open hand stays open.
```

## Sheets 2 and 3, second pass: the head from Sheet 1

The first renders of Sheets 2 and 3 are in the game and every pose works. Their head differs from Sheet 1's, because the guides for these two sheets show the older Vesper. Sheet 1 is the model.

```
SHEETS 2 AND 3, SECOND PASS. Your Sheet 1 (the run) is Vesper: that head is the model. Sheets 2 and 3 came back with a different head, because their guides show an older version of him: the mask there is rounder and smaller, with soft almond eyes.

Repaint Sheets 2 and 3 with the head from your Sheet 1 in every frame: the mask cut in flat planes with the pointed chin, about a quarter of his height, and the sharp angular yellow eyes. Where a guide's head disagrees with Sheet 1, Sheet 1 wins.

Change nothing else. Every pose, hand and foot stays exactly where it is in your current Sheets 2 and 3, at the same size and in the same place in each cell. Same layout, transparent background, no hammer.
```

## Sheets 1, 2 and 3, third pass: the arms and fists

The second pass is in the game. What is left: in all three sheets his arms came out as soft wrapped sleeves and his fists as rounded glossy gloves, so he has lost the cybernetic look of the design sheet. Attach `riff_arms_and_fists.png` and your Vesper design sheet.

```
SHEETS 1, 2 AND 3, THIRD PASS: ARMS AND FISTS ONLY. The head is right now in all three sheets; keep it exactly as it is.

In all three sheets his arms came out as soft wrapped sleeves and his fists as rounded, glossy gloves (circled in the attached picture). On your design sheet they are machines. Repaint them that way in all 28 frames:
- His near arm (his right, the one that carries the hammer): a hard ivory shoulder plate, a round dark joint at the elbow, and a heavy dark bracer with a gold band at the wrist.
- His far arm (his left): segmented ivory plates over dark joints, a round joint at the shoulder and at the elbow, and a bronze cable running down the forearm into the bracer.
- Both fists: faceted ruby crystal gauntlets. Flat cut planes, hard straight edges, a bright highlight on a few facets, like a cut gem built into a fist. No soft round knuckles, no glossy rubber.

Change nothing else. Every fist stays where it is now, at the same size, closed the same way, ruby red, with the gold band at the wrist. Every pose, foot and the body stay exactly where they are, at the same size and in the same place in each cell. Same layout, 1536 x 1024, transparent background, no hammer, no long cape.
```

## Sheets 1, 2 and 3, fourth pass: faceted fists and the near arm

The third pass gave the far arm its bronze cable, but the fists and the near arm kept their old outline, because the pass was painted inside it. This pass lets the fists' outline change. Attach `riff_arms_pass3.png` and your Vesper design sheet.

```
SHEETS 1, 2 AND 3, FOURTH PASS: THE FISTS AND THE NEAR ARM. Start from your third-pass sheets. The head, hair, body, feet and the far arm with its bronze cable are right; keep them exactly as they are.

The fists and the near arm still read as rounded boxing gloves and a cloth sleeve, because they kept their old outline. A faceted gauntlet needs a new outline, so in this pass the outline may change. Repaint in all 28 frames:
- Both fists: faceted ruby crystal gauntlets. Flat cut planes and hard corners, the knuckles cut as facets, a bright highlight on two or three faces, like a cut gem built into a fist. Keep each fist's centre where it is now, at about the same size, closed the same way, ruby red, with the gold band at the wrist.
- His near arm (his right, with the heavy dark bracer): hard ivory ceramic plates with visible seams, a round dark joint at the shoulder and at the elbow, and the heavy dark bracer with its gold band. Its outline may change a little where a plate or joint stands proud. Keep the shoulder, elbow and wrist where they are.

Change nothing else. Same layout, 1536 x 1024, transparent background, no hammer, no long cape.
```

## Sheets 1, 2 and 3, fifth pass: the fists only

This replaces the fourth pass. Your arm overlay in code made the arms read, so only the fists are left. Attach Sheets 01–03, your Vesper design sheet and `fists_now.png`.

```
SHEETS 1, 2 AND 3, FIFTH PASS: THE FISTS ONLY. Start from your current Sheets 01, 02 and 03. Everything except the two fists is right; keep it exactly as it is, both arms included.

In the game the fists still read as smooth red boxing gloves (see the attached close-up). Repaint both fists in all 28 frames as faceted ruby crystal gauntlets: flat cut planes and hard corners, the knuckles cut as facets, a bright highlight on two or three faces, like a cut gem built into a fist. The outline may change. Keep each fist's centre where it is now, at about the same size, closed the same way, ruby red, with the gold band at the wrist.

Change nothing else. Same layout, 1536 x 1024, transparent background, no hammer, no long cape.
```

## The Sovereign: the first level's final boss (attach `sovereign_now.png`)

The full request, with what the game does in each frame, is in `RIFF_SOVEREIGN.md`. Two steps: a design painting the owner approves, then three sheets.

```
THE OBSIDIAN SOVEREIGN, STEP 1: THE DESIGN. "Mind of the lattice. Keeper of the Tuned." The governing mind of the nanotech dust that controls the Tuned, wearing the largest shell it could build. Not a person in armour.

A helm with a visor and flat pale violet eyes; a halo of cut crystal behind the head, a ring with eight points; wings of six long obsidian blade vanes each side, edged in pale violet, fanned like a hand of knives, spread about two and a half times as wide as the body is tall; a trunk of obsidian plates over a ribbed core with a violet crystal heart in the chest; long plated arms ending in open hands of three crystal claws; no legs, roots and cables hanging where legs would be, with moss. Obsidian black-violet, pale violet edges, lilac and white crystal. Ethereal, dark and gritty, techno-meets-nature, in the same style as your Cantor, Seam Regent and Mirror Heir.

One painting: front-on with its wings spread, and beside it a three-quarter view facing left. Transparent background, no text.
```

After the owner approves the design:

```
THE OBSIDIAN SOVEREIGN, STEP 2: THREE SHEETS. 1536 x 1024, transparent background, 4 columns by 2 rows, the whole figure in three-quarter view facing left, the same size in every cell. No halo (the game draws and spins it) and no effects: no glow, shockwave, falling stone, shards, dust or light rays.

SHEET S1, IN THE AIR. 1-4 hovering, one wingbeat (wings high, level, low, level), the roots swaying. 5 dive wind-up: rearing back, wings lifted high, head and claws turned toward its prey. 6 the dive: wings swept straight back, body angled forward and down, claws reaching. 7 slam wind-up high above: both arms locked straight overhead, wings raised. 8 the slam falling: arms driving straight down, wings folded up behind.

SHEET S2, ITS POWER. 1 the barrage: wings and arms thrown wide, chest crystal bared. 2 calling down the stone: head thrown back, both arms raised to the ceiling. 3 rage, waking in full: wings flared to full span, head back, roaring. 4 dormant: wings folded around the body like a cocoon, head bowed. 5 landed heavily, crouched low, wings half open on the ground. 6 shockwave wind-up: crouched, both fists raised high. 7 the shockwave: both fists driven into the floor, wings flared. 8 stuck: arms sunk in the floor, wings drooping, chest crystal exposed.

SHEET S3, TAKING DAMAGE. 1 struck in the air, flinching back. 2 its grip broken, tumbling out of the air. 3 fallen, lying open on the floor, wings sprawled, chest crystal exposed. 4 rising, pushing up on its arms. 5 cracks of light spreading through the plates. 6 plates flaking off. 7 crumpling, the wings breaking. 8 an empty shell in a heap, the light gone out.
```

## If a Vesper sheet comes back wrong

Paste the line that fits:

```
The mask is too round. Redo the sheet with the mask cut in flat angular planes with a pointed chin, as on your design sheet. Change nothing else.
```
```
You drew a weapon. Redo the sheet with no hammer, staff or rod anywhere. Keep each hand closed in the same place around nothing.
```
```
The figures changed size between frames. Redo the sheet with every figure at exactly the size and place it has in the pose guide.
```
```
You put every foot on the ground. Redo the sheet with each foot at the height it has in the pose guide. Several frames are in mid-air on purpose.
```
```
The arms look like cloth. Redo the sheet with hard ceramic and metal arms and visible joints, as on your design sheet.
```
```
The fists came out as rounded gloves. Redo the sheet with faceted ruby crystal gauntlets: flat cut planes and hard edges, as on your design sheet. Keep every fist where it is, closed the same way, with the gold band at the wrist. Change nothing else.
```
```
The background isn't transparent. Give me the same image again as a PNG with a fully transparent background. If you can't, use flat pure green (#00FF00) with no shadows.
```

---

## Sheet W: the Warden (attach `warden_design.png`, then `warden_guide.png`)

He is in the game now as a rough stand-in. This sheet is the real thing.

```
SHEET W: THE WARDEN. 12 frames, 4 columns by 3 rows, read left to right, top to bottom.

This one isn't yours. He is an enemy already in the build: a heavy older man sealed in mossy stone armour, with a cannon for one arm and a tall arched stone tower shield on the other. He is slow, he leads with the shield, and the player has to break his guard or get behind him.

Image 1 is his current sheet. Use it for his look only. Its poses are the bug: he faces away from his own shield in it, so the game was marching him at the player backwards.

Image 2 is the pose guide: his own art cut up and turned round so that he faces the shield. It is a rough collage. Edges are ragged, pieces overlap badly, and his back is a flat dark patch where nothing has been painted yet.

Paint one finished sheet over the pose guide.

Keep him exactly on model: the same silhouette, proportions, armour and colours as image 1. The game has a second set of drawings of the man inside the armour, and they have to line up with these. Bring your own quality to the rendering, not to the design.

True in every frame:
- Side view, facing left. His head, chest, knees and the toes of both boots point left.
- The shield is in front of him, on the left, between him and whatever he is walking toward. It is the leading edge of the figure. Frame 7 is the one exception.
- The shield is drawn in front of his body, and his cannon arm stays tucked behind it except where a frame says otherwise.
- Finish his back: wherever the guide has a flat dark patch, paint his back armour, the back of his rear shoulder plate and his rear leg.
- Tidy the join where his arm meets the back of the shield, so he is clearly gripping it.
- Every figure stays exactly where the guide has it, at the guide's size, with the soles of his boots on the guide's ground line.

The 12 frames:
1. Guard stance. Shield planted on the ground in front of him, knees bent, weight low.
2. March, first footfall. Shield carried just clear of the ground. His leading boot has landed flat ahead and his trailing boot is pushing off.
3. March, passing. The trailing leg swings through with its boot lifted. His body is at its highest and the shield rides a little higher.
4. March, second footfall. The other boot has landed ahead. Same weight and height as frame 2.
5. March, passing. The other leg swings through with its boot lifted and the sole showing.
6. Wind-up. He heaves the shield off the ground and tips its top back toward himself. The cannon shows beneath it.
7. Wind-up, top of the swing. The shield is hoisted high over his rear shoulder, his body coiled under it, chest open, cannon arm forward. This is the only frame where the shield is behind him.
8. The slam. The shield is driven down into the ground in front of him and leans forward, his whole weight lunging in behind it.
9. Recovering. He drags himself upright again behind the planted shield.
10. Staggered. Down on one knee, the shield slumped and leaning, his head hanging. His guard is broken.
11. Struck. His body is thrown back and the shield is knocked forward, tilting away from him.
12. Collapsed. He lies slumped on the ground with the shield flat in front of him.

Frames 2 to 5 are one marching loop, played 2, 3, 4, 5 and round again. The legs must move on from each frame to the next, and frame 5 must lead back into frame 2. He weighs a great deal: every footfall should look like it shakes the floor.
```

If he comes back wrong, paste the line that fits:

```
He still has his back to the shield. Redo the sheet with him facing left in every frame, with the shield in front of him on the left, as in the pose guide. Change nothing else.
```
```
You kept the flat dark patches. Redo the sheet with his back, rear shoulder plate and rear leg fully painted where those patches were.
```
```
The marching frames are all the same. Redo frames 2 to 5 so the legs swap: one boot ahead in frame 2, the other boot ahead in frame 4, and a lifted boot swinging through in frames 3 and 5. Change nothing else.
```
```
He has drifted off model. Redo the sheet with the same silhouette, proportions, armour and colours as image 1, at exactly the size and place each figure has in the pose guide.
```

---

# Second wave

Same chat. These have no pose guide, only a blank grid, so they come back looser; I line the frames up when I cut them. Attach the painting again each time so it is in front of the model.

## Sheet 4: Morrow (attach your Morrow painting and `grid_4x2.png`)

```
SHEET 4: MORROW. 8 frames, 4 columns by 2 rows. Your painting of her is attached again, with a blank layout that shows the grid (don't draw its lines).

In the game she flies above and just behind Vesper's shoulder and is sent out on four moves: Interrupt (a dive at an enemy), Reach (fetching something), Reveal and Shelter. These frames cover all of it.

Every frame: side view, facing right, in flight. Her body is the same size and in the same place in every cell. Only the wings, tail and pose change. No light beam and no sparkles: the game adds those.

Top row, one wing-beat that loops: 1 wings fully raised. 2 wings level, sweeping down. 3 wings fully down. 4 wings level, coming back up.
Bottom row: 5 dive, wings folded back tight, beak leading, body angled about 30 degrees down. 6 strike, wings flared wide and talons thrown forward. 7 shelter, both wings spread wide and cupped forward like a shield, the seed at her collar at its brightest. 8 dazed, tumbling with ruffled feathers and half-closed eyes.
```

## Sheets 5, 6, 7: Nell, Orren, Rue (attach your three-NPC painting and `grid_4x2.png`)

```
SHEET 5: NELL. 8 frames, 4 columns by 2 rows. Your painting of the three camp people is attached again (she is on the left), with a blank layout that shows the grid (don't draw its lines).

In the game she stands at the camp and the player walks up and talks to her. These frames are her idle loop and her talking.

Every frame: the whole figure standing on the same spot, the same size and in the same place in every cell, three-quarter view facing right as you painted her. No ground, no plants, no background.

Top row, a slow idle that loops: 1 at rest. 2 breathing in, shoulders a little higher. 3 a small movement of her own work: she pulls the needle up through the cloth. 4 settling back.
Bottom row: 5 looking up, noticing someone. 6 talking, one hand raised. 7 talking, the hand turned out. 8 a small nod.

If a different small action suits her better in frame 3, use it and tell me.
```

For sheet 6, change the first paragraph and the frame-3 action:

```
SHEET 6: ORREN. 8 frames, 4 columns by 2 rows. Your painting of the three camp people is attached again (Orren is in the middle), with a blank layout that shows the grid (don't draw its lines).

Frame 3: Orren lifts the chalk and adds a line to the slate.
```

For sheet 7:

```
SHEET 7: RUE. 8 frames, 4 columns by 2 rows. Your painting of the three camp people is attached again (Rue is on the right), with a blank layout that shows the grid (don't draw its lines).

Frame 3: Rue turns the amber shard to the light and looks through it.
```

## Sheets 8, 9, 10: the Cantor, the Seam Regent, the Mirror Heir (attach your three-villain painting and `grid_4x3.png`)

```
SHEET 8: THE CANTOR. 12 frames, 4 columns by 3 rows. Your painting of the three villains is attached again (the Cantor is on the left), with a blank layout that shows the grid (don't draw its lines).

In the game each of the three is a boss fought on flat ground. The fight is built on reading a wind-up, parrying or dodging the strike, and punishing the recovery, so the attack frames have to make those three moments unmistakable.

Every frame: the whole figure, side view facing left, the same size in every cell, feet on the same line.

Row 1, moving: 1 standing, arms low. 2 standing, breathing in, arms a little wider. 3 walking, one leg forward. 4 walking, the other leg forward.
Row 2, one attack: 5 the wind-up, a pose the player can read from across the screen. 6 the commit, weight going forward. 7 the strike at full reach. 8 the recovery, open and off balance.
Row 3, taking damage: 9 struck, flinching back. 10 staggered, bent over, arms hanging. 11 coming apart, plates and cloth working loose. 12 collapsed in a heap, the light gone out.

The attack is yours to choose: the one move that says who this character is. Tell me in one line what it does (how far it reaches, and whether it is a blow, a thrust or a wave) so the game's rules can match the drawing.
My placeholder, if you'd rather not choose: a huge breath is drawn with the head back and the tuning forks starting to glow; a lean forward with the mouth wide and the forks blazing; the arms and the bell thrown forward at full stretch; a slump as the glow fades.
```

For sheet 9, change the first paragraph and the placeholder:

```
SHEET 9: THE SEAM REGENT. 12 frames, 4 columns by 3 rows. Your painting of the three villains is attached again (the Seam Regent is in the middle), with a blank layout that shows the grid (don't draw its lines).

My placeholder attack: the four back arms rear up and spread wide; the thread is pulled taut between the hands with the needles aimed forward; all four arms stab forward at full stretch; the arms fold back in and the thread goes slack.
```

For sheet 10:

```
SHEET 10: THE MIRROR HEIR. 12 frames, 4 columns by 3 rows. Your painting of the three villains is attached again (the Mirror Heir is on the right), with a blank layout that shows the grid (don't draw its lines).

My placeholder attack: the blade arm is drawn back across the body as the mirror wing opens; a step in with the blade low; a long forward thrust with the blade at full stretch; straightening with the blade lowered and the wing folding.
```

# Motion pass: the Cantor and the birds

Full notes in `RIFF_MOTION_PASS.md`. Attach the character's first sheet and `grid_4x3.png` with each.

## Sheets 08B, 08C, 08D: the Cantor (attach `Vesper-Deep-Sheet-08-The-Cantor.png` and `grid_4x3.png`)

```
SHEET 08B: THE CANTOR MOVING. 12 frames, 4 columns by 3 rows, 1536 x 1024, transparent background. Your Cantor sheet is attached: the same design, the same scale, side view facing left, the same size in every cell, feet on the same line. Don't draw the grid lines. No effects: no sound rings, glints, dust or streaks. The teal glow inside his bell stays as you painted it.

1-8: one full walk cycle in eight frames, a heavy dragging walk, the bell swinging a little with each step, the robe trailing. In order: left foot down, weight on it, right foot passing, right foot reaching, right foot down, weight on it, left foot passing, left foot reaching.
9: turning round, halfway: body three-quarters to the viewer, the bell swinging across.
10: waiting before the fight: still, head bowed, holding one silent note, the forks dark.
11: waking: head coming up, arms starting to lift, the forks beginning to glow.
12: rage: head thrown back, arms flung out wide, the forks blazing, the robe lifting.
```

```
SHEET 08C: THE CANTOR'S THREE SONGS. Same rules as 08B. Each row is one song; the player has to tell which song is coming from his body alone.

Row 1, the hymn (a blast of sound straight ahead): 1 the breath in, head tipped back, chest swelling, arms drawing back. 2 holding the note, frozen at the top of the breath, the forks at their brightest. 3 the blast, leaning hard forward, mouth wide open, the bell thrust forward, arms thrown back. 4 spent, slumping forward, head low, the bell sagging.
Row 2, the long note (the bell struck on the floor): 5 lifting the bell with both arms in front of him. 6 the bell overhead at the top of the swing, body arched back. 7 the bell driven into the floor, crouched low, the rim on the ground. 8 rising from it, the bell dragging on the floor.
Row 3, the peal (a ring bursting out on every side): 9 gathering, arms folding in round the bell, shoulders hunching. 10 drawn in tight, crouched small, the forks shaking. 11 the burst, arms flung wide, head thrown back, his whole body opened out. 12 sagging after it, arms hanging open.
```

```
SHEET 08D: THE CANTOR HURT AND FALLING. Same rules as 08B.

1 struck, flinching back (different from your first sheet's flinch). 2 reeling after a parry, stumbling backwards, arms windmilling, the bell swinging wild. 3 staggered, going down onto one knee. 4 on one knee, head hanging, arms limp, wide open. 5 pushing up off the knee. 6 breaking free, surging up, arms thrown out to throw off whoever is on him. 7 cracking, light breaking through the seams of the bell and the plates. 8 coming apart, plates and cloth working loose, head dropping. 9 knees buckling. 10 falling sideways. 11 on the ground, the bell rolled half off him. 12 the last heap, the light gone out (your first sheet's frame 12, drawn again to match 11).
```

## Sheets 11B, 12B, 13B: the birds (attach that bird's first sheet and `grid_4x3.png`)

```
SHEET 11B: THE PATROL BIRD IN MOTION. 12 frames, 4 columns by 3 rows, 1536 x 1024, transparent background. Your patrol bird sheet is attached: the same design, the same scale, facing right, the same size in every cell. In every flight frame keep its body in the same spot; only the wings, head, tail and talons move. Don't draw the grid lines. No effects.

1-8: one wingbeat in eight frames: wings fully up; starting down; level; past level; fully down; lifting; level, rising; nearly up.
9: the flare, it has seen its prey below: wings thrown up and back, tail fanned, head turned down.
10: into the strafe: wings half folded, body tilted down, talons forward.
11: braking low: wings cupped forward, tail down, talons out.
12: hit: knocked back, wings flung out of rhythm, head jerked back.
```

```
SHEET 12B: THE AMBUSHER IN MOTION. Same rules as 11B, with your ambusher sheet attached.

1 hanging still, wings wrapped round it. 2 hanging, head turned down toward its prey. 3 letting go, the hooks opening, the body starting to fall, wings still shut. 4 dropping head first, wings tight. 5 talons swung forward just before it lands. 6 the strike, talons in the floor, wings half open. 7 stunned on the floor, wings spread on the ground. 8 hit, knocked over, wings flung out. 9-12 climbing back up: wings up; driving down; lifting; reaching up with its hooks to grip.
```

```
SHEET 13B: THE ELITE IN MOTION. Same rules as 11B, with your elite sheet attached. The chest crystal stays as you painted it; no beams or glow added.

1-8: hovering, one wingbeat in eight frames, slower and heavier than the patrol bird, the body nearly still.
9: charging, wings flared wide, the chest crystal pushed forward.
10: firing, the chest thrust out, wings snapped back with the recoil.
11: dipping after it fires, dropping, wings high.
12: hit, knocked back, wings out of rhythm.
```

## Sheets 05B, 06B, 07B: the camp moving (attach that person's first sheet and `grid_4x3.png`)

```
SHEET 05B: NELL MOVING. 12 frames, 4 columns by 3 rows, 1536 x 1024, transparent background. Her first sheet is attached: the same design, the same scale, three-quarter view facing right as you painted her, the same size in every cell, feet on the same line in every frame. No ground, no plants, no background, no glow (keep the lamp where you painted it). Don't draw the grid's lines.

1-8: one unhurried walk cycle in eight frames, her mending over one arm, the lamp swinging a little. In order: left foot down, weight on it, right foot passing, right foot reaching, right foot down, weight on it, left foot passing, left foot reaching.
9: turning round, halfway: three-quarters to the viewer.
10: kneeling to her work on the floor, one knee down, reaching for the cloth.
11: kneeling, stitching, the needle pulled up and out.
12: startled, a half step back, one hand up, the lamp held close.
```

```
SHEET 06B: ORREN MOVING. Same rules as 05B, with his first sheet attached, facing right as you painted him.

1-8: a slow, careful walk cycle in eight frames, as for Nell. He walks like a man who has forgotten how tall he is.
9: turning round, halfway.
10: reaching up to a carving on the wall, fingertips on it, reading it by touch.
11: writing what he read onto the slate with the chalk, head bent.
12: startled, drawing back, the slate held up in front of him like a shield.
```

```
SHEET 07B: RUE MOVING. Same rules as 05B, with her first sheet attached, facing left as you painted her.

1-8: a quick, bouncing walk cycle in eight frames, as for Nell, water dripping from her as you painted it.
9: turning round, halfway.
10: crouching at the water's edge, one arm reaching down into it.
11: coming up with something, holding it to the light.
12: startled, a hop back, the amber clutched to her chest.
```

# The title painting

One painting for the right side of the title screen, replacing the old Vesper. Notes: `RIFF_TITLE_ART.md`.

## Attach Sheet 01, the owner's design sheet and `title_guide.png`

```
TITLE PAINTING: VESPER. 1024 x 1536 portrait, fully painted background, no text, no logo, no border.

Vesper exactly as in the attached Sheet 01 and design sheet: white faceted mask with glowing amber eyes sitting straight on the collar, no neck showing; huge red mane; short indigo mantle with a bronze clasp of three cyan gems; segmented ivory prosthetic arms, plates over dark round joints, a bronze cable along the far forearm; dark bracers with gold bands; faceted ruby crystal gauntlets with hard cut facets, not round gloves; navy bodysuit, brown boots; long indigo cape with a teal rim, lifting a little.

He holds the huge gem hammer on his near shoulder in his right fist, the handle in plain sight from his fist up to the head: purple-grey head, gold bands, red octagonal gem, ribbed handle.

Three-quarter view, turned toward the left of the picture. Standing, weight on one leg, calm and ready, not mid-swing. Morrow flies a little above and behind his shoulder: celadon and ivory, violet wings, an amber seed.

Behind them: a dark crystal cave in deep blues and teals, broken old bell towers, cyan dust drifting in the air. Far above, through a crack in the roof, one small cold light, very far away, easy to miss. Ethereal, dark and gritty, techno meeting nature. Serious, no jokes.

Layout, from the attached guide: his mask, gauntlets and the hammer head inside the clear box; his figure toward the right of the picture; the edges dark and quiet, nothing bright in the fade zones.
```

# The design sheet: his cape from behind

Fix the back view on Vesper's design sheet. Notes: `RIFF_DESIGN_SHEET_CAPE.md`.

## Attach the design sheet ("VESPER DEEP — DESIGN REFERENCE")

```
DESIGN SHEET FIX: VESPER FROM BEHIND, WITH HIS CAPE. Repaint the attached design sheet: same style, scale, pose, colours, title and labels.

Change the rear view so it shows his whole cloak. The short indigo mantle sits over his shoulders, the mane falling over it. The long cape hangs from under the mantle down his back to the backs of his calves, in the same indigo as the front view with the teal rim along its edges: a slight flare, a few soft vertical folds, the hem lifting a little to one side. His arms and gauntlets stay outside it on either side. The gem clasp does not show from behind. Label it "REAR".

Keep the old body-only back view as a small inset in a free corner, labelled "REAR — CAPE OFF".

FRONT and HAMMER stay exactly as they are.
```
