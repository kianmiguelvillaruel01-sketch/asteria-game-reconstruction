# World Beyond Development Tracker

## Current build
Asteria International School v17.0 ("The Thirteenth Light"). Offline HTML5/Canvas RPG, React web launcher, single-file JoiPlay pack.

## Current milestone
M0 to M3 delivered. The M4 vertical slice includes four spells, three story encounters and the Chapter 15 ending. A fourth optional encounter now ties the opening film to the postgame.

## Current objective
Keep existing saves and the offline Android workflow compatible. Check on a physical Android/JoiPlay device when one is available.

## v17.0 delivered
- A live canvas title scene with masked water, sweeping lighthouse beams, wind, lanterns and motion controls. No title animation loop runs behind story gameplay.
- The Thirteenth Light: 26 seconds of animation, composed music and sound. Automatic screening, manual replay, pause, sound, seeking, skip and decoder fallback. Film and sound production scripts are in `scripts/film/`.
- Continue now validates input data, yields between painting batches, creates the destination and verifies a frame. A damaged slot can use a backup; interrupted gameplay can be restored without overwriting the slot.
- Fixed all eight computer app layouts and broken settings, browser and garden controls. Old Town Archive has its own terminal. The optional Second Exposure case, a new fourth ward trial against the Pale One, is available after Chapter 15. The photograph and points are awarded once.
- Four entity-specific scares with original audio, a hit pause, optional preview, volume, Full / Mild / Off, glitch and reduced-motion handling. No copied franchise content.

## v16.0 delivered
- Restored the provided v15.1 project from the GitHub archive. Title Exit now stops rendering and audio, with host close or a restartable exit screen. The web download provides separate game and source ZIPs.
- Reconnected car speech to the HUD after the light pass. Propagated real player obstructions to queued drivers and varied the warnings, honks, impatient lines and angry shouts for all seven vehicle kinds.
- Replaced wall-clock bike motion with signed distance travelled. Wheels and pedals stop in place, including at an obstacle.
- Added Moth Maze, Comet Guard and Street Dash (20 games). Chess has a promotion picker, portrait layout and unranked practice position.
- Continued the previous post-credits story counter 57 at the chapel altar. Class 2-B, Bluebell Laundry and the Historical Wing use new illustrated turn-based encounters. Winning the arc grants the Bell Thread; 62 is now free time.
- Added ward practice to the Quiet Hour menu and updated the end-of-chapter journal, chat and chapter card. No new save slots or network services required.

## Earlier milestones (v14 to v15.1)
- M0 audit: inspected real entry point (`src/main.tsx` → `src/js/boot.js` → `Engine.boot`), 55 maps, 53 residents, 36 JS modules, save keys, JoiPlay pack script, and overlay lifecycle. Backed up v13.0 source to `backup/v13.0-src`.
- **Outdoor black-screen root cause fixed**: `map_animations.js` called `Weather.wetness()` without importing `Weather`. Leaving `hm2` for `lane` threw `ReferenceError`, caught by `Engine.load()`, leaving `Traffic.cars` from the previous map active indoors — the reported "cars inside the house". Fixed the import, added `Traffic.init(); Critters.init();` to the recovery path, and added a render proof + transition watchdog (`src/js/core/transition.js`). Evidence: `scripts/qa/repro.mjs` hm2→lane→hm2 = 0 cars in hm2, `err: null`.
- **Scene/overlay lifecycle manager** (`src/js/core/scene.js`): owner IDs, idempotent release, map/save/dialogue/computer cleanup, plus a 10-point in-game self-test. Evidence: `scripts/qa/full.mjs` all 10 PASS.
- **NPC awareness & memory** (`src/js/gameplay/awareness.js`): distance/LOS/hearing, explicit states, bounded 8-event memory, weather gear/shelter blocking, crossing safety, path obstruction lines with cooldowns, follow reactions, thunder/noise reactions, school bell/attendance, timed chatter.
- **Traffic reactions** (`src/js/world/traffic.js`, `art_vehicles.js`): IDM car following, safe gaps, traffic lights, zebra yielding, bus stops, player obstruction → brake → honk → varied driver bubble → queue → resume, weather speed limits, spawn clearance, far-field culling, timeout recovery.
- **Weather reactions** (`src/js/world/weather.js`, `map_animations.js`, `sprites_renderer.js`): smooth rain ramps, wetness and lingering post-rain puddles, wet footsteps, roof vs street ambience, transition toasts, seasonal trees/snow.
- **Functional computers** (`src/js/ui/computer_ui.js`): 5 variants (library, classroom, staff, home, archive), 8 working apps (browser, email, portal, files, calendar, journal, photos, settings), persistent mail read state, notes, fictional files only.
- **Little Star Garden** (`src/js/narrative/stargarden.js`, map `sgar`): original 6-page harmless site with staged anomalies, 3 clues, 4-digit code `1713` with progressive hints, virtual Star Garden area with 3 starflowers, main-world consequences (Tam email, Sable label flag, new photo, library note).
- **Ghost fairness**: encounter director with load/arrival/story/interface grace, cooldown, telegraph, reduced-effects and relaxed-pressure settings.
- **Audio**: ambience mixer with separate volume slider, roof/street/murmur/classhum/fan/hum layers, defensive non-finite guards.

