# SABLE REACH — build notes

**Competition:** `best-space-exploration-game-20261204-1200` ($175, 50 paid
places) · **Deadline:** Mon 2026-12-07 12:00 UTC (17:30 IST) ·
**Decided:** 2026-12-05 ~21:20 IST (see DECISION.md for the full field review
and why this one).

## What it is

An original space exploration game, built from scratch in this directory.
Pilot a survey ship across a dark nebula sector; 12 sites to scan (planets,
derelicts, anomalies, ore caches); fuel / hull / salvage to manage; solar
flares to shelter from; a ship's log of every discovery; 3-star victory at
100% survey. Canvas 2D art drawn in code, WebAudio synth SFX, keyboard +
mouse, offline static files, no libraries, no network requests.

## Layout (modular, single-job files — criterion 5)

```
game/index.html          canvas + status line
game/src/config.js       canvas, map layout, the 12 sites, balance numbers
game/src/random.js       seeded RNG (mulberry32)
game/src/input.js        keyboard + mouse
game/src/audio.js        WebAudio synth SFX
game/src/particles.js    engine trail / scan sparks / discovery bursts
game/src/ship.js         thrust physics, autopilot (brakes to a stop)
game/src/map.js          starfield, nebulae, asteroid belt, solar flares
game/src/scan.js         scan progress + discovery resolution
game/src/log.js          ship's log entries + mission clock format
game/src/render.js       all canvas drawing (chart, HUD, log, overlays)
game/src/shots.js        deterministic staged screenshots (?shot=…&seed=7)
game/src/main.js         loop, screens, rules wiring, driver hooks
main.ts                  entry program (copies game/ + screenshots/, writes dossier.json)
vendor/makefun-game.ts   make.fun library, copied from the kit unchanged
serve.ts                 dev static server (node serve.ts → :8080)
shots.json               the 4 staged shots
shot-driver.mjs          CDP screenshot driver (headed Chrome under Xvfb)
play-driver.mjs          CDP live-play driver (real keys/clicks end to end)
probe-driver.mjs         CDP loop/input diagnostic driver
run-verify.sh            Xvfb + Chrome + server + all shots + play test
```

## Verification (all live, headed Chrome 158 under Xvfb, seed 7)

- **Screenshots (4):** `shotReady: true`, **zero console errors**, each
  81–109 KB (gate cap 256 KiB). Eyeballed at full size: cover is a clean
  title over the live chart (no solid band, no overlapping text); play shows
  the ship mid-flight with a scan beam + 70% ring, 4 checked sites, HUD
  (fuel 82 / hull 96 / salvage 150 / survey 4/12 / 03:12) and a 4-entry log;
  discovery shows the Hollow Choir modal (+45 salvage, survey 5/12); end
  shows survey complete, 2 stars, 12/12, salvage 515, time 09:20, full log.
  Log lines were shortened so none truncates mid-word; the victory list was
  moved down so it clears the middle-row site labels.
- **Live play test (`play-driver.mjs`): PASS** — launched with Enter, clicked
  Ember Cinder to autopilot there (arrived 74 px out, braked to a stop),
  held Space to complete a scan end to end: screen `discovery`, surveyed 1,
  salvage 40, log `Ember Cinder: Cinder Forge relic (+40)`, fuel 98,
  hull 100, zero console errors; Enter closed the modal back to `playing`.
  The keys and clicks are the real input path; the clock is driven with the
  game's `__stepFor` hook (pause the scheduler, step the real update/draw
  code synchronously) because wall-clock waits are unusable here — see the
  quirks below.
- **Autopilot fix found by the play test:** the first autopilot sailed past
  its target on momentum (ship ended at 46,84 vs target 120,170). Fixed in
  `ship.js` — velocity-matching that brakes to a stop at the clicked point;
  re-verified by the play test above (ship stopped 74 px from Ember Cinder,
  inside the 92 px scan range).
- **Dossier (`MAKEFUN_OUTPUT_DIR=out node main.ts`):** builds clean.
  `dossier.json` — cover 0, 4 images, text 55,954 bytes (cap 163,840).
  Game files 80 KB (cap 48 MiB), 4 screenshots (cap 4).

## Environment quirks found (so the next run doesn't re-discover them)

