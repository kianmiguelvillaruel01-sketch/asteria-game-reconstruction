import { clamp } from '../core/context.js';
import { KIND } from './art_vehicles.js';

// Alarm, impatience, then a full-blown jam. Keep lines short at the game's native resolution.
export const DRIVER_LINES = {
  bus: [
    ['Careful! Bus coming through.', 'Can you step back, please?', 'Number Five needs a little room!'],
    ['Thirty people are waiting on you!', 'This is not a bus stop!', 'We have a timetable, you know!'],
    ['GET THE HELL OUT OF THE BUS LANE!', 'MOVE YOUR ASS! WE ARE LATE!', 'GET THE FUCK OUT OF OUR WAY!', 'THE WHOLE DAMN BUS IS WAITING!'],
  ],
  taxi: [
    ['Hey! Meter is running!', 'Need a lift or something?', 'Whoa! Watch the cab!'],
    ['You paying for this wait?', 'My fare has a train to catch!', 'This ride costs more by the second!'],
    ['MOVE! WHO PAYS FOR THIS SHIT?!', 'GET THE HELL OUT OF MY WAY!', 'GET THE FUCK OFF THE ROAD!', 'MY FARE IS FUMING! MOVE YOUR ASS!'],
  ],
  van: [
    ['Easy! Fresh bread on board!', 'Careful with the cakes!', 'Delivery coming through!'],
    ['My loaves are getting cold!', 'Three more stops before class!', 'Those rolls just hit the floor!'],
    ['MY DAMN BREAD! MOVE!', 'GET THE FUCK OUT OF THE WAY!', 'GET THE HELL OFF THE ROAD!', 'WHO THE HELL PARKS A PERSON?!'],
  ],
  pickup: [
    ['Watch it! Heavy load!', 'Hey, mind the truck!', 'I nearly lost a toolbox!'],
    ['You planning to camp there?', 'Do I look like a parking lot?', 'All right, pack it up and move!'],
    ['GET YOUR ASS OFF THE ASPHALT!', 'WHAT THE HELL ARE YOU DOING?!', 'GET THE FUCK OUT OF MY LANE!', 'MOVE! THE DAMN ROAD IS BLOCKED!'],
  ],
  scooter: [
    ['Whoa! Coming through!', 'Mind the wheels!', 'Hey! Look both ways!'],
    ['Just one step to the side!', 'I could walk faster than this!', 'I need two feet of road. TWO!'],
    ['GET THE HELL OUT OF MY WAY!', 'FUCKING MOVE ALREADY!', 'MOVE YOUR ASS! I AM LATE!', 'WHAT THE HELL?! LET ME THROUGH!'],
  ],
  sedan: [
    ['Hey! Watch the road!', 'Excuse me! Coming through.', 'Please use the pavement!'],
    ['Green means GO!', 'Do you see the line behind me?', 'Come on! I have work!'],
    ['GET THE FUCK OUT OF THE ROAD!', 'MOVE YOUR DAMN ASS!', 'WHAT THE HELL IS WRONG WITH YOU?!', 'GET THE HELL OUT OF THE WAY!'],
  ],
  hatch: [
    ['Oh! Sorry! Please move!', 'Careful there!', 'You gave me such a fright!'],
    ['Please! We are all stuck!', 'You have the WHOLE pavement!', 'I am missing my first class!'],
    ['GET THE HELL OFF THE ROAD!', "FOR FUCK'S SAKE, MOVE!", 'GET YOUR ASS OUT OF THE WAY!', 'ENOUGH! GET THE FUCK OUT!'],
  ],
};

export const BACK_LINES = ['What is going on up there?', 'Can we get moving?', 'The line is down the block!', 'Who is holding us up?', 'We have places to be!'];
export const CLEAN_LINES = ['OUT OF THE ROAD! NOW!', 'MOVE IT! YOU HAVE STOPPED TRAFFIC!', 'GET OUT OF OUR WAY!', 'WE ARE ALL STUCK! MOVE!', 'COME ON! LET US THROUGH!'];

function splitLine(ctx, s, max) {
  if (ctx.measureText(s).width <= max) return [s];
  const lines = []; let part = '';
  for (const word of s.split(' ')) {
    if (part && ctx.measureText(`${part} ${word}`).width > max) { lines.push(part); part = ''; }
    part += (part ? ' ' : '') + word;
  }
  return lines.concat(part);
}

// Speech is composited after lights and fog, above the driver's seat rather than at the rear bumper.
export function drawDrivers(ctx, actors, cx, cy, vw, vh) {
  const used = [];
  const speakers = actors.filter((a) => a.car && a.car.sayT > 0 && a.car.say);
  if (!speakers.length) return;
  speakers.sort((a, b) => a.car.depth - b.car.depth);
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  for (const a of speakers) {
    const c = a.car, x = Math.round(a.x - cx + c.len * (c.d > 0 ? .64 : .36));
    if (x < -8 || x > vw + 8) continue;
    const mood = c.anger, foot = Math.round(c.lane.base - cy), roof = foot - KIND[c.kind].h;
    ctx.font = `700 ${mood === 2 ? 9 : 8.5}px "M PLUS 1p", sans-serif`;
    const lines = splitLine(ctx, c.say, Math.min(vw - 28, 111));
    const w = Math.ceil(Math.max(...lines.map((s) => ctx.measureText(s).width))) + 14, h = lines.length * 11 + 8;
    const left = Math.round(clamp(x - w / 2, 4, vw - w - 4)), right = left + w;
    const tail = clamp(x, left + 8, right - 8);
    let y = roof - h - 7, below = false;
    for (let i = 0; i < used.length; i++) {
      const hit = used.find((b) => b.l < right + 3 && b.r > left - 3 && b.t < y + h + 6 && b.b > y - 6);
      if (!hit) break;
      y = hit.t - h - 7;
    }
    if (y < Math.min(48, vh * .16)) { below = true; y = Math.min(vh - h - 4, foot + 7); }
    used.push({ l: left, r: right, t: y, b: y + h });
    ctx.globalAlpha = clamp(c.sayT * 4, 0, 1);
    ctx.fillStyle = ['#fff6dc', '#ffdc83', '#832031'][mood];
    ctx.strokeStyle = mood === 2 ? '#ffc2a1' : '#291831'; ctx.lineWidth = 1.35;
    ctx.beginPath(); ctx.roundRect(left, y, w, h, 4); ctx.fill(); ctx.stroke();
    const edge = below ? y : y + h;
    ctx.beginPath(); ctx.moveTo(tail - 4, edge); ctx.lineTo(tail, edge + (below ? -5 : 5)); ctx.lineTo(tail + 4, edge); ctx.stroke(); ctx.fill();
    ctx.fillStyle = mood === 2 ? '#fffbe4' : '#281c30';
    lines.forEach((s, i) => ctx.fillText(s, left + w / 2, y + 9 + 11 * i));
  }
  ctx.restore();
}