# Asteria reconstruction — M0 audit

Audit basis: the actual source in the supplied workspace, recovered archive history, and the full v3 master specification. No implementation claim below is based only on the old changelog.

## Inputs and precedence

| Input | Availability | Identity verified | Treatment |
| --- | --- | --- | --- |
| `rpg-feature-and-animation-updates.zip` | Not mounted or linked in the conversation filesystem | Cannot hash or inspect this exact upload | The present workspace identifies itself as v17.0 The Thirteenth Light and has editable source plus a built JoiPlay game. Use it as the available v17 baseline, not a claim about the absent ZIP. |
| `asteria-international-school-rpg.zip` | Named upload absent; user's original repository available | README says v14.0; oneaac repository commit 1aac206813a9a0f380050b2f52bb3bdd99610b4; internal report.js incorrectly says 13.0 | Recovered and preserved byte-for-byte from GitHub, historical comparison only. |
| `ASTERIA_WORLD_BEYOND_SUPER_MASTER_PROMPT_v3_UPDATED.txt` | Downloaded from the actual public attachment exposed by https://pastes.io/s5VQtA6q | 4,822 lines, 164,335 bytes; SHA-256 1a41967120758ed9036586ba4d9139c3957d6eb641ad4535cc2a024f3cd3ace5 | Read in full. Copy preserved in docs. |
| Prior broad master prompt files | Not supplied in this session | Their relevant requirements are consolidated in v3 | Not requested again. |

The Pastes.io page body is empty. Its public metadata includes a signed attachment URL. The whole text document was obtained through that legitimate link; the paid raw-paste restriction was not bypassed.

Original v17 tree archived before edits: 158 files in `reconstruction/archive/ASTERIA_v17_original.zip`; every file's SHA-256 is recorded in `v17-hashes.json`. Playable baseline is preserved in the included JoiPlay folder and was separately copied before building. Historical source has 75 files, including generated font data and zero-byte “missing PNG” markers; those markers are not art.

## Version comparison

v14 contains 75 `src/` files. The available v17 contains 99. The complete path/size/SHA comparison is `SOURCE_DIFF.tsv`. Results: 37 matching paths, 28 changed/newer files, v17-only additions, and eight empty historical raw-asset placeholders. No old code was copied over v17.

The main differences verified in source are: scene owner lifecycle; render-proof and transition watchdog; asynchronous Continue and candidate validation; new animated title and harbour renderer; original opening MP4 and score fallback; responsive centered terminal UI and restored garden controls; four distinct scare presentations and synthesized WAV; extra archive terminal and optional Second Exposure; updated report and version 17.0. New arcade games and source modules from v16 also remain present. The old v14 `report.js` says 13.0 despite its README saying v14.0; documentation and executable must be identified together rather than trusting one number.

The user's named v17 ZIP could contain extra files or a different hash. That cannot be tested because it is not mounted. This is an input limitation, not evidence that the current source is wrong.

## Actual runtime and loading

`src/main.tsx` imports CSS and mounts React. `src/App.tsx` calls `boot` from `src/js/boot.js`; that registers Engine on `window.__asteria`. The same modules are bundled by `scripts/build-joiplay.mjs` with esbuild into a classic ES2016 script. No engine script or database loaded from the internet is necessary. Canvas rendering, Web Audio, localStorage, keyboard, pointer and gamepad drive play. The JoiPlay executable is `index.html`, not the Vite dev page.

The prebuilt JoiPlay HTML was copied before new builds. The baseline opens as “Asteria International School” in Chromium. React/Vite is the development shell, not the game. The project is custom HTML5/Canvas, not RPG Maker MV/MZ.

## Entry, module and ownership map

