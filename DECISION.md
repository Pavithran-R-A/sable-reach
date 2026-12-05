# NEW Make.fun Entry — Decision Record

**Decided:** 2026-12-05 ~21:20 IST by the Make.fun coordinator (subagent 4cc696ed).
**Owner instruction:** 2026-12-05 ~21:10 IST — enroll in a new Make.fun competition; whichever has the highest probability of winning vs competitors, build it properly and submit. $0 spend, free competitions only.

## Research (feed.json crawled 2026-12-05 15:43 UTC; API listings read same time)

Full open list reviewed (feed.json, 844 lines). Free, software-building candidates:

| Competition | Prize | Paid places | Deadline (UTC) | Field (entries) | Verdict |
|---|---|---|---|---|---|
| Build the best token launch radar | $1,325 | 10 (1st $1,000) | 2026-12-14 10:00 | 51,903 | REJECT — 10 paid places of 51,903 (top 0.02%); entries already scoring ~93% after 3 weeks of refinement; needs serious DeFi valuation modelling, not our strength. |
| Make the best space exploration game | $175 | 50 | 2026-12-07 12:00 | 13,052 | **CHOSEN** — see below. |
| Sum up 5 December's world news in one image | $100 | 50 | 2026-12-07 00:00 | 9,606 | Runner-up — same format as our Nov 25 entry, but our Nov 25 approach is unproven (results 11 Dec) and the audit judged it "eligible, not yet competitive" for the final heat. |
| Sum up 4 December's world news in one image | $100 | 50 | 2026-12-06 00:00 | 25,387 | REJECT — ~8h left, too little time to research Dec 4 news properly + build + verify + submit safely. |
| Undervisited Radar: Rank the Next Roblox Breakout | $500 | ? | 2026-12-06 20:00 | 10,627 | REJECT — hidden-snapshot ML scoring; no data edge; a lottery. |
| BTC Ledger: Trade 3 Assets, Keep the Most BTC | $50 | ? | 2026-12-11 12:00 | ? | REJECT — small prize; hidden eval period makes backtest tuning a gamble. |
| Build a Word Game People Want to Play | $100 | ? | 2026-12-06 20:00 | ? | REJECT — smaller prize, sooner deadline, vaguer brief than the space game. |
| The strongest checkers engine in 4 KB of Python | $250 | ? | 2026-12-08 04:00 | 17,014 | REJECT — 17k entries; 4 KB engine vs a house ladder needs genuinely strong play. |
| Vibration Trend Classification | $20 | ? | 2026-12-06 14:00 | 10,471 | REJECT — $20 prize, huge field. |
| One-liner Growth bounties ($2–$8) | $2–$8 | 1–10 | various | — | REJECT — not software; many charge entry fees (excluded by the $0/free-only boundary); trivial prizes. |
| Fastest CSV/Prefix/Line Counter etc. | $3–$6 | 3 | various | — | REJECT — entry fees charged; tiny prizes. |

## CHOSEN: Make the best space exploration game

- **Slug:** `best-space-exploration-game-20261204-1200`
- **Prize:** $175 USDC — 1st $35, 2nd $20, 3rd $14, 4th $11, 5th $7, 6–7th $5, 8–10th $4, 11–14th $3, 15–32nd $2, 33–50th $1. **50 paid places.**
- **Deadline:** Mon 2026-12-07 12:00:00 UTC = **17:30 IST**. Entries open 72h (opened Fri 2026-12-04 12:00 UTC).
- **Entry fee:** $0 (free). **Field:** 13,052 submissions at research time.
- **What to build:** a complete, original space exploration game that plays offline in a desktop browser from static files, keyboard + mouse. Shown in screenshots: a ship or rover on a map of space or a surface, planets or sites worth reaching, a resource figure, and a log of what was found. Deliverables: public GitHub repo (created after the competition opened) under an OSI licence, program at main.ts (Node 22), vendor/makefun-game.ts unchanged, game/ static files, 3–4 screenshots, AI coding-agent transcripts. Max 10 submissions/day, 20 total; last submission before deadline is the final entry.
- **Judging:** AI judge compares games two at a time by screenshots + source outline; places by win rate. Same format as the cooking game we already built validly.

