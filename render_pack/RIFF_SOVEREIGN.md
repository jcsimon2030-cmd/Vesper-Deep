# For Riff: the Obsidian Sovereign, the final boss of the first level

The owner's decision: the first level's final boss stays **the Obsidian Sovereign**, and you paint it. One of your three painted bosses (the Cantor, for now) becomes a fight earlier in the level, and your birds go in as the level's flying enemies. Claude is wiring both now.

The Sovereign has never been painted. The game draws it from code shapes (`sovereign_now.png` in this folder), and it is the roughest-looking thing in the level. So this comes in two steps:

1. **One design painting**, pushed on its own. The owner approves it before any sheet is painted.
2. **Three animation sheets** from that design.

Do it after Vesper's fourth pass (`RIFF_HANDOFF.md`). Vesper comes first.

## Who it is

"Mind of the lattice. Keeper of the Tuned." The lattice is the nanotech dust that controls the Tuned. The Sovereign is its governing mind, wearing the largest shell it could build. It is not a person inside armour, and nothing is freed when it falls.

What the game already does with it, which the design has to carry:

- **A helm with a visor.** Its eyes glow violet. In the second phase the game turns that glow rose-red, so paint the eyes a flat pale violet and the engine does the light.
- **A halo of cut crystal behind the head**, a ring with eight points. The game spins it, so paint it as its own piece (see the sheets).
- **Wings of blade vanes:** six long obsidian blades on each side, edged in pale violet, fanned like a hand of knives. Spread, the wings are about two and a half times as wide as the body is tall.
- **A trunk of obsidian plates over a ribbed core**, with a violet crystal at the centre of the chest. That crystal is its heart: it glows when it attacks, and it is what lies open when it falls.
- **Long plated arms ending in open hands of three crystal claws.**
- **No legs.** Roots and cables hang where legs would be, with moss in them. It floats.

Mood: the game's own, ethereal, dark and gritty, techno-meets-nature. Colours: obsidian black-violet, pale violet edges, lilac and white crystal. Painted in the same style as your Cantor, Seam Regent and Mirror Heir, so it belongs with them.

**In the game:** Vesper is 96 px tall. The Sovereign's body, helm to the tips of the roots, is about 170 px, and its spread wings about 400 px across. It towers over him.

## Step 1: the design painting

One painting: the Sovereign front-on with its wings spread, and beside it a three-quarter view facing left. Transparent background, no text. Push it as `render_pack/sprite_sources/Vesper-Deep-Sovereign-Design.png` on your branch and stop there until the owner says go.

## Step 2: the sheets

Three sheets, 1536 x 1024, transparent background, 4 columns by 2 rows (`grid_4x2.png`; don't draw its lines). Same size in every cell. Every frame shows the whole figure in three-quarter view facing left; the game mirrors it.

**Leave out:**

- **The halo:** the game draws it, spinning, behind the head.
- **All effects:** glows, shockwaves, falling stone, crystal shards, dust, light rays. The game adds every one.

**Sheet S1, in the air**

1–4. Hovering: one wingbeat in four frames (wings high, level, low, level), the roots swaying.
5. Dive wind-up: it rears back with its wings lifted high and its head and claws turned toward its prey.
6. The dive: the wings swept straight back, the body angled forward and down, the claws reaching.
7. Slam wind-up, high above: both arms locked straight over its head, the wings raised.
8. The slam falling: the arms driving straight down, the wings folded up behind it.

**Sheet S2, its power**

1. The barrage: the wings and arms thrown wide open, the chest crystal bared.
2. Calling down the stone: the head thrown back, both arms raised to the ceiling.
3. Rage, waking in full for the second phase: the wings flared to their full span, the head thrown back, roaring.
4. Dormant: the wings folded around its body like a cocoon, the head bowed. The game hangs it upside down from the ceiling.
5. Landed heavily, crouched low, the wings half open on the ground.
6. The shockwave wind-up: crouched, both fists raised high.
7. The shockwave: both fists driven into the floor, the wings flared.
8. Stuck after the slam: its arms sunk in the floor, the wings drooping, the chest crystal exposed. This is the player's chance to punish.

**Sheet S3, taking damage**

1. Struck in the air, flinching back.
2. Its grip broken: tumbling out of the air.
3. Fallen: lying open on the floor, the wings sprawled, the chest crystal exposed.
4. Rising from the floor, pushing up on its arms.
5–8. Dying: cracks of light spreading through the plates; plates flaking off; crumpling, the wings breaking; an empty shell in a heap, the light gone out.

Push the sheets as:

- `render_pack/sprite_sources/Vesper-Deep-Sheet-S1-Sovereign-Air.png`
- `render_pack/sprite_sources/Vesper-Deep-Sheet-S2-Sovereign-Power.png`
- `render_pack/sprite_sources/Vesper-Deep-Sheet-S3-Sovereign-Damage.png`

The same request, worded for pasting, is in `PROMPTS.md` under "The Sovereign".