| System | Source | State / behavior |
| --- | --- | --- |
| Boot, UI focus, save keys | `boot.js`, `core/input_controller.js`, `ui/ui_kit.js`, `core/save_manager.js` | Shared G context; modal stack; keyboard/pointer/pad; localStorage with in-memory fallback |
| Engine and scene lifecycle | `gameplay/engine.js`, `core/scene.js`, `core/transition.js` | One RAF; movement, collision, dialogue, objectives; owned overlay cleanup; transition watchdog |
| World | `world/map_data.js`, `art_tiles.js`, `art_props.js`, `sprites_renderer.js`, `map_animations.js` | 50 literal base maps plus 5 classroom definitions, 55 total; collision grid, prop/building art, light passes |
| NPCs and routines | `narrative/npc_roster.js`, `npc_traits.js`, `gameplay/awareness.js` | 53 N records; time-slot schedules, local perception, bounded memory, gifts/bonds and daily routines |
| Traffic, transit, weather, animals | `world/traffic.js`, `drivers.js`, `bus_network.js`, `weather.js`, `critters.js` | Seven vehicle kinds; five bus lines; deterministic forecasts; local critters; conditional road rendering |
| Legacy story | `narrative/story_chapters.js`, `story_messages.js`, `story_branches.js`, `library_books.js` | 15 chapter records, 74 S beat definitions (test exercises 73 transitions), free time at main=62, four branch definitions, lore documents |
| Inventory/economy/activities | `gameplay/cafe_shops.js`, `errands.js`, `secrets.js`, `score_levels.js`, `puzzles.js` | Wallet and energy, shops and jobs, gifts, daily errands, thirteen secrets including five hidden maps, six puzzle records |
| Arcade | `gameplay/arcade_games.js`, `chess.js`, `moth_maze.js`, `arcade_classics.js` | 20 cabinets (16 definitions in main object plus chess and three new modules); scores, lives, difficulty, four chess promotions |
| Quiet Hour/ward | `gameplay/quiet_hour.js`, `ward_trials.js` | Procedural stealth levels, Night Patrol; four named entities; four ward actions; optional fourth trial |
| Computer/phone | `ui/computer_ui.js`, `computer_data.js`, `phone_ui.js`, `narrative/stargarden.js` | Five terminal variants, eight apps, fictional local websites, six garden pages and playable virtual garden |
| Title/cinema/horror | `ui/title_ui.js`, `title_motion.js`, `cinema/*`, `world/harbour.js` | Moving sea and lighthouse; 26-second MP4; optional local voices; four scare modes and accessibility |
+| QA/build | `scripts/qa/*`, `living-qa.mjs`, `build-joiplay.mjs` | Playwright regressions, static assertions, single-file JoiPlay and two downloadable ZIPs |
+
## Verified baseline and parity status
+
+The full source parity matrix is separate in `FEATURE_PARITY.md`. Static verification here counts 55 maps (50 literal inn/out records plus five calls to the classroom builder), 53 residents, 20 arcade games, six puzzles, fifteen legacy chapter records and five bus lines. These counts are actual definitions, not inflated by documentation claims. Forty-five of the fifty literal maps were printed in the audit tool output; five classroom maps were verified in the preceding source inspection and counted again by the running MAP_IDS array.

A runtime smoke test in Chromium showed title mode, the title UI, 55 MAP_IDS, 53 NPCS and 20 arcade games. It then played 22 consecutive transfers through home, street, library and courtyard. Eleven outdoor transfers completed, the rendered ground pixel had alpha 255, and no page errors were observed. The previously reported outdoor black-screen failure was **not reproduced on this available v17 baseline**. Its historical cause was missing Weather import and stale traffic; the present source imports Weather, clears traffic and checks a rendered frame. That is historical evidence, not a new diagnosis of the older ZIP.

Previously saved test reports are historical results from the supplied workspace, not new tests of the absent upload. This session will record actual tests separately and never mark physical Android/JoiPlay as tested.

## Save schema and compatibility

Legacy keys are `asteria.save.1`, `.2`, `.3`, `.auto`, each with `.bak`; other state includes `asteria.settings`, economy, phone, puzzle and score records. Saves include ver, name/look, map/x/y/dir, f.main/f.sub, bonds/met/talk/keys, score/composure, qh, stats/log/books, npcMem/pc/sec/told, clock/weather, eco/phone/puzzles and savedAt. Source validation supplies safe defaults and rejects bad story counters. Continue splits map painting over frames and proves rendering before unlock. Export/import is Base64, not a network service.

