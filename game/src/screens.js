// Title, HUD, upgrade choice, pause, and end screens — the ledger's stamped pages.

import { VIEW_W, VIEW_H, INK, PARCHMENT, STAMP_RED, ZONES, FEATHER_BURST_COST, WORLD_END } from './config.js';
import { drawTurkey, drawFarmer, stampBanner } from './render.js';
import { farmerMoodLabel } from './farmer-ai.js';
import { upgradeCardRects, upgradeSummary } from './upgrades.js';
import { isMuted } from './audio.js';

export function startButtonRect() {
  return { x: VIEW_W / 2 - 130, y: 408, w: 260, h: 56 };
}

export function restartButtonRect() {
  return { x: VIEW_W / 2 - 130, y: 438, w: 260, h: 52 };
}

function drawButton(ctx, rect, label) {
  ctx.fillStyle = STAMP_RED;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(243,226,184,0.8)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(rect.x + 5, rect.y + 5, rect.w - 10, rect.h - 10);
  ctx.fillStyle = PARCHMENT;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

function heart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? '#c33d2a' : 'rgba(43,26,14,0.18)';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-11, -4, -6, -12, 0, -6);
  ctx.bezierCurveTo(6, -12, 11, -4, 0, 6);
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(243,226,184,0.95)';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.fillRect(10, 8, VIEW_W - 20, 62);
  ctx.strokeRect(10, 8, VIEW_W - 20, 62);
  ctx.strokeStyle = 'rgba(43,26,14,0.4)';
  ctx.lineWidth = 1;
  ctx.strokeRect(14, 12, VIEW_W - 28, 54);

  const distanceM = Math.floor(state.turkey.x / 10);
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('SCORE', 26, 30);
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText(String(state.ledger.score + distanceM), 26, 58);

  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('DISTANCE', 170, 30);
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText(`${distanceM}m`, 170, 58);

  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('LIVES', 300, 30);
  for (let i = 0; i < Math.max(state.lives, 3); i++) {
    heart(ctx, 314 + i * 26, 48, i < state.lives);
  }

  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('FEATHERS', 470, 30);
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText(`× ${state.ledger.held}`, 470, 58);
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillStyle = state.ledger.held >= FEATHER_BURST_COST ? '#33512e' : STAMP_RED;
  ctx.fillText(`BURST = ${FEATHER_BURST_COST} (CLICK)`, 545, 58);

  // Farmer mood stamp.
  ctx.save();
  ctx.translate(848, 38);
  ctx.rotate(-0.04);
  ctx.strokeStyle = STAMP_RED;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(-84, -17, 168, 34);
  ctx.fillStyle = STAMP_RED;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(farmerMoodLabel(state.farmer), 0, 6);
  ctx.restore();

  // Zone progress: a ledger rule along the bottom dirt strip, four zone ticks and the turkey's mark.
  const barX = 26;
  const barW = VIEW_W - 52;
  const barY = 512;
  ctx.fillStyle = PARCHMENT;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.zone.name, barX, 506);
  ctx.strokeStyle = PARCHMENT;
  ctx.lineWidth = 2;
  ctx.strokeRect(barX, barY, barW, 13);
  ctx.fillStyle = state.zone.accent;
  ctx.fillRect(barX, barY, barW * Math.min(1, state.turkey.x / WORLD_END), 13);
  ctx.fillStyle = PARCHMENT;
  ctx.font = 'bold 9px Georgia, serif';
  for (const zone of ZONES) {
    const tx = barX + barW * (zone.from / WORLD_END);
    ctx.fillRect(tx, barY, 2, 13);
    ctx.fillText(zone.short.toUpperCase(), tx + 5, barY + 10);
  }
  if (state.heat > 2) {
    ctx.fillStyle = STAMP_RED;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('OVEN HEAT', barX, 94);
    ctx.strokeStyle = INK;
    ctx.strokeRect(barX + 96, 84, 150, 11);
    ctx.fillStyle = '#e65a14';
    ctx.fillRect(barX + 96, 84, 150 * (state.heat / 100), 11);
  }
  if (isMuted()) {
    ctx.fillStyle = INK;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('MUTED (M)', VIEW_W - 26, 88);
  }
}

