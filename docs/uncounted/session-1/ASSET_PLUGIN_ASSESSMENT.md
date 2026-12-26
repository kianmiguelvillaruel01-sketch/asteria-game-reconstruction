# Asset, engine and plugin assessment

Research performed on 24 December 2026. No plugin was installed and no third-party game assets were copied into the runtime. The original v17 assets remain the source of Asteria's art identity.

## Existing asset provenance

`ASSET_CREDITS.txt` describes procedural character/portrait/tile/prop/vehicle art, Asteria Pixel, synthesized music/SFX, supplied event illustrations, and SIL OFL 1.1 local font packages. Those supplied project assets are reused under the user's preservation/reconstruction request. Their original authorship is attributed, not claimed as independently authored in this update. The source retains font license files and ASSET_CREDITS. New reconstruction narrative code and UI will be original, using the project's established art APIs.

## Genuine RPG Maker MZ versus this engine

Official product/trial documentation was reviewed at https://www.rpgmakerweb.com/products/rpg-maker-mz and https://www.rpgmakerweb.com/downloads. MZ's native map editor, character generator, database, event pages, switches, common events, menu/battle systems and plugin manager are real advantages. A limited trial or a licensed editor/runtime would be required for a genuine MZ project. None was supplied in this session. Trial availability is not a perpetual license, and official sample-game assets are not automatically free to reuse.

The official terms at https://rpgmakerofficial.com/en/support/rule/ (updated 22 June 2026) allow eligible users to use materials included in licensed products in other tools, subject to their conditions. They restrict redistribution of some materials, require notices for games made in Maker, and expressly prohibit secondary use of certain sample-game material. Dragon Knight, ARPG, SRPG Gear and Sounds of Harmony appear in official free-content listings; their current individual download terms must be checked before adopting them. They were researched as candidates, not downloaded or included.

Recommendation: keep the existing custom engine for this reconstruction's first playable slice. Its offline, Canvas and JoiPlay delivery path is already present, whereas an MZ migration would require a licensed editor/runtime, data conversion and physical Android testing. New data registries and event functions can reproduce useful Maker-style organization without pretending to be MZ. See ARCHITECTURE.md for the detailed scoring.

## Individual itch.io candidates and permissions

| Candidate / source | Verified license or term | Fit and redistribution decision |
| --- | --- | --- |
| Fantasy Forest RPG Maker Tileset, Haydeos — https://haydeos.itch.io/fantasy-forest-rpg-maker-tileset | Commercial/noncommercial, modification and engine-agnostic use allowed; creator forbids standalone redistribution/resale. 48x48, disclosed AI-assisted workflow | Game embedding appears permitted, but no standalone art in source ZIP. Current school/town needs do not require it; not adopted. |
| PixelTiles 16x16, AthbiStudio — https://athbistudio.itch.io/pixeltiles-16x16-cozy-forest-village-tileset | Free personal/commercial use per devlog, standalone redistribution prohibited. 16x16, AI-assisted | Perspective/scale differ from supplied 32px world. Suitable only for a matching project. Not adopted. |
| CGMZ / Casper Gaming — https://casper-gaming.itch.io/cgmz; village maps https://casper-gaming.itch.io/village-maps-mz | Product/devlog materials describe MZ tools; village map tiles explicitly require a legally owned MZ copy | Genuine MZ required. Not compatible with this custom runtime. Do not extract RTP tiles from the sample maps. |
| TF TallSpriteMZ, tobishima — https://tobishima.itch.io/tf-tallspritemz | Maker-series use only, legally owned MZ; credit Tonbi@Tobishima-Factory and Gotcha Gotcha Games/Yoji Ojima 2020 | Cannot be imported into this custom runtime under the stated terms. Rejected. |
| Modern+ Study Time 32x32, Kauzz — https://kauzz.itch.io/modern-study-time-32x32 | Paid, $9.90 at research time; commercial/other engines permitted, no separate tile redistribution | No payment authorized or made. No asset copied. Original school art remains coherent. |
| KR Urban Modern Interiors, Kokoro Reflections — https://kokororeflections.itch.io/kr-urban-modern-interiors-for-rpgs | Paid urban tile set, commercial game use permitted subject to individual terms | Not free and not acquired. No content copied. |

The search results included paid packs; they were used only to determine that they do not meet the free-asset requirement. Platform filters are not licenses. No unknown ZIP was imported. The new runtime therefore adds **zero external art packs** and requires no new attribution beyond the preserved project credits. Future art additions must satisfy embedding as well as game use; a separate editable source archive must not become an asset redistribution package.

## Plugin candidates inspected

| Candidate | License and evidence | Decision |
| --- | --- | --- |
| Open MZ Core — https://open-mz.itch.io/rpg-maker-mz-core-plugin | Individual page describes Unlicense/public domain, commercial use and modification; required above dependent Open MZ plugins | Good candidate for a genuine MZ project only. No MZ installed, so not installed here. |
| MinhForge 50 MZ plugins — https://minhforge.itch.io/rpg-maker-plugins | Individual page states MIT, commercial use, no required core, tested MZ 1.1.1/1.9.0. Plugins supply event-command utilities, not the demonstration menus/sample assets | Suitable MZ event-state/inventory/objective candidates. Not compatible with the current custom engine; not installed. |
| Gabe MZ — https://comuns-rpgmaker.github.io/GabeMZ/ | Creator says free and Zlib for commercial/noncommercial games; license link supplied | MZ only; individual plugin README, order and engine version still required before use. Not installed. |
| Mobile Touch Adapter MZ — https://rpg-maker-plugins.itch.io/mobiletouch-adapter | Product states commercial use per its readme, MZ only, phone D-pad/A/B/run and screen fit | Informative DIY touch reference. Not installed and no code copied. Current runtime already has pointer/keyboard/pad handling. |
| VisuStella — https://visustellamz.itch.io/credits-page and product pages | Paid products with individual terms; free core offerings do not imply a free complete library | No purchase or import. DIY UI/credits avoids dependency conflicts. |

## DIY alternatives selected

- Tile and actor rendering: existing project Canvas routines, reused through a clear API.
- Map/event organization: new static map registries and bounded interaction functions.
- Dialogue/choices/focus: a single owned dialog manager in the new runtime.
- Journal, inventory/evidence and record comparison: small typed modules with versioned save fields.
- Computer/browser/mail: local fictional documents and original HTML/CSS UI, no network calls.
- Touch: existing pointer-friendly patterns; keyboard and simulated touch tested, real JoiPlay remains unverified.
- Audio: existing synthesized cue design, not new borrowed recordings. New quiet ambience can use bounded Web Audio synthesis.
- Horror: an ordinary contradiction and optional empty-place presentation rather than an automatic scare plugin.

No incompatibility, asset theft, unlicensed redistribution or engine migration is needed to produce the first playable slice. The old runtime and its credits remain recoverable.
