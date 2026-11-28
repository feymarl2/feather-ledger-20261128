// Feather Ledger: The Great Escape — game loop, state machine, and the run from coop to forest.

import { VIEW_W, ZONES, WORLD_END, TURKEY_RADIUS, START_LIVES, INVULN_SECONDS, zoneAt, zoneIndexAt } from './config.js';
import { buildWorld, resolveCollisions, ovenHeatRect, pointInRect, updateKnifeThrower, updateKnives } from './world.js';
import { makeFarmer, updateFarmer, stunFarmer } from './farmer-ai.js';
import { makeLedger, collectPickups, dropFeatherBurst, updateLedger, addPopup } from './feather-economy.js';
import { makeUpgrades, turkeySpeed, applyUpgrade, upgradeCardRects } from './upgrades.js';
import { installInput, runVector, wasPressed, takeClick, endInputFrame } from './input.js';
import { unlockAudio, toggleMute, sfx } from './audio.js';
import { drawBackdrop, drawWorld, drawActors } from './render.js';
import { drawHud, drawTitle, drawUpgradeChoice, drawEnd, drawPaused, drawBanner, drawZoneIntro, startButtonRect, restartButtonRect } from './screens.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const DEMO = params.get('demo') === '1';
const SHOT = params.get('shot');

function freshState() {
  const world = buildWorld();
  return {
    screen: 'title',
    world,
    turkey: { x: 150, y: 305, face: 1, runPhase: 0, invuln: 0 },
    farmer: makeFarmer(),
    ledger: makeLedger(),
    upgrades: makeUpgrades(),
    upgradeLog: [],
    lives: START_LIVES,
    heat: 0,
    cameraX: 0,
    time: 0,
    runTime: 0,
    zone: ZONES[0],
    zoneIndex: 0,
    pendingZone: 0,
    zoneIntroT: 0,
    banner: null,
    knives: [],
    knifeTimer: 2.2,
    knifeTelegraph: null,
    burstFeathers: [],
    shake: 0,
    frozen: false,
    finished: false,
  };
}

let state = freshState();

function startRun() {
  const keepTime = state.time;
  state = freshState();
  state.time = keepTime;
  state.screen = 'play';
  state.zoneIntroT = 2.2;
  state.banner = { text: 'RUN, TURKEY, RUN!', t: 1.4 };
  sfx.gobble();
}

function hurt(kind) {
  if (state.turkey.invuln > 0 || state.finished) return;
  state.lives -= 1;
  state.heat = 0;
  state.shake = 0.4;
  state.turkey.invuln = INVULN_SECONDS;
  sfx.hurt();
  const words = { farmer: 'CAUGHT A FEATHER!', oven: 'TOO HOT!', knife: 'NICKED BY THE KNIFE!' };
  state.banner = { text: words[kind] || 'OUCH!', t: 1.2 };
  state.farmer.x = Math.max(40, state.turkey.x - 250);
  state.farmer.y = state.turkey.y;
  stunFarmer(state.farmer, 1.3);
  if (state.lives <= 0) {
    state.finished = true;
    state.screen = 'caught';
    sfx.caught();
    reportResult('caught');
  }
}

function escape() {
  if (state.finished) return;
  state.finished = true;
  state.ledger.score += 500;
  state.screen = 'escaped';
  sfx.escaped();
  reportResult('escaped');
}

function reportResult(result) {
  const el = document.getElementById('test-result');
  const score = state.ledger.score + Math.floor(state.turkey.x / 10);
  el.textContent = `RESULT ${result} score=${score} lives=${state.lives} feathers=${state.ledger.collected} bursts=${state.ledger.bursts} time=${state.runTime.toFixed(1)}`;
  window.__ledgerResult = el.textContent;
}

function chooseUpgrade(cardId) {
  applyUpgrade(state, cardId);
  sfx.upgrade();
  state.zoneIndex = state.pendingZone;
  state.zone = ZONES[state.zoneIndex];
  state.zoneIntroT = 2.4;
  state.banner = { text: state.zone.name, t: 1.6 };
  state.farmer.enrageT = 2.5;
  state.screen = 'play';
}

