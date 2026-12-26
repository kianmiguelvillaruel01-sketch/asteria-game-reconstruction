// Turn-based encounters: rules only. No drawing, no DOM, so the balance can be simulated.
// Nothing is killed here. Fog is cleared, and what was standing in it goes home.
export const need = (lv) => 20 + lv * 18;           // xp to leave level lv
export const MAX_LV = 12;

// kind: one = pick a foe, all = every foe, self, ally = lowest friend, party
export const SKILLS = {
  spark: { n: 'Spark', i: 'lantern', c: 0, kind: 'one', pow: 1, gain: 1, d: 'Clear some fog. +1 light.', s: 'light' },
  ward: { n: 'Ward', i: 'charm', c: 0, kind: 'self', gain: 1, d: 'Take no damage until your next turn. +1 light.', s: 'ward' },
  echo: { n: 'Echo', i: 'bell', c: 2, kind: 'all', pow: 1.15, d: 'Clear fog from everything.', s: 'chime' },
  mend: { n: 'Mend', i: 'heart', c: 1, kind: 'ally', heal: 1, d: 'Restore whoever needs it most.', s: 'good' },
  name: { n: 'Name', i: 'pen', c: 1, kind: 'one', pow: 0.5, st: ['named', 3], strip: 1, lv: 2, d: 'Say what it is. Breaks armour. It takes half as much again for 3 turns.', s: 'secret' },
  beacon: { n: 'Beacon', i: 'star', c: 4, kind: 'all', pow: 1.9, all: 0.5, lv: 5, d: 'Clear a great deal of fog and steady everybody.', s: 'level' },
  snap: { n: 'Snap', i: 'photo', c: 0, kind: 'one', pow: 1.1, gain: 1, d: 'Clear some fog. +1 light.', s: 'shutter' },
  flash: { n: 'Flash', i: 'bolt', c: 1, kind: 'one', pow: 0.6, st: ['dazed', 1], d: 'It loses its next turn, and anything it was gathering.', s: 'shutter' },
  golden: { n: 'Golden Hour', i: 'star', c: 2, kind: 'party', buff: ['bright', 3], d: 'Everybody clears half as much again for 3 turns.', s: 'good' },
  stride: { n: 'Stride', i: 'tag', c: 0, kind: 'one', pow: 1.05, gain: 1, d: 'Clear some fog. +1 light.', s: 'step' },
  door: { n: 'Hold the Door', i: 'door', c: 1, kind: 'party', buff: ['held', 1], d: 'Everybody takes half damage this round.', s: 'door' },
  dryway: { n: 'The Dry Way', i: 'water', c: 2, kind: 'party', all: 0.8, cleanse: 1, d: 'Restore everybody. Ends chills and hushes.', s: 'good' },
  count: { n: 'Count', i: 'quest', c: 0, kind: 'one', pow: 1.05, gain: 2, d: 'Clear a little fog. +2 light.', s: 'tick' },
  chart: { n: 'Chart', i: 'paper', c: 1, kind: 'one', pow: 0.7, st: ['named', 3], strip: 1, d: 'Find out what it is. Breaks armour, and it takes half as much again.', s: 'secret' },
  starfall: { n: 'Starfall', i: 'star', c: 3, kind: 'all', pow: 1.6, pierce: 1, d: 'Clear fog from everything. Ignores armour.', s: 'chime' },
  sweep: { n: 'Sweep', i: 'torch', c: 0, kind: 'all', pow: 0.8, gain: 1, d: 'Clear a little fog from everything. +1 light.', s: 'light' },
  lens: { n: 'Lens', i: 'eye', c: 3, kind: 'one', pow: 2.7, pierce: 1, d: 'One narrow beam. Ignores armour.', s: 'level' },
  steady: { n: 'All Clear', i: 'moon', c: 1, kind: 'party', all: 0.75, buff: ['held', 1], d: 'Restore everybody a little. Half damage this round.', s: 'good' },
};
export const HEROES = {
  me: { sk: ['spark', 'ward', 'echo', 'mend', 'name', 'beacon'], hp: 26, up: 4, pw: 1 },
  tam: { sk: ['snap', 'flash', 'golden'], hp: 21, up: 3, pw: 1, role: 'Dazzles things that are about to hit hard' },
  elin: { sk: ['stride', 'door', 'dryway'], hp: 30, up: 4, pw: 0.95, role: 'Keeps everybody standing' },
  marit: { sk: ['count', 'chart', 'starfall'], hp: 24, up: 3, pw: 1, role: 'Builds light and breaks armour' },
  ivo: { sk: ['sweep', 'lens', 'steady'], hp: 30, up: 3, pw: 1.05, role: 'One very bright beam' },
};
// A foe's plan is a repeating list. The next entry is always shown to the player.
export const FOES = {
  wisp: { n: 'Fogling', hp: 14, hit: 7, xp: 6, plan: ['hit', 'hit', 'rest'], d: 'What fog does when nobody is watching it. It comes in crowds, because it is frightened.', tip: 'Clear several at once with Echo.' },
  wader: { n: 'Wader', hp: 34, hit: 8, xp: 11, plan: ['hit', 'gather', 'heavy'], d: 'Tall, and slow, and always just about to arrive.', tip: 'When it gathers, Ward, or have Tam Flash it.' },
  eater: { n: 'Lampeater', hp: 26, hit: 6, xp: 11, plan: ['drain', 'hit', 'drain'], d: 'It does not want you. It wants what you are holding.', tip: 'Spend your light before it does.' },
  blank: { n: 'Blank', hp: 22, hit: 10, arm: 1, xp: 14, plan: ['hit', 'rest', 'hit'], d: 'A place where a word should be. Nothing sticks to it until you say what it is.', tip: 'Name it first.' },
  murmur: { n: 'Murmur', hp: 22, hit: 6, xp: 12, plan: ['hush', 'heal', 'hit'], d: 'Everybody agreeing, quietly, not to bring it up.', tip: 'Clear it first. It mends the others.' },
  tide: { n: 'The Low Tide', hp: 112, hit: 10, xp: 40, boss: 1, plan: ['hit', 'chill', 'gather', 'heavy', 'rest'], d: 'The marsh, remembering how it was walked across.', tip: 'It rests after its big wave. That is your turn.' },
  clerk: { n: 'The Blotter', hp: 128, hit: 10, arm: 1, xp: 50, boss: 1, plan: ['hit', 'drain', 'hush', 'hit', 'rearm'], d: 'It takes up ink. That is all it has ever done. It has never once read what it was taking up.', tip: 'It puts its armour back on. Keep something to break it with.' },
  repeat: { n: 'The Long Echo', hp: 170, hit: 9, xp: 70, boss: 1, plan: ['copy', 'copy', 'copy', 'rest'], d: 'Somebody shouted into this cave once, and did not wait to hear what came back. It has been trying to finish the conversation.', tip: 'It copies the last thing that you did. So be careful what you do last.' },
  round: { n: 'The Round Number', hp: 135, hit: 9, xp: 120, boss: 1, plan: ['hit', 'split', 'hit', 'gather', 'carry', 'rest'], d: 'It is not cruel. It only wants everything to come out even.', tip: 'It rounds down. Anything under 5 does nothing at all.' },
};
export const GROUPS = {
  first: ['wisp', 'wisp'], a: ['wisp', 'wisp', 'wisp'], b: ['wader', 'wisp'], c: ['eater', 'wisp', 'wisp'], d: ['wader', 'eater'],
  e: ['blank', 'wisp'], f: ['murmur', 'wader'], g: ['blank', 'murmur', 'wisp'], h: ['eater', 'blank'], i: ['wader', 'wader', 'murmur'], j: ['blank', 'blank', 'eater'],
  tide: ['tide'], clerk: ['clerk', 'wisp'], repeat: ['repeat'], k: ['wisp', 'eater', 'wisp'], l: ['murmur', 'wisp', 'wisp'], round: ['round'],
};
export const INTENT = { hit: ['Strike', 0], rest: ['Rest', 0], gather: ['Gathering...', 1], heavy: ['HEAVY BLOW', 1], drain: ['Drink light', 0], hush: ['Hush', 0], heal: ['Mend friends', 0], chill: ['Chill all', 0], rearm: ['Close up', 0], split: ['Divide', 0], carry: ['CARRY THE ONE', 1], copy: ['Will copy you', 1], dazed: ['Dazzled', 0] };

