# For Riff: the music for level 1

Right now the game writes its own music as it plays. A small synth score changes key and speed from region to region, swells when foes come close, and keeps exact time with the Cantor. This brief asks for real tracks to replace it. Claude fits them in: the loops, the layers that swell in a fight, the Cantor's beat lock, and the compression that keeps the game one small file.

Make something of your own. Genre and mood only: don't imitate a known game's soundtrack or any existing song.

## The sound of the story

- **One true note.** The title promises Vesper "a hammer and one true note". Give him a motif that is a single clear tone, alone: a struck crystal, a bowed glass, a bell heard from far off. It opens the title, sounds when he rests, and comes back at the end.
- **The Choir.** The enemy is a choir where nobody may sing alone. Its sound is many wordless voices in exact unison, with no vibrato, a little too perfect. The Cantor's fight is the Choir singing through one body. Keep it out of the calm tracks, apart from a faint trace in the Vault, which is the Choir's relay.
- **The birds.** Small, quick and high. The Choir uses them as eyes; Vesper sets them free. A short flutter now and then is enough.
- **The cavern.** Hidden people live down here: mended, rebuilt, quiet. Warmth that has to stay quiet, not grandeur.

No words in any track. Wordless voices are fine.

## Rules for every track

1. **Key.** The bells, the bell puzzle, and the chimes for shards, healing, resting and freeing someone always play C, E♭, F, G and B♭. Every track must hold those five notes without a clash, so use only C minor, E♭ major, F minor, G minor, A♭ major or B♭ major. The table gives each track its key.
2. **Tempo.** Use the tempo in the table, exactly, with no tempo change inside a file. The fight tracks must stay dead on the grid, because the Cantor's blows land on their beat.
3. **Loops.** A looping file is exactly a whole number of bars long. It ends where it began, so it repeats without a seam. Mix the reverb tail of the last bar back into the first bar. No fade-in and no fade-out on a loop.
4. **Pulse stems.** Each region track comes with a second file, its pulse: drums and low pulse only, the same length, tempo and key, starting on the same downbeat. The game fades the pulse in over the region track when foes come close, and out when they are gone. The region track alone must sound complete, and so must both together.
5. **Size.** The whole game is one HTML file, so all the music together must come to about **8 minutes**, pulse stems not counted. Short loops are fine. Stay inside the lengths in the table.

## Format, and where to put it

- WAV or FLAC, 48 kHz, 24-bit (16-bit is fine), stereo. Pulse stems may be mono.
- Peaks below −1 dBFS. Region tracks around −18 LUFS, fights and the ending around −14 LUFS. Stingers no louder than the fights.
- File names exactly as in the table.
- Put the files on a branch named `riff/music`, in `render_pack/music_sources/`, with a `NOTES.md` that gives, for each file: tempo, key, number of bars, and the loop start and end in samples. Nothing goes on `main`: Claude compresses them and puts them in the game.
- If a take won't loop cleanly, or drifts off the tempo, send a longer take at the right tempo and say so in `NOTES.md`. Claude can cut the loop. Claude cannot fix a fight track whose beat drifts.

## The tracks

| # | File | Where it plays | Tempo, key | Length | Mood |
|---|---|---|---|---|---|
| 1 | `mus_title` | The title screen, under "I. THREE BIRDS" | free tempo, C minor | 60 s loop | The hush after a fall. Wind far above. The one true note enters alone, early, and comes back. |
| 2 | `mus_nave` + `mus_nave_pulse` | Nave of First Light, where he wakes, and the camp (Nell, Orren, Rue) | 66 bpm, C minor | 12 bars (43.6 s) | First light through cracks. A place people hide in: small and warm, kept low. |
| 3 | `mus_span` + `mus_span_pulse` | The Sunken Span: drowned bridges and the claw rings | 62 bpm, B♭ major | 12 bars (46.5 s) | Water, width, swinging over a drop. The most open track in the level. |
| 4 | `mus_shaft` + `mus_shaft_pulse` | The Echoing Shaft (the long climb) and the Harmonic Vault (bell pillars, the hymn puzzle) | 60 bpm, G minor | 12 bars (48 s) | Vertical and resonant: the walls carry sound upward. In the Vault, a faint trace of the unison voices: the relay humming in the pillars. |
| 5 | `mus_walk` + `mus_walk_pulse` | The Warden's Walk, and the approach to the Sanctum | 72 bpm, F minor | 12 bars (40 s) | Patrols and dread. Something keeps count down here. |
| 6 | `mus_reliq` | Reliquary of the Veil, before and after the Cantor | 58 bpm, A♭ major | 8 bars (33.1 s) | A still, sacred room. After he is freed, the same track reads as peace. No pulse stem. |
| 7 | `mus_cantor_1` | The Cantor, first half | **exactly 100 bpm, 4/4**, E♭ major or C minor | 16 bars (38.4 s) | The Choir through one body. Build it in two-bar phrases: each of his attacks is an eight-beat phrase (call, wind-up, hold, the strike on the beat, recovery). A steady stamp on every beat, a clear downbeat every two bars, unison voices on top. |
| 8 | `mus_cantor_2` | The Cantor, once he is angry | **exactly 120 bpm, 4/4**, same key as 7 | 16 bars (32 s) | The same music, harder and faster. The game switches to it on a bar line. |
| 9 | `st_cantor_freed` | When he is freed | E♭ major or C minor | 6–8 s, no loop | The unison breaks: the voices split apart, each one alone for the first time, then silence. |
| 10 | `mus_sovereign_1` | The Sovereign, first half | 104 bpm, 4/4, G minor | 16 bars (36.9 s) | Mechanical: counting, ticking, cages rattling. It counts everything down here as a part. |
| 11 | `mus_sovereign_2` | The Sovereign, second half | 118 bpm, 4/4, G minor | 16 bars (32.5 s) | The count speeding up. |
| 12 | `mus_tag` | The ending: the third bird lands and its tag plays a recorded voice | free tempo, C minor | 6 s, no loop | Warm and close, the one true note with the bird. The game cuts it dead when the second message starts, so it must sound right cut off at any moment. |
| 13 | `mus_card` | SOMEONE KNOWS HIS NAME, and the tally under it | 66 bpm, C minor | 60 s: the first 16 bars play once, then the last 8 bars loop | The theme at last: the one true note grown into a melody. Not triumphant. Someone out there knows his name. |

### The ending, in detail

The ending lasts 10 seconds before the card comes up. The first voice message starts at 2.2 s: "Ves? If this reaches you, please don't let them answer for me." At 5.3 s comes the cold reply in the exact same voice: "Please disregard the previous message. This resident is safe and does not wish to be contacted." The game cuts `mus_tag` at that moment and holds silence under the reply. `mus_card` starts with the card at 10 s.

## Stingers (optional, after everything above)

One-shot, no loop, tails included, 4 seconds at most. These would replace the synth sounds the game plays now.

| File | When | Notes |
|---|---|---|
| `st_rest` | He rests at a stone | The one true note, struck once. |
| `st_death` | "THE NOTE FALTERS" | The one true note bends and fails. |
| `st_freed` | A Tuned person is freed | A single voice comes out of the unison. |
| `st_bird` | A bird is freed | A flutter rising away. |
| `st_veil` | He takes the Veil | Up to 5 s. |
| `st_hymn` | The bell hymn is solved | It follows the puzzle's notes (C, F, B♭, C), so stay inside C, E♭, F, G, B♭. |
