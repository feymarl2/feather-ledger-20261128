# BUILD-NOTE — FEATHER LEDGER: The Great Escape

Fresh build for make.fun competition `turkey-run-game-01` ("Make the best turkey escape game").
Written from scratch in this session; the only copied file is the kit's `vendor/makefun-game.ts`
(sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`, unchanged).

## The game

A storybook woodcut turkey escape: parchment pages, ink outlines, stamped banners, all art
drawn in canvas (`game/src/render.js`, `game/src/screens.js`). The turkey runs east through
four zones while the farmer gives chase; Thanksgiving dinner is the alternative.

## Systems

- **Feather Economy (the signature mechanic)** — feathers are score in the bank (+25 each)
  and survival in the hand: click or Space spends 3 held feathers on a burst that pulls the
  farmer off the turkey's tail for ~3 seconds. Every chase is a spend-or-save decision.
  (`game/src/feather-economy.js`)
- **Four escalating zones** — Barnyard (hay, fences) → Cornfield Maze (corn walls with gaps,
  corn pickups +40) → Kitchen Gauntlet (oven heat zones that build a heat meter, a cook who
  telegraphs and throws carving knives, close-shave bonuses) → Forest Freedom (finish gate).
  Each zone has its own palette, sky strip, obstacles, and a faster farmer. (`game/src/world.js`,
  `game/src/config.js`)
- **Farmer AI** — patrol → chase on sight → enraged sprints (likelier and faster in later
  zones) → distracted by feather bursts and corn decoys → stunned after a catch; slides
  around fences and corn walls toward the gap edge instead of wedging. (`game/src/farmer-ai.js`)
- **Upgrade choices between zones** — pick 1 of 3 stamped cards (keys 1–3 or click):
  Swift Legs +12% speed, Thick Plumage +1 life, Corn Decoy auto-distract every 12s. Picks stack.
  (`game/src/upgrades.js`)
- **HUD** — score, distance, lives (hearts), feather count with burst cost, farmer-mood stamp
  (PATROLLING / CHASING! / ENRAGED! / DISTRACTED!), oven-heat meter, and a four-zone progress
  rule. Title screen, pause, caught and escaped end screens with stats and restart.
- **Controls & sound** — Arrows/WASD run, click/Space feather burst, P pause, M mute,
  R restart, Enter starts. WebAudio gobbles, chimes, knife whooshes, win jingle; no audio files.
  (`game/src/input.js`, `game/src/audio.js`)
- **Demo autopilot** — `?demo=1` runs a gap-reading autopilot (attract mode + playability proof);
  `?shot=<scene>` stages the screenshot scenes. Both render the game's own code.

## Layout

- `main.ts` — Node 22 hand-in: copies `game/` + `screenshots/` to the output dir and writes
  `dossier.json` via `buildDossier` from the kit vendor file.
- `game/index.html`, `game/style.css`, `game/src/` — config, input, audio, world, farmer-ai,
  feather-economy, upgrades, render, screens, main (one job per file).
- `screenshots/` — 1-title, 2-barnyard-chase, 3-kitchen-gauntlet, 4-escaped (1280×720 PNG,
  each under 256 KiB, real headless-Chromium renders).
- `LICENSE` — MIT.

## Test results (local)

- `node --check` clean on all 9 game modules; no `http` references anywhere in `game/`.
- Served statically; headless Chromium renders with zero console errors.
- CDP-driven demo playthrough: **escaped** (score 2001, 26 feathers, 26.8s, 0 errors);
  idle-turkey test: **caught** after 3 farmer catches (keyboard Enter start verified).
- `node main.ts` run twice: byte-identical `dossier.json` (959,180 bytes, 12 source files,
  4 images).

Not pushed, not submitted, not bundled — ready for the parent's submission step.
