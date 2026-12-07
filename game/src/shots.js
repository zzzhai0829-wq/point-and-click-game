// The screenshot scenes behind ?shot=cottage|lamp|ending|title. Each one plays
// the real rules forward from a fresh world, clicking the same hotspots a
// player would click, so the frame is what a real game looks like —
// deterministic, because the staged clicks always land in the same places.
//
//   cottage — key found, chest opened: inventory holds key + oil can (the
//             cover: scene, character, glints, dialogue, two objects)
//   lamp    — up in the lamp room with matches in hand, lamp still dark
//   ending  — the whole chain played through: the lamp lit, ship safe
//   title   — the title screen over the cottage
import { LINES, SCENE_LAMP } from './config.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

const FIXED_TIME = 1.6; // frozen animation clock, so every shot is identical

function click(world, x, y) {
  // A staged click must reach the hotspot, never be eaten by a dialogue line:
  // clear the queue first, then keep only the last line the click opened.
  world.state.dialogue.length = 0;
  world.act(x, y);
  while (world.state.dialogue.length > 1) world.state.dialogue.shift();
}

export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  state.screen = SCREEN_PLAY;
  state.startedAt = Date.now() - 1000 * 73;
  state.clicks = 0;

  if (name === 'title') {
    state.screen = SCREEN_TITLE;
    // A bright moment of the "Click to begin" pulse.
    return { screen: SCREEN_TITLE, time: 0.8 };
  }

  // Every staged scene starts the game for real.
  world.act(640, 360);
  state.dialogue.length = 0;

  if (name === 'cottage') {
    click(world, 619, 366); // the desk drawer: the brass key
    click(world, 925, 425); // the iron-bound chest: the oil can
    state.dialogue = [{ who: 'Mara', text: LINES.chestOpen[0].text }];
    state.hover = 'door';
    state.hoverPos = { x: 1187, y: 300 };
    state.clicks = 4;
    return { screen: SCREEN_PLAY, time: FIXED_TIME };
  }

  // lamp + ending: play the whole chain forward.
  click(world, 619, 366); // drawer -> key
  click(world, 925, 425); // chest -> oil
  click(world, 1187, 300); // door -> lamp room
  click(world, 223, 350); // shelf -> matches
  if (name === 'lamp') {
    state.dialogue = [{ who: 'Mara', text: LINES.matchesFound[0].text }];
    state.hover = 'lamp';
    state.hoverPos = { x: 640, y: 270 };
    state.clicks = 7;
    return { screen: SCREEN_PLAY, time: FIXED_TIME };
  }

  // ending: oil the lamp, then light it.
  click(world, 640, 270); // the great lamp: pour the oil
  click(world, 640, 270); // the great lamp: strike a match
  state.endedAt = state.startedAt + 1000 * 96;
  state.clicks = 9;
  return { screen: SCREEN_END, time: FIXED_TIME };
}

export function shotScreen(name) {
  return name === 'ending' ? SCREEN_END : name === 'title' ? SCREEN_TITLE : SCREEN_PLAY;
}

export { SCENE_LAMP };
