// The world: scenes, inventory, flags and the whole puzzle chain. Every click
// in the game goes through `act(x, y)` here, and the screenshot stager calls
// the same function, so a staged frame is a frame a real player could reach.
//
// The chain: drawer -> brass key -> chest -> oil can -> door -> lamp room ->
// shelf -> matches -> lamp (oil, then matches) -> the light, and the ending.
import { HOTSPOTS, ITEMS, LINES, OBJECTIVES, SCENE_COTTAGE, SCENE_LAMP } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

export function createWorld() {
  const state = freshState();

  function freshState() {
    return {
      scene: SCENE_COTTAGE,
      screen: SCREEN_TITLE,
      inventory: [], // item ids, in the order found
      selected: null, // selected inventory item id, or null
      flags: {
        key: false,
        chestOpen: false,
        oil: false,
        doorUnlocked: false,
        matches: false,
        lampOiled: false,
        lampLit: false,
        catPetted: false,
      },
      dialogue: [], // queued { who, text } lines; the first is showing
      hover: null, // hotspot id under the mouse, or null
      hoverPos: { x: 0, y: 0 },
      clicks: 0,
      startedAt: 0,
      endedAt: 0,
      flash: 0, // lightning flash, 0..1, decays in step()
      message: '', // one-line hint shown under the dialogue box
    };
  }

  function reset() {
    const keep = state.startedAt;
    Object.assign(state, freshState());
    state.startedAt = keep;
  }

  function say(key) {
    const lines = LINES[key];
    if (!lines) return;
    for (const line of lines) state.dialogue.push({ who: line.who, text: line.text });
  }

  function hasItem(id) {
    return state.inventory.includes(id);
  }

  function giveItem(id) {
    if (!hasItem(id)) state.inventory.push(id);
  }

  function objectivesDone() {
    return {
      key: state.flags.key,
      oil: state.flags.lampOiled,
      light: state.flags.lampLit,
    };
  }

  function hotspotAt(x, y) {
    const list = HOTSPOTS[state.scene];
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const h = list[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  function setHover(x, y) {
    const h = hotspotAt(x, y);
    state.hover = h ? h.id : null;
    state.hoverPos = { x, y };
    return h;
  }

  // Try to use `itemId` on hotspot `h`. Returns true when something happened.
  function useItemOn(itemId, h) {
    if (itemId === 'key' && h.id === 'chest' && !state.flags.chestOpen) {
      state.flags.chestOpen = true;
      state.flags.oil = true;
      giveItem('oil');
      state.selected = null;
      say('chestOpen');
      return true;
    }
    if (itemId === 'key' && h.id === 'door' && !state.flags.doorUnlocked) {
      state.flags.doorUnlocked = true;
      state.selected = null;
      say('doorOpen');
      state.scene = SCENE_LAMP;
      return true;
    }
    if (itemId === 'oil' && h.id === 'lamp' && !state.flags.lampOiled) {
      state.flags.lampOiled = true;
      state.selected = null;
      say('lampOiled');
      return true;
    }
    if (itemId === 'matches' && h.id === 'lamp' && state.flags.lampOiled && !state.flags.lampLit) {
      lightLamp();
      return true;
    }
    return false;
  }

  function lightLamp() {
    state.flags.lampLit = true;
    state.selected = null;
    state.endedAt = Date.now();
    say('lampLit');
    state.screen = SCREEN_END;
  }

  // What one click on hotspot `h` does, with no item selected. When the player
  // carries exactly the item the hotspot needs, it is used for them.
  function touchHotspot(h) {
    switch (h.id) {
      case 'drawer':
        if (state.flags.key) { say('already'); return; }
        state.flags.key = true;
        giveItem('key');
        say('keyFound');
        return;
      case 'chest':
        if (state.flags.chestOpen) { say('already'); return; }
        if (hasItem('key')) { useItemOn('key', h); return; }
        say('chestLocked');
        return;
      case 'door':
        if (state.flags.doorUnlocked) { state.scene = SCENE_LAMP; return; }
        if (hasItem('key')) { useItemOn('key', h); return; }
        say('doorLocked');
        return;
      case 'lamp':
        if (state.flags.lampLit) { say('already'); return; }
        if (!state.flags.lampOiled) {
          if (hasItem('oil')) { useItemOn('oil', h); return; }
          say('lampEmpty');
          return;
        }
        if (hasItem('matches')) { useItemOn('matches', h); return; }
        say('lampOiled');
        return;
      case 'matches':
        if (state.flags.matches) { say('already'); return; }
        state.flags.matches = true;
        giveItem('matches');
        say('matchesFound');
        return;
      case 'stairs':
        state.scene = SCENE_COTTAGE;
        say('stairs');
        return;
      case 'cat':
        state.flags.catPetted = true;
        say('cat');
        return;
      case 'window': say('window'); return;
      case 'portrait': say('portrait'); return;
      case 'logbook': say('logbook'); return;
      case 'fireplace': say('fireplace'); return;
      case 'telescope': say('telescope'); return;
      case 'seawindow': say('seawindow'); return;
      default: return;
    }
  }

  // The one entry point for a click in stage coordinates. Returns a short
  // event word the main loop uses for sounds: 'click' | 'pickup' | 'unlock' |
  // 'fanfare' | 'meow' | 'dialogue' | 'none'.
  function act(x, y) {
    if (state.screen === SCREEN_TITLE) {
      state.screen = SCREEN_PLAY;
      state.startedAt = Date.now();
      say('intro');
      return 'click';
    }
    if (state.screen === SCREEN_END) {
      // The "Play again" button sits in the ending panel.
      if (x >= 540 && x <= 740 && y >= 560 && y <= 612) {
        reset();
        state.screen = SCREEN_PLAY;
        state.startedAt = Date.now();
        say('intro');
        return 'click';
      }
      return 'none';
    }
    // A dialogue line is showing: the click reads the next line.
    if (state.dialogue.length > 0) {
      state.dialogue.shift();
      return 'dialogue';
    }
    state.clicks += 1;
    const h = hotspotAt(x, y);
    if (!h) {
      state.message = 'Nothing here but dust and sea air.';
      return 'click';
    }
    state.message = '';
    if (state.selected) {
      if (useItemOn(state.selected, h)) {
        if (h.id === 'lamp' && state.flags.lampLit) return 'fanfare';
        if (h.id === 'chest' || h.id === 'door') return 'unlock';
        return 'pickup';
      }
      say('wrongItem');
      state.selected = null;
      return 'click';
    }
    const before = state.inventory.length;
    touchHotspot(h);
    if (state.inventory.length > before) return 'pickup';
    if (h.id === 'chest' && state.flags.chestOpen) return 'unlock';
    if (h.id === 'door' && state.flags.doorUnlocked) return 'unlock';
    if (h.id === 'cat') return 'meow';
    return 'click';
  }

  function selectItem(index) {
    const id = state.inventory[index];
    if (!id) return;
    state.selected = state.selected === id ? null : id;
  }

  function step(dt) {
    // Lightning: a strike every few seconds, fading over half a second.
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 2);
    else if (Math.random() < dt * 0.12) state.flash = 1;
  }

  return {
    state,
    reset,
    say,
    act,
    selectItem,
    setHover,
    hotspotAt,
    objectivesDone,
    hasItem,
    giveItem,
    OBJECTIVES,
    ITEMS,
  };
}
