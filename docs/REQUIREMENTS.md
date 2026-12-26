# Master prompt checklist (v21.0)

Checked against the specification and the running game. "Partly" says what is missing.

| Specification | State | Where |
| --- | --- | --- |
| Keep v17 systems, assets, saves | Done | `src/js`, tests `upgrade`, `parity` notes in docs/uncounted |
| 4. Outdoor black screen, watchdog | Not reproducible; regression test kept | `stability.mjs` |
| 5. One-folder ZIP, offline | Done. The game makes the ZIP itself | `src/download.js` |
| 6. World planning | Partly: new areas are planned and joined up. Existing v17 town maps were kept as they were because they passed validation | `beyond/maps*.js` |
| 6. Science lab, computer lab, faculty room | Done | `maps2.js` |
| 7. Map validation at each story state | Done: 71 maps, 11 states | `validate.mjs` |
| 7. Debug overlay | Done (Settings > Debug > Map overlay) | `sprites_renderer.js` |
| 8. NPC awareness, schedules, memory, traffic | Kept from v17 | |
| 9. Weather, time | Kept. Tides and mountain wind added | `places.js`, `field.js` |
| 10. Computers and local web | Done, follows the story to the end | `computer_data.js` |
| 11. Story | Original kept and continued to Chapter 21, as you asked later. The separate reboot is under its own link | |
| 12. Combat, companions, bosses, items, defeat | Done | `beyond/battle.js` |
| 13. Magic: schools, cost, cooldown, limits, how it is learned, non-combat uses | Done: 5 field arts, 27 places | `beyond/magic.js` |
| 14. Dimension, portals with return routes | Done: the Remainder, the Between | |
| 15. Time travel, object left in the past, lasting consequence | Done: Harbour 1988 | |
| 16. Space with a choice of destination | Done: High Dark, Glass Garden | |
| 17. Forest, wetland, coast, mountain, cave, alien | Done, 17 animals, 10 catches | |
| 19. Bus, train, bicycle, boat, portals | Done | |
| 20. Inventory, quest log, crafting, progression | Done: 13 quests, 5 recipes | |
| 21. Companion opinions | Done for nearly every new place | `company.js` |
| 22. Horror lifecycle and settings | Kept from v17 | |
| 23. Music by place | Done, 7 new tunes | `audio_engine.js` |
| 24. Android and JoiPlay | **Not verified.** Phone size and touch are emulated only | |
| 25. Save versioning and recovery | Done | `upgrade.mjs` |
| RPG Maker assets and plugins | Reviewed, none used | docs/uncounted/PROJECT_AUDIT.md |
| Visual event editor | Not made. Places and quests are plain data instead | `places.js` |
| Restrooms, dormitories, more planets | Not made | |
