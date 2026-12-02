// Motion and contact: the prism, its shards, the void shards hunting it,
// brute orbs, lumen cores and power-up drops. Every death names its cause
// so the game-over screen can say exactly what ended the run.

import { ENEMIES, H, PLAYER, POWERUPS, SCORE, W, WALL } from './config.js';
import { addScore, bumpCombo, burst, onEnemyKilled } from './world.js';

function clampArena(e) {
  e.x = Math.max(WALL + e.radius, Math.min(W - WALL - e.radius, e.x));
  e.y = Math.max(WALL + e.radius, Math.min(H - WALL - e.radius, e.y));
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function updatePlayer(game, input, dt, sfx) {
  const p = game.player;
  if (p.dead) return;
  p.angle = Math.atan2(input.mouseY - p.y, input.mouseX - p.x);
  const axis = input.axis();

  if (p.dashCooldown > 0) p.dashCooldown -= dt;
  if (p.dashTimer > 0) {
    p.dashTimer -= dt;
    p.x += p.dashX * PLAYER.speed * PLAYER.dashBoost * dt;
    p.y += p.dashY * PLAYER.speed * PLAYER.dashBoost * dt;
    game.particles.push({
      x: p.x, y: p.y, vx: -p.dashX * 40, vy: -p.dashY * 40,
      life: 0.28, max: 0.28, color: '#57f2ff', size: 5,
    });
  } else {
    const targetVx = axis.x * PLAYER.speed;
    const targetVy = axis.y * PLAYER.speed;
    const blend = Math.min(1, dt * 18); // near-instant answer, slight glide
    p.vx += (targetVx - p.vx) * blend;
    p.vy += (targetVy - p.vy) * blend;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (input.dashing() && p.dashCooldown <= 0 && (axis.x !== 0 || axis.y !== 0)) {
      p.dashTimer = PLAYER.dashTime;
      p.dashCooldown = PLAYER.dashCooldown;
      p.dashX = axis.x;
      p.dashY = axis.y;
      sfx.dash();
    }
  }
  p.x = Math.max(WALL + PLAYER.radius, Math.min(W - WALL - PLAYER.radius, p.x));
  p.y = Math.max(WALL + PLAYER.radius, Math.min(H - WALL - PLAYER.radius, p.y));

  if (p.invuln > 0) p.invuln -= dt;
  for (const key of ['triple', 'rapid', 'magnet']) {
    if (p[key] > 0) p[key] -= dt;
  }

  p.fireTimer -= dt;
  if (input.firing() && p.fireTimer <= 0) {
    const rate = p.rapid > 0 ? PLAYER.rapidRate : PLAYER.fireRate;
    p.fireTimer = 1 / rate;
    fireShard(game, p.angle);
    if (p.triple > 0) {
      fireShard(game, p.angle - 0.14);
      fireShard(game, p.angle + 0.14);
    }
    sfx.shoot();
  }
}

function fireShard(game, angle) {
  const p = game.player;
  game.bullets.push({
    x: p.x + Math.cos(angle) * 16,
    y: p.y + Math.sin(angle) * 16,
    vx: Math.cos(angle) * PLAYER.bulletSpeed,
    vy: Math.sin(angle) * PLAYER.bulletSpeed,
    radius: 3.5,
    life: 1.1,
  });
}

export function updateBullets(game, dt, sfx) {
  for (const b of game.bullets) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
  }
  game.bullets = game.bullets.filter(
    (b) => b.life > 0 && b.x > WALL && b.x < W - WALL && b.y > WALL && b.y < H - WALL,
  );
  for (const b of [...game.bullets]) {
    for (const e of [...game.enemies]) {
      if (dist(b, e) < b.radius + e.radius) {
        game.bullets.splice(game.bullets.indexOf(b), 1);
        e.hp -= 1;
        e.flash = 0.09;
        burst(game, b.x, b.y, '#ffffff', 3, 120);
        if (e.hp <= 0) {
          game.enemies.splice(game.enemies.indexOf(e), 1);
          onEnemyKilled(game, e);
          sfx.shatter();
        }
        break;
      }
    }
  }
}

