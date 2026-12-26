// Release notes shown in game, plus a small error log so problems on a phone can be copied and reported.
import { Store } from './save_manager.js';
export const VERSION = '21.0';
export const NOTES = [
  [VERSION, 'Small Magic', [
    ['Field arts', ['Magic for outside of fights: Spark, Name, Echo, Hold and Mend. Twenty-seven places around Halden have something that would like some help. Press C, or the ✦ button, beside a coloured glimmer.']],
    ['New places', ['Stormcrow Ridge and its bothy. Saltglass Cove, where the tide opens a road of sand. The Between, which joins everywhere up. The Glass Garden, a very long way off. And at school: a laboratory, a computer room and a staff room.']],
    ['Getting about', ['Standing doors after Chapter 18, a boat from Harbour Row, and a choice of where to point the telescope after the ending.']],
    ['Making things', ['Five materials that grow back every day, five recipes, two workbenches. Flares, salves and tonics work in fights.']],
    ['Seven new tunes', ['For the marsh, the Ridge, the cove, the Between, the Glass Garden, fights and bosses. They are in the Music Box at home as well.']],
    ['Five new quests', ['Sister Claire, Caz, Silas, Mei-Ling, and somebody who waved first.']],
    ['Kept up to date', ['Computers, email, photos, local websites, library books, dossiers and errands now follow the story all the way to Chapter 21.']],
  ]],
  ['20.0', 'World Beyond', [
    ['Chapters 17 to 21', ['Marit has seen a second light, out past the marsh. Finished Chapter 16? Load your save and go up to the school roof.', 'Five new places: the Saltmarsh Flats, the Remainder, a house that is not listed, Harbour Row in April 1988, and the High Dark.']],
    ['Encounters', ['A full turn-based battle system with a party of three, four friends who can join you, eighteen skills, eight kinds of foe with their own habits, and three bosses. You can always see what is coming. Experience, levels and lamp oil upgrades.']],
    ['Quest Log, Party and Field Guide', ['Eight new quests, thirteen animals to watch, and notes on everything in the fog. All in the menu.']],
    ['Greywater Woods', ['East of Riverside Park, from Chapter 2 on. A forest, a cave with something at the back of it, and a waterfall.']],
    ['Fishing', ['Ask Old Piet. Ten things to catch, and Chef Couto will cook them.']],
    ['Charms and company', ['Six charms to find. Carry two. Your friends have something to say in every new place: Menu > Party > Talk.']],
    ['New Game Plus', ['After Chapter 21. Keep your level, skills, secrets and money. The fog is stronger.']],
    ['Still open', ['Not yet tested on a physical Android phone or inside JoiPlay.']],
  ]],
  ['19.0', 'Save Me a Seat', [
    ['The original is back', ['Everything from v17 is here again: the story, the film, the title, the maps, the arcade, the computers and your saves.']],
    ['Chapter 16', ['The story goes on. Finished the game already? Load your save and go to Lost & Found. Elin Marsh joins the residents afterwards.']],
    ['Repairs', ['Leaving a Quiet Hour while it was fading in could lock or crash the game. Leaving during dialogue caused an error. An evening scene could skip a whole day. The date now moves on after a Quiet Hour.']],
    ['The Uncounted', ['The separate story from the last update is still here, behind its own link on the title screen, with its own saves. It never touches these.']],
    ['Still open', ['Not yet tested on a physical Android phone or inside JoiPlay.']],
  ]],
  ['17.0', 'The Thirteenth Light', [
    ['Halden at dusk', ['The sea, lighthouse, blossoms and scarf move in the wind. You can turn off Animated harbor in Settings.', 'On first launch, leave the title untouched for nine seconds or enroll a student to see the 26-second opening. Opening Film replays it. Confirm or Back skips.']],
    ['Continue', ['The game checks your save, builds the map in small steps and tests the first frame before handing back control. If the save fails to open you can try a previous backup.']],
    ['Computers', ['Apps now fill the workspace. Fixed browser history, the garden lock and guestbook, and broken settings buttons. You can type your own journal notes and browse full photos.']],
    ['Second Exposure', ['After Chapter 15, check Email or Files at home or in the Old Town Archive. Ward the negative for a new photograph and a message from Tam. You can also face the Pale One in Ward practice.']],
    ['Quiet Hour', ['Each entity has its own close-up and sound. Full mode adds a distorted scream and image tearing. Try it in Settings > Quiet Hour, or choose Mild or Off.']],
    ['Still open', ['Android hardware and native JoiPlay playback need a device check. Opening Film falls back to an animated sequence if the host cannot play the video.', 'More spells, other worlds and New Game Plus are future ideas.']],
  ]],
  ['16.0', 'Rush Hour & the Bell Thread', [
    ['Halden traffic', ['Block a lane and watch the first driver brake and honk. Stay there and the whole queue joins in. Switch off Strong language in traffic in Settings for clean shouts.', 'Bike wheels and pedals now follow the distance you ride. They stop when you stop.']],
    ['Arcade', ['Moth Maze, Comet Guard and Street Dash bring the arcade to 20 games. Find them on the title screen, pause menu and phone.', 'At the last rank choose Queen, Rook, Bishop or Knight. Try a straight move or a capture in Chess > Practice promotion.']],
    ['Chapter 15', ['Already finished the story? Read the list at the altar in Halden Chapel. Ward three rooms to earn the Bell Thread.', 'Try the four spells any time in Pause > Quiet Hour > Ward practice. Practice never changes your story or score.']],
    ['Title screen', ['Exit Game stops the session and sound. If your browser keeps the tab open, close it or return to the title.', 'Use the sound and fullscreen controls in the corner. Left and right cycle the extra controls.']],
  ]],
  ['15.1', 'One Game', [['Night Patrol', ['Practice borrows the latest saved student without changing the story. Fixed the patrol freeze and shared the offline game with JoiPlay.']]]],
  ['14.0', 'Living World & Digital Horror', [['Halden', ['Residents respond to their surroundings. Functional computers, Little Star Garden, weather, ghost warnings and adjustable ambience.']]]],
  ['13.0', 'Rules of the Road', [
    ['Cars', ['Seven new vehicles drawn from scratch: hatchback, saloon, taxi, bakery van, pickup, scooter and town bus, with drivers, turning wheels and brake lights.', 'Real driving: two lanes, a speed limit, safe gaps, traffic lights, zebra crossings, bus stops, and braking for anyone in the road.', 'Fixed: cars moved about 54 tiles a second, shared one lane in both directions and drove through shops.']],
    ['Secrets', ['Thirteen secrets, including five hidden rooms. Hints are in Pause > Secrets.']],
    ['Town', ['Errands on every notice board, a cat, a dog, pigeons and gulls, five new residents, and five rebuilt districts.', 'Seasons now change the trees and the ground. Snow settles on roofs and keeps clear of the tyre tracks.']],
    ['Fixed', ['Signs and arcade text were drawn as broken dashes.', 'The custom font file was invalid, so a fallback font was being shown.', 'The JoiPlay Pack button had been missing from the title screen since v11.', 'Turning off Ambient tint also muted the music.', 'Clock pace labels were the wrong way round, and Weather: Off still rained.', 'Six arcade games were rebuilt: Lantern Sweep showed every pin, and most never got harder.', 'Residents described their own habits in the third person.']],
  ]],
  ['12.0', 'World Expansion', [['Added', ['Five districts, five residents, six arcade games, ten music tracks.']]]],
  ['11.0', 'Seasons and Side Stories', [['Added', ['Seasons, weather, side stories, lore dossiers and more settings.']]]],
  ['10.0', 'The Rebuild', [['Added', ['Fourteen chapters, the phone, the bus network, jobs, puzzles, arcade and the Quiet Hour.']]]],
];
export const notesHTML = () => NOTES.map(([v, t, g]) => `<h3 class="ver-h">v${v} · ${t}</h3>${g.map(([h, l]) => `<h4>${h}</h4><ul class="notes">${l.map((x) => `<li>${x}</li>`).join('')}</ul>`).join('')}`).join('');
const KEY = 'asteria.errors.v1';
export const Log = {
  init() { const put = (m) => { const l = this.all(), t = String(m).slice(0, 400); if (l.length && l[l.length - 1].m === t) return; l.push({ m: t, v: VERSION, at: new Date().toISOString().slice(0, 19) }); Store.set(KEY, l.slice(-20)); }; addEventListener('error', (e) => put(`${e.message} @ ${(e.error && e.error.stack || '').split('\n')[1] || e.lineno}`)); addEventListener('unhandledrejection', (e) => put(`promise: ${e.reason && (e.reason.stack || e.reason.message) || e.reason}`)); },
  all: () => Store.get(KEY, []) || [], clear() { Store.del(KEY); },
  text() { return `Asteria v${VERSION}\n${navigator.userAgent}\n${innerWidth}x${innerHeight} @${devicePixelRatio}\n\n${this.all().map((e) => `[${e.at} v${e.v}] ${e.m}`).join('\n') || 'No errors recorded.'}`; },
};
