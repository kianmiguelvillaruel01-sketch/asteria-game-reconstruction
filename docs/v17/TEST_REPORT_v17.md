# Asteria International School: v17.0

Release: The Thirteenth Light. Tested in Chromium with Playwright, including a simulated touch phone. These are functional and visual checks, not a certification of performance on every device.

## Release checks

| Area | Result | What was checked |
| --- | --- | --- |
| Build | PASS | TypeScript, `npm run build`, syntax of game and production scripts, 54 static checks, ES2016 parse of the classic script. |
| Harbor | PASS | `cinema17.mjs` measured changed pixels on the water, beacon, branches and scarf. With motion off, the same samples stayed unchanged. Title bounds were checked at 10 viewport sizes, including 320x568 and 800x360. |
| Opening film | PASS | MP4 decoded at 1152x648, 24 fps, 26 seconds, stereo AAC. Auto-start, first enrollment, pause, sound, seeking, skip, credits, manual replay and handoff to the title or game. |
| Fallback | PASS | Forced an audible-autoplay denial and restored sound by tapping the speaker. Forced a video decoder rejection and checked that the animated Canvas alternative could play and exit. |
| Save loading | PASS | `resume17.mjs` loaded an outdoor save through Continue. Real terrain and prop progress, blocked input during transition, preserved position, subsequent movement, backup offered for invalid data, removed-map fallback, and rollback after a deliberately failed first frame. |
| Computer | PASS | `computer17.mjs` opened the home PC by interaction. All eight app workspaces were centered and had no horizontal overflow at 800x360, 360x740 and 1280x720. Checked readable setting values, volume and intensity changes, notes, read mail, browser navigation, guestbook, clues and the actual four lock buttons. |
| Second Exposure | PASS | Played the archive encounter, confirmed the new photo, the one-time score and the persisted flag. Reopening the file did not award duplicate points. The main story counter remained at free time. |
| Quiet Hour | PASS | `contact17.mjs` checked distinct masks and WAV source starts, mute and reduced motion. In patrol, forced actual entity contact in Full, Mild and Off, checked the game timer was paused during the overlay, then a fatal contact and a playable retry. |
| Story | PASS | `story.mjs` completed 73 beats and 15 chapters. Progress 100%, Bell Thread awarded, free time at 62, no logged runtime errors. The harness accelerates dialogue and assists with routes, minigames and Quiet Hour objectives. |
| Regression | PASS | `maps.mjs`, `full.mjs`, `roads.mjs`, `arcade16.mjs`, `session16.mjs`, `package16.mjs` and `packtest.mjs`: 55 maps, 53 residents, garden traversal, inventory/save carry-over, arcade, chess, queues, bike, simulated legacy input and night movement. |
| Packaging | PASS | Browser and standalone game HTML compared equal. Both ZIPs passed integrity checks. Tested all three hosted downloads and compared them to the actual game archive, editable archive and MP4. |

## Limits and outstanding work

- No physical Android/JoiPlay hardware was available. Actual device audio, video acceleration, frame rate and memory limits are unverified. Startup playback may be muted by the browser. Unsupported H.264 decoders use the live animation and music-box score.
- The loader splits work and checks for specific failures. It cannot promise zero lag or repair every damaged or incompatible save. Back up your slots before replacing an installation.
- All four attacks were exercised in preview. The collision and retry sequence was exercised against the level-one Hollow. The tests do not measure subjective scare intensity or speaker quality.
- Larger world expansions, additional spells and NG+ remain roadmap items, not promised content in this release. See `WORLD_BEYOND_MILESTONES.md`.

# Earlier Report: v16.0

Test environment: Chromium via Playwright, keyboard and mobile touch emulation. The browser and classic-script builds were tested in this workspace. Physical Android/JoiPlay and the quality of a device's spoken voices were **not** tested.

