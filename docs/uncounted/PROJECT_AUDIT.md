# Project audit, version comparison and technical recommendation

Everything here was checked against source or by running the game in this session, unless a line says otherwise.

## 1. What was actually supplied

| You described | What arrived | Treatment |
| --- | --- | --- |
| `rpg-feature-and-animation-updates.zip` (v17) | One archive, `senoe2.zip`. It contains the v17.0 tree, a pristine copy of v17 with recorded hashes, and an unfinished earlier reconstruction | v17 is the authoritative base. Pristine copy re-verified: **158 of 158 files match their SHA-256** |
| `asteria-international-school-rpg.zip` (v14) | **Not in the archive** | Found in your public GitHub repository at commit `1aac206`, downloaded and archived. Used for comparison only |
| Master prompt v3 | The paste page shows no text without a paid account. The full 4,822-line file is inside your archive | Read in full |

The earlier session had written planning documents and a separate three-room mini-game (`src/world-beyond/`). It was never connected to the game: `App.tsx` still booted v17. It is preserved inside your original upload and was not used.

## 2. v14 against v17

75 source files against 99. **37 identical, 28 changed, 34 only in v17, 10 only in v14.** All ten v14-only files are zero-byte `.missing-PNG` markers. **There is nothing in v14 to recover**, and nothing was merged from it. Full table: `VERSION_DIFF_v14_v17.tsv`.

Main additions in v17: scene ownership and cleanup, transition watchdog with a first-frame check, staged Continue, animated harbour title, opening film, computer workspace, distinct Quiet Hour close-ups. v14's README says 14.0 while its own `report.js` says 13.0.

## 3. Architecture

Custom HTML5/Canvas engine in plain JavaScript. **Not RPG Maker.** React and Vite are only the web shell. The JoiPlay build is one classic script with no modules, compiled for Chrome 53.

| Area | Module |
| --- | --- |
| Loop, movement, NPCs, doors, story runner | `gameplay/engine.js` |
| 56 maps (55 plus the 1991 loft) | `world/map_data.js` |
| 53 residents, plus five people met only in the memory | `narrative/npc_roster.js`, `campaign/residents.js` |
| Story beats, leads, chapters | `narrative/story_chapters.js` |
| Clue ledger and deductions | `campaign/evidence.js` |
| Notebook, deduction panel, wall register | `campaign/notebook_ui.js` |
| Side cases and town papers | `narrative/story_branches.js` |
| Phone threads | `campaign/threads.js` |
| Mail, files, websites | `ui/computer_data.js` |
| Saves | `core/save_manager.js`, `core/restore.js` |

**Counts verified by running the game:** 55 maps, 53 residents, 20 arcade games, 5 computer types, 8 computer apps, 6 weathers, 6 puzzles, 13 secrets.

## 4. Save schema

v17 uses `asteria.save.1/2/3/auto` with `.bak` copies, plus economy, phone, puzzle and score keys. World Beyond uses **`asteria.wb.*`** for all of these. It reads the old slots only to tell the player that they are safe, and copies the old *settings* once. A test plants v17 saves, plays, and confirms that they are byte-identical afterwards. Old story progress is not converted, because Chapter 15 of a different story does not mean anything here. An imported v17 save is refused with a sentence that says why.

New save fields: `campaign`, `nb` (clues, deductions, leads, side cases), and story flags. Unknown clue ids are dropped on load. A damaged save is refused without touching the game in progress.

## 5. Bugs

| ID | Severity | Finding | Status |
| --- | --- | --- | --- |
| B1 | Critical | Reported black screen on going outside | **Not reproducible in v17.** 24 transfers, 16 outdoors, with rain and storm, all drew correctly. Kept as a regression test |
| B2 | Critical | Leaving a Quiet Hour while it was fading in soft-locked the game, then crashed it (`null.comp`) | **Reproduced in pristine v17 at 6 of 6 timings.** Fix from the previous session verified: 0 of 6 |
| B3 | Major | Leaving to the title during dialogue threw an error | Found this session, fixed |
| B4 | Major | A story scene set for the evening could skip a whole day if you were late | Found this session, fixed |
| B5 | Moderate | The calendar did not advance after a Quiet Hour | Found this session, fixed |
| B6 | Minor | School announcements played underground and in other places without speakers | Fixed for the new story locations |
| B7 | Platform | Nothing has been run on a real Android phone or inside JoiPlay | **Open.** No hardware here |

## 6. RPG Maker MZ, or the custom engine?

Scores out of 5, for *this* project.

| Criterion | RPG Maker MZ | Clean new engine | **Extend v17** |
| --- | --- | --- | --- |
| Map, database and event editor | 5 | 1 | 2 |
| JoiPlay route | 4 (reported as supported without a plugin) | 3 | 3 (plain HTML game) |
| Existing 55 maps, art generators, arcade, computer OS, traffic | 1 (all rebuilt as plugins) | 2 | 5 |
| Free plugin ecosystem | 5 | 1 | 1 |
| Save and feature continuity | 1 | 2 | 5 |
| Cost | 1 (paid licence) | 5 | 5 |
| Risk of losing working features | 1 | 2 | 5 |
| **Total** | **18** | **16** | **26** |

**Decision: extend v17.** MZ would be the better choice for a new game. Here it would mean rebuilding procedural art, twenty arcade games, a computer OS and a traffic simulation before writing one line of story. The RPG Maker ideas that matter were added instead: conditional event branches, flags, multi-target objectives and data-driven story files.

## 7. Assets and plugins

Checked at source this session, except where marked.

| Candidate | What its page says | Decision |
| --- | --- | --- |
| RPG Maker MZ bundled art | Licensed to purchasers under Gotcha Gotcha Games' terms. Materials in listed sample games may not be reused. Games must carry notices | Not used. No licence was supplied |
| Gabe MZ plugins | "100% free", zlib licence, commercial use allowed. RPG Maker MZ only | Not compatible with this engine |
| LimeZu, Modern Interiors | 16/32/48 px. Complete version from $1.50: use and edit in any project, no redistribution, credit required. A free version exists, but its terms were not shown on the page text I could read | Good fit for a future art pass. Not used |
| Kenney, RPG Urban Pack | The page only returned its download dialog, so the licence was **not confirmed here** | Confirm before use |
| Open MZ Core, MinhForge, CGMZ, TF TallSpriteMZ, others | Assessed by the previous session, not re-checked | All are MZ-only. See `session-1/ASSET_PLUGIN_ASSESSMENT.md` |

**No third-party art, audio or plugin was added.** Built instead: notebook, deduction engine, lead tracking, side-case runner, conditional dialogue, canvas film player, wall register. Six new paintings were generated for this project. See `ASSET_CREDITS.txt`.

## 8. What the master specification asks for that is not here

Full tactical combat and companions, a wider magic system, alternate dimensions, open time travel, space, new biomes, New Game Plus, a visual event editor. The specification says to add these only when the story demands them (S6). This story asked for exactly one: a single place, in two years. The rest are listed in `MILESTONES.md`.
