// Storybook woodcut rendering: parchment, ink outlines, hatching, and stamped banners.
// Every sprite is drawn in canvas — turkey, farmer, ovens, knives, and the four zones.

import { VIEW_W, VIEW_H, TRACK_TOP, TRACK_BOTTOM, INK, ZONES } from './config.js';
import { ovenHeatRect } from './world.js';

function hash(n) {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
}

export function stampBanner(ctx, x, y, text, color, angle, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  ctx.font = `bold ${size || 30}px Georgia, serif`;
  const w = ctx.measureText(text).width + 34;
  const h = (size || 30) + 20;
  ctx.fillStyle = 'rgba(243,226,184,0.92)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.rect(-w / 2, -h / 2, w, h);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.strokeRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

function hatchGround(ctx, camX, zone) {
  ctx.strokeStyle = 'rgba(43,26,14,0.16)';
  ctx.lineWidth = 1.4;
  const spacing = 46;
  const off = -(camX % spacing);
  for (let x = off; x < VIEW_W; x += spacing) {
    for (let y = TRACK_TOP + 26; y < TRACK_BOTTOM; y += 54) {
      const j = hash(Math.floor((x + camX) / spacing) * 31 + y);
      ctx.beginPath();
      ctx.moveTo(x + j * 14, y);
      ctx.lineTo(x + 16 + j * 10, y + 5);
      ctx.stroke();
    }
  }
  ctx.fillStyle = zone.groundDark;
  for (let i = 0; i < 9; i++) {
    const wx = Math.floor(camX / 210) * 210 + i * 210;
    const px = wx - camX + hash(wx) * 90;
    const py = TRACK_TOP + 40 + hash(wx * 3) * (TRACK_BOTTOM - TRACK_TOP - 80);
    ctx.beginPath();
    ctx.ellipse(px, py, 44, 10, 0, 0, Math.PI * 2);
    ctx.globalAlpha = 0.35;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawSkyStrip(ctx, state) {
  const zone = state.zone;
  ctx.fillStyle = zone.sky;
  ctx.fillRect(0, 0, VIEW_W, TRACK_TOP);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, TRACK_TOP);
  ctx.lineTo(VIEW_W, TRACK_TOP);
  ctx.stroke();
  const camX = state.cameraX;
  if (zone.id === 'barnyard') {
    // A red barn sliding past, with a sun stamped in the corner.
    const bx = 620 - (camX % 1400);
    ctx.fillStyle = '#a53f2a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.fillRect(bx, 92, 150, TRACK_TOP - 92);
    ctx.strokeRect(bx, 92, 150, TRACK_TOP - 92);
    ctx.beginPath();
    ctx.moveTo(bx - 12, 94); ctx.lineTo(bx + 75, 74); ctx.lineTo(bx + 162, 94);
    ctx.closePath(); ctx.fillStyle = '#6e2a1c'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f3e2b8';
    ctx.fillRect(bx + 60, 104, 30, 26);
    ctx.strokeRect(bx + 60, 104, 30, 26);
    ctx.fillStyle = '#e8a13c';
    ctx.beginPath(); ctx.arc(88, 106, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (zone.id === 'cornfield') {
    ctx.strokeStyle = '#5d7a2e';
    ctx.lineWidth = 3;
    for (let x = -(camX % 60); x < VIEW_W; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, TRACK_TOP);
      ctx.quadraticCurveTo(x + 8, 108, x + 2, 82 + hash(x + camX) * 18);
      ctx.stroke();
      ctx.fillStyle = '#d9a83c';
      ctx.beginPath(); ctx.ellipse(x + 12, 114, 6, 12, 0.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (zone.id === 'kitchen') {
    // Kitchen tiles and hanging pans above the gauntlet.
    ctx.strokeStyle = 'rgba(43,26,14,0.35)';
    ctx.lineWidth = 1.5;
    for (let x = -(camX % 52); x < VIEW_W; x += 52) {
      ctx.strokeRect(x, 74, 52, 36);
      ctx.strokeRect(x, 110, 52, 36);
    }
    for (let i = 0; i < 5; i++) {
      const x = 120 + i * 190 - (camX % 950);
      ctx.strokeStyle = INK;
      ctx.beginPath(); ctx.moveTo(x, 74); ctx.lineTo(x, 94); ctx.stroke();
      ctx.fillStyle = '#8a8f96';
      ctx.beginPath(); ctx.arc(x, 106, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5c6066';
      ctx.beginPath(); ctx.arc(x, 106, 7, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // Forest canopy.
    for (let x = -(camX % 130); x < VIEW_W; x += 130) {
      ctx.fillStyle = '#33512e';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x + 40, 102, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 84, 114, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6b4a26';
      ctx.fillRect(x + 36, 122, 9, TRACK_TOP - 122);
    }
  }
}

export function drawBackdrop(ctx, state) {
  const zone = state.zone;
  ctx.fillStyle = zone.ground;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawSkyStrip(ctx, state);
  if (zone.id === 'kitchen') {
    // Checkerboard kitchen floor under the ink.
    const s = 48;
    for (let x = -(state.cameraX % (s * 2)); x < VIEW_W; x += s) {
      for (let y = TRACK_TOP; y < TRACK_BOTTOM; y += s) {
        const odd = (Math.floor((x + state.cameraX) / s) + Math.floor(y / s)) % 2 === 0;
        if (odd) { ctx.fillStyle = 'rgba(43,26,14,0.10)'; ctx.fillRect(x, y, s, s); }
      }
    }
  }
  hatchGround(ctx, state.cameraX, zone);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, TRACK_BOTTOM); ctx.lineTo(VIEW_W, TRACK_BOTTOM);
  ctx.stroke();
  ctx.fillStyle = '#8a6a3b';
  ctx.fillRect(0, TRACK_BOTTOM, VIEW_W, VIEW_H - TRACK_BOTTOM);
  ctx.strokeStyle = 'rgba(43,26,14,0.4)';
  for (let x = -(state.cameraX % 70); x < VIEW_W; x += 70) {
    ctx.beginPath(); ctx.moveTo(x, TRACK_BOTTOM + 8); ctx.lineTo(x + 30, TRACK_BOTTOM + 30); ctx.stroke();
  }
  // Zone gate posts at each boundary.
  for (const z of ZONES) {
    const gx = z.to - state.cameraX;
    if (gx < -60 || gx > VIEW_W + 60 || z.to >= 6600) continue;
    ctx.fillStyle = '#6b4a26';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.fillRect(gx - 5, TRACK_TOP - 6, 10, 60); ctx.strokeRect(gx - 5, TRACK_TOP - 6, 10, 60);
    ctx.fillRect(gx - 5, TRACK_BOTTOM - 54, 10, 60); ctx.strokeRect(gx - 5, TRACK_BOTTOM - 54, 10, 60);
  }
}

function drawFeatherShape(ctx, x, y, scale, angle, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6 / scale;
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.quadraticCurveTo(8, 2, 5, -12);
  ctx.quadraticCurveTo(2, -16, 0, -12);
  ctx.quadraticCurveTo(-7, -2, 0, 10);
  ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 10); ctx.lineTo(0, -11);
  ctx.stroke();
  ctx.restore();
}

function drawObstacle(ctx, o, sx, time) {
  ctx.save();
  ctx.translate(sx, o.y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  if (o.kind === 'hay') {
    ctx.fillStyle = '#e0b84e';
    ctx.beginPath(); ctx.roundRect(0, 0, o.w, o.h, 12); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(43,26,14,0.55)';
    ctx.lineWidth = 1.6;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.arc(o.w / 2, o.h / 2, i * 7, 0.4, 4.6); ctx.stroke();
    }
    ctx.fillStyle = INK;
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HAY', o.w / 2, o.h - 6);
  } else if (o.kind === 'fence') {
    ctx.fillStyle = '#8a6a3b';
    for (let y = 4; y < o.h; y += 26) {
      ctx.fillRect(0, y, o.w, 9); ctx.strokeRect(0, y, o.w, 9);
    }
    ctx.fillRect(5, 0, 8, o.h); ctx.strokeRect(5, 0, 8, o.h);
  } else if (o.kind === 'cornwall') {
    ctx.fillStyle = '#6d8a35';
    ctx.fillRect(0, 0, o.w, o.h);
    ctx.strokeRect(0, 0, o.w, o.h);
    ctx.strokeStyle = '#425c1e';
    ctx.lineWidth = 2;
    for (let y = 10; y < o.h; y += 30) {
      ctx.beginPath(); ctx.moveTo(4, y); ctx.quadraticCurveTo(15, y - 8, 26, y + 4); ctx.stroke();
      ctx.fillStyle = '#d9a83c';
      ctx.beginPath(); ctx.ellipse(15, y + 12, 5, 10, 0.2, 0, Math.PI * 2); ctx.fill();
    }
  } else if (o.kind === 'counter') {
    ctx.fillStyle = '#a4713d';
    ctx.fillRect(0, 0, o.w, o.h); ctx.strokeRect(0, 0, o.w, o.h);
    ctx.fillStyle = '#c98f4e';
    ctx.fillRect(0, 0, o.w, 9); ctx.strokeRect(0, 0, o.w, 9);
    ctx.fillStyle = '#8a8f96';
    ctx.beginPath(); ctx.arc(30, -2, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(o.w - 34, -2, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (o.kind === 'log') {
    ctx.fillStyle = '#7a5327';
    ctx.beginPath(); ctx.roundRect(0, 0, o.w, o.h, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c9a35f';
    ctx.beginPath(); ctx.ellipse(12, o.h / 2, 8, o.h / 2 - 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(o.w - 12, o.h / 2, 8, o.h / 2 - 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (o.kind === 'rock') {
    ctx.fillStyle = '#9a958c';
    ctx.beginPath();
    ctx.moveTo(2, o.h); ctx.lineTo(8, 8); ctx.lineTo(o.w / 2, 0); ctx.lineTo(o.w - 4, 12); ctx.lineTo(o.w - 2, o.h);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, o.h - 8); ctx.lineTo(o.w / 2, 10); ctx.stroke();
  } else if (o.kind === 'oven') {
    ctx.fillStyle = '#3c3f45';
    ctx.fillRect(0, 0, o.w, o.h); ctx.strokeRect(0, 0, o.w, o.h);
    ctx.fillStyle = '#23252a';
    ctx.fillRect(10, 12, o.w - 20, o.h - 24); ctx.strokeRect(10, 12, o.w - 20, o.h - 24);
    const glow = 0.75 + Math.sin(time * 7 + o.x) * 0.2;
    ctx.fillStyle = `rgba(255,${Math.floor(120 + glow * 60)},30,${glow})`;
    ctx.fillRect(16, 18, o.w - 32, o.h - 36);
    ctx.fillStyle = '#f3e2b8';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OVEN', o.w / 2, 12);
    ctx.fillStyle = '#5c6066';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(16 + i * 26, o.h - 6, 3.4, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}

export function drawWorld(ctx, state) {
  const camX = state.cameraX;
  // Oven heat breathes before the oven body so the turkey reads on top of it.
  for (const oven of state.world.ovens) {
    const heat = ovenHeatRect(oven);
    const sx = heat.x - camX;
    if (sx < -180 || sx > VIEW_W + 60) continue;
    ctx.fillStyle = 'rgba(230,90,20,0.20)';
    ctx.fillRect(sx, heat.y, heat.w, heat.h);
    ctx.strokeStyle = 'rgba(181,84,30,0.7)';
    ctx.setLineDash([6, 5]);
    ctx.strokeRect(sx, heat.y, heat.w, heat.h);
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(230,90,20,0.55)';
    for (let i = 0; i < 4; i++) {
      const fx = sx + 14 + i * 30;
      const fy = oven.top ? heat.y + heat.h - 6 : heat.y + 6;
      const fh = 12 + Math.sin(state.time * 9 + i * 1.7 + oven.x) * 5;
      ctx.beginPath();
      ctx.moveTo(fx - 7, fy);
      ctx.quadraticCurveTo(fx, fy + (oven.top ? -fh : fh), fx + 7, fy);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#b3541e';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HEAT!', sx + heat.w / 2, oven.top ? heat.y + heat.h - 16 : heat.y + 18);
  }
  for (const o of state.world.obstacles) {
    const sx = o.x - camX;
    if (sx < -220 || sx > VIEW_W + 60) continue;
    drawObstacle(ctx, o, sx, state.time);
  }
  for (const feather of state.world.feathers) {
    if (feather.taken) continue;
    const sx = feather.x - camX;
    if (sx < -40 || sx > VIEW_W + 40) continue;
    const bob = Math.sin(state.time * 3 + feather.phase) * 4;
    ctx.strokeStyle = 'rgba(122,74,18,0.5)';
    ctx.beginPath(); ctx.arc(sx, feather.y + bob, 13 + Math.sin(state.time * 4 + feather.phase) * 2, 0, Math.PI * 2); ctx.stroke();
    drawFeatherShape(ctx, sx, feather.y + bob, 1.15, Math.sin(state.time * 2 + feather.phase) * 0.3, '#fff6dd');
  }
  for (const corn of state.world.corns) {
    if (corn.taken) continue;
    const sx = corn.x - camX;
    if (sx < -40 || sx > VIEW_W + 40) continue;
    ctx.save();
    ctx.translate(sx, corn.y + Math.sin(state.time * 3 + corn.x) * 3);
    ctx.fillStyle = '#e8b93c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, 8, 14, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6d8a35';
    ctx.beginPath(); ctx.moveTo(-6, 10); ctx.lineTo(-14, 18); ctx.lineTo(-2, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, 10); ctx.lineTo(14, 18); ctx.lineTo(2, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // The finish gate: two pines and a freedom banner.
  const fx = state.world.finishX - camX;
  if (fx > -160 && fx < VIEW_W + 160) {
    ctx.strokeStyle = INK;
    ctx.fillStyle = '#33512e';
    for (const px of [fx - 8, fx + 68]) {
      ctx.beginPath(); ctx.arc(px + 8, TRACK_TOP + 26, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6b4a26';
      ctx.fillRect(px + 3, TRACK_TOP + 44, 9, 80); ctx.strokeRect(px + 3, TRACK_TOP + 44, 9, 80);
      ctx.fillStyle = '#33512e';
    }
    stampBanner(ctx, fx + 38, TRACK_TOP + 66, 'FREEDOM', '#33512e', -0.03, 22);
    ctx.strokeStyle = '#33512e';
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(fx + 38, TRACK_TOP + 90); ctx.lineTo(fx + 38, TRACK_BOTTOM); ctx.stroke();
    ctx.setLineDash([]);
  }
  // Knife telegraph: a dashed line and a target ring where the carving knife will fly.
  if (state.knifeTelegraph) {
    const tx = state.knifeTelegraph.x - camX;
    const ty = state.knifeTelegraph.y;
    ctx.strokeStyle = 'rgba(165,63,42,0.75)';
    ctx.setLineDash([7, 6]);
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(VIEW_W - 8, TRACK_TOP + 26); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(tx, ty, 20 + Math.sin(state.time * 16) * 3, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#a53f2a';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('KNIFE!', tx + 38, ty - 36);
    drawCook(ctx, VIEW_W - 34, TRACK_TOP + 26, state.time);
  }
  for (const knife of state.knives) {
    const sx = knife.x - camX;
    ctx.save();
    ctx.translate(sx, knife.y);
    ctx.rotate(knife.spin);
    ctx.fillStyle = '#d7dde3';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-14, 0); ctx.lineTo(8, -4); ctx.lineTo(16, 0); ctx.lineTo(8, 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5a3a1a';
    ctx.fillRect(-20, -3, 7, 6); ctx.strokeRect(-20, -3, 7, 6);
    ctx.restore();
  }
  for (const bf of state.burstFeathers) {
    drawFeatherShape(ctx, bf.x - camX, bf.y, 1.0, bf.spin, '#ffe9b0');
  }
}

function drawCook(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.fillStyle = '#f7f2e4';
  ctx.fillRect(-11, 4, 22, 26); ctx.strokeRect(-11, 4, 22, 26);
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath(); ctx.arc(0, -4, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(0, -16, 11, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.fillRect(-11, -17, 22, 5); ctx.strokeRect(-11, -17, 22, 5);
  ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(-3, -3); ctx.moveTo(8, -6); ctx.lineTo(3, -3); ctx.stroke();
  ctx.save();
  ctx.translate(-14, 12);
  ctx.rotate(-0.7 + Math.sin(time * 6) * 0.15);
  ctx.fillStyle = '#d7dde3';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-18, -3); ctx.lineTo(-24, 0); ctx.lineTo(-18, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

export function drawTurkey(ctx, x, y, opts) {
  const { face, phase, invuln, heat, scale } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale((scale || 1) * face, scale || 1);
  if (invuln > 0 && Math.floor(invuln * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  // Tail fan: the proud ledger of feathers.
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-14, -2);
    ctx.rotate(i * 0.34 - 0.5);
    ctx.fillStyle = i % 2 ? '#8a5a2b' : '#a06a33';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-9, -14, -5, -26);
    ctx.quadraticCurveTo(1, -29, 4, -24);
    ctx.quadraticCurveTo(7, -10, 0, 0);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // Running legs.
  ctx.strokeStyle = '#c96a1e';
  ctx.lineWidth = 3;
  const legSwing = Math.sin(phase) * 8;
  ctx.beginPath(); ctx.moveTo(-3, 13); ctx.lineTo(-3 + legSwing, 24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, 13); ctx.lineTo(5 - legSwing, 24); ctx.stroke();
  // Body with woodcut hatching.
  ctx.fillStyle = heat > 55 ? '#b06a35' : '#96602c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(0, 0, 21, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(43,26,14,0.5)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(-4 + i * 3, 1, 10 - i * 2.4, 0.5, 2.4); ctx.stroke();
  }
  ctx.fillStyle = '#7c4c20';
  ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.ellipse(2, 2, 11, 8, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Head, beak, wattle.
  ctx.fillStyle = '#a06a33';
  ctx.beginPath(); ctx.arc(19, -12, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath(); ctx.moveTo(26, -13); ctx.lineTo(36, -10); ctx.lineTo(26, -7); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c33d2a';
  ctx.beginPath(); ctx.ellipse(23, -4, 3.4, 6, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(21, -14, 1.9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(16, -19); ctx.lineTo(23, -17); ctx.stroke();
  ctx.restore();
  if (heat > 30) {
    ctx.strokeStyle = 'rgba(230,90,20,0.8)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x - 8 + i * 14, y - 26);
      ctx.quadraticCurveTo(x - 4 + i * 14, y - 34, x - 8 + i * 14, y - 42);
      ctx.stroke();
    }
  }
}

export function drawFarmer(ctx, x, y, farmer, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(farmer.face, 1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  const step = Math.sin(farmer.stepPhase) * 6;
  const moving = farmer.state !== 'stunned';
  // Legs and boots.
  ctx.strokeStyle = '#3d4d6b';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-4, 8); ctx.lineTo(-4 + (moving ? step : 0), 24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, 8); ctx.lineTo(5 - (moving ? step : 0), 24); ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  // Overalls and plaid shirt.
  ctx.fillStyle = '#46586e';
  ctx.fillRect(-11, -6, 22, 16); ctx.strokeRect(-11, -6, 22, 16);
  ctx.fillStyle = '#b3543a';
  ctx.fillRect(-12, -24, 24, 19); ctx.strokeRect(-12, -24, 24, 19);
  ctx.strokeStyle = 'rgba(43,26,14,0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-12, -17); ctx.lineTo(12, -17); ctx.moveTo(-4, -24); ctx.lineTo(-4, -5); ctx.moveTo(5, -24); ctx.lineTo(5, -5); ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  // Head: enraged goes red, distracted goes dreamy.
  ctx.fillStyle = farmer.state === 'enraged' ? '#e08a6a' : '#f0c8a0';
  ctx.beginPath(); ctx.arc(0, -33, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e3b93c';
  ctx.fillRect(-15, -42, 30, 5); ctx.strokeRect(-15, -42, 30, 5);
  ctx.fillRect(-8, -50, 16, 9); ctx.strokeRect(-8, -50, 16, 9);
  ctx.fillStyle = INK;
  if (farmer.state === 'distracted') {
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', 14, -40);
    ctx.beginPath(); ctx.arc(-3, -33, 1.8, 0, Math.PI * 2); ctx.arc(4, -33, 1.8, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.beginPath(); ctx.moveTo(-7, -37); ctx.lineTo(-2, -34); ctx.moveTo(7, -37); ctx.lineTo(2, -34); ctx.stroke();
    ctx.beginPath(); ctx.arc(-3, -32, 1.8, 0, Math.PI * 2); ctx.arc(4, -32, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -26, 4, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  // Pitchfork, lowered while distracted.
  ctx.save();
  ctx.translate(14, -8);
  ctx.rotate(farmer.state === 'distracted' ? 0.9 : -0.35 + Math.sin(time * 5) * 0.05);
  ctx.strokeStyle = '#6b4a26';
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(0, -20); ctx.stroke();
  ctx.strokeStyle = '#8a8f96';
  ctx.lineWidth = 2.2;
  for (const px of [-5, 0, 5]) {
    ctx.beginPath(); ctx.moveTo(px, -20); ctx.lineTo(px, -30); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(-5, -20); ctx.lineTo(5, -20); ctx.stroke();
  ctx.restore();
  ctx.restore();
  if (farmer.state === 'enraged') {
    ctx.strokeStyle = 'rgba(165,63,42,0.85)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x - 16 - i * 9, y - 12 + i * 9);
      ctx.lineTo(x - 30 - i * 9, y - 12 + i * 9);
      ctx.stroke();
    }
  }
}

export function drawActors(ctx, state) {
  const camX = state.cameraX;
  // Soft ink shadows ground both runners.
  ctx.fillStyle = 'rgba(43,26,14,0.22)';
  ctx.beginPath(); ctx.ellipse(state.turkey.x - camX, state.turkey.y + 24, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(state.farmer.x - camX, state.farmer.y + 26, 17, 5, 0, 0, Math.PI * 2); ctx.fill();
  drawFarmer(ctx, state.farmer.x - camX, state.farmer.y, state.farmer, state.time);
  drawTurkey(ctx, state.turkey.x - camX, state.turkey.y, {
    face: state.turkey.face,
    phase: state.turkey.runPhase,
    invuln: state.turkey.invuln,
    heat: state.heat,
    scale: 1,
  });
  // Spotted / danger ring when the farmer is close.
  const d = Math.hypot(state.turkey.x - state.farmer.x, state.turkey.y - state.farmer.y);
  if (d < 130 && state.farmer.state !== 'distracted') {
    ctx.strokeStyle = 'rgba(165,63,42,0.75)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(state.turkey.x - camX, state.turkey.y, 30 + Math.sin(state.time * 10) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#a53f2a';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', state.turkey.x - camX, state.turkey.y - 36);
  }
  for (const popup of state.ledger.popups) {
    ctx.globalAlpha = Math.min(1, popup.t * 1.6);
    ctx.fillStyle = popup.color;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(popup.text, popup.x - camX, popup.y);
    ctx.globalAlpha = 1;
  }
}
