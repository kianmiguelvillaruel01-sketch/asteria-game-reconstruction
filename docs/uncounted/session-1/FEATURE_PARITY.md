# Verified v17 feature-parity matrix

Statuses: VERIFIED = inspected in source and exercised by a stated runtime or recorded regression; IMPLEMENTED = source exists, behavior not fully exercised here; PARTIAL = limited implementation; ARCHIVED = old continuity preserved outside reboot; MISSING = not present as required. A previous report is labeled prior evidence, not this session's test.

| Feature | v17 source | Current behavior | Save fields | Evidence / test | World Beyond status |
| --- | --- | --- | --- | --- | --- |
| Animated harbor, beam, wind, lanterns | ui/title_motion.js; world/harbour.js; ui/title_ui.js | Canvas scene, visibility/covered pause, reduced motion and saver | settings.harbour, particles, gfx | source; prior v17 cinema test | Art reusable; new campaign context |
| Opening film | cinema/opening.js, sequence.js; assets/opening.mp4 | 26s/8 scenes, first/enroll/manual/always, pause/mute/seek/skip/fallback | opening seen key, settings.opening | source and baseline title opens | Old narrative film archived; new slice opening authored |
| New/Continue/Load/Exit/Options | ui/title_ui.js; ui/menus_ui.js; gameplay/engine.js | Complete legacy flow, staged candidate load and browser-safe exit | save slots and .bak | source; baseline title and previous regressions | New isolated flow required |
| Name/appearance | ui/menus_ui.js; world/art_characters.js, art_portraits.js | Create/customize player and portrait | name, look | inspected; previous protagonist test | Preserve art API and identity |
| Movement/run/tap/bike | gameplay/engine.js; core/input_controller.js | Grid movement, running, tap paths, outdoor bike animation | map/x/y/dir; settings.runLock/tapMove | source; previous road/bike tests | New runtime demonstrates walk and tap; remaining parity later |
| Modal/dialogue/focus cleanup | ui/ui_kit.js, message_window.js; core/scene.js | Owned overlays, keyboard/pad/touch focus | transient | source; prior full regression | New single-owner UI; legacy preserved |
| Safe staged Continue | gameplay/engine.js; core/restore.js; ui/load_screen.js | Candidate validation, tiled preparation, backup choice and rollback | slots and satellite state | inspected and prior resume17 pass | Separate new save validation; never import old chapter |
| Map transition watchdog | core/transition.js; engine.load/goto | render proof, timeout recovery, traffic reset | checkpoint transient | 22 transfers / 11 outdoors passed this session | New bounded map transitions; regression required |
| World maps | world/map_data.js | 55 actual IDs; 50 base literal maps plus five classrooms | map | source counts and runtime 55 | Reuse selected school/town locations; not full reconstruction |
| Residents | narrative/npc_roster.js, npc_traits.js | 53 named records, appearance/schedules/lines | bond/met/talk/npcMem | runtime 53 and source | Focused core cast in slice; remaining routines later |
| Five bus lines | world/bus_network.js; phone transit | School, Harbour, Old, Saltmarsh, Civic | stats.rides; keys.pass | source actual five lines; ride not exhaustively run | Preserve network; new narrative use later |
| Traffic | world/traffic.js, drivers.js, art_vehicles.js | Seven kinds, following/braking/lights, queue speech and voices | settings.traffic/strongLanguage/driverVoices | prior roads test, source | Capability preserved in archive, not fully migrated in slice |
| Seasons/weather | world/weather.js, map_animations.js | Forecast and overrides, wetness, seasonal trees, six main weather states | clock.season/weather/weatherUntil, settings.weather | source; prior full and repro tests | Reusable effects; bounded slice ambience |
| Wildlife | world/critters.js | Local cats/dog/birds, schedules and safe initialization | transient | source, not full new device test | Preserved legacy; new ecosystem expansion deferred |
| Awareness/schedules/memory | gameplay/awareness.js; engine.npcTick | LOS/hearing, bounded event memory and schedule transitions | npcMem, bond/met | source and prior full test | New witness memory in slice; broader system preserved |
| School bell/attendance | core/asteria_time.js; awareness.bell | Slot schedules, announcements, attendance reactions | clock, npcMem | source | Core premise of new story; actual attendance evidence in slice |
| Bonds/gifts/habits/secrets | narrative/npc_roster.js; engine.talk/giftMenu; gameplay/secrets.js | 53 residents, tastes/ranks/secrets, thirteen discoveries | bond/met/talk/told/sec | source and previous tests | No legacy bonds imported; new relationships authored |
| Shops/jobs/errands | gameplay/cafe_shops.js, errands.js; ui/menus_ui.js | wallet, jobs, cafes, daily errands, noticeboards | eco, err | source; not all jobs rerun here | Preserve archive; selected daily interactions in slice |
| Legacy chapters | narrative/story_chapters.js, story_messages.js | 15 chapter records, 74 S definitions, free time at 62 | f.main/f.sub | source; prior 73-beat test | ARCHIVED, not appended |
| Branches/dossiers | narrative/story_branches.js, library_books.js | Branch list and lore dossier readers | books, story flags | source counts/records, not all branches rerun | Legacy reference; new clue system distinct |
| Phone | ui/phone_ui.js | chat, arcade, puzzles, transit, library, profile, backup | phone and related keys | source; prior UI checks | New notebook/journal in slice; complete migration later |
| Five computers/eight apps | ui/computer_ui.js, computer_data.js | library/classroom/staff/home/archive; browser/mail/portal/files/calendar/journal/photos/settings | pc, settings | source; prior computer17 tests | New local school portal, inbox and record browser in slice |
| Little Star Garden | narrative/stargarden.js | six pages, 3 clues, code 1713, virtual garden and consequences | pc.garden, f.sgar | source and prior full/garden tests | Original digital reference; not new canon |
| Arcade | arcade_games.js, chess.js, moth_maze.js, arcade_classics.js | twenty cabinets; levels/lives/records; four chess promotions | scores and arcade settings | runtime 20; prior arcade16 | Preserved legacy; future migration |
| Story puzzles | gameplay/puzzles.js | six records, hint/skip support | puzzles | source six | New record comparison puzzle in slice |
| Quiet Hour / Night Patrol | gameplay/quiet_hour.js | Procedural stealth, several progressive levels and practice; custom name/look | qh, quiet score | source, not all generated levels retested | Preserve capability, new threat meaning later |
| Entities/scares | cinema/contact.js; quiet_hour.caught | Hollow, Listener, Pale One, Bell Warden; four ward mechanics; intensity controls | settings.scare/scream/glitch | source; prior contact17 | New atmosphere first; full combat later |
| Second Exposure / Bell Thread | ward_trials.js; story_chapters.js | Optional fourth trial and old campaign reward | f.exposure, key.thread, f.ward | source; prior computer/session tests | ARCHIVED old continuity; mechanics reference |
| Multi-dimensional travel / time / space / biomes | none as complete systems | Deferred roadmap, not fully implemented in v17 | no dedicated timeline/dimension schema | source and v17 tracker | MISSING, later M6–M8; no fake menu |
| RPG event/database system | scattered tables and closures | Tile maps and event-specific code; no general common-event pages | mixed flags | source | New bounded registries/event path; not full MZ parity |
| New The Uncounted campaign | none in v17 | Required reboot not present | none | source inspected | AUTHORED and playable first investigation in new directory |

## Mandatory capability checklist

| Capability | Available in v17 | Preservation plan / acceptance |
| --- | --- | --- |
| Scene ownership and idempotent cleanup | Yes | Keep archived engine; new UI must release input on every exit |
| Transition render proof and watchdog | Yes | Test successful indoors/outdoors and recoverable failure |
| Safe Continue and backups | Yes, candidate-first | Keep old keys; new keys separate and backup-protected |
| Single authoritative runtime | Yes per build | One source graph per build, two delivery formats |
| Offline JoiPlay | Implemented; device unverified | Classic-script ES2016; exact single-folder ZIP |
| Working computer apps | Yes, all eight | Preserve old; new record apps must actually open, close and save |
| Fiction-only browser | Yes | No real account, browsing or OS access |
| New main story | No | Story Bible first, complete investigation loop in new campaign |
| Meaningful evidence, deduction and consent | Partial old quest logic | New ledger, multiple sources, two consequences and recovery |
| Android physical verification | No | Explicit limitation in every report |

Full parity is not asserted. The release is an audited preservation baseline plus a new campaign development slice, with deferred work recorded by milestone.