| Test | Result | Scope |
| --- | --- | --- |
| `scripts/living-qa.mjs` | PASS | 54 checks including syntax, scene ownership, offline references, save fallbacks, computers and the garden. |
| `scripts/qa/story.mjs` | PASS | 73 story beats across 15 chapters. Reached main 62, 100% story progress, Bell Thread awarded, empty error log. Uses accelerated dialogue and assisted movement between interactions. |
| `scripts/qa/maps.mjs` | PASS | 55 maps, 53 residents, reachable objectives; Civic Line access to the Historical Wing. |
| `scripts/qa/roads.mjs` | PASS | Measured braking, paint of speech bubbles, escalating lead and queue speech for all seven types, clean mode, clearance and indoor reset. Minimum gap in the fixture: 16 px. Red light, kerb and NPC stops did not set off player-directed shouts. |
| `scripts/qa/roads.mjs` | PASS | V mounts and dismounts. Wheel travel changes while riding; two parked bicycle paint samples are byte-identical. |
| `scripts/qa/arcade16.mjs` | PASS | All 20 cabinets opened, rendered, ran frames and returned. Tested new-game level progression, scores, lives, collisions and 40 connected maze layouts. |
| Chess | PASS | Legal opening node counts 20, 400, 8902. Normal-game capture promotion, cancel without committing, four straight promotions in practice, black variants, AI reply, no practice score writes. |
| `scripts/qa/session16.mjs` | PASS | Pre-update save at 57, all four spells, retreat without progress, defeat and retry, exit and restart, Bell Thread carried into Night Patrol. Speech stub selected local English and obeyed mute. |
| UI checks | PASS | Title, exit prompt, character creation, game ZIP and source downloads, fullscreen, mute, portrait chess, outdoor touch bicycle and phone arcade. Script-opened window closed. A regular hosted tab entered a silent stopped state and restarted. |
| `scripts/qa/full.mjs` | PASS | Snapshot regression for computer apps, Little Star Garden, overlays, transitions, weather and ghost guards. |
| `scripts/qa/package16.mjs` | PASS | Web and standalone copies compared equal. Classic script parsed as ES2016 without module tags or remote references. Simulated missing pointer and JS helpers, denied gamepad polling, keyboard navigation and touch promotion. |
| Release downloads | PASS | Downloaded both ZIPs through the hosted game and matched them to the published files. Both passed ZIP integrity checks. Installing dependencies and rebuilding from the source ZIP reproduced the identical game HTML. |
| Live street check | PASS | Walked out of the starting room in Chapter 1, stepped into the road, observed a five-vehicle jam and all three speech stages, then returned to the pavement. No blocked cars or active speaker remained. |

The earlier test notes below are retained for project history, not as a substitute for Android device verification.

# Earlier Report: v14.0

Method: headless Chromium via Playwright (`scripts/qa/*.mjs`) on `dist/index.html` loaded from `file://`, plus `node --check` on every JS file and `scripts/living-qa.mjs` static checks. Physics device: **NOT TESTED** (no Android/JoiPlay available here).

