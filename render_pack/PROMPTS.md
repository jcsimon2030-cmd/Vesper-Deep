# Vesper Deep: render pack for ChatGPT

One chat per character. Paste the master prompt first, then one sheet per message.
Send every finished sheet back as the original PNG file (not a screenshot), with the sheet's number.

**Order that matters:** sheet W fixes the Warden walking at you backwards, and sheets 1 to 3 replace everything the hero does today. Those four come first. Sheets 4 to 10 are the second wave.

| Sheet | What | Attach with the prompt |
|---|---|---|
| Master | Sets the rules for the hero chat | `hero_design_crop.png` (or your full design sheet) |
| 1 | Hero run cycle, 12 frames | `run_guide.png` |
| 2 | Hero poses, 8 frames | `poses_guide.png` |
| 3 | Hero actions, 8 frames | `actions_guide.png` |
| W | The Warden turned to face his shield, 12 frames (own chat) | `warden_design.png` + `warden_guide.png` |
| 4 | Morrow, 8 frames | your Morrow painting + `grid_4x2.png` |
| 5, 6, 7 | Nell, Orren, Rue, 8 frames each | your three-NPC painting + `grid_4x2.png` |
| 8, 9, 10 | Cantor, Seam Regent, Mirror Heir, 12 frames each | your three-villain painting + `grid_4x3.png` |

---

## Master prompt (hero chat, paste first)

```
You are the sprite artist for a 2D side-view action game. I've attached the hero's design sheet (front and rear views). In this chat I'll ask for one sprite sheet per message, and each request comes with a pose guide image. Apply these rules to every sheet.

THE HERO, exactly as on the design sheet:
- A large white mask cut in flat angular planes like a gemstone, with a pointed chin and two glowing amber eyes. It is about a quarter of his full height and sits directly on the collar. No neck shows.
- A huge mane of crimson hair that streams out behind him.
- A short indigo-purple mantle over the shoulders, closed at the front by a round bronze clasp holding three small cyan diamond-shaped gems.
- A plain charcoal bodysuit with a simple, compact torso. No muscle definition.
- Mechanical arms of hard ceramic and metal with visible round joints, never cloth or bandages. His right arm: ivory shoulder plate, heavy dark bracer, gold band at the wrist. His left arm: segmented ivory plates, a round dark elbow joint, a thin bronze cable down the forearm, gold band at the wrist.
- Two oversized ruby-red crystal gauntlet fists, equal in size.
- Grey-brown boots with turned-down cuffs.

EVERY FRAME:
- Side view, facing right. His right arm is the one nearer the viewer.
- No hammer, staff, rod or weapon of any kind. The game draws his hammer itself. Where a hand grips something in the guide, keep the hand closed in the same place around nothing.
- No long cape. Only the short shoulder mantle.
- The same character size, proportions, colours and line weight in every frame of every sheet.

EVERY SHEET:
- Copy the pose guide's layout exactly: the same number of columns and rows, the same order, one figure per cell, each figure in the same place and at the same size as in the guide.
- Take the pose from the guide and the look from the design sheet. The guide's own drawing style and colours don't matter.
- Style: the design sheet's own style. Bold dark outlines, flat cel shading with one shadow tone and small highlights, crisp edges, readable when shrunk to 100 pixels tall.
- Transparent background. Landscape 3:2, at the largest size you can make.
- No text, numbers, labels, borders, grid lines, floor, cast shadows or glow around the figures. Nothing cropped at the edges. Clear empty space between figures.

Reply "ready" and wait for the first sheet. Don't draw anything yet.
```

## Sheet 1: hero run cycle (attach `run_guide.png`)

```
SHEET 1: RUN CYCLE. 12 frames, 4 columns by 3 rows, read left to right, top to bottom. The pose guide is a flat-colour mannequin of him running.

Paint the hero over each mannequin, one for one. Keep from the guide, exactly:
- The legs. The lighter leg is his near (right) leg, the darker one is his far (left) leg. They swap front and back through the cycle. No two frames share a pose.
- How high each foot is. In some frames one foot is planted, in others both feet are in the air. Don't move any foot down to a ground line.
- His right fist closed in front of his chest, as if holding a shaft that rests on his right shoulder. Leave the hand empty.
- His left arm trailing behind him, with its fist in view behind his back in every frame.
- The forward lean and the height of his head.

The mane and the back edge of the mantle stream behind him and ripple a little differently in each frame, like one wave passing through them.
```

