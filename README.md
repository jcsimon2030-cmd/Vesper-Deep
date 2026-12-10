# Vesper Deep

A hand-painted action platformer, played in the browser. This repository holds the first level, *I. The Silent Choir*: seven connected zones, a two-phase boss, a map, save points, and keyboard, gamepad and touch controls.

A people gave their voices to a machine of singing crystal. It kept the voices, and its dust wears the people still. You carry a hammer and one true note: each blow shakes the dust out of the Tuned, and the person underneath gets up and walks away.

## Play

Build it (below), then open `dist/Vesper_Deep.html` in a browser. The whole game is that one file: no server, no downloads, no network.

| | Keyboard | Touch |
|---|---|---|
| Move | Arrows or WASD | Stick, left side of the screen |
| Jump (twice for a double jump) | Space / Z | JUMP |
| Strike (hold a direction for up and down blows) | X / J | STRIKE |
| Heavy blow, slam in the air | C / K | SLAM |
| Dash (goes through the lesser Tuned, and their blows) | Shift / L | DASH |
| Ward: raise it as a blow lands to turn it; hold it to stop light blows | E / I | GUARD |
| Speak to someone, rest at a waystone | Down | Stick down |
| Heal | F / H | HEAL |
| Burst | V / Q | BURST |
| Map, pause, mute | M, Esc, N | Corner buttons |

A gamepad works too.

### Fighting

- **The ward.** Raised in the last fifth of a second before a blow lands, it turns the blow: whatever threw it loses its grip and stands open. Held, it stops light blows from the front, and each one costs a facet (three, shown over his head); the last facet goes with the blow and the ward is down for a moment. Heavy blows break a held ward and still hurt.
- **Grip.** Every Tuned has a bar that fills from the middle as it is struck, turned or blocked. Full, it breaks: the thing stands open, and the next clean blow lets a lesser one go outright (or takes a Warden most of the way).
- **Tells.** A gold glint is a blow that can be turned or blocked; a red one cannot be blocked, only turned or dashed.
- **The dash** goes through Tenders, Couriers and Seraphs and through their blows (slipping a blow costs them grip). It does not go through a Warden's raised shield, or the Sovereign.
- **The Sovereign** can be turned out of its dive; turned twice, it falls and takes double for a while.

### The camp, and Morrow

Three people the dust never took keep a camp where the game starts. **Nell** mends him for nothing and relines the cape for shards (a fourth facet, then a ward that grows back sooner). **Orren** draws whole halls onto the map from the inscriptions that have been read. **Rue** marks the cracked floors, then sells what she has found under them.

**Morrow**, a small bird with an amber seed at her chest, is on the ground in front of him when the game begins and comes up to his shoulder within a few seconds (in a game saved before she existed, she does the same wherever he is). An amber M in the corner shows when her seed is ready. She breaks one enemy wind-up with the seed's light (then needs nine seconds), turns that light on shards and inscriptions he has walked past, settles when he stands still, beside a Tender if one is near and calm, and leaves in a hurry when the dust takes it. On a phone, the gear in the corner opens the control settings (opacity, size, floating stick or fixed pad).

## Build

Needs Python 3 only.

```
python3 tools/build.py            # release  -> dist/Vesper_Deep.html
python3 tools/build.py --debug    # test build -> debug.html (adds a test hook and manual stepping)
```

The build joins `src/*.js` in file-name order, inlines the art from `art/` as data, and writes one HTML file from `shell.html`.

## Test

The tests drive the debug build in headless Chromium through Playwright (`npm i playwright`, then `npx playwright install chromium`).

```
python3 tools/build.py --debug && python3 tools/build.py
node tools/dusttest.js      # the dust: hits, purge, the armor coming off, people freed, saving
node tools/shedaudit.js     # frees every armored enemy where it stands: nobody goes down, no plate reaches the ground, all of it comes apart in the air
node tools/parrytest.js     # the ward, grip, glints, the dash through enemies, the boss turned out of its dive
node tools/camptest.js      # Morrow (join, follow, perch, interrupt, reveal) and the three in the camp, and that it is all saved
node tools/audiotest.js     # renders 90 seconds of the score and effects offline and checks levels (no clipping, no silence)
node tools/touchtest.js     # touch controls
node tools/renametest.js    # saves made under the game's old name carry over
node tools/combat.js        # hit and damage rules
node tools/play.js          # a full run to the boss and the exit
node tools/final.js         # the release build, desktop and phone, no console errors
node tools/check.js reach   # every key item and shard can be reached, and nothing traps you (about 4 minutes)
```

The other scripts in `tools/` film animations frame by frame and cut sprite sheets; they write their pictures next to themselves, and those are ignored by git.

## Layout

```
shell.html        page, styles, touch overlay
src/10_core.js    level data, regions, lore
src/20_base.js    maths, drawing helpers
src/30_audio.js   Web Audio: music and effects, all synthesised
src/40_input.js   keyboard and gamepad
src/45_touch.js   touch controls
src/50_game.js    game state, hero, pickups, saving
src/55_enemies.js the Tuned and the boss
src/60_world.js   tiles and collision
src/65_ambient.js, 66_decor.js   background, weather, props
src/70_actors.js … 78_dust.js    drawing the hero, the Tuned, the dust
src/79_morrow.js, 79_npcs.js     the bird, and the three in the camp
src/80_ui.js      HUD, map, title, pause, endings
art/              sprite atlases and frame tables used by the build
tools/            build, tests, art pipeline
```

## Art

The atlases in `art/` are cut from original paintings and from sprite sheets generated from them. The full-size source paintings are not in this repository.

Each armored enemy has three atlases: `fr_*` (in armor), `free_*` (the same person without it, cut by `tools/free_frames.py` so every frame lines up with its armored twin) and `shed_*` (the armor alone, in plates, cut by `tools/armor_pieces.py` from the difference between the two). The armor is dust too, packed into shape. When the dust dies the enemy stays on their feet: the plates let go from the top down over half a second, slip off, and come apart grain by grain in the air before they reach the ground, while the person who was underneath turns to whoever freed them and walks off. Nobody falls and nothing lands.

Morrow (`art/morrow.*`) and the three in the camp (`art/npcs.*`) are cut straight from the concept paintings (`tools/morrow_cut.py`, `morrow_sheet.py`, `npc_cut.py`, `npc_sheet.py`). They are single painted poses: the three breathe, and Morrow's wings are two separate pieces that turn about the shoulders. None of them has a drawn animation cycle yet.

## Sound

Everything is synthesised in the browser (`src/30_audio.js`); there are no audio files. The score is a 64-step loop that changes key, tempo and chords with the region, adds drums and a bass pulse as enemies close in, and has its own round for the Sovereign. Effects go through a generated reverb and a limiter.

No licence has been chosen yet. Until one is added, the code and art here are not licensed for reuse.
