// Prism Warden boot and frame loop: fixed-step simulation, mode switches
// (title, play, pause, game over), instant restart. The simulation runs at
// 120 steps a second so controls answer in the same frame they are pressed.

import { H, W } from './config.js';
import { createSfx } from './audio.js';
import { updateBullets, updateEnemies, updateFx, updateOrbs, updatePickups, updatePlayer } from './entities.js';
import { drawGameOver, drawHud, drawPaused, drawTitle } from './hud.js';
import { createInput } from './input.js';
import { drawWorld } from './render.js';
import { applyShotPreset } from './shots.js';
import { createGame, startRun, updateWaves } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const SCALE_X = canvas.width / W;
const SCALE_Y = canvas.height / H;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const game = createGame(seed);
const sfx = createSfx();
const input = createInput(
  canvas,
  (rect) => W / rect.width,
  (rect) => H / rect.height,
);

const shotName = params.get('shot');
if (shotName) applyShotPreset(shotName, game);
window.__prismWarden = game; // play-test handle for automated checks

// Title-screen drift: a few harmless shards wander behind the logo.
function seedTitleDrift() {
  game.titleDrift = [];
  for (let i = 0; i < 7; i++) {
    game.titleDrift.push({
      x: 80 + game.rng() * (W - 160),
      y: 90 + game.rng() * (H - 180),
      vx: (game.rng() - 0.5) * 26,
      vy: (game.rng() - 0.5) * 26,
      spin: game.rng() * Math.PI * 2,
      hue: ['#ff3d9a', '#3dff8e', '#ffb02e', '#9a5cff'][i % 4],
    });
  }
}
seedTitleDrift();

function stepTitle(dt) {
  for (const d of game.titleDrift) {
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    d.spin += dt * 1.8;
    if (d.x < 40 || d.x > W - 40) d.vx *= -1;
    if (d.y < 40 || d.y > H - 40) d.vy *= -1;
  }
  if (input.takePress('Enter') || input.takeClick()) {
    sfx.unlock();
    startRun(game);
  }
}

function stepPlay(dt) {
  if (input.takePress('KeyP') || input.takePress('Escape')) {
    game.mode = 'paused';
    return;
  }
  if (input.takePress('KeyR')) {
    startRun(game);
    return;
  }
  updateWaves(game, dt, sfx);
  updatePlayer(game, input, dt, sfx);
  updateBullets(game, dt, sfx);
  updateEnemies(game, dt, sfx);
  updateOrbs(game, dt, sfx);
  updatePickups(game, dt, sfx);
  updateFx(game, dt);
}

function stepPaused() {
  if (input.takePress('KeyP') || input.takePress('Escape')) game.mode = 'play';
  if (input.takePress('KeyR')) startRun(game);
}

function stepOver(dt) {
  updateFx(game, dt);
  if (input.takePress('KeyR') || input.takePress('Enter') || input.takeClick()) {
    sfx.unlock();
    startRun(game);
  }
}

function drawTitleDrift() {
  for (const d of game.titleDrift) {
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(d.spin);
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = d.hue;
    ctx.shadowColor = d.hue;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(0, 11);
    ctx.lineTo(-11, 0);
    ctx.lineTo(0, -11);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function render() {
  ctx.setTransform(SCALE_X, 0, 0, SCALE_Y, 0, 0);
  drawWorld(ctx, game);
  if (game.mode === 'title') {
    drawTitleDrift();
    drawTitle(ctx, game);
  } else {
    drawHud(ctx, game);
    if (game.mode === 'paused') drawPaused(ctx);
    if (game.mode === 'over') drawGameOver(ctx, game);
  }
}

const STEP = 1 / 120;
let last = performance.now();
let accumulator = 0;

function frame(now) {
  requestAnimationFrame(frame);
  let elapsed = (now - last) / 1000;
  last = now;
  if (elapsed > 0.25) elapsed = 0.25;
  if (game.frozen) {
    render();
    return;
  }
  if (input.takePress('KeyM')) sfx.toggleMute();
  if (game.hitStop > 0) {
    game.hitStop -= elapsed;
    render();
    return;
  }
  accumulator += elapsed;
  while (accumulator >= STEP) {
    accumulator -= STEP;
    game.time += STEP;
    if (game.mode === 'title') stepTitle(STEP);
    else if (game.mode === 'play') stepPlay(STEP);
    else if (game.mode === 'paused') stepPaused();
    else if (game.mode === 'over') stepOver(STEP);
  }
  render();
}

requestAnimationFrame(frame);