function steer(e, tx, ty, speed, dt, turn = 6) {
  const want = Math.atan2(ty - e.y, tx - e.x);
  const have = Math.atan2(e.vy, e.vx);
  let diff = want - have;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const next = have + Math.max(-turn * dt, Math.min(turn * dt, diff));
  e.vx = Math.cos(next) * speed;
  e.vy = Math.sin(next) * speed;
}

export function updateEnemies(game, dt, sfx) {
  const p = game.player;
  for (const e of [...game.enemies]) {
    if (!game.enemies.includes(e)) continue;
    e.age += dt;
    e.spin += dt * 2.4;
    if (e.flash > 0) e.flash -= dt;
    const spec = ENEMIES[e.kind];
    const speed = spec.speed + Math.min(46, game.wave * 3);

    if (e.kind === 'weaver') {
      const base = Math.atan2(p.y - e.y, p.x - e.x);
      const sway = Math.sin(e.age * 3.4 + e.phase) * 0.85;
      e.vx = Math.cos(base + sway) * speed;
      e.vy = Math.sin(base + sway) * speed;
    } else if (e.kind === 'spinner') {
      e.stateTimer -= dt;
      if (e.state === 'chase') {
        steer(e, p.x, p.y, speed * 0.55, dt);
        if (e.stateTimer <= 0) {
          e.state = 'orbit';
          e.stateTimer = 1.5;
        }
      } else if (e.state === 'orbit') {
        const a = Math.atan2(e.y - p.y, e.x - p.x) + dt * 2.6;
        const tx = p.x + Math.cos(a) * 150;
        const ty = p.y + Math.sin(a) * 150;
        steer(e, tx, ty, speed, dt, 8);
        if (e.stateTimer <= 0) {
          e.state = 'dive';
          e.stateTimer = 0.55;
          const d = Math.atan2(p.y - e.y, p.x - e.x);
          e.vx = Math.cos(d) * speed * 1.9;
          e.vy = Math.sin(d) * speed * 1.9;
        }
      } else if (e.stateTimer <= 0) {
        e.state = 'chase';
        e.stateTimer = 1.4;
      }
    } else {
      steer(e, p.x, p.y, speed, dt, e.kind === 'mite' ? 9 : 5);
    }

    if (e.kind === 'brute') {
      e.fireTimer -= dt;
      if (e.fireTimer <= 0) {
        e.fireTimer = 2.4;
        const base = Math.atan2(p.y - e.y, p.x - e.x);
        for (const off of [-0.22, 0, 0.22]) {
          game.orbs.push({
            x: e.x + Math.cos(base + off) * 30,
            y: e.y + Math.sin(base + off) * 30,
            vx: Math.cos(base + off) * 148,
            vy: Math.sin(base + off) * 148,
            radius: 6,
            life: 5,
            grazed: false,
          });
        }
      }
    }

    e.x += e.vx * dt;
    e.y += e.vy * dt;
    clampArena(e);

    // Contact, graze and phase-through all read the same distance.
    if (!p.dead) {
      const d = dist(e, p);
      const touching = d < e.radius + PLAYER.radius;
      if (touching && p.dashTimer > 0 && !e.phased) {
        e.phased = true;
        game.stats.phases += 1;
        bumpCombo(game);
        addScore(game, SCORE.phase, p.x, p.y - 24, 'PHASE');
        sfx.graze();
      } else if (touching) {
        hurtPlayer(game, ENEMIES[e.kind].label, sfx);
        game.enemies.splice(game.enemies.indexOf(e), 1);
        burst(game, e.x, e.y, ENEMIES[e.kind].color, 14, 220);
        continue;
      }
      if (!touching && d < PLAYER.grazeRadius + e.radius && !e.grazed && p.invuln <= 0) {
        e.grazed = true;
        game.stats.grazes += 1;
        bumpCombo(game);
        addScore(game, SCORE.graze, p.x, p.y - 24, 'GRAZE');
        sfx.graze();
      }
      if (d > PLAYER.grazeRadius + e.radius + 18) e.grazed = false;
      if (p.dashTimer <= 0) e.phased = false;
    }
  }
}

