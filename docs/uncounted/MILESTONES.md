# World Beyond milestones

Status words are used as the master specification defines them. RELEASED means it is in a packaged build. Everything packaged here is a **test build**, because no physical Android device was available.

## Done

| ID | Milestone | Status | Evidence |
| --- | --- | --- | --- |
| M0 | Audit, version comparison, recommendation | TESTED | `PROJECT_AUDIT.md`, 158/158 hashes, v14 diff |
| M1 | Stability of the original game | RELEASED as `WB-M1_Asteria_v17_Stability_LEGACY.zip` | `m1-legacy.mjs`: pristine v17 fails 6/6, repaired build passes |
| S0 | Old story archived | TESTED | `archive/ASTERIA_v17_original.zip` |
| S1 | Story Bible, clue ledger, continuity | IMPLEMENTED | `STORY_BIBLE.md` |
| S2 | First playable chapters | RELEASED | In 18.0 |
| S3 | Notebook, leads, deductions | RELEASED | `logic.mjs`, `story.mjs` |
| S4 | Core cast arcs and consequences | RELEASED | Three full playthroughs with different choices |
| S5 | Midpoint reversal | RELEASED | Chapters 4 to 6 |
| S7 | Climax and ending | RELEASED | Chapters 10 to 12 |
| S8 | Epilogue and side cases | RELEASED (partly) | Six cases. No New Game Plus |
| M4 | Digital mystery | RELEASED | Websites, mail and files that change with the story |
| M7 | One place in two periods | RELEASED (first scope) | The Net Loft, 1991, and the gap on Fish Row |

## Open

| ID | Task | Priority | Status | Next exact step |
| --- | --- | --- | --- | --- |
| WB-101 | Run on a real Android phone, in JoiPlay | P0 for "stable" | BLOCKED, no device | Start, play Chapter 1, save, close JoiPlay, reopen, continue. Then one Quiet Hour. Send the text from Settings > Bug report |
| WB-102 | Human playthrough for pacing and voice | P1 | READY | Every line has been displayed by the tests, but only a person can say whether Chapter 8 lands |
| WB-103 | Custom tile art for Fish Row and the third row (both use existing props now) | P2 | BACKLOG | `world/map_data.js`, maps `hrb` and `gh` |
| WB-104 | More to do inside the 1991 loft | P2 | BACKLOG | Map `nl91` |
| WB-105 | Title art without cherry blossom, to match autumn | P3 | BACKLOG | `assets/halden.jpg`, and the animation masks in `harbour.js` |
| M5 | Fuller combat, companions, statuses | P2 | DEFERRED | The story has one encounter and does not need more. Would suit a separate campaign |
| M6, M8 | Other dimensions, space, new biomes | P3 | DEFERRED | They would break this story's own rules (see Story Bible D). Best as a second campaign on the same engine |
| NG+ | New Game Plus | P3 | DEFERRED | After WB-101 |

## Session handoff

- **Last known good build:** `releases/WB-18.0_Asteria_World_Beyond.zip`
- **Roll back to:** `releases/WB-M1…zip` for the old game with the crash fixed, or `archive/ASTERIA_v17_original.zip` for the untouched original.
- **Build:** `npm install`, `npm run build`, then `node scripts/build-joiplay.mjs WB-18.x_name`
- **Test:** `node scripts/qa-wb/logic.mjs`, `systems.mjs`, `parity.mjs`, `quiet.mjs`, `reload.mjs`, `layout.mjs`, `routes.mjs`, and `story.mjs 0`, `1`, `2`. Set `GAME_URL` to test a packaged file.
- **Where to edit the story:** `src/js/narrative/story_chapters.js` for scenes, `src/js/campaign/evidence.js` for clues.
