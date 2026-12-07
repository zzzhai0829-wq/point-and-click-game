// The frame: one draw call paints the current scene, the golden glints on its
// usable hotspots, the dialogue box, the inventory strip and the objective
// tracker — plus the title screen and the ending over the top. All text is
// wrapped by hand so a long line never runs off the parchment.
import { HOTSPOTS, ITEMS, OBJECTIVES, PALETTE, SCENE_COTTAGE, VIEW_H, VIEW_W } from './config.js';
import { drawCottage, drawLampRoom, grain, rr } from './scenes.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

const DIALOGUE = { x: 40, y: 548, w: 1200, h: 92 };
const STRIP = { x: 440, y: 652, w: 400, h: 56, slots: 4, slot: 88 };

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line !== '') lines.push(line);
  return lines;
}

function sparkle(ctx, x, y, t, scale) {
  const s = (6 + Math.sin(t * 3 + x) * 2) * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ffd97a';
  ctx.shadowColor = '#ffcf6e';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(0, -s * 1.8);
  ctx.quadraticCurveTo(s * 0.35, -s * 0.35, s * 1.8, 0);
  ctx.quadraticCurveTo(s * 0.35, s * 0.35, 0, s * 1.8);
  ctx.quadraticCurveTo(-s * 0.35, s * 0.35, -s * 1.8, 0);
  ctx.quadraticCurveTo(-s * 0.35, -s * 0.35, 0, -s * 1.8);
  ctx.fill();
  ctx.restore();
}

