// Prism Warden tuning: arena size, player feel, enemy stats, wave recipe.
// One rule to learn in ten seconds: shatter the void shards, gather the
// lumen cores they drop, and do not let anything touch your prism.

export const W = 960;
export const H = 540;
export const WALL = 14; // arena border thickness the playfield keeps inside

export const PLAYER = {
  radius: 12,
  speed: 268,
  fireRate: 7.5, // shots per second
  rapidRate: 13,
  bulletSpeed: 640,
  dashTime: 0.16,
  dashCooldown: 1.05,
  dashBoost: 3.1,
  invulnTime: 2.0,
  grazeRadius: 30,
  magnetRadius: 96,
  magnetBoostRadius: 240,
};

export const SCORE = {
  mote: 100,
  mite: 50,
  weaver: 150,
  spinner: 200,
  splitter: 250,
  brute: 500,
  core: 25,
  graze: 10,
  phase: 50,
  waveClearPerWave: 100,
  extraLifeEvery: 15000,
  comboPerStep: 8, // combo hits per multiplier step
  comboMaxMult: 8,
  comboWindow: 4.0, // seconds before the combo chain drops
};

export const ENEMIES = {
  mote: { hp: 1, radius: 12.5, speed: 98, color: '#ff3d9a', label: 'MOTE' },
  mite: { hp: 1, radius: 9, speed: 168, color: '#c86bff', label: 'MITE' },
  weaver: { hp: 2, radius: 13.5, speed: 122, color: '#3dff8e', label: 'WEAVER' },
  spinner: { hp: 3, radius: 14.5, speed: 210, color: '#ffb02e', label: 'SPINNER' },
  splitter: { hp: 3, radius: 17.5, speed: 74, color: '#9a5cff', label: 'SPLITTER' },
  brute: { hp: 14, radius: 27, speed: 46, color: '#ff4747', label: 'BRUTE' },
};

export const POWERUPS = {
  triple: { seconds: 12, color: '#ffe14d', label: 'TRIPLE' },
  rapid: { seconds: 10, color: '#4dd8ff', label: 'RAPID' },
  magnet: { seconds: 10, color: '#ff8ad8', label: 'MAGNET' },
  aegis: { seconds: 0, color: '#8effc1', label: 'AEGIS' },
};

export const POWERUP_ORDER = ['triple', 'aegis', 'magnet', 'rapid'];

// How many of each shard a wave sends, and how fast they trickle in.
// New silhouettes unlock one wave at a time so the escalation stays readable.
export function waveRecipe(wave) {
  const recipe = { mote: 6 + wave * 2, mite: 0, weaver: 0, spinner: 0, splitter: 0, brute: 0 };
  if (wave >= 2) recipe.weaver = 2 + wave;
  if (wave >= 3) recipe.spinner = 1 + Math.floor(wave / 2);
  if (wave >= 4) recipe.splitter = Math.floor(wave / 2);
  if (wave >= 5) recipe.brute = 1 + Math.floor((wave - 5) / 3);
  const interval = Math.max(0.32, 1.05 - wave * 0.06);
  return { recipe, interval };
}

export function bruteHp(wave) {
  return ENEMIES.brute.hp + Math.max(0, wave - 5) * 2;
}