export function drawTitle(ctx, state) {
  ctx.fillStyle = PARCHMENT;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Woodcut sun and ruled ledger lines.
  ctx.strokeStyle = 'rgba(43,26,14,0.18)';
  ctx.lineWidth = 1.4;
  for (let y = 130; y < VIEW_H; y += 30) {
    ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(VIEW_W - 30, y); ctx.stroke();
  }
  ctx.fillStyle = '#e8a13c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(874, 66, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(43,26,14,0.55)';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + state.time * 0.15;
    ctx.beginPath();
    ctx.moveTo(874 + Math.cos(a) * 37, 66 + Math.sin(a) * 37);
    ctx.lineTo(874 + Math.cos(a) * 48, 66 + Math.sin(a) * 48);
    ctx.stroke();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, VIEW_W - 28, VIEW_H - 28);
  ctx.lineWidth = 1.2;
  ctx.strokeRect(22, 22, VIEW_W - 44, VIEW_H - 44);

  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('A THANKSGIVING ESCAPE IN FOUR ZONES', VIEW_W / 2, 66);
  ctx.font = 'bold 70px Georgia, serif';
  ctx.fillText('FEATHER LEDGER', VIEW_W / 2, 138);
  ctx.fillStyle = STAMP_RED;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('· THE GREAT ESCAPE ·', VIEW_W / 2, 180);
  ctx.fillStyle = INK;
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('Thanksgiving is coming. The farmer is hungry. The ledger says: RUN.', VIEW_W / 2, 212);

  // Hero chase: farmer behind, turkey mid-stride, oven and knife ahead.
  ctx.save();
  ctx.translate(268, 300);
  ctx.scale(1.4, 1.4);
  drawFarmer(ctx, 0, 0, { state: 'enraged', face: 1, stepPhase: state.time * 9 }, state.time);
  ctx.restore();
  drawTurkey(ctx, 430, 292, { face: 1, phase: state.time * 11, invuln: 0, heat: 0, scale: 1.7 });
  ctx.strokeStyle = 'rgba(165,63,42,0.8)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(330 + i * 8, 262 + i * 22); ctx.lineTo(372 + i * 8, 262 + i * 22); ctx.stroke();
  }
  ctx.save();
  ctx.translate(700, 266);
  ctx.fillStyle = '#3c3f45';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.fillRect(-58, -34, 116, 76); ctx.strokeRect(-58, -34, 116, 76);
  ctx.fillStyle = '#e65a14';
  ctx.fillRect(-44, -20, 88, 46); ctx.strokeRect(-44, -20, 88, 46);
  ctx.restore();
  ctx.save();
  ctx.translate(706, 322);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#d7dde3';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-52, 0); ctx.lineTo(30, -9); ctx.lineTo(56, 0); ctx.lineTo(30, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-74, -6, 22, 12); ctx.strokeRect(-74, -6, 22, 12);
  ctx.restore();
  ctx.fillStyle = INK;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('DODGE THE OVEN & THE CARVING KNIFE', 700, 356);

  stampBanner(ctx, VIEW_W / 2, 384, 'FEATHERS = SCORE… OR SPEND 3 TO DISTRACT HIM!', '#7a4a12', -0.015, 19);
  drawButton(ctx, startButtonRect(), 'START THE ESCAPE');
  ctx.fillStyle = INK;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Arrows / WASD run · Click or Space: feather burst · P pause', VIEW_W / 2, 488);
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Barnyard → Cornfield Maze → Kitchen Gauntlet → Forest Freedom · pick an upgrade between zones', VIEW_W / 2, 512);
}

export function drawUpgradeChoice(ctx, state) {
  ctx.fillStyle = 'rgba(43,26,14,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  stampBanner(ctx, VIEW_W / 2, 108, `${state.zone.short.toUpperCase()} CLEARED!`, '#33512e', -0.02, 30);
  ctx.fillStyle = PARCHMENT;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('CHOOSE ONE UPGRADE — KEYS 1 · 2 · 3 OR CLICK', VIEW_W / 2, 158);
  const icons = { 'swift-legs': 'legs', 'thick-plumage': 'plumage', 'corn-decoy': 'corn' };
  for (const { card, x, y, w, h } of upgradeCardRects()) {
    ctx.fillStyle = PARCHMENT;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x + 7, y + 7, w - 14, h - 14);
    ctx.save();
    ctx.translate(x + w / 2, y + 62);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    if (icons[card.id] === 'legs') {
      ctx.strokeStyle = '#c96a1e';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-12, -16); ctx.lineTo(-20, 20); ctx.moveTo(10, -16); ctx.lineTo(22, 16); ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-34, -6); ctx.lineTo(-16, -6); ctx.moveTo(-38, 6); ctx.lineTo(-18, 6); ctx.stroke();
    } else if (icons[card.id] === 'plumage') {
      for (let i = -2; i <= 2; i++) {
        ctx.save();
        ctx.rotate(i * 0.32);
        ctx.fillStyle = i % 2 ? '#8a5a2b' : '#a06a33';
        ctx.beginPath();
        ctx.moveTo(0, 22);
        ctx.quadraticCurveTo(-11, 2, -6, -26);
        ctx.quadraticCurveTo(0, -30, 6, -24);
        ctx.quadraticCurveTo(10, 0, 0, 22);
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    } else {
      ctx.fillStyle = '#e8b93c';
      ctx.beginPath(); ctx.ellipse(0, 0, 15, 27, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6d8a35';
      ctx.beginPath(); ctx.moveTo(-10, 20); ctx.lineTo(-26, 34); ctx.lineTo(-2, 26); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12, 20); ctx.lineTo(28, 34); ctx.lineTo(4, 26); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = INK;
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText(card.name, x + w / 2, y + 126);
    ctx.fillStyle = STAMP_RED;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(card.stamp, x + w / 2, y + 150);
    ctx.fillStyle = INK;
    ctx.font = '14px Georgia, serif';
    const words = card.blurb.split(' ');
    let line = '';
    let ly = y + 176;
    for (const word of words) {
      if ((line + word).length > 24) { ctx.fillText(line, x + w / 2, ly); ly += 18; line = ''; }
      line += `${word} `;
    }
    ctx.fillText(line, x + w / 2, ly);
  }
  ctx.fillStyle = PARCHMENT;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`Score ${state.ledger.score + Math.floor(state.turkey.x / 10)} · Lives ${state.lives} · Feathers × ${state.ledger.held}`, VIEW_W / 2, 472);
}

