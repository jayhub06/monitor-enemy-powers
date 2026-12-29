# monitor-enemy-powers

**MONITOR** is a 3D browser game. You are a water monitor lizard in Bangkok. Something is poisoning the food chain, and you are the one who eats the food chain: hunt mutated animals, eat them, take the power of every one you eat, fill the evolution bar, and finish at 300 metres.

You hold five powers. A sixth fuses into one of the five and makes a new, stronger one. Every evolution is a different body, not a recoloured one. Eat creatures from mythology and he becomes a new creature of his own, mixed from everything he has eaten, and their elements run through the breath and all five powers.

It is built with Three.js. Every model, texture and sound is generated in code, and the build is a single HTML file that works offline.

## Play

https://jayhub06.github.io/monitor-enemy-powers/

## Build

```
npm install
npm run build
```

Then open `dist/MONITOR.html` in a browser with WebGL 2.

## Controls

| Action | Key |
|---|---|
| Move / look | WASD / mouse |
| Bite, eat | Left click |
| Tail | Right click or E |
| Dodge, pounce | Space |
| Run / dive | Shift / C |
| Water, once he stands on two legs | He wades. Shift or C to swim, X to stand up again |
| Your five powers | 1 to 5 |
| See what each power is made of, swap their keys | T |
| Smell for prey, or evolve when the bar is full | V |
| Beam breath, after eating the reactor. Fires for as long as there is fuel | Hold F |
| Blast breath. Breathes in the air around him, then one big explosion | Hold G until it goes off |
| Lock on | R |
| Roar / stand / dance | Q / X / Z |

Phones and tablets get on-screen buttons.

## Folders

- `src/` the game. `forms.js` lists the stages and what each monster is worth, `powers.js` the 18 powers, `fusion.js` how two of them merge, `mythic.js` the mythic form, `body.js` the sculptor that builds a body from a recipe, `recipes.js` the recipes and how eaten monsters mix into them, `wear.js` the change from one body to the next, `beam.js` and `burst.js` the two breaths, `evohud.js` the evolution bar and power slots, `beasts.js`, `foes.js`, `myth.js` and `boss.js` hold the enemies, `bio.js` the body.
- `docs/` the published build that GitHub Pages serves. Update it with `npm run release`.
- `test/` browser test scripts. They need Playwright, which is not in `package.json`. `bot.js` plays the game by itself.

Versions 1 to 8 are separate commits.

## Licence

Copyright (c) 2026 jayhub06. All rights reserved. Free to play, share by link, stream and record. Not open source: please don't re-host, sell or reuse the code without permission. See [LICENSE](LICENSE). Three.js is under the MIT licence, see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
