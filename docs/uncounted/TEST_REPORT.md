# Test report, build 18.0

**Where:** Chromium (Playwright), Linux, software rendering. Desktop sizes, and 800x360 with touch emulation.
**Not tested:** a physical Android phone, JoiPlay itself, Safari, Firefox, real audio output, long play sessions on low-memory devices.

The tests below were run on the packaged JoiPlay `index.html`, opened from disk, unless noted.

| Test | What it does | Result |
| --- | --- | --- |
| `logic.mjs` | Every clue can be found. Every flag that is read is set. Every deduction can be proved even if the best optional leads were skipped. Wrong answers explain themselves. Tampered notebooks are cleaned | 6 of 6 pass |
| `story.mjs 0 / 1 / 2` | Plays the campaign from New Game to free time through the real windows, three times, always taking the first, second or last choice. Checks that every target exists, stands on open ground and can be walked to. Then saves and continues six times | 84 steps each, 0 bad, no page errors |
| `systems.mjs` | v17 saves unchanged byte for byte; walking with the keyboard; six side cases; 408 computer views at 12 story points; 596 texts searched for the old plot; menus and phone; damaged save refused; 24 transfers in rain and storm | 10 of 10 pass |
| `quiet.mjs` | Story Quiet Hours 1, 3 and 5 played to a clear. Leaving during the fade-in at six different moments | 4 of 4 pass |
| `parity.mjs` | 20 arcade games, buses, traffic, bicycle, shops, sleep, radio, hangout, weather, memory, Night Patrol | 7 of 7 pass |
| `reload.mjs` | Phone size, processor slowed six times, ten save and Continue rounds | 10 of 10, about 1 to 2.4 s each |
| `layout.mjs` | Every line of dialogue and every note (1,368) at three screen sizes | All fit |
| `routes.mjs` | At each beat, follows doors and locks as they stand at that moment to prove the destination can be reached from home. Enters the real solution to all six puzzles | 101 of 101 destinations, 6 of 6 puzzles |
| `m1-legacy.mjs` | The crash fix, on the original game | Original v17 fails 6 of 6. Repaired build passes 6 of 6 |

## How to read this

- In `story.mjs` the three Quiet Hours are skipped to save time. They are played for real in `quiet.mjs`, with the player protected from being caught, so it proves that they can be finished, not how hard they are.
- `story.mjs` stands the player next to each target after proving that a path exists. It does not walk every street.
- `story.mjs` presses Skip on puzzles. `routes.mjs` solves them.
- No person other than the author has played this. Tests prove that it can be finished. Whether the story *works* needs players.

## Bugs these tests found, now fixed

1. A Quiet Hour could lock and crash the game if you left while it was fading in (in v17 too).
2. Leaving to the title in mid-conversation caused an error (in v17 too).
3. An evening scene could skip a whole day.
4. The date did not advance after a Quiet Hour.
5. A doctored save could put a bad entry in the notebook.
6. One story spot at the kiosk did not exist.
7. School announcements could be heard in 1991.
