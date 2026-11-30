# NEXUS — Complete Project Handoff Document

**For:** Fresh Claude instance taking over development
**Date:** November 12, 2026
**Current version:** v5.26
**Live:** https://emeraldsimu-arch.github.io/czn-ops-theory/

---

## 1. WHAT THIS PROJECT IS

NEXUS is a personal game mission tracker and operations dashboard built for one user. It tracks daily tasks, weekly resets, endgame cycle clears, currency/pull planning, and long-term achievement progression across four priority games. It is a Progressive Web App — install via Chrome Android or iOS Safari to home screen, hosted on GitHub Pages, with **all data stored in localStorage on the device**.

Vanilla JS. No build tooling, no frameworks, no bundler. One user ("the Operator"), one deployment.

The tracker was built through an extended collaboration — every design decision, data verification, and architectural choice was discussed and agreed upon. The dual-pass methodology (developer lens + user lens before every build) is a standing requirement.

**Important:** The dual-pass is not an exercise in arguing. The developer pass catches technical issues. The user pass catches real UX friction. Neither pass should second-guess decisions that are already correct. If a decision is right, both passes confirm it and move on.

---

## 2. THE STACK


|
 Layer 
|
 Service 
|
 Details 
|
|
---
|
---
|
---
|
|
 Code storage 
|
 GitHub 
|
 Public repo: 
`emeraldsimu-arch/czn-ops-theory`
|
|
 Hosting 
|
 GitHub Pages 
|
 Deploy-from-branch on 
`main`
|
|
 Storage 
|
 localStorage 
|
 Device-only. No server-side copy. 
|
|
 PWA 
|
 Chrome Android / iOS Safari 
|
 Install to home screen 
|
|
 Fonts 
|
 Google Fonts 
|
 Orbitron, Syne, JetBrains Mono 
|

**Notion sync was removed in v5.15.** The sync code targeted `api.anthropic.com` and could never authenticate from a static site — it produced a permanent error state in the UI and a localStorage outbox that only grew. All of it (three push functions, the outbox queue, the flush timer, four call sites, and the `notion` config block) is deleted. Do not rebuild it, extend it, or propose re-enabling it unless the Operator raises it first. Local data durability via export/import is the replacement.

---

## 3. FILE STRUCTURE

czn-ops-theory/
├── index.html — app shell, PIN gate, tab structure
├── style.css — complete design system, all CSS variables
├── app.js — all logic and state management
├── sw.js — service worker (stale-while-revalidate)
├── manifest.json — PWA install config
├── .nojekyll — required; disables Jekyll processing
├── README.md — project documentation
├── HANDOFF.md — this document
├── fonts/ — self-hosted latin woff2 (Orbitron, Syne, JetBrains Mono) + OFL licences (v5.21)
├── tools/
│ ├── check.js — release checker: node tools/check.js (v5.20)
│ └── test.js — logic tests: node tools/test.js (v5.20)
├── icons/
│ ├── icon-192.png
│ └── icon-512.png
└── data/
├── config.js — ⭐ ONLY FILE TO TOUCH ON PATCH DAY
├── games.js — task lists, endgame modes, calendar plan
└── achievements.js — all achievement and dispatch definitions


**Script load order in `index.html` is load-bearing:** `config.js` → `games.js` → `achievements.js` → `app.js`. The achievement `check()` functions call helpers defined in `app.js` at global scope. Previously `achievements.js` carried stub versions of those helpers as a safety net; those were deleted in v5.15 because they masked failures rather than preventing them. Do not reorder the scripts or add `defer`/`async`.

**Critical rule:** On patch day, only `data/config.js` changes.

---

## 4. DESIGN SYSTEM — DO NOT CHANGE

- **Color palette:** dark tactical dashboard, `#08090c` background
- **Game accents:** CZN `#e84faa`, WW `#2de8a0`, HSR `#9d7ff5`, ZZZ `#4ab8f0`
- **Font stack:** Orbitron (headers/labels), Syne (body), JetBrains Mono (data/numbers) — self-hosted in `fonts/` since v5.21, never a third-party `@import`
- **Phone ergonomics (v5.21, approved 2026-11-12):** type floor 11px for data/body, 10px for Orbitron and uppercase labels; task and cycle rows ≥ 44px tall; navigation is a fixed bottom tab bar ≤700px (Track / Plan / Pulls / Record), top tabs with full names above that. Keep these floors when adding UI.
- **Background:** subtle dot grid with radial gradients, plus a canvas starfield with planet and periodic asteroid pass
- **Per-game card motifs:** CZN diagonal crosshatch, WW wave repeat, HSR starfield + rail, ZZZ hollow-zone scan lines
- **Achievement tiers:** SIGNAL=blue, OPERATIVE=green, VANGUARD=purple, PHANTOM=gold