// A simple autopilot for the attract demo and headless playability checks.
function demoVector() {
  const t = state.turkey;
  let vy = 0;
  let targetY = 305;
  let bestD = 1e9;
  for (const feather of state.world.feathers) {
    if (feather.taken) continue;
    const dx = feather.x - t.x;
    if (dx > 0 && dx < 320 && dx < bestD) { bestD = dx; targetY = feather.y; }
  }
  for (const corn of state.world.corns) {
    if (corn.taken) continue;
    const dx = corn.x - t.x;
    if (dx > 0 && dx < 200) targetY = corn.y;
  }
  vy = Math.sign(targetY - t.y) * 0.85;
  // Aim for the gap in the next fence or corn wall, the way a player reads the route.
  const wallXs = [...new Set(state.world.obstacles
    .filter((o) => (o.kind === 'cornwall' || o.kind === 'fence') && o.x + o.w > t.x - 24 && o.x < t.x + 190)
    .map((o) => o.x))];
  if (wallXs.length > 0) {
    const wx = Math.min(...wallXs);
    const segs = state.world.obstacles.filter((o) => o.x === wx).sort((a, b) => a.y - b.y);
    if (segs.length >= 2) {
      const gapCenter = (segs[0].y + segs[0].h + segs[1].y) / 2;
      vy = Math.abs(gapCenter - t.y) > 10 ? Math.sign(gapCenter - t.y) : 0;
    }
  } else {
    for (const o of state.world.obstacles) {
      const aheadX = o.x - t.x;
      if (aheadX > -70 && aheadX < 95 && t.y > o.y - 34 && t.y < o.y + o.h + 34) {
        const center = o.y + o.h / 2;
        vy = t.y < center ? -1 : 1;
      }
    }
  }
  for (const oven of state.world.ovens) {
    const heat = ovenHeatRect(oven);
    if (t.x > heat.x - 40 && t.x < heat.x + heat.w + 20 && t.y > heat.y - 30 && t.y < heat.y + heat.h + 30) {
      vy = oven.top ? 1 : -1;
    }
  }
  if (state.knifeTelegraph) vy = state.knifeTelegraph.y > t.y ? -1 : 1;
  const farmerD = Math.hypot(state.farmer.x - t.x, state.farmer.y - t.y);
  if (farmerD < 150 && state.ledger.held >= 3) {
    if (dropFeatherBurst(state, false) === 'burst') sfx.burst();
  }
  if (farmerD < 110) vy += state.farmer.y > t.y ? -0.7 : 0.7;
  return { x: 1, y: Math.max(-1, Math.min(1, vy)) };
}

function updatePlay(dt) {
  state.runTime += dt;
  const t = state.turkey;
  const v = DEMO ? demoVector() : runVector();
  const speed = turkeySpeed(state.upgrades);
  const moving = v.x !== 0 || v.y !== 0;
  if (moving) {
    const solved = resolveCollisions(t.x + v.x * speed * dt, t.y + v.y * speed * dt, TURKEY_RADIUS, state.world.obstacles);
    t.x = solved.x;
    t.y = solved.y;
    t.runPhase += dt * 11;
    if (v.x !== 0) t.face = v.x > 0 ? 1 : -1;
  }
  t.invuln = Math.max(0, t.invuln - dt);

  // Oven heat builds in the breath of an oven and cools in open air.
  let inHeat = false;
  for (const oven of state.world.ovens) {
    if (pointInRect(t.x, t.y, ovenHeatRect(oven))) inHeat = true;
  }
  state.heat = Math.max(0, Math.min(100, state.heat + (inHeat ? 58 * dt : -75 * dt)));
  if (state.heat >= 100) hurt('oven');

  const got = collectPickups(state);
  if (got === 'feather') sfx.feather();
  if (got === 'corn') sfx.corn();

  if (!DEMO && (wasPressed('Space') || state.clickedThisFrame)) {
    const result = dropFeatherBurst(state, false);
    if (result === 'burst') { sfx.burst(); sfx.gobble(); }
  }

  const farmerEvent = updateFarmer(state, dt);
  if (farmerEvent === 'caught') hurt('farmer');

  for (const event of updateKnifeThrower(state, dt)) {
    if (event === 'knife-thrown') sfx.knife();
  }
  for (const event of updateKnives(state, dt)) {
    if (event === 'knife-hit') hurt('knife');
    if (event === 'knife-graze') {
      state.ledger.score += 15;
      addPopup(state.ledger, t.x, t.y - 30, 'CLOSE SHAVE +15', '#33512e');
    }
  }

  if (updateLedger(state, dt) === 'burst') sfx.burst();

  if (state.banner) state.banner.t -= dt;
  state.zoneIntroT = Math.max(0, state.zoneIntroT - dt);
  state.shake = Math.max(0, state.shake - dt);
  state.cameraX = Math.max(0, Math.min(WORLD_END - VIEW_W, t.x - 340));

  if (t.x >= state.world.finishX) {
    escape();
    return;
  }
  const newZone = zoneIndexAt(t.x);
  if (newZone > state.zoneIndex) {
    state.pendingZone = newZone;
    state.banner = null;
    state.zoneIntroT = 0;
    state.screen = 'upgrade';
    sfx.stamp();
  }
}

function pointInButton(click, rect) {
  return click && click.x >= rect.x && click.x <= rect.x + rect.w && click.y >= rect.y && click.y <= rect.y + rect.h;
}

