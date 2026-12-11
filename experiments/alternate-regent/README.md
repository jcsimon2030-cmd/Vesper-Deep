# Alternate Regent build (comparison only)

This is the full-quality Codex-built alternate Chapter I that ends with the **Regent**. It is here to inspect and selectively borrow ideas from. It is **not** the main Vesper Deep campaign, not the Sovereign build, and not a proposal to merge this directory or replace the existing game. The owner preferred to keep the current game as the basis for production.

## Reproduce the exact file

From this directory, run:

```sh
python3 materialize.py
```

On Windows with the Python launcher, use `py -3 materialize.py`. This verifies all three split parts and recreates `out/Vesper Deep.zip` and its sole member, `out/Vesper Deep.html`. Open the HTML in a browser. No server, dependency install, account or network connection is needed for the local copy. The split keeps each upload below the connector limit; it does not recompress or modify the original. Existing mismatched output files are not overwritten.

| Original artifact | Bytes | SHA-256 |
|---|---:|---|
| ZIP | 23,443,189 | `32c1b53aef2c744627801596dc6fbeb87c6f19cd18b3fd997166e720f2b6fb36` |
| HTML | 31,363,015 | `9a0ba8c969a14f642cc5349f94c346f0fdb668bf37509e3254fb6e948440d980` |

Exact bytes recovered from the alternate build’s source snapshot, not the later compressed variant. The original archive passed ZIP integrity checks. Its embedded license notices are unchanged. This branch contains no Site credentials or hosting configuration, no private references added alongside it, and no main game changes.

## What to inspect, not wholesale port

After extracting, open `Vesper Deep.html` in an editor. These approximate line ranges refer to the exact version above.

| Idea | Where to look | Suggested use |
|---|---|---|
| Room design and returning shortcuts | `ROOMS` around line 1591 and `World` at 1626 | Compare the prism and lift loop against our Bell/Veil route. Pick one useful pattern, not ten imported rooms. |
| Inputs, attacks, animation | `Input` at 1014, `KeeperGait` around 2016, `Hero` at 2135, `KeeperMotion` around 4896 | Inspect buffer/gesture state and test coverage. Do not replace the approved two-handed run, camera, or art by default. |
| Boss and warning hierarchy | `Enemy` at 2893, `Regent` at 3340, `Sound` at 1229 | Compare cue → commitment → recovery in isolation. Keep the Sovereign and Cantor as our first-level benchmarks. |
| Framing and touch | `Camera` around 6737, `TouchControls` at 8024 | Examine landing and gesture checks. Do not infer good feel from a passing frame-rate average. |
| Save recovery and replay criteria | `restoreDescent` around 8644, `Game.saveDescent` around 9121 | Useful test cases for protecting a current Vesper checkpoint, not a compatible save format. |
| Score, ambience and sounds | `CavernScore` around 779, `CaveAmbience` at 932 and `Sound` at 1229 | Compare separation of score from warnings, retaining our cue timing and avoiding a wholesale soundtrack swap. |

## Verification boundary

Independent check of the exact extracted file: Chromium at 1366×768 desktop and 390×844 simulated touch, offline before opening. Title loaded, **Begin descent** moved the game to its active stage, zero page errors and zero external requests. The originating run reported ten chambers and both Regent phases through the exit and more extensive tests; this handoff did not independently replay all ten rooms or test a physical phone.

For review: pick one change with a clear win, put it on its own implementation branch, and test it against Vesper’s current game. Do not merge this archive into main.
