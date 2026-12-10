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
| Dash | Shift / L | DASH |
| Guard | E / I | GUARD |
| Heal | F / H | HEAL |
| Burst | V / Q | BURST |
| Map, pause, mute | M, Esc, N | Corner buttons |

A gamepad works too. On a phone, the gear in the corner opens the control settings (opacity, size, floating stick or fixed pad).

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
node tools/dusttest.js      # the dust: hits, purge, people freed, saving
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
src/80_ui.js      HUD, map, title, pause, endings
art/              sprite atlases and frame tables used by the build
tools/            build, tests, art pipeline
```

## Art

The atlases in `art/` are cut from original paintings and from sprite sheets generated from them. The full-size source paintings are not in this repository.

No licence has been chosen yet. Until one is added, the code and art here are not licensed for reuse.
