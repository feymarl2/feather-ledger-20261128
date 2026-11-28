// Farmer brain: patrols the coop, chases on sight, turns enraged in the kitchen, and falls for feather bursts.

import { FARMER_RADIUS, DISTRACT_SECONDS } from './config.js';
import { resolveCollisions } from './world.js';

export function makeFarmer() {
  return {
    x: 90, y: 300, vx: 0, vy: 0,
    state: 'patrol', // patrol | chase | enraged | distracted | stunned
    stateT: 0,
    patrolDir: 1,
    distractX: 0, distractY: 0,
    enrageT: 0,
    face: 1,
    stepPhase: 0,
  };
}

export function distractFarmer(farmer, x, y) {
  farmer.state = 'distracted';
  farmer.stateT = DISTRACT_SECONDS;
  farmer.distractX = x;
  farmer.distractY = y;
}

export function stunFarmer(farmer, seconds) {
  farmer.state = 'stunned';
  farmer.stateT = seconds;
}

// Returns 'caught' when the farmer lays a hand on the turkey this frame.
export function updateFarmer(state, dt) {
  const f = state.farmer;
  const t = state.turkey;
  const zone = state.zone;
  f.stateT -= dt;

  const distToTurkey = Math.hypot(t.x - f.x, t.y - f.y);
  let speed = zone.farmerSpeed;
  let goalX = t.x;
  let goalY = t.y;

  if (f.state === 'patrol') {
    goalX = f.x + f.patrolDir * 60;
    goalY = 300 + Math.sin(state.time * 0.7) * 60;
    speed = 70;
    if (f.x > 260) f.patrolDir = -1;
    if (f.x < 80) f.patrolDir = 1;
    if (distToTurkey < 330 || t.x > 240) {
      f.state = 'chase';
      f.stateT = 0;
      state.banner = { text: 'SPOTTED!', t: 1.1 };
    }
  } else if (f.state === 'distracted') {
    goalX = f.distractX;
    goalY = f.distractY;
    speed = zone.farmerSpeed * 0.85;
    if (f.stateT <= 0) {
      f.state = 'chase';
      state.banner = { text: 'HE\'S BACK!', t: 0.9 };
    }
  } else if (f.state === 'stunned') {
    speed = 0;
    if (f.stateT <= 0) f.state = 'chase';
  } else {
    // Chase, with an enraged sprint that grows likelier the deeper the kitchen and forest get.
    f.enrageT -= dt;
    const enrageChance = state.zoneIndex >= 2 ? 0.5 : 0.16;
    if (f.state === 'chase' && f.enrageT <= 0 && distToTurkey > 200) {
      f.state = 'enraged';
      f.stateT = 1.6 + enrageChance;
    }
    if (f.state === 'enraged') {
      speed = zone.farmerSpeed * 1.22;
      if (f.stateT <= 0) {
        f.state = 'chase';
        f.enrageT = 3.2;
      }
    }
  }

  if (speed > 0) {
    const dx = goalX - f.x;
    const dy = goalY - f.y;
    const len = Math.hypot(dx, dy) || 1;
    // A farmer wedged on a fence slides along it toward the turkey instead of stopping dead.
    let nx = f.x + (dx / len) * speed * dt;
    let ny = f.y + (dy / len) * speed * dt;
    const solved = resolveCollisions(nx, ny, FARMER_RADIUS, state.world.obstacles);
    if (Math.abs(solved.x - nx) > 1.5 || Math.abs(solved.y - ny) > 1.5) {
      // Wedged on a fence or corn wall: slide toward the edge on the turkey's side of the blocker.
      const blocker = state.world.obstacles.find((o) =>
        f.x > o.x - FARMER_RADIUS - 6 && f.x < o.x + o.w + FARMER_RADIUS + 6 &&
        f.y > o.y - FARMER_RADIUS - 6 && f.y < o.y + o.h + FARMER_RADIUS + 6);
      if (blocker) {
        const edgeY = t.y < blocker.y + blocker.h / 2
          ? blocker.y - FARMER_RADIUS - 3
          : blocker.y + blocker.h + FARMER_RADIUS + 3;
        ny = f.y + Math.sign(edgeY - f.y || 1) * speed * dt;
        const retry = resolveCollisions(solved.x, ny, FARMER_RADIUS, state.world.obstacles);
        nx = retry.x; ny = retry.y;
      } else {
        nx = solved.x; ny = solved.y;
      }
    } else {
      nx = solved.x; ny = solved.y;
    }
    f.face = dx >= 0 ? 1 : -1;
    f.stepPhase += dt * (speed / 26);
    f.x = nx;
    f.y = ny;
  }

  if (distToTurkey < FARMER_RADIUS + 15 && t.invuln <= 0 && f.state !== 'distracted' && f.state !== 'stunned') {
    return 'caught';
  }
  return null;
}

export function farmerMoodLabel(farmer) {
  switch (farmer.state) {
    case 'patrol': return 'PATROLLING';
    case 'distracted': return 'DISTRACTED!';
    case 'stunned': return 'DAZED…';
    case 'enraged': return 'ENRAGED!';
    default: return 'CHASING!';
  }
}