| Area | Test | Result | Notes |
|---|---|---|---|
| A | Fresh launch reaches title | PASS | `boot { boot: true, ui: ['title'] }` |
| A | New game + intro | PASS | hm2 loaded, no stuck message |
| A | Repeated indoor/outdoor transitions (day, night, rain, after save) | PASS | `scripts/qa/repro.mjs`, `full.mjs` TRANS 8/8 |
| A | Cars absent from indoor maps | PASS | hm2: `cars:0, roads:false, actors:0` |
| A | Stuck portrait/illustration/overlay cleanup | PASS | Self-test 10/10 PASS |
| A | No fatal JS errors | PASS | `errorLog: null`, `NO ERRORS` |
| B | Nearby NPC hears/perceives event | PASS | `AWARE near:2, omni:0` |
| B | Distant NPC does not claim to witness | PASS | `omni:0` |
| B | NPC umbrella/shelter gear | PASS | `gear: umbrella` for Bea |
| B | Bounded memory survives save/load | PASS | `mem:2, events:2`, `SAVE mem:true` |
| C | Vehicle slows and stops for player | PASS | `st:'stopped'` |
| C | Driver honks + contextual line | PASS | `honk:true`, `"Oh! Sorry — I mean, please move!"` |
| C | Following traffic queues without overlap | PASS | `maxQ:5`, `minGap:16px` |
| C | Speed reduced in rain/storm | PASS | `limit:3.96` (clear 4.6) |
| C | Traffic lights / crossings / bus stops | PASS | `st:'light'`, `'bus-stop'` observed |
| D | Rain outdoors, none indoors | PASS | hm2 `wet:false`, lane `wet:true` |
| D | Puddles and wetness fade | PASS | `wet:0.88`, Weather.tick decay |
| D | Indoor rain roof ambience | PASS | `AudioEngine.scene` mixer |
| D | Transition toasts | PASS | "It starts to rain." / "The rain eases off." |
| E | Computer desktop opens/closes | PASS | `['computer','lib',8]`; close leaves 0 layers |
| E | All 8 apps have real behavior | PASS | browser/mail/portal/files/calendar/journal/photos/settings |
| E | Mail read state persists | PASS | `pc.mail` in save string |
| E | Files are fictional only | PASS | static + runtime check |
| F | Little Star Garden offline pages | PASS | 6 pages + archive |
| F | Anomalies and 3 clues | PASS | `stage:3, clues:[planted,october,thirteen], journal:3` |
| F | Code 1713 + hints | PASS | `CODE true`, 4-digit keypad |
| F | Virtual Star Garden playable + exit | PASS | `sgar` entered, 3 starflowers lit, returned |
| F | Main-world consequences | PASS | `s.f.sgar = 1`, Tam email, Sable label, new photo |
| F | Mid-puzzle exit does not softlock | PASS | state saved in `s.pc.garden` |
| G | Ghost grace / cooldown / UI guard | PASS | `{blocked:'grace', cool:'cooldown', ui:'busy'}` |
| G | Reduced effects / relaxed pressure settings | PASS | `Settings.scare`, `Settings.ghostFreq` |
| G | Physical Android/JoiPlay device run | NOT TESTED | Environment lacks Android/JoiPlay |
| H | 55 maps, 53 residents, doorway audit | PASS | `scripts/qa/maps.mjs`, 0 real errors |
| H | All 14 chapters + 7 Quiet Hour levels | PASS | `STORY log:[], main:57` |
| H | ES2016 parse of JoiPlay pack, no network | PASS | `scripts/living-qa.mjs` |

## Fixed during this session
1. Missing `Weather` import in `map_animations.js` (outdoor black screen + indoor cars).
2. Traffic/critters not reset on failed map transition.
3. `Garden.g()` calling a non-existent `Engine.pc()`.
4. Missing `Score`/`Chat` imports in `stargarden.js` (garden ending never fired).
5. `Scene.selfTest()` awaiting an unresolved dialogue promise.
6. Non-finite audio parameters guarded.
7. `propAt` / exact spawn placement for tall props such as computers.
8. Duplicate `journal` method key in `Computer`.

## Real-gameplay regression (v15.0)
Driven with real keyboard input (not console calls) in headless Chromium, on BOTH
the web build (dist/index.html) and the classic JoiPlay build
(Asteria_Rebuilt_joiplay/index.html):
- New game → walk out the front door → street shows traffic (6–10 cars).
- Walk around the street → walk back inside → traffic is 0, zero render actors.
- Night Patrol → advance the intro → walk freely (Quiet Hour previously froze
  because entity think() crashed on an undefined variable).
Results: PASS with zero runtime errors (`scripts/qa/repro2.mjs`, `scripts/qa/packtest.mjs`).
Physical Android + JoiPlay still NOT TESTED (no device in this environment).

## v15.1 verification
- dist/index.html and Asteria_Rebuilt_joiplay/index.html are byte-identical (cmp).
- Classic build parses as ES2016; 0 module tags, 0 remote refs, no modern CSS layout.
- Real-key gameplay on the unified build: hm2 -> lane (traffic appears) -> hm2
  (traffic 0) -> Night Patrol level 1 (custom protagonist, lanterns lit, ten tiles
  walked across the level, level finished). Zero runtime errors.
- Protagonist carry-over: "Mika" / "Kestrel" created in the main story appear in
  Night Patrol with the same name and look, sourced from SaveManager.latest().
