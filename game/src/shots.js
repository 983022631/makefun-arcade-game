// Screenshot presets: ?shot=cover|wave1|surge|gameover stages a real
// moment of play — the same world and systems, arranged at a readable
// instant and held still — so the entry's pictures show the game exactly
// as it plays, HUD and all.

import { burst, spawnEnemy, startRun } from './world.js';

function place(game, kind, x, y, hp) {
  const e = spawnEnemy(game, kind, x, y);
  if (hp !== undefined) {
    e.hp = hp;
    e.maxHp = Math.max(e.maxHp, hp);
  }
  return e;
}

function stageCover(game) {
  startRun(game);
  game.wave = 4;
  game.score = 18450;
  game.lives = 2;
  game.combo = 21;
  game.comboTimer = 3.1;
  game.maxCombo = 21;
  game.spawnQueue = [];
  const p = game.player;
  p.x = 400;
  p.y = 320;
  p.angle = -0.5;
  p.triple = 9;
  place(game, 'mote', 640, 180);
  place(game, 'mote', 700, 260);
  place(game, 'weaver', 600, 380);
  place(game, 'spinner', 760, 140);
  place(game, 'splitter', 820, 330);
  place(game, 'mote', 240, 170);
  place(game, 'weaver', 180, 400);
  place(game, 'mote', 520, 120);
  place(game, 'mote', 330, 120);
  place(game, 'spinner', 150, 260);
  place(game, 'mote', 860, 470);
  game.drops.push({ kind: 'magnet', x: 480, y: 450, life: 8, spin: 0.7 });
  game.bullets.push(
    { x: 470, y: 282, vx: 560, vy: -310, radius: 3.5, life: 1 },
    { x: 520, y: 255, vx: 560, vy: -310, radius: 3.5, life: 1 },
    { x: 565, y: 232, vx: 560, vy: -310, radius: 3.5, life: 1 },
  );
  game.cores.push(
    { x: 560, y: 360, vx: 0, vy: 0, life: 5, spin: 0.6 },
    { x: 330, y: 230, vx: 0, vy: 0, life: 5, spin: 1.4 },
    { x: 660, y: 440, vx: 0, vy: 0, life: 5, spin: 2.2 },
  );
  burst(game, 610, 300, '#ff3d9a', 26, 260);
  burst(game, 610, 300, '#ffffff', 10, 180);
  burst(game, 520, 255, '#57f2ff', 8, 150);
  game.floaters.push({ x: 610, y: 276, text: '+400', life: 0.8, max: 0.9 });
  game.floaters.push({ x: 430, y: 292, text: 'GRAZE +30', life: 0.8, max: 0.9 });
  game.bannerTimer = 0;
}

function stageWave1(game) {
  startRun(game);
  game.score = 1250;
  game.combo = 5;
  game.comboTimer = 3.4;
  game.maxCombo = 5;
  game.spawnQueue = [];
  const p = game.player;
  p.x = 430;
  p.y = 340;
  p.angle = -0.9;
  place(game, 'mote', 620, 170);
  place(game, 'mote', 680, 240);
  place(game, 'mote', 250, 180);
  place(game, 'mote', 760, 380);
  game.bullets.push(
    { x: 480, y: 300, vx: 400, vy: -500, radius: 3.5, life: 1 },
    { x: 515, y: 262, vx: 400, vy: -500, radius: 3.5, life: 1 },
  );
  game.cores.push({ x: 520, y: 400, vx: 0, vy: 0, life: 5, spin: 1 });
  game.banner = 'WAVE 1';
  game.bannerTimer = 1.2;
}

function stageSurge(game) {
  startRun(game);
  game.wave = 6;
  game.score = 32700;
  game.lives = 1;
  game.combo = 33;
  game.comboTimer = 2.6;
  game.maxCombo = 33;
  game.spawnQueue = [];
  const p = game.player;
  p.x = 330;
  p.y = 300;
  p.angle = 0.15;
  p.shield = true;
  p.rapid = 6;
  const brute = place(game, 'brute', 700, 240, 9);
  brute.maxHp = 16;
  place(game, 'spinner', 560, 130);
  place(game, 'splitter', 820, 400);
  place(game, 'weaver', 180, 150);
  place(game, 'mote', 500, 430);
  place(game, 'mote', 640, 460);
  game.orbs.push(
    { x: 610, y: 250, vx: -148, vy: 20, radius: 6, life: 4, grazed: false },
    { x: 560, y: 290, vx: -140, vy: -30, radius: 6, life: 4, grazed: false },
    { x: 640, y: 310, vx: -150, vy: 55, radius: 6, life: 4, grazed: false },
  );
  game.bullets.push(
    { x: 420, y: 305, vx: 640, vy: 40, radius: 3.5, life: 1 },
    { x: 480, y: 310, vx: 640, vy: 40, radius: 3.5, life: 1 },
    { x: 540, y: 315, vx: 640, vy: 40, radius: 3.5, life: 1 },
  );
  game.cores.push(
    { x: 450, y: 200, vx: 0, vy: 0, life: 5, spin: 0.4 },
    { x: 760, y: 140, vx: 0, vy: 0, life: 5, spin: 1.8 },
  );
  burst(game, 700, 240, '#ff4747', 10, 200);
  game.bannerTimer = 0;
}

function stageGameOver(game) {
  startRun(game);
  game.wave = 7;
  game.score = 41280;
  game.best = 41280;
  game.lives = -1;
  game.stats = { kills: 148, cores: 57, grazes: 23, phases: 9 };
  game.maxCombo = 41;
  game.lastHitCause = 'BRUTE ORB';
  game.player.dead = true;
  game.mode = 'over';
  place(game, 'mote', 700, 180);
  place(game, 'weaver', 240, 380);
  place(game, 'spinner', 800, 360);
  burst(game, 480, 330, '#57f2ff', 26, 300);
  game.bannerTimer = 0;
}

const PRESETS = {
  cover: stageCover,
  wave1: stageWave1,
  surge: stageSurge,
  gameover: stageGameOver,
};

export function applyShotPreset(name, game) {
  const preset = PRESETS[name];
  if (!preset) return false;
  preset(game);
  game.frozen = true;
  return true;
}
