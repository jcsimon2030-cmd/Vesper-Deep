# Claude Code handoff: Vesper Deep sprite import

All 15 production sheets are checked into [`sprite_sources/`](sprite_sources/README.md), including Warden, Vesper, Morrow, the camp NPCs, the three bosses, and the four bird sheets. The folder index lists frame order and crop warnings. This branch adds source art and this handoff only. It does not overwrite any runtime atlas or wire up gameplay.

## Start here

1. **Keep the game-side work already on `main`.** At `31dcf27` the run already reads frame count and timing from `META.grun`. The renderer already has a separate full hammer and a second atlas row for the arm/fist/mask occlusion. Use those paths, not a new animation implementation. Keep `render_pack/run_sheet.png` and the existing runtime atlases as fallbacks until comparisons pass.
2. **Import Warden and the run in a scratch checkout first.** The existing importers for both passed against that base. Warden: all 12 registered cells, with the shield in front except the backswing. Run: all 12 frames, 24 ticks per cycle, and the shoulder/grip/cape and other socket data. Importers rewrite `art/`; nothing from the scratch conversion is in this branch.

   ```sh
   python3 -I tools/warden_import.py render_pack/sprite_sources/Vesper-Deep-Sheet-W-Warden.png /tmp/vesper-warden-preview
   python3 -I tools/hero_import.py render_pack/sprite_sources/Vesper-Deep-Sheet-01-Vesper-Run.png /tmp/vesper-run-preview
   python3 tools/build.py --debug
   ```

   The importers require Pillow, NumPy and OpenCV. Check armoured Warden against the existing freed Warden alignment before rebuilding the shedding pieces with `tools/armor_pieces.py`. On the hero, inspect shoulders and fist layering when turning, and planted contacts at zero-based frames 0 and 6; do not ground airborne frames 4, 5, 10 and 11. Then check jump, wind-up, overhead and slam. Vesper's new PNGs contain no hammer or long cape.
3. **Register Sheets 2 and 3 before swapping their atlases.** The ready grip in Sheet 2 sits farther back than the guide. Sheet 3's punch and recoil were moved away from cut lines; verify the affected pivots. Then wire Morrow, the camp and the bosses. Inspect the Seam Regent and Mirror Heir thrust cells and the elite bird's wide wing poses instead of assuming a blind grid slice is safe. Preserve Rue's orientation relative to the game and keep glows and shockwaves in the engine.
4. **Wire the birds separately.** Existing Seraphs/fliers are empty shells by design in `tools/dusttest.js`. Add an explicit mapping for the new rescuable bird variants. Verify that the intended defeat frees one organic bird, not Morrow, and doesn't increment the human rescue total or spawn the animal twice for one defeat. Keep the old empty-shell cases until the intended variants replace them.

## Verification and next review

- 15 RGBA original PNGs verified at 1536 × 1024 with all 144 cells occupied.
- Scratch import: Warden and 12-frame run both passed; debug and release HTML built with that scratch output.
- In-game animation alignment, Warden's new armour separation, the remaining thirteen imports and bird rescue gameplay still need verification. Keep build/test changes on an integration branch; report the commit and what actually ran before swapping the originals in.
