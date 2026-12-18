# Brass Bandits — Western Train Heist Card Duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Bounty-Hunter99/brass-bandits/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Bounty-Hunter99/brass-bandits/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Five trains, three cars each, one rival bandit lighting the fuse. Rob your
way from Dusty Gulch to the Bandit's Fort — Engine Car, Cargo Car, Passenger
Car — cracking guards for loot while the rival's dynamite intent counts down
in plain sight.

## The game

- **3 lane clash board**: attack cards hit the car lane you pick. Smash the
  guard, pocket that car's loot, and overflow damage slams the rival. A
  cracked lane stays open — direct hits, big numbers.
- **Heist Chain ×3**: play **Gun → Dynamite → Loot** in one turn to light
  the chain: +8 gold, +2 damage for the rest of the turn, draw 1.
- **Counter cycle**: 🔫 Gun beats 💨 Smoke beats 🧨 Dynamite beats 💰 Loot
  beats 🔫 Gun. Counter hits through a guard deal +2.
- **Dynamite intents you can answer**: the rival's next move is face-up —
  dynamite, fan-the-hammer, plating, robbery. Weaken it with Smoke, delay
  it with Cut the Fuse, or eat it behind Block.
- **A 5-stop campaign**: Ada "Cactus" Ruiz, Tomás Redfeather, Silas Vance,
  Ma Delaney, and the Brass King. 24-card pool, 15-card starter deck, a
  1-of-3 reward after every stop (card, relic, or rest), 6 relics that move
  visible numbers, persistent HP and gold between duels.
- Energy, deck/discard, a heist log, synthesized sound, keyboard
  (1–8 play, E end turn, H help) and mouse. No network, no build step.

Open `game/index.html` in a desktop browser, or run `node serve.ts`.
Balance: `node tools/sim.mjs` — greedy-bot sim, 1,000 full campaigns, plus
engine unit checks (chain order, counters, lane crack, intent answers).