---

## 5. GAMES TRACKED

Priority order is user-defined. Do not change.

| P | Game | Short | Accent | Reset |
|---|---|---|---|---|
| P1 | Chaos Zero Nightmare | CZN | `#e84faa` | Sunday 18:00 UTC (weekly only, no daily reset) |
| P2 | Wuthering Waves | WW | `#2de8a0` | Daily 20:00 UTC / Weekly Monday |
| P3 | Honkai: Star Rail | HSR | `#9d7ff5` | Daily 10:00 UTC / Weekly Monday |
| P4 | Zenless Zone Zero | ZZZ | `#4ab8f0` | Daily 10:00 UTC / Weekly Monday |

HoYo-style games are on America servers. 7DSO was removed in v5.5 — do not re-add. ZZZ was promoted to a full P4 card in v5.5; no passive strip.

---

## 6. NEXUS LANGUAGE SYSTEM

- **DISPATCHES** — weekly commendations, reset every Monday
- **SIGNAL → OPERATIVE → VANGUARD → PHANTOM** — permanent achievement tiers
- **NEXUS RECORD** — lifetime stats panel
- **Cycle clears** — endgame completions tied to in-game reset dates, NOT weekly resets
- **Operator** — the user

Keep all UI copy in this voice.

---

## 7. ACHIEVEMENT SYSTEM

**Dispatches:** 10 per week, reset Monday. IDs are hardcoded in a `switch` in `checkDispatch()` in `app.js` and must stay in sync with the `DISPATCHES` array in `achievements.js` — a mismatch silently produces an unearnable dispatch.

**Permanent achievements:** four tiers, 32 total. Names are game-specific lore references.

**PHANTOM tier names (user-selected, do not rename):**
- The SS Nightmare Recognizes You
- Bella Has Stopped Asking
- The Express Doesn't Wait
- The Trailblaze Continues
- A Hundred Fractures, All Remembered
- The Zero System Has Seen Everything
- What the Zero System Keeps
- The Resonance Doesn't Ask Permission

**Debounce rules:** SIGNAL 5s, OPERATIVE+ 60s, minimum 2 tasks completed before any OPERATIVE+ achievement fires (SIGNAL is exempt so `s_first` can fire on the first task). Since v5.22 these are separate timers, and dispatches run their own 5s pass first so `s_deploy` / `v_season` see the current latch.

**Streak (v5.22):** a day counts when something is completed that local day — not when the app is opened.

`p_zero_system` fires when all other achievements are unlocked (`>= ACHIEVEMENTS.length - 1`). It is the last domino — if any single achievement is unreachable, this one is too.

Achievement `check()` calls run inside a `try {} catch {}` that swallows errors silently. A broken check does not throw visibly; it simply never fires. Test changes deliberately.

---

## 8. STATE OWNERSHIP — CRITICAL ARCHITECTURE

**One owner per field, no exceptions.** This is law.

