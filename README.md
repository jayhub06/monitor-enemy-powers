# monitor-enemy-powers

**MONITOR** is a 3D browser game. You are a water monitor lizard in Bangkok. Something is poisoning the food chain, and you are the one who eats the food chain: hunt mutated animals, eat them, take the power of every one you eat, fill the evolution bar, and reach 300 metres. Then a portal opens over Bangkok, and it goes to the Moon, Mars, Jupiter and the Sun.

Every monster he eats teaches him four new moves: one for the jaws, one for the claws, one for the tail and an ultimate. There are a hundred or so, and no two monsters teach the same one. Each move grew out of the one before it, back to the first thing he ever ate, and carries the best of everything he learned on the way.

His body only changes because something forced it to. The evolution bar fills by how strong the enemy was, not by points. Ordinary monsters fill part of it. A mythical one is strong enough to force a change on its own, right there, and the body he gets is the one that would have survived that fight: a giant's crown and club after the guardian of Wat Arun, two skies' worth of wings after Phaya Krut.

The myths of Earth live somewhere, and he has to go in. The Yak keeps a flooded kiln under Wat Arun, Phaya Krut a palace in the cotton trees above the clouds, the Naga a drowned golden city under the pool at Kham Chanod. The Hydra keeps a swamp grown from its own severed necks, Typhon the empty socket of a volcano in the sea, Apep the seventh hour of the night, Níðhöggr the wound at the root of the world, and the Sleeper a copy of Lumpini Park floating between galaxies. Each lair has its own light, its own ground and its own story, and some of the fights break back out into Bangkok.

The blast is nuclear while he is still an animal. After that it is whatever force he has swallowed: a hurricane, a tidal wall, a gravity well, the absence of light, the end of space-time. The last one makes a small sun, the sun explodes, and what is left is a black hole.

For every part of his body the best trait he ever ate is awake and the lesser ones sleep. Press T to see his body, his moves, where they came from, and the bloodline.

Only what he eats on Earth gives him power. Off Earth there is no air, no warmth and far too much pressure, so he has to eat what lives there to stay alive. He hates every mouthful, and it only changes his body: longer legs, iron claws, armour, fins, a crest swept back by the wind. The four moves and the blast stay the last ones he learned on Earth.

On the Sun, before the last fight, all of it comes back up. What it leaves is Earthborn, a new body made of all eight of Earth's myths, with four new moves and a new blast. The Other One, which never refused a meal, is matched to him. It is the only alien whose powers he takes, and after it there is only the Sun.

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
| The Yak form's five-hit combo, in place of the bite: club, claws, tail, tusks, finisher | Keep clicking |
| The Phaya Krut form's four-hit combo, in place of the bite: claw, spinning double slash, left kick, sky dive. Works in the air too | Keep clicking |
| Flying, in the Phaya Krut form | Space twice to take off, hold Space to climb, Shift for fast flight, C to come down, let go of everything to hover |
| Change into any form he has eaten | B |
| Close a card | Enter, or the × |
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

- `src/` the game. `forms.js` lists the stages and what each monster is worth, `powers.js` the four skill slots, `skills.js` to `skill6.js` the moves, `moves.js` the parts they are made of, `law.js` what every move carries from everything before it, `recipes.js` and `wear.js` the bodies, `bio.js` the bar and the change, `genes.js` which traits are kept and which sleep, `blasts.js` and `doom.js` what the blast turns into, `cata.js` the storms, water, beams, black holes and folding ground they are made of, `cosmos.js` and `space.js` the portal and the four worlds, `cosfoes.js` the monsters out there, `home.js` the change before the last fight, `yak.js` the temple giant, `wrath.js` what each god does to you, `gods.js` and `stars.js` what you can do once you have eaten one on Earth or off it, `godfx.js` the water, circles and holes they share, `wounds.js` and `wreck.js` what the breath does to a body and to a city, `mythic.js` how his element shows in his breath and glow, `body.js` the sculptor that builds a body from a recipe, `recipes.js` the recipe for each evolution, `wear.js` the change from one body to the next, `beam.js` and `burst.js` the two breaths, `evohud.js` the evolution bar and power slots, `wardrobe.js` the bar of forms he can wear, `yakform.js` the Yak's combo and how he charges the blast, `krutform.js` how the Krut form flies, his combo and how he charges the blast, `stormball.js` what that blast turns into, `beasts.js`, `foes.js`, `myth.js` and `boss.js` hold the enemies, `bio.js` the body.
- `lairs.js` and `lairs2.js` the eight lairs and the ways in, `lairsky.js` their skies, `elder.js` and `titan1.js` to `titan4.js` the monsters who live in them, `flesh.js` what they are sculpted with, `gear.js`, `gear2.js` and `kin.js` his crowns, armour, wings, extra heads and tentacles, `skill5.js` and `skill6.js` the moves those bodies give him, `venom.js` the Hydra's poison clouds, `plume.js` feathers, water ropes, the golden dome and the walls of fire and storm.
- `docs/` the published build that GitHub Pages serves. Update it with `npm run release`.
- `test/` browser test scripts. They need Playwright, which is not in `package.json`. `bot.js` plays the game by itself.

Versions 1 to 16 are separate commits.

## Licence

Copyright (c) 2026 jayhub06. All rights reserved. Free to play, share by link, stream and record. Not open source: please don't re-host, sell or reuse the code without permission. See [LICENSE](LICENSE). Three.js is under the MIT licence, see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
