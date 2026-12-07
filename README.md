# point-and-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/zzzhai0829-wq/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/zzzhai0829-wq/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Gull Rock Light** — a point & click adventure, built for make.fun's “Make the best point and click game” bounty ($100 in USDC).

A storm is coming in off the sea, the great lamp is dark, and a ship is out there looking for the light. You are Mara, keeper of Gull Rock Light. Search the cottage, find what you need, climb to the lamp room, and light the lamp before the ship comes.

## How to play

Click what glints — the golden sparkles mark everything you can touch. Click an inventory item to pick it up in your hand, then click something in the scene to use it on. Click a dialogue line to read the next one.

- **Find the brass key** in the desk drawer, open the iron-bound chest for the **oil can**, and unlock the **lamp room door**.
- Upstairs, take the **matches** from the shelf, pour the oil into the **great lamp**, and strike a match.
- Or just poke around: pet Barnacle the cat, read the keeper's logbook, watch the storm through the window, and spy the ship through the telescope.

Keyboard works too: **Tab** cycles the glints, **Enter** uses one, **1–3** pick an inventory item, **Esc** heads back downstairs, **M** mutes the sound. A tracker in the corner shows tonight's three jobs; the ending tells you how many clicks and seconds the light took.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — the game is plain static files under `game/` and plays with no network request. `?shot=cottage|lamp|ending|title` stages one of the four screenshots (see `shots.json`).

## What is in here

- `game/index.html` — the page; everything is drawn on one canvas.
- `game/src/config.js` — stage size, palette, hotspots, items, objectives, dialogue.
- `game/src/world.js` — the puzzle chain: scenes, inventory, flags, every click.
- `game/src/scenes.js` — the painted cottage and lamp room (canvas, no image files).
- `game/src/render.js` — the frame: scene, glints, dialogue box, inventory strip, title and ending.
- `game/src/input.js` — mouse, touch and keyboard.
- `game/src/sound.js` — small synthesised sounds (WebAudio, no files).
- `game/src/shots.js` — the four staged screenshot scenes, played through the real rules.
- `game/src/random.js` — seeded random for the grain, stars and rain.
- `main.ts` — the hand-in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the kit's vendored library.
- `screenshots/` — four real renders of the game, taken in a desktop browser.

## Screenshots

- `1-cottage.jpg` — the cottage: Mara, the glints, a dialogue line, key and oil can in the strip.
- `2-lamp-room.jpg` — the lamp room: matches in hand, the great lamp still dark.
- `3-ending.jpg` — the light is lit, the ship turns toward Gull Rock.
- `4-title.jpg` — the title screen over the cottage at dusk.

---

<sub>Entered on [make.fun](https://make.fun/?ref=rp2gabr7&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