| Field | Owner | Trigger |
|---|---|---|
| Daily task state | `setv()` via `togT()` / `sessionToggleDaily()` | User tap — keyed by `dk(gid)` |
| Weekly task state | `setv()` via `togT()` | User tap — keyed by `wk(gid)` |
| Cycle clear state | `setCy()` / `setCyWeekly()` | User tap |
| `totalCycleClears` | **`recordCycleClear()` ONLY** | Called by `togCy()` and `sessionToggleCycle()` |
| `*LifetimeCycleClears` | **`recordCycleClear()` ONLY** | Called by `togCy()` and `sessionToggleCycle()` |
| `totalPerfectWeeks` | `checkWeekRollover()` ONLY | Monday rollover |
| `weeksTracked` | `checkWeekRollover()` ONLY | Monday rollover |
| `totalTasksCompleted` | `updateLT()` ONLY | Any task tap (delta accumulator) |
| `dailyCompletions` | `updateLT()` ONLY | Any task tap |
| `unlockedAch` | `evaluateAchievements()` | Debounced tap (SIGNAL 5s pass, OPERATIVE+ 60s pass) |
| `unlockedDispatches` | `checkDispatches()` ONLY | Debounced tap (5s) — **week-scoped**, see below |
| `totalDispatchesEarned` | `checkDispatches()` ONLY | Debounced tap (5s) |
| Streak (`nexus_v53_str`) | **`recordActivity()` ONLY** | A task ticked ON or a cycle cleared — called from `togT()`, `sessionToggleDaily()`, `togCy()`, `sessionToggleCycle()` (v5.22) |
| `currentStreak` / `longestStreak` | `updateLT()` ONLY | Copies `getStreak()` on every tap and at init (one-time zeroing by `migrateV522()`) |
| `tacetRun` | `updateLT()` ONLY | WW Tacet Discord weekly seen done — `{ week: wk('ww'), run }`, run continues only from the immediately previous week (v5.22) |
| `_v522StreakReset` | `migrateV522()` ONLY | One-time flag — streak started fresh at v5.22 (Operator decision) |
| Ledger claims (`nexus_v53_claims`) | **`toggleClaim()` ONLY** | User tap on a Ledger event row — `{ [eventId]: { claimed, date, g, ends, pulls } }`, backed up (v5.25) |
| `ledgerClaims` / `claimPullsBanked` / `_claimCounted` | **`recordClaim()` ONLY** | First claim of each event id (latched — untick/re-tick does not re-count) |
| `dailyCurrencyBanked` | `updateLT()` ONLY | A paid task (`jade` > 0) first seen ticked — same latch as `totalTasksCompleted` |
| `sweepRun` | `updateLT()` ONLY | Every game's dailies done — `{ day: localISO, run }`, continues from yesterday only |
| `_ledgerSeen` / `_patchSeen` / `cleanPatchRun` | `updateLT()` ONLY | Live ledger events registered; on a patch version change, its items are checked against claims |
| `streakSaves` | `recordActivity()` ONLY | Activity in the final 2h of a live streak |
| `_ltSeenTasks` | `updateLT()` ONLY | Per-task "already counted" latch (v5.20) |
| `_cyCounted` | `recordCycleClear()` ONLY | Per-cycle-instance "already counted" latch (v5.20) |
| Card collapse prefs (`nexus_v53_col`) | `togCol()` ONLY | User tap |

**v5.22 change — tracking integrity (audit T1–T7).** The streak counted
*app opens*: `updateStreak()` ran at init and advanced on any new calendar day.
It is now `recordActivity()`, called only when something is completed (task on
or cycle cleared), on the Operator's LOCAL calendar day; `getStreak()` reads 0
once a day is missed. Dispatch counts (`dispatchesDone()`, the dispatch bar,
the Record grid) read the week latch instead of re-evaluating predicates "right
now" — the per-game dispatches used to vanish at every daily reset. The single
debounce timer is now three passes (dispatches 5s → SIGNAL 5s → OPERATIVE+
60s); before, any locked OPERATIVE pushed SIGNAL to 60s too. `d_cycles` and
the end-of-week "Cycle Clears" count clears stamped in the relevant week.

**v5.20 change — idempotent lifetime counters (audit F3).** `totalTasksCompleted`
used a week-level delta (`count now − count last seen`), so unticking and
re-ticking a task counted it twice. `totalCycleClears` was incremented on
every clear, so off/on toggling inflated it. Both writers are unchanged, but
each now latches: `updateLT()` counts a task once per bucket via
`_ltSeenTasks` (ids `<bucketKey>|<gid>|d|w|<idx>`, pruned to the current
buckets), and `recordCycleClear()` counts a cycle once per *cycle identity*
via `_cyCounted` (see §10). `_ltSeenWeek` / `_ltSeenCount` are deleted on
first run. `migrateV520()` seeds `_cyCounted` once for cycles already cleared
at upgrade — a one-time migration write, like the v5.18 dispatch migration.

**v5.18 change:** `unlockedDispatches` changed shape from a flat `{ id: true }`
map to `{ week: '<wk() key>', ids: { id: true } }`. DISPATCHES are weekly
commendations, but nothing ever cleared the flat map, so every dispatch could
be earned exactly once ever — `totalDispatchesEarned` capped at
`DISPATCHES.length` permanently and the toasts went silent after the first few
weeks. The latch now resets whenever `ud.week !== wk()`. The legacy flat map is
migrated by carrying its ids into the current week (not discarding them), so
upgrading does not replay a screenful of toasts or double-count the total.
`checkWeekRollover()` READS this latch to report the ended week's dispatch
count — it must keep running before any `checkAllAchievements()` at init, or
the latch will already have rolled. Do not reorder init.

