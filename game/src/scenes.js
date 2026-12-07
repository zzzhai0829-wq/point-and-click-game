// The painted scenes: the keeper's cottage and the lamp room, drawn with canvas
// shapes, gradients and a little seeded grain — no image files, no network.
// Every painter takes (ctx, t, state) where t is seconds for the animation
// (fire flicker, rain, the turning beam) and state is the world's state.
//
// Layout: the painted scene lives in the top 540 px; the dialogue box sits
// at y 548..640 and the inventory strip at y 652..708, so nothing the player
// needs to see is ever covered by the interface.
import { PALETTE, VIEW_H, VIEW_W } from './config.js';
import { createRandom } from './random.js';

const grainRand = createRandom(20261206);
const GRAINS = [];
for (let i = 0; i < 500; i += 1) {
  GRAINS.push({ x: grainRand() * VIEW_W, y: grainRand() * VIEW_H, r: 0.6 + grainRand() * 1.6 });
}
const STARS = [];
for (let i = 0; i < 40; i += 1) {
  STARS.push({ x: 60 + grainRand() * (VIEW_W - 120), y: 30 + grainRand() * 200, r: 0.6 + grainRand() * 1.4, p: grainRand() * 6.28 });
}
const RAIN = [];
for (let i = 0; i < 26; i += 1) {
  RAIN.push({ x: grainRand(), y: grainRand(), s: 0.5 + grainRand() * 0.7 });
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
}

function planks(ctx, x, y, w, h, base, dark, count) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  for (let i = 1; i < count; i += 1) {
    const py = y + (h / count) * i;
    ctx.beginPath();
    ctx.moveTo(x, py);
    ctx.lineTo(x + w, py);
    ctx.stroke();
  }
}

function rainIn(ctx, x, y, w, h, t) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = PALETTE.rain;
  ctx.lineWidth = 1.4;
  for (const d of RAIN) {
    const rx = x + d.x * w;
    const ry = y + (((d.y + t * 0.25 * d.s) % 1) * h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 14);
    ctx.stroke();
  }
  ctx.restore();
}

function stormSky(ctx, x, y, w, h, t, flash) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#3a4d66');
  g.addColorStop(0.6, PALETTE.skyStorm);
  g.addColorStop(1, PALETTE.seaDark);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  // A pale moon struggling through cloud.
  ctx.fillStyle = 'rgba(230, 225, 200, 0.85)';
  ctx.beginPath();
  ctx.arc(x + w * 0.72, y + h * 0.26, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(58, 77, 102, 0.7)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + h * 0.3, 46, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // The sea at the bottom of the glass.
  ctx.fillStyle = PALETTE.seaStorm;
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.78);
  for (let i = 0; i <= 8; i += 1) {
    ctx.lineTo(x + (w / 8) * i, y + h * 0.78 + Math.sin(i * 1.7 + t * 2) * 4);
  }
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
  rainIn(ctx, x, y, w, h, t);
  if (flash > 0) {
    ctx.fillStyle = `rgba(220, 230, 255, ${flash * 0.35})`;
    ctx.fillRect(x, y, w, h);
  }
}

