// Little Star Garden: an original in-game website. Harmless on visit one,
// wrong on visit two, a puzzle on visit three, a door after that.
// All state lives in the save (G.s.pc.garden); everything works offline.
import { G, esc } from '../core/context.js';
import { AudioEngine } from '../core/audio_engine.js';
import { UI } from '../ui/ui_kit.js';
import { ic } from '../world/art_icons.js';
import { Score } from '../gameplay/score_levels.js';
import { Chat } from './story_messages.js';

export const CODE = '1713';
export const HINTS = [
  'Three pages know three numbers. Look for what does not belong.',
  'About says when it was planted. Gallery says which month the light changed. Somebody signed the guestbook with a number.',
  'Planted on the 17th. October light. Visitor thirteen. In that order.',
];

// The game inside the site: a small walkable garden behind the painted door.
export const GardenRun = {
  async enter() {
    const E = G.Engine;
    const g = Garden.g();
    g.ret = { map: E.inst.id, x: E.P.x, y: E.P.y, dir: E.P.dir };
    if (G.Computer) G.Computer.close(true);
    E.busy = true;
    AudioEngine.sfx('unlock');
    await E.goto('sgar', 10, 11, 'up');
    g.entered = true;
    await G.Msg.run([
      '- The screen goes dark, then lighter than dark.',
      '- You are standing in a garden made of somebody\'s evenings. Three unlit starflowers. A glass door behind you, showing your own room.',
      '- A small sign, in familiar handwriting: "Light all three and the map is finished."',
    ]);
    G.Msg.hide();
    E.busy = false;
    E.autosave();
  },
  async touch(i) {
    const E = G.Engine, g = Garden.g();
    if (g.stars.includes(i)) { AudioEngine.sfx('cursor'); return; }
    g.stars.push(i);
    AudioEngine.sfx('light');
    Score.add(40, 'Starflower lit');
    const s = E.inst.props.find((p) => p.n === 'lanternf' && p.o.gi === i);
    if (s) {
      delete s.o.off; E.rebuild();
      G.Renderer.lights.push({ x: s.x * 32 + 16, y: s.y * 32 + 14, r: 118, k: '#ffb45a' });
      E.tapFx = { x: s.x, y: s.y, t: 1 };
    }
    if (g.stars.length < 3) {
      G.UI.toast(`Starflower lit. ${3 - g.stars.length} to go.`, 'star');
      return;
    }
    E.busy = true;
    await G.Msg.run([
      '- The third flower opens, and the whole map rearranges itself around you.',
      '- Every path you walked is suddenly a sentence. Every sentence ends with a name you know.',
      '- "Thank you for finishing the map," says the garden. "Nobody ever walks it twice."',
    ]);
    G.s.f.sgar = 1; g.done = true; Score.add(200, 'Star Garden');
    G.Msg.hide();
    try { Chat.push('tam', { w: 'tam', t: 'you will NOT believe the photo that just developed itself. come and see. it has your name on the back.' }); } catch { /* chat unavailable in practice mode */ }
    G.UI.toast('Something changed back in Halden. Check your email.', 'letter', 4200);
    E.busy = false;
    E.autosave();
  },
  async leave() {
    const E = G.Engine, g = Garden.g(), r = g.ret || { map: 'lane', x: 20, y: 17, dir: 'down' };
    E.busy = true;
    AudioEngine.sfx('door');
    await E.goto(r.map, r.x, r.y, r.dir);
    if (!g.done && g.stars.length >= 3) {
      g.done = true;
      G.UI.toast('The garden gate stays open now.', 'star', 3600);
    }
    E.busy = false;
    E.autosave();
  },
};