## Sheet 2: hero poses (attach `poses_guide.png`)

```
SHEET 2: POSES. 8 frames, 4 columns by 2 rows. The pose guide shows an older version of him in each pose. Repaint all eight as the design-sheet hero, in the same pose and the same place in each cell.

Top row: 1 standing ready. 2 winding up, both hands raised behind his head. 3 both hands straight overhead. 4 follow-through, bent low with both fists together near the ground in front of him.
Bottom row: 5 jumping up with knees tucked. 6 the top of the jump, curled. 7 falling with legs stretched and the mane blown upward. 8 landing in a deep crouch.

The old art holds a thin rod in several frames. Remove the rod and keep each hand closed exactly where it is.
```

## Sheet 3: hero actions (attach `actions_guide.png`)

```
SHEET 3: ACTIONS. 8 frames, 4 columns by 2 rows. The pose guide shows an older version of him in each pose. Repaint all eight as the design-sheet hero, in the same pose and the same place in each cell.

Top row: 1 punch wind-up, one fist drawn back at the hip. 2 punch, one arm fully extended forward. 3 dash, the body stretched out flat and low, flying forward. 4 guard, both fists raised in front of the mask.
Bottom row: 5 hurt, knocked backward with the head thrown back and one foot off the ground. 6 wall slide, knees bent, one open hand reaching back and down. 7 skid, leaning back and braking with one open hand thrown forward. 8 two-handed swing, both fists together in front of the chest.

The old art holds a thin rod in several frames. Remove the rod and keep each hand closed exactly where it is. In frames 6 and 7 the open hand stays open.
```

## If a sheet comes back wrong

Paste the line that fits, in the same chat:

```
The mask is too round. Redo the sheet with the mask cut in flat angular planes with a pointed chin, as on the design sheet. Change nothing else.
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
The arms look like cloth. Redo the sheet with hard ceramic and metal arms and visible round joints, as on the design sheet.
```
```
The background isn't transparent. Give me the same image again as a PNG with a fully transparent background. If you can't, use flat pure green (#00FF00) with no shadows.
```

---

# Sheet W: the Warden, turned to face his shield

**New chat.** Attach `warden_design.png` first and `warden_guide.png` second, then paste this.

Why: in his current sheet the shield is on one side while his face, feet and cannon point the other way, so the game marches him at you backwards. `warden_guide.png` is his own art cut up and turned round, so every frame already shows the pose wanted. It is rough on purpose.

```
You are the sprite artist for a 2D side-view action game. I've attached two images of one enemy: a huge, slow, armoured shield-bearer.

IMAGE 1 is his design sheet. Use it for his look only: face, armour, colours, materials, line weight and level of finish. Do not copy its poses. In it he faces away from his shield, and that is the mistake this job fixes.

IMAGE 2 is the pose guide: 12 poses on a grid of 4 columns and 3 rows. It is a rough cut-and-paste collage. The edges are ragged, pieces overlap badly, and his back is a flat dark purple patch where nothing has been painted yet. It shows the pose, the size and the place I want for each frame.

Paint one finished sprite sheet over the pose guide.

WHO HE IS, as on the design sheet:
- A broad, heavy, older man with swept-back grey-violet hair and a tired, stern face.
- Massive plate armour of pale weathered stone and ceramic, overgrown with yellow-green moss, with a few small white flowers on one shoulder.
- A torn purple sash with orange chevrons, a glowing teal orb set in bronze on his chest, and a small bronze tag hanging beside it.
- One arm ends in a heavy cannon with glowing teal rings.
- The other arm carries a tall arched stone tower shield, as tall as his body, with a row of arched windows carved into its face and moss growing on it.
- Heavy dark boots.

TRUE IN EVERY FRAME:
- Side view. He faces LEFT. His head, chest, knees and the toes of both boots point left.
- The shield is in FRONT of him, on the left, between him and whatever he is walking toward. It is the leading edge of the figure. He never has his back to his shield. Frame 7 is the one exception, described below.
- The shield is drawn in front of his body. His cannon arm stays tucked behind the shield, except in the frames that say otherwise.
- Finish his back: wherever the guide has a flat dark patch, paint his back armour, the back of his rear shoulder plate and his rear leg.
- Tidy the join where his arm meets the back of the shield, so he is clearly gripping it.
- The same man at the same size, with the same proportions and colours, in every frame.
- Keep every figure exactly where the guide has it, with the soles of his boots on the same ground line as in the guide.

THE 12 FRAMES, left to right, top to bottom:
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

Frames 2 to 5 are one marching loop, played 2, 3, 4, 5 and round again, so the legs must move on from one frame to the next and frame 5 must lead back into frame 2.

THE SHEET:
- 3:2 landscape, at the largest size you can make.
- Transparent background.
- No text, no numbers, no grid lines, no floor, no ground shadows, no dust or impact effects.
- Nothing may cross into a neighbouring frame's space.
```