// Mara, the keeper: a hooded figure in a deep teal cloak, holding a small
// lantern that throws warm light on the floorboards. (x, y) is her feet.
export function drawMara(ctx, x, y, t, lampLit) {
  ctx.save();
  ctx.translate(x, y);
  const sway = Math.sin(t * 0.9) * 2;
  // Cloak.
  const cloak = ctx.createLinearGradient(0, -190, 0, 0);
  cloak.addColorStop(0, '#2e4a52');
  cloak.addColorStop(1, '#1d3238');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(-34 + sway, 0);
  ctx.quadraticCurveTo(-52, -110, -30, -178);
  ctx.quadraticCurveTo(-12, -196, 8, -186);
  ctx.quadraticCurveTo(40, -150, 46, -60);
  ctx.quadraticCurveTo(50, -20, 38, 0);
  ctx.closePath();
  ctx.fill();
  // Cloak folds.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (const fx of [-18, 0, 18]) {
    ctx.beginPath();
    ctx.moveTo(fx, -150);
    ctx.quadraticCurveTo(fx + 4, -80, fx - 2, -8);
    ctx.stroke();
  }
  // Hood and face in shadow, rim-lit by the lantern.
  ctx.fillStyle = '#24393f';
  ctx.beginPath();
  ctx.arc(0, -188, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(2, -186, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(20, 20, 20, 0.55)';
  ctx.beginPath();
  ctx.arc(2, -190, 15, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();
  // Eyes: two small warm glints.
  ctx.fillStyle = '#2b1c10';
  ctx.beginPath();
  ctx.arc(-3, -186, 1.8, 0, Math.PI * 2);
  ctx.arc(8, -186, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Arm out to the lantern.
  ctx.strokeStyle = '#1d3238';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(18, -120);
  ctx.quadraticCurveTo(44, -96, 52, -70);
  ctx.stroke();
  // The little lantern.
  ctx.fillStyle = '#3a2a12';
  ctx.fillRect(44, -78, 18, 26);
  ctx.fillStyle = lampLit ? '#ffe9a8' : '#ffcf6e';
  rr(ctx, 47, -74, 12, 18, 3);
  ctx.fill();
  glow(ctx, 53, -65, 60 + Math.sin(t * 3) * 6, PALETTE.lampGlow, 0.5);
  ctx.restore();
}

function drawFire(ctx, x, y, w, t) {
  const flick = Math.sin(t * 7) * 0.5 + Math.sin(t * 13) * 0.3;
  glow(ctx, x + w / 2, y, 90, PALETTE.fireGlow, 0.45);
  const flames = [
    { dx: 0, h: 52 + flick * 8, c: '#ff9a3c' },
    { dx: -16, h: 38 + flick * 6, c: '#ffb347' },
    { dx: 16, h: 40 - flick * 5, c: '#ff7b2f' },
  ];
  for (const f of flames) {
    ctx.fillStyle = f.c;
    ctx.beginPath();
    ctx.moveTo(x + w / 2 + f.dx - 13, y);
    ctx.quadraticCurveTo(x + w / 2 + f.dx - 10, y - f.h * 0.6, x + w / 2 + f.dx, y - f.h);
    ctx.quadraticCurveTo(x + w / 2 + f.dx + 10, y - f.h * 0.6, x + w / 2 + f.dx + 13, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y - 8, 12, 16 + flick * 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Logs.
  ctx.fillStyle = '#4a2c14';
  ctx.save();
  ctx.translate(x + w / 2, y + 2);
  ctx.rotate(0.12);
  ctx.fillRect(-34, -6, 68, 12);
  ctx.rotate(-0.24);
  ctx.fillRect(-34, -6, 68, 12);
  ctx.restore();
}

function drawCat(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  const tail = Math.sin(t * 1.4) * 6;
  // Curled body.
  ctx.fillStyle = '#c97e35';
  ellipse(ctx, 0, 0, 52, 24);
  ctx.fill();
  ctx.fillStyle = '#a86428';
  ctx.beginPath();
  ctx.ellipse(-8, -6, 30, 14, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Stripes.
  ctx.strokeStyle = 'rgba(90, 50, 10, 0.6)';
  ctx.lineWidth = 3;
  for (const sx of [-30, -12, 6, 24]) {
    ctx.beginPath();
    ctx.moveTo(sx, -20);
    ctx.lineTo(sx + 4, -2);
    ctx.stroke();
  }
  // Head, ears, closed sleepy eye.
  ctx.fillStyle = '#c97e35';
  ctx.beginPath();
  ctx.arc(44, -12, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(32, -24);
  ctx.lineTo(36, -36);
  ctx.lineTo(42, -25);
  ctx.moveTo(48, -26);
  ctx.lineTo(54, -36);
  ctx.lineTo(56, -24);
  ctx.fill();
  ctx.strokeStyle = '#5a320a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(48, -12, 5, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  // Tail curling.
  ctx.strokeStyle = '#c97e35';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-48, 4);
  ctx.quadraticCurveTo(-66, 10 + tail, -58, -14);
  ctx.stroke();
  ctx.restore();
}

export function drawCottage(ctx, t, state) {
  // Wall and floor (floor band y 470..540).
  const wall = ctx.createLinearGradient(0, 0, 0, 470);
  wall.addColorStop(0, '#7a5236');
  wall.addColorStop(1, '#5a3a24');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, 470);
  planks(ctx, 0, 0, VIEW_W, 470, 'rgba(0,0,0,0)', 'rgba(0,0,0,0.18)', 6);
  planks(ctx, 0, 470, VIEW_W, 70, PALETTE.floorWood, PALETTE.floorDark, 2);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 466, VIEW_W, 8);
  // Dark beams across the top.
  ctx.fillStyle = '#3d2716';
  ctx.fillRect(0, 0, VIEW_W, 18);
  ctx.fillRect(300, 18, 16, 40);
  ctx.fillRect(640, 18, 16, 40);
  ctx.fillRect(980, 18, 16, 40);

  // Fireplace, left, with its warm glow.
  ctx.fillStyle = PALETTE.stone;
  rr(ctx, 88, 250, 200, 220, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.stoneDark;
  rr(ctx, 76, 232, 224, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#1c1210';
  rr(ctx, 118, 310, 140, 160, 8);
  ctx.fill();
  drawFire(ctx, 150, 462, 76, t);
  glow(ctx, 188, 400, 150, PALETTE.fireGlow, 0.28);

  // Storm window.
  ctx.fillStyle = '#3a2a18';
  rr(ctx, 84, 76, 176, 154, 6);
  ctx.fill();
  stormSky(ctx, 96, 88, 152, 130, t, state.flash);
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(172, 88);
  ctx.lineTo(172, 218);
  ctx.moveTo(96, 153);
  ctx.lineTo(248, 153);
  ctx.stroke();

  // Portrait of Old Keeper Bram: white beard, dark coat, kind eyes.
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, 326, 92, 112, 136, 4);
  ctx.fill();
  ctx.fillStyle = '#2c3e55';
  ctx.fillRect(334, 100, 96, 120);
  ctx.fillStyle = '#31435c';
  ctx.beginPath();
  ctx.moveTo(352, 220);
  ctx.quadraticCurveTo(382, 176, 412, 220);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.arc(382, 146, 20, 0, Math.PI * 2);
  ctx.fill();
  // White beard and hair.
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.arc(382, 156, 20, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(382, 138, 20, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2b1c10';
  ctx.beginPath();
  ctx.arc(375, 144, 1.8, 0, Math.PI * 2);
  ctx.arc(389, 144, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Framed sea chart on the wall, right of the portrait.
  ctx.fillStyle = '#3a2a18';
  rr(ctx, 470, 96, 120, 84, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillRect(478, 104, 104, 68);
  ctx.strokeStyle = '#8a6f4d';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(486, 160);
  ctx.quadraticCurveTo(530, 120, 574, 150);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(500, 118);
  ctx.lineTo(516, 140);
  ctx.lineTo(500, 138);
  ctx.closePath();
  ctx.fillStyle = '#b03a2e';
  ctx.fill();
  ctx.fillStyle = '#8a6f4d';
  ctx.font = 'bold 9px Georgia, serif';
  ctx.fillText('GULL ROCK', 496, 168);

  // Hanging lamp from the beam.
  ctx.strokeStyle = '#2a1c10';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(700, 18);
  ctx.lineTo(700, 58);
  ctx.stroke();
  ctx.fillStyle = '#3a2a12';
  ctx.beginPath();
  ctx.moveTo(682, 58);
  ctx.lineTo(718, 58);
  ctx.lineTo(710, 92);
  ctx.lineTo(690, 92);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.lampGlow;
  rr(ctx, 690, 64, 20, 22, 4);
  ctx.fill();
  glow(ctx, 700, 76, 130, PALETTE.lampGlow, 0.4);

  // Wall shelf with jars, above the desk.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(640, 240, 170, 10);
  ctx.fillStyle = '#7a8a94';
  rr(ctx, 656, 206, 26, 34, 4);
  ctx.fill();
  ctx.fillStyle = '#5d7a52';
  rr(ctx, 694, 210, 24, 30, 4);
  ctx.fill();
  ctx.fillStyle = '#b08a3e';
  rr(ctx, 730, 204, 26, 36, 4);
  ctx.fill();
  ctx.fillStyle = '#3a2a12';
  ctx.fillRect(654, 200, 30, 8);
  ctx.fillRect(692, 204, 28, 8);
  ctx.fillRect(728, 198, 30, 8);

  // Rug.
  ctx.fillStyle = '#7a2f2f';
  ellipse(ctx, 1105, 512, 128, 28);
  ctx.fill();
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 3;
  ellipse(ctx, 1105, 512, 104, 20);
  ctx.stroke();
  ellipse(ctx, 1105, 512, 70, 13);
  ctx.stroke();

  // Desk with drawer and logbook.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(540, 404, 300, 14);
  ctx.fillStyle = '#5d3f27';
  ctx.fillRect(548, 418, 14, 52);
  ctx.fillRect(818, 418, 14, 52);
  ctx.fillStyle = '#6b4a2f';
  rr(ctx, 548, 326, 130, 80, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(560, 334, 106, 64);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(613, 366, 7, 0, Math.PI * 2);
  ctx.fill();
  // Logbook, open.
  ctx.fillStyle = PALETTE.parchment;
  ctx.save();
  ctx.translate(755, 372);
  ctx.rotate(-0.06);
  rr(ctx, -62, -24, 124, 48, 3);
  ctx.fill();
  ctx.strokeStyle = '#8a6f4d';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-50, i * 11);
    ctx.lineTo(50, i * 11);
    ctx.stroke();
  }
  ctx.restore();

  // Iron-bound chest (lid open once the key has done its work).
  ctx.fillStyle = '#5d3f27';
  rr(ctx, 830, 386, 190, 84, 8);
  ctx.fill();
  if (state.flags.chestOpen) {
    // Open: warm gold spilling out of the chest, a few coins on top.
    glow(ctx, 925, 380, 70, PALETTE.lampGlow, 0.55);
    ctx.fillStyle = '#ffe9a8';
    rr(ctx, 862, 384, 126, 20, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    for (const [cx, cy] of [[880, 380], [905, 374], [930, 380], [955, 374], [975, 380]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#3a2a12';
    ctx.beginPath();
    ctx.arc(905, 374, 2, 0, Math.PI * 2);
    ctx.arc(955, 374, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#4a3220';
    ctx.beginPath();
    ctx.moveTo(830, 410);
    ctx.quadraticCurveTo(925, 372, 1020, 410);
    ctx.lineTo(1020, 386);
    ctx.quadraticCurveTo(925, 348, 830, 386);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(856, 386, 14, 84);
  ctx.fillRect(980, 386, 14, 84);
  ctx.fillStyle = state.flags.chestOpen ? '#8a6a42' : PALETTE.brass;
  rr(ctx, 908, 418, 34, 24, 4);
  ctx.fill();

  // Door to the lamp room.
  ctx.fillStyle = '#4a3220';
  rr(ctx, 1124, 136, 126, 334, 40);
  ctx.fill();
  ctx.fillStyle = '#5d3f27';
  rr(ctx, 1134, 146, 106, 318, 32);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(1187, 222, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1222, 312, 9, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.doorUnlocked) {
    ctx.fillStyle = 'rgba(255, 225, 150, 0.25)';
    ctx.fillRect(1134, 146, 106, 318);
  }

  // Mara stands by the desk, lantern in hand.
  drawMara(ctx, 470, 470, t, state.flags.lampLit);
  // Barnacle the cat, asleep on the rug.
  drawCat(ctx, 1105, 506, t);

  grain(ctx);
}

export function drawLampRoom(ctx, t, state) {
  // Round stone walls.
  const wall = ctx.createLinearGradient(0, 0, 0, 470);
  wall.addColorStop(0, '#5c5648');
  wall.addColorStop(1, '#3e3a30');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, 470);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 60; y < 460; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a4438';
  ellipse(ctx, 640, 490, 700, 60);
  ctx.fill();
  ctx.fillStyle = '#57503f';
  ellipse(ctx, 640, 486, 640, 52);
  ctx.fill();

  // Sea window, left.
  ctx.fillStyle = '#2a2016';
  rr(ctx, 88, 96, 178, 184, 6);
  ctx.fill();
  stormSky(ctx, 100, 108, 154, 160, t, state.flash);
  // A little ship fighting the waves, out in the dark.
  ctx.fillStyle = '#0d1520';
  ctx.beginPath();
  ctx.moveTo(128, 246);
  ctx.lineTo(196, 246);
  ctx.lineTo(188, 228);
  ctx.lineTo(168, 228);
  ctx.lineTo(168, 210);
  ctx.lineTo(160, 228);
  ctx.lineTo(138, 228);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2a2016';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(177, 108);
  ctx.lineTo(177, 268);
  ctx.moveTo(100, 188);
  ctx.lineTo(254, 188);
  ctx.stroke();

  // Shelf of matches.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(148, 376, 150, 12);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(160, 320, 126, 56);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(160, 320, 126, 56);
  if (!state.flags.matches) {
    ctx.fillStyle = '#b03a2e';
    rr(ctx, 196, 336, 54, 26, 3);
    ctx.fill();
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillRect(202, 342, 42, 14);
    ctx.fillStyle = '#8a6f4d';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.fillText('MATCHES', 205, 352);
  }

  // Brass telescope on its tripod.
  ctx.strokeStyle = '#6b5636';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (const [tx, ty] of [[1000, 360], [1030, 360], [1060, 360]]) {
    ctx.beginPath();
    ctx.moveTo(1030, 280);
    ctx.lineTo(tx, ty);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(1030, 248);
  ctx.rotate(-0.35);
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, -70, -14, 140, 28, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  rr(ctx, 58, -18, 22, 36, 6);
  ctx.fill();
  ctx.restore();

  // Stairs down, right.
  ctx.fillStyle = '#3a332a';
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(1080 + i * 6, 530 - i * 22, 160 - i * 6, 22);
  }
  ctx.fillStyle = '#57503f';
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(1080 + i * 6, 530 - i * 22, 160 - i * 6, 5);
  }
  ctx.fillStyle = '#2a251e';
  rr(ctx, 1080, 414, 160, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#17120c';
  rr(ctx, 1096, 420, 128, 16, 6);
  ctx.fill();

  // A brass ring set into the floor around the pedestal.
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.5)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(640, 490, 210, 42, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(640, 490, 150, 30, 0, 0, Math.PI * 2);
  ctx.stroke();

  // The great lamp: brass pedestal, glass lens, cap.
  const lit = state.flags.lampLit;
  const oiled = state.flags.lampOiled;
  if (lit) glow(ctx, 640, 270, 260, PALETTE.lampGlow, 0.55);
  ctx.fillStyle = '#3a3a3a';
  rr(ctx, 560, 462, 160, 28, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(600, 386, 80, 78);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(592, 378, 96, 12);
  // Glass lens with Fresnel rings; dark glass until it burns.
  const lens = ctx.createLinearGradient(540, 0, 740, 0);
  lens.addColorStop(0, lit ? '#ffe9a8' : oiled ? '#8a7a55' : '#5f707e');
  lens.addColorStop(0.5, lit ? '#fff6cf' : oiled ? '#a89468' : '#7d8ea0');
  lens.addColorStop(1, lit ? '#ffe9a8' : oiled ? '#8a7a55' : '#5f707e');
  ctx.fillStyle = lens;
  rr(ctx, 540, 160, 200, 220, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 45, 20, 0.55)';
  ctx.lineWidth = 3;
  for (let y = 180; y < 380; y += 28) {
    ctx.beginPath();
    ctx.moveTo(544, y);
    ctx.lineTo(736, y);
    ctx.stroke();
  }
  // Brass ribs down the lens.
  ctx.strokeStyle = 'rgba(154, 111, 34, 0.8)';
  ctx.lineWidth = 4;
  for (const rx of [590, 640, 690]) {
    ctx.beginPath();
    ctx.moveTo(rx, 164);
    ctx.lineTo(rx, 376);
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(540, 270);
  ctx.lineTo(740, 270);
  ctx.stroke();
  // Cap and finial.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(530, 160);
  ctx.lineTo(750, 160);
  ctx.lineTo(720, 112);
  ctx.lineTo(560, 112);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(640, 100, 10, 0, Math.PI * 2);
  ctx.fill();

  // The turning beam, once the lamp burns.
  if (lit) {
    const angle = t * 0.45;
    ctx.save();
    ctx.translate(640, 270);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 560, 0);
    beam.addColorStop(0, 'rgba(255, 230, 160, 0.75)');
    beam.addColorStop(1, 'rgba(255, 230, 160, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(560, -90);
    ctx.lineTo(560, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.rotate(Math.PI);
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(560, -90);
    ctx.lineTo(560, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Stars the beam wakes up.
    ctx.fillStyle = 'rgba(255, 245, 200, 0.9)';
    for (const s of STARS) {
      ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + s.p));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  grain(ctx);
}

// A faint film grain over the whole scene, so the flat canvas reads as paint.
export function grain(ctx) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
  for (const g of GRAINS) {
    ctx.fillRect(g.x, g.y, g.r, g.r);
  }
  const v = ctx.createRadialGradient(640, 360, 300, 640, 360, 780);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.32)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}
