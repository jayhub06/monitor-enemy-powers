# monitor-enemy-powers

**MONITOR** is a 3D browser game. You are a water monitor lizard in Bangkok. Something is poisoning the food chain, and you are the one who eats the food chain: hunt mutated animals, eat them, keep the power of every one you eat, fill the evolution bar, and finish at 300 metres.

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
| Powers you have eaten | 1 to 6 |
| Choose which powers sit on 1 to 6 | T |
| Smell for prey, or evolve when the bar is full | V |
| Atomic breath, after eating the reactor | Hold F |
| Lock on | R |
| Roar / stand / dance | Q / X / Z |

Phones and tablets get on-screen buttons.

## Folders

- `src/` the game. `forms.js` lists the stages and what each monster is worth, `powers.js` the 18 powers, `traits.js` the body parts they add, `evohud.js` the evolution bar and power slots, `beasts.js`, `foes.js`, `myth.js` and `boss.js` hold the enemies, `bio.js` the body.
- `docs/` the published build that GitHub Pages serves. Update it with `npm run release`.
- `test/` browser test scripts. They need Playwright, which is not in `package.json`. `bot.js` plays the game by itself.

Versions 1 to 6 are separate commits.

## Licence

Copyright (c) 2026 jayhub06. All rights reserved. Free to play, share by link, stream and record. Not open source: please don't re-host, sell or reuse the code without permission. See [LICENSE](LICENSE). Three.js is under the MIT licence, see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