**v5.16 change:** `recordCycleClear()` was extracted because `togCy()` and `sessionToggleCycle()` each incremented the cycle-clear fields directly — two writers on single-owner fields. Session Mode was added after the original table was written and nobody updated it. Behaviour was correct in practice (the two paths can't both fire for one clear), but it was exactly the shape of the v5.5 double-count bug. If you add a third entry point for clearing a cycle, call `recordCycleClear()` — do not write the fields inline.

**v5.26 — reward moments add NO tracked fields.** Each moment is display
only and is fired by the existing owner at the moment it flips the fact:
Dispatch banner ← `checkDispatches()` (week latch), full-screen unlock ←
`evaluateAchievements()` (`unlockedAch`), banked chip ← the tap handlers
(`clearNext()` / `togT()` / `togCy()`), Front secured and streak-at-risk are
derived on render. The one-tap streak hold (`holdStreak()`) goes through
`setv()` + `recordActivity()`, so the streak and `streakSaves` keep their
single owner. In-memory only: `MOMENTS` (queues) and `_chip`. If a future
moment needs to survive a reload, give it a latch and add the row here first.

**Never add a second writer to any field in this table.** The v5.5 bugs (double-count perfect weeks, undercount cycle clears) both came from two functions writing the same field.

---

## 9. DAILY RESET ARCHITECTURE

Daily tasks use `dk(gameId)` — a per-game day key that respects actual game reset times.

// If current UTC hour < game's dailyUTC, use yesterday's date.
// Tasks stay checked until the game actually resets, not at midnight.
dk('hsr') → 'D2026-07-20-hsr' // resets 10:00 UTC
dk('ww') → 'D2026-07-19-ww' // resets 20:00 UTC
dk('zzz') → 'D2026-07-20-zzz' // resets 10:00 UTC
dk('czn') → 'D2026-07-20-czn' // resets 18:00 UTC (config resetTimes.czn.dailyUTC = 18)


Weekly tasks use `wk(gameId)` — Monday-anchored for HSR/WW/ZZZ, Sunday 18:00 UTC for CZN.

Reset times live in `config.js → resetTimes`.

**Config dates are calendar days, not instants (v5.20, audit F1).** `new Date('2026-11-13')` is UTC midnight — 18:00 on Nov 12 in US Central — so every countdown, "Ends" label, freshness check and cycle expiry used to run a day early for the Operator. All config dates (`ends`, `unlocks`, `lastVerified`, stored day strings) must go through `parseDay()` / `daysUntil()` / `localISO()` at the top of `app.js`. Never construct a `Date` from a bare ISO day string anywhere else. `tools/test.js` pins US Central and covers this.

---

## 10. CYCLE CLEAR ARCHITECTURE

Cycle clears are NOT weekly tasks. They have their own reset schedules.

**Four cycle types:** `date` | `patch` | `weekly` | `permanent`

Cycle clear rows render **ABOVE** weekly tasks in every game card.

**Cycle identity (v5.20, audit F2/F4).** A clear belongs to one cycle *instance*, identified by `cycleIdentity(k)`: the cycle's current `ends` string for `date` / `patch` / `permanent` cycles, or the owning game's `wk(gid)` for `weekly` cycles (so CZN's Sortie follows the Sunday 18:00 UTC week). `CY_<key>` stores `{ cleared, ends | weekKey, date }`; `getCy()` is true only while the stored `ends` equals the configured `ends`. Before v5.20 it compared dates only, so a clear from the previous cycle **resurrected** when config rolled `ends` forward.

Consequences for patch day: rolling a cycle's `ends` forward un-clears it — that is correct. Never edit an old date back to "restore" a clear.

**Expired rows.** When a dated cycle's `ends` has passed but config hasn't been rolled, `isCycleExpired()` is true: the row shows **Awaiting data**, is locked, and is excluded from the Today panel, Endgame Alerts, the planner and Session Mode (`isCycleOpen()`). There is no valid instance to clear until config names the new one.

Current end dates live in `config.js → cycles` and are verified on patch day. Do not duplicate them here — a hardcoded date list in this document is exactly how `games.js` rotted for two months.

---

## 11. PATCH LABEL / DEADLINE DERIVATION (v5.15)

`games.js` previously carried `patch`, `deadline`, and `deadlineSoon` fields per game. These duplicated data `config.js` already owned, so they silently went stale — by July 2026 `games.js` was showing "VER 4.2 — 3RD ANNIVERSARY / Ends Jun 1" while config was correctly on HSR 4.4. `deadlineSoon` was a hand-maintained boolean that was flat wrong on two games.

Those fields are **deleted**. `buildCard()` now calls `resolvePatchLabel(gid)` and `resolveDeadline(gid)`, which read from `CONFIG.patches`. The ⚠ deadline warning is computed (fires inside 7 days) rather than hand-set.

Each `CONFIG.patches` entry carries an optional `label` for the display string (e.g. `'VER 4.4 — IN RAVAGES DOES THE WHISTLE SOUND'`); without it the resolver falls back to `'VER ' + version`.

**Do not re-add patch or deadline fields to `games.js`.** That file is task lists and mode definitions only — no dates.

---

## 12. LOCAL ARCHIVE BACKUP (v5.16)

localStorage is the only copy of the NEXUS RECORD. A cleared cache, a phone reset, or "clear site data" erases everything permanently.

The NEXUS RECORD panel has Export and Import buttons:

- **Export** serialises all twelve `nexus_v53*` keys (v5.20 added `nexus_v53_col`, card collapse prefs) into `nexus-backup-YYYY-MM-DD.json` with a format version, app tag, app version, and ISO timestamp. Writes `nexus_v53_bak` so the panel can show backup age.
- **Import** validates shape (`_app === 'NEXUS'`, format not newer than current), summarises the backup's contents, confirms **twice**, then **replaces** all tracked keys and reloads. Merge semantics were considered and rejected — reconciling two divergent lifetime-stat sets is guesswork.
- **The PIN (`nexus_pin`) is deliberately excluded** so the backup file carries no credential. A restore re-enters the PIN at the gate.
- The age label turns amber at 14 days, red if never backed up.

`BACKUP_KEYS` is built from the existing storage-key constants so it cannot drift. **If you add a new storage key, add it to `BACKUP_KEYS`** or it won't survive a restore.

---

## 13. PULL & PITY SYSTEM

| Game | Currency | Per Pull | Soft Pity | Hard Pity | 50/50 | Pity Carries |
|---|---|---|---|---|---|---|
| HSR | Stellar Jade | 160 | ~74 | 90 | Yes | Yes |
| WW | Astrite | 160 | ~62 | 80 | Yes | Yes |
| CZN | Crystals | 160 | 58 | 70 | Yes (Combatant) | Yes |
| ZZZ | Polychrome | 160 | ~75 | 90 | Yes | Yes |

Re-verify against community data each major patch. Values live in `config.js → pulls`.

---

## 14. CALENDAR TAB

Session planning tool, not a duplicate of the tracker. It answers "how should I structure my session today," not "what tasks exist."

Structure top to bottom: **Featured Day** (priority order, time budget, can-wait list) → **Week Strip** (7-day, tappable, expands to a day detail panel) → **Workload Burn Chart** → **Planning Notes**.

The week strip load bars are dynamic (v5.14): tasks carrying a `cycleKey` are checked against `getCy()`, and cleared cycles subtract their share from the day's load before past-day decay applies. Keyed tasks are weighted at 60% of day load with an 8% floor so a bar never fully disappears.

---

## 15. DEPLOYMENT PROCESS — BRANCH-BASED

GitHub Pages auto-deploys on every merge to `main`. All changes go through a branch first.

**FILE NAMING:** GitHub Pages runs on case-sensitive Linux. All filenames lowercase — `app.js` not `App.js`. Uppercase filenames 404 even though they look fine in the GitHub UI on Windows/Mac.

**Repo:** `github.com/emeraldsimu-arch/czn-ops-theory` (public)
**Pages source:** deploy from branch, `main`
**`.nojekyll`:** required at repo root

**Workflow:**
1. Create a branch (e.g. `v5-17`, `patch-august`)
2. Commit every changed file to the branch — zero deploys during this phase
3. Open the PR, review the diff
4. Merge to `main` → **one** deploy → verify at the live URL

Never commit directly to `main` during a multi-file update.

**Files by update type:**

| Update type | Files |
|---|---|
| Patch day (dates only) | `data/config.js` only |
| Task list change | `data/games.js` |
| Logic fix | `app.js` |
| Visual change | `style.css` |
| New achievements | `data/achievements.js` |
| New version | changed files + `CONFIG.version` + `sw.js` cache name + README |

**Versioning:** `CONFIG.version` in `data/config.js` is the single source of truth. The header logo renders from it automatically (v5.15) and needs no manual edit. Bump `CACHE_NAME` in `sw.js` whenever any file outside `data/` changes. Update the README version line.

**Before merging**, both must exit clean:

```
node tools/test.js    # logic tests — dates, cycles, counters, storage, migration (pins US Central)
node tools/check.js   # versions agree everywhere, nothing expired, keys/ids/filenames/precache valid
```

**Service worker (v5.20):** app-shell files are stale-while-revalidate (fast start); `data/*.js` is **network-first** with cache fallback, so a patch-day `config.js` fix is live on the first open after deploy. Shell changes still need one extra reload to pick up the new SW.

---

## 16. DATA VERIFICATION STANDARD

Verify from at least 2 independent sources before adding or changing game data:

- Game8 (game8.co)
- Prydwen (prydwen.gg) or Icy Veins
- GameWith, official announcements, or Fandom wikis

Never trust training data alone for cycle end dates, event deadlines, pull/pity numbers, new game modes, or reset schedules.

`config.js` carries a `Next review:` date in its header. If today is past it, flag that a patch-day update is due before doing anything else.

**Scheduled data check.** A scheduled task, "NEXUS config.js date check", runs Mondays and Thursdays at 7:14am US Central. If no row has expired and Next review hasn't passed, it sends a one-line "data current" message. Otherwise it runs the full verification pass below, runs `tools/check.js`, and opens a PR from a `data-YYYY-MM-DD` branch for the Operator to review and merge. It never merges and never touches files outside `data/config.js`. It exists because the two data passes before it were 10 days and ~2 months overdue.

---

## 17. HOW TO DO A PATCH UPDATE

1. Web search per game: `[game] current version patch [month year] endgame schedule game8`
2. Fetch Game8 and Icy Veins / Prydwen for each game separately — combined queries return shallow results
3. Create a branch
4. Update **only** `data/config.js`: `lastVerified`, `patches[]` (including `label`), `cycles{}`, `events[]` — remove expired events (they trip the stale banner since v5.20)
5. Keep the annotated changelog header format — note what changed, what was confirmed unchanged, what's estimated vs verified, and the next review date
6. `node tools/check.js` must pass
7. Dual pass
8. Merge → one deploy → verify

If a patch update requires touching any file other than `config.js`, the design is wrong. Stop and discuss.

---

## 18. HOW TO DO A FEATURE UPDATE

1. User describes what they want
2. Ask clarifying questions only when genuinely ambiguous
3. Developer pass — architecture, data model, state ownership, edge cases
4. User pass — daily-use experience on a ~380px phone screen
5. Present both passes, discuss adjustments
6. Lock scope explicitly before writing code
7. Build all files for the batch
8. Audit pass — review written code for bugs, optimisations, consistency
9. Report audit findings — user decides what gets folded in
10. Branch → commit → merge → one deploy → verify

**Deliver complete files, not fragments.** The Operator replaces whole files rather than hunting for individual sections. Always state which files changed and whether the SW cache name needs bumping.

This methodology is non-negotiable.

---

## 19. WHAT THE USER VALUES

- The NEXUS aesthetic — dark, tactical, neon accents. Never change without asking.
- The NEXUS language system — Dispatches, tiers, Operator. Use consistently.
- PHANTOM achievement names — chosen carefully, do not rename.
- Accuracy over assumptions — always verify game data before adding it.
- The dual-pass + audit methodology — this is how bugs get caught.
- Complete files over patch fragments.
- GitHub branches — never deploy mid-session, always batch into one merge.
- Lowercase filenames, always.

---

## 20. KNOWN MINOR ISSUES (non-breaking, flagged)

- `getv()` still takes an unused `s` parameter (kept for call-site compatibility).
- Google Fonts loaded via `@import` in CSS — render-blocking, and not cached offline (the SW skips cross-origin). Scheduled for v5.21 (self-host + precache).
- `cyclesDone()` in the week-rollover modal reads *current* cycle state, not the archived week's — the "Cycle Clears" figure there is misleading.
- Storage keys still carry the `v53` prefix. Renaming would orphan all existing data — **leave them alone.**
- `totalTasksCompleted` history before v5.16 was not recovered (opening balance kept). Untick/retick inflation before v5.20 was not unwound.
- `ld()` returns one shared in-memory object (v5.20). Mutating it without `sv()` changes memory only — fine for adding an empty bucket, wrong for anything meant to persist. Always `sv()` what you change.
- Day/week buckets older than 70 days are pruned at boot (`pruneStore()`, after `checkWeekRollover()`). Anything new that needs older history must change `PRUNE_DAYS` first.

Resolved in v5.20: notes autosave debounced; `confirmReset()` now clears every game's week and today's dailies (Operator decision); unused `ws()` / `ds()` / `zzzEndgameDone()` / `getDailyCompletionCount()` removed.

Resolved in v5.21: events panel, tap targets, type floor, bottom tab bar, alerts folded into Today, collapsed-card summary, starfield throttle + reduced-motion, self-hosted fonts, ARIA roles, `WEEK_PLAN` colour variables.

**Still open:** `--text-dim` (#42506a) on the dark panels is low-contrast for secondary lines (reset notes, patch labels). Raising it is a palette change — needs Operator approval. Syne renders old-style figures ("1o" for 10) in body text; numbers that matter are in JetBrains Mono.

---

## 21. VERSION HISTORY — RECENT

**v5.26 — B+ redesign, stage 4: reward moments + tier badges.** Mockup artboard "B+ Reward moments" (`Moments.dc.html`). +currency banked chip after Clear / paid tick / cycle clear (2.6s, card meta row). Dispatch earned: banner from the top, 4s, queued, "n of 10". Front secured: done card glows in its accent with "+X banked this week ≈ N pulls" (`weekCurrency()`). Streak at risk (final 2h before local midnight, streak live, nothing done today): alert card with a one-tap hold on the quickest open daily (`fastestDaily()` — login/check-in first, then claim/collect, then priority). OPERATIVE+ unlocks: full-screen moment (tap, Continue or Escape; queued); SIGNAL stays a toast — flip `FULLSCREEN_TIERS` to change. Emoji icons → drawn hexagon tier badges (`achBadge()`; `icon` in achievements.js is now unused). No new tracked fields (§8). Tests R1–R7. SW cache `nexus-v526-static`. **Open:** "The Window Did Not Close" → a Ledger claim in its final 24h (optional); PHANTOM additions on hold.

**v5.25 — B+ redesign, stage 3: Ledger + achievements.** New **Ledger** tab (`buildLedger()`): missable currency by closing date — config events carrying `currency.pulls` / `currency.amount` / `claim: true` (new patch-day fields, see config.js header) plus today's paid dailies (claiming ticks the daily). Unclaimed pulls' worth with per-game bar, 48h risk line, lifetime banked. Claims store `nexus_v53_claims` (backed up). Ten new achievements (3 SIGNAL / 4 OPERATIVE / 3 VANGUARD) with their tracked fields (see §8). Pulls tab: "Waiting in the Ledger" and an estimate of pulls by the version end vs. the guarantee (`pullsOutlook()`). "Next resets" list removed from the Today panel (the strip replaces it). SW cache `nexus-v525-static`.

**v5.24 — B+ redesign, stage 2: top of the tracker.** Operator panel (`buildOpsPanel()`): sortie ring of today's dailies per game with the streak in the centre, streak status (secured / holds until local midnight / at risk under 2h), Week %, and the next unlock (`nextUnlock()` over `ACH_PROGRESS`, SIGNAL–VANGUARD only). Threat horizon (`buildHorizon()`): 14-day strip of patch ends, open cycles and events, tap a day for its list, "Beyond" for the next critical past 14 days. "Still on the table today" line. Dispatch shelf (hexes, earned = lit) replaces the dispatch bar; header progress bar removed. No new stored fields. SW cache `nexus-v524-static`.

**v5.23 — B+ redesign, stage 1: cards + legibility.** Approved mockups (project doc `claude/v5.22-redesign-plan.md`, canvas "NEXUS Redesign Mockups"). Cards: original SVG art plates (`CARD_ART`), motif-as-meter (CZN slashes / WW waveform / HSR rail / ZZZ scan bars), deadline chip, Next objective + Clear (`nextObjective()` / `clearNext()`), Spiral attempts as one diamond row, per-game card shapes, no idle breathing. Legibility: `--text-dim` #7383a0, 10px labels → 11px. Every completion path ends in `afterChange(gid)` (re-renders the card). SW: first-open updates (`updateViaCache:'none'`, `update()` on open/foreground, single reload on `controllerchange`; precache `cache:'reload'`). `games.js`: HoYoLAB check-in `jade` 0 → 30 (its text always said 30 PC). SW cache `nexus-v523-static`. **Next stages:** v5.24 top of screen (threat horizon, sortie ring, streak warning, next-achievement, table stakes, dispatch shelf); v5.25 Ledger tab + 10 achievements; v5.26 reward moments + badges.

**v5.22 — Tracking integrity** (Nov 30 2026 audit T1–T7). Streak counts days with a completion, not app opens (`recordActivity()`, local day; broken streak reads 0). Dispatch bar, Record grid and `dispatchesDone()` read the week latch (earned this week). "Three Theaters Cleared" and the end-of-week "Cycle Clears" count clears stamped in that week. Achievement debounce split into SIGNAL 5s / OPERATIVE+ 60s passes plus a 5s dispatch pass. "The Window Did Not Close" now checks an event task done while that game's critical event is in its final 3 days. Streak started fresh (`migrateV522()`, Operator decision — old counts measured app opens; unlocked achievements kept). `v_tacet` needs six consecutive WW weeks and is renamed "The Discord Learned Your Name". Naming pass on nine non-PHANTOM achievements (display names only; ids unchanged). SW cache `nexus-v522-static`. **Roadmap shift:** the B+ redesign (see project doc `claude/v5.22-redesign-plan.md`) becomes v5.23; the `cadence` cycle type moves after it.

**v5.21 — Field-ready** (Nov 2026 audit D1–D9). Events & Deadlines panel above the game cards (critical pinned, tap for details). 44px task/cycle rows, 18px checks. Type floor 11px / 10px (86 rules raised). Fixed bottom tab bar on phones. Endgame Alerts folded into the Today panel as "Next resets"; collapsed cards show a summary line. Starfield at ~15fps with a cached planet layer, still frame under reduced-motion. Fonts self-hosted + precached. ARIA roles/states + keyboard activation. `WEEK_PLAN` uses colour variables. Favicon declared. SW cache `nexus-v521-static`.

**v5.20 — Integrity** (Nov 2026 audit F1–F9). Local-calendar date parsing everywhere (dates had read a day early in US Central). Cycle clears bound to the cycle instance (`ends`) — no more resurrection after a data update; expired rows lock as "Awaiting data". Idempotent lifetime counters (`_ltSeenTasks`, `_cyCounted`). CZN Sortie on the CZN week. "Reset this week" clears all games' weeks + today's dailies. In-memory store cache + 70-day pruning. Collapse prefs in `nexus_v53_col` (backed up). Expired events trip the stale banner. SW network-first for `data/`. New `tools/check.js` + `tools/test.js`. One-time `migrateV520()` keeps everything the Operator currently sees.

**Roadmap (approved 2026-11-12):** v5.21 Field-ready — Events section above the game cards (critical pinned), 44px rows, type floor 11px data / 10px Orbitron, bottom tab bar, Endgame Alerts folded into Today, collapsed-card summary line, throttled starfield + reduced-motion, self-hosted fonts, ARIA roles. v5.22 — `cadence` cycle type (`anchor` + `everyDays`) so fixed-rhythm modes roll themselves; NEXUS RECORD weekly history; backup nudge.

**v5.19** — Freshness banner names every expired cycle, not just the first.

**v5.18** — `getv()` resolves per-game keys (CZN weeklies had always read false); weekly-scoped dispatch latch; week-rollover % rewritten.

**v5.17** — Import format guard; local-date backup filename.

**v5.16** — Local Archive Backup (export/import). `totalTasksCompleted` converted from `Math.max` to a true delta accumulator. `recordCycleClear()` extracted as the single owner for cycle-clear fields. This document rewritten.

**v5.15** — Notion sync stripped entirely. Patch-day config update (CZN interim/S4, WW 3.5, HSR 4.4, ZZZ 3.0). Patch labels and deadlines derived from `config.js` instead of hardcoded in `games.js`. Logo version rendered from `CONFIG.version`. Helper stubs deleted from `achievements.js`. SW cache bump, icon precache restored, fetch handler hardened (individual `cache.add`, cross-origin and non-GET pass through). `Netfly.toml` deleted. README refreshed.

**v5.14** — Dynamic week strip load calculation.

**v5.6** — State ownership table established. Daily reset architecture. Calendar rebuild.

---

## 22. STARTING INSTRUCTIONS FOR NEXT CHAT

1. **The GitHub repo `emeraldsimu-arch/czn-ops-theory` (`main`) is the source of truth** (Operator decision, 2026-11-12). Clone it; don't rely on files pasted into chat or project knowledge, which go stale
2. Check `config.js` header — if today is past `Next review:`, flag a patch update as the first priority
3. Ask what they want to work on
4. Create a branch before writing any code
5. Follow dual-pass + audit methodology
6. Batch all files, one merge, one deploy per session

The user is a good collaborator and will push back if something feels wrong. Trust their instincts — they have caught real bugs and made good design calls throughout the project, including spotting the stale `games.js` dates that triggered the v5.15 derivation refactor.

---

*Updated November 12, 2026 — v5.20. GitHub `main` is the source of truth; localStorage is the only data store. Hosted on GitHub Pages, deploy-from-branch on `main`.*

*Updated November 12, 2026 — v5.20. GitHub `main` is the source of truth; localStorage is the only data store. Hosted on GitHub Pages, deploy-from-branch on `main`.*