export const Garden = {
  g() {
    const pc = G.Computer ? G.Computer.pc() : (G.s.pc = G.s.pc || {});
    pc.garden = pc.garden || { visits: 0, clues: [], code: false, entered: false, done: false, stars: [], signed: false };
    return pc.garden;
  },
  stage() {
    const g = this.g();
    if (g.done) return 5;
    if (g.code) return 4;
    if (g.clues.length >= 2) return 3;
    if (g.visits >= 3 || g.clues.length >= 1) return 2;
    if (g.visits >= 1) return 1;
    return 0;
  },
  clue(id, text) {
    const g = this.g();
    if (!g.clues.includes(id)) {
      g.clues.push(id);
      if (G.Computer) G.Computer.noteClue(`Little Star Garden — ${text}`);
      G.Engine.autosave();
      AudioEngine.sfx('page');
      UI.toast('Clue recorded in the computer journal.', 'book');
    }
  },

  pages() {
    const st = this.stage(), g = this.g();
    const P = {
      home: { t: 'Little Star Garden', body: () => `
        <div class="sg-hero">${ic('star')}${ic('moon')}${ic('star')}</div>
        <p>Welcome to my little star garden! I plant starflowers and draw maps of where they land. ${st >= 5 ? '<b>Thank you for finishing the map. The gate stays open now.</b>' : 'Please sign the guestbook!'}</p>
        <p class="dim">Planting since the 17th · Halden</p>
        ${st >= 1 ? '<p class="sg-off">The counter says <b>13</b> visitors. It said 12 yesterday. The garden is not that popular.</p>' : ''}` },
      about: { t: 'About the Garden', body: () => `
        <p>I started this garden on the <b>17th</b>, with seeds nobody claimed. The school greenhouse gave me a whole crate. Crate fourteen, if you like numbers.</p>
        <p>Starflowers only open for people who count them. I count every evening. ${st >= 2 ? '<span class="sg-off">Last night I counted one extra, standing where nothing was planted.</span>' : ''}</p>
        ${st >= 1 ? `<button class="sel btn small" data-clue="planted">Note it down</button>` : ''}` },
      gallery: { t: 'Flower Gallery', body: () => `
        <div class="sg-photos">
          <figure><div class="sg-photo a">${ic('moth')}${ic('star')}</div><figcaption>Spring bed, morning</figcaption></figure>
          <figure><div class="sg-photo ${st >= 1 ? 'b2' : 'b'}">${ic(st >= 1 ? 'moon' : 'star')}</div><figcaption>${st >= 1 ? 'October light. The bed is empty, but something was standing there.' : 'Summer bed, noon'}</figcaption></figure>
          <figure><div class="sg-photo c">${ic('letter')}</div><figcaption>Seed packets, winter</figcaption></figure>
        </div>
        ${st >= 1 ? `<button class="sel btn small" data-clue="october">Note it down</button>` : ''}` },
      guest: { t: 'Guestbook', body: () => `
        <div class="sg-gb">
          <p><b>Marta</b> — lovely thyme!<br><b>Juno</b> — GERALD FLEW OVER THIS GARDEN ONCE<br>${st >= 1 ? '<b class="sg-off">E.M.</b> <span class="sg-off">— visitor thirteen. I held the door. Did anyone count me?</span><br>' : ''}
          <b>You</b> — ${g.signed ? 'thanks for the starflowers!' : '<button class="sel btn small" data-sign="1">Sign as a friend of Halden</button>'}</p>
        </div>
        ${st >= 1 ? `<button class="sel btn small" data-clue="thirteen">Note it down</button>` : ''}` },
      board: { t: 'Message Board', body: () => `
        <ul class="notes"><li>Water the north bed.</li><li>Lost: one brass tag. Reward: gratitude.</li><li>The gate sticks. Push where the paint is worn.</li></ul>
        ${st >= 3 ? '<p class="sg-off">The archive is back. The lock wants a date and a number.</p>' : ''}` },
      counter: { t: 'Visitor Counter', body: () => `
        <p class="sg-big">${st >= 1 ? '13' : '12'}</p><p>visitors ever. Thank you all!</p>
        <button class="sel btn small" data-water="1">Water a starflower</button><p class="dim">Visits of kindness: ${g.water || 0}</p>` },
    };
    if (g.code || st >= 3) {
      P.archive = { t: g.code ? 'Archive' : 'Locked archive', body: () => `
        ${g.code ? `<p>The lock is open. It was <b>${CODE}</b> all along: planted on the 17th, October light, visitor thirteen.</p>
        <button class="sel btn" data-door="1">There is a painted door at the bottom of the page. Open it.</button>` : `
        <p>A brass padlock. Four digits. The garden keeps its hints in About, the Gallery and the Guestbook.</p>
        <div class="sg-code">${[0, 1, 2, 3].map((i) => `<button class="sel code" aria-label="Digit ${i + 1}" data-d="${i}">0</button>`).join('')}</div>
        <div class="opts"><button class="sel btn small" data-try="1">Try the code</button><button class="sel btn small" data-hint="1">Hint (${Math.min(g.hints || 0, 3)}/3)</button></div>
        <p class="sg-hint dim"></p>`}` };
    }
    return P;
  },
};
