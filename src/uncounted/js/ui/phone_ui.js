// Asteria OS: the student smartphone. Seven apps, draggable corner buttons, custom outline colour.
import { G, clamp, esc } from '../core/context.js';
import { Store, K, Settings, SaveManager } from '../core/save_manager.js';
import { AsteriaTime } from '../core/asteria_time.js';
import { AudioEngine } from '../core/audio_engine.js';
import { Input } from '../core/input_controller.js';
import { UI, el } from './ui_kit.js';
import { Scene } from '../core/scene.js';
import { ic } from '../world/art_icons.js';
import { Chat, CONTACTS, THREADS, replyTo, chatName, groupVoice } from '../narrative/story_messages.js';
import { NPC, whereIs, rankOf, rankName } from '../narrative/npc_roster.js';
import { BOOKS } from '../narrative/library_books.js';
import { Story, CHAPTERS } from '../narrative/story_chapters.js';
import { Arcade } from '../gameplay/arcade_games.js';
import { Puzzles } from '../gameplay/puzzles.js';
import { Bus, LINES } from '../world/bus_network.js';
import { Eco, ITEMS, giftValue } from '../gameplay/cafe_shops.js';
import { Score } from '../gameplay/score_levels.js';
import { mapDef } from '../world/map_data.js';
import { Weather } from '../world/weather.js';
import { Branch, CASES as PATHS } from '../narrative/story_branches.js';
import { portraitFor } from '../world/art_portraits.js';

export const ACCENTS = [['Emerald Green', '#4ade80'], ['Cyber Cyan', '#38bdf8'], ['Royal Gold', '#ffd670'], ['Soft Violet', '#c084fc'], ['Rose Pink', '#fb7185'], ['Mint Glow', '#2dd4bf', 1], ['Sunset Amber', '#fb923c', 1]];
const APPS = [['chat', 'chat', 'Chat'], ['arcade', 'game', 'Arcade'], ['puzzles', 'puzzle', 'Puzzles'], ['transit', 'bus', 'Transit'], ['library', 'book', 'Library'], ['profile', 'user', 'Profile'], ['settings', 'gear', 'Settings']];
const mark = (t) => esc(t).replace(/\*(.+?)\*/g, '<em>$1</em>');
const mapName = (id) => (id ? mapDef(id).name : 'Home for the night');