const R = Math.round;
export function make({ group, party, lv, up = {}, plus = 0, help = 0, easy = 0, ch = [], rnd = Math.random }) {
  const scale = (1 + (lv - 1) * 0.09) * (1 + plus * 0.3);
  const s = { rnd, lv, ch, last: null, round: 1, light: 1 + (up.light || 0), max: 6, over: null, act: 0, log: [],
    power: (4 + lv * 0.95 + (up.power || 0) * 0.9) * (1 + help * 0.15), foes: [], party: party.map((id) => { const h = HEROES[id], m = R((h.hp + h.up * (lv - 1) + (up.resolve || 0) * 4) * (1 + help * 0.25 + (easy ? 0.4 : 0) + (ch.includes('scarf') ? 0.2 : 0))); return { id, hp: m, max: m, st: {} }; }) };
  GROUPS[group].forEach((k) => s.foes.push(spawn(k, scale, s))); s.scale = scale; if (ch.includes('thimble')) s.party.forEach((m) => { m.st.ward = 1; }); return s;
}
function spawn(k, scale, s) { const f = FOES[k], m = R(f.hp * scale); return { k, n: f.n, hp: m, max: m, arm: !!f.arm, st: {}, at: f.boss ? 0 : Math.floor(s.rnd() * f.plan.length), hit: f.hit * (1 + (scale - 1) * 0.75) }; }
export const intent = (f) => (f.st.dazed ? 'dazed' : FOES[f.k].plan[f.at % FOES[f.k].plan.length]);
export const alive = (l) => l.filter((q) => q.hp > 0);
export const skillsOf = (id, lv) => HEROES[id].sk.filter((k) => !SKILLS[k].lv || lv >= SKILLS[k].lv);
export const cost = (s, k) => (k === 'echo' && s.ch.includes('shell') ? 1 : SKILLS[k].c);
export const can = (s, m, k) => s.light >= cost(s, k) && !(m.st.hushed && SKILLS[k].c > 0);