function drawStats(ctx, state) {
  const distanceM = Math.floor(state.turkey.x / 10);
  const rows = [
    ['FINAL SCORE', String(state.ledger.score + distanceM)],
    ['DISTANCE', `${distanceM}m`],
    ['FEATHERS COLLECTED / SPENT', `${state.ledger.collected} / ${state.ledger.spent}`],
    ['FEATHER BURSTS', String(state.ledger.bursts)],
    ['UPGRADES', upgradeSummary(state)],
    ['TIME', `${state.runTime.toFixed(1)}s`],
  ];
  ctx.fillStyle = 'rgba(243,226,184,0.96)';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.fillRect(VIEW_W / 2 - 250, 238, 500, 176);
  ctx.strokeRect(VIEW_W / 2 - 250, 238, 500, 176);
  ctx.font = 'bold 16px Georgia, serif';
  rows.forEach(([label, value], i) => {
    const y = 268 + i * 26;
    ctx.fillStyle = INK;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, VIEW_W / 2 - 228, y);
    ctx.textAlign = 'right';
    if (value.length > 26) ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(value, VIEW_W / 2 + 228, y);
  });
}

export function drawEnd(ctx, state, escaped) {
  ctx.fillStyle = PARCHMENT;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, VIEW_W - 28, VIEW_H - 28);
  if (escaped) {
    for (let i = 0; i < 7; i++) {
      const x = 80 + i * 135;
      ctx.fillStyle = '#33512e';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(x, 84, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6b4a26';
      ctx.fillRect(x - 5, 108, 10, 34); ctx.strokeRect(x - 5, 108, 10, 34);
    }
    stampBanner(ctx, VIEW_W / 2, 160, 'ESCAPED!', '#33512e', -0.03, 54);
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillText('Into the forest, feathers high. Thanksgiving will have to settle for pie.', VIEW_W / 2, 224);
    drawTurkey(ctx, VIEW_W / 2 - 310, 330, { face: 1, phase: state.time * 4, invuln: 0, heat: 0, scale: 1.6 });
  } else {
    stampBanner(ctx, VIEW_W / 2, 160, 'CAUGHT!', STAMP_RED, 0.03, 54);
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillText('The farmer wins this round. The oven door creaks… run it back!', VIEW_W / 2, 224);
    drawFarmer(ctx, VIEW_W / 2 - 310, 322, { state: 'chase', face: 1, stepPhase: 2 }, state.time);
    drawTurkey(ctx, VIEW_W / 2 - 250, 330, { face: -1, phase: 0, invuln: 0, heat: 40, scale: 1.3 });
  }
  drawStats(ctx, state);
  drawButton(ctx, restartButtonRect(), 'RUN AGAIN (R)');
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(43,26,14,0.5)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  stampBanner(ctx, VIEW_W / 2, VIEW_H / 2 - 30, 'PAUSED', INK, -0.02, 40);
  ctx.fillStyle = PARCHMENT;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press P to keep running · R to restart', VIEW_W / 2, VIEW_H / 2 + 34);
}

export function drawBanner(ctx, state) {
  if (!state.banner || state.banner.t <= 0) return;
  ctx.globalAlpha = Math.min(1, state.banner.t * 2);
  stampBanner(ctx, VIEW_W / 2, 150, state.banner.text, STAMP_RED, -0.02, 34);
  ctx.globalAlpha = 1;
}

export function drawZoneIntro(ctx, state) {
  if (state.zoneIntroT <= 0) return;
  ctx.globalAlpha = Math.min(1, state.zoneIntroT);
  stampBanner(ctx, VIEW_W / 2, 210, state.zone.banner.toUpperCase(), state.zone.accent, -0.015, 30);
  ctx.globalAlpha = 1;
}
