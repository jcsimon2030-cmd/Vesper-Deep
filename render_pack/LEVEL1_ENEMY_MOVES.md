# Level 1 encounter pass

This branch keeps the current level placement, rescue counts, and hero controls. It is stacked on the cybernetic Vesper draft so the test build uses the latest hero and cast art.

| Enemy | Read the attack | Counter and opening |
|---|---|---|
| Tender | Gold, planted tell, then a committed short blade-leap. | Ward, parry, or dash the leap; hit after it lands. |
| Large Tender | Alternate blade-leap and a red two-sided stomp, marked on the floor. | Jump the low waves, then use the longer grounded recovery. |
| Warden | Gold shield bash up close; slower red slam with a ground wave if you hang back. | Ward/parry the bash, dash through its committed motion, or jump the red wave. Front light hits work while the shield is lowered during recovery. |
| Courier | A short backstep up close. The muzzle then locks a single painted lane before firing. | Move out of the line, break sight, or return the shot with a timed ward. It no longer tracks the player at the last frame. |
| Patrol bird | Short flare, marked shallow crossing strafe. | Step/dash out of the marked path and counter during the low braking beat. |
| Ceiling ambusher | Longer hanging tell with a fixed target marker, then a steep drop. | Leave the target before the dive; its longer low recovery gives a jump-attack opening. |
| Elite bird | Three marked shot lanes from its chest crystal instead of the Courier's single bolt. | Move to a gap, dash across, or reflect a bolt. It dips into reach after firing. |
| Obsidian Sovereign | Existing two-phase dive, wave, ceiling fall, barrage and slam. | Timed dive parries topple it; the slam and phase-one wave leave openings. Only the committed dive/slam hurts on body contact. |

Nearby foes do not start overlapping windups in the same small space. Flight and ranged tells start in frame; no chip damage from just touching a bird in recovery. Ground waves follow traversable floor and expire at a gap or wall. Visual effects, puzzle gates, progression and save keys are unchanged.

## Not placed in an encounter in this branch

- **The Cantor**: a painted boss, not the old generic ceiling enemy comment. Suggested encounter sequence: pendulum bell sweep, low resonant ring to jump, then three directional notes you can return. The bell should hang low after the last note; test that a practical counter fits the opening before placing it.
- **The Seam Regent**: staggered needle lanes and a committed four-needle thrust; let the player move between lanes or past the thrust and punish the shared retraction. Separate cue for each lane, no rapid repeated contact damage.
- **The Mirror Heir**: a real thrust and false reflections, never invisible damage. A delayed reflection mimics the first move without a hitbox; distinguish the real shield by its bright seam. The mirror folds after a baited thrust for a short close-range punish.
- **Sovereign art**: its existing in-game shape rig is still the placeholder, separate from the two-phase fight.

## Verification

Run `python tools/build.py --debug` then `node tools/enemy_moves_test.mjs` with Playwright and Chromium. The script uses the real game engine and spawned classes, an isolated flat fixture for controlled attacks, and restores the actual arena for the Sovereign phase test. It verifies wave escape, guard break, punish windows, projectile reflection, bird hits and misses, and a double-parry punish. This does not replace a full playthrough or Android tuning.

The final fixture check passed 54 assertions in Chromium. For the finale, the test presses Guard through the ordinary input loop for one real dive in each phase, carries the first parry's grip into the second fixture, and lands the punish using the ordinary attack input. It also verifies hovering overlap doesn't grant parry credit.