function hurt(s, f, amount, o, ev) {
  let v = amount * (f.st.named ? 1.5 : 1); if (f.arm && !o.pierce) v = 1; v = Math.max(1, R(v));
  if (f.k === 'round') { v = Math.floor(v / 5) * 5; if (alive(s.foes).length > 1) v = Math.floor(v / 10) * 5; }
  f.hp = Math.max(0, f.hp - v); ev.push({ t: 'foe', f: s.foes.indexOf(f), v }); if (!f.hp) ev.push({ t: 'gone', f: s.foes.indexOf(f) });
}
const mend = (s, m, v, ev) => { if (m.hp <= 0) return; const a = Math.min(m.max - m.hp, R(v)); m.hp += a; ev.push({ t: 'heal', p: s.party.indexOf(m), v: a }); };
// One friend acts. Returns the events to animate.
export function cast(s, who, k, target) {
  const m = s.party[who], q = SKILLS[k], ev = [{ t: 'cast', p: who, k }]; if (s.over || m.hp <= 0 || !can(s, m, k)) return null;
  const pw = s.power * HEROES[m.id].pw * (m.st.bright ? 1.5 : 1) * (m.id === 'me' && s.ch.includes('ribbon') ? 1.2 : 1); s.last = k; s.light = Math.min(s.max, s.light - cost(s, k) + (q.gain || 0));
  const live = alive(s.foes), f = s.foes[target] && s.foes[target].hp > 0 ? s.foes[target] : live[0];
  if (q.kind === 'one' && f) { if (q.strip && f.arm) { f.arm = false; ev.push({ t: 'say', x: `${f.n} has a name for it now.` }); } if (q.st) f.st[q.st[0]] = q.st[1]; if (q.st && q.st[0] === 'dazed') { const p = FOES[f.k].plan; if (p[f.at % p.length] === 'heavy' || p[f.at % p.length] === 'gather' || p[f.at % p.length] === 'carry') { while (['heavy', 'gather', 'carry'].includes(p[f.at % p.length])) f.at++; ev.push({ t: 'say', x: 'It loses what it was gathering.' }); } } hurt(s, f, pw * q.pow, q, ev); }
  if (q.kind === 'all') live.forEach((z) => hurt(s, z, pw * q.pow, q, ev));
  if (k === 'ward') m.st.ward = 1;
  if (q.kind === 'ally') { const low = alive(s.party).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; mend(s, low, (7 + s.lv * 2) * q.heal, ev); }
  if (q.all) alive(s.party).forEach((z) => mend(s, z, (6 + s.lv * 1.6) * q.all, ev));
  if (q.cleanse) s.party.forEach((z) => { delete z.st.hushed; delete z.st.chill; });
  if (q.buff) alive(s.party).forEach((z) => { z.st[q.buff[0]] = q.buff[1]; });
  if (!alive(s.foes).length) s.over = 'win'; return ev;
}
export function useItem(s, who, energy) { s.last = null; const ev = [{ t: 'cast', p: who, k: 'item' }]; mend(s, alive(s.party).sort((a, b) => a.hp / a.max - b.hp / b.max)[0], 6 + energy * 0.5, ev); return ev; }
// Things made at a workbench. They take a turn, like food.
export function useTool(s, who, id) {
  const ev = [{ t: 'cast', p: who, k: 'item' }]; s.last = null;
  if (id === 'flare') alive(s.foes).forEach((f) => hurt(s, f, 9 + s.lv * 3, { pierce: 1 }, ev)); if (id === 'salve') alive(s.party).forEach((m) => mend(s, m, 12 + s.lv * 2.5, ev)); if (id === 'tonic') s.light = s.max;
  if (!alive(s.foes).length) s.over = 'win'; return ev;
}
// Every foe carries out the plan it was showing.
export function foeTurn(s) {
  const out = [];
  const strike = (f, m, v, ev) => { v *= m.st.held ? 0.5 : 1; if (m.st.chill) v *= 1.2; v = m.st.ward ? 0 : Math.max(1, R(v)); m.hp = Math.max(0, m.hp - v); if (!m.hp && s.ch.includes('stone') && !s.saved) { s.saved = 1; m.hp = 1; ev.push({ t: 'say', x: 'The stone is warm. Somebody stays on their feet.' }); } ev.push({ t: 'hurt', p: s.party.indexOf(m), v }); };
  s.foes.slice().forEach((f) => {
    if (f.hp <= 0 || s.over) return; const it = intent(f), i = s.foes.indexOf(f), ev = [{ t: 'foeact', f: i, it }], up = alive(s.party), pick = up[Math.floor(s.rnd() * up.length)];
    if (it === 'hit') strike(f, pick, f.hit * (0.85 + s.rnd() * 0.3), ev);
    if (it === 'heavy') strike(f, pick, f.hit * 2.7, ev);
    if (it === 'carry') up.forEach((m) => strike(f, m, f.hit * 1.9, ev));
    if (it === 'chill') up.forEach((m) => { strike(f, m, f.hit * 0.5, ev); if (!m.st.ward && !s.ch.includes('socks')) m.st.chill = 2; });
    if (it === 'drain') { const v = Math.min(2, s.light); s.light -= v; ev.push({ t: 'say', x: v ? `${f.n} drinks ${v} light.` : `${f.n} finds nothing to drink.` }); if (!v) strike(f, pick, f.hit * 0.6, ev); }
    if (it === 'hush' && s.ch.includes('socks')) strike(f, pick, f.hit * 0.4, ev); else if (it === 'hush' && !pick.st.ward) { pick.st.hushed = 2; ev.push({ t: 'hush', p: s.party.indexOf(pick) }); strike(f, pick, f.hit * 0.4, ev); }
    if (it === 'copy') { const z = SKILLS[s.last]; if (z && z.pow) { ev.push({ t: 'say', x: `It says it back to you: ${z.n}!` }); (z.kind === 'all' ? up : [pick]).forEach((m) => strike(f, m, f.hit * (0.55 + z.pow), ev)); } else ev.push({ t: 'say', x: 'It says it back to you. There was nothing in it to hurt anybody.' }); }
    if (it === 'heal') alive(s.foes).forEach((z) => { z.hp = Math.min(z.max, z.hp + R(4 * s.scale)); });
    if (it === 'rearm') { f.arm = true; delete f.st.named; }
    if (it === 'split' && alive(s.foes).length < 3) { s.foes.push(spawn('wisp', s.scale, s), spawn('wisp', s.scale, s)); ev.push({ t: 'say', x: 'It puts its remainders in front of it.' }); }
    if (it !== 'dazed') f.at++; delete f.st.dazed; if (f.st.named && --f.st.named <= 0) delete f.st.named; out.push(ev);
    if (!alive(s.party).length) s.over = 'lose';
  });
  s.party.forEach((m) => { delete m.st.ward; for (const k of ['bright', 'held', 'hushed', 'chill']) if (m.st[k] && --m.st[k] <= 0) delete m.st[k]; });
  s.foes = s.foes.filter((f) => f.hp > 0 || f.k !== 'wisp' || s.foes.length < 4); s.round++; if (s.ch.includes('stub') && s.round % 2 === 1) s.light = Math.min(s.max, s.light + 1); return out;
}
export const reward = (group, plus = 0) => { const L = GROUPS[group], xp = L.reduce((a, k) => a + FOES[k].xp, 0); return { xp: R(xp * (1 + plus * 0.2)), oil: Math.max(1, R(xp / 12)) }; };
