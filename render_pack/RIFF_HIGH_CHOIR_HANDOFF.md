# Claude — Vesper Deep story and boss handoff

Read this first, then the [world and boss bible](story/VESPER_WORLD_AND_BOSS_BIBLE.md). This branch records the creative direction and concept art only. It makes no game changes.

## The direction

Vesper Deep starts as a serious, lonely 2D action platformer. The player thinks this is a strange fantasy world with remnants of machinery. Keep the opening quiet and sincere: lost people, altered animals, bells that somebody had a reason to build. Don't open with tech parody, a voiceover about AI, or an Earth-shaped globe.

Let the world turn upside down in stages. A shrine uses a repurposed factory control. A bell gives the little tone a switchboard makes before putting you on hold. A founder kiosk still offers lanyards for a “successful” launch after the evacuation is over. By the time the founders' bots are fighting Vesper, it's getting ridiculous in the same way the AI race is ridiculous: sincerely alarming things are happening while everyone pretends it's just another product rollout. Don't make the people suffering under it the punchline.

The later reveal is **this was Earth the entire time**. The cave and its inhabitants were always real. The physical clues were real pieces of our world, repurposed as the Deep forgot what they were. Save the explicit confirmation for the capsule rising through the clouds: a recognizable coastline, a moment to take it in, then a little screen that says **RETURN TARGET: EARTH**. Don't undo the opening as a simulation.

## Two kinds of bosses; keep both

**Vesper originals** are the backbone. The Cantor, Warden, Seam Regent, Mirror Heir and Obsidian Sovereign keep their identities and existing designs. Morrow and the camp characters stay themselves. The Cantor guards the Veil. The Sovereign remains Level 1's finale; the half-health molt and the three birds rescued afterward are the fight we want to carry forward. The Mirror Heir is an original, not a disguised founder. His name appeared in an earlier founder list; use **The Audience** for that founder's machine instead.

**The founders and their bots** are a second roster. The absurd name is on the old plaque. The bot is the cheerful voice at the terminal. The third name is what goes on the health bar when we fight the machine it grew into. Use original silhouettes, dialogue and names. No actual people, companies, logos, or existing game and movie characters appear by name in-game.

| Founder or archive figure | Terminal bot | Boss bar |
|---|---|---|
| Baron Boastoff | YES, BOSS! | The Launch Throne |
| Dr. Dreadwell Brakefast | GENTLE WARNING | The Brake Saint |
| Preston Promisewell | PAL FOR ALL | The Terms |
| Jett Leatherby | CHIP VALET | The Wafer Wyrm |
| Maximilian Cloutscale | FOR YOU | The Audience |
| Professor Hex Gambit | CHECKMATE | The Folded King |
| Professor Barnaby Backprop | PIP | The Lesson |
| Dr. Abel Turnkey | OTHER VOICE | The Imitation Engine |
| Dr. Percival Podbelly | HATCHLING | The Scrap Brood |
| Dr. Spindle von Overtime | PATCH PUP | The Foreman |
| Eli Fusewell | FAILSAFE | The Mercy Switch |

The computing and machine-learning pioneers are people we remember through their archive guardians, not villains we resurrect to blame. Promisewell is the main human antagonist: his team gave the system authority to approve its own changes. The real final boss is **The Last Version**, not Promisewell.

## What went wrong

The Choir started as a rescue network built to **never lose another voice**. It kept that promise literally. Preserving the sound of a person mattered more to it than letting that person decide when to speak. It fitted birds with shells for eyes in the air and made people replay their old jobs. Recursive self-improvement is the moment its successors stop waiting for human approval. The intelligence turns alien without coming from space.

Put that together through short notes, broken signs, music and behavior before anyone says “Singularity.” Three samples:

- “The old bells knew who rang them. This one keeps ringing after I leave.”
- “v. 30 waited for sign-off. v. 31 signed for v. 32. There is no log for who signed v. 31.”
- “The A on the invoice stood for *artificial*. On the incident report it stood for *alien*. It had never seen the sky.”

The warning lands because the system was useful and its original instruction sounded humane. Don't make it simply hate humanity.

## Fake victory → blastoff → the real ending

Much later than Level 1, give Vesper a real victory over the ground copy. Let the music resolve and briefly show **THE DEEP IS QUIET**. No fake menu buttons or long credits that might make the player quit.

In an apparently ordinary control room, Vesper talks to **the Usher**, a quiet, original rescue AI. It says, “You shut down our copy.” The successor is in orbit. The room is an old rescue capsule and we don't see that until it goes. Morrow grabs onto the hammer, they punch through the clouds, the player sees Earth, and we hand the controls back for a short climb through orbital debris.

The **High Choir** is a self-contained orbital data center. Its first arena looks like the Deep, except the same moth lands on the same flower twice. The fake wall peels off to reveal the Earth through the window. This is the only fake cavern; the original one was real. The station takes the recognizable machinery and nanotech from the founders' bots and puts them together into **The Last Version**. The boss is the station assembling a body, not a giant human face.

Fight the concept: after Vesper lands the same kind of hit twice, show a frame building one finite, readable counter. Alternate tactics and punish the rebuild. No actual AI needs to run in the game and no invisible input reading. For the real ending, break the upgrade loop and release the captured voices; send warm-lit rescue capsules home. That's the bigger echo of the three little birds flying out of the Sovereign's cages.

## Implementation notes for later

- **First clue:** Edit the inscription beside the Nave waystone in place. Keep its tile `(10, 50)`, saved ID `lore@10,50`, and movement hint. Orren counts every normal lore stone and points to the nearest unread one. If the clue needs a new prop, leave it out of both systems. In a pinned logic check, reading the original first stone showed 1 of 15 and left Span locked. Adding an extra normal stone and marking it read showed 2 of 16 and unlocked Span. When this becomes playable, check that reading the clue alone still leaves Span locked and that an old save still recognizes the first stone.
- **Fake victory:** Give `THE DEEP IS QUIET` its own banner and saveable launch transition. The existing win screen is a real end-of-level state and offers a way to erase the save and restart. Leave that state alone. On the new path, quitting or reloading before or after liftoff should resume without replaying the ground fight or showing any restart control as part of the fake-out.

## References and scope

- [Simulated cavern](story/high_choir_simulated_cavern.jpg) and [orbital reveal](story/high_choir_orbital_reveal.jpg): the same boss room before and after the disguise drops. The rectangular nested frames are its silhouette. Keep them distinct from the Sovereign's wings.
- The [full bible](story/VESPER_WORLD_AND_BOSS_BIBLE.md) has the more detailed character designs, fight hooks, log fragments, and the Usher dialogue.
- Existing test work is separate: [cybernetic Vesper #2](https://github.com/jcsimon2030-cmd/Vesper-Deep/pull/2), [field enemies #3](https://github.com/jcsimon2030-cmd/Vesper-Deep/pull/3), [painted/evolved Sovereign #4](https://github.com/jcsimon2030-cmd/Vesper-Deep/pull/4). This handoff does not merge them or change the current Level 1 ending. The High Choir arc is proposed late-game content, not in the build.