export const Phone = {
  app: 'chat', th: null, typing: {}, ov: null, node: null, book: null, page: 0,
  accent: () => String(Store.get(K.accent, '#4ade80')),
  vis() { return { phone: true, bike: true, ...(Store.get(K.hud, {}) || {}) }; },
  setVis(k, v) { const o = this.vis(); o[k] = v; Store.set(K.hud, o); this.refresh(); },

  // ---------------------------------------------------------------- floating buttons
  initFab(root) {
    const host = root.parentElement;
    this.fab = el(`<button class="fab phone-fab" aria-label="Open student phone">${ic('phone')}<b hidden></b></button>`);
    this.bikeFab = el(`<button class="fab bike-fab" aria-label="Toggle bike">${ic('bike')}</button>`);
    host.append(this.fab, this.bikeFab);
    this.drag(this.fab, K.phonePos, () => { if (!UI.top() && !G.Engine.busy && G.s && G.mode === 'play') this.open(); });
    this.drag(this.bikeFab, K.bikePos, () => { if (!UI.top() && !G.Engine.busy && G.s && G.mode === 'play') G.Engine.toggleBike(); });
    addEventListener('resize', () => this.refresh());
    this.refresh();
  },
  drag(node, key, tap) {
    let start = null;
    node.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); const r = node.getBoundingClientRect(); start = { x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, moved: false }; try { node.setPointerCapture(e.pointerId); } catch { /* synthetic */ } });
    node.addEventListener('pointermove', (e) => { if (!start) return; if (!start.moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 9) return; start.moved = true; const x = clamp(((e.clientX - start.dx) / innerWidth) * 100, 0, 100 - (node.offsetWidth / innerWidth) * 100), y = clamp(((e.clientY - start.dy) / innerHeight) * 100, 0, 100 - (node.offsetHeight / innerHeight) * 100); node.style.left = `${x}%`; node.style.top = `${y}%`; start.pos = { x, y }; });
    const end = (e) => { if (!start) return; const s = start; start = null; if (s.moved) { if (s.pos) Store.set(key, s.pos); } else if (e.type === 'pointerup') { AudioEngine.sfx('ok'); tap(); } };
    node.addEventListener('pointerup', end); node.addEventListener('pointercancel', end);
  },
  refresh() {
    if (!this.fab) return;
    const v = this.vis(), inset = 3.2 * parseFloat(getComputedStyle(this.fab).fontSize) + 10;
    const place = (n, key, def) => {
      const p = Store.get(key) || def;
      const x = p.x > 100 ? p.x / innerWidth * 100 : p.x, y = p.y > 100 ? p.y / innerHeight * 100 : p.y;
      n.style.left = `${clamp(x, 0, 100 - inset / innerWidth * 100)}%`;
      n.style.top = `${clamp(y, 0, 100 - inset / innerHeight * 100)}%`;
    };
    this.fab.hidden = !v.phone; this.bikeFab.hidden = !v.bike || !G.Engine.inst || !G.Engine.inst.outdoor;
    place(this.fab, K.phonePos, { x: 92, y: 20 }); place(this.bikeFab, K.bikePos, { x: 92, y: 36 });
    this.fab.style.borderColor = this.accent(); this.bikeFab.style.borderColor = this.accent(); this.badge();
  },
  badge() { if (!this.fab || !G.s) return; const n = Chat.total(), b = this.fab.querySelector('b'); b.hidden = !n; b.textContent = n > 9 ? '9+' : n; this.bikeFab.classList.toggle('on', !!(G.Engine && G.Engine.bikeOn)); },
  resetPositions() { Store.del(K.phonePos); Store.del(K.bikePos); this.refresh(); },

  // ---------------------------------------------------------------- shell
  open(app) { if (G.s && G.Engine.inst && G.Engine.inst.id === 'nl91') { UI.toast('No signal. It is 1991.', 'phone'); return; }
    if (!G.s || G.mode !== 'play') return;
    if (app) this.app = app;
    if (this.ov && UI.stack.includes(this.ov)) return this.render();
    Chat.sync();
    this.node = el(`<div class="scene dimmed ph-scene"><div class="phone"><div class="ph-status"><b class="ph-clock"></b><span class="ph-play"></span><span class="ph-bat">🔋 100%</span><button class="sel x" data-sfx="cancel" aria-label="Close phone">✕</button></div><div class="ph-main"><nav class="ph-nav scroll">${APPS.map(([id, i, n]) => `<button class="sel nav" data-app="${id}">${ic(i)}<span>${n}</span><b hidden></b></button>`).join('')}</nav><div class="ph-app scroll"></div></div></div></div>`);
    this.node.querySelector('.x').onclick = () => UI.close(this.ov);
    this.node.querySelectorAll('.nav').forEach((b) => { b.onclick = () => { this.app = b.dataset.app; this.book = null; this.render(); }; });
    let t = 0;
    this.ov = UI.open({ el: this.node, name: 'phone', onClose: () => { this.ov = null; this.badge(); Scene.owners.delete('phone'); }, onFrame: (dt) => { if ((t -= dt) <= 0) { t = 0.5; this.status(); } }, onAct: (a) => this.act(a) });
    Scene.own('phone', 'phone', () => { const ov = this.ov; this.ov = null; if (ov) { try { UI.close(ov); } catch { /* already gone */ } } });
    this.render();
  },
  act(a) {
    if (a === 'phone') { UI.close(this.ov); return true; }
    if (a === 'branches') { UI.closeAll(); Branch.menu(); return true; }
    if (a === 'prev' || a === 'next') { const i = APPS.findIndex((q) => q[0] === this.app); this.app = APPS[(i + (a === 'next' ? 1 : APPS.length - 1)) % APPS.length][0]; this.book = null; this.render(); return true; }
    if (a === 'b' && this.app === 'library' && this.book) { this.book = null; this.render(); return true; }
    return false;
  },
  status() { if (!this.node) return; this.node.querySelector('.ph-clock').textContent = AsteriaTime.clock(); this.node.querySelector('.ph-play').textContent = `Play Time: ${AsteriaTime.format()}`; },
  render() {
    if (!this.ov) return;
    const n = this.node, box = n.querySelector('.ph-app'), keep = box.dataset.app === this.app ? box.scrollTop : 0, cur = UI.cur(this.ov), curKey = cur && cur.dataset.key;
    n.querySelector('.phone').style.setProperty('--acc', this.accent()); n.querySelector('.phone').style.borderColor = this.accent();
    n.querySelectorAll('.nav').forEach((b) => { b.classList.toggle('on', b.dataset.app === this.app); const u = b.dataset.app === 'chat' ? Chat.total() : 0, tag = b.querySelector('b'); tag.hidden = !u; tag.textContent = u; });
    this.status(); box.dataset.app = this.app; box.className = `ph-app scroll app-${this.app}`; this[this.app](box); box.scrollTop = keep;
    if (curKey) { const again = box.querySelector(`[data-key="${curKey}"]`); if (again) UI.focus(again, true); }
    UI.refocus(); this.badge();
  },

  // ---------------------------------------------------------------- 1. AsteriaChat
  chat(box) {
    const open = CONTACTS.filter((c) => Chat.open(c));
    if (!open.includes(this.th)) this.th = open.find((c) => Chat.unread(c)) || 'group';
    const th = this.th, npc = NPC[th], log = Chat.st.log[th] || [], pend = !this.typing[th] && Chat.pending(th);
    Chat.markRead(th);
    const draft = box.querySelector('.composer input'), text = draft ? draft.value : '';
    box.innerHTML = `<div class="chat"><div class="contacts scroll">${open.map((c) => { const u = Chat.unread(c); return `<button class="sel contact ${c === th ? 'on' : ''}" data-th="${c}" data-key="c-${c}">${c === 'group' ? ic('chat') : `<canvas width="72" height="72" data-face="${c}"></canvas>`}<span>${c === 'group' ? THREADS.group.name : chatName(c)}</span>${u ? `<b>${u}</b>` : ''}</button>`; }).join('')}</div>
      <div class="thread"><div class="th-head"><b>${th === 'group' ? THREADS.group.name : npc.name}</b>${npc ? `<small>${rankName(G.s.bond[th])} · rank ${rankOf(G.s.bond[th])}</small>` : '<small>group chat</small>'}</div>
      <div class="msgs scroll">${log.length ? log.map((m) => `<div class="bubble ${m.w === 'me' ? 'me' : ''}">${th === 'group' && m.w !== 'me' ? `<i>${chatName(m.w)}</i>` : ''}${esc(m.t)}</div>`).join('') : '<p class="dim center">Say hello. Someone will answer.</p>'}${this.typing[th] ? `<div class="bubble typing"><i>${chatName(this.typing[th])}</i>typing<span>.</span><span>.</span><span>.</span></div>` : ''}</div>
      ${pend ? `<div class="quick">${pend.opts.map((o, i) => `<button class="sel btn small" data-q="${i}" data-key="q-${i}">${esc(o[0])}</button>`).join('')}</div>` : ''}
      ${npc ? `<div class="quick"><button class="sel btn small" data-invite="1" data-key="invite">${ic('cup')} Invite to Starlight Brew ($10)</button><button class="sel btn small" data-gift="1" data-key="gift">${ic('gift')} Give Gift</button></div>` : ''}
      <div class="composer"><input type="text" maxlength="140" placeholder="Message…" data-enter="1" aria-label="Write a message"><button class="sel btn small send" data-key="send">Send</button></div></div></div>`;
    box.querySelectorAll('[data-face]').forEach((c) => c.getContext('2d').drawImage(portraitFor(c.dataset.face, NPC[c.dataset.face].look, 'n'), 0, 0, 72, 72));
    const msgs = box.querySelector('.msgs'); msgs.scrollTop = msgs.scrollHeight;
    const input = box.querySelector('.composer input'); input.value = text;
    box.querySelectorAll('[data-th]').forEach((b) => { b.onclick = () => { this.th = b.dataset.th; this.render(); }; });
    box.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => { const o = pend.opts[+b.dataset.q]; Chat.st.replied[`${th}.${pend.i}`] = +b.dataset.q; Chat.push(th, { w: 'me', t: o[0] }); this.reply(th, o[1], o[2]); }; });
    const send = () => { const v = input.value.trim(); if (!v) return; input.value = ''; Chat.custom(th, v); AudioEngine.sfx('type'); this.reply(th, th === 'group' ? groupVoice() : th, replyTo(th, v)); };
    box.querySelector('.send').onclick = send;
    Input.onEnter = (t) => { if (t === input) send(); };
    const inv = box.querySelector('[data-invite]'); if (inv) inv.onclick = async () => { if (await UI.confirm(`Invite ${chatName(th)} to Starlight Brew? Two drinks, $10, about 30 minutes.`, ['Invite', 'Not now']) === 0) G.Engine.hangout(th); };
    const gift = box.querySelector('[data-gift]'); if (gift) gift.onclick = () => this.gift(th);
  },
  reply(th, who, text) {
    this.typing[th] = who; this.render();
    setTimeout(() => {
      delete this.typing[th]; if (!G.s) return;
      Chat.push(th, { w: who, t: text }); AudioEngine.sfx('msg'); if (this.ov && this.app === 'chat' && this.th === th) { Chat.markRead(th); this.render(); } else this.badge();
    }, 700 + Math.min(1500, text.length * 22));
  },
  async gift(th) {
    const L = Object.keys(Eco.d.gifts);
    if (!L.length) { UI.toast('No gifts yet. Gwen sells them at the Town Gift Boutique.', 'gift'); return; }
    const i = await UI.confirm(`Give ${chatName(th)} a gift?`, [...L.map((k) => `${ITEMS[k].n} ×${Eco.d.gifts[k]}`), 'Never mind'], { back: L.length });
    if (i >= L.length) return;
    const v = giftValue(NPC[th], L[i]); Eco.give(L[i], -1); G.Engine.bond(th, v); Score.add(v * 5, 'Gift');
    Chat.push(th, { w: 'me', t: `🎁 (You gave ${ITEMS[L[i]].n}.)` });
    this.reply(th, th, v === 3 ? `WAIT. ${ITEMS[L[i]].n}?? you remembered. this is my favourite thing` : v === 2 ? `oh! ${ITEMS[L[i]].n}. i really like this. thank you` : 'thank you, that is sweet of you');
  },

  // ---------------------------------------------------------------- 2 & 3. Arcade, Puzzles
  arcade(box) { box.innerHTML = `<h3>${ic('game')} Arcade Hub</h3>${Arcade.listHTML()}`; box.querySelectorAll('[data-g],[data-diff]').forEach((b) => { b.dataset.key = b.dataset.g || `d${b.dataset.diff}`; }); Arcade.bind(box, () => this.render()); },
  puzzles(box) { box.innerHTML = `<h3>${ic('puzzle')} Riddles &amp; Puzzles</h3>${Puzzles.listHTML()}`; box.querySelectorAll('[data-p]').forEach((b) => { b.dataset.key = b.dataset.p; }); Puzzles.bind(box, () => this.render()); },

  // ---------------------------------------------------------------- 4. Transit
  transit(box) {
    const here = G.Engine.inst.id, o = G.Engine.objective(), want = o && o.map !== here ? Bus.shortcut(o.map) : null;
    box.innerHTML = `<h3>${ic('bus')} Halden Bus Network</h3><p class="${Bus.hasPass() ? 'good' : 'dim'}">${Bus.hasPass() ? 'Student Bus Pass active: every ride is free.' : `Tickets $${Bus.fare} a ride. You have $${Eco.d.cash}. (Drivers let you owe.)`} Each ride takes 10 minutes.</p>
      ${want ? `<button class="sel btn wide" data-want="1" data-key="want">★ Ride toward your objective: ${esc(want.stop[0])}</button>` : ''}
      ${LINES.map((l) => `<div class="line" style="border-color:${l.col}"><h4 style="color:${l.col}">● ${l.name}</h4><div class="stops">${l.stops.map((s, i) => `<button class="sel stop" data-l="${l.id}" data-i="${i}" data-key="${l.id}${i}">${esc(s[0])}${here === s[1] && !s[2] ? ' <em>you are here</em>' : ''}${want && want.stop === s ? ' <em>★</em>' : ''}</button>`).join('')}</div></div>`).join('')}`;
    const go = async (line, stop) => {
      if (here === stop[1] && !stop[2]) { UI.toast('You are already there.', 'bus'); return; }
      if (await UI.confirm(`Ride the ${line.name} to <b>${esc(stop[0])}</b>?`, ['Ride', 'Stay']) !== 0) return;
      UI.closeAll(); G.Engine.busy = true; await Bus.ride(stop, line); G.Engine.busy = false;
    };
    box.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { const l = LINES.find((q) => q.id === b.dataset.l); go(l, l.stops[+b.dataset.i]); }; });
    const w = box.querySelector('[data-want]'); if (w) w.onclick = () => go(want.line, want.stop);
  },

  // ---------------------------------------------------------------- 5. Library
  library(box) {
    const marks = Store.get(K.marks, {}) || {};
    if (this.book) {
      const b = BOOKS.find((q) => q.id === this.book), p = clamp(this.page, 0, b.p.length - 1);
      box.innerHTML = `<div class="reader"><h3 style="color:${b.c}">${esc(b.t)}</h3><small>${esc(b.by)}</small><div class="page"><p>${mark(b.p[p])}</p><i>${p + 1} / ${b.p.length}</i></div><div class="opts"><button class="sel btn small" data-turn="-1" data-key="prev" ${p ? '' : 'disabled'}>◀ Back</button><button class="sel btn small" data-shelf="1" data-key="shelf" data-sfx="cancel">Shelf</button><button class="sel btn small" data-turn="1" data-key="next" ${p < b.p.length - 1 ? '' : 'disabled'}>Turn page ▶</button></div><p class="dim center">Each new page takes 5 minutes.</p></div>`;
      box.querySelectorAll('[data-turn]').forEach((k) => { k.onclick = () => { const d = +k.dataset.turn; this.page = p + d; AudioEngine.sfx('page'); if (d > 0) AsteriaTime.advanceMinutes(5); marks[b.id] = this.page; Store.set(K.marks, marks); if (this.page === b.p.length - 1 && !G.s.books[b.id]) { G.s.books[b.id] = 1; Score.add(25, 'Finished a book'); Eco.d.academics += 1; Eco.save(); } this.render(); }; });
      box.querySelector('[data-shelf]').onclick = () => { this.book = null; this.render(); };
      return;
    }
    const have = BOOKS.filter((b) => G.s.f.main >= b.m);
    box.innerHTML = `<h3>${ic('book')} Halden Library Catalogue</h3><p class="dim">${have.length} of ${BOOKS.length} titles on the shelves. Bookmarks are saved.</p><div class="books">${have.map((b) => `<button class="sel bookb" data-b="${b.id}" data-key="${b.id}" style="border-left-color:${b.c}"><b>${esc(b.t)}</b><small>${esc(b.by)}${G.s.books[b.id] ? ' · ✓ read' : marks[b.id] ? ` · bookmark p.${marks[b.id] + 1}` : ''}</small></button>`).join('')}</div>`;
    box.querySelectorAll('[data-b]').forEach((k) => { k.onclick = () => { this.book = k.dataset.b; this.page = marks[this.book] || 0; AsteriaTime.advanceMinutes(this.page ? 0 : 5); AudioEngine.sfx('page'); this.render(); }; });
  },

  // ---------------------------------------------------------------- 6. Profile, notes & schedule
  profile(box) {
    const s = G.s, ch = Story.chapter(s), done = CHAPTERS.filter((c) => c[0] < ch[0] || Story.finished(s)).reverse();
    const friends = Object.keys(s.met).filter((id) => NPC[id]).sort((a, b) => (s.bond[b] || 0) - (s.bond[a] || 0)).slice(0, 8);
    box.innerHTML = `<div class="me-card"><canvas width="144" height="144"></canvas><div><h3>${esc(s.name)}</h3><p>${s.f.struck ? '<b class="nsp">NO SUCH PERSON</b>' : `Lv ${Score.level()} · ${Score.title()}`}</p><p>Score ${Score.get()}</p></div></div>
      <table class="tally"><tr><td>Play Time: ${AsteriaTime.format()}</td><td>Day ${AsteriaTime.day} (${AsteriaTime.weekday()}) · ${AsteriaTime.slotName()}</td></tr><tr><td>${['Spring', 'Summer', 'Autumn', 'Winter'][Weather.season()]} · ${Weather.name()}</td><td>Side cases ${PATHS.filter((c) => Branch.done(c.id)).length}/${PATHS.length}</td></tr><tr><td>Wallet $${Eco.d.cash}</td><td>Energy ${Math.round(Eco.d.energy)}%</td></tr><tr><td>Charm ${Eco.d.charm}</td><td>Academics ${Eco.d.academics}</td></tr><tr><td>Puzzles ${Puzzles.count()}/6</td><td>Quiet Hour depth ${s.qh.best || 0}</td></tr></table>
      <h4>Now · Chapter ${ch[0]}: ${esc(ch[2])}</h4><p>${esc(Story.text(s))}</p>
      <p class="dim">${['Spring', 'Summer', 'Autumn', 'Winter'][Weather.season()]} · ${Weather.name()} · Side cases ${PATHS.filter((c) => Branch.done(c.id)).length}/${PATHS.length}</p>
      <h4>What people are like</h4><ul class="sched">${friends.slice(0, 6).map((id) => { const n = NPC[id]; return `<li><b>${esc(n.name.split(' ')[0])}</b><span>${esc((n.quirk || '').slice(0, 54))}</span></li>`; }).join('')}</ul>
      <h4>Friends right now</h4><ul class="sched">${friends.length ? friends.map((id) => { const w = whereIs(id, AsteriaTime.slot(), s); return `<li><b>${esc(NPC[id].name)}</b><span>${w ? esc(mapName(w.map)) : 'Home for the night'}</span></li>`; }).join('') : '<li class="dim">Talk to people and they will appear here.</li>'}</ul>
      <h4>Notes</h4>${done.length ? done.map((c) => `<p><b>Ch. ${c[0]} ${esc(c[2])}.</b> ${esc(c[3])}</p>`).join('') : '<p class="dim">Chapter notes are written for you as you finish each one.</p>'}`;
    box.querySelector('canvas').getContext('2d').drawImage(portraitFor('me', s.look, 'h'), 0, 0, 144, 144);
  },

  // ---------------------------------------------------------------- 7. Backup & settings
  settings(box) {
    const v = this.vis(), acc = this.accent(), slider = (k, label) => `<label class="field"><span>${label}</span><input class="sel" type="range" min="0" max="10" value="${Math.round(Settings[k] * 10)}" data-vol="${k}" data-key="${k}"><b>${Math.round(Settings[k] * 10)}</b></label>`;
    box.innerHTML = `<h3>${ic('gear')} Backup &amp; Settings</h3>${slider('bgm', 'Music')}${slider('sfx', 'Sound')}
      <div class="opts left"><button class="sel btn small ${Settings.mute ? 'on' : ''}" data-mute="1" data-key="mute">${Settings.mute ? 'Sound: Muted' : 'Sound: On'}</button></div>
      <h4>Phone outline colour</h4><div class="swatches">${ACCENTS.map(([n, c, locked]) => { const ok = !locked || Eco.d.accents; return `<button class="sel swatch ${acc === c ? 'on' : ''}" data-acc="${c}" data-key="a${c.slice(1)}" style="background:${c}" title="${n}" aria-label="${n}" ${ok ? '' : 'disabled'}>${ok ? '' : '🔒'}</button>`; }).join('')}</div><p class="dim">Mint Glow and Sunset Amber unlock at the Bike &amp; Tech Kiosk.</p>
      <h4>HUD buttons</h4><div class="opts left"><button class="sel btn small ${v.phone ? 'on' : ''}" data-hud="phone" data-key="hp">Phone button: ${v.phone ? 'Shown' : 'Hidden'}</button><button class="sel btn small ${v.bike ? 'on' : ''}" data-hud="bike" data-key="hb">Bike button: ${v.bike ? 'Shown' : 'Hidden'}</button><button class="sel btn small" data-reset="1" data-key="reset">Reset button positions</button></div>
      <h4>Save string (Base64)</h4><textarea rows="3" placeholder="Export to copy your save, or paste one here to import it." aria-label="Save string"></textarea><div class="opts left"><button class="sel btn small" data-export="1" data-key="exp">Export &amp; copy</button><button class="sel btn small" data-import="1" data-key="imp">Import to Slot 1</button></div>`;
    box.querySelectorAll('[data-vol]').forEach((r) => { const set = (n) => { r.value = clamp(n, 0, 10); Settings.set(r.dataset.vol, r.value / 10); r.nextElementSibling.textContent = r.value; AudioEngine.volumes(); }; r.oninput = () => set(+r.value); r._step = (d) => set(+r.value + d); });
    box.querySelector('[data-mute]').onclick = () => { Settings.set('mute', !Settings.mute); AudioEngine.volumes(); this.render(); };
    box.querySelectorAll('[data-acc]').forEach((b) => { b.onclick = () => { Store.set(K.accent, b.dataset.acc); this.refresh(); this.render(); }; });
    box.querySelectorAll('[data-hud]').forEach((b) => { b.onclick = () => { this.setVis(b.dataset.hud, !this.vis()[b.dataset.hud]); this.render(); }; });
    box.querySelector('[data-reset]').onclick = () => { this.resetPositions(); Input.resetLayout(); UI.toast('Button positions reset.', 'gear'); };
    const ta = box.querySelector('textarea');
    box.querySelector('[data-export]').onclick = () => { ta.value = SaveManager.exportString(G.Engine.snapshot()); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* not available */ } UI.toast(ok ? 'Save string copied. Keep it somewhere safe.' : 'Save string ready. Select all and copy it.', 'save'); ta.blur(); };
    box.querySelector('[data-import]').onclick = async () => {
      let save; try { save = SaveManager.importString(ta.value, '1'); } catch { AudioEngine.sfx('buzzer'); UI.toast('That is not a valid Asteria save string.', 'save'); return; }
      if (await UI.confirm(`Imported into Slot 1 (${esc(save.name || 'student')}). Load it now?`, ['Load', 'Later']) === 0) G.Engine.loadGame('1');
    };
  },
};
