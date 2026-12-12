# Level 1 save-safety check

This branch only changes save handling, the restart prompt and their test. It does not change the world, art, encounters, or build/deployment pipeline. Keep it off main until reviewed.

- Keyboard R on the title, pause or results screen, and touch **Begin anew** in the gear menu, open one confirmation instead of erasing immediately. **Keep progress** gets focus. Escape, cancel, repeated R, and closing/reloading the page leave the save alone. Only **Erase save and start over** can reset it. If storage refuses erasure the game stays where it is.
- Failed writes leave the last good save intact and show **Retry save**. The player can recover the latest in-memory progress by retrying before closing the page. A save that cannot be read isn't treated as an empty slot. An unreadable current save and its older copy are preserved. An older-only save is promoted only after it restores and the current copy can be read back verbatim. If cleanup of an explicitly erased legacy copy is interrupted, it must not revive. The existing version 1 format and key still work; victory is an optional flag now stored alongside the existing boss and rescue state.
- No debug buttons, real user saves, production traffic, or deployment changes are part of the check.

## Repeatable checks

```sh
python3 tools/build.py
# In a disposable checkout, install jsdom if you don't have it.
# npm install --no-save --package-lock=false jsdom
node --test tools/save_safety_test.mjs
```

The sixteen automated fixtures execute the shipped bundle with keyboard/pointer inputs and a temporary save, and inject rejected storage operations. They include the existing exit trigger followed by a reload during the confirmation. The test stubs native dialog behavior and canvas; it is not physical-phone or full-level sign-off. Serve the HTML over local HTTP for browser tests; use a new browser profile or a separate origin so no real saved descent is involved. Keep that same origin and profile during the close/reopen portion of each test; a different URL origin or a downloaded HTML file is not evidence of persistence.

## Before handing off the level

Use the same build on desktop and a phone, starting from clean storage. Play through Morrow, camp, the cracked-floor route, Cantor, the Veil and the Great Bell, then beat the Sovereign, free the birds and take the normal exit. Record any missed route cue or hard stop without giving directions. Try a death and reload at a real checkpoint. At results, open **Begin anew**, keep progress, reload, and confirm rescues and upgrades are still there. Repeat with the destructive button only on a disposable save. Verify the modal buttons actually respond to taps and fit in portrait and landscape. Save the exact commit, devices and first failure. Do not count developer staging, graph reachability or a debug exit skip as a completed playthrough.
