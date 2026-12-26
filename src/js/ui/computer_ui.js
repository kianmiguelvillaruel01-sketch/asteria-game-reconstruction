// School and home computers: a simulated desktop with working apps.
// Variants: library, classroom, staff, home and town archive.
// Nothing here touches the real device: every page, file and photo is local fiction.
import { G, esc, clamp } from '../core/context.js';
import { Settings } from '../core/save_manager.js';
import { AsteriaTime } from '../core/asteria_time.js';
import { AudioEngine } from '../core/audio_engine.js';
import { UI, el } from './ui_kit.js';
import { Scene } from '../core/scene.js';
import { ic } from '../world/art_icons.js';
import { Garden, GardenRun, CODE, HINTS } from '../narrative/stargarden.js';
import { Score } from '../gameplay/score_levels.js';
import { WardTrials } from '../gameplay/ward_trials.js';
import { Story } from '../narrative/story_chapters.js';
import { APP_META, CLASS_PRINT, EVENTS, LATER, SITES, MAIL, NOTES_PRESET, PHOTOS, SECOND_PRINT, VARIANT } from './computer_data.js';
import wallpaper from '../../assets/title_bg.jpg';

const safeList = (v) => Array.isArray(v) ? v : [];
const dictionary = (v) => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const chevron = (direction) => `<i class="pc-arrow ${direction}" aria-hidden="true"></i>`;
const whenClicked = (node, selector, action) => {
  node.querySelectorAll(selector).forEach((b) => { b.onclick = () => action(b); });
};

