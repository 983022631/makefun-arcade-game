# makefun-arcade-game

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/983022631/makefun-arcade-game/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/983022631/makefun-arcade-game/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Prism Warden — a wave-based arena arcade game: dash, graze and shatter void shards, gather their lumen cores, and chase the combo multiplier through escalating waves. One rule learned in ten seconds — let nothing touch the prism — spent a hundred waves mastering: chasers, sine-weavers, orbiting spinners that dive, splitters that burst into mites, and brutes that answer with orb spreads. Risk pays: grazing a shard, phasing through one on a dash, and diving for a fading core all feed the combo chain that multiplies every point.

- **WASD / Arrows** — move · **Mouse** — aim · **Click / Space** — fire
- **Shift / Right-click** — dash (brief invulnerability; phase through shards for bonus)
- **P / Esc** — pause · **R** — instant restart · **M** — mute

Score sits at the top, lives in the corner, the wave number beside them; extra lives arrive every 15,000 points, and the game-over screen names the shard that landed the final hit. No build step and no network request: `game/index.html` plus its ES modules play offline in desktop Chrome, and every sound is synthesized with WebAudio — there are no image, font or library files to load.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
