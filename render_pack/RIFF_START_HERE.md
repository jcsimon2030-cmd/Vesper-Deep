# For Riff: start here

This is the list of what to paint next, in order. Each item names its own note, what to attach, and where to put the result. The notes say what to paint, and `PROMPTS.md` has each request worded for pasting.

The owner attaches anything that is not in the repository: Vesper's design sheet, and your own first sheets if you no longer have them.

## To do, in this order

| # | What | Note | Attach | Give it back |
|---|---|---|---|---|
| 1 | **Vesper's design sheet: the back view with his cape.** The rear view has no cloak. | `RIFF_DESIGN_SHEET_CAPE.md` | the design sheet | **to the owner, in your chat. Not GitHub.** |
| 3 | **Vesper's fists, Sheets 01, 02, 03.** Faceted ruby crystal, not round gloves. Fists only: see below. | `RIFF_HANDOFF.md`, "The next pass" | Sheets 01–03, the design sheet, `fists_now.png` | branch `riff/vesper-sprite-pack`, replacing the three sheets |
| 4 | **The Cantor: 36 new frames,** in sheets 08B, 08C and 08D: his walk, a separate pose for each attack, and his fall. | `RIFF_MOTION_PASS.md` | `Vesper-Deep-Sheet-08-The-Cantor.png`, `grid_4x3.png` | branch `riff/vesper-sprite-pack`: `render_pack/sprite_sources/` |
| 5 | **The camp moving:** sheets 05B, 06B and 07B, for Nell, Orren and Rue. | `RIFF_MOTION_PASS.md`, "The camp" | that person's first sheet, `grid_4x3.png` | same as 4 |
| 6 | **The birds:** sheets 11B, 12B and 13B, eight-frame wingbeats. | `RIFF_MOTION_PASS.md`, "The birds" | that bird's first sheet, `grid_4x3.png` | same as 4 |
| 7 | **New enemies and the claw:** sheets 15 (the Lamplighter), 16 (the Penitent), 17 (new frames for the Warden, Tender and Courier moves) and 18 (Vesper's claw poses). | `RIFF_NEW_FOES.md` | Sheet W, `foes_now.jpg`, `grid_4x3.png`; for 18, Sheets 01–03 and the design sheet | same as 4 |

### Item 3: fists only now

The arm overlay you wrote in code worked: the two prosthetics now read as different arms in play, so **leave the arms as they are**. The fists are still the problem. `fists_now.png` is a close-up from the game at twice its size: both fists read as smooth red boxing gloves.

Repaint only the two fists in all 28 frames (prompt: `PROMPTS.md`, "fifth pass: the fists only"):
- faceted ruby crystal gauntlets, with flat cut planes, hard corners, knuckles cut as facets, and a bright highlight on two or three faces;
- the outline may change;
- keep each fist's centre where it is, at about the same size, closed the same way, with the gold band at the wrist.

Everything else in the sheets stays exactly as it is.

### Item 4: the Cantor's fight has changed

The fight now runs on the music's beat. Each attack is an eight-beat phrase: a call, a wind-up, a hold, the strike on the beat, then recovery. The poses `RIFF_MOTION_PASS.md` asks for fit those beats one to one, so paint them as written. Claude times each frame to the beat.

## Already done: don't redo these

- **Your title repaint** (`riff/title-art`, 2f86421) is the title art on main, at 720 x 1080. The hammer and his build are right now. One small thing for a later pass, not urgent: the cape clasp should hold three cyan gems, as on the design sheet; yours has one.
- **Your save protection** (`riff/level1-save-safety`, 6f8b155) is on main and passes your 16 checks and the game's 10 suites. Two changes on the way in: four files had Windows line endings (CRLF) and were converted to LF, and the confirmation box and save notice now use the game's serif font. **Please commit with LF line endings** from now on.
- **Your enemy moves and cybernetic Vesper pass** (`riff/level1-enemy-moves`) are on main, your two-handed run included. The owner had the hammer slid down a little, so the shaft shows under his hair between his fists and the head: `RUN_CARRY_ANGLE` is 0.2 instead of 0.35.
- **Your Obsidian Sovereign** (`riff/obsidian-sovereign`, 752484d) is on main and passes your 125 checks.
- **Your four large source sheets** (Sheets 01–03 of the cybernetic pass, and the Sovereign's parts) are left off main to keep it light. They stay on your branches; the game uses the atlases cut from them.
- **Sheets 04 (Morrow), 09 (Seam Regent) and 10 (Mirror Heir)** are delivered. What is left for them is game work on Claude's side, not painting.
- **The camp talks now.** Your sheets 05–07 are cut into the game. Nell, Orren and Rue face Vesper, mutter to themselves, talk, and trade.
- **Your story bible is the canon.** It is on `riff/high-choir-story-handoff`, which is not merged, because its two concept paintings stay out of the public repository. `LORE_AND_BOSSES.md` records what was decided on top of it. Those decisions:
  - your founder names, as written;
  - Rue's YES, BOSS! screen stays in level 1;
  - The Last Version is the final boss;
  - your first clue is on the stone at (10,50), and it keeps its saved ID.
- **Not built yet:** the "THE DEEP IS QUIET" banner and its own launch path. That waits for the ending.

## Rules for everything you push

- Sheets go in `render_pack/sprite_sources/` on your own branch. Never on main.
- Leave `art/*.webp` and `art/meta.json` alone. Claude makes them from your sheets with the importers.
- Code changes are welcome on a branch of their own, with a note saying what each one is for.
- **Never push** the owner's design sheet, the concept paintings or any story painting to GitHub. The repository is public.
- No real people's names, no company names and no logos, anywhere in the game or the repository.
- Leave pull requests #1–#4 as they are. Merging is the owner's call.
