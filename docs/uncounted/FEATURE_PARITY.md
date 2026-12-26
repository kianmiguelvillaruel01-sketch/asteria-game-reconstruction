# v17 feature parity in build 18.0

**Kept**: same behaviour. **Re-themed**: same mechanic, new meaning. **Extended**: more than v17 did. **Archived**: only in the v17 build.
"Tested" means exercised by an automated run of this build. "By source" means the code is unchanged from v17 but was not exercised on its own this session.

| Feature | Where | Status | Evidence |
| --- | --- | --- | --- |
| Animated harbour title | `ui/title_ui.js`, `world/harbour.js` | Kept, new wordmark | Screens at two sizes |
| Opening film | `cinema/*` | **Replaced.** "And One", 27 s, eight shots, canvas only. Pause, seek, mute, skip | Seek and skip tested |
| Old film (MP4) | | Archived | |
| New game, Continue, Load, Exit | `ui/title_ui.js`, `engine.js` | Kept, separate slots | Tested |
| Player name and look | `ui/menus_ui.js` | Kept | Tested |
| Walk, run, tap to move, bicycle | `engine.js` | Kept | Walk and bicycle tested; tap by source |
| Map transfers, frame check, watchdog | `engine.js`, `core/transition.js` | Kept | 24 of 24 |
| 55 maps | `world/map_data.js` | Extended to 56. Notes and names re-themed | Every story target checked for reachability |
| 53 residents | `npc_roster.js` | Extended. New lines, secrets and before/after states | 596 texts read by the test |
| Schedules, awareness, bounded memory | `gameplay/awareness.js` | Kept | Memory tested; rest by source |
| Bus network | `world/bus_network.js` | Kept. Reacts when you are struck off | Tested |
| Traffic, drivers, crossings, signals | `world/traffic.js`, `drivers.js` | Kept | Vehicles present outdoors, none indoors; rest by source |
| Six weathers, four seasons | `world/weather.js` | Kept. Term starts in autumn | Tested |
| Wildlife | `world/critters.js` | Kept. The cat is now called Andone | By source |
| Shops, café, jobs, wallet, gifts, hangouts | `cafe_shops.js` | Kept. New hangout scenes | Shop and hangout tested |
| Bonds, moods, quirks | `npc_traits.js` | Kept | By source |
| Daily errands | `gameplay/errands.js` | Kept | By source |
| 13 secrets, 5 hidden rooms | `gameplay/secrets.js` | Re-themed. The practice bell now opens to the story's knock | Text tested; triggers by source |
| Side stories and dossiers | `story_branches.js` | **Replaced.** Were menu text. Now six cases played in the world, and eight town papers | All six played to the end |
| Student phone | `ui/phone_ui.js` | Kept. New threads, chapter notes, struck-off profile | Opened at three story points |
| Computers: 5 types, 8 apps | `ui/computer_ui.js` | Extended. Three new websites, new mail and files, all changing with the story | 408 app views |
| Little Star Garden | `narrative/stargarden.js` | Re-themed. Code and clues changed | Pages tested; walkable garden by source |
| 20 arcade games, chess with promotion | `arcade_*.js`, `chess.js` | Kept | All 20 open, draw and close; rules by source |
| Six puzzles with hint and skip | `gameplay/puzzles.js` | Two re-themed, one replaced by the knock | All six solved by the test |
| Quiet Hour, all levels | `gameplay/quiet_hour.js` | Kept, repaired, given a meaning | Levels 1, 3 and 5 cleared |
| Night Patrol | `engine.js` | Kept | Starts, leaves the save alone |
| Four entities and their close-ups | `cinema/contact.js` | Kept. Full, Mild and Off still apply | By source |
| Turn-based encounters | `gameplay/ward_trials.js` | Re-themed: Notice, Stand, Repeat, Breathe | Gate encounter won in every full run |
| Three saves, autosave, backups, export and import | `core/save_manager.js` | Kept in a new namespace | Tested, including damaged saves |
| Bug report, debug menu, build mode | `core/report.js`, `ui/menus_ui.js` | Kept. Chapter jump updated | By source |
| 15 old chapters, Second Exposure, old dossiers | | Archived | `archive/`, `releases/WB-M1…zip` |
