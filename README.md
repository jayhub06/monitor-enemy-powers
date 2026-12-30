# monitor-enemy-powers

**MONITOR** is a 3D browser game. You are a water monitor lizard in Bangkok. Something is poisoning the food chain, and you are the one who eats the food chain: hunt mutated animals, eat them, take the power of every one you eat, fill the evolution bar, and reach 300 metres. Then a portal opens over Bangkok, and it goes to the Moon, Mars, Jupiter and the Sun.

Every monster he eats teaches him four new moves: one for the jaws, one for the claws, one for the tail and an ultimate. There are 104, and no two monsters teach the same one. Each move grew out of the one before it, back to the first thing he ever ate, and carries the best of everything he learned on the way.

His body only changes because something forced it to. The evolution bar fills by how strong the enemy was, not by points. Ordinary monsters fill part of it. A mythical one is strong enough to force a change on its own, right there, and the body he gets is the one that would have survived that fight: a ram's skull after the giant with the club, a long neck after the thing that dived out of the sky.

The blast is nuclear while he is still an animal. After that it is whatever force he has swallowed: a hurricane, a tidal wall, a gravity well, the absence of light, the end of space-time. The last one makes a small sun, the sun explodes, and what is left is a black hole.

For every part of his body the best trait he ever ate is awake and the lesser ones sleep. Press T to see his body, his moves, where they came from, and the bloodline.

On the Sun, before the last fight, everything stops and every monster he ever ate is laid out. Pick four: one for the jaws, one for the claws, one for the tail, one for the heart. They become one body with its own shape and name. Each monster has a character (it holds, wounds, throws, crushes or cheats), and the heart reacts with the other three, so every move ends in something none of them could do alone. There are 15 of those endings. Three recommendations are worked out by trying all 255,024 bodies. The Sun Keeper takes four of the monsters you left behind and is always your equal.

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
| See your body, your moves and where they came from | T |
| Smell for prey, or evolve when the bar is full (if you wait, it happens by itself) | V |
| Beam breath, after eating the reactor. Fires for as long as there is fuel | Hold F |
| Blast breath. Breathes in the air around him, then one big explosion | Hold G until it goes off |
| Lock on | R |
| Roar / stand / dance | Q / X / Z |
| Leave Earth, after its last boss | Walk into the portal |

Phones and tablets get on-screen buttons.

## Folders

- `src/` the game. `forms.js` lists the stages and what each monster is worth, `powers.js` the four skill slots, `skills.js`, `skill2.js` and `skill3.js` the 104 moves, `moves.js` the parts they are made of, `law.js` what every move carries from everything before it, `recipes.js` and `wear.js` the bodies, `bio.js` the bar and the change, `genes.js` which traits are kept and which sleep, `blasts.js` and `doom.js` what the blast turns into, `cata.js` the storms, water, beams, black holes and folding ground they are made of, `cosmos.js` and `space.js` the portal and the four worlds, `cosfoes.js` the monsters out there, `choose.js` the choosing before the last fight, `graft.js` the numbers behind it, `bonds.js` the 15 ways two powers react, `yak.js` the temple giant, `wrath.js` what each god does to you, `gods.js` and `stars.js` what you can do once you have eaten one on Earth or off it, `godfx.js` the water, circles and holes they share, `wounds.js` and `wreck.js` what the breath does to a body and to a city, `mythic.js` how his element shows in his breath and glow, `body.js` the sculptor that builds a body from a recipe, `recipes.js` the recipe for each evolution, `wear.js` the change from one body to the next, `beam.js` and `burst.js` the two breaths, `evohud.js` the evolution bar and power slots, `beasts.js`, `foes.js`, `myth.js` and `boss.js` hold the enemies, `bio.js` the body.
- `docs/` the published build that GitHub Pages serves. Update it with `npm run release`.
- `test/` browser test scripts. They need Playwright, which is not in `package.json`. `bot.js` plays the game by itself. `graft.js` needs no browser: it checks that the three recommendations are true.

Versions 1 to 14 are separate commits.

## Licence

Copyright (c) 2026 jayhub06. All rights reserved. Free to play, share by link, stream and record. Not open source: please don't re-host, sell or reuse the code without permission. See [LICENSE](LICENSE). Three.js is under the MIT licence, see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
