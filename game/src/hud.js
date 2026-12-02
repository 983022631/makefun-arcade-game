// The cabinet furniture: score across the top, lives in the corner, the
// wave number, combo pressure, and the title / pause / game-over screens.
// Big type, readable at a glance, readable shrunk.

import { H, POWERUPS, SCORE, W } from './config.js';
import { multiplier } from './world.js';

const FONT = 'Arial, Helvetica, sans-serif';

function padScore(n) {
  return String(Math.floor(n)).padStart(6, '0');
}

function drawLives(ctx, game) {
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9fd8ff';
  ctx.font = `bold 12px ${FONT}`;
  ctx.fillText('LIVES', W - 22, 30);
  const shown = Math.min(game.lives + 1, 6);
  for (let i = 0; i < shown; i++) {
    const x = W - 30 - i * 24;
    const y = 48;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#57f2ff';
    ctx.shadowColor = '#57f2ff';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(-6, 6);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-6, -6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  if (game.lives + 1 > 6) {
    ctx.fillStyle = '#57f2ff';
    ctx.font = `bold 13px ${FONT}`;
    ctx.fillText(`×${game.lives + 1}`, W - 30 - 6 * 24, 53);
  }
}

export function drawHud(ctx, game) {
  // Top strip keeps the three cabinet readouts on one line.
  ctx.fillStyle = 'rgba(4, 6, 18, 0.55)';
  ctx.fillRect(0, 0, W, 66);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#9fd8ff';
  ctx.font = `bold 12px ${FONT}`;
  ctx.fillText('WAVE', 22, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText(String(game.wave), 22, 58);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#9fd8ff';
  ctx.font = `bold 12px ${FONT}`;
  ctx.fillText('SCORE', W / 2, 26);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 34px ${FONT}`;
  ctx.shadowColor = '#57f2ff';
  ctx.shadowBlur = 10;
  ctx.fillText(padScore(game.score), W / 2, 58);
  ctx.shadowBlur = 0;

  drawLives(ctx, game);

  // Combo multiplier with its decay bar: the risk clock.
  const mult = multiplier(game);
  if (game.combo > 0) {
    ctx.textAlign = 'center';
    ctx.fillStyle = mult >= 4 ? '#ffe14d' : '#ffd7f2';
    ctx.font = `bold 17px ${FONT}`;
    ctx.fillText(`×${mult} COMBO ${game.combo}`, W / 2, 84);
    const w = 150;
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(W / 2 - w / 2, 90, w, 4);
    ctx.fillStyle = '#ffe14d';
    ctx.fillRect(W / 2 - w / 2, 90, (w * Math.max(0, game.comboTimer)) / SCORE.comboWindow, 4);
  }

  // Dash readiness, bottom left.
  const p = game.player;
  ctx.textAlign = 'left';
  ctx.font = `bold 12px ${FONT}`;
  if (p.dashCooldown <= 0) {
    ctx.fillStyle = '#57f2ff';
    ctx.fillText('DASH READY', 22, H - 22);
  } else {
    ctx.fillStyle = 'rgba(159,216,255,0.5)';
    ctx.fillText('DASH …', 22, H - 22);
  }

  // Active power-ups, bottom right.
  ctx.textAlign = 'right';
  let row = 0;
  for (const key of ['triple', 'rapid', 'magnet']) {
    if (p[key] > 0) {
      ctx.fillStyle = POWERUPS[key].color;
      ctx.fillText(`${POWERUPS[key].label} ${Math.ceil(p[key])}s`, W - 22, H - 22 - row * 18);
      row += 1;
    }
  }
  if (p.shield) {
    ctx.fillStyle = POWERUPS.aegis.color;
    ctx.fillText('AEGIS UP', W - 22, H - 22 - row * 18);
  }

  // Floating score text.
  ctx.textAlign = 'center';
  ctx.font = `bold 14px ${FONT}`;
  for (const f of game.floaters) {
    ctx.globalAlpha = Math.max(0, f.life / f.max);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;

  if (game.bannerTimer > 0) {
    const a = Math.min(1, game.bannerTimer / 0.5);
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 44px ${FONT}`;
    ctx.shadowColor = '#57f2ff';
    ctx.shadowBlur = 18;
    ctx.fillText(game.banner, W / 2, H / 2 - 90);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }
}

export function drawTitle(ctx, game) {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#57f2ff';
  ctx.font = `bold 64px ${FONT}`;
  ctx.shadowColor = '#57f2ff';
  ctx.shadowBlur = 24;
  ctx.fillText('PRISM WARDEN', W / 2, 150);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffd7f2';
  ctx.font = `bold 17px ${FONT}`;
  ctx.fillText('Shatter the void shards. Gather their lumen. Let nothing touch the prism.', W / 2, 186);

  ctx.fillStyle = '#e8f6ff';
  ctx.font = `15px ${FONT}`;
  const lines = [
    'WASD / Arrows — move        Mouse — aim        Click / Space — fire',
    'Shift / Right-click — dash (phase through shards for bonus)',
    'Graze shards and chain kills to raise the combo multiplier',
    'P — pause        R — restart        M — mute',
  ];
  lines.forEach((line, i) => ctx.fillText(line, W / 2, 250 + i * 26));

  if (Math.floor(game.time * 1.6) % 2 === 0) {
    ctx.fillStyle = '#ffe14d';
    ctx.font = `bold 22px ${FONT}`;
    ctx.fillText('CLICK OR PRESS ENTER TO START', W / 2, 400);
  }
  ctx.fillStyle = 'rgba(159,216,255,0.75)';
  ctx.font = `13px ${FONT}`;
  ctx.fillText(`Extra life every ${SCORE.extraLifeEvery.toLocaleString('en-US')} points · survive the waves`, W / 2, 448);
}

export function drawGameOver(ctx, game) {
  ctx.fillStyle = 'rgba(3, 4, 12, 0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff4747';
  ctx.font = `bold 58px ${FONT}`;
  ctx.shadowColor = '#ff4747';
  ctx.shadowBlur = 20;
  ctx.fillText('GAME OVER', W / 2, 150);
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#9fd8ff';
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillText('FINAL SCORE', W / 2, 200);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 52px ${FONT}`;
  ctx.fillText(padScore(game.score), W / 2, 250);

  ctx.font = `16px ${FONT}`;
  ctx.fillStyle = '#e8f6ff';
  const stats = [
    `Wave reached: ${game.wave}      Shards shattered: ${game.stats.kills}`,
    `Best combo: ${game.maxCombo}      Grazes: ${game.stats.grazes}      Phases: ${game.stats.phases}`,
    `Lumen gathered: ${game.stats.cores}      Best score: ${padScore(game.best)}`,
  ];
  stats.forEach((line, i) => ctx.fillText(line, W / 2, 300 + i * 28));

  if (game.lastHitCause) {
    ctx.fillStyle = '#ffd7f2';
    ctx.font = `bold 16px ${FONT}`;
    ctx.fillText(`Final hit: ${game.lastHitCause}`, W / 2, 400);
  }

  if (Math.floor(game.time * 1.6) % 2 === 0) {
    ctx.fillStyle = '#ffe14d';
    ctx.font = `bold 21px ${FONT}`;
    ctx.fillText('PRESS R OR CLICK TO RETRY', W / 2, 452);
  }
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(3, 4, 12, 0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 40px ${FONT}`;
  ctx.fillText('PAUSED', W / 2, H / 2 - 10);
  ctx.font = `15px ${FONT}`;
  ctx.fillStyle = '#9fd8ff';
  ctx.fillText('P or Esc to resume · R to restart', W / 2, H / 2 + 26);
}
