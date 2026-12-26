# World Beyond reconstruction architecture

## Precedence and isolation

The supplied v17 source in this workspace is the baseline. `archive/v17-original/` and its ZIP contain the exact original tree, including the old chapters, messages, portraits, NPCs, computer programs, JoiPlay build and QA. No old runtime file is edited to write the new story. The historical archive recovered from the user's GitHub repository is stored separately and is never a source override.

The application entry `src/App.tsx` will offer the legacy game or the reconstruction. `src/main.tsx` retains the original CSS and adds the World Beyond presentation stylesheet. The existing `src/js/` engine remains the preserved legacy runtime, with narrow P0 repairs. New campaign code lives under `reconstruction/runtime/world-beyond/` and `src/world-beyond/`. The web launcher boots exactly one of the two runtimes, not both at once.

## Runtime contract

World Beyond is a custom Canvas RPG, not RPG Maker MZ. A small tile map/event renderer shares the Asteria pixel font, icon art, portrait generator, buildings and original sound cues. Its map definitions, event database, dialogue, evidence and save schema are new. The vertical slice has one game loop, one active scene owner, bounded input, no remote fetches, and no dependency on React inside the standalone game. The legacy game remains recoverable via a separate download. The new save namespace is `asteria.worldbeyond.save.<slot>` and its `.bak` backup. The old `asteria.save.*`, `asteria.economy.*`, `asteria.phone.*`, `asteria.scores.*` and settings are never written by the new campaign. Existing legacy progress is playable only in the separate legacy build.

## Components and ownership

| Module | Responsibility | State owned | Lifecycle / cleanup |
| --- | --- | --- | --- |
| `src/world-beyond/data.ts` | Original chapter content, cast, record IDs, dialogue and choices | None; immutable definitions | Static, validated by tests |
| `src/world-beyond/save.ts` | Candidate validation, versioned storage and backup | WB save keys only | No write until candidate is valid; failed load cannot replace a slot |
| `src/world-beyond/world.ts` | Grid collision, interactions, spatial movement and transitions | View and active map position | Single RAF, finite actor list, reset held input on scene change |
| `src/world-beyond/campaign.ts` | Evidence, deductions, objectives, consent choices | Investigation in the active WB save | Receipts prevent duplicate reward, flags serialized |
| `src/world-beyond/computer.ts` | School portal, local inbox, documents and record browser | App navigation and read IDs | Close/Esc/back always restores map input |
| `src/world-beyond/ui.ts` | Dialogue, journal, evidence board, save and settings | One modal owner | Each modal has explicit close/back and release |
| `src/world-beyond/app.ts` | Start/continue/new game and shell | Selected campaign and session | Destroy old runtime before mounting the other |

Legacy integration: the old `src/js/core/context.js` supplies pure palette/hash and art APIs; `art_characters.js`, `art_portraits.js`, `art_icons.js` and `font_data.js` are reused. We do not import the old game engine, old chapter scripts, or old save manager into the new campaign. A single source code module graph is bundled for delivery formats, not maintained as two independent implementations.

## Why not migrate to RPG Maker MZ

Actual RPG Maker MZ provides database editors, conditional event pages, common events, switches/variables, save scenes and a plugin manager. It is a legitimate option for a fresh project. In this environment the editor and runtime licenses were not supplied, and physical JoiPlay testing is unavailable. The current Asteria identity and existing functioning systems are already expressed in custom Canvas/JS. Converting immediately would discard the verified runtime and create a new compatibility problem before a single story scene is tested.

Decision: **keep custom HTML5, rebuild its campaign and data in isolation**. Reuse the art, pixel identity and engine techniques rather than transplanting old narrative flags. This is an RPG Maker-style architecture, not an RPG Maker project. The first slice verifies movement/collision, NPC/event dialogue, a local computer record, save/load, and touch-style input. No MZ plugins will be installed or claimed compatible. A later MZ experiment requires a legally supplied editor/runtime and an early physical JoiPlay slice, not direct reuse of MZ plugin scripts.

## Engine comparison, qualitative 1 (weak) to 5 (strong)

| Requirement | Existing engine, repaired | New custom runtime | Genuine MZ project |
| --- | ---: | ---: | ---: |
| Existing save preservation | 5 | 5 with isolated namespace | 2 without migration bridge |
| Android / JoiPlay evidence now | 3 desktop only | 3 desktop only | 1 untested here |
| Offline custom computer/browser | 5 | 5 | 3 requires custom scenes |
| Tile/event editor | 1 procedural maps | 2 data-driven definitions | 5 native editor |
| Custom school/traffic simulation | 5 | 3 bounded slice | 2 custom implementation |
| RPG database/event pages | 2 scattered tables | 3 new registries | 5 native tools |
| Minigames / custom UI | 5 | 2 bounded subset | 3 plugins/custom work |
| Plugin ecosystem | 1 DIY | 1 DIY | 5 MZ-only |
| Asset compatibility with current art | 5 | 5 | 2 requires layout conversion |
| Maintainability and safe reboot | 3 | 5 clear separation | 2 migration risk |

The ratings describe this project's constraints, not the general quality of MZ. No physical device performance score is claimed.

## Deliberate exclusions from the first build

The entire new campaign, full multi-room school reconstruction, comprehensive new side-quest arcs, large tactical combat, dimensions, time travel and cosmic expeditions are later milestones. The master prompt's first-session rule excludes a major rewrite, so the implementation is a clearly labeled development slice with a complete investigation. The baseline remains playable. The audit and story bible are delivered before that slice; further milestones require their acceptance gates, not placeholder menu items.

## Packaging

The player ZIP will have one `ASTERIA_WORLD_BEYOND/` folder, a classic-script `index.html`, JoiPlay config, keyboard documentation, credits and concise README. It will contain neither the legacy runtime nor source archives. The separate editable source ZIP will include both runtimes, the old story archive, audit, story bible, test harnesses and build script. Both playable files are offline. JoiPlay device testing will be reported as unverified until performed on hardware.
