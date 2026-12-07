// Mouse and keyboard input: hover tracking in stage coordinates, clicks,
// Tab to cycle the golden glints, Enter to use the focused one, number keys
// to pick an inventory item, Esc to head back downstairs, M to mute.
import { HOTSPOTS, VIEW_H, VIEW_W } from './config.js';

export function createInput(canvas, world, sound) {
  const state = world.state;
  let focusIndex = -1;

  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  function onMove(event) {
    const p = toStage(event);
    world.setHover(p.x, p.y);
  }

  function onClick(event) {
    sound.unlock();
    const p = toStage(event);
    // An inventory slot click selects (or deselects) that item.
    const strip = { x: 440, y: 652, w: 400, h: 56, slot: 88 };
    if (p.y >= strip.y && p.y <= strip.y + strip.h && p.x >= strip.x && p.x <= strip.x + strip.w) {
      const index = Math.floor((p.x - strip.x) / (strip.slot + 8));
      if (index >= 0 && index < state.inventory.length) {
        world.selectItem(index);
        sound.click();
        return;
      }
    }
    const result = world.act(p.x, p.y);
    if (result === 'pickup') sound.pickup();
    else if (result === 'unlock') sound.clunk();
    else if (result === 'fanfare') sound.fanfare();
    else if (result === 'meow') sound.meow();
    else if (result === 'click' || result === 'dialogue') sound.click();
  }

  function onKey(event) {
    if (event.key === 'm' || event.key === 'M') {
      sound.toggleMute();
      return;
    }
    if (state.screen !== 'play') {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        world.act(VIEW_W / 2, VIEW_H / 2);
        sound.click();
      }
      return;
    }
    if (state.dialogue.length > 0) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        state.dialogue.shift();
        sound.click();
      }
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const list = HOTSPOTS[state.scene];
      focusIndex = (focusIndex + 1) % list.length;
      const h = list[focusIndex];
      state.hover = h.id;
      state.hoverPos = { x: h.x + h.w / 2, y: h.y + h.h / 2 };
      sound.click();
      return;
    }
    if (event.key === 'Enter' && focusIndex >= 0) {
      const list = HOTSPOTS[state.scene];
      const h = list[focusIndex % list.length];
      const result = world.act(h.x + h.w / 2, h.y + h.h / 2);
      if (result === 'pickup') sound.pickup();
      else if (result === 'unlock') sound.clunk();
      else if (result === 'fanfare') sound.fanfare();
      else sound.click();
      return;
    }
    if (event.key === 'Escape' && state.scene === 'lamp') {
      world.act(1160, 480); // the stairs hotspot
      sound.click();
      return;
    }
    const digit = Number.parseInt(event.key, 10);
    if (digit >= 1 && digit <= state.inventory.length) {
      world.selectItem(digit - 1);
      sound.click();
    }
  }

  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKey);

  return { toStage };
}