export const Computer = {
  ov: null, node: null, variant: 'lib', app: null, page: 'bookmarks', hist: [], hi: -1,
  pc() {
    const pc = G.s.pc = dictionary(G.s.pc);
    pc.mail = dictionary(pc.mail); pc.notes = safeList(pc.notes); pc.journal = safeList(pc.journal);
    const garden = pc.garden = dictionary(pc.garden);
    garden.visits = Number(garden.visits) || 0;
    garden.clues = safeList(garden.clues); garden.stars = safeList(garden.stars);
    return pc;
  },
  noteClue(text) {
    const j = this.pc().journal;
    if (!j.includes(text)) { j.push(text); if (j.length > 40) j.shift(); }
  },
  open(variant = 'lib') {
    if (!G.s || G.mode !== 'play' || this.ov) return;
    if (variant === 'staff' && G.s.f.main < 51 && !G.debug.god) {
      AudioEngine.sfx('buzzer'); UI.toast('Staff log-in required. The council computer will have to wait.', 'key'); return;
    }
    this.variant = VARIANT[variant] ? variant : 'lib';
    const profile = VARIANT[this.variant];
    this.app = null; G.Engine.pcOpen = true; G.Engine.music(); AudioEngine.sfx('click');
    this.node = el(`<div class="scene dimmed computer-scene"><section class="computer win" role="dialog" aria-label="${profile.t}">
      <header>${ic('monitor')}<b class="ct">${profile.t}</b>
        <span class="cs">${variant === 'home' ? esc(G.s.name) : profile.sub}</span>
        <time>Day ${AsteriaTime.day} &nbsp; ${AsteriaTime.clock()}</time>
        <button class="sel x" data-sfx="none" aria-label="Shut down" title="Shut down">&#10005;</button>
      </header><div class="cbody"></div></section></div>`);
    this.node.querySelector('.x').onclick = () => this.close();
    this.ov = UI.open({ el: this.node, name: 'computer', cover: true,
      onBack: () => this.back(), onAct: (a) => this.act(a),
      onClose: () => {
        this.ov = this.node = null; Scene.owners.delete('computer');
        G.Engine.pcOpen = false; if (G.s && !G.Engine.loading) G.Engine.music();
        G.Quiet.director.graceUntil = performance.now() + 12000;
      },
    });
    Scene.own('computer', 'computer', () => this.close(true)); this.desktop();
  },
  close(silent) {
    if (!this.ov) return;
    UI.close(this.ov);
    if (!silent) AudioEngine.sfx('cancel');
  },
  act(a) {
    if (a === 'prev' || a === 'next') {
      const d = a === 'prev' ? -1 : 1;
      if (this.app === 'browser') this.historyStep(d);
      else this.node.querySelector(`[data-photo="${d}"]`)?.click();
      return true;
    }
    if (a === 'up' || a === 'down') {
      // Keyboard and pad users must be able to read text beyond the last focusable control.
      const scroll = this.node.querySelector('.cworkspace');
      if (scroll && !scroll.querySelector('.sel') && scroll.scrollHeight > scroll.clientHeight) {
        scroll.scrollTop += (a === 'up' ? -1 : 1) * scroll.clientHeight * .55; return true;
      }
    }
    return false;
  },
  back() {
    if (!this.app) return this.close();
    const detail = this.node.querySelector('[data-back]');
    if (detail) detail.click();
    else if (this.app === 'browser' && this.hi > 0) this.historyStep(-1);
    else this.desktop();
    AudioEngine.sfx('cancel');
  },
  focusContent(selector) {
    if (!this.node || this.ov !== UI.top()) return;
    const box = this.node.querySelector('.cbody');
    const f = selector && box.querySelector(selector);
    const next = f && !f.disabled ? f : box.querySelector('.sg-nav .on') || box.querySelector('.cworkspace .sel:not(:disabled)') || box.querySelector('.sel:not(:disabled)');
    UI.focus(next, true);
  },
  launch(id) {
    this.app = id; this.openMail = this.openFile = this.openPhoto = null;
    if (id === 'browser') { this.page = 'bookmarks'; this.hist = ['bookmarks']; this.hi = 0; this.gardenSeen = false; }
    this.render();
  },
  desktop() {
    const prev = this.app; this.app = null;
    const box = this.node.querySelector('.cbody');
    const apps = APP_META.filter(([id]) => this.variant !== 'class' || id !== 'photos');
    box.innerHTML = `<div class="pc-desktop scroll" style="background-image:linear-gradient(180deg,rgba(7,17,41,.2),rgba(10,14,43,.73)),url(${wallpaper})">
      <div class="cdesk">${apps.map(([id, art, name]) => `<button class="sel capp" data-app="${id}">${ic(art, 'xl')}<span>${name}</span>${id === 'mail' && this.unread() ? `<b class="dot" aria-label="Unread">${this.unread()}</b>` : ''}</button>`).join('')}</div>
      <footer>Asteria OS <span>Halden School Network</span></footer></div>`;
    whenClicked(box, '[data-app]', (b) => this.launch(b.dataset.app));
    this.focusContent(`[data-app="${prev || 'browser'}"]`);
  },
  render(selector) {
    if (!this.ov) return;
    if (!this.app) return this.desktop();
    const box = this.node.querySelector('.cbody');
    this[this.app](box);
    if (this.app !== 'browser') this.focusContent(selector);
  },
  bar(box, title) {
    // Only desktop icons use .capp. The actual app always owns the full work area.
    box.innerHTML = `<div class="cbar"><button class="sel pc-tool" data-home="1">${chevron('back')} Desktop</button><h2>${title}</h2></div>
      <div class="cworkspace scroll"><div class="pc-content"></div></div>`;
    box.querySelector('[data-home]').onclick = () => this.desktop();
    return box.querySelector('.pc-content');
  },
  bonusAccess() { return G.s.f.main >= 62 && (this.variant === 'home' || this.variant === 'archive'); },
  unread() { return MAIL.filter((m) => this.visible(m) && !this.pc().mail[m.id]).length; },
  visible(m) {
    if (m.extra) return this.bonusAccess();
    if (m.staff && this.variant !== 'staff' && this.variant !== 'home') return false;
    if (this.variant === 'lib' || this.variant === 'class' || this.variant === 'archive') return !!m.pub;
    return !m.need || m.need(G.s);
  },

  browser(box) {
    const app = this.bar(box, 'Browser');
    app.innerHTML = `<div class="curl"><button class="sel pc-tool" aria-label="Previous page" data-nav="-1">${chevron('back')}</button>
      <button class="sel pc-tool" aria-label="Next page" data-nav="1">${chevron('forward')}</button>
      <span class="u"></span><button class="sel pc-tool" data-bookmarks title="Bookmarks" aria-label="Bookmarks">${ic('star')}</button></div><div class="cpage"></div>`;
    whenClicked(app, '[data-nav]', (b) => this.historyStep(+b.dataset.nav));
    app.querySelector('[data-bookmarks]').onclick = () => this.visit('bookmarks');
    this.drawPage();
  },
  visit(page) {
    if (page === this.page) return;
    this.hist = this.hist.slice(0, this.hi + 1); this.hist.push(page);
    if (this.hist.length > 60) this.hist.shift();
    this.hi = this.hist.length - 1; this.page = page; this.drawPage();
  },
  historyStep(d) {
    const index = this.hi + d;
    if (index < 0 || index >= this.hist.length) return;
    this.hi = index; this.page = this.hist[index]; this.drawPage();
  },
  drawPage(focus) {
    const app = this.node.querySelector('.pc-content'), pg = app.querySelector('.cpage'), u = app.querySelector('.u');
    app.parentElement.scrollTop = 0;
    app.querySelector('[data-nav="-1"]').disabled = this.hi <= 0;
    app.querySelector('[data-nav="1"]').disabled = this.hi >= this.hist.length - 1;
    app.querySelector('[data-bookmarks]').disabled = this.page === 'bookmarks';
    const marks = [['portal', 'book', 'School Portal'], ['tide', 'water', 'Halden Tide Table'], ['bus', 'bus', 'Bus Times'], ...SITES.map((q) => [q.id, q.icon, q.n])];
    if (this.variant !== 'class') marks.push(['garden-home', 'star', 'Little Star Garden']);
    const pages = {
      bookmarks: ['Bookmarks', `<h3>Bookmarks</h3><div class="marks">${marks.map(([id, i, n]) => `<button class="sel mark" data-go="${id}">${ic(i, 'xl')}<span>${n}</span></button>`).join('')}</div>${this.variant === 'class' ? '<p class="dim">The classroom filter blocks hobby sites.</p>' : ''}`],
      portal: ['portal.asteria.local', this.portalHTML()],
      tide: ['tide.halden.local', `<h3>Halden Tide Table</h3><table class="tally">${[['Low', '04:10'], ['High', '10:25'], ['Low', '16:40'], ['High', '22:55']].map(([t, time]) => `<tr><td>${t} tide</td><td>${time}</td></tr>`).join('')}</table><p class="dim">The tide turns at eight. You can feel the boards change their minds.</p>`],
      bus: ['bus.halden.local', '<h3>Bus Times</h3><p>School Loop, Harbour, Old Quarter, Saltmarsh and Civic lines.</p><p>Every 40 minutes, plus eleven seconds. For your next stop, open Transit on the student phone.</p>'],
    };
    for (const q of SITES) if (this.page === q.id) pages[q.id] = [q.url, q.body(G.s)];
    if (pages[this.page]) { u.textContent = pages[this.page][0]; pg.innerHTML = pages[this.page][1]; }
    else this.gardenPage(u, pg);
    whenClicked(pg, '[data-go]', (b) => this.visit(b.dataset.go));
    this.focusContent(focus || (this.page.startsWith('garden') ? '.sg-nav .on' : '.marks .sel'));
  },
  portalHTML() {
    const m = G.s.f.main || 0, extra = [];
    if (m < 20) extra.push(['Lantern Festival soon', 'Tags due to Obi by Friday. Write clearly. Lanterns are read from below.']);
    if (m >= 44) extra.push(['Lantern minutes, read aloud', 'Principal Aldine will read the October minutes to the families. All are welcome.']);
    if (m >= 52) extra.push(['Ride the Civic Line', 'The Number Five needs riders. Eleven extra seconds at every stop.']);
    if (m >= 78 && m < 93) extra.push(['Where Does the Remainder Go?', 'A talk by Mr. Pryce, on Friday. There will be biscuits. There is not going to be a quiz.']);
    if (m >= 70) extra.push(['New rooms', 'The computer room is at the far end of the second floor. The laboratory is at the far end of the third. Do not lick anything.']);
    if (m >= 93) extra.push(['A new pupil', 'Class 1-B welcomes Tobias Strand. He has been away for a while. He would like to talk to you about toast.']);
    if (G.s.f.sgar) extra.push(['Thank you, gardener', 'The museum east case has a label now. Come and see.']);
    if (G.s.f.main >= 62 && !G.s.f.exposure) extra.push(['Photo archive', 'Tam sent a second negative to your home computer. Look for it in Files.']);
    return `<h3>Asteria School Portal</h3><p class="dim">Day ${AsteriaTime.day} (${AsteriaTime.weekday()}) · ${AsteriaTime.slotName()}</p>
      ${extra.map(([t, b]) => `<p><b>${t}.</b> ${b}</p>`).join('')}
      <p><b>Lunch today:</b> ${['soup', 'stew', 'soup', 'pie', 'soup', 'stew', 'cold cuts'][AsteriaTime.day % 7]} of the day, with extra confidence.</p>
      <p><b>Clubs:</b> Lantern Crafting (Obi), Astronomy (Marit), Arcade (Devon), Reading (Nora).</p>`;
  },
  gardenPage(u, pg) {
    const id = this.page.slice(7), g = Garden.g();
    if (!this.gardenSeen && id === 'home') { this.gardenSeen = true; g.visits++; G.Engine.autosave(); }
    u.textContent = 'littlestargarden.local/' + (id === 'home' ? '' : id);
    const pages = Garden.pages(), page = pages[id] || pages.home;
    pg.innerHTML = `<nav class="sg-nav">${Object.keys(pages).map((k) => `<button class="sel ${k === id ? 'on' : ''}" data-go="garden-${k}">${pages[k].t}</button>`).join('')}<button class="sel" data-go="bookmarks">Leave site</button></nav><div class="sg-page"><h3>${page.t}</h3>${page.body()}</div>`;
    whenClicked(pg, '[data-clue]', (b) => {
      const key = b.dataset.clue;
      Garden.clue(key, { planted: 'planted on the 17th', october: 'October light in the gallery', thirteen: 'visitor thirteen signed the book' }[key]);
      this.drawPage('[data-clue]');
    });
    const clue = pg.querySelector('[data-clue]');
    if (clue && g.clues.includes(clue.dataset.clue)) { clue.disabled = true; clue.textContent = 'Recorded in Journal'; }
    whenClicked(pg, '[data-sign]', () => {
      g.signed = true; AudioEngine.sfx('good'); this.noteClue('Signed the Little Star Garden guestbook.');
      G.Engine.autosave(); this.drawPage();
    });
    whenClicked(pg, '[data-water]', () => { g.water = (g.water || 0) + 1; AudioEngine.sfx('sip'); G.Engine.autosave(); this.drawPage('[data-water]'); });
    whenClicked(pg, '[data-hint]', (b) => {
      g.hints = Math.min(HINTS.length, (g.hints || 0) + 1); pg.querySelector('.sg-hint').textContent = HINTS[g.hints - 1];
      b.textContent = `Hint (${g.hints}/${HINTS.length})`; AudioEngine.sfx('cursor');
    });
    const digits = [...pg.querySelectorAll('.sg-code .code')];
    digits.forEach((digit, i) => {
      digit.onclick = () => {
        digit.textContent = String((Number(digit.textContent) + 1) % 10);
        digit.setAttribute('aria-label', `Digit ${i + 1}: ${digit.textContent}`); AudioEngine.sfx('tick');
      };
    });
    whenClicked(pg, '[data-try]', () => {
      if (digits.map((b) => b.textContent).join('') !== CODE) {
        AudioEngine.sfx('buzzer'); pg.querySelector('.sg-hint').textContent = 'The lock stays shut. Try another number.'; return;
      }
      g.code = true; AudioEngine.sfx('unlock'); G.Engine.autosave(); this.drawPage('[data-door]');
    });
    whenClicked(pg, '[data-door]', () => GardenRun.enter());
  },

  mail(box) {
    const app = this.bar(box, 'Email'), list = MAIL.filter((m) => this.visible(m)), pc = this.pc();
    const message = list.find((q) => q.id === this.openMail);
    if (!message) {
      app.innerHTML = `<h3>Inbox</h3><div class="qlist">${list.map((m) => `<button class="sel row" data-m="${m.id}">${ic(pc.mail[m.id] ? 'letter' : 'star')}<span><b>${esc(m.sub)}</b><small>${esc(m.from)}${pc.mail[m.id] ? '' : ' · New'}</small></span>${chevron('forward')}</button>`).join('')}</div>`;
      whenClicked(app, '[data-m]', (b) => { this.openMail = b.dataset.m; this.render('[data-back]'); });
      return;
    }
    if (!pc.mail[message.id]) { pc.mail[message.id] = 1; G.Engine.autosave(); }
    app.innerHTML = `<button class="sel pc-tool" data-back>${chevron('back')} Inbox</button>
      <h3>${esc(message.sub)}</h3><p class="dim">From ${esc(message.from)}</p><p class="mailbody">${esc(message.body).replace(/\{n\}/g, esc(G.s.name)).replace(/\*(.+?)\*/g, '<em>$1</em>')}</p>
      ${message.extra ? '<button class="sel btn" data-open-file>Open negative</button>' : ''}`;
    whenClicked(app, '[data-back]', () => { this.openMail = null; this.render(`[data-m="${message.id}"]`); });
    whenClicked(app, '[data-open-file]', () => { this.app = 'files'; this.openFile = 0; this.render(); });
  },
  portal(box) { this.bar(box, 'School Portal').innerHTML = this.portalHTML(); },
  files(box) {
    const app = this.bar(box, 'Files'), g = Garden.g();
    const entries = [
      ['tide-table.txt', 'Low tide at 04:10 and 16:40. High tide at 10:25 and 22:55. The crossing keeper says the marks on the old boards are a better clock than the one at school.'],
      ['bus-times.txt', 'Every 40 minutes, plus eleven seconds. For Old Halden House, take the Civic Line. The driver waits for the last student.'],
      ['lantern-rota.txt', "Obi's copy, with glue on it. Tam takes pictures. Marit counts lights from the roof. Everybody signs their own tag. Remember to pack a spare."],
    ];
    if (this.bonusAccess()) entries.unshift(['second-exposure.neg', 'A negative from the festival. The light seems to be coming from behind the paper.']);
    if (g.clues.length >= 2 || g.code) entries.push(['garden-note.txt', 'Planted on the 17th. October light. Visitor thirteen. Someone photocopied it twice.']);
    if (this.variant === 'home' && G.s.f.sgar) entries.push(['elin-letter.txt', '"Save me a seat next year. E.M." You printed it. You read it twice a week.']);
    if (this.variant === 'staff') entries.push(['october-minutes.txt', 'The lantern minutes. Read them aloud. That is what they are for.']);
    if (this.variant === 'class') entries.push(['homework.txt', 'Quiz on Friday. This is both a fact and a threat. Mr. Pryce.']);
    if (this.variant === 'archive') entries.push(['photo-index.txt', 'Halden, 1911 to 1964. In the third case, serious people holding even more serious fish. Under the glass, a list of names in twelve different hands.']);
    const selected = entries[this.openFile];
    if (!selected) {
      app.innerHTML = `<h3>Documents</h3><div class="qlist">${entries.map(([name], i) => `<button class="sel row" data-f="${i}">${ic(name.endsWith('.neg') ? 'photo' : 'paper')}<span>${name}</span>${chevron('forward')}</button>`).join('')}</div>`;
      whenClicked(app, '[data-f]', (b) => { this.openFile = +b.dataset.f; this.render(); }); return;
    }
    const negative = selected[0].endsWith('.neg'), developed = !!G.s.f.exposure, index = this.openFile;
    app.innerHTML = `<button class="sel pc-tool" data-back>${chevron('back')} Documents</button><h3>${selected[0]}</h3>
      <p>${negative && developed ? SECOND_PRINT[2] : esc(selected[1])}</p>
      ${negative ? `<button class="sel btn" data-develop>${developed ? 'View photo' : 'Ward the negative'}</button><img class="cphoto ${developed ? '' : 'negative'}" src="${developed ? SECOND_PRINT[1] : CLASS_PRINT[1]}" alt="Festival print">` : ''}`;
    whenClicked(app, '[data-back]', () => { this.openFile = null; this.render(`[data-f="${index}"]`); });
    whenClicked(app, '[data-develop]', () => this.develop());
  },
  async develop() {
    const save = G.s, ov = this.ov;
    if (!this.bonusAccess() || UI.top() !== ov) return;
    if (!save.f.exposure) {
      const cleared = await WardTrials.run(3);
      if (G.s !== save || this.ov !== ov) return;
      if (!cleared) { this.focusContent('[data-develop]'); return; }
      save.f.exposure = 1; this.noteClue(SECOND_PRINT[2]);
      G.Chat.push('tam', { w: 'tam', t: 'wait. that is me holding the camera. so who took this one?' });
      Score.add(250, 'Second Exposure'); G.Engine.autosave();
    }
    this.app = 'photos'; this.openPhoto = 0; this.render();
  },
  calendar(box) {
    const app = this.bar(box, 'Calendar');
    app.innerHTML = `<h3>Day ${AsteriaTime.day} · ${AsteriaTime.weekday()}</h3><table class="tally">${EVENTS.map(([day, title, note]) => `<tr><td>${day}</td><td><b>${title}</b><small>${note}</small></td></tr>`).join('')}</table>`;
  },
  journal(box) {
    const app = this.bar(box, 'Journal'), pc = this.pc();
    app.innerHTML = `<h3>Clues found (${pc.journal.length})</h3>${pc.journal.length ? `<ul class="notes">${pc.journal.map((j) => `<li>${esc(j)}</li>`).join('')}</ul>` : '<p class="dim">Visit Little Star Garden to find clues.</p>'}
      <h3>My notes</h3>${pc.notes.map((n, i) => `<div class="pc-note"><span>${esc(n)}</span><button class="sel pc-tool" data-del="${i}">Done</button></div>`).join('')}
      <form class="pc-note"><input type="text" maxlength="160" aria-label="Write a journal note" required><button class="sel btn" type="submit">Add note</button></form>
      <div class="opts left">${NOTES_PRESET.map((n, i) => `<button class="sel btn small" data-add="${i}" ${pc.notes.includes(n) ? 'disabled' : ''}>${esc(n)}</button>`).join('')}</div>`;
    const add = (text) => {
      if (!text || pc.notes.includes(text)) return;
      pc.notes.push(text); G.Engine.autosave(); this.render(`[data-del="${pc.notes.length - 1}"]`);
    };
    app.querySelector('form').onsubmit = (e) => { e.preventDefault(); add(app.querySelector('input').value.trim()); };
    whenClicked(app, '[data-add]', (b) => add(NOTES_PRESET[+b.dataset.add]));
    whenClicked(app, '[data-del]', (b) => { pc.notes.splice(+b.dataset.del, 1); G.Engine.autosave(); this.render(); });
  },
  photos(box) {
    const app = this.bar(box, 'Photos'), list = PHOTOS.concat(LATER.filter((q) => q[3](G.s)));
    if (Garden.g().done) list.push(['The finished map', PHOTOS[3][1], 'You finished it. Every star is where it should be.']);
    if (G.s.f.main > 22) list.unshift(CLASS_PRINT);
    if (G.s.f.exposure) list.unshift(SECOND_PRINT);
    const id = this.openPhoto;
    if (id == null) {
      app.innerHTML = `<div class="pc-photos">${list.map(([t, url], i) => `<button class="sel pc-thumb" data-p="${i}"><img src="${url}" alt=""><span>${esc(t)}</span></button>`).join('')}</div>`;
      whenClicked(app, '[data-p]', (b) => { this.openPhoto = +b.dataset.p; this.render(); }); return;
    }
    const [name, src, description] = list[id];
    app.innerHTML = `<div class="pc-viewer"><button class="sel pc-tool" data-back>All photos</button><b>${esc(name)}</b>
      <button class="sel pc-tool" data-photo="-1" aria-label="Previous photo">${chevron('back')}</button>
      <button class="sel pc-tool" data-photo="1" aria-label="Next photo">${chevron('forward')}</button></div>
      <img class="cphoto" src="${src}" alt="${esc(name)}"><p class="center">${esc(description)}</p>`;
    whenClicked(app, '[data-back]', () => { this.openPhoto = null; this.render(`[data-p="${id}"]`); });
    whenClicked(app, '[data-photo]', (b) => { this.openPhoto = (id + list.length + +b.dataset.photo) % list.length; this.render(`[data-photo="${b.dataset.photo}"]`); });
  },
  settings(box) {
    const app = this.bar(box, 'Settings');
    const controls = [
      ['textSpeed', 'Text speed', [1, 2, 3, 4], ['Slow', 'Normal', 'Fast', 'Instant']],
      ['bgm', 'Music'], ['sfx', 'Sound effects'], ['amb', 'Ambience'],
      ['scare', 'Jumpscares', ['full', 'mild', 'off'], ['Full', 'Mild', 'Off']],
      ['ghostFreq', 'Ghost pressure', ['standard', 'relaxed'], ['Standard', 'Relaxed']],
      ['particles', 'Weather effects', [true, false], ['On', 'Off']],
    ];
    app.innerHTML = '<h3>Game settings</h3>';
    for (const [key, label, values, labels] of controls) {
      const row = el(`<div class="srow"><span>${label}</span><button class="sel pc-tool" data-k="${key}" data-d="-1" data-sfx="cursor" aria-label="Decrease ${label}">${chevron('back')}</button><b></b><button class="sel pc-tool" data-k="${key}" data-d="1" data-sfx="cursor" aria-label="Increase ${label}">${chevron('forward')}</button></div>`);
      const draw = () => { row.querySelector('b').textContent = values ? labels[values.indexOf(Settings[key])] : `${Math.round(Settings[key] * 10)}/10`; };
      const adjust = (d) => {
        const value = values ? values[(values.indexOf(Settings[key]) + values.length + d) % values.length] : clamp(Math.round(Settings[key] * 10) + d, 0, 10) / 10;
        Settings.set(key, value); draw();
        if (!values) AudioEngine.volumes();
        if (key === 'ghostFreq') G.Quiet.applyFreq();
      };
      draw(); row.querySelectorAll('[data-d]').forEach((b) => { b.onclick = () => adjust(+b.dataset.d); }); app.appendChild(row);
    }
  },
};