- **Port 9222 is taken** (the live browser's headless Chrome). CDP drivers
  must use **9225**.
- **Chrome 158 blocks `http://127.0.0.1` navigation from `about:blank`**
  (`ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS`). Load the game by
  **`file://` URL** (as the Golden Ladle v3 shots did), with
  `--allow-file-access-from-files`.
- **Chrome needs the Hatch WebGL domain-policy flags** or it exits on
  startup (see `run-verify.sh`).
- **rAF barely fires under Xvfb** (2 frames in 2 s, page visible + focused).
  The game carries a **100 ms watchdog**: if a frame is overdue and the
  page is visible, it steps from a timer (generation counter stops double
  steps; a hidden tab still pauses). Game time runs ~0.4x wall speed here;
  the play driver waits are generous on purpose. Real browsers use rAF.
- **The machine is heavily loaded** (load average ~20 on 1.5 CPUs — the
  three other mission coordinators run test harnesses in parallel, by the
  owner's instruction). Under that load the game's timer watchdog is
  throttled to ~1 frame per 1–8 s, so game time ran at an erratic
  ~0.03–0.4x wall speed and a wall-clock play test took 6 minutes and still
  timed out on the scan (the scan itself had completed — surveyed 1 — just
  after the 90 s timeout). Fix: the game exposes a `__stepFor(seconds)`
  test hook (`main.js`) that runs the real update/draw code synchronously;
  the play driver pauses the scheduler and steps the clock, so the test is
  fast and deterministic. Real players are unaffected (rAF + watchdog).
- **Stale Xvfb locks:** if a run dies mid-cleanup, `/tmp/.X99-lock` can
  strand the next run ("Missing X server"). Kill the stray Xvfb, remove the
  lock, or use a fresh display number (runner now uses :96).
- **Never `pkill -f` with a pattern that appears in your own command line**
  — it SIGTERMs your own shell. Use the bracket trick (`922[5]`).

## Bundle discovery — VERIFIED 2026-12-05 ~22:20 IST

Ran the cooking kit's CLI `bundle --dry-run --json` against this repo
(the space kit is not downloaded yet; the discovery mechanism is the same).
**Result: this subagent session IS bundle-readable.**
- `prompt_from: sessions/muse-app/4cc696ed-4231-4677-964b-192f0cc80202.jsonl`
  — the bundle found my session file on its own, no `--session` flag needed.
  My session contributed the most kept lines (466 kept / 119 dropped).
- `system_prompt: uploaded` (from `~/workspace/system/system_prompt.md`);
  `instructions: collected` (1 instruction file).
- The dry-run found **19 sessions** (coverage.sessions 19, roots 19): my
  session + the parent session (31 kept lines) + 17 others. They come from
  the bundle's provenance trace — the build copied scaffolding from the
  cooking-game kit, and my session's compaction summary references files
  across the other missions, so the trace pulled in the sessions that wrote
  those files (Mossy Crypt, Tide Table, marketplace coordinators). The
  Golden Ladle bundle had 10 sessions the same way, and was accepted; the
  dry-run did NOT flag the session set. The parent should still eyeball the
  session list at bundle time with the space kit and restrict with
  `--session` if it pulls in unrelated mission content.
- **Missing for a complete bundle** (dry-run flags, to add at bundle time):
  `--mcp none` (no MCP servers used in this run) and the agent facts:
  `--provider meta --model muse-spark-1.3 --effort default --harness
  muse-app --harness-version <the app's version — check what the Golden
  Ladle bundle declared>`. The model `muse-spark-1.3` is confirmed by the
  CLI's own guidance for a Muse app build.
- The dry-run wrote no bundle file (`bundle_bytes: null`); the real bundle
  needs the space kit's CLI.

## Still to do (parent)

1. **Download the space-game kit** (`best-space-exploration-game-20261204-1200`)
   and verify its `RULES.txt` + `vendor/makefun-game.ts` against the files
   used here (the vendor file + main.ts pattern come from the cooking-game
   kit, same harness family — must be confirmed identical for this
   competition before submitting).
2. **Create the public GitHub repo** (Pavithran-R-A, after 2026-12-04T12:00Z)
   via the browser — connector repo creation is 403-blocked. Then upload
   this directory's files (game/, screenshots/, main.ts, vendor/,
   serve.ts, README.md, LICENSE, shots.json, drivers, DECISION.md,
   BUILD-NOTES.md; skip verify/ and out/ — see .gitignore).
3. **Bundle transcripts + `makefun check`** — verify this subagent session's
   logs are bundle-readable (`bundle --dry-run` early). If they are not,
   the entry would be handed-over and take no paid place — flag immediately.
4. **Submit via the CLI before Mon 2026-12-07 12:00 UTC (17:30 IST)**;
   record the submission ID + results date. Do not let the deadline pass
   waiting for approval — the owner authorized submitting when ready.
