# Twin Panels — 60 Spot-the-Difference Scenes

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/eenaiittt/makefun-spot-difference-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/eenaiittt/makefun-spot-difference-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Twin Panels is a spot-the-difference campaign of **60 procedurally generated scenes** across **12 themes** — Sunny Garden, Coral Reef, Deep Space, City Dusk, Pine Forest, Desert Oasis, Snow Village, Busy Harbor, Autumn Park, Candy Lane, Volcano Island and Moon Base — hiding **over 500 differences** among **over 2,000 painted objects**. Every scene is seeded, so it is identical on every visit; difficulty climbs from 5 differences in a sparse garden to 14 in a crowded moon base.

## How to play

Two near-identical pictures sit side by side. Click a difference on either picture: found differences get a pink ring and tick on both panels, and the counter shows how many remain. Differences are missing objects, recolours, resizes, extra objects, flips and toggled details (lit windows, spots, stripes).

- **Three difficulties** — Relaxed, Classic and Expert change the clock, the click radius, hint count and the wrong-click time penalty.
- **Combos** — consecutive finds raise the score per find; a miss breaks the combo and costs seconds.
- **Hints** — a pulsing ring around one unfound difference, for 150 points.
- **Scene map** — all 60 scenes at a glance, with stars earned (saved on your device).
- **Sound** — synthesized WebAudio chimes that climb with your combo; no audio files.
- Keyboard: `H` hint, `N` next scene, `R` restart, `M` map.

## Run it

```sh
node serve.ts
# open http://localhost:8080
node tests/engine.test.mjs   # audits all 60 scenes headlessly
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Plain static files under `game/` (ES modules, canvas, no library, no network requests), so it plays offline in a desktop browser. `main.ts` hands the game in with the vendored make.fun dossier library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=2xgw4n16&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