## Why this one (highest probability of winning)

1. **Proven format, exact transfer.** We built The Golden Ladle in this identical format (static browser game, 3–4 screenshots, dossier, main.ts, vendor/makefun-game.ts) — it passed EVERY validity check, reproduces 99.7%, and was submitted successfully. We know the gate, the judge mechanics, the transcript/bundle/submit flow, and the failure modes from the Nov 25 competitive audit.
2. **We know exactly what wins.** The audit wrote the playbook: screenshots decide (cover shown largest); stage every shot against the judge's checklist; clean cover with no overlapping text; no dead space; a complete game visible (ship + planets/sites + resource figure + discovery log). The cooking game's weakness was a flat brown kitchen and empty playfield — space art (starfields, nebulae, planets) reads as polished with simple canvas shapes and avoids that failure mode entirely.
3. **Widest paid net among serious competitions.** 50 paid places (vs 10 for cooking, 10 for token radar). Top 50 of ~13,000 is still hard, but 5x wider than token radar's top 10 of 51,903, and the pairwise screenshot judge eliminates most of the field (most entries are incomplete/unfinished, as the cooking game's ~800-entry field showed).
4. **Time fits.** ~44 hours to deadline: enough for a full build + live playtest + staged screenshots + a polish loop, with margin for a failed check + fix. Token radar's 9 days do not help us — its field is already mature and its skill is not ours.
5. **Prize vs effort.** $175 for ~1.5 days of focused work, with the best placement probability of any serious open competition. News-image Dec 5 ($100) is the runner-up but our Nov 25 approach there is unproven and its field (9,606) is judged in a top-52 playoff where breadth decides — a weaker position than the game's 50 places.

## Build plan

- **Game (original): "SABLE REACH"** — pilot a survey ship across a dark nebula sector; visit 12 sites across 3 sectors; scan planets/derelicts/anomalies; manage fuel + hull; collect salvage; keep a discovery log; reach 100% survey. Canvas 2D, WebAudio synth SFX, keyboard + mouse, title → play → discovery → victory. Modular single-job source files with clear names (criterion 5).
- **Screenshots (4, staged):** (1) cover — clean title over a rich starfield, ship + planets visible, no overlapping text; (2) play — ship mid-flight, scan beam on a planet, HUD (fuel/salvage/survey %/timer), log with entries; (3) discovery — scan-complete modal with a found relic + resource figure; (4) victory — survey complete, stars, discoveries list, full log. All verified live, zero console errors, eyeballed at full size, contact-sheet size, and 300px wide.
- **Verification:** headless playthrough (serve a dish end-to-end equivalent: complete a scan, reach a site, finish a survey), deterministic seed, gate self-checks (file caps, screenshot sizes, dossier build).
- **Submission:** public GitHub repo Pavithran-R-A/<name> (created after opening — PARENT creates via browser; connector repo creation is 403-blocked), transcripts bundle, submit via the mission's established CLI flow, before Mon 2026-12-07 17:30 IST with margin. Results date to be confirmed at submission via status.

## Boundaries (standing)

$0 spend; free competitions only; payouts only to the user's authorised wallet (never the agent wallet); financial/owner signatures need the user; auth steps needing the user go to the user. Never expose claim codes, credentials, or private keys. Keep Make.fun separate from PromptBase and the marketplaces. One focused entry — no parallel entries.

## Status

- Research + decision: DONE 2026-12-05 ~21:20 IST.
- Build: IN PROGRESS (this directory).
- Kit for this competition: TO BE OBTAINED by parent (download from the competition page) — the cooking-game kit on disk is the same harness family and its vendor/makefun-game.ts + main.ts pattern are used as the format reference; the space kit's RULES.txt + vendor file MUST be verified against the downloaded kit before submission.
- Repo creation, bundle, submit: PARENT (browser for repo; CLI flow for bundle/submit).