If he comes back wrong, paste the line that fits, in the same chat:

```
He still has his back to the shield. Redo the sheet with him facing left in every frame, with the shield in front of him on the left, as in the pose guide. Change nothing else.
```
```
You kept the flat purple patches. Redo the sheet with his back, rear shoulder plate and rear leg fully painted where those patches were.
```
```
The marching frames are all the same. Redo frames 2 to 5 so the legs swap: one boot ahead in frame 2, the other boot ahead in frame 4, and a lifted boot swinging through in frames 3 and 5. Change nothing else.
```
```
The figures changed size or moved. Redo the sheet with every figure at exactly the size and place it has in the pose guide.
```

---

# Second wave

Start a **new chat for each character** so the hero's rules don't leak in. These have no pose guide, so they come back looser; I line the frames up when I cut them.

## Sheet 4: Morrow (attach your Morrow painting and `grid_4x2.png`)

```
You are the sprite artist for a 2D side-view action game. I've attached a painting of a small bird companion, shown three times, and a blank layout.

Draw one sprite sheet of this bird: 8 frames, 4 columns by 2 rows, one bird per cell, laid out like the blank layout (don't draw its lines).

The bird, exactly as painted: sage-green head with a swept-back crest, cream face and chest, big amber eyes, a short brown beak, violet wings with cream inner feathers, three long leaf-shaped tail feathers in teal edged with violet, and a bronze collar holding a glowing amber seed.

Every frame: side view, facing right, flying. The body is the same size and in the same place in every cell. Only the wings, tail and pose change.

Top row, one wing-beat: 1 wings fully raised. 2 wings level, sweeping down. 3 wings fully down. 4 wings level, coming back up.
Bottom row: 5 dive, wings folded back tight, beak leading, body angled 30 degrees down. 6 strike, wings flared wide and talons thrown forward. 7 shelter, both wings spread wide and cupped forward like a shield, the seed glowing brightly. 8 dazed, tumbling with ruffled feathers and half-closed eyes.

Style: the painting's own style, simplified for a small sprite. Bold dark outlines, flat cel shading, crisp edges. No light beam, no sparkles, no background.
Transparent background. Landscape 3:2, at the largest size you can make. No text, numbers, labels, borders, grid lines or shadows. Nothing cropped. Clear empty space between birds.
```

## Sheets 5, 6, 7: the three people of the camp (attach your three-NPC painting and `grid_4x2.png`)

Use the same prompt three times, each in its own chat, changing the first line of the middle block.

```
You are the sprite artist for a 2D side-view action game. I've attached a painting of three characters standing in a row, and a blank layout.

Draw one sprite sheet of ONE of them: 8 frames, 4 columns by 2 rows, one figure per cell, laid out like the blank layout (don't draw its lines).

WHO: the character on the LEFT, the old mender. Grey curls under a plum headscarf, round glasses, a round cream ceramic body with a glowing amber window in the chest, a patched plum skirt, spools of thread and a bell at her belt, a needle in one hand and a blue patched cloth in the other.

Every frame: the whole figure, standing on the same spot, the same size and in the same place in every cell. Three-quarter view facing right, as painted.

Top row, a slow idle loop: 1 at rest. 2 breathing in, shoulders a little higher. 3 a small movement of her own work (described below). 4 settling back.
Bottom row: 5 looking up, noticing someone. 6 talking, one hand raised. 7 talking, the hand turned out. 8 a small nod.

Her own work in frame 3: she pulls the needle up through the cloth.

Style: the painting's own style, simplified for a small sprite. Bold dark outlines, flat cel shading, crisp edges. No background, no ground, no plants.
Transparent background. Landscape 3:2, at the largest size you can make. No text, numbers, labels, borders, grid lines or shadows. Nothing cropped. Clear empty space between figures.
```

