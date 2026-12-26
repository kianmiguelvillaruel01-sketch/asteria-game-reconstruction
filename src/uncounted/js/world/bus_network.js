// Halden Bus Network: five colour-coded lines. Every ride advances the clock by ten minutes.
import { G } from '../core/context.js';
import { AsteriaTime } from '../core/asteria_time.js';
import { AudioEngine } from '../core/audio_engine.js';
import { mapDef, arrival } from './map_data.js';
import { Eco } from '../gameplay/cafe_shops.js';

export const LINES = [
  { id: 'school', name: 'School Loop', col: '#e8b548', stops: [['School Gate', 'cam'], ['Morning Loaf / Lantern St.', 'lane'], ['School Library', 'main', 'lib'], ['Starlight Brew Café', 'lane', 'caf'], ['Convenience Mart', 'lane', 'mrt'], ['Gift Boutique', 'lane', 'gft'], ['Bike & Tech Kiosk', 'lane', 'ksk']] },
  { id: 'harbour', name: 'Harbour Line', col: '#5fc9a5', stops: [['Harbour Row', 'hrb'], ['Riverside Park', 'riv'], ['The Glasshouse', 'gl']] },
  { id: 'old', name: 'Old Quarter Line', col: '#5f9fe0', stops: [['Old Quarter', 'old'], ['Old Blackwood Manor', 'mnr'], ['Halden Chapel', 'chpl'], ['Beacon Hill', 'bh'], ['Greenhill Cemetery', 'gh']] },
  { id: 'salt', name: 'Saltmarsh Line', col: '#e88ab0', stops: [['Halden Station Plaza', 'stn'], ['Museum Square', 'mu'], ['Saltmarsh Halt', 'slt']] },
  { id: 'civic', name: 'Civic Line', col: '#f0785a', stops: [['Old Halden House', 'ohch'], ['Campus Return', 'cam']] },
];
export const Bus = {
  fare: 2,
  hasPass: () => !!(G.s.key && G.s.key.pass),
  // Tile beside the stop sign, or the doorstep of the shop the stop is named after.
  spot(map, near) {
    if (near) return arrival(near, map);
    const m = mapDef(map), p = m.props.find((q) => q.n === 'busstop');
    if (!p) return arrival('lane', map); const wet = m.road && p.y + 1 >= m.road.y0 && p.y + 1 <= m.road.y1; // step off on the pavement, never in the road
    return wet ? { x: p.x + 1, y: p.y, dir: 'down' } : { x: p.x, y: Math.min(m.h - 2, p.y + 1), dir: 'down' };
  },
  lineFor(map) { for (const l of LINES) for (const s of l.stops) if (s[1] === map && !s[2]) return { line: l, stop: s }; return null; },
  // Best stop for a target map: the map itself, or the closest mapped stop on its walking route.
  shortcut(map) {
    const own = this.lineFor(map); if (own) return own;
    const seen = new Set([map]), q = [map];
    while (q.length) { for (const d of mapDef(q.shift()).doors) if (d.to && !seen.has(d.to)) { const l = this.lineFor(d.to); if (l) return l; seen.add(d.to); q.push(d.to); } }
    return null;
  },
  async ride(stop, line) { if (G.s.f.struck) G.UI.toast('The reader says no. The driver waves you on. “Seat four.”', 'bus', 3600);
    const free = this.hasPass() || Eco.d.cash < this.fare;
    if (!free) Eco.cash(-this.fare);
    AudioEngine.sfx('bus');
    await G.Engine.travelScene(line, stop[0]);
    AsteriaTime.advanceMinutes(10);
    const p = this.spot(stop[1], stop[2]);
    await G.Engine.goto(stop[1], p.x, p.y, p.dir, { free: true });
    G.UI.toast(this.hasPass() ? `Student Bus Pass · ${stop[0]}` : free ? 'The driver waves you aboard. “Pay me next time.”' : `Bus ticket −$${this.fare} · ${stop[0]}`, 'bus');
    G.s.stats.rides = (G.s.stats.rides || 0) + 1;
  },
};