function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 56;
  ctx.scale(s, s);
  if (id === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.fillStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-12, -6, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3, -2);
    ctx.lineTo(20, 12);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, 6);
    ctx.lineTo(18, 14);
    ctx.moveTo(18, 2);
    ctx.lineTo(24, 10);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#7a8a94';
    rr(ctx, -16, -8, 30, 26, 5);
    ctx.fill();
    ctx.strokeStyle = '#5a6a74';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(26, -12);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-14, -8);
    ctx.quadraticCurveTo(-22, -18, -8, -20);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(-4, -14, 10, 8);
  } else if (id === 'matches') {
    ctx.fillStyle = '#b03a2e';
    rr(ctx, -18, -10, 36, 24, 3);
    ctx.fill();
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillRect(-12, -4, 24, 12);
    ctx.strokeStyle = '#e8dcc0';
    ctx.lineWidth = 3;
    for (const mx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(mx, -14);
      ctx.lineTo(mx + 2, -22);
      ctx.stroke();
    }
    ctx.fillStyle = '#b03a2e';
    ctx.beginPath();
    ctx.arc(-8, -23, 2.5, 0, Math.PI * 2);
    ctx.arc(2, -23, 2.5, 0, Math.PI * 2);
    ctx.arc(10, -23, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fitCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || VIEW_W;
    const h = canvas.clientHeight || VIEW_H;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(canvas.width / VIEW_W, 0, 0, canvas.height / VIEW_H, 0, 0);
  }

  function drawObjectives(state, done) {
    ctx.save();
    ctx.fillStyle = 'rgba(20, 14, 8, 0.72)';
    rr(ctx, 20, 16, 300, 118, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.dialogueEdge;
    ctx.lineWidth = 1.5;
    rr(ctx, 20, 16, 300, 118, 10);
    ctx.stroke();
    ctx.fillStyle = PALETTE.dialogueEdge;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText("Tonight's work", 36, 40);
    ctx.font = '14px Georgia, serif';
    OBJECTIVES.forEach((obj, i) => {
      const isDone = done[obj.id];
      ctx.fillStyle = isDone ? PALETTE.objectiveDone : PALETTE.objectiveTodo;
      ctx.fillText(isDone ? '✓' : '○', 36, 66 + i * 24);
      ctx.fillText(obj.text, 58, 66 + i * 24);
    });
    ctx.restore();
  }

  function drawDialogue(state) {
    const line = state.dialogue[0];
    if (!line) return;
    ctx.save();
    ctx.fillStyle = PALETTE.dialogueBg;
    rr(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.dialogueEdge;
    ctx.lineWidth = 2;
    rr(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h, 12);
    ctx.stroke();
    if (line.who) {
      ctx.fillStyle = PALETTE.dialogueEdge;
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText(line.who, DIALOGUE.x + 22, DIALOGUE.y + 26);
    }
    ctx.fillStyle = '#f2e8d0';
    ctx.font = '17px Georgia, serif';
    const lines = wrapText(ctx, line.text, DIALOGUE.w - 44);
    lines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln, DIALOGUE.x + 22, DIALOGUE.y + (line.who ? 52 : 34) + i * 22));
    ctx.fillStyle = PALETTE.dialogueEdge;
    ctx.font = '13px Georgia, serif';
    ctx.fillText('click to continue  ▼', DIALOGUE.x + DIALOGUE.w - 150, DIALOGUE.y + DIALOGUE.h - 12);
    ctx.restore();
  }

  function drawInventory(state) {
    ctx.save();
    ctx.fillStyle = PALETTE.uiWood;
    rr(ctx, STRIP.x - 10, STRIP.y - 6, STRIP.w + 20, STRIP.h + 12, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.uiWoodEdge;
    ctx.lineWidth = 2;
    rr(ctx, STRIP.x - 10, STRIP.y - 6, STRIP.w + 20, STRIP.h + 12, 12);
    ctx.stroke();
    for (let i = 0; i < STRIP.slots; i += 1) {
      const sx = STRIP.x + i * (STRIP.slot + 8);
      const id = state.inventory[i];
      ctx.fillStyle = PALETTE.slotBg;
      rr(ctx, sx, STRIP.y, STRIP.slot, STRIP.h, 8);
      ctx.fill();
      ctx.strokeStyle = state.selected === id ? PALETTE.selected : PALETTE.slotEdge;
      ctx.lineWidth = state.selected === id ? 3 : 1.5;
      rr(ctx, sx, STRIP.y, STRIP.slot, STRIP.h, 8);
      ctx.stroke();
      if (id) {
        drawItemIcon(ctx, id, sx + STRIP.slot / 2, STRIP.y + 22, 40);
        ctx.fillStyle = '#e8dcc0';
        ctx.font = '11px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(ITEMS[id].label, sx + STRIP.slot / 2, STRIP.y + STRIP.h - 8);
        ctx.textAlign = 'left';
      }
    }
    ctx.restore();
  }

  function drawHotspots(state, t) {
    const list = HOTSPOTS[state.scene];
    for (const h of list) {
      // The drawer is spent once the key is found; the shelf once matches are taken.
      if (h.id === 'drawer' && state.flags.key) continue;
      if (h.id === 'matches' && state.flags.matches) continue;
      if (h.id === 'chest' && state.flags.chestOpen) continue;
      sparkle(ctx, h.sx, h.sy, t, state.hover === h.id ? 1.5 : 1);
    }
    if (state.hover) {
      const h = list.find((x) => x.id === state.hover);
      if (h) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 217, 122, 0.9)';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        rr(ctx, h.x, h.y, h.w, h.h, 10);
        ctx.stroke();
        ctx.setLineDash([]);
        // Label near the cursor.
        ctx.font = 'bold 14px Georgia, serif';
        const tw = ctx.measureText(h.label).width + 20;
        let lx = Math.min(Math.max(state.hoverPos.x + 14, 8), VIEW_W - tw - 8);
        let ly = Math.max(state.hoverPos.y - 34, 8);
        ctx.fillStyle = 'rgba(20, 14, 8, 0.88)';
        rr(ctx, lx, ly, tw, 26, 6);
        ctx.fill();
        ctx.fillStyle = '#ffd97a';
        ctx.fillText(h.label, lx + 10, ly + 18);
        ctx.restore();
      }
    }
  }

  function drawTitle(t) {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 14, 26, 0.62)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f2e3c0';
    ctx.font = 'bold 74px Georgia, serif';
    ctx.shadowColor = '#ffcf6e';
    ctx.shadowBlur = 30;
    ctx.fillText('GULL ROCK LIGHT', VIEW_W / 2, 250);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText('A point & click tale of one keeper, one lamp, and a ship in the storm.', VIEW_W / 2, 300);
    ctx.fillStyle = '#e8dcc0';
    ctx.font = '18px Georgia, serif';
    const pulse = 0.6 + 0.4 * Math.sin(t * 2.5);
    ctx.globalAlpha = pulse;
    ctx.fillText('— Click to begin —', VIEW_W / 2, 420);
    ctx.globalAlpha = 1;
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = '#b8a888';
    ctx.fillText('Click what glints. Carry what helps. Light the lamp before the ship comes.', VIEW_W / 2, 470);
    ctx.fillText('Keyboard: Tab cycles the glints · Enter uses one · Esc goes back downstairs', VIEW_W / 2, 496);
    ctx.restore();
  }

  function drawEnding(state) {
    // The lit sea, seen from the lamp room: beam sweeping, ship safe.
    ctx.save();
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, '#0d1a2c');
    g.addColorStop(0.55, '#12283e');
    g.addColorStop(1, '#0a141f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = 'rgba(255, 245, 200, 0.9)';
    for (let i = 0; i < 60; i += 1) {
      const sx = (i * 197) % VIEW_W;
      const sy = (i * 131) % 260 + 20;
      ctx.globalAlpha = 0.3 + ((i * 7) % 10) / 18;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#16283c';
    ctx.beginPath();
    ctx.moveTo(0, 520);
    for (let i = 0; i <= 12; i += 1) ctx.lineTo((VIEW_W / 12) * i, 520 + Math.sin(i * 1.3) * 10);
    ctx.lineTo(VIEW_W, VIEW_H);
    ctx.lineTo(0, VIEW_H);
    ctx.closePath();
    ctx.fill();
    // The little ship, upright now, riding on the sea toward the light.
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.moveTo(560, 545);
    ctx.lineTo(720, 545);
    ctx.lineTo(690, 515);
    ctx.lineTo(600, 515);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(632, 472, 6, 46);
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.moveTo(638, 472);
    ctx.lineTo(668, 486);
    ctx.lineTo(638, 500);
    ctx.closePath();
    ctx.fill();
    // The beam from the tower, top right.
    ctx.save();
    ctx.translate(1120, 60);
    ctx.rotate(-0.5 + Math.sin(1.2) * 0.05);
    const beam = ctx.createLinearGradient(0, 0, -700, 0);
    beam.addColorStop(0, 'rgba(255, 230, 160, 0.8)');
    beam.addColorStop(1, 'rgba(255, 230, 160, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(-700, -70);
    ctx.lineTo(-700, 70);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#f2e3c0';
    ctx.textAlign = 'center';
    ctx.font = 'bold 58px Georgia, serif';
    ctx.fillText('THE LIGHT IS LIT', VIEW_W / 2, 180);
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillStyle = '#ffd97a';
    ctx.fillText('The ship turns toward Gull Rock — safe passage home.', VIEW_W / 2, 226);
    const seconds = state.endedAt && state.startedAt ? Math.round((state.endedAt - state.startedAt) / 1000) : 0;
    ctx.fillStyle = '#e8dcc0';
    ctx.font = '17px Georgia, serif';
    ctx.fillText(`Lit in ${state.clicks} clicks · ${seconds} seconds · Mara keeps the light.`, VIEW_W / 2, 300);
    // Play again button.
    ctx.fillStyle = PALETTE.brass;
    rr(ctx, 540, 560, 200, 52, 10);
    ctx.fill();
    ctx.fillStyle = '#241608';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText('Play again', VIEW_W / 2, 593);
    ctx.restore();
    grain(ctx);
  }

  function draw(state, screen, done, t) {
    fitCanvas();
    if (screen === SCREEN_TITLE) {
      drawCottage(ctx, t, state);
      drawTitle(t);
      return;
    }
    if (screen === SCREEN_END) {
      drawEnding(state);
      return;
    }
    if (state.scene === SCENE_COTTAGE) drawCottage(ctx, t, state);
    else drawLampRoom(ctx, t, state);
    drawHotspots(state, t);
    drawObjectives(state, done);
    if (state.dialogue.length > 0) drawDialogue(state);
    else if (state.message) {
      ctx.save();
      ctx.fillStyle = 'rgba(20, 14, 8, 0.72)';
      ctx.font = 'italic 15px Georgia, serif';
      const tw = ctx.measureText(state.message).width + 28;
      rr(ctx, (VIEW_W - tw) / 2, 556, tw, 30, 8);
      ctx.fill();
      ctx.fillStyle = '#d9c9a8';
      ctx.fillText(state.message, (VIEW_W - tw) / 2 + 14, 576);
      ctx.restore();
    }
    drawInventory(state);
    // Mute hint, top right.
    ctx.save();
    ctx.fillStyle = 'rgba(20, 14, 8, 0.6)';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('M — sound on/off', VIEW_W - 24, 36);
    ctx.restore();
  }

  return { draw, fitCanvas, STRIP };
}