## Unverified
- Actual JoiPlay on a physical Android device and the device's local speech voices. The pack was parsed as ES2016 and tested in desktop Chromium and touch emulation instead.

## Active tasks
No blocking story or packaging tasks. See TEST_REPORT.md for verification scope.

## Blocked tasks
Physical device testing requires Android + JoiPlay. In particular the host's movie decoder, sound output and frame times on low-memory handsets remain unverified.

## Known bugs
Hosts may deny window.close() and local English speech may not be installed. Both have offline fallbacks.

## Tests performed
- `node scripts/living-qa.mjs` — static syntax, cross-reference, offline checks.
- `node scripts/qa/repro.mjs` — outdoor black-screen regression.
- `node scripts/qa/full.mjs` — lifecycle, transitions, all 8 apps, garden chain, traffic, awareness, saves, ghost guards.
- `node scripts/qa/traf.mjs` — driver obstruction, honk, driver line, queue, no overlap.
- `node scripts/qa/maps.mjs` — 55 maps, doorways, arrivals, spots, notes, route graph.
- `node scripts/qa/story.mjs`: 15 chapters through free time and the Bell Thread reward.
- `node scripts/qa/roads.mjs`: queue behavior, visible speech, driver types, recovery and stationary bike pixels.
- `node scripts/qa/arcade16.mjs`: all cabinets, new arcade rounds and promotion rules.
- `node scripts/qa/session16.mjs`: previous saves, retreat and retry, speech stub, exit, restart and carry-over.
- `node scripts/qa/package16.mjs`: single-file ES2016 build, old API fallbacks and blocked gamepad access.
- `node scripts/qa/cinema17.mjs`: animation, startup film, playback controls and replay.
- `node scripts/qa/computer17.mjs`: centered apps, keypad and guestbook, postgame battle and rewards.
- `node scripts/qa/contact17.mjs`: scare modes, audio source starts, damage and retry.
- `node scripts/qa/resume17.mjs`: real Continue, recovery slot and failed render rollback.

## Next milestone
Collect physical-device feedback before expanding the story. Preserve the current free-time transition and already earned rewards when adding later chapters.

## Save compatibility
Existing `asteria.save.1/2/3/auto` and `.bak` keys preserved; new fields (`npcMem`, `pc`, `err`, `sec`, `told`) receive safe defaults on load. Settings `amb` and `ghostFreq` default to 0.8 and `standard`.

## Release artifacts
- dist/index.html = Asteria_Rebuilt_joiplay/index.html (identical, one game)
- Asteria_Rebuilt_joiplay.zip (JoiPlay package of the same game)
- public/asteria_international_school_rpg.zip (editable sources, build and QA scripts)

## Release artifacts (detail)
`dist/index.html` (single-file web build), `Asteria_Rebuilt_joiplay/index.html`, `Asteria_Rebuilt_joiplay.zip` (in-game download).

## Deferred features
Beyond the four ward trials: expanded spell systems, dimensional travel, time travel, space exploration, extra biomes and NG+ remain longer-term ideas.

## Next development session
Run `npm run build`, then `node scripts/build-joiplay.mjs` last. The packer writes the single-file game and both web downloads without embedding another copy. Repeat the release checks after changes.
