// The escape route: four hand-laid zones of obstacles, feathers, ovens, and the knife thrower.

import { TRACK_TOP, TRACK_BOTTOM, WORLD_END, FINISH_X } from './config.js';

// A small seeded generator so every run lays the same fair route.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const midY = (TRACK_TOP + TRACK_BOTTOM) / 2;

export function buildWorld() {
  const rng = makeRng(20261128);
  const obstacles = [];
  const feathers = [];
  const corns = [];
  const ovens = [];

  const block = (x, y, w, h, kind) => obstacles.push({ x, y, w, h, kind });
  const featherRow = (x, y, n, dx) => {
    for (let i = 0; i < n; i++) feathers.push({ x: x + i * dx, y: y + Math.sin(i * 1.7) * 8, taken: false, phase: rng() * 6.28 });
  };

  // Zone 1 · Barnyard: hay bales and fence lines with honest gaps.
  block(420, 210, 64, 46, 'hay'); block(640, 350, 64, 46, 'hay'); block(880, 190, 64, 46, 'hay');
  block(1080, 330, 64, 46, 'hay'); block(1300, 230, 64, 46, 'hay');
  block(520, TRACK_TOP, 18, 150, 'fence'); block(520, 360, 18, TRACK_BOTTOM - 360, 'fence');
  block(1000, TRACK_TOP, 18, 210, 'fence'); block(1000, 420, 18, TRACK_BOTTOM - 420, 'fence');
  block(1420, TRACK_TOP, 18, 120, 'fence'); block(1420, 330, 18, TRACK_BOTTOM - 330, 'fence');
  featherRow(300, midY - 40, 3, 46); featherRow(760, midY + 70, 3, 46); featherRow(1180, midY - 80, 3, 46);

  // Zone 2 · Cornfield Maze: tall corn walls, each with one gap, plus corn pickups worth score.
  const gaps = [210, 390, 260, 420, 230, 370];
  gaps.forEach((gapY, i) => {
    const x = 1830 + i * 250;
    block(x, TRACK_TOP, 30, Math.max(0, gapY - 55 - TRACK_TOP), 'cornwall');
    block(x, gapY + 55, 30, Math.max(0, TRACK_BOTTOM - (gapY + 55)), 'cornwall');
    corns.push({ x: x + 90, y: gapY, taken: false });
    featherRow(x + 130, gapY + (i % 2 ? -70 : 70), 2, 44);
  });
  block(1990, 430, 56, 40, 'hay'); block(2600, 200, 56, 40, 'hay'); block(2960, 180, 56, 40, 'hay');

  // Zone 3 · Kitchen Gauntlet: counters to weave between, ovens breathing heat into the lane.
  block(3620, 250, 150, 34, 'counter'); block(3920, 360, 150, 34, 'counter');
  block(4220, 240, 150, 34, 'counter'); block(4520, 370, 150, 34, 'counter'); block(4820, 250, 150, 34, 'counter');
  const ovenAt = (x, top) => {
    const y = top ? TRACK_TOP : TRACK_BOTTOM - 62;
    ovens.push({ x, y, w: 110, h: 62, top });
    block(x, y, 110, 62, 'oven');
  };
  ovenAt(3720, true); ovenAt(4100, false); ovenAt(4450, true); ovenAt(4800, false); ovenAt(5050, true);
  featherRow(3560, midY, 3, 46); featherRow(4300, midY + 60, 3, 46); featherRow(4950, midY - 60, 3, 46);

  // Zone 4 · Forest Freedom: logs and rocks, then the finish gate.
  block(5450, 260, 90, 30, 'log'); block(5720, 380, 90, 30, 'log'); block(5980, 220, 90, 30, 'log'); block(6220, 350, 90, 30, 'log');
  block(5580, 170, 44, 36, 'rock'); block(6100, 430, 44, 36, 'rock');
  featherRow(5350, midY - 30, 3, 46); featherRow(5900, midY + 40, 3, 46);

  return { obstacles, feathers, corns, ovens, finishX: FINISH_X, worldEnd: WORLD_END };
}

// Push a circle out of every blocking rectangle; returns the corrected position.
export function resolveCollisions(x, y, r, obstacles) {
  let nx = x;
  let ny = y;
  for (const o of obstacles) {
    const cx = Math.max(o.x, Math.min(nx, o.x + o.w));
    const cy = Math.max(o.y, Math.min(ny, o.y + o.h));
    const dx = nx - cx;
    const dy = ny - cy;
    const d2 = dx * dx + dy * dy;
    if (d2 >= r * r) continue;
    if (d2 > 0.0001) {
      const d = Math.sqrt(d2);
      nx = cx + (dx / d) * r;
      ny = cy + (dy / d) * r;
    } else {
      // Center inside the block: leave by the nearest face.
      const left = nx - o.x;
      const right = o.x + o.w - nx;
      const top = ny - o.y;
      const bottom = o.y + o.h - ny;
      const m = Math.min(left, right, top, bottom);
      if (m === left) nx = o.x - r;
      else if (m === right) nx = o.x + o.w + r;
      else if (m === top) ny = o.y - r;
      else ny = o.y + o.h + r;
    }
  }
  ny = Math.max(TRACK_TOP + r, Math.min(TRACK_BOTTOM - r, ny));
  nx = Math.max(r, Math.min(WORLD_END - r, nx));
  return { x: nx, y: ny };
}

// The heat an oven breathes into the lane in front of its door.
export function ovenHeatRect(oven) {
  return oven.top
    ? { x: oven.x - 8, y: oven.y + oven.h, w: oven.w + 16, h: 74 }
    : { x: oven.x - 8, y: oven.y - 74, w: oven.w + 16, h: 74 };
}

export function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

// Kitchen knife thrower: a telegraphed throw every few seconds while the turkey is in the kitchen.
export function updateKnifeThrower(state, dt) {
  const events = [];
  if (state.zoneIndex !== 2) return events;
  state.knifeTimer -= dt;
  if (state.knifeTimer <= 0 && !state.knifeTelegraph) {
    const t = state.turkey;
    state.knifeTelegraph = { x: t.x, y: t.y, t: 0.65 };
    state.knifeTimer = 3.4;
  }
  if (state.knifeTelegraph) {
    state.knifeTelegraph.t -= dt;
    if (state.knifeTelegraph.t <= 0) {
      const fromX = state.cameraX + 940;
      const fromY = TRACK_TOP + 26;
      const tx = state.knifeTelegraph.x;
      const ty = state.knifeTelegraph.y;
      const dx = tx - fromX;
      const dy = ty - fromY;
      const len = Math.hypot(dx, dy) || 1;
      state.knives.push({
        x: fromX, y: fromY,
        vx: (dx / len) * 430, vy: (dy / len) * 430,
        spin: 0, life: 2.6, grazed: false,
      });
      state.knifeTelegraph = null;
      events.push('knife-thrown');
    }
  }
  return events;
}

export function updateKnives(state, dt) {
  const events = [];
  const t = state.turkey;
  for (const knife of state.knives) {
    knife.x += knife.vx * dt;
    knife.y += knife.vy * dt;
    knife.spin += dt * 18;
    knife.life -= dt;
    const d = Math.hypot(knife.x - t.x, knife.y - t.y);
    if (d < 26 && t.invuln <= 0) {
      knife.life = 0;
      events.push('knife-hit');
    } else if (!knife.grazed && d < 52 && d >= 26) {
      knife.grazed = true;
      events.push('knife-graze');
    }
  }
  state.knives = state.knives.filter((k) => k.life > 0);
  return events;
}
