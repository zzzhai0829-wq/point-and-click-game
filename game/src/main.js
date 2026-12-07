// Boot and the one loop: the world advances in fixed 1/60 s steps, input is
// read every frame, and the renderer paints what is there. The game moves
// between three screens: title, play and the ending.
//
// ?shot=cottage|lamp|ending|title stages that scene instead of running the
// loop, paints it twice with a frozen clock and sets window.__shotReady for
// a screenshot. ?seed=N fixes the grain and the stars.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createSound } from './sound.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
// window.__shotName is a test hook: a page that inlines the bundle (no URL
// to carry a query) sets it before the bundle runs; the query wins when set.
const shot = params.get('shot') ?? window.__shotName ?? null;
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
void createRandom(seed); // the seed pins the grain, the stars and the rain

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const sound = createSound();
const renderer = createRenderer(canvas);
// A handle for play-testing from the console or a driver: the whole world.
window.__game = world;

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, world.objectivesDone(), scene.time);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(canvas, world, sound);
  let accumulator = 0;
  let last = performance.now();
  let started = false;

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const t = now / 1000;
    while (accumulator >= STEP) {
      world.step(STEP);
      accumulator -= STEP;
    }
    renderer.draw(world.state, world.state.screen, world.objectivesDone(), t);
    if (!started) {
      started = true;
      announce('Gull Rock Light. Click to begin. Click what glints, carry what helps, light the lamp.');
    }
  }

  // Leaving the tab stops the storm clock rather than letting it run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) last = performance.now();
  });

  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