Legacy save loading must remain accessible in the preserved build. Importing an old save's chapter 15 into the reboot would violate the new story. Therefore the reconstruction gets a separate versioned save namespace. It can show that old slots exist without writing or deleting them. Compatibility here means protected legacy progress, not pretending old plot flags are new continuity.

## Bugs and risks found by inspection and test

| ID | Severity | Actual finding | Scope / action |
| --- | --- | --- | --- |
| M0-01 | Major, historical | Outdoor black screen and cars indoors | No reproduction on v17; 22 representative transitions pass. Retain regression and failure tests. |
| M0-02 | Critical, reproduced in next audit test if confirmed | Quiet.begin owns a fading promise and can set quiet mode even if its overlay has been closed by scene cleanup | Narrow session-token/lifecycle repair required before expansion. |
| M0-03 | Major | GardenRun.enter calls Computer.close(true) before E.busy=true and waits on a dialogue while computer scene cleanup can release it | Verify actual order and repair the legacy hook without changing its story. |
| M0-04 | Major | A legacy story flag controls many locations, doors and side quests | New campaign must not reuse that save state. Keep archived runtime isolated. |
| M0-05 | Moderate | Database/event definitions are scattered in closures rather than editable records | Introduce small registries in the new runtime; do not rewrite the old game wholesale. |
| M0-06 | Moderate | No general data-driven conditional event-page and common-event executor | Present but partial RPG Maker parity. New slice will demonstrate an event path. |
| M0-07 | Moderate | Manual restore of a backup currently swaps storage, rather than opening a candidate for review | Preserve keys and add safe candidate-first behavior in the new runtime; report legacy behavior accurately. |
| M0-08 | Moderate | Physical Android memory and codec behavior unmeasured | Document only desktop/emulated input tests; no hardware claim. |
| M0-09 | Minor | Raw v14 report has version 13.0; test reports use historical counts | Documentation mismatch, not evidence of a different executable. |
| M0-10 | Minor | Current release builds both source and runtime into public/dist | Separate release packages for the new work. Preserve old release outside the new ZIP. |
| M0-11 | Minor | Older assets and original films contain retired story references | Preserve as archive/reference; new story must have its own opening/context. |

## Gaps from the full specification

The new active campaign and its required evidence/deduction/consequence paths are absent from v17. Expanded magic schools and noncombat spell interactions, complete tactical combat with companions/statuses, a database-driven event editor, a full quest/evidence journal, explicit historical/alternate timeline state, dimensional travel, late cosmic expedition, more biomes/ecosystems and NG+ are not complete systems in this baseline. Many are explicitly deferred by the v17 tracker. The slice may implement one fully working investigative loop, but cannot be labeled the full World Beyond campaign.

The actual existing engine also has limitations: no native RPG Maker editor workflow, no general plugin API, approximate school routines, and limited region simulation. Existing features should be tested rather than declared perfect.

## Technical recommendation

Retain the custom HTML5 engine and art system. Rebuild the new campaign in a separate namespace and directory, borrowing pure art APIs rather than the old story runtime. This preserves known offline/JoiPlay packaging and old saves. Genuine MZ would be viable for a fresh licensed project and offers superior event/database editing, but would need a new project and physical JoiPlay test before migration. See `ARCHITECTURE.md` for scored, project-specific comparison.

## Baseline tests and first implementation gates

- Original HTML file opened in Chromium and reached the title.
- Runtime definition counts verified by source and running API.
- 22 representative transitions, including rain and outdoor paint, passed without page errors.
- Archive hashes and complete master text recorded.
- M1 gates: reproduce/diagnose remaining lifecycle failures, test repeated transitions and save reload, keep original available, then package. New story implementation follows an inspectable bible and a small playable slice.
