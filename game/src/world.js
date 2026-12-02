// Game state and the wave director: what a run is, how waves are composed,
// how score, combo and lives move. Entity motion lives in entities.js;
// drawing lives in render.js and hud.js.

import { ENEMIES, H, POWERUP_ORDER, SCORE, W, WALL, bruteHp, waveRecipe } from './config.js';
import { chance, makeRng, range } from './random.js';

export function createGame(seed) {
  return {
    rng: makeRng(seed),
    mode: 'title', // title | play | paused | over
    frozen: false, // screenshot staging holds one readable instant
    time: 0,
    player: freshPlayer(),
    enemies: [],
    bullets: [],
    orbs: [],
    cores: [],
    drops: [],
    particles: [],
    floaters: [],
    score: 0,
    best: 0,
    lives: 3,
    wave: 1,
    combo: 0,
    comboTimer: 0,
    maxCombo: 0,
    nextLifeAt: SCORE.extraLifeEvery,
    spawnQueue: [],
    spawnTimer: 0,
    spawnInterval: 1,
    waveState: 'fight', // fight | clear (banner pause between waves)
    waveTimer: 0,
    banner: '',
    bannerTimer: 0,
    shake: 0,
    hitStop: 0,
    powerupIndex: 0,
    stats: { kills: 0, cores: 0, grazes: 0, phases: 0 },
    lastHitCause: '',
    titleDrift: [],
  };
}

export function freshPlayer() {
  return {
    x: W / 2,
    y: H / 2 + 60,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    fireTimer: 0,
    dashTimer: 0,
    dashCooldown: 0,
    dashX: 0,
    dashY: -1,
    invuln: 0,
    shield: false,
    triple: 0,
    rapid: 0,
    magnet: 0,
    dead: false,
  };
}

export function startRun(game) {
  game.player = freshPlayer();
  game.enemies = [];
  game.bullets = [];
  game.orbs = [];
  game.cores = [];
  game.drops = [];
  game.particles = [];
  game.floaters = [];
  game.score = 0;
  game.lives = 3;
  game.wave = 1;
  game.combo = 0;
  game.comboTimer = 0;
  game.maxCombo = 0;
  game.nextLifeAt = SCORE.extraLifeEvery;
  game.stats = { kills: 0, cores: 0, grazes: 0, phases: 0 };
  game.lastHitCause = '';
  game.mode = 'play';
  beginWave(game, 1);
}

export function beginWave(game, wave) {
  game.wave = wave;
  const { recipe, interval } = waveRecipe(wave);
  game.spawnInterval = interval;
  game.spawnTimer = 0.4;
  game.spawnQueue = [];
  for (const kind of Object.keys(recipe)) {
    for (let i = 0; i < recipe[kind]; i++) game.spawnQueue.push(kind);
  }
  // Shuffle the queue so silhouettes arrive mixed, brutes never first.
  for (let i = game.spawnQueue.length - 1; i > 0; i--) {
    const j = Math.floor(game.rng() * (i + 1));
    [game.spawnQueue[i], game.spawnQueue[j]] = [game.spawnQueue[j], game.spawnQueue[i]];
  }
  if (game.spawnQueue[0] === 'brute') game.spawnQueue.push(game.spawnQueue.shift());
  game.waveState = 'fight';
  setBanner(game, `WAVE ${wave}`);
}

export function setBanner(game, text) {
  game.banner = text;
  game.bannerTimer = 1.7;
}

export function multiplier(game) {
  return Math.min(SCORE.comboMaxMult, 1 + Math.floor(game.combo / SCORE.comboPerStep));
}

export function bumpCombo(game) {
  game.combo += 1;
  game.comboTimer = SCORE.comboWindow;
  if (game.combo > game.maxCombo) game.maxCombo = game.combo;
}

// Adds points at the current multiplier and pays out arcade extra lives.
export function addScore(game, base, x, y, label) {
  const gained = base * multiplier(game);
  game.score += gained;
  if (x !== undefined) {
    game.floaters.push({ x, y, text: label ? `${label} +${gained}` : `+${gained}`, life: 0.9, max: 0.9 });
  }
  while (game.score >= game.nextLifeAt) {
    game.nextLifeAt += SCORE.extraLifeEvery;
    game.lives += 1;
    setBanner(game, 'EXTRA LIFE');
    game.floaters.push({ x: game.player.x, y: game.player.y - 34, text: '1UP', life: 1.2, max: 1.2 });
  }
  return gained;
}

