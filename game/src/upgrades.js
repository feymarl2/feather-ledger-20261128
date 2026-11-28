// Between-zone upgrade choices: one stamped card of three, stacking across the run.

import { UPGRADE_CARDS, MAX_LIVES } from './config.js';

export function makeUpgrades() {
  return { swiftLegs: 0, thickPlumage: 0, cornDecoy: 0 };
}

export function turkeySpeed(upgrades) {
  return 232 * Math.pow(1.12, upgrades.swiftLegs);
}

export function applyUpgrade(state, cardId) {
  const u = state.upgrades;
  if (cardId === 'swift-legs') u.swiftLegs += 1;
  if (cardId === 'thick-plumage') {
    u.thickPlumage += 1;
    state.lives = Math.min(MAX_LIVES, state.lives + 1);
  }
  if (cardId === 'corn-decoy') {
    u.cornDecoy += 1;
    state.ledger.decoyTimer = 6;
  }
  state.upgradeLog.push(UPGRADE_CARDS.find((c) => c.id === cardId).name);
}

export function upgradeSummary(state) {
  if (state.upgradeLog.length === 0) return 'No upgrades taken';
  return state.upgradeLog.join(' · ');
}

// Card rectangles on the upgrade screen, shared by drawing and clicking.
export function upgradeCardRects() {
  return UPGRADE_CARDS.map((card, i) => ({
    card,
    x: 130 + i * 245,
    y: 196,
    w: 215,
    h: 230,
  }));
}
