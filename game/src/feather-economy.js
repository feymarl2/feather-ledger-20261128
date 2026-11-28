// The Feather Ledger itself: feathers are score in the bank and survival in the hand.
// Collect them for points, or spend a burst to pull the farmer off your tail.

import { FEATHER_BURST_COST, FEATHER_SCORE } from './config.js';
import { distractFarmer } from './farmer-ai.js';

export function makeLedger() {
  return {
    held: 0,
    collected: 0,
    spent: 0,
    bursts: 0,
    score: 0,
    burstCooldown: 0,
    decoyTimer: 12,
    popups: [],
  };
}

export function addPopup(ledger, x, y, text, color) {
  ledger.popups.push({ x, y, text, color: color || '#2b1a0e', t: 1.1 });
}

export function collectPickups(state) {
  const t = state.turkey;
  const ledger = state.ledger;
  let got = null;
  for (const feather of state.world.feathers) {
    if (feather.taken) continue;
    if (Math.hypot(feather.x - t.x, feather.y - t.y) < 30) {
      feather.taken = true;
      ledger.held += 1;
      ledger.collected += 1;
      ledger.score += FEATHER_SCORE;
      addPopup(ledger, feather.x, feather.y - 18, `+${FEATHER_SCORE} FEATHER`, '#7a4a12');
      got = 'feather';
    }
  }
  for (const corn of state.world.corns) {
    if (corn.taken) continue;
    if (Math.hypot(corn.x - t.x, corn.y - t.y) < 30) {
      corn.taken = true;
      ledger.score += 40;
      addPopup(ledger, corn.x, corn.y - 18, '+40 CORN', '#5d7a2e');
      got = 'corn';
    }
  }
  return got;
}

// Spend a burst: feathers erupt behind the turkey and the farmer turns to gather them.
export function dropFeatherBurst(state, free) {
  const ledger = state.ledger;
  const t = state.turkey;
  if (ledger.burstCooldown > 0) return 'cooldown';
  if (!free && ledger.held < FEATHER_BURST_COST) {
    addPopup(ledger, t.x, t.y - 34, `NEED ${FEATHER_BURST_COST} FEATHERS!`, '#a53f2a');
    return 'poor';
  }
  if (!free) {
    ledger.held -= FEATHER_BURST_COST;
    ledger.spent += FEATHER_BURST_COST;
  }
  ledger.bursts += 1;
  ledger.burstCooldown = 1.0;
  const bx = t.x - 46;
  const by = t.y + (state.farmer.y > t.y ? -26 : 26);
  for (let i = 0; i < 9; i++) {
    state.burstFeathers.push({
      x: bx + (Math.random() - 0.5) * 30,
      y: by + (Math.random() - 0.5) * 24,
      vx: (Math.random() - 0.5) * 60,
      vy: -30 - Math.random() * 40,
      spin: Math.random() * 6.28,
      t: 2.6,
    });
  }
  distractFarmer(state.farmer, bx, by);
  addPopup(ledger, bx, by - 26, free ? 'CORN DECOY!' : 'FEATHER BURST!', '#a53f2a');
  return 'burst';
}

export function updateLedger(state, dt) {
  const ledger = state.ledger;
  ledger.burstCooldown = Math.max(0, ledger.burstCooldown - dt);
  for (const popup of ledger.popups) {
    popup.t -= dt;
    popup.y -= dt * 26;
  }
  ledger.popups = ledger.popups.filter((p) => p.t > 0);
  for (const bf of state.burstFeathers) {
    bf.x += bf.vx * dt;
    bf.y += bf.vy * dt;
    bf.vy += dt * 46;
    bf.spin += dt * 5;
    bf.t -= dt;
  }
  state.burstFeathers = state.burstFeathers.filter((bf) => bf.t > 0);

  // The Corn Decoy upgrade pops a free distraction on its own clock.
  if (state.upgrades.cornDecoy > 0 && state.farmer.state !== 'distracted') {
    ledger.decoyTimer -= dt;
    if (ledger.decoyTimer <= 0) {
      ledger.decoyTimer = 12;
      return dropFeatherBurst(state, true);
    }
  }
  return null;
}
