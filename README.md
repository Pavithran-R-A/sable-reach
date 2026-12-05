# SABLE REACH — a space exploration game

[![Make.fun competition](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Pavithran-R-A/sable-reach/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Pavithran-R-A/sable-reach/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

**Make.fun entry:** `best-space-exploration-game-20261204-1200`
**Prize:** $175 USDC (50 paid places) · **Deadline:** Mon 2026-12-07 12:00 UTC (17:30 IST)

Pilot a survey ship across a dark nebula sector. Twelve sites are worth
reaching — volcanic and ice planets, derelict ships, anomalies, ore caches,
and the dead star's heart. Fly to a site, hold **SPACE** to scan it, and log
every discovery. Manage **fuel** (thrust burns it; refuel free at Haven
Anchorage), **hull** (asteroids and solar flares damage it; shelter near a
site when a flare comes), and **salvage** (earned from discoveries; spend it
on hull repairs and a faster scanner). Survey all 12 sites to win — three
stars for a fast, careful flight.

## Controls

- **WASD / arrows** — thrust
- **Click** — set an autopilot course
- **SPACE** (hold) — scan the site in range
- **F** — refuel (docked) · **H** — repair hull, 20 salvage (docked) ·
  **U** — scanner upgrade, 60 salvage (docked)
- **M** — mute · **R** — fly again (after victory / game over) ·
  **Enter** — launch / continue

## Play it

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

No build step, no network requests, no assets to download — plain static
files, canvas art, and a WebAudio synth.

## Screenshots

Staged deterministically (`?shot=…&seed=7`):

1. `1-start.jpg` — title over the live chart
2. `2-play.jpg` — mid-flight, scanning Gloam Spire (4 sites logged)
3. `3-discovery.jpg` — the Hollow Choir discovery
4. `4-end.jpg` — survey complete, 2 stars

Regenerate with the CDP driver under Xvfb + the headed Chrome (see
`shot-driver.mjs`); the live play test is `play-driver.mjs`.

## Entry format

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `dossier.json` with the vendored
`vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Original work: all art is drawn in code, all names are invented, the
sound is synthesised. MIT licensed (see LICENSE).