export function spawnEnemy(game, kind, x, y) {
  const spec = ENEMIES[kind];
  const p = game.player;
  let sx = x;
  let sy = y;
  if (sx === undefined) {
    // Enter from a random edge, never on top of the prism.
    const side = Math.floor(game.rng() * 4);
    if (side === 0) { sx = range(game.rng, WALL + 20, W - WALL - 20); sy = WALL + 16; }
    else if (side === 1) { sx = range(game.rng, WALL + 20, W - WALL - 20); sy = H - WALL - 16; }
    else if (side === 2) { sx = WALL + 16; sy = range(game.rng, WALL + 20, H - WALL - 20); }
    else { sx = W - WALL - 16; sy = range(game.rng, WALL + 20, H - WALL - 20); }
    if (Math.hypot(sx - p.x, sy - p.y) < 190) {
      sx = W - sx;
      sy = H - sy;
    }
  }
  const enemy = {
    kind,
    x: sx,
    y: sy,
    vx: 0,
    vy: 0,
    hp: kind === 'brute' ? bruteHp(game.wave) : spec.hp,
    maxHp: kind === 'brute' ? bruteHp(game.wave) : spec.hp,
    radius: spec.radius,
    age: 0,
    spin: range(game.rng, 0, Math.PI * 2),
    phase: range(game.rng, 0, Math.PI * 2),
    state: 'chase',
    stateTimer: range(game.rng, 1.2, 2.0),
    fireTimer: range(game.rng, 1.6, 2.6),
    grazed: false,
    phased: false,
    flash: 0,
  };
  game.enemies.push(enemy);
  return enemy;
}

export function dropCore(game, x, y) {
  game.cores.push({
    x,
    y,
    vx: range(game.rng, -36, 36),
    vy: range(game.rng, -36, 36),
    life: 6,
    spin: range(game.rng, 0, Math.PI * 2),
  });
}

export function dropPowerup(game, x, y) {
  const kind = POWERUP_ORDER[game.powerupIndex % POWERUP_ORDER.length];
  game.powerupIndex += 1;
  game.drops.push({ kind, x, y, life: 8, spin: 0 });
}

export function burst(game, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = range(game.rng, 0, Math.PI * 2);
    const s = range(game.rng, speed * 0.25, speed);
    const life = range(game.rng, 0.3, 0.8);
    game.particles.push({
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life,
      max: life,
      color,
      size: range(game.rng, 2, 4.5),
    });
  }
}

// Called when a shard is shattered: score, combo, cores, split children.
export function onEnemyKilled(game, enemy) {
  game.stats.kills += 1;
  bumpCombo(game);
  addScore(game, SCORE[enemy.kind], enemy.x, enemy.y - 14);
  burst(game, enemy.x, enemy.y, ENEMIES[enemy.kind].color, enemy.kind === 'brute' ? 42 : 16, 260);
  game.shake = Math.min(9, game.shake + (enemy.kind === 'brute' ? 7 : 2.2));
  if (enemy.kind === 'brute') {
    game.hitStop = 0.05;
    dropCore(game, enemy.x - 14, enemy.y);
    dropCore(game, enemy.x + 14, enemy.y);
    dropCore(game, enemy.x, enemy.y + 14);
    dropPowerup(game, enemy.x, enemy.y - 16);
  } else if (chance(game.rng, enemy.kind === 'mote' ? 0.35 : 0.6)) {
    dropCore(game, enemy.x, enemy.y);
  }
  if ((enemy.kind === 'spinner' || enemy.kind === 'splitter') && chance(game.rng, 0.16)) {
    dropPowerup(game, enemy.x, enemy.y);
  }
  if (enemy.kind === 'splitter') {
    for (const dx of [-12, 12]) {
      const mite = spawnEnemy(game, 'mite', enemy.x + dx, enemy.y);
      mite.vx = dx * 6;
      mite.vy = range(game.rng, -60, 60);
    }
  }
}

// The director tick: trickle spawns, watch for a cleared wave.
export function updateWaves(game, dt, sfx) {
  if (game.waveState === 'clear') {
    game.waveTimer -= dt;
    if (game.waveTimer <= 0) beginWave(game, game.wave + 1);
    return;
  }
  if (game.spawnQueue.length > 0) {
    game.spawnTimer -= dt;
    if (game.spawnTimer <= 0) {
      game.spawnTimer = game.spawnInterval;
      spawnEnemy(game, game.spawnQueue.shift());
    }
    return;
  }
  if (game.enemies.length === 0 && game.mode === 'play') {
    const bonus = SCORE.waveClearPerWave * game.wave;
    addScore(game, bonus, W / 2, H / 2 - 60, 'WAVE CLEAR');
    setBanner(game, `WAVE ${game.wave} CLEAR`);
    game.waveState = 'clear';
    game.waveTimer = 1.8;
    sfx.waveClear();
  }
}
