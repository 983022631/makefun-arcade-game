// The arena picture: deep-indigo field, bold readable silhouettes, glow
// kept on the nearest threat. HUD text lives in hud.js; this file draws
// the world itself. Everything is canvas paths — no image files.

import { ENEMIES, H, PLAYER, POWERUPS, W, WALL } from './config.js';
import { makeRng } from './random.js';

const stars = [];
{
  const rng = makeRng(20261201);
  for (let i = 0; i < 130; i++) {
    stars.push({ x: rng() * W, y: rng() * H, r: 0.6 + rng() * 1.5, tw: rng() * Math.PI * 2 });
  }
}

function polygon(ctx, x, y, radius, sides, rotation) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = rotation + (i / sides) * Math.PI * 2;
    const px = x + Math.cos(a) * radius;
    const py = y + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawBackground(ctx, game) {
  const grad = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, 620);
  grad.addColorStop(0, '#141a3d');
  grad.addColorStop(0.55, '#0b0e26');
  grad.addColorStop(1, '#05060f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#ffffff';
  for (const s of stars) {
    const tw = 0.35 + 0.3 * Math.sin(game.time * 1.6 + s.tw);
    ctx.globalAlpha = tw;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.strokeStyle = 'rgba(87, 242, 255, 0.07)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = WALL; x <= W - WALL; x += 48) {
    ctx.moveTo(x, WALL);
    ctx.lineTo(x, H - WALL);
  }
  for (let y = WALL; y <= H - WALL; y += 48) {
    ctx.moveTo(WALL, y);
    ctx.lineTo(W - WALL, y);
  }
  ctx.stroke();

  ctx.strokeStyle = '#2de2ff';
  ctx.lineWidth = 3;
  ctx.shadowColor = '#2de2ff';
  ctx.shadowBlur = 12;
  ctx.strokeRect(WALL, WALL, W - WALL * 2, H - WALL * 2);
  ctx.shadowBlur = 0;
}

function drawCore(ctx, c) {
  if (c.life < 1.5 && Math.floor(c.life * 8) % 2 === 0) return;
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate(c.spin);
  ctx.fillStyle = '#ffe14d';
  ctx.shadowColor = '#ffe14d';
  ctx.shadowBlur = 10;
  polygon(ctx, 0, 0, 6.5, 4, 0);
  ctx.fill();
  ctx.restore();
}

function drawDrop(ctx, drop) {
  if (drop.life < 2 && Math.floor(drop.life * 6) % 2 === 0) return;
  const spec = POWERUPS[drop.kind];
  ctx.save();
  ctx.translate(drop.x, drop.y);
  ctx.rotate(drop.spin);
  ctx.strokeStyle = spec.color;
  ctx.lineWidth = 2.5;
  ctx.shadowColor = spec.color;
  ctx.shadowBlur = 12;
  polygon(ctx, 0, 0, 13, 6, 0);
  ctx.stroke();
  ctx.fillStyle = spec.color;
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = spec.color;
  ctx.font = 'bold 10px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(spec.label, drop.x, drop.y + 26);
}

function drawEnemy(ctx, e) {
  const spec = ENEMIES[e.kind];
  const color = e.flash > 0 ? '#ffffff' : spec.color;
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.shadowColor = spec.color;
  ctx.shadowBlur = 14;

  if (e.kind === 'mote' || e.kind === 'mite') {
    polygon(ctx, 0, 0, e.radius, 4, e.spin);
    ctx.fill();
    ctx.fillStyle = '#1a0525';
    polygon(ctx, 0, 0, e.radius * 0.42, 4, e.spin);
    ctx.fill();
  } else if (e.kind === 'weaver') {
    ctx.rotate(Math.atan2(e.vy, e.vx));
    ctx.beginPath();
    ctx.arc(0, 0, e.radius, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(e.radius * 0.55, 0, e.radius * 0.72, Math.PI * 1.6, Math.PI * 0.4, true);
    ctx.closePath();
    ctx.fill();
  } else if (e.kind === 'spinner') {
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(e.spin * 2.2);
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      ctx.moveTo(Math.cos(a) * 3, Math.sin(a) * 3);
      ctx.lineTo(Math.cos(a) * (e.radius + 5), Math.sin(a) * (e.radius + 5));
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'splitter') {
    polygon(ctx, 0, 0, e.radius, 6, e.spin * 0.6);
    ctx.fill();
    ctx.fillStyle = '#160a30';
    polygon(ctx, -5, 0, 5, 4, e.spin);
    ctx.fill();
    polygon(ctx, 5, 0, 5, 4, e.spin);
    ctx.fill();
  } else if (e.kind === 'brute') {
    polygon(ctx, 0, 0, e.radius, 8, e.spin * 0.35);
    ctx.fill();
    ctx.fillStyle = '#2b0505';
    polygon(ctx, 0, 0, e.radius * 0.58, 8, e.spin * 0.35);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, 6 + Math.sin(e.age * 5) * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (e.maxHp > 1 && e.hp < e.maxHp) {
    const w = e.radius * 2;
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(e.x - e.radius, e.y - e.radius - 11, w, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(e.x - e.radius, e.y - e.radius - 11, (w * e.hp) / e.maxHp, 4);
  }
}

function drawPlayer(ctx, game) {
  const p = game.player;
  if (p.dead) return;
  if (p.invuln > 0 && Math.floor(game.time * 14) % 2 === 0) ctx.globalAlpha = 0.35;

  // Aim guide: short, faint, never louder than a threat.
  ctx.strokeStyle = 'rgba(87, 242, 255, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(p.x + Math.cos(p.angle) * 20, p.y + Math.sin(p.angle) * 20);
  ctx.lineTo(p.x + Math.cos(p.angle) * 44, p.y + Math.sin(p.angle) * 44);
  ctx.stroke();

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  ctx.fillStyle = '#57f2ff';
  ctx.shadowColor = '#57f2ff';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(-11, 10);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-11, -10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#eaffff';
  ctx.beginPath();
  ctx.arc(1, 0, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (p.shield) {
    ctx.strokeStyle = 'rgba(142, 255, 193, 0.85)';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#8effc1';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(p.x, p.y, PLAYER.radius + 8 + Math.sin(game.time * 4) * 1.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1;
}

export function drawWorld(ctx, game) {
  ctx.save();
  if (game.shake > 0) {
    const s = game.shake;
    ctx.translate((Math.sin(game.time * 91) * s) / 2, (Math.cos(game.time * 83) * s) / 2);
  }
  drawBackground(ctx, game);

  for (const c of game.cores) drawCore(ctx, c);
  for (const d of game.drops) drawDrop(ctx, d);

  ctx.fillStyle = '#ffd7f2';
  ctx.shadowColor = '#ff3d9a';
  ctx.shadowBlur = 8;
  for (const o of game.orbs) {
    ctx.beginPath();
    ctx.arc(o.x, o.y, o.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;

  for (const e of game.enemies) drawEnemy(ctx, e);

  ctx.fillStyle = '#eaffff';
  ctx.shadowColor = '#57f2ff';
  ctx.shadowBlur = 9;
  for (const b of game.bullets) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(Math.atan2(b.vy, b.vx));
    ctx.fillRect(-7, -2, 14, 4);
    ctx.restore();
  }
  ctx.shadowBlur = 0;

  for (const pt of game.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.max);
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;

  if (game.mode !== 'title') drawPlayer(ctx, game);
  ctx.restore();
}
