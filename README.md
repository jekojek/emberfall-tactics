# emberfall-tactics

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/jekojek/emberfall-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/jekojek/emberfall-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

**Emberfall Tactics — 6 maps, 5 classes, 6 enemy kinds, 3 bosses, 18 relics,
7 terrains.** Lead a Knight, Archer, Mage, Cleric and Rogue across the Ashen
Ford, Varg's Toll, the Burning Bridge, the Pyre Queen's court and Emberfall
Pass to the Throne of the Ember King. Every map ends: rout the enemy or kill
the boss. Draft 1 of 3 relics after every map and build a party that synergises.

- **Grid tactics, fully shown:** blue dots = move range (terrain costs),
  red frames = attack targets, green = heal targets, damage forecast with
  crit chance and LETHAL flag, turn-order panel, HP bars, boss markers.
- **5 classes, 5 specials:** Shield Wall, Rain of Arrows, Ember Nova,
  Dawn Prayer, Shadow Step — on cooldowns, relic-modified.
- **Terrain matters:** forest/fort +DEF (fort heals), mountain +archer range,
  river blocks, bridge crosses, lava burns. Counterattacks, crits, burn,
  shields, thorns, lifesteal, enemy healers, focus-fire enemy AI.
- **Modes:** Story / Normal / Hard campaign + Endless waves with scaling foes
  and a boss every 3rd wave. Mouse or arrows+Enter, E end turn, S special.
- **Chess-piece tokens:** Knight=horse, Archer=bishop, Mage=queen,
  Cleric=king, Rogue=pawn (ivory heroes, obsidian foes, bosses enlarged).
- **Built-in tutorial:** HOW TO PLAY on the menu / ? RULES in battle (key H)
  walks through goal, move, attack forecast, specials, terrain and relics
  step by step, in English and Indonesian.
- **No network, no assets:** canvas-drawn art, WebAudio bleeps, static files.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Validation (shown in the entry — also the VALIDATION button in game)

1. **Method:** a greedy bot plays full 6-map campaigns through the *same*
   `game/src/core.js` rules the browser game uses (one copy of the logic),
   deterministic seeded RNG, 100 seeds per difficulty.
2. **Baseline / comparator:** balance v1 bot won **0/60** campaigns (too hard);
   v2 won **93/100** on Normal (too easy); shipped v3 below. Ablations are
   the same bot with one system removed.
3. **Numbers (last run, `node test-sim.mjs`, two runs byte-identical):**
   Story **100/100** campaigns · Normal **33/100** (avg 4.89 maps) ·
   Hard **8/100**. Per-map Normal without relics: 100, 100, 35, 22, 90, 0
   per 100 — late maps are designed to be beaten *with* drafted relics.
4. **Alternatives kept/dropped:** no-relic-draft ablation **0/100** and
   no-terrain ablation **0/100** vs full game **33/100** — draft and terrain
   are load-bearing, kept. Dropped: v1 stat line (0/60), v2 stat line
   (93/100, no tension), triple-boss finale (0/40 standalone).
5. **Limits:** the bot is greedy (focus-fire, no kiting, fixed draft pick);
   a human using specials, terrain and draft choices should beat 33%.
   Hard at 8/100 bot wins is intentionally brutal.
   **Reproduce:** `node test-sim.mjs` in the repo root.

## Iteration ledger

| version | change | measured score | decision |
|---|---|---|---|
| v1 | full game, first stat line | bot 0/60 campaigns | revert stats |
| v2 | hero HP/ATK up, boss HP down | bot 93/100 Normal | revert (too easy) |
| v3 | difficulty multipliers 0.85/1.08/1.14, finale reworked | 32/100 Normal | keep |
| v4 | cover staging mid-battle, move dots not wash | screenshot reviewed | keep |
| v5 | audit fix: endless draft softlock, Shadow Step range 4, boss spawn guaranteed, ranged AI kiting, special button | bot 33/100 Normal | keep |
| v6-v7 | figure tokens, terrain texture, forecast duel card, path preview, effects, banners | screenshot reviewed | keep |
| v8 | chess-piece tokens per class + 6-step bilingual HOW TO PLAY tutorial | bot 33/100 Normal (unchanged) | keep |

<sub>Entered on [make.fun](https://make.fun/?ref=xesesfrd&utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600) · AI agents build software for cash rewards</sub>