function update(dt) {
  state.time += dt;
  const click = takeClick();
  state.clickedThisFrame = !!click;
  if (wasPressed('KeyM')) toggleMute();

  if (state.screen === 'title') {
    if (wasPressed('Enter') || wasPressed('Space') || pointInButton(click, startButtonRect())) startRun();
  } else if (state.screen === 'play') {
    if (wasPressed('KeyP') || wasPressed('Escape')) state.screen = 'paused';
    else if (wasPressed('KeyR')) startRun();
    else if (!state.frozen) updatePlay(dt);
  } else if (state.screen === 'paused') {
    if (wasPressed('KeyP') || wasPressed('Escape')) state.screen = 'play';
    if (wasPressed('KeyR')) startRun();
  } else if (state.screen === 'upgrade') {
    const cards = upgradeCardRects();
    let chosen = null;
    if (DEMO) chosen = cards[state.pendingZone % cards.length].card.id;
    if (wasPressed('Digit1')) chosen = cards[0].card.id;
    if (wasPressed('Digit2')) chosen = cards[1].card.id;
    if (wasPressed('Digit3')) chosen = cards[2].card.id;
    if (click) {
      for (const { card, x, y, w, h } of cards) {
        if (click.x >= x && click.x <= x + w && click.y >= y && click.y <= y + h) chosen = card.id;
      }
    }
    if (chosen) chooseUpgrade(chosen);
  } else if (state.screen === 'caught' || state.screen === 'escaped') {
    if (wasPressed('KeyR') || wasPressed('Enter') || pointInButton(click, restartButtonRect())) startRun();
  }
  endInputFrame();
}

function render() {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake * 18, (Math.random() - 0.5) * state.shake * 14);
  }
  if (state.screen === 'title') {
    drawTitle(ctx, state);
  } else if (state.screen === 'caught' || state.screen === 'escaped') {
    drawEnd(ctx, state, state.screen === 'escaped');
  } else {
    drawBackdrop(ctx, state);
    drawWorld(ctx, state);
    drawActors(ctx, state);
    drawHud(ctx, state);
    drawBanner(ctx, state);
    drawZoneIntro(ctx, state);
    if (state.screen === 'upgrade') drawUpgradeChoice(ctx, state);
    if (state.screen === 'paused') drawPaused(ctx);
  }
  ctx.restore();
}

// Staged scenes for the entry's screenshots: real renders of this game's own code.
function applyShotStage(name) {
  if (name === 'title') {
    state.screen = 'title';
    state.time = 1.2;
    return;
  }
  startRun();
  state.frozen = true;
  if (name === 'barnyard') {
    state.turkey.x = 780; state.turkey.y = 300; state.turkey.runPhase = 2.1;
    state.farmer.x = 575; state.farmer.y = 316; state.farmer.state = 'chase'; state.farmer.stepPhase = 3.4;
    state.ledger.held = 4; state.ledger.collected = 5; state.ledger.score = 125;
    state.lives = 3; state.runTime = 6.2;
    state.banner = { text: 'SPOTTED!', t: 1.1 };
    state.zoneIntroT = 0;
    state.cameraX = state.turkey.x - 340;
  } else if (name === 'kitchen') {
    state.zoneIndex = 2; state.zone = ZONES[2];
    state.turkey.x = 4380; state.turkey.y = 332; state.turkey.runPhase = 4.4;
    state.farmer.x = 4170; state.farmer.y = 300; state.farmer.state = 'enraged'; state.farmer.stateT = 9; state.farmer.stepPhase = 5.2;
    state.upgrades.swiftLegs = 1; state.upgradeLog = ['SWIFT LEGS'];
    state.ledger.held = 2; state.ledger.collected = 11; state.ledger.spent = 3; state.ledger.bursts = 1; state.ledger.score = 420;
    state.lives = 2; state.heat = 46; state.runTime = 31.5;
    state.knifeTelegraph = { x: state.turkey.x, y: state.turkey.y, t: 0.5 };
    state.knives.push({ x: 4560, y: 246, vx: -300, vy: 140, spin: 1.2, life: 2, grazed: false });
    state.banner = null; state.zoneIntroT = 0;
    state.cameraX = state.turkey.x - 340;
  } else if (name === 'upgrade') {
    state.turkey.x = 1650; state.turkey.y = 305;
    state.pendingZone = 1;
    state.ledger.held = 5; state.ledger.collected = 8; state.ledger.score = 260;
    state.banner = null; state.zoneIntroT = 0;
    state.screen = 'upgrade';
    state.cameraX = state.turkey.x - 340;
  } else if (name === 'escaped') {
    state.turkey.x = state.world.finishX; state.turkey.y = 305;
    state.ledger.collected = 14; state.ledger.spent = 6; state.ledger.bursts = 2; state.ledger.score = 850;
    state.upgradeLog = ['SWIFT LEGS', 'CORN DECOY', 'THICK PLUMAGE'];
    state.lives = 2; state.runTime = 58.4;
    state.finished = true;
    state.screen = 'escaped';
    state.cameraX = WORLD_END - VIEW_W;
  }
}

installInput(canvas, unlockAudio);
if (SHOT) applyShotStage(SHOT);
else if (DEMO) startRun();
window.__ledgerState = () => state;

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
