# monitor-enemy-powers

**MONITOR** is a 3D browser game. You are a water monitor lizard in Bangkok. Something is poisoning the food chain, and you are the one who eats the food chain: hunt mutated animals, eat them, take the power of every one you eat, fill the evolution bar, and reach 300 metres. Then a portal opens over Bangkok, and it goes to the Moon, Mars, Jupiter and the Sun.

You hold four skills. Every monster you eat forges a new set of four out of two parents only: the set you had and the thing you just ate. Each new set hits harder than the last. Every evolution is a different body, not a recoloured one. Eat creatures from mythology and he becomes a new creature of his own, mixed from everything he has eaten, and their elements run through the breath and the skills. The blast is nuclear while he is still an animal. Once he is mythic it explodes as whatever he has become: a hurricane, a gravity well, twelve magma serpents, the absence of light, the end of space-time, or reality folding shut.

Nothing good is ever lost. For every part of him only the best trait he ever ate is awake and the inferior ones sleep, and the best ancestor at each job joins his skills and his blast by itself. Press T to see the bloodline.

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
| Your four skills (4 is the ultimate) | 1 to 4 |
| See what each skill is made of | T |
| Smell for prey, or evolve when the bar is full | V |
| Beam breath, after eating the reactor. Fires for as long as there is fuel | Hold F |
| Blast breath. Breathes in the air around him, then one big explosion | Hold G until it goes off |
| Lock on | R |
| Roar / stand / dance | Q / X / Z |
| Leave Earth, after its last boss | Walk into the portal |

Phones and tablets get on-screen buttons.

## Folders

- `src/` the game. `forms.js` lists the stages and what each monster is worth, `powers.js` the power each monster gives, `moves.js` and `fusion.js` how a new set of four is made, `genes.js` which traits are kept and which sleep, `blasts.js` and `doom.js` what the blast turns into, `cata.js` the serpents, storms, beams, black holes and folding ground they are made of, `cosmos.js` and `space.js` the portal and the four worlds, `cosfoes.js` the monsters out there, `yak.js` the temple giant, `wrath.js` what each god does to you, `gods.js` and `stars.js` what you can do once you have eaten one on Earth or off it, `godfx.js` the water, circles and holes they share, `wounds.js` and `wreck.js` what the breath does to a body and to a city, `mythic.js` the mythic form, `body.js` the sculptor that builds a body from a recipe, `recipes.js` the recipes and how eaten monsters mix into them, `wear.js` the change from one body to the next, `beam.js` and `burst.js` the two breaths, `evohud.js` the evolution bar and power slots, `beasts.js`, `foes.js`, `myth.js` and `boss.js` hold the enemies, `bio.js` the body.
- `docs/` the published build that GitHub Pages serves. Update it with `npm run release`.
- `test/` browser test scripts. They need Playwright, which is not in `package.json`. `bot.js` plays the game by itself.

Versions 1 to 11 are separate commits.

## Licence

Copyright (c) 2026 jayhub06. All rights reserved. Free to play, share by link, stream and record. Not open source: please don't re-host, sell or reuse the code without permission. See [LICENSE](LICENSE). Three.js is under the MIT licence, see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