export function updateOrbs(game, dt, sfx) {
  const p = game.player;
  for (const o of game.orbs) {
    o.x += o.vx * dt;
    o.y += o.vy * dt;
    o.life -= dt;
    if (o.x < WALL + o.radius || o.x > W - WALL - o.radius) o.vx *= -1;
    if (o.y < WALL + o.radius || o.y > H - WALL - o.radius) o.vy *= -1;
    if (!p.dead) {
      const d = dist(o, p);
      if (d < o.radius + PLAYER.radius && p.dashTimer <= 0) {
        hurtPlayer(game, 'BRUTE ORB', sfx);
        o.life = 0;
      } else if (d < PLAYER.grazeRadius && !o.grazed && p.invuln <= 0) {
        o.grazed = true;
        game.stats.grazes += 1;
        bumpCombo(game);
        addScore(game, SCORE.graze, p.x, p.y - 24, 'GRAZE');
        sfx.graze();
      }
    }
  }
  game.orbs = game.orbs.filter((o) => o.life > 0);
}

export function updatePickups(game, dt, sfx) {
  const p = game.player;
  const magnetR = p.magnet > 0 ? PLAYER.magnetBoostRadius : PLAYER.magnetRadius;
  for (const c of game.cores) {
    c.life -= dt;
    c.spin += dt * 4;
    const d = dist(c, p);
    if (!p.dead && d < magnetR) {
      const pull = 340 * dt;
      c.x += ((p.x - c.x) / Math.max(1, d)) * pull;
      c.y += ((p.y - c.y) / Math.max(1, d)) * pull;
    } else {
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vx *= 0.94;
      c.vy *= 0.94;
    }
    if (!p.dead && d < PLAYER.radius + 11) {
      c.life = 0;
      game.stats.cores += 1;
      bumpCombo(game);
      addScore(game, SCORE.core, c.x, c.y - 10);
      burst(game, c.x, c.y, '#ffe14d', 6, 130);
      sfx.core();
    }
  }
  game.cores = game.cores.filter((c) => c.life > 0);

  for (const drop of game.drops) {
    drop.life -= dt;
    drop.spin += dt * 3;
    if (!p.dead && dist(drop, p) < PLAYER.radius + 15) {
      drop.life = 0;
      if (drop.kind === 'aegis') p.shield = true;
      else p[drop.kind] = POWERUPS[drop.kind].seconds;
      game.floaters.push({
        x: drop.x, y: drop.y - 16,
        text: POWERUPS[drop.kind].label, life: 1.1, max: 1.1,
      });
      burst(game, drop.x, drop.y, POWERUPS[drop.kind].color, 12, 180);
      sfx.powerup();
    }
  }
  game.drops = game.drops.filter((d) => d.life > 0);
}

export function updateFx(game, dt) {
  for (const pt of game.particles) {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= 0.92;
    pt.vy *= 0.92;
    pt.life -= dt;
  }
  game.particles = game.particles.filter((pt) => pt.life > 0);
  for (const f of game.floaters) {
    f.y -= 34 * dt;
    f.life -= dt;
  }
  game.floaters = game.floaters.filter((f) => f.life > 0);
  if (game.bannerTimer > 0) game.bannerTimer -= dt;
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 26);
  if (game.comboTimer > 0) {
    game.comboTimer -= dt;
    if (game.comboTimer <= 0) game.combo = 0;
  }
}

export function hurtPlayer(game, cause, sfx) {
  const p = game.player;
  if (p.dead || p.invuln > 0 || p.dashTimer > 0) return;
  game.lastHitCause = cause;
  if (p.shield) {
    p.shield = false;
    p.invuln = 1.2;
    burst(game, p.x, p.y, '#8effc1', 20, 240);
    game.floaters.push({ x: p.x, y: p.y - 28, text: 'AEGIS HELD', life: 1, max: 1 });
    sfx.aegisBreak();
    return;
  }
  game.lives -= 1;
  game.combo = 0;
  game.comboTimer = 0;
  game.shake = 11;
  burst(game, p.x, p.y, '#57f2ff', 30, 320);
  sfx.hurt();
  if (game.lives < 0) {
    p.dead = true;
    game.mode = 'over';
    if (game.score > game.best) game.best = game.score;
    sfx.gameOver();
  } else {
    p.invuln = PLAYER.invulnTime;
    p.x = W / 2;
    p.y = H / 2 + 60;
    p.vx = 0;
    p.vy = 0;
  }
}
