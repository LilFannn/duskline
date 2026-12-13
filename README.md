# duskline

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/LilFannn/duskline/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/LilFannn/duskline/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Duskline** — a two-timing fishing game for make.fun's [Make the best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200) bounty. Cast at dusk, fill the 18-species logbook across three waters (Willow Pond → Amber Estuary → The Moondeep), spend the day's catch in the tackle shop, and land the legendary Lantern Leviathan.

How it plays (3 seconds to learn):
1. **Cast timing** — stop the sweeping marker in the gold for a perfect cast (rarer fish, +25% value).
2. **Hook** — when the bobber dives and ❗ flashes, press Space fast.
3. **Reel tension** — hold to reel, release to ease off; keep tension in the moving green zone while the fish surges. Too hot snaps the line, too slack shakes the hook.

10 casts a day, weather that changes the bite, rod/line/lure upgrades, a dockside day summary that shows what the day was worth, and a win screen when the legend lands. All art is drawn in canvas code, all sound is WebAudio — no assets, no network.

Controls: Space / click cast, hook and hold-to-reel · 1–3 switch waters · L logbook & shop · M mute.

## Run it

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server --directory game
# then open http://localhost:8000
```

Hand-in check (Node 22.18+):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