For sheet 6, replace the WHO paragraph and the frame-3 line with:

```
WHO: the character in the MIDDLE, the rememberer. A tall, thin brass frame on long jointed legs, carrying a slate panel as its body. A kind old face is drawn on the slate in chalk, with real round spectacles perched above it. A teal embroidered shawl hangs from one side, moss and small flowers grow on the top, a stick of chalk is in one hand.

Its own work in frame 3: it lifts the chalk and adds a line to the slate.
```

For sheet 7:

```
WHO: the character on the RIGHT, the salvager. A young woman with auburn curls and freckles inside a round brass-rimmed glass dome, in a squat sea-green shell with jointed arms and broad frog feet. Kelp grows from the top, a plum scarf is wrapped round the middle, a net bag with a compass hangs at the side, and she holds up a glowing amber shard.

Her own work in frame 3: she turns the amber shard to the light and looks through it.
```

## Sheets 8, 9, 10: the three villains (attach your three-villain painting and `grid_4x3.png`)

Same prompt three times, each in its own chat, changing the WHO and ATTACK blocks.

```
You are the sprite artist for a 2D side-view action game. I've attached a painting of three characters standing in a row, and a blank layout.

Draw one sprite sheet of ONE of them, a boss enemy: 12 frames, 4 columns by 3 rows, one figure per cell, laid out like the blank layout (don't draw its lines).

WHO: the character on the LEFT, the bell-bodied singer. A cracked ivory bell for a body with teal light in its arches and a glowing clapper underneath, tattered plum and gold vestments, two tall tuning forks rising from the shoulders, thin jointed legs, a grey-haired head thrown back in song, long jointed arms spread wide.

Every frame: the whole figure, side view facing LEFT, the same size in every cell, feet on the same line.

Row 1, moving: 1 standing, arms low. 2 standing, breathing in, arms a little wider. 3 walking, one leg forward. 4 walking, the other leg forward.
Row 2, the attack: 5, 6, 7, 8 as described below.
Row 3, taking damage: 9 struck, flinching back. 10 staggered, bent over, arms hanging. 11 falling apart, plates and cloth coming loose. 12 collapsed in a heap, light gone out.

ATTACK: 5 draws a huge breath, head back, forks beginning to glow. 6 leans forward, mouth open wide, forks blazing. 7 arms thrown forward at full stretch, the bell swung forward. 8 recovering, slumped, the glow fading.

Style: the painting's own style, simplified for a sprite. Bold dark outlines, flat cel shading, crisp edges. No sound rings, no beams, no sparks, no background, no ground.
Transparent background. Landscape 3:2, at the largest size you can make. No text, numbers, labels, borders, grid lines or shadows. Nothing cropped. Clear empty space between figures.
```

For sheet 9:

```
WHO: the character in the MIDDLE, the tailor. A tall severe woman with grey hair in a high bun, a plum and gold layered gown over pale leaf-shaped panels, a long measuring tape trailing from her waist, and four thin mechanical arms rising from her back that end in needles and a pair of shears. Her own two hands hold a glowing teal thread stretched between them.

ATTACK: 5 the four back arms rear up and spread wide. 6 she pulls the thread taut between her hands, needles aimed forward. 7 all four arms stab forward at full stretch. 8 the arms fold back in, the thread slack.
```

For sheet 10:

```
WHO: the character on the RIGHT, the heir. A smiling young man with dark wavy hair in an ornate grey and gold coat, with a great fan of cracked mirror panels wrapped in ivy rising behind one shoulder like a wing, one forearm replaced by a long glass blade, armoured boots.

ATTACK: 5 he draws the blade arm back across his body, the mirror wing opening. 6 he steps in, the blade low. 7 a long forward thrust with the blade at full stretch. 8 he straightens, blade lowered, the wing folding.
```
