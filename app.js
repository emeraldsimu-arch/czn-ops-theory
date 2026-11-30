// ═══════════════════════════════════════════════════════════//
// NEXUS v5.26 — APP.JS
// All application logic and state management. localStorage only.
// GitHub: emeraldsimu-arch/czn-ops-theory
// Changes from v5.25 — B+ redesign, stage 4 (reward moments + badges):
//   - +currency banked chip in the card meta row for 2.6s after Clear, a
//     paid checklist tick or a cycle clear (flashBanked / _chip, UI only).
//   - Dispatch earned: top banner, 4s, queued, "n of 10" (nextTopMoment).
//   - Front secured: done card glows in its accent; line shows the week's
//     banked currency across day keys (weekCurrency, derived).
//   - Streak at risk (<2h to local midnight, streak live, nothing today):
//     alert card with a one-tap hold on the quickest open daily
//     (streakRisk / fastestDaily / holdStreak — recordActivity stays owner).
//   - OPERATIVE / VANGUARD / PHANTOM unlocks: full-screen moment, queued,
//     tap or Escape to dismiss (queueUnlock). SIGNAL stays a toast.
//   - Achievement emoji -> drawn hexagon tier badges (achBadge).
//   - No new tracked fields: every moment is fired by the existing owner of
//     the fact it shows (HANDOFF §8).
// Changes from v5.24 — B+ redesign, stage 3 (Ledger + achievements):
//   - LEDGER TAB (buildLedger): missable currency by closing date — ledger
//     events from config (currency.pulls / currency.amount / claim:true)
//     and today's paid dailies (claiming one ticks the daily). Unclaimed
//     pulls' worth, per-game bar, 48h risk line, lifetime banked.
//   - Claims store CLMK (backed up). toggleClaim() owns it; recordClaim()
//     owns ledgerClaims / claimPullsBanked / _claimCounted (counted once).
//   - updateLT() also owns dailyCurrencyBanked (paid tasks, counted once with
//     the task), sweepRun, _ledgerSeen, _patchSeen, cleanPatchRun.
//     recordActivity() owns streakSaves.
//   - Ten new achievements (achievements.js); next-unlock progress for them.
//   - PULLS: each game shows what's waiting in the Ledger and an estimate of
//     pulls by the version end vs. the guarantee (pullsOutlook).
//   - "Next resets" list removed from the Today panel (the strip replaces it).
// Changes from v5.23 — B+ redesign, stage 2 (top of the tracker):
//   - Operator panel (buildOpsPanel): sortie ring of today's dailies per
//     game, streak in the centre, streak status (secured / holds until
//     midnight / at risk < 2h), "next unlock" — the locked SIGNAL–VANGUARD
//     achievement closest to done (nextUnlock / ACH_PROGRESS).
//   - Threat horizon (buildHorizon): 14-day strip of patch ends, open
//     cycles and events; tap a day for its list; "Beyond" names the next
//     critical event past 14 days; amber marker when data is stale.
//   - "Still on the table today": currency from unticked paid dailies.
//   - Dispatch shelf replaces the dispatch bar: a hex per dispatch (lit =
//     earned this week), tap for its condition and how far off it is.
//   - Header progress bar removed (the ring + "Week n%" replace it).
//   - Read-only views over existing state; no new stored fields.
// Changes from v5.22 — B+ redesign, stage 1 (cards + legibility):
//   - Game cards rebuilt: original SVG art plate per game (CARD_ART — no
//     official art), the game's motif as its progress meter (meterHTML),
//     a deadline chip under the name (cardChip), and one "Next objective"
//     with a Clear button (nextObjective / clearNext). Progress on the card
//     counts dailies + weeklies + cycle modes (cardProgress). Achievement
//     math (gamePct / gPct) is unchanged.
//   - "X — attempt n/N" weeklies render as one row of diamonds; each is
//     still its own weekly index (storage and spiralFull() unchanged).
//   - Every completion path ends in afterChange(gid), which re-renders the
//     card instead of patching nodes (togT, togCy, sessionToggle*, Clear).
//   - Service worker: updateViaCache 'none', update() on open/foreground,
//     one reload on controllerchange — a push now shows on the first open.
// Changes from v5.21 — "Tracking integrity" release (Nov 30 2026 audit T1–T7):
//   - T1 STREAK COUNTED APP OPENS. updateStreak() ran at init and advanced
//     on any new calendar day the app was opened — nothing had to be done.
//     The streak now advances only when the Operator completes something
//     (a task ticked ON or a cycle cleared) on a LOCAL calendar day.
//     recordActivity() is the single owner of the streak key (STRK); it is
//     called from the four completion entry points (togT, sessionToggleDaily,
//     togCy, sessionToggleCycle) — same pattern as recordCycleClear().
//     getStreak() now reads 0 once a day has been missed (it used to keep
//     showing the last count until the app happened to be opened).
//   - T2 DISPATCH COUNT WAS "TRUE RIGHT NOW", NOT "EARNED THIS WEEK".
//     dispatchesDone(), the dispatch bar and the Record dispatch grid all
//     re-evaluated the predicates against the current moment, so the four
//     per-game dispatches dropped off at every daily reset and Deployment
//     Confirmed (5) / Every Dispatch Answered (10) needed them all true at
//     once. All three now read the week-scoped latch (unlockedDispatches).
//     (Those two were renamed in v5.22: The Orders Started Arriving / Nothing
//     Left in the Outbox — ids s_deploy / v_season unchanged.)
//   - T3 "Three Theaters Cleared" counted every cycle still cleared, however
//     long ago. It now counts cycle clears STAMPED in the current week
//     (cyclesClearedThisWeek()).
//   - T4 END-OF-WEEK REPORT "Cycle Clears" showed what is cleared now; it
//     now counts clears dated inside the week that ended.
//   - T5 ACHIEVEMENT DEBOUNCE. One timer used 60s whenever any OPERATIVE+
//     was still locked (always), so the SIGNAL 5s rule never applied. Two
//     passes now: SIGNAL at 5s, OPERATIVE+ at 60s. Dispatches get their own
//     5s pass, scheduled first, so achievements that read the dispatch latch
//     see this tap's dispatches. checkDispatches() owns unlockedDispatches
//     and totalDispatchesEarned (HANDOFF §8 updated).
//   - T6 "The Window Did Not Close" (o_event) promised an expiring-content
//     check but tested "3 daily completions in any game". It now fires when
//     an event-tagged task is completed for a game while one of that game's
//     critical events is in its final 3 days (eventTaskInWindow()).
//   - T7 The legacy streak date format (Date.toDateString) is read and
//     rewritten as a local ISO day.
//   - T8 STREAK STARTS FRESH (Operator decision). The old count and best
//     streak were built from app opens, so migrateV522() clears the streak
//     key and zeroes currentStreak/longestStreak ONCE (flag _v522StreakReset).
//     Achievements already unlocked stay unlocked.
//   - T9 v_tacet is now six consecutive WW weeks with the Tacet Discord
//     weekly done (was: one tick). updateLT() owns lt.tacetRun
//     { week: wk('ww'), run }. Renamed — see achievements.js.
// Changes from v5.20 — "Field-ready" release (Nov 2026 audit D1–D9):
//   - D1 EVENTS PANEL. CONFIG.events was only read by buildTodayPanel(),
//     and only for critical rows ≤3 days out — standard events never
//     rendered anywhere. buildEvents() lists every live event above the
//     game cards: critical pinned, then soonest; 3 standard rows visible,
//     the rest behind "+N more"; tap a row for desc + currency note.
//   - D5 Endgame Alerts render inside the Today panel ("Next resets") and
//     skip cycles already shown as a Today priority line. Collapsed cards
//     show a one-line summary (cardSummary / refreshCardSummary).
//   - D4 Tab bar: short labels (Track / Plan / Pulls / Record) in a fixed
//     bottom bar ≤700px; updateDispatchBar() keeps the label spans when
//     it adds the badge; switchView() sets aria-selected and scrolls to top.
//   - D8 Task/cycle rows are role=checkbox with aria-checked kept in sync;
//     card headers role=button + aria-expanded; Enter/Space activates
//     them; urgency carries a ⚠ marker, not just red.
//   - D2/D3/D6/D7/D9 are CSS / index.html / games.js only (44px rows,
//     11px/10px type floor, throttled starfield, self-hosted fonts,
//     WEEK_PLAN colours as CSS variables).
// Changes from v5.19 — "Integrity" release (Nov 2026 system audit, F1–F9):
//   - F1 DATES READ ONE DAY EARLY WEST OF UTC. `new Date('2026-11-13')`
//     parses as UTC midnight = 18:00 Nov 12 in US Central; setHours(0)
//     then snapped it to Nov 12. Every countdown, "Ends" label, freshness
//     check and getCy() expiry ran a day early for the Operator. All
//     config dates now go through parseDay()/daysUntil(), which build a
//     LOCAL calendar date. Clear dates and dismissals stamp localISO().
//   - F2 OLD CYCLE CLEARS RESURRECTED AFTER A DATA UPDATE. getCy() only
//     tested clearDate <= ends && today <= ends, so a clear from the
//     previous cycle came back once config.js rolled `ends` forward. A
//     clear now stores the `ends` it was made against and only counts while
//     that still equals the configured `ends`. Legacy entries are stamped
//     once by migrateV520() using the old rule, so nothing visibly changes
//     on upgrade. Rows whose date has passed (config not yet rolled) are
//     shown as "Awaiting data" and can't be cleared into a dead cycle.
//   - F3 LIFETIME STATS INFLATED ON UNTICK/RETICK. recordCycleClear() now
//     latches per cycle identity (lt._cyCounted); updateLT() counts each
//     task once per bucket via lt._ltSeenTasks instead of a week-level
//     delta. Same single owners as before (HANDOFF §8).
//   - F4 CZN Sortie (weekly cycle) used the Monday week instead of CZN's
//     Sunday 18:00 UTC week. Weekly cycles now key on wk(<owning game>).
//   - F5 "Reset this week" now clears every game's current week AND today's
//     dailies (Operator decision, Nov 12), not just the Monday bucket.
//   - F7 ld() is cached in memory and invalidated on write / cross-tab
//     storage events, so a tap no longer JSON.parses the whole store once
//     per task row. Day/week buckets older than 70 days are pruned at init,
//     after the week-rollover summary has read the week that ended.
//   - F8 Card collapse preferences moved out of the week bucket (where they
//     reset every Monday) into their own key COLK, included in backups.
//   - F9 Expired event rows now trip the freshness banner like cycles do.
//   - Notes autosave debounced (HANDOFF §20): updateLT() no longer runs a
//     full sweep on every keystroke. Unused ws()/ds()/zzzEndgameDone()/
//     getDailyCompletionCount() removed.
// Changes from v5.18:
//   - FRESHNESS BANNER UNDER-REPORTED EXPIRED CYCLES. checkFreshness()
//     built the stale message from cf.warnings.find(...), i.e. the FIRST
//     expired cycle only, and the "(+N more)" suffix was gated on !stale so
//     it appeared exclusively in the WARN state. In the STALE state — the
//     one that actually requires action — every expired row after the first
//     was silently dropped. On 2026-08-04 the banner read "HSR Pure Fiction
//     date expired" while WW Whimpering Wastes and ZZZ Deadly Assault were
//     also expired; the Jul 31 Deadly Assault roll went unnoticed for 5 days
//     as a direct result. The stale banner now names every expired cycle and
//     leads with the count, so the number survives wrapping on a 380px
//     viewport. Detection was always correct — only the reporting was lossy.
// Changes from v5.17:
//   - getv() WEEKLY READS WERE BROKEN FOR CZN. setv() resolves the storage
//     key per game (wk(gid)/dk(gid)), but getv()'s weekly branch read out
//     of the caller's `s` — which is always the generic wsFull() bag. CZN's
//     week is Sunday-18:00-anchored, so its weeklies live under 'WCZN…' and
//     were never in that bag: every CZN weekly read returned false. getv()
//     is now the exact inverse of setv() and resolves the key itself.
//     Introduced when the CZN Sunday anchor was added (commit 9909c70);
//     getv() predates it and was never updated. Observed effects, all now
//     fixed: CZN weekly checkboxes rendered unticked after any reload while
//     storage still held them; the CZN card's own % disagreed with
//     gamePct(); CZN weeklies could not be UN-ticked (togT read cur=false
//     every time and so always wrote true); the d_tower dispatch could
//     never fire; and CZN Guild Office (200 Crystals) never counted toward
//     weekly earned currency.
//     getv() also takes an optional pre-parsed store so buildCard() does
//     not JSON.parse the whole state once per task row.
//   - DISPATCH LATCH NEVER RESET. unlockedDispatches was a flat map in
//     lifetime state that nothing ever cleared, but DISPATCHES are weekly
//     commendations. Each one could therefore be earned exactly once EVER:
//     totalDispatchesEarned capped at DISPATCHES.length permanently and the
//     toasts went silent after the first few weeks. Now scoped to a week
//     key and reset on rollover. The old flat shape is discarded on first
//     run; the accumulated total is kept as the opening balance.
//   - checkWeekRollover() completion % rewritten. It read weeklies from
//     a[prev] (the GENERIC key, so CZN's 10 weekly tasks — half the total —
//     sat in the denominator and could never be found) and scanned EVERY
//     'D' key ever stored rather than the 7 belonging to the week that
//     ended. The two errors pull opposite ways, so the same quality of week
//     reported a different number purely as a function of how long the app
//     had been installed: a perfect week scored 93% at week 1, an entirely
//     empty week scored 98% at week 52. totalPerfectWeeks under-fired early
//     and then falsely over-fired. New prevWeekKeys() helper resolves the
//     correct per-game week bucket and exactly 7 daily keys; the
//     denominator is now fixed at 139 regardless of history depth.
//     prevDisp now reads the (week-scoped) dispatch latch instead of
//     recomputing day-scoped predicates against today's state.
// Changes from v5.16:
//   - applyImport(): the format guard was `payload._format > BACKUP_FORMAT`,
//     which evaluates `undefined > 1` as false — a backup file missing
//     _format entirely passed validation and restored. Now requires a
//     number. Found by round-trip testing the shipped functions, 2026-07-26.
//   - exportBackup(): the filename stamp used toISOString(), i.e. UTC.
//     The Operator is US Central, so any export after 19:00 local was
//     stamped with the next day's date. Now stamps the LOCAL date, matching
//     how dk()/wk() treat dates everywhere else. The _exported field stays
//     UTC ISO — that one is correct as an absolute timestamp.
// ═══════════════════════════════════════════════════════════

// ── STORAGE KEYS ──
const SK      = 'nexus_v53';
const LTK     = 'nexus_v53_lt';
const NK      = 'nexus_v53_n';
const CNK     = 'nexus_v53_cn';
const QNK     = 'nexus_v53_qn';
const STRK    = 'nexus_v53_str';
const PREVWK  = 'nexus_v53_pw';
const CURK    = 'nexus_v53_cur';
const PITYK   = 'nexus_v53_pity';
const GUARK   = 'nexus_v53_guar';
const FDK     = 'nexus_v53_fd';
const BAKK    = 'nexus_v53_bak';   // v5.16: last backup timestamp
const COLK    = 'nexus_v53_col';   // v5.20: card collapse prefs { gid: bool }

// ── LOCAL DATE HELPERS (v5.20) ──
// Config dates are calendar days ('YYYY-MM-DD'), not instants. JS parses a
// bare ISO date as UTC midnight, which in any timezone west of UTC is the
// PREVIOUS local day — the F1 off-by-one. Everything that reads `ends`,
// `unlocks`, `lastVerified` or a stored day string must go through these.
function parseDay(s) {
  if (typeof s !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}
function todayLocal() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
function localISO(d = new Date()) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
// Whole days from today to a config date: 0 = today, -1 = yesterday,
// null = not a date. Math.round absorbs DST's 23/25-hour days.
function daysUntil(s) {
  const end = parseDay(s);
  return end ? Math.round((end - todayLocal()) / 86400000) : null;
}

// ── WEEK KEY ──
function wk(gameId) {
  const now = new Date();

  if (gameId === 'czn') {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 18, 0, 0));
    const dayOfWeek = d.getUTCDay();
    const daysSinceSunday = dayOfWeek === 0 ? 0 : dayOfWeek;
    d.setUTCDate(d.getUTCDate() - daysSinceSunday);
    const nowUtcSunday18 = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 18, 0, 0));
    nowUtcSunday18.setUTCDate(nowUtcSunday18.getUTCDate() - daysSinceSunday);
    if (now < nowUtcSunday18) {
      d.setUTCDate(d.getUTCDate() - 7);
    }
    return 'WCZN' + d.toISOString().slice(0, 10);
  }

  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const day = d.getUTCDay();
  d.setUTCDate(d.getUTCDate() + (day === 0 ? -6 : 1) - day);
  return 'W' + d.toISOString().slice(0, 10);
}

// ── DAILY KEY ──
function dk(gameId) {
  const rt = CONFIG.resetTimes[gameId];
  if (!rt || rt.dailyUTC === null) return wk('czn');

  const now = new Date();
  const utcHour = now.getUTCHours();
  const utcDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  if (utcHour < rt.dailyUTC) {
    utcDate.setUTCDate(utcDate.getUTCDate() - 1);
  }

  return 'D' + utcDate.toISOString().slice(0, 10) + '-' + gameId;
}

// ── STATE HELPERS ──
// v5.20 (F7): the main store is parsed once and held in memory. Every
// ld() returns the SAME object; sv() writes it through and keeps it. A
// caller that mutates without saving only touches memory (the existing
// pattern of adding an empty bucket is harmless). The cache is dropped when
// another tab writes the key, and applyImport() reloads the page anyway.
let _store = null;
const ld  = () => {
  if (_store) return _store;
  try { _store = JSON.parse(localStorage.getItem(SK) || '{}'); } catch { _store = {}; }
  return _store;
};
const sv  = a  => { _store = a; try { localStorage.setItem(SK, JSON.stringify(a)); } catch {} };
window.addEventListener('storage', e => { if (e.key === SK || e.key === null) _store = null; });

const wsFull = () => {
  const a = ld(); const w = wk();
  if (!a[w]) a[w] = {};
  return a[w];
};

const getLT  = () => { try { return JSON.parse(localStorage.getItem(LTK) || '{}'); } catch { return {}; } };
const saveLT = o => { try { localStorage.setItem(LTK, JSON.stringify(o)); } catch {} };
const getCur  = () => { try { return JSON.parse(localStorage.getItem(CURK) || '{}'); } catch { return {}; } };
const saveCur = o => { try { localStorage.setItem(CURK, JSON.stringify(o)); } catch {} };
const getPity  = () => { try { return JSON.parse(localStorage.getItem(PITYK) || '{}'); } catch { return {}; } };
const savePity = o => { try { localStorage.setItem(PITYK, JSON.stringify(o)); } catch {} };
const getGuar  = () => { try { return JSON.parse(localStorage.getItem(GUARK) || '{}'); } catch { return {}; } };
const saveGuar = o => { try { localStorage.setItem(GUARK, JSON.stringify(o)); } catch {} };

function setv(gid, type, idx, val) {
  const a = ld();
  const key = type === 'daily' ? dk(gid) : wk(gid);
  if (!a[key]) a[key] = {};
  if (!a[key][gid]) a[key][gid] = {};
  if (!a[key][gid][type]) a[key][gid][type] = {};
  a[key][gid][type][idx] = val;
  sv(a);
}

// getv() is the exact INVERSE of setv(): it must resolve the storage key
// the same way, per game. Weekly state is keyed PER GAME because CZN's week
// is Sunday-18:00-anchored while every other game is Monday-anchored — CZN
// weeklies live under wk('czn') ('WCZN…') and are NOT in the generic
// wsFull() bag. This function used to read weekly state out of the caller's
// `s`, which for CZN was always the wrong bucket: every CZN weekly read
// returned false. See v5.18 notes in the header.
//
// `s` is retained for call-site compatibility but is no longer consulted.
// Correctness must not depend on which week bag a caller happens to pass.
// `all` is an optional pre-parsed store for hot loops (buildCard) so a full
// render doesn't JSON.parse the whole store once per task.
function getv(s, gid, type, idx, all) {
  const a   = all || ld();
  const key = type === 'daily' ? dk(gid) : wk(gid);
  return !!(a[key]?.[gid]?.[type]?.[idx]);
}

// ── CYCLE IDENTITY (v5.20) ──
// A cycle instance is identified by what config says about it NOW: its
// `ends` date for date/patch/permanent cycles, or the owning game's week
// key for weekly cycles (F4: CZN's week is Sunday-18:00-anchored). A clear
// belongs to exactly one instance; when config rolls `ends` forward, the
// old clear no longer matches and drops off (F2).
function cycleGame(k) {
  const g = GAMES.find(g => g.endgameModes.some(m => m.cycleKey === k));
  return g ? g.id : undefined;
}
function cycleIdentity(k) {
  const c = CONFIG.cycles[k];
  if (!c) return null;
  return c.type === 'weekly' ? wk(cycleGame(k)) : String(c.ends);
}
// A dated cycle whose end date has passed but config hasn't rolled yet:
// the in-game cycle is over, so there is nothing valid to clear.
function isCycleExpired(k) {
  const c = CONFIG.cycles[k];
  if (!c || c.type === 'weekly') return false;
  const d = daysUntil(c.ends);
  return d !== null && d < 0;
}

function setCy(k, val) {
  const a = ld();
  a['CY_' + k] = { cleared: val, ends: CONFIG.cycles[k]?.ends, date: localISO() };
  sv(a);
}
function getCy(k) {
  const e = ld()['CY_' + k];
  if (!e?.cleared) return false;
  const c = CONFIG.cycles[k];
  if (!c) return false;
  if (c.type === 'weekly') return e.weekKey === wk(cycleGame(k));
  return e.ends === c.ends && !isCycleExpired(k);
}
function setCyWeekly(k, val) {
  const a = ld();
  a['CY_' + k] = { cleared: val, weekKey: wk(cycleGame(k)), date: localISO() };
  sv(a);
}

// ── STREAK (v5.22, T1) ──
// A streak day is a LOCAL calendar day on which the Operator completed
// something: a task ticked on, or a cycle cleared. Opening the app is not
// activity. recordActivity() is the ONLY writer of STRK (HANDOFF §8) and is
// called from the four completion entry points only when something turns ON.
function readStreak() {
  let s;
  try { s = JSON.parse(localStorage.getItem(STRK) || '{}'); } catch { s = {}; }
  s.count = s.count || 0;
  s.last  = s.last  || '';
  // Pre-v5.22 stored Date.toDateString() ("Mon Nov 30 2026"); normalise.
  if (s.last && !/^\d{4}-\d{2}-\d{2}$/.test(s.last)) {
    const d = new Date(s.last);
    s.last = isNaN(d) ? '' : localISO(d);
  }
  return s;
}
function yesterdayISO() { const y = new Date(); y.setDate(y.getDate() - 1); return localISO(y); }
function recordActivity() {
  const s = readStreak();
  const today = localISO();
  if (s.last === today) return s.count;
  // v5.25: a streak kept alive in its final 2 hours (the red alert) is a
  // save. recordActivity() owns lt.streakSaves (HANDOFF §8).
  const mid = new Date(); mid.setHours(24, 0, 0, 0);
  if (s.last === yesterdayISO() && s.count > 0 && (mid - new Date()) < 2 * 3600000) {
    const lt = getLT(); lt.streakSaves = (lt.streakSaves || 0) + 1; saveLT(lt);
  }
  s.count = s.last === yesterdayISO() ? s.count + 1 : 1;
  s.last  = today;
  try { localStorage.setItem(STRK, JSON.stringify(s)); } catch {}
  return s.count;
}
// ── LEDGER CLAIMS (v5.25) ──
// Missable currency the Operator marks as claimed. Ledger rows come from
// CONFIG.events that carry a claim (currency.pulls / currency.amount > 0,
// or claim: true) plus today's paid dailies (claiming one ticks the daily —
// the task state stays the single source of truth for dailies).
// Store: CLMK = { [eventId]: { claimed, date, g, ends, pulls } }.
// Owner: toggleClaim(). Lifetime: recordClaim() owns ledgerClaims,
// claimPullsBanked and the _claimCounted latch (HANDOFF §8).
const CLMK = 'nexus_v53_claims';
const getClaims  = () => { try { return JSON.parse(localStorage.getItem(CLMK) || '{}'); } catch { return {}; } };
const saveClaims = o => { try { localStorage.setItem(CLMK, JSON.stringify(o)); } catch {} };
function eventPulls(e) {
  const c = e.currency || {};
  if (c.pulls) return c.pulls;
  const per = CONFIG.pulls?.[e.game]?.perPull || 160;
  return c.amount ? c.amount / per : 0;
}
function isLedgerEvent(e) { const c = e.currency || {}; return !!(c.pulls > 0 || c.amount > 0 || e.claim === true); }
function ledgerEvents() {
  return (CONFIG.events || []).filter(isLedgerEvent).map(e => ({ ...e, d: daysUntil(e.ends), pulls: eventPulls(e) }))
    .filter(e => e.d !== null && e.d >= 0);
}
function recordClaim(id, pulls) {
  const lt = getLT();
  if (!lt._claimCounted) lt._claimCounted = {};
  if (lt._claimCounted[id]) return;
  lt._claimCounted[id] = 1;
  lt.ledgerClaims = (lt.ledgerClaims || 0) + 1;
  lt.claimPullsBanked = (lt.claimPullsBanked || 0) + (pulls || 0);
  saveLT(lt);
}
function toggleClaim(id) {
  const e = (CONFIG.events || []).find(x => x.id === id);
  if (!e) return;
  const cl = getClaims();
  const now = !cl[id]?.claimed;
  cl[id] = { claimed: now, date: localISO(), g: e.game, ends: e.ends, pulls: eventPulls(e) };
  saveClaims(cl);
  if (now) { recordClaim(id, eventPulls(e)); recordActivity(); }
  buildLedger(); updateGlobals(); checkAllAchievements(); updateLT();
  if (document.getElementById('view-currency')?.classList.contains('active')) buildCurrencySection();
}
// Lifetime pulls' worth banked: ledger claims + currency from paid tasks.
function pullsBanked(lt) {
  lt = lt || getLT();
  const dc = lt.dailyCurrencyBanked || {};
  const fromTasks = Object.keys(dc).reduce((n, g) => n + (dc[g] || 0) / (CONFIG.pulls?.[g]?.perPull || 160), 0);
  return (lt.claimPullsBanked || 0) + fromTasks;
}
// Unclaimed pulls' worth for one game (or all): live ledger events + today's
// unticked paid dailies.
function ledgerUnclaimed(gid) {
  const cl = getClaims(), all = ld();
  let pulls = 0; const extras = [];
  ledgerEvents().filter(e => !gid || e.game === gid).forEach(e => {
    if (cl[e.id]?.claimed) return;
    pulls += e.pulls; if (e.currency?.extra) extras.push(e.currency.extra);
  });
  GAMES.filter(g => !gid || g.id === gid).forEach(g => g.daily.forEach((t, i) => {
    if (t.jade && !getv(null, g.id, 'daily', i, all)) pulls += t.jade / (CONFIG.pulls?.[g.id]?.perPull || 160);
  }));
  return { pulls, extras };
}
// o_table: every ledger event closing in the current week is claimed.
function ledgerWeekClean() {
  const from = weekAnchorISO(); const toD = parseDay(from); toD.setDate(toD.getDate() + 6); const to = localISO(toD);
  const cl = getClaims();
  const items = (CONFIG.events || []).filter(isLedgerEvent).filter(e => e.ends >= from && e.ends <= to);
  return items.length > 0 && items.every(e => cl[e.id]?.claimed);
}
// o_tide: Tower of Adversity cleared within 3 days of its reset. The start
// is DERIVED from the fixed 28-day cadence (ends - 28 days).
function toaEarlyClear() {
  if (!getCy('ww_toa')) return false;
  const e = ld().CY_ww_toa, end = parseDay(CONFIG.cycles.ww_toa?.ends), clr = parseDay(e?.date);
  if (!end || !clr) return false;
  const start = new Date(end); start.setDate(start.getDate() - 28);
  return Math.round((clr - start) / 86400000) <= 3;
}

// Previous Monday-anchored week key: 'W2026-11-30' -> 'W2026-11-23'.
function prevWeekKey(key) {
  const d = new Date(key.slice(1) + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - 7);
  return 'W' + d.toISOString().slice(0, 10);
}
function tacetIdx() {
  return GAMES.find(g => g.id === 'ww').weekly.findIndex(t => /tacet/i.test(t.t));
}
// Live value: a streak whose last active day is before yesterday is broken.
function getStreak() {
  const s = readStreak();
  return (s.last === localISO() || s.last === yesterdayISO()) ? s.count : 0;
}

// ── COMPUTED HELPERS ──
function totalDone(s) {
  const a = ld();
  let d = 0;
  GAMES.forEach(g => {
    const wKey = wk(g.id);
    g.daily.forEach((_,i)  => { if (getv(s, g.id, 'daily', i)) d++; });
    g.weekly.forEach((_,i) => { if (!!(a[wKey]?.[g.id]?.weekly?.[i])) d++; });
  });
  return d;
}
function allDaily(gid, s) {
  return GAMES.find(g => g.id === gid).daily.every((_,i) => getv(s, gid, 'daily', i));
}
function spiralFull(s) { return [0,1,2,3,4].every(i => getv(s, 'czn', 'weekly', i)); }

function hsrEndgameDone() {
  return getCy('hsr_moc') && getCy('hsr_pf') && getCy('hsr_as') && getCy('hsr_aa');
}
function wwEndgameDone() {
  return getCy('ww_toa') && getCy('ww_ww') && getCy('ww_em') && getCy('ww_tg');
}

function allMats(s) {
  const a = ld();
  let t = 0, d = 0;
  GAMES.forEach(g => {
    const wKey = wk(g.id);
    [...g.daily, ...g.weekly].forEach((tk, i) => {
      if (tk.tag === 'mat') {
        t++;
        const isDaily = i < g.daily.length;
        const idx     = isDaily ? i : i - g.daily.length;
        if (isDaily) {
          if (getv(s, g.id, 'daily', idx)) d++;
        } else {
          if (!!(a[wKey]?.[g.id]?.weekly?.[idx])) d++;
        }
      }
    });
  });
  return t > 0 && d >= t;
}
function gPct(s) {
  const a = ld();
  let t = 0, d = 0;
  GAMES.forEach(g => {
    const wKey = wk(g.id);
    g.daily.forEach((_,i)  => { t++; if (getv(s,g.id,'daily',i)) d++; });
    g.weekly.forEach((_,i) => { t++; if (!!(a[wKey]?.[g.id]?.weekly?.[i])) d++; });
  });
  return t > 0 ? Math.round(d / t * 100) : 0;
}
function gamePct(g, s) {
  const a = ld();
  const wKey = wk(g.id);
  let t = g.daily.length + g.weekly.length, d = 0;
  g.daily.forEach((_,i)  => { if (getv(s,g.id,'daily',i)) d++; });
  g.weekly.forEach((_,i) => { if (!!(a[wKey]?.[g.id]?.weekly?.[i])) d++; });
  return t > 0 ? Math.round(d / t * 100) : 0;
}
function cyclesDone() {
  let d = 0;
  GAMES.forEach(g => g.endgameModes.forEach(m => { if (getCy(m.cycleKey)) d++; }));
  return d;
}
// v5.22 (T3): cycle clears STAMPED in the current (Monday-anchored) week and
// still valid. getCy() alone counted clears from any earlier week.
function weekAnchorISO() { return wk().slice(1); }
function cyclesClearedThisWeek() {
  const a = ld(), from = weekAnchorISO();
  let d = 0;
  GAMES.forEach(g => g.endgameModes.forEach(m => {
    const e = a['CY_' + m.cycleKey];
    if (getCy(m.cycleKey) && e?.date && e.date >= from) d++;
  }));
  return d;
}
// v5.22 (T2): dispatches EARNED this week, from the week-scoped latch that
// checkDispatches() owns. Never re-evaluate the predicates for a count —
// they describe this moment, not the week.
function earnedDispatchIds(lt) {
  const ud = (lt || getLT()).unlockedDispatches;
  return (ud && ud.week === wk() && ud.ids) ? ud.ids : {};
}
function dispatchesDone(s, lt) {
  return Object.keys(earnedDispatchIds(lt)).length;
}
// v5.22 (T6): an event-tagged task completed for a game while one of that
// game's critical events is in its final 3 days (0–3 days left).
function eventTaskInWindow() {
  return GAMES.some(g => {
    const closing = (CONFIG.events || []).some(e => {
      if (e.game !== g.id || e.tier !== 'critical') return false;
      const d = daysUntil(e.ends);
      return d !== null && d >= 0 && d <= 3;
    });
    if (!closing) return false;
    return g.daily.some((t, i)  => t.tag === 'event' && getv(null, g.id, 'daily', i))
        || g.weekly.some((t, i) => t.tag === 'event' && getv(null, g.id, 'weekly', i));
  });
}
function checkDispatch(d, s, lt) {
  switch (d.id) {
    case 'd_first':   return totalDone(s) >= 1;
    case 'd_czn':     return allDaily('czn', s);
    case 'd_ww':      return allDaily('ww', s);
    case 'd_hsr':     return allDaily('hsr', s);
    case 'd_zzz':     return allDaily('zzz', s);
    case 'd_tower':   return spiralFull(s);
    case 'd_mats':    return allMats(s);
    case 'd_cycles':  return cyclesClearedThisWeek() >= 3;
    case 'd_75':      return gPct(s) >= 75;
    case 'd_perfect': return gPct(s) >= 100;
    default: return false;
  }
}

// ── CYCLE DATE HELPERS ──
function daysUntilCycleEnds(cycleKey) {
  const c = CONFIG.cycles[cycleKey];
  if (!c || c.ends === 'weekly') return null;
  return daysUntil(c.ends);
}
function isCycleUnlocked(cycleKey) {
  const c = CONFIG.cycles[cycleKey];
  if (!c?.unlocks) return true;
  const d = daysUntil(c.unlocks);
  return d === null || d <= 0;
}
// Open = unlocked AND not past its end date. Planners, alerts and session
// mode only offer open cycles; an expired row is the freshness banner's job.
function isCycleOpen(cycleKey) {
  return isCycleUnlocked(cycleKey) && !isCycleExpired(cycleKey);
}
function cycleResetLabel(cycleKey) {
  const d = daysUntilCycleEnds(cycleKey);
  if (d === null) return 'Weekly';
  if (d < 0)     return 'Awaiting data';
  if (d === 0)   return 'Resets TODAY';
  return d + 'd left';
}

// ── CYCLE FRESHNESS CHECK ──
function checkCycleFreshness() {
  const warnings = [];
  let soonest = null;

  if (CONFIG.lastVerified) {
    const since = daysUntil(CONFIG.lastVerified);
    const daysSince = since === null ? 0 : -since;
    if (daysSince > 14) {
      warnings.push(`Data last verified ${daysSince}d ago — review recommended`);
    }
  }

  // v5.20 (F9): an event row past its end date is as stale as a cycle row —
  // it keeps showing (or silently stops showing) data that is no longer true.
  CONFIG.events.forEach(e => {
    const days = daysUntil(e.ends);
    if (days !== null && days < 0) {
      const g = GAMES.find(x => x.id === e.game);
      warnings.push(`${g ? g.short : e.game.toUpperCase()} ${e.name} date expired — update config`);
    }
  });

  Object.entries(CONFIG.cycles).forEach(([key, cycle]) => {
    if (cycle.type !== 'date') return;
    const days = daysUntil(cycle.ends);
    if (days === null) return;

    if (days < 0) {
      const game = GAMES.find(g => g.endgameModes.some(m => m.cycleKey === key));
      const gameLabel = game ? game.short : key.split('_')[0].toUpperCase();
      warnings.push(`${gameLabel} ${cycle.label} date expired — update config`);
    } else if (days <= 7) {
      const game = GAMES.find(g => g.endgameModes.some(m => m.cycleKey === key));
      const gameLabel = game ? game.short : key.split('_')[0].toUpperCase();
      const msg = days === 0
        ? `${gameLabel} ${cycle.label} resets TODAY`
        : `${gameLabel} ${cycle.label} resets in ${days}d`;
      warnings.push(msg);
      if (!soonest || days < soonest.days) {
        soonest = { label: msg, days };
      }
    }
  });

  const hasExpired = warnings.some(w => w.includes('expired'));
  return { stale: hasExpired, warnings, soonest };
}

// ── FRESHNESS DISMISS ──
function dismissFreshBanner() {
  const today = todayLocal();
  let soonestDate = null;

  const consider = s => {
    const days = daysUntil(s);
    if (days !== null && days >= 0 && days <= 7) {
      const end = parseDay(s);
      if (!soonestDate || end < soonestDate) soonestDate = end;
    }
  };
  Object.values(CONFIG.cycles).forEach(cycle => { if (cycle.type === 'date') consider(cycle.ends); });
  CONFIG.patches.forEach(p => consider(p.ends));

  // Re-alert the day before the soonest reset, else tomorrow. Local dates.
  const reAlert = soonestDate ? new Date(soonestDate) : new Date(today);
  reAlert.setDate(reAlert.getDate() + (soonestDate ? -1 : 1));
  const dismissedUntil = localISO(reAlert);

  try { localStorage.setItem(FDK, JSON.stringify({ dismissedUntil })); } catch {}
  document.getElementById('freshBanner').className = 'fresh-banner';
  const fDot = document.getElementById('fstatDot');
  const fMsg = document.getElementById('fstatMsg');
  if (fDot) fDot.style.background = 'var(--ok)';
  if (fMsg) fMsg.textContent = 'Data current · ' + CONFIG.lastVerified;
}

// ── FRESHNESS CHECK ──
function checkFreshness() {
  let stale = false, warn = false, msg = '';
  let soonestDiff = Infinity; let soonestPatch = null;

  CONFIG.patches.forEach(p => {
    const diff = daysUntil(p.ends);
    if (diff === null) return;
    if (diff < 0) { stale = true; msg = `${p.game.toUpperCase()} v${p.version} data may be outdated`; }
    else if (diff <= 7 && diff < soonestDiff) { soonestDiff = diff; soonestPatch = p; }
  });

  const cf = checkCycleFreshness();
  const expired = cf.warnings.filter(w => w.includes('expired'));
  if (!stale && cf.stale) {
    stale = true;
    // v5.19: this used to be `expired[0]` — the FIRST expired row and
    // nothing else. The `(+N more)` suffix below was gated on `!stale`, so
    // it only ever appeared in the WARN state; in the STALE state, which is
    // the one that actually needs action, every expired row after the first
    // was silently dropped. On 2026-08-04 the banner read "HSR Pure Fiction
    // date expired" while WW Whimpering Wastes and ZZZ Deadly Assault were
    // also expired and unreported. Now names all of them.
    msg = expired.length
      ? (expired.length > 1 ? expired.length + ' cycles expired — ' : 'Cycle expired — ') +
        expired.map(w => w.replace(' date expired — update config', '')).join(' · ')
      : 'Cycle data may be outdated';
  }

  if (!stale && soonestPatch) { warn = true; msg = `${soonestPatch.game.toUpperCase()} patch ends in ${soonestDiff}d`; }
  if (!stale && !warn && cf.soonest) { warn = true; msg = cf.soonest.label; }
  if (!stale && warn && cf.warnings.length > 1) msg += ` (+${cf.warnings.length - 1} more)`;

  const banner = document.getElementById('freshBanner');
  const fDot   = document.getElementById('fstatDot');
  const fMsg   = document.getElementById('fstatMsg');
  const dismissBtn = document.getElementById('freshDismiss');

  if (stale) {
    banner.className = 'fresh-banner show stale';
    document.getElementById('freshMsg').textContent = msg + ' — request a data update.';
    if (dismissBtn) dismissBtn.style.display = 'none';
    if (fDot) fDot.style.background = 'var(--danger)';
    if (fMsg) fMsg.textContent = 'Data stale';
  } else if (warn) {
    let dismissed = false;
    try {
      const fd = JSON.parse(localStorage.getItem(FDK) || '{}');
      if (fd.dismissedUntil) {
        const left = daysUntil(fd.dismissedUntil);
        dismissed = left !== null && left > 0;
      }
    } catch {}

    if (dismissed) {
      banner.className = 'fresh-banner';
      if (fDot) fDot.style.background = 'var(--ok)';
      if (fMsg) fMsg.textContent = 'Data current · ' + CONFIG.lastVerified;
    } else {
      const isDayBefore = cf.soonest?.days === 1 || soonestDiff === 1;
      banner.className = 'fresh-banner show';
      document.getElementById('freshMsg').textContent = msg + (isDayBefore ? ' — update needed before next reset.' : ' — verify dates before next session.');
      if (dismissBtn) dismissBtn.style.display = isDayBefore ? 'none' : 'flex';
      if (fDot) fDot.style.background = 'var(--warn)';
      if (fMsg) fMsg.textContent = isDayBefore ? 'Update needed' : 'Check recommended';
    }
  } else {
    banner.className = 'fresh-banner';
    if (dismissBtn) dismissBtn.style.display = 'none';
    if (fDot) fDot.style.background = 'var(--ok)';
    if (fMsg) fMsg.textContent = 'Data current · ' + CONFIG.lastVerified;
  }
}

// ── SESSION LOAD LABEL HELPER (shared by buildTodayPanel + buildFeaturedDay) ──
function getSessionLoadLabel() {
  const s = wsFull();
  const CYCLE_MINS = 30;
  let totalMins = 0;

  GAMES.forEach(g => {
    g.endgameModes.forEach(m => {
      if (getCy(m.cycleKey) || !isCycleOpen(m.cycleKey)) return;
      const d = daysUntilCycleEnds(m.cycleKey);
      if (d !== null && d <= 2) totalMins += CYCLE_MINS;
    });

    const undoneDailies = g.daily.filter((_, i) => !getv(s, g.id, 'daily', i));
    if (undoneDailies.length > 0) {
      totalMins += Math.round(g.dailyLoad * 60 * (undoneDailies.length / g.daily.length));
    }

    g.endgameModes.forEach(m => {
      if (getCy(m.cycleKey) || !isCycleOpen(m.cycleKey)) return;
      const d = daysUntilCycleEnds(m.cycleKey);
      const isUrgent = d !== null && d <= 2;
      if (isUrgent) return;
      if (d === null || d <= 14) totalMins += CYCLE_MINS;
    });
  });

  const loadClass = totalMins > 90 ? 'heavy' : totalMins > 45 ? 'medium' : 'light';
  const budgetLabel = totalMins === 0
    ? 'All clear'
    : totalMins < 60
      ? `~${totalMins}m`
      : `~${Math.floor(totalMins / 60)}h ${totalMins % 60 > 0 ? (totalMins % 60) + 'm' : ''}`.trim();

  return { loadClass, budgetLabel, totalMins };
}

// ── TODAY PANEL ──
function buildTodayPanel() {
  const s     = wsFull();
  const today = new Date();
  const items = [];
  CONFIG.events.filter(e => e.tier === 'critical').forEach(e => {
    const diff = daysUntil(e.ends);
    if (diff !== null && diff >= 0 && diff <= 3) {
      const g = GAMES.find(x => x.id === e.game);
      items.push({ p:1, game: g?.short || e.game.toUpperCase(), text: e.name, meta: diff === 0 ? '⚠ Ends today' : `⚠ ${diff}d left`, color: `var(--${e.game})` });
    }
  });
  GAMES.forEach(g => {
    g.endgameModes.forEach(m => {
      if (!getCy(m.cycleKey) && isCycleOpen(m.cycleKey)) {
        const d = daysUntilCycleEnds(m.cycleKey);
        if (d !== null && d <= 1) {
          items.push({ p:2, game: g.short, text: m.name, meta: d <= 0 ? 'Resets TODAY' : 'Resets TOMORROW', color: `var(--${g.id})`, cycleKey: m.cycleKey });
        }
      }
    });
  });

  const dow   = today.getDay();
  const di    = dow === 0 ? 6 : dow - 1;
  const plan  = WEEK_PLAN[di];
  const { loadClass, budgetLabel } = getSessionLoadLabel();
  if (plan) items.push({ p:3, game: 'NEXUS', text: plan.focus, meta: `${budgetLabel} · ${loadClass} session`, color: 'var(--text-dim)' });

  const shown = items.slice(0, 3);
  // v5.21: Endgame Alerts below skip whatever is already a priority line.
  _todayCycleKeys = new Set(shown.filter(i => i.cycleKey).map(i => i.cycleKey));
  const d = today.toLocaleDateString('en-US', { weekday:'long', month:'short', day:'numeric' });
  let html = `<div class="today-panel"><div class="today-hdr"><div class="today-title">Today's Priority</div><div class="today-date">${d.toUpperCase()}</div></div><div class="today-items">`;
  if (!shown.length) {
    html += `<div class="today-empty">Open the planner tab to set today's focus.</div>`;
  } else {
    const labels = ['01 FIRST','02 THEN','03 IF TIME'];
    shown.forEach((item, i) => {
      html += `<div class="today-item p${item.p}">
        <span class="today-rank">${labels[i]}</span>
        <span class="today-game-tag" style="background:${item.color}22;color:${item.color}">${item.game}</span>
        <span class="today-text">${item.text}</span>
        <span class="today-meta">${item.meta}</span>
      </div>`;
    });
  }
  html += '</div>';
  // v5.25: the "Next resets" list (v5.21 D5) is gone — the threat horizon
  // strip above shows the same deadlines by day (Operator decision).
  html += '</div>';
  document.getElementById('todayPanel').innerHTML = html;
}

// ── DISPATCH BAR ──
// ═══ v5.24 — TOP OF THE TRACKER (B+ stage 2) ═══
// Operator panel (sortie ring + streak + next unlock), threat horizon
// (14-day deadline strip), "still on the table today", dispatch shelf.
// All read-only views over existing state: no new stored fields.

// ── Dispatch shelf (replaces the v5.21 dispatch bar) ──
let _dispSel = null;
function dispatchHint(d, all) {
  const m = /^d_(czn|ww|hsr|zzz)$/.exec(d.id);
  if (m) {
    const g = GAMES.find(x => x.id === m[1]);
    const left = g.daily.filter((_, i) => !getv(null, g.id, 'daily', i, all)).length;
    return left ? `${left} ${g.short} ${left === 1 ? 'daily' : 'dailies'} to go today` : '';
  }
  if (d.id === 'd_tower')  { const n = [0,1,2,3,4].filter(i => getv(null, 'czn', 'weekly', i, all)).length; return `${5 - n} attempts to go`; }
  if (d.id === 'd_cycles') { const n = cyclesClearedThisWeek(); return `${Math.max(0, 3 - n)} more this week`; }
  if (d.id === 'd_75' || d.id === 'd_perfect') return `${gPct()}% now`;
  return '';
}
function updateDispatchBar() {
  // v5.22 (T2): earned this week (latch), not "true right now".
  const ids   = earnedDispatchIds();
  const done  = DISPATCHES.filter(d => ids[d.id]).length;
  const total = DISPATCHES.length;
  const all   = ld();
  const shelf = document.getElementById('dispatchShelf');
  if (shelf) {
    // Default selection: the unearned dispatch closest to done.
    if (!_dispSel || !DISPATCHES.some(d => d.id === _dispSel)) {
      const near = DISPATCHES.filter(d => !ids[d.id] && /^d_(czn|ww|hsr|zzz)$/.test(d.id))
        .map(d => ({ d, left: GAMES.find(g => 'd_' + g.id === d.id).daily.filter((_, i) => !getv(null, d.id.slice(2), 'daily', i, all)).length }))
        .sort((a, b) => a.left - b.left)[0];
      _dispSel = (near || {}).d?.id || (DISPATCHES.find(d => !ids[d.id]) || DISPATCHES[0]).id;
    }
    const sel = DISPATCHES.find(d => d.id === _dispSel);
    const hint = ids[sel.id] ? 'Earned this week.' : dispatchHint(sel, all);
    shelf.innerHTML = `<div class="ds-hdr"><span class="ds-title">Dispatches this week</span><span class="ds-count">${done} / ${total}</span></div>
      <div class="ds-row" role="group" aria-label="Dispatches">${DISPATCHES.map(d =>
        `<button type="button" class="ds-hex${ids[d.id] ? ' on' : ''}${d.id === _dispSel ? ' sel' : ''}" aria-pressed="${d.id === _dispSel}" aria-label="${d.name}${ids[d.id] ? ', earned' : ''}" onclick="selectDispatch('${d.id}')"><i></i></button>`).join('')}</div>
      <div class="ds-sel"><div class="ds-name">${sel.name}</div><div class="ds-cond">${sel.condition}${hint ? ` — <span class="${ids[sel.id] ? 'ds-ok' : ''}">${hint}</span>` : ''}</div></div>`;
  }
  // v5.21: keep the long/short label spans (bottom tab bar on phones).
  const tab = document.getElementById('achTab');
  if (tab) {
    const lbl = `<span class="nt-long">Achievements</span><span class="nt-short">Record</span>`;
    if (done > 0 && done < total) tab.innerHTML = `${lbl} <span class="dispatch-badge">${done}</span>`;
    else if (done >= total)        tab.innerHTML = `${lbl} <span class="dispatch-badge" style="background:var(--ok)">✓</span>`;
    else                           tab.innerHTML = lbl;
  }
}
function selectDispatch(id) { _dispSel = id; updateDispatchBar(); }

// ── Next unlock: the locked achievement closest to done ──
// Only achievements with a countable target are listed; PHANTOM excluded.
const ACH_PROGRESS = {
  s_savedata: () => [cyclesDone(), 1],
  s_deploy:   lt => [dispatchesDone(null, lt), 5],
  o_perfect1: () => [gPct(), 100],
  o_streak7:  lt => [lt.currentStreak || 0, 7],
  o_theater:  () => [Math.max(...GAMES.map(g => gamePct(g))), 100],
  o_dual:     () => [GAMES.filter(g => gamePct(g) >= 75).length, 2],
  o_spiral:   () => [[0,1,2,3,4].filter(i => getv(null, 'czn', 'weekly', i)).length, 5],
  o_hsr4:     () => [['hsr_moc','hsr_pf','hsr_as','hsr_aa'].filter(getCy).length, 4],
  o_ww2:      () => [['ww_toa','ww_ww','ww_em','ww_tg'].filter(getCy).length, 4],
  v_streak30: lt => [lt.longestStreak || 0, 30],
  v_codex:    lt => [lt.totalPerfectWeeks || 0, 5],
  v_all4:     () => [GAMES.filter(g => gamePct(g) >= 75).length, 4],
  v_cycles25: lt => [lt.totalCycleClears || 0, 25],
  v_tacet:    lt => [lt.tacetRun?.run || 0, 6],
  v_memory:   lt => [lt.hsrLifetimeCycleClears || 0, 6],
  v_proxy:    () => [gamePct(GAMES.find(g => g.id === 'zzz')), 100],
  v_season:   lt => [dispatchesDone(null, lt), 10],
  o_clock:    lt => [lt.streakSaves || 0, 1],
  v_vault:    lt => [Math.floor(pullsBanked(lt)), 100],
  v_sweep:    lt => [lt.sweepRun?.day === localISO() || lt.sweepRun?.day === yesterdayISO() ? lt.sweepRun.run : 0, 14],
  v_patches:  lt => [lt.cleanPatchRun || 0, 3],
};
function nextUnlock(lt) {
  lt = lt || getLT();
  const ul = lt.unlockedAch || {};
  const order = { signal: 0, operative: 1, vanguard: 2 };
  const c = ACHIEVEMENTS
    .filter(a => !ul[a.id] && ACH_PROGRESS[a.id] && a.tier in order)
    .map(a => { let v = [0, 1]; try { v = ACH_PROGRESS[a.id](lt); } catch {} return { a, cur: Math.min(v[0], v[1]), target: v[1] }; })
    .filter(x => x.cur < x.target)
    .sort((x, y) => (y.cur / y.target) - (x.cur / x.target) || order[x.a.tier] - order[y.a.tier]);
  return c[0] || null;
}

// ── Operator panel: sortie ring (today's dailies per game), streak, next unlock ──
function streakStatus() {
  const st = readStreak();
  const today = localISO();
  const n = getStreak();
  if (st.last === today) return { cls: 'ok', text: `Streak secured for today` };
  const mid = new Date(); mid.setHours(24, 0, 0, 0);
  const mins = Math.max(0, Math.round((mid - new Date()) / 60000));
  const left = `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`;
  if (!n) return { cls: 'idle', text: `Clear anything today to start a streak` };
  return { cls: mins < 120 ? 'risk' : 'warn', text: `Streak holds until midnight — ${left} left` };
}
function buildOpsPanel() {
  const el = document.getElementById('opsPanel');
  if (!el) return;
  const all = ld();
  const C = 2 * Math.PI * 52, Q = C / 4, GAP = 7, SEG = Q - GAP;
  let sweepDone = 0, sweepTotal = 0;
  const arcs = GAMES.map((g, i) => {
    const d = g.daily.filter((_, k) => getv(null, g.id, 'daily', k, all)).length;
    sweepDone += d; sweepTotal += g.daily.length;
    const len = g.daily.length ? SEG * d / g.daily.length : 0;
    const off = -(i * Q + GAP / 2);
    const full = d === g.daily.length && d > 0;
    return `<circle cx="64" cy="64" r="52" class="or-bg" style="stroke:var(${g.accent})" stroke-dasharray="${SEG} ${C - SEG}" stroke-dashoffset="${off}"/>`
      + `<circle cx="64" cy="64" r="52" class="or-fg${full ? ' full' : ''}" style="stroke:var(${g.accent});color:var(${g.accent})" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${off}"/>`;
  }).join('');
  const streak = getStreak();
  const ss = streakStatus();
  const nu = nextUnlock();
  const TC = { signal: 'var(--signal)', operative: 'var(--operative)', vanguard: 'var(--vanguard)' };
  const nuHTML = nu ? `<div class="op-nu">
      <div class="op-nu-row"><span class="op-nu-name">${nu.a.name}</span><span class="op-nu-n" style="color:${TC[nu.a.tier]}">${nu.target === 100 ? nu.cur + '%' : nu.cur + '/' + nu.target}</span></div>
      <div class="op-nu-bar" style="--tc:${TC[nu.a.tier]}"><i style="width:${Math.round(nu.cur / nu.target * 100)}%"></i></div>
      <div class="op-nu-sub">${nu.a.tier[0].toUpperCase() + nu.a.tier.slice(1)} · next unlock</div></div>` : '';
  el.innerHTML = `<div class="op-ring" role="img" aria-label="Today's dailies ${sweepDone} of ${sweepTotal}. Streak ${streak} days.">
      <svg width="128" height="128" viewBox="0 0 128 128" aria-hidden="true"><g transform="rotate(-90 64 64)">${arcs}</g><circle cx="64" cy="64" r="38" fill="none" stroke="rgba(255,255,255,0.06)"/></svg>
      <div class="op-ring-c"><div class="op-streak">${streak}</div><div class="op-streak-l">day streak</div></div>
    </div>
    <div class="op-side">
      <div><div class="op-lbl">Today's sweep</div><div class="op-sweep">${sweepDone}<span> / ${sweepTotal} dailies</span></div><div class="op-week">Week ${gPct()}%</div></div>
      <div class="op-streak-status ${ss.cls}">${ss.text}</div>
      ${nuHTML}
    </div>`;
  // v5.26: streak at risk (final 2h before local midnight) — one-tap hold.
  const sr = document.getElementById('streakRisk');
  if (sr) {
    const r = streakRisk();
    sr.innerHTML = r ? `<div class="sr-card" role="alert">
        <div class="sr-t">${r.count}-day streak breaks in ${r.left}</div>
        <div class="sr-s">One daily from any game holds it.${r.fastest ? ` Fastest: ${r.fastest.short} ${r.fastest.text.toLowerCase()}.` : ' Clear anything to hold it.'}</div>
        ${r.fastest ? `<button type="button" class="sr-btn" style="--c:var(--${r.fastest.gid})" onclick="holdStreak()">Clear ${r.fastest.short} · ${r.fastest.text}</button>` : ''}
      </div>` : '';
  }
  // Still on the table: currency from today's unticked paid dailies.
  const tbl = document.getElementById('tableStakes');
  if (tbl) {
    const parts = GAMES.map(g => {
      const v = g.daily.reduce((n, t, i) => n + (!getv(null, g.id, 'daily', i, all) ? (t.jade || 0) : 0), 0);
      return v ? `<span style="color:var(${g.accent})">${v} ${currencyShort(g.id)}</span>` : '';
    }).filter(Boolean);
    tbl.innerHTML = parts.length
      ? `<span class="ts-ic" aria-hidden="true">✦</span><span>Still on the table today: ${parts.join(' · ')}</span>`
      : `<span class="ts-ic ok" aria-hidden="true">✦</span><span>Every paid daily is banked.</span>`;
    tbl.classList.toggle('clear', !parts.length);
  }
}

// ── Threat horizon: everything that closes in the next 14 days ──
let _hzSel = null;
function horizonItems() {
  const items = [];
  CONFIG.patches.forEach(p => { const d = daysUntil(p.ends); if (d !== null && d >= 0) items.push({ d, g: p.game, kind: 'patch', name: `Version ${p.version} ends`, done: false }); });
  GAMES.forEach(g => g.endgameModes.forEach(m => {
    const c = CONFIG.cycles[m.cycleKey];
    if (!c || c.type === 'weekly' || !isCycleOpen(m.cycleKey)) return;
    const d = daysUntil(c.ends);
    if (d !== null && d >= 0) items.push({ d, g: g.id, kind: 'cycle', name: m.name.split(' (')[0], done: getCy(m.cycleKey) });
  }));
  (CONFIG.events || []).forEach(e => { const d = daysUntil(e.ends); if (d !== null && d >= 0) items.push({ d, g: e.game, kind: e.tier === 'critical' ? 'critical' : 'event', name: e.name, done: false }); });
  return items;
}
function buildHorizon() {
  const el = document.getElementById('horizon');
  if (!el) return;
  const items = horizonItems();
  const within = items.filter(x => x.d <= 14);
  if (_hzSel === null) _hzSel = (within.filter(x => !x.done).sort((a, b) => a.d - b.d)[0] || { d: 0 }).d;
  const wd = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], mo = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const cols = [], nums = [];
  for (let i = 0; i <= 14; i++) {
    const dt = todayLocal(); dt.setDate(dt.getDate() + i);
    const its = within.filter(x => x.d === i);
    const ticks = its.map(x => `<span class="hz-t k-${x.kind}${x.done ? ' done' : ''}" style="--c:var(--${x.g})">${x.kind === 'critical' ? '<b></b>' : ''}</span>`).join('');
    cols.push(`<button type="button" class="hz-day${i === _hzSel ? ' sel' : ''}${i === 0 ? ' today' : ''}" aria-pressed="${i === _hzSel}" aria-label="${wd[dt.getDay()]} ${mo[dt.getMonth()]} ${dt.getDate()}: ${its.filter(x => !x.done).length} closing" onclick="selectHorizonDay(${i})">${ticks}</button>`);
    nums.push(`<span class="${i === _hzSel ? 'sel' : ''}${i === 0 ? ' today' : ''}">${dt.getDate()}</span>`);
  }
  const sd = todayLocal(); sd.setDate(sd.getDate() + _hzSel);
  const rel = _hzSel === 0 ? 'today' : _hzSel === 1 ? 'tomorrow' : `in ${_hzSel} days`;
  const KIND = { patch: 'version end', cycle: 'cycle', critical: 'critical', event: 'event' };
  const list = within.filter(x => x.d === _hzSel).sort((a, b) => (a.done - b.done) || (b.kind === 'critical') - (a.kind === 'critical'));
  const listHTML = list.length ? list.map(x => {
    const g = GAMES.find(y => y.id === x.g);
    return `<div class="hz-it${x.done ? ' done' : ''}"><span class="hz-tag" style="--c:var(--${x.g})">${g?.short || x.g}</span><span class="hz-nm">${x.name}</span><span class="hz-k${x.kind === 'critical' ? ' crit' : ''}">${x.done ? 'cleared' : KIND[x.kind]}</span></div>`;
  }).join('') : `<div class="hz-empty">Nothing closes this day.</div>`;
  const beyond = items.filter(x => x.d > 14 && x.kind === 'critical').sort((a, b) => a.d - b.d)[0];
  const stale = checkCycleFreshness().stale;
  el.innerHTML = `<div class="hz-hdr"><span class="hz-title">Next 14 days</span>${stale ? '<span class="hz-due">● data update due</span>' : ''}</div>
    <div class="hz-cols">${cols.join('')}</div>
    <div class="hz-nums" aria-hidden="true">${nums.join('')}</div>
    <div class="hz-sel"><div class="hz-sel-t">${wd[sd.getDay()]} ${mo[sd.getMonth()]} ${sd.getDate()} — ${rel}</div>${listHTML}</div>
    ${beyond ? `<div class="hz-beyond">Beyond: <span style="color:var(--${beyond.g})">${beyond.name}</span> — ${beyond.d} days</div>` : ''}`;
}
function selectHorizonDay(i) { _hzSel = i; buildHorizon(); }

// ═══ v5.25 — LEDGER TAB ═══
const fmtPulls = n => (Math.round(n * 10) / 10).toString().replace(/\.0$/, '');
function claimDaily(gid, idx) {
  setv(gid, 'daily', idx, !getv(null, gid, 'daily', idx));
  if (getv(null, gid, 'daily', idx)) recordActivity();
  afterChange(gid); buildLedger();
}
function buildLedger() {
  const el = document.getElementById('ledgerView');
  if (!el) return;
  const cl = getClaims(), all = ld();
  const short = gid => GAMES.find(g => g.id === gid)?.short || gid.toUpperCase();
  const row = r => `<div class="lg-row${r.claimed ? ' claimed' : ''}${r.crit && !r.claimed ? ' crit' : ''}" style="--c:var(--${r.g})">
      <span class="lg-tag">${short(r.g)}</span>
      <div class="lg-body"><div class="lg-name">${r.name}</div><div class="lg-what">${r.what}</div><div class="lg-when${r.crit && !r.claimed ? ' hot' : ''}">${r.when}</div></div>
      <button type="button" class="lg-btn" aria-pressed="${r.claimed}" onclick="${r.act}">${r.claimed ? 'Claimed' : 'Claim'}</button>
    </div>`;
  const evRow = e => {
    const c = e.currency || {};
    const what = e.pulls > 0 ? `≈${fmtPulls(e.pulls)} pulls${c.extra ? ' + ' + c.extra : ''}` : (c.note || 'Amount not in data yet');
    return { g: e.game, name: e.name, what, crit: e.tier === 'critical',
      when: e.d === 0 ? 'Closes today' : e.d === 1 ? 'Closes tomorrow' : `Closes in ${e.d} days`,
      claimed: !!cl[e.id]?.claimed, act: `toggleClaim('${e.id}')` };
  };
  const evs = ledgerEvents().sort((a, b) => a.d - b.d);
  const soon = evs.filter(e => e.d <= 3).map(evRow), later = evs.filter(e => e.d > 3).map(evRow);
  const today = [];
  GAMES.forEach(g => g.daily.forEach((t, i) => {
    if (!t.jade) return;
    const done = getv(null, g.id, 'daily', i, all);
    today.push({ g: g.id, name: t.t.split(' — ')[0].split(' (')[0], what: `${t.jade} ${currencyShort(g.id)}`, crit: false,
      when: `Resets ${String(CONFIG.resetTimes[g.id]?.dailyUTC ?? 0).padStart(2, '0')}:00 UTC`, claimed: done, act: `claimDaily('${g.id}',${i})` });
  }));
  const u = ledgerUnclaimed();
  const per = GAMES.map(g => ({ g, v: ledgerUnclaimed(g.id).pulls }));
  const tot = per.reduce((n, x) => n + x.v, 0) || 1;
  const riskEv = evs.filter(e => e.d <= 2 && !cl[e.id]?.claimed);
  const risk = riskEv.reduce((n, e) => n + e.pulls, 0);
  const lt = getLT();
  const group = (title, cls, rows) => rows.length ? `<div class="lg-group"><div class="lg-ghdr"><span class="lg-gt ${cls}">${title}</span><span class="lg-gn">${rows.filter(r => !r.claimed).length} open</span></div>${rows.map(row).join('')}</div>` : '';
  el.innerHTML = `<section class="lg-sum" aria-label="Unclaimed summary">
      <div class="lg-sum-l">Unclaimed before it expires</div>
      <div class="lg-sum-n">≈${Math.round(u.pulls)}<span> pulls' worth</span></div>
      ${u.extras.length ? `<div class="lg-sum-x">+ ${u.extras.join(' · ')}</div>` : ''}
      <div class="lg-bar" aria-hidden="true">${per.map(x => `<i style="flex:${Math.max(x.v / tot, 0.02)};background:var(--${x.g.id});opacity:${x.v ? 1 : 0.2}"></i>`).join('')}</div>
      <div class="lg-keys">${per.map(x => `<span style="color:var(--${x.g.id})">${x.g.short} ≈${fmtPulls(x.v)}</span>`).join('')}</div>
      <div class="lg-risk">${riskEv.length ? `${riskEv.length} missable${riskEv.length === 1 ? '' : 's'} close${riskEv.length === 1 ? 's' : ''} in the next 48 hours${risk ? ` — ≈${fmtPulls(risk)} pulls` : ''}` : 'Nothing closes in the next 48 hours'}</div>
    </section>
    ${group('Closing within 3 days', 'hot', soon)}
    ${group('Today — resets at each daily cutoff', 'warn', today)}
    ${group('This patch', '', later)}
    <div class="lg-banked"><div><div class="lg-bk-l">Banked through NEXUS</div><div class="lg-bk-s">${lt.ledgerClaims || 0} claim${(lt.ledgerClaims || 0) === 1 ? '' : 's'} · paid tasks since v5.25</div></div><div class="lg-bk-n">≈${Math.floor(pullsBanked(lt))}<span> pulls</span></div></div>
    <div class="lg-foot">Amounts come from the data file. Rows without an amount still count as missables — claim them in-game, then here.</div>`;
}


// ── URGENCY (Endgame Alerts) ──
// v5.21: renders into #urgRow inside the Today panel (buildTodayPanel calls
// this after building the panel). Skips cycles already shown as a Today
// priority line; marks ≤2 days with ⚠ so urgency isn't colour-only (D8).
let _todayCycleKeys = new Set();
// buildUrgency() removed in v5.25 (Next resets list retired).

// ── PATCH LABEL / DEADLINE RESOLVERS ──
// v5.15: game cards previously read hardcoded patch/deadline fields
// from games.js, which drifted every patch (the patch-day rule says
// only config.js changes). These derive that display from
// CONFIG.patches instead, so games.js never needs a patch-day edit.
function resolvePatchLabel(gid) {
  const p = CONFIG.patches.find(x => x.game === gid);
  if (!p) return '';
  return p.label || ('VER ' + p.version);
}

function resolveDeadline(gid) {
  const p = CONFIG.patches.find(x => x.game === gid);
  if (!p) return { text: null, soon: false, days: null };
  const end  = parseDay(p.ends);
  const days = daysUntil(p.ends);
  if (!end) return { text: null, soon: false, days: null };
  return {
    text: end.toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }),
    soon: days >= 0 && days <= 7,
    days,
  };
}

// ── EVENTS PANEL (v5.21, audit D1) ──
// Every live row in CONFIG.events, which before v5.21 only surfaced when
// critical AND ≤3 days out. Critical events are pinned on top; within each
// tier, soonest first. The first EVENTS_VISIBLE standard rows show, the rest
// sit behind "+N more". Expired rows are hidden (the freshness banner
// already flags them). Tap a row to see its description and currency note.
const EVENTS_VISIBLE = 3;
const escHTML = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
function buildEvents() {
  const host = document.getElementById('eventsPanel');
  if (!host) return;
  const live = CONFIG.events
    .map(e => ({ e, d: daysUntil(e.ends) }))
    .filter(x => x.d !== null && x.d >= 0)
    .sort((a, b) => (a.e.tier === 'critical' ? 0 : 1) - (b.e.tier === 'critical' ? 0 : 1) || a.d - b.d);

  const row = ({ e, d }) => {
    const g    = GAMES.find(x => x.id === e.game);
    const crit = e.tier === 'critical';
    const days = d === 0 ? 'Ends today' : d === 1 ? '1 day left' : d + ' days left';
    const cls  = d <= 2 ? 'urgent' : d <= 7 ? 'soon' : '';
    const ends = parseDay(e.ends).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const note = e.currency?.note ? `<div class="ev-note">${escHTML(e.currency.note)}</div>` : '';
    return `<details class="ev-row${crit ? ' critical' : ''}" style="--ev-accent:var(--${e.game});--ev-rgb:var(--${e.game}-rgb)">
      <summary>
        <span class="ev-game">${g ? g.short : e.game.toUpperCase()}</span>
        <span class="ev-name">${crit ? '<span class="ev-crit">⚠ Critical</span>' : ''}${escHTML(e.name)}</span>
        <span class="ev-days ${cls}" title="Ends ${ends}">${days}</span>
        <span class="ev-chev" aria-hidden="true">▸</span>
      </summary>
      <div class="ev-body">${escHTML(e.desc)} <span class="ev-note">· ends ${ends}</span>${note}</div>
    </details>`;
  };

  const crit  = live.filter(x => x.e.tier === 'critical');
  const std   = live.filter(x => x.e.tier !== 'critical');
  const shown = std.slice(0, EVENTS_VISIBLE), rest = std.slice(EVENTS_VISIBLE);
  let html = `<div class="sec-hdr">Events &amp; Deadlines <span class="tcnt">${live.length}</span></div>`;
  if (!live.length) {
    html += `<div class="ev-empty">No live events in config.</div>`;
  } else {
    html += `<div class="ev-list">${crit.map(row).join('')}${shown.map(row).join('')}</div>`;
    if (rest.length) html += `<details class="ev-more"><summary>+ ${rest.length} more event${rest.length > 1 ? 's' : ''}</summary><div class="ev-list">${rest.map(row).join('')}</div></details>`;
  }
  host.innerHTML = html;
}

// ── COLLAPSED-CARD SUMMARY (v5.21, audit D5) ──
// One line shown only while a card is collapsed, so P2–P4 still report
// state without opening: dailies, cycle clears, and how many cycles are
// due within 2 days.
function cardSummary(g) {
  const all = ld();
  const dd  = g.daily.filter((_, i) => getv(null, g.id, 'daily', i, all)).length;
  const cd  = g.endgameModes.filter(m => getCy(m.cycleKey)).length;
  const due = g.endgameModes.filter(m => {
    if (getCy(m.cycleKey) || !isCycleOpen(m.cycleKey)) return false;
    const d = daysUntilCycleEnds(m.cycleKey);
    return d !== null && d <= 2;
  }).length;
  return `Daily ${dd}/${g.daily.length} · Cycles ${cd}/${g.endgameModes.length}` +
         (due ? ` · <span class="g-sum-due">⚠ ${due} due ≤2d</span>` : '');
}
function refreshCardSummary(gid) {
  const g  = GAMES.find(x => x.id === gid);
  const el = document.getElementById('gsum-' + gid);
  if (g && el) el.innerHTML = cardSummary(g);
}

// ── GAME CARDS (v5.23 — B+ redesign) ──
// Each card: original SVG art plate (no official art), the game's motif as
// its progress meter (CZN slashes, WW waveform, HSR rail + stations, ZZZ
// scan-line bars), one "Next objective" with a Clear button, and the full
// checklist behind the header tap. Any change re-renders the one card
// (rerenderCard) instead of patching individual nodes.
const CARD_ART = {
  czn: `<svg class="gc-art" viewBox="0 0 210 132" aria-hidden="true"><defs><pattern id="nx-czhatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="1.6" height="7" fill="rgba(232,79,170,0.55)"></rect></pattern><linearGradient id="nx-czfade" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"></stop><stop offset="0.45" stop-color="#fff" stop-opacity="1"></stop></linearGradient><mask id="nx-czmask"><rect width="210" height="132" fill="url(#nx-czfade)"></rect></mask></defs><radialGradient id="nx-czrift" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ff8fcf" stop-opacity="0.9"></stop><stop offset="0.5" stop-color="#e84faa" stop-opacity="0.35"></stop><stop offset="1" stop-color="#e84faa" stop-opacity="0"></stop></radialGradient><linearGradient id="nx-czriftfade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff8fcf" stop-opacity="0.5"></stop><stop offset="0.55" stop-color="#ff8fcf" stop-opacity="0.18"></stop><stop offset="1" stop-color="#ff8fcf" stop-opacity="0"></stop></linearGradient><linearGradient id="nx-czriftedge" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e84faa" stop-opacity="0.8"></stop><stop offset="1" stop-color="#e84faa" stop-opacity="0"></stop></linearGradient><radialGradient id="nx-czepi" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff" stop-opacity="0.95"></stop><stop offset="0.4" stop-color="#ff8fcf" stop-opacity="0.7"></stop><stop offset="1" stop-color="#e84faa" stop-opacity="0"></stop></radialGradient><g mask="url(#nx-czmask)"><polygon points="70,0 112,0 62,132 20,132" fill="url(#nx-czhatch)" opacity="0.6"></polygon><ellipse cx="118" cy="50" rx="30" ry="56" fill="url(#nx-czrift)" opacity="0.25"></ellipse><polygon points="124,0 134,0 118,34 128,56 112,90 120,108 104,132 96,132 108,104 100,88 114,54 106,32" fill="url(#nx-czriftfade)"></polygon><polyline points="124,0 106,32 114,54 100,88 108,104 96,132" fill="none" stroke="url(#nx-czriftedge)" stroke-width="1"></polyline><rect x="88" y="24" width="4" height="4" fill="#e84faa" transform="rotate(45 90 26)"></rect><rect x="76" y="58" width="3" height="3" fill="#ff8fcf" opacity="0.8" transform="rotate(45 77 59)"></rect><rect x="92" y="96" width="3" height="3" fill="#e84faa" opacity="0.7" transform="rotate(30 93 97)"></rect><rect x="66" y="40" width="2" height="2" fill="#e84faa" opacity="0.6"></rect><rect x="140" y="112" width="3" height="3" fill="#ff8fcf" opacity="0.6" transform="rotate(45 141 113)"></rect></g><g transform="translate(176 156)"><g transform="rotate(-20)"><rect x="-18" y="-122" width="36" height="52" rx="3" fill="#12131a" stroke="rgba(232,79,170,0.55)" stroke-width="1.2"></rect><rect x="-13" y="-117" width="26" height="42" rx="1.5" fill="none" stroke="rgba(232,79,170,0.25)" stroke-width="1"></rect></g><g transform="rotate(20)"><rect x="-18" y="-122" width="36" height="52" rx="3" fill="#12131a" stroke="rgba(232,79,170,0.55)" stroke-width="1.2"></rect><rect x="-13" y="-117" width="26" height="42" rx="1.5" fill="none" stroke="rgba(232,79,170,0.25)" stroke-width="1"></rect></g><g><circle cx="0" cy="-104" r="30" fill="url(#nx-czepi)" opacity="0.55"></circle><rect x="-19" y="-132" width="38" height="56" rx="3" fill="#1a0e17" stroke="#e84faa" stroke-width="1.8"></rect><rect x="-14" y="-127" width="28" height="46" rx="1.5" fill="none" stroke="rgba(232,79,170,0.5)" stroke-width="1"></rect><path d="M0 -114 L7 -104 L0 -94 L-7 -104 Z" fill="#fff" stroke="#ff8fcf" stroke-width="1"></path><polyline points="-19,-120 -9,-115 -12,-108 -2,-101 -5,-92 6,-86 19,-80" fill="none" stroke="#ff8fcf" stroke-width="1.3"></polyline></g></g><polygon points="188,0 210,0 210,22" fill="#e84faa"></polygon></svg>`,
  ww: `<svg class="gc-art" viewBox="0 0 210 132" aria-hidden="true"><defs><linearGradient id="nx-wwfade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"></stop><stop offset="0.5" stop-color="#fff" stop-opacity="1"></stop></linearGradient><mask id="nx-wwmask"><rect width="210" height="132" fill="url(#nx-wwfade)"></rect></mask></defs><g mask="url(#nx-wwmask)" fill="none"><circle cx="190" cy="58" r="16" stroke="#2de8a0" stroke-width="1.8"></circle><circle cx="190" cy="58" r="32" stroke="rgba(45,232,160,0.55)" stroke-width="1.4"></circle><circle cx="190" cy="58" r="50" stroke="rgba(45,232,160,0.35)" stroke-width="1.2" stroke-dasharray="3 5"></circle><circle cx="190" cy="58" r="72" stroke="rgba(45,232,160,0.22)" stroke-width="1"></circle><circle cx="190" cy="58" r="98" stroke="rgba(45,232,160,0.14)" stroke-width="1" stroke-dasharray="1 6"></circle><path d="M0 96 Q 13 84 26 96 T 52 96 T 78 96 T 104 96 T 130 96 T 156 96 T 182 96 T 208 96" stroke="rgba(45,232,160,0.55)" stroke-width="1.4"></path><path d="M0 108 Q 20 98 40 108 T 80 108 T 120 108 T 160 108 T 200 108" stroke="rgba(45,232,160,0.28)" stroke-width="1"></path></g><g transform="translate(190 58)"><path d="M-7 0 Q -3.5 -7 0 0 T 7 0" fill="none" stroke="#2de8a0" stroke-width="2" stroke-linecap="round"></path></g></svg>`,
  hsr: `<svg class="gc-art" viewBox="0 0 210 132" aria-hidden="true"><defs><linearGradient id="nx-hsfade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"></stop><stop offset="0.4" stop-color="#fff" stop-opacity="1"></stop></linearGradient><mask id="nx-hsmask"><rect width="210" height="132" fill="url(#nx-hsfade)"></rect></mask></defs><g mask="url(#nx-hsmask)"><ellipse cx="150" cy="70" rx="92" ry="30" fill="none" stroke="rgba(157,127,245,0.22)" stroke-width="1" transform="rotate(-14 150 70)"></ellipse><path d="M20 128 C 80 110, 140 70, 214 20" fill="none" stroke="rgba(157,127,245,0.55)" stroke-width="1.5"></path><path d="M26 136 C 86 118, 146 78, 220 28" fill="none" stroke="rgba(157,127,245,0.55)" stroke-width="1.5"></path><polyline points="110,30 140,18 168,40 196,26" fill="none" stroke="rgba(157,127,245,0.6)" stroke-width="1"></polyline><polyline points="168,40 160,72 190,88" fill="none" stroke="rgba(157,127,245,0.45)" stroke-width="1"></polyline><circle cx="110" cy="30" r="1.8" fill="#c8b8ff"></circle><circle cx="140" cy="18" r="2.4" fill="#eef2ff"></circle><circle cx="168" cy="40" r="3.2" fill="#9d7ff5"></circle><circle cx="196" cy="26" r="1.8" fill="#c8b8ff"></circle><circle cx="160" cy="72" r="2" fill="#c8b8ff"></circle><circle cx="190" cy="88" r="2.6" fill="#eef2ff"></circle><circle cx="80" cy="56" r="1" fill="#c8b8ff"></circle><circle cx="124" cy="96" r="1.2" fill="#c8b8ff"></circle><circle cx="204" cy="60" r="1" fill="#c8b8ff"></circle></g><g transform="translate(168 40)"><path d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2Z" fill="#eef2ff" opacity="0.9"></path></g></svg>`,
  zzz: `<svg class="gc-art" viewBox="0 0 210 132" aria-hidden="true"><defs><pattern id="nx-zzscan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.6" fill="rgba(74,184,240,0.45)"></rect></pattern><linearGradient id="nx-zzfade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"></stop><stop offset="0.35" stop-color="#fff" stop-opacity="1"></stop></linearGradient><mask id="nx-zzmask"><rect width="210" height="132" fill="url(#nx-zzfade)"></rect></mask></defs><g mask="url(#nx-zzmask)"><g opacity="0.5" transform="translate(200 14) scale(1.35) translate(-200 -14)"><circle cx="200" cy="14" r="30" fill="none" stroke="#4ab8f0" stroke-width="1.4"></circle><circle cx="200" cy="14" r="7" fill="none" stroke="#4ab8f0" stroke-width="1.2"></circle><circle cx="200" cy="-4" r="6" fill="none" stroke="#4ab8f0" stroke-width="1"></circle><circle cx="182" cy="14" r="6" fill="none" stroke="#4ab8f0" stroke-width="1"></circle><circle cx="200" cy="32" r="6" fill="none" stroke="#4ab8f0" stroke-width="1"></circle><circle cx="187" cy="27" r="5" fill="none" stroke="#4ab8f0" stroke-width="1"></circle><circle cx="187" cy="1" r="5" fill="none" stroke="#4ab8f0" stroke-width="1"></circle></g><path d="M60 70 C 90 62, 110 70, 128 60" fill="none" stroke="rgba(74,184,240,0.35)" stroke-width="2"></path><g transform="translate(150 38) rotate(-8)"><rect x="-46" y="-26" width="92" height="52" rx="4" fill="#0e1016" stroke="#4ab8f0" stroke-width="1.6"></rect><rect x="-38" y="-20" width="76" height="14" rx="1.5" fill="url(#nx-zzscan)" stroke="rgba(74,184,240,0.5)" stroke-width="0.8"></rect><text x="-33" y="-10" font-family="JetBrains Mono, monospace" font-size="7.5" fill="#eef2ff">CH-04</text><circle cx="31" cy="-13" r="2" fill="#ff5252"></circle><rect x="-26" y="-1" width="52" height="18" rx="3" fill="#05070b" stroke="rgba(74,184,240,0.5)" stroke-width="1"></rect><circle cx="-13" cy="8" r="6.5" fill="none" stroke="#4ab8f0" stroke-width="1.4"></circle><circle cx="13" cy="8" r="6.5" fill="none" stroke="#4ab8f0" stroke-width="1.4"></circle><path d="M-13 3 V13 M-18 8 H-8 M13 3 V13 M8 8 H18" stroke="rgba(74,184,240,0.6)" stroke-width="1"></path><rect x="-6" y="5" width="12" height="6" fill="rgba(74,184,240,0.25)"></rect><rect x="-30" y="20" width="6" height="3" fill="rgba(74,184,240,0.5)"></rect><rect x="24" y="20" width="6" height="3" fill="rgba(74,184,240,0.5)"></rect></g></g></svg>`,
};

// Progress across everything on the card: dailies + weeklies + cycle modes.
function cardProgress(g, all) {
  all = all || ld();
  const dd = g.daily.filter((_, i)  => getv(null, g.id, 'daily', i, all)).length;
  const wd = g.weekly.filter((_, i) => getv(null, g.id, 'weekly', i, all)).length;
  const cd = g.endgameModes.filter(m => getCy(m.cycleKey)).length;
  const total = g.daily.length + g.weekly.length + g.endgameModes.length;
  const done  = dd + wd + cd;
  return { dd, wd, cd, done, total, pct: total ? Math.round(done / total * 100) : 0 };
}
function currencyShort(gid) { return CONFIG.pulls?.[gid]?.currencyShort || ''; }
const TAG_WORD = { res: 'resources', mat: 'materials', prog: 'progress', event: 'event', weekly: 'weekly', endgame: 'endgame' };

// The one thing to do next on a card. Dailies first (highest currency
// payoff, then list order); then the most urgent open cycle due within a
// week; then the first open weekly. null = everything on the card is done.
function nextObjective(g, all) {
  all = all || ld();
  const open = g.daily.map((t, i) => ({ t, i })).filter(x => !getv(null, g.id, 'daily', x.i, all));
  if (open.length) {
    open.sort((a, b) => (b.t.jade || 0) - (a.t.jade || 0) || a.i - b.i);
    const x = open[0];
    return { kind: 'daily', idx: x.i, text: x.t.t.split(' — ')[0], pay: x.t.jade ? `+${x.t.jade} ${currencyShort(g.id)}` : (TAG_WORD[x.t.tag] || '') };
  }
  const cyc = g.endgameModes
    .filter(m => !getCy(m.cycleKey) && isCycleOpen(m.cycleKey))
    .map(m => ({ m, d: CONFIG.cycles[m.cycleKey]?.type === 'weekly' ? 6 : daysUntilCycleEnds(m.cycleKey) }))
    .filter(x => x.d !== null && x.d <= 7)
    .sort((a, b) => a.d - b.d)[0];
  if (cyc) return { kind: 'cycle', key: cyc.m.cycleKey, text: cyc.m.name.split(' (')[0], pay: cycleResetLabel(cyc.m.cycleKey), dailiesDone: true };
  const wi = g.weekly.findIndex((t, i) => !getv(null, g.id, 'weekly', i, all) && !(t.unlocks && (daysUntil(t.unlocks) ?? 0) > 0));
  if (wi >= 0) { const t = g.weekly[wi]; return { kind: 'weekly', idx: wi, text: t.t.split(' — ')[0], pay: t.jade ? `+${t.jade} ${currencyShort(g.id)}` : (TAG_WORD[t.tag] || ''), dailiesDone: true }; }
  return null;
}

// Deadline chip (in the line under the name): whichever is sooner — the most
// urgent uncleared open cycle (≤7d) or the patch end (≤3d).
const CYCLE_SHORT = { hsr_moc: 'MoC', hsr_pf: 'PF', hsr_as: 'AS', hsr_aa: 'AA', ww_toa: 'ToA', ww_ww: 'Wastes', ww_em: 'Matrix',
  czn_boh: 'BoH', czn_fso: 'FSO', zzz_shiyu: 'Shiyu', zzz_deadly: 'Assault' };
function cardChip(g) {
  const c = g.endgameModes
    .filter(m => !getCy(m.cycleKey) && isCycleOpen(m.cycleKey) && CONFIG.cycles[m.cycleKey]?.type !== 'weekly')
    .map(m => ({ m, d: daysUntilCycleEnds(m.cycleKey) }))
    .filter(x => x.d !== null && x.d >= 0 && x.d <= 7)
    .sort((a, b) => a.d - b.d)[0];
  const p  = CONFIG.patches.find(x => x.game === g.id);
  const pd = p ? daysUntil(p.ends) : null;
  const patchSoon = pd !== null && pd >= 0 && pd <= 3;
  if (patchSoon && (!c || pd <= c.d)) return { text: pd === 0 ? 'Ends today' : pd === 1 ? 'Ends tomorrow' : `Ends in ${pd}d`, hot: true };
  if (c) return { text: `${CYCLE_SHORT[c.m.cycleKey] || c.m.name.split(' ')[0]} ${c.d === 0 ? 'today' : c.d + 'd'}`, hot: c.d <= 2 };
  return null;
}

function meterHTML(g, done, total) {
  const pct = total ? done / total * 100 : 0;
  if (g.id === 'czn') {
    return `<div class="m-czn">${Array.from({ length: total }, (_, i) => `<span class="${i < done ? 'on' : ''}${i === done - 1 ? ' last' : ''}"></span>`).join('')}</div>`;
  }
  if (g.id === 'ww') {
    const path = 'M0 13 Q 11 1 22 13 T 44 13 T 66 13 T 88 13 T 110 13 T 132 13 T 154 13 T 176 13 T 198 13 T 220 13 T 242 13 T 264 13 T 286 13 T 308 13 T 330 13 T 352 13';
    return `<div class="m-ww"><svg viewBox="0 0 356 26" preserveAspectRatio="none"><path d="${path}"/></svg>`
      + `<svg class="on" viewBox="0 0 356 26" preserveAspectRatio="none" style="clip-path:inset(0 ${100 - pct}% 0 0)"><path d="${path}"/></svg>`
      + (done ? `<i style="left:${pct}%"></i>` : '') + `</div>`;
  }
  if (g.id === 'hsr') {
    const fill = total > 1 ? Math.max(0, done - 1) / (total - 1) * 100 : (done ? 100 : 0);
    return `<div class="m-hsr"><div class="rail"></div><div class="rail on" style="width:${fill}%"></div><div class="st">`
      + Array.from({ length: total }, (_, i) => `<span class="${i < done ? 'on' : ''}${i === done - 1 ? ' last' : ''}"></span>`).join('') + `</div></div>`;
  }
  return `<div class="m-zzz">${Array.from({ length: total }, (_, i) => `<span class="${i < done ? 'on' : ''}" style="height:${10 + Math.round(i * 16 / Math.max(1, total - 1))}px"></span>`).join('')}</div>`;
}

// v5.26: the "Front secured" state — the whole card is done for its week.
function frontSecuredHTML(g, all) {
  const cur = weekCurrency(g.id, all);
  const per = CONFIG.pulls?.[g.id]?.perPull || 160;
  const sub = cur ? `+${cur} ${currencyShort(g.id)} banked this week ≈ ${fmtPulls(cur / per)} ${cur / per === 1 ? 'pull' : 'pulls'}` : 'Every task and clear done for this week';
  return `<div class="gc-next gc-done"><svg width="20" height="20" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 1.5l6.5 3v4.5c0 3.8-2.7 6.4-6.5 7.5-3.8-1.1-6.5-3.7-6.5-7.5V4.5z" fill="rgba(74,222,128,0.15)" stroke="#4ade80" stroke-width="1.4"/><path d="M6 9l2.2 2.2L12.5 7" fill="none" stroke="#4ade80" stroke-width="1.6" stroke-linecap="round"/></svg>`
    + `<div class="gc-done-body"><div class="gc-done-t">Front secured</div><div class="gc-done-s">${sub}</div></div></div>`;
}
function buildCard(g, s) {
  const a   = `var(${g.accent})`, d = `var(${g.dim})`;
  const all = ld();
  const colPrefs   = getColPrefs();
  const collapsed  = colPrefs[g.id] !== undefined ? !!colPrefs[g.id] : g.priority !== 1;
  const pr = cardProgress(g, all);
  const { dd, wd, cd } = pr;
  const isComplete = pr.done >= pr.total;

  const patch     = CONFIG.patches.find(p => p.game === g.id);
  const dl        = resolveDeadline(g.id);
  const subLine   = [patch?.version ? (g.id === 'czn' ? patch.version : 'v' + patch.version) : '', dl.text ? 'ends ' + dl.text.replace(/, \d{4}$/, '') : ''].filter(Boolean).join(' · ');
  const staleHTML = patch && (daysUntil(patch.ends) ?? 0) < 0
    ? `<div class="card-fresh-warn show">⚠ Patch data may be outdated</div>`
    : `<div class="card-fresh-warn"></div>`;
  const chip = cardChip(g);

  const dailyHTML = g.daily.map((t, i) => {
    const ok = getv(s, g.id, 'daily', i, all);
    return `<div class="trow${ok?' done':''}" role="checkbox" tabindex="0" aria-checked="${ok}" onclick="togT('${g.id}','daily',${i},this,event)">
      <div class="tcheck"></div><span class="ttext">${t.t}</span>
      ${t.deadline ? `<span class="tdl">↯ ${t.deadline}</span>` : ''}
      ${t.jade ? `<span class="tpay">+${t.jade} ${currencyShort(g.id)}</span>` : ''}</div>`;
  }).join('');

  // v5.23: repeated attempts ("X — attempt 1/5" … "5/5") render as ONE row
  // with a tappable diamond per attempt. Storage is unchanged: each diamond
  // is still its own weekly index, so spiralFull() and lifetime counts hold.
  const attemptOf = t => /^(.*) — attempt (\d+)\/(\d+)$/.exec(t.t);
  const grouped = new Set();
  const weeklyRows = [];
  g.weekly.forEach((t, i) => {
    const m = attemptOf(t);
    if (!m) { weeklyRows.push({ i }); return; }
    if (grouped.has(m[1])) return;
    grouped.add(m[1]);
    weeklyRows.push({ group: m[1], idxs: g.weekly.map((u, j) => attemptOf(u)?.[1] === m[1] ? j : -1).filter(j => j >= 0) });
  });
  const pipRow = r => {
    const n = r.idxs.filter(j => getv(s, g.id, 'weekly', j, all)).length;
    return `<div class="trow trow-pips${n === r.idxs.length ? ' done' : ''}">
      <span class="ttext">${r.group}<span class="tpips-n">${n}/${r.idxs.length}</span></span>
      <span class="tpips" role="group" aria-label="${r.group} attempts">${r.idxs.map((j, k) => {
        const ok = getv(s, g.id, 'weekly', j, all);
        return `<button type="button" class="tpip${ok ? ' on' : ''}" aria-pressed="${ok}" aria-label="Attempt ${k + 1}${ok ? ', done' : ''}" onclick="togT('${g.id}','weekly',${j},this,event)"><i></i></button>`;
      }).join('')}</span></div>`;
  };
  // v5.23: tags only where they say something the section doesn't already.
  const weeklyHTML = weeklyRows.map(r => r.group ? pipRow(r) : weeklyRowHTML(g.weekly[r.i], r.i)).join('');
  function weeklyRowHTML(t, i) {
    const ok = getv(s, g.id, 'weekly', i, all);
    const isLocked = t.unlocks && (daysUntil(t.unlocks) ?? 0) > 0;
    const showTag  = ['mat', 'prog', 'event'].includes(t.tag);
    return `<div class="trow${ok?' done':''}${isLocked?' locked':''}" role="checkbox" tabindex="${isLocked?-1:0}" aria-checked="${ok}"${isLocked?' aria-disabled="true"':''} onclick="${isLocked?'':` togT('${g.id}','weekly',${i},this,event)`}">
      <div class="tcheck"></div><span class="ttext">${t.t}</span>
      ${t.deadline ? `<span class="tdl">↯ ${t.deadline}</span>` : ''}
      ${isLocked ? `<span class="tdl">Unlocks ${t.unlocks}</span>` : ''}
      ${t.jade ? `<span class="tpay">+${t.jade} ${currencyShort(g.id)}</span>` : ''}
      ${showTag ? `<span class="ttag tag-${t.tag}">${t.tag}</span>` : ''}</div>`;
  }

  const cycleHTML = g.endgameModes.map(m => {
    const cl       = getCy(m.cycleKey);
    // v5.20: an expired row (config not rolled yet) is locked — clearing it
    // would stamp a clear against a cycle that has already ended in-game.
    const unlocked = isCycleOpen(m.cycleKey);
    const lbl      = cycleResetLabel(m.cycleKey);
    const daysLeft = daysUntilCycleEnds(m.cycleKey);
    const urgent   = !cl && daysLeft !== null && daysLeft >= 0 && daysLeft <= 2;
    return `<div class="cycle-row${cl?' cleared':''}${!unlocked?' locked':''}" role="checkbox" tabindex="${unlocked?0:-1}" aria-checked="${cl}"${unlocked?'':' aria-disabled="true"'} aria-label="${m.name}, ${lbl}" onclick="${unlocked?`togCy('${m.cycleKey}',this)`:''}">
      <div class="ccheck"></div>
      <span class="ctext">${m.name}</span>
      <span class="cbadge" style="${urgent?'color:var(--danger)':''}">${urgent ? '⚠ ' : ''}${lbl}</span>
      ${!isCycleUnlocked(m.cycleKey) ? `<span class="cunlock">Unlocks ${CONFIG.cycles[m.cycleKey]?.unlocks}</span>` : ''}
    </div>`;
  }).join('');

  const nx = nextObjective(g, all);
  const nextHTML = nx
    ? `<div class="gc-next">
        <div class="gc-next-body">
          <div class="gc-next-lbl">${nx.dailiesDone ? '<span class="gc-secured">Dailies secured</span> · Next' : 'Next objective'}</div>
          <div class="gc-next-text">${nx.text}</div>
          ${nx.pay ? `<div class="gc-next-pay">${nx.pay}</div>` : ''}
        </div>
        <button type="button" class="gc-clear" onclick="clearNext('${g.id}')" aria-label="Clear: ${nx.text}">Clear</button>
      </div>`
    : frontSecuredHTML(g, all);
  const chipNow = _chip && _chip.gid === g.id && Date.now() < _chip.until ? _chip : null;

  return `<div class="game-card${collapsed?' collapsed':''}${isComplete?' done-card':''}" data-game="${g.id}" id="card-${g.id}" style="--accent:${a};--accent-dim:${d}">
    ${CARD_ART[g.id] || ''}
    <div class="game-top" role="button" tabindex="0" aria-expanded="${!collapsed}" aria-label="${g.name}, ${pr.pct}% — ${collapsed ? 'show' : 'hide'} checklist" onclick="togCol('${g.id}')">
      <div class="gc-head">
        <div class="gc-title">
          <div class="g-pri">P${g.priority}</div>
          <div class="g-name">${g.name}<span class="carr" aria-hidden="true">▾</span></div>
          <div class="g-patch">${subLine}${chip ? ` · <span class="gc-chip${chip.hot ? ' hot' : ''}">${chip.hot ? '⚠ ' : ''}${chip.text}</span>` : ''}</div>
        </div>
      </div>
      <div class="gc-meter" aria-hidden="true">${meterHTML(g, pr.done, pr.total)}</div>
      <div class="gc-meta">${chipNow ? `<span class="gc-banked" role="status">${chipText(chipNow)}</span>` : `<span>Daily ${dd}/${g.daily.length} · Weekly ${wd}/${g.weekly.length} · Clears ${cd}/${g.endgameModes.length}</span>`}<span class="gc-pct">${pr.pct}%</span></div>
    </div>
    ${nextHTML}
    ${staleHTML}
    <div class="task-body">
      <div class="tsec">Daily <span class="tcnt">${dd}/${g.daily.length}</span></div>
      <div class="tlist">${dailyHTML}</div>
      <div class="sdiv"></div>
      <div class="tsec">Endgame Cycle Clears <span class="tcnt" id="cyc-${g.id}">${cd}/${g.endgameModes.length}</span></div>
      ${cycleHTML}
      <div class="sdiv"></div>
      <div class="tsec">Weekly / Resources <span class="tcnt">${wd}/${g.weekly.length}</span></div>
      <div class="tlist">${weeklyHTML}</div>
    </div>
  </div>`;
}

function rerenderCard(gid) {
  const g  = GAMES.find(x => x.id === gid);
  const el = document.getElementById('card-' + gid);
  if (!g || !el || !('outerHTML' in el)) return;
  el.outerHTML = buildCard(g, wsFull());
}
// Everything that follows a completion or un-completion, in one place.
function afterChange(gid) {
  rerenderCard(gid);
  updateGlobals(); buildTodayPanel(); checkAllAchievements(); updateLT();
  updateCurrencyEarned(gid); refreshCardSummary(gid);
  if (document.getElementById('view-calendar')?.classList.contains('active')) { renderWeekStrip(); renderWsDayDetail(); }
  if (document.getElementById('sessionOverlay')?.classList.contains('open')) refreshSessionList();
}
// The card's Clear button: completes whatever nextObjective() points at.
function clearNext(gid) {
  const g  = GAMES.find(x => x.id === gid);
  const nx = g && nextObjective(g);
  if (!nx) return;
  if (nx.kind === 'cycle') { togCy(nx.key); return; }
  setv(gid, nx.kind, nx.idx, true);
  recordActivity();
  afterChange(gid);
  const t = g[nx.kind === 'daily' ? 'daily' : 'weekly'][nx.idx];
  flashBanked(gid, nx.text, t?.jade || 0);   // v5.26
}

// ── INTERACTIONS ──
function togT(gid, type, idx, el, ev) {
  if (el?.classList?.contains('locked')) return;
  const cur = getv(null, gid, type, idx);
  setv(gid, type, idx, !cur);
  if (!cur) recordActivity();   // v5.22 (T1): only completions count
  afterChange(gid);             // v5.23: re-render the card
  // v5.26: a paid task ticked from the checklist banks a chip too.
  const t = !cur && GAMES.find(x => x.id === gid)?.[type]?.[idx];
  if (t?.jade) flashBanked(gid, t.t.split(' — ')[0], t.jade);
}

// ── CYCLE CLEAR RECORDER ──
// v5.16: single owner for totalCycleClears and *LifetimeCycleClears.
// Previously both togCy() and sessionToggleCycle() incremented these
// directly — two writers on fields HANDOFF §8 declares single-owner.
// Behaviour is unchanged; the write now lives in one place. See §8.
// v5.20 (F3): idempotent. A cycle instance (see cycleIdentity) is counted
// at most once, however many times it is unticked and re-ticked. The latch
// lt._cyCounted is owned here too — it is the other half of the same fact.
function recordCycleClear(cycleKey) {
  const lt = getLT();
  const id = cycleIdentity(cycleKey);
  if (!lt._cyCounted) lt._cyCounted = {};
  if (id !== null && lt._cyCounted[cycleKey] === id) return;
  lt._cyCounted[cycleKey] = id;
  const g  = GAMES.find(g => g.endgameModes.some(m => m.cycleKey === cycleKey));
  if (g) {
    const gameKey = g.id + 'LifetimeCycleClears';
    lt[gameKey] = (lt[gameKey] || 0) + 1;
  }
  lt.totalCycleClears = (lt.totalCycleClears || 0) + 1;
  saveLT(lt);
}

function togCy(k, el) {
  if (isCycleExpired(k)) return;   // v5.20: see buildCard — row is locked
  const isWeekly   = CONFIG.cycles[k]?.type === 'weekly';
  const nowCleared = !getCy(k);
  if (isWeekly) setCyWeekly(k, nowCleared);
  else          setCy(k, nowCleared);
  if (nowCleared) { recordCycleClear(k); recordActivity(); }
  const gid = cycleGame(k);
  if (gid) afterChange(gid);
  if (gid && nowCleared) {   // v5.26
    const m = GAMES.find(x => x.id === gid)?.endgameModes.find(x => x.cycleKey === k);
    flashBanked(gid, (m?.name || k).split(' (')[0]);
  }
}

// v5.20 (F8): collapse prefs live in their own key, not the week bucket
// (where they silently reset every Monday). Absent = default (P1 open).
function getColPrefs() {
  try { return JSON.parse(localStorage.getItem(COLK) || '{}'); } catch { return {}; }
}
function togCol(gid) {
  const card  = document.getElementById('card-' + gid);
  const prefs = getColPrefs();
  const now   = card ? !card.classList.contains('collapsed') : !prefs[gid];
  prefs[gid]  = now;
  try { localStorage.setItem(COLK, JSON.stringify(prefs)); } catch {}
  card?.classList.toggle('collapsed', now);
  card?.querySelector('.game-top')?.setAttribute('aria-expanded', String(!now));
}

function updateGlobals() {
  const s = wsFull(); const p = gPct(s);
  const gf = document.getElementById('gbarFill'); if (gf) gf.style.width = p + '%';
  const gp = document.getElementById('gbarPct');  if (gp) gp.textContent = p + '%';
  buildOpsPanel(); buildHorizon();   // v5.24
  updateDispatchBar();
}

function confirmReset() {
  // v5.20 (F5): every game's current week (CZN's is a separate Sunday-
  // anchored bucket) AND each game's current daily bucket. Operator
  // decision, Nov 12 2026. Lifetime counters don't re-count re-ticks
  // (see updateLT), so a reset can't be used to inflate them.
  if (confirm("Reset all of this week's checks — every game's weekly tasks and today's dailies? Lifetime stats, achievements, and cycle clears carry over.")) {
    const a = ld();
    const keys = new Set([wk()]);
    GAMES.forEach(g => { keys.add(wk(g.id)); keys.add(dk(g.id)); });
    keys.forEach(k => { delete a[k]; });
    sv(a); render();
  }
}

function confirmCycleReset() {
  if (confirm('DEBUG: Reset all cycle clear states? Weekly tasks and lifetime stats are unaffected.')) {
    const a = ld();
    Object.keys(a).forEach(k => { if (k.startsWith('CY_')) delete a[k]; });
    sv(a);
    render();
    setSyncStatus('ok', 'Cycle states reset');
  }
}

function initDebugLongPress() {
  const el = document.getElementById('footerVer');
  if (!el) return;
  let timer = null;
  el.addEventListener('touchstart', () => { timer = setTimeout(confirmCycleReset, 600); }, { passive: true });
  el.addEventListener('touchend',   () => clearTimeout(timer));
  el.addEventListener('touchmove',  () => clearTimeout(timer));
  el.addEventListener('mousedown',  () => { timer = setTimeout(confirmCycleReset, 600); });
  el.addEventListener('mouseup',    () => clearTimeout(timer));
  el.addEventListener('mouseleave', () => clearTimeout(timer));
}

// ── SESSION MODE ──
let sessionTimerInterval = null;
let sessionCountdownInterval = null;
let sessionStartTime = null;

function buildSessionList() {
  const s = wsFull();
  const items = [];

  GAMES.forEach(g => {
    g.endgameModes.forEach(m => {
      if (getCy(m.cycleKey) || !isCycleOpen(m.cycleKey)) return;
      const d = daysUntilCycleEnds(m.cycleKey);
      if (d !== null && d <= 2) {
        items.push({
          type: 'cycle',
          gameId: g.id,
          gameShort: g.short,
          accentVar: g.accent,
          label: m.name,
          cycleKey: m.cycleKey,
          days: d,
          meta: d <= 0 ? 'Resets TODAY' : d === 1 ? 'Resets TOMORROW' : d + 'd left',
          urgent: true,
          sortTier: 0,
        });
      }
    });

    const undoneDailies = g.daily
      .map((t, i) => ({ task: t, idx: i }))
      .filter(({ idx }) => !getv(s, g.id, 'daily', idx));

    if (undoneDailies.length > 0) {
      const countdown = resetCountdownLabel(g.id);
      items.push({
        type: 'dailyBlock',
        gameId: g.id,
        gameShort: g.short,
        accentVar: g.accent,
        label: `${undoneDailies.length} ${undoneDailies.length === 1 ? 'daily' : 'dailies'} remaining`,
        meta: `resets in ${countdown}`,
        urgent: false,
        subtasks: undoneDailies,
        expanded: false,
        sortTier: 1,
        days: null,
      });
    }

    g.endgameModes.forEach(m => {
      if (getCy(m.cycleKey) || !isCycleOpen(m.cycleKey)) return;
      const d = daysUntilCycleEnds(m.cycleKey);
      const isUrgent = d !== null && d <= 2;
      if (isUrgent) return;
      if (d === null || d <= 14) {
        items.push({
          type: 'cycle',
          gameId: g.id,
          gameShort: g.short,
          accentVar: g.accent,
          label: m.name,
          cycleKey: m.cycleKey,
          days: d,
          meta: d === null ? 'Weekly reset' : d + 'd left',
          urgent: false,
          sortTier: 2,
        });
      }
    });
  });

  items.sort((a, b) => {
    if (a.sortTier !== b.sortTier) return a.sortTier - b.sortTier;
    if (a.sortTier === 0) {
      const da = a.days === null ? 999 : a.days;
      const db = b.days === null ? 999 : b.days;
      return da - db;
    }
    return 0;
  });

  return items;
}

function renderSessionList() {
  const items = buildSessionList();
  const list  = document.getElementById('sessionList');
  if (!list) return;

  if (!items.length) {
    list.innerHTML = `
      <div class="sm-clear">
        <div class="sm-clear-glyph">✦</div>
        <div class="sm-clear-title">OBJECTIVES CLEAR</div>
        <div class="sm-clear-sub">Good session, Operator.</div>
      </div>`;
    return;
  }

  const expandedBlocks = new Set();
  list.querySelectorAll('.sm-daily-block.expanded').forEach(el => {
    expandedBlocks.add(el.dataset.gameId);
  });

  const rankLabels = ['01','02','03','04','05','06','07','08','09','10'];
  let rank = 0;

  list.innerHTML = items.map(item => {
    const accent    = `var(${item.accentVar})`;
    const rankLabel = rankLabels[rank++] || '—';

    if (item.type === 'cycle') {
      return `<div class="sm-item sm-cycle${item.urgent ? ' sm-urgent' : ''}" data-cycle-key="${item.cycleKey}">
        <div class="sm-accent-bar" style="background:${accent}"></div>
        <div class="sm-item-inner">
          <div class="sm-item-top">
            <span class="sm-rank">${rankLabel}</span>
            <span class="sm-game-tag" style="background:${accent}22;color:${accent}">${item.gameShort}</span>
            <span class="sm-label">${item.label}</span>
            <span class="sm-meta${item.urgent ? ' sm-meta-urgent' : ''}">${item.meta}</span>
          </div>
          <button class="sm-check-btn" style="--item-accent:${accent}" onclick="sessionToggleCycle('${item.cycleKey}', this)">
            <span class="sm-check-icon">○</span>
            <span>Mark cleared</span>
          </button>
        </div>
      </div>`;
    }

    if (item.type === 'dailyBlock') {
      const isExpanded = expandedBlocks.has(item.gameId);
      const subtaskHTML = item.subtasks.map(({ task, idx }) => `
        <div class="sm-subtask" data-game-id="${item.gameId}" data-idx="${idx}" onclick="sessionToggleDaily('${item.gameId}', ${idx}, this)">
          <div class="sm-sub-check" style="border-color:${accent}44"></div>
          <span class="sm-sub-text">${task.t}</span>
          <span class="sm-sub-tag tag-${task.tag}">${task.tag}</span>
        </div>`).join('');

      return `<div class="sm-item sm-daily-block${isExpanded ? ' expanded' : ''}" data-game-id="${item.gameId}">
        <div class="sm-accent-bar" style="background:${accent}"></div>
        <div class="sm-item-inner">
          <div class="sm-item-top sm-expandable" onclick="sessionExpandDaily(this.closest('.sm-daily-block'))">
            <span class="sm-rank">${rankLabel}</span>
            <span class="sm-game-tag" style="background:${accent}22;color:${accent}">${item.gameShort}</span>
            <span class="sm-label">${item.label}</span>
            <span class="sm-meta">${item.meta}</span>
            <span class="sm-expand-arrow">▾</span>
          </div>
          <div class="sm-subtasks">${subtaskHTML}</div>
        </div>
      </div>`;
    }

    return '';
  }).join('');
}

function refreshSessionList() {
  renderSessionList();
  updateSessionCountdowns();
}

function sessionExpandDaily(blockEl) {
  blockEl.classList.toggle('expanded');
}

function sessionToggleDaily(gid, idx, el) {
  if (el.classList.contains('sm-completing')) return;
  el.classList.add('sm-completing');
  setv(gid, 'daily', idx, true);
  recordActivity();   // v5.22 (T1)
  rerenderCard(gid);
  updateGlobals(); buildTodayPanel(); checkAllAchievements(); updateLT();
  updateCurrencyEarned(gid);
  setTimeout(() => { renderSessionList(); updateSessionCountdowns(); }, 350);
}

function sessionToggleCycle(cycleKey, btn) {
  if (btn.classList.contains('sm-completing')) return;
  btn.classList.add('sm-completing');
  const item = btn.closest('.sm-item');
  if (item) item.classList.add('sm-bloom');
  if (isCycleExpired(cycleKey)) { btn.classList.remove('sm-completing'); return; }
  if (CONFIG.cycles[cycleKey]?.type === 'weekly') setCyWeekly(cycleKey, true);
  else                                            setCy(cycleKey, true);
  // v5.16: shared writer — see recordCycleClear() and HANDOFF §8
  recordCycleClear(cycleKey);
  recordActivity();   // v5.22 (T1)
  const gid = cycleGame(cycleKey);
  if (gid) rerenderCard(gid);
  buildTodayPanel(); updateGlobals(); checkAllAchievements(); updateLT();
  if (document.getElementById('view-calendar')?.classList.contains('active')) { renderWeekStrip(); renderWsDayDetail(); }
  setTimeout(() => {
    if (item) item.classList.add('sm-slideout');
    setTimeout(() => { renderSessionList(); updateSessionCountdowns(); }, 500);
  }, 300);
}

function updateSessionCountdowns() {
  const blocks = document.querySelectorAll('.sm-daily-block');
  blocks.forEach(block => {
    const gid = block.dataset.gameId;
    if (!gid) return;
    const meta = block.querySelector('.sm-meta');
    if (meta) meta.textContent = `resets in ${resetCountdownLabel(gid)}`;
  });
  document.querySelectorAll('.sm-cycle').forEach(item => {
    const ck  = item.dataset.cycleKey;
    const d   = daysUntilCycleEnds(ck);
    const meta = item.querySelector('.sm-meta');
    if (meta && d !== null) {
      meta.textContent = d <= 0 ? 'Resets TODAY' : d === 1 ? 'Resets TOMORROW' : d + 'd left';
    }
  });
}

function updateSessionTimer() {
  if (!sessionStartTime) return;
  const elapsed = Math.floor((Date.now() - sessionStartTime) / 1000);
  const m = Math.floor(elapsed / 60);
  const s = elapsed % 60;
  const el = document.getElementById('sessionTimer');
  if (el) el.textContent = `${m}:${String(s).padStart(2,'0')}`;
}

function openSession() {
  const overlay = document.getElementById('sessionOverlay');
  if (!overlay) return;

  overlay.classList.add('sm-poweron');
  setTimeout(() => overlay.classList.remove('sm-poweron'), 460);

  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';

  const fab = document.getElementById('sessionFab');
  if (fab) fab.classList.add('fab-hidden');

  const dateStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'short', day: 'numeric'
  }).toUpperCase();
  const dateEl = document.getElementById('sessionDate');
  if (dateEl) dateEl.textContent = dateStr;

  sessionStartTime = Date.now();
  const timerEl = document.getElementById('sessionTimer');
  if (timerEl) timerEl.textContent = '0:00';

  clearInterval(sessionTimerInterval);
  sessionTimerInterval = setInterval(updateSessionTimer, 1000);

  clearInterval(sessionCountdownInterval);
  sessionCountdownInterval = setInterval(updateSessionCountdowns, 60000);

  renderSessionList();
}

function closeSession() {
  const overlay = document.getElementById('sessionOverlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  document.body.style.overflow = '';

  const fab = document.getElementById('sessionFab');
  if (fab) fab.classList.remove('fab-hidden');

  clearInterval(sessionTimerInterval);
  clearInterval(sessionCountdownInterval);
  sessionStartTime = null;
}

// ── CURRENCY DASHBOARD ──
function calcProjection(gid, balance, pityVal, onGuarantee) {
  const pull   = CONFIG.pulls[gid];
  const weekly = CONFIG.weeklyYields[gid];
  if (!pull) return null;

  const pullsOwned = Math.floor(balance / pull.perPull);

  let pullsToGuarantee;
  if (!pull.has50_50 || onGuarantee) {
    pullsToGuarantee = pull.hardPity - pityVal;
  } else {
    pullsToGuarantee = (pull.hardPity - pityVal) + pull.hardPity;
  }
  pullsToGuarantee = Math.max(1, pullsToGuarantee);

  const pullsNeeded    = Math.max(0, pullsToGuarantee - pullsOwned);
  const currencyNeeded = pullsNeeded * pull.perPull;
  const weeklyIncome   = (weekly.daily || 0) + (weekly.weekly || 0);
  const weeksToGoal    = weeklyIncome > 0 ? Math.ceil(currencyNeeded / weeklyIncome) : null;
  const alreadyEnough  = pullsNeeded === 0;

  return { pullsToGuarantee, pullsNeeded, currencyNeeded, weeksToGoal, alreadyEnough };
}

function buildCurrencySection() {
  const cur  = getCur();
  const pity = getPity();
  const guar = getGuar();
  const s    = wsFull();

  let html = '<div class="currency-grid">';
  GAMES.forEach(g => {
    const pull = CONFIG.pulls[g.id];
    if (!pull) return;
    const balance    = cur[g.id] || 0;
    const pulls      = Math.floor(balance / pull.perPull);
    const pityVal    = pity[g.id] || 0;
    const onGuar     = !!(guar[g.id]);
    const barPct     = Math.min(100, Math.round(balance / (pull.hardPity * pull.perPull) * 100));
    const weekly     = CONFIG.weeklyYields[g.id];
    const earnedSoFar = calcEarned(g.id, s);
    const proj       = calcProjection(g.id, balance, pityVal, onGuar);

    const pityPct = Math.min(100, Math.round(pityVal / pull.hardPity * 100));
    const softPct = pull.softPity ? Math.round(pull.softPity / pull.hardPity * 100) : 70;
    const pityColor = pityVal >= pull.hardPity - 5
      ? 'var(--danger)'
      : pull.softPity && pityVal >= pull.softPity
        ? 'var(--warn)'
        : `var(${g.accent})`;

    let projHTML = '';
    if (proj) {
      if (proj.alreadyEnough) {
        projHTML = `<div class="cc-proj cc-proj-ok">
          <span class="cc-proj-label">Guarantee</span>
          <span class="cc-proj-val" style="color:var(--ok);font-family:'Orbitron',monospace;font-size:11px;font-weight:700">✓ Enough to guarantee</span>
        </div>`;
      } else {
        const weeksStr = proj.weeksToGoal === null ? '—'
          : proj.weeksToGoal === 1 ? '~1 week'
          : `~${proj.weeksToGoal} weeks`;
        projHTML = `<div class="cc-proj">
          <span class="cc-proj-label">To guarantee</span>
          <span class="cc-proj-cost">${proj.currencyNeeded.toLocaleString()} ${pull.currencyShort}</span>
          <span class="cc-proj-weeks">${weeksStr}</span>
        </div>`;
      }
    }

    const guarToggle = pull.has50_50 ? `
      <div class="cc-guar-row">
        <label class="cc-guar-label" for="guar-${g.id}">
          <input type="checkbox" id="guar-${g.id}" ${onGuar ? 'checked' : ''}
            onchange="updateGuar('${g.id}', this.checked)"/>
          On guarantee <span style="color:var(--text-dim)">(lost last 50/50)</span>
        </label>
      </div>` : '';

    html += `<div class="currency-card" style="--accent:var(${g.accent})" data-game-label="${g.short}">
      <div class="cc-header">
        <span class="cc-game">${g.short}</span>
        <span class="cc-currency">${pull.currency}</span>
      </div>
      <div class="cc-total-row">
        <input class="cc-input" type="number" min="0" value="${balance}"
          onchange="updateCurrency('${g.id}',this.value)"
          oninput="updateCurrency('${g.id}',this.value)"
          placeholder="0" title="Enter your current ${pull.currency} balance"/>
        <span class="cc-of">/ ${pull.hardPity * pull.perPull}</span>
        <span style="flex:1"></span>
        <span class="cc-pulls" id="cpulls-${g.id}">${pulls} pulls</span>
      </div>
      <div class="cc-bar"><div class="cc-bar-fill" id="cbar-${g.id}" style="width:${barPct}%"></div></div>
      <div class="cc-pity-row">
        <div class="cc-pity-top">
          <span class="cc-pity-label">Pity</span>
          <span style="display:flex;align-items:center;gap:4px">
            <input class="cc-pity-input" type="number" min="0" max="${pull.hardPity}" value="${pityVal}"
              onchange="updatePity('${g.id}',this.value)"
              title="Pulls since last 5-star"/>
            <span class="cc-pity-label">/ ${pull.hardPity}</span>
          </span>
        </div>
        <div class="cc-pity-gauge">
          <div class="cc-pity-fill" id="cpity-${g.id}" style="width:${pityPct}%;background:${pityColor}"></div>
        </div>
        <div class="cc-pity-labels">
          <span class="cc-pity-lbl">0</span>
          ${pull.softPity ? `<span class="cc-pity-lbl soft" style="margin-left:${softPct}%">soft</span>` : ''}
          <span class="cc-pity-lbl hard" style="margin-left:auto">${pull.hardPity}</span>
        </div>
      </div>
      ${guarToggle}
      ${projHTML}
      ${pullsOutlookHTML(g, balance, proj)}
      <div class="cc-earned">
        <span class="cc-earned-label">Earned from tasks this week</span>
        <span class="cc-earned-val">+${earnedSoFar} ${pull.currencyShort}</span>
      </div>
      <div class="cc-earned" style="margin-top:4px">
        <span class="cc-earned-label">Available this patch (~weekly)</span>
        <span class="cc-earned-val">~${weekly.daily + weekly.weekly} ${pull.currencyShort}/wk</span>
      </div>
      <div class="cc-note">${pull.note}</div>
    </div>`;
  });
  html += '</div>';
  document.getElementById('currencySection').innerHTML = html;
}

// v5.25: what's waiting in the Ledger and where the balance lands by the
// end of the current version (balance + weekly yield × weeks left + unclaimed
// ledger pulls). An estimate — yields are the config averages.
function pullsOutlook(gid, balance) {
  const pull = CONFIG.pulls[gid], wy = CONFIG.weeklyYields[gid];
  const patch = CONFIG.patches.find(p => p.game === gid);
  const days = patch ? daysUntil(patch.ends) : null;
  const waiting = ledgerUnclaimed(gid).pulls;
  if (!pull || days === null || days < 0) return { waiting, byEnd: null };
  const income = ((wy?.daily || 0) + (wy?.weekly || 0)) * days / 7;
  return { waiting, days, ends: patch.ends, byEnd: Math.floor((balance + income) / pull.perPull + waiting) };
}
function pullsOutlookHTML(g, balance, proj) {
  const o = pullsOutlook(g.id, balance);
  const endTxt = o.byEnd === null ? '' : (() => {
    const d = parseDay(o.ends); const lbl = d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : o.ends;
    const ok = proj && o.byEnd >= proj.pullsToGuarantee;
    return `<div class="cc-out"><span class="cc-out-l">By version end (${lbl})</span><span class="cc-out-v">≈${o.byEnd} pulls${proj ? ` <em class="${ok ? 'ok' : 'no'}">${ok ? '✓ covers guarantee' : `${proj.pullsToGuarantee - o.byEnd} short of guarantee`}</em>` : ''}</span></div>`;
  })();
  return `<div class="cc-out"><span class="cc-out-l">Waiting in the Ledger</span><span class="cc-out-v" style="color:var(--warn)">+${fmtPulls(o.waiting)} pulls</span></div>${endTxt}`;
}

function calcEarned(gid, s) {
  const g = GAMES.find(x => x.id === gid); let total = 0;
  g.daily.forEach((t,i)  => { if (getv(s,g.id,'daily',i)  && t.jade) total += t.jade; });
  g.weekly.forEach((t,i) => { if (getv(s,g.id,'weekly',i) && t.jade) total += t.jade; });
  return total;
}

function updateCurrency(gid, val) {
  const cur = getCur();
  cur[gid] = Math.max(0, parseInt(val) || 0);
  saveCur(cur);
  const pull = CONFIG.pulls[gid]; if (!pull) return;

  const barPct = Math.min(100, Math.round(cur[gid] / (pull.hardPity * pull.perPull) * 100));
  const barEl  = document.getElementById('cbar-' + gid);
  if (barEl) barEl.style.width = barPct + '%';

  const pulls    = Math.floor(cur[gid] / pull.perPull);
  const pullsEl  = document.getElementById('cpulls-' + gid);
  if (pullsEl) pullsEl.textContent = pulls + ' pulls';
}

function updatePity(gid, val) {
  const p = getPity(); p[gid] = Math.max(0, parseInt(val) || 0); savePity(p);
  buildCurrencySection();
}
function updateGuar(gid, val) {
  const g = getGuar(); g[gid] = !!val; saveGuar(g);
  buildCurrencySection();
}
function updateCurrencyEarned(gid) {
  const s = wsFull(); const g = GAMES.find(x => x.id === gid);
  const pull = CONFIG.pulls[gid]; if (!pull) return;
  const earned = calcEarned(gid, s);
  document.querySelectorAll('.currency-card').forEach(card => {
    const gameEl = card.querySelector('.cc-game');
    if (gameEl && gameEl.textContent === g.short) {
      const earnedEl = card.querySelectorAll('.cc-earned-val')[0];
      if (earnedEl) earnedEl.textContent = '+' + earned + ' ' + pull.currencyShort;
    }
  });
}

// ── LIFETIME STATS ──
// v5.16: totalTasksCompleted switched from Math.max (which froze at the
// best single week) to a true delta accumulator. _ltSeenCount holds the
// week-count last folded in; each call adds only the positive difference,
// and the snapshot resets at week rollover so a new week's first task
// isn't read as a negative delta. Single owner (updateLT) preserved —
// see HANDOFF §8.
function updateLT() {
  const s  = wsFull();
  const lt = getLT();
  if (!lt.deployDate) lt.deployDate = new Date().toISOString().slice(0, 10);

  const weekKey = wk();

  // v5.20 (F3): per-task latch replaces the week-level delta accumulator.
  // The old `count now − count last seen` re-counted any task that was
  // unticked and ticked again. Each ticked task is identified by the bucket
  // it lives in (its game's current dk/wk) + game + type + index, and counted
  // the first time it is seen ticked. Ids whose bucket is no longer current
  // are dropped, so the set stays small (≤ one week of tasks).
  const a = ld();
  const ticked = [];
  const liveKeys = new Set();
  GAMES.forEach(g => {
    const dK = dk(g.id), wK = wk(g.id);
    liveKeys.add(dK); liveKeys.add(wK);
    g.daily.forEach((_, i)  => { if (a[dK]?.[g.id]?.daily?.[i])  ticked.push(`${dK}|${g.id}|d|${i}`); });
    g.weekly.forEach((_, i) => { if (a[wK]?.[g.id]?.weekly?.[i]) ticked.push(`${wK}|${g.id}|w|${i}`); });
  });
  let seen = lt._ltSeenTasks;
  if (!seen) {
    // Upgrade from v5.19: whatever is ticked right now was already counted by
    // the old accumulator. Seed without counting. Owned here (HANDOFF §8).
    seen = {};
    ticked.forEach(id => { seen[id] = 1; });
  } else {
    ticked.forEach(id => {
      if (!seen[id]) {
        seen[id] = 1; lt.totalTasksCompleted = (lt.totalTasksCompleted || 0) + 1;
        // v5.25: currency from paid tasks, counted once with the task.
        const [, gid, kind, idx] = id.split('|');
        const t = GAMES.find(x => x.id === gid)?.[kind === 'd' ? 'daily' : 'weekly']?.[+idx];
        if (t?.jade) { if (!lt.dailyCurrencyBanked) lt.dailyCurrencyBanked = {}; lt.dailyCurrencyBanked[gid] = (lt.dailyCurrencyBanked[gid] || 0) + t.jade; }
      }
    });
  }
  Object.keys(seen).forEach(id => { if (!liveKeys.has(id.split('|')[0])) delete seen[id]; });
  lt._ltSeenTasks = seen;
  delete lt._ltSeenWeek; delete lt._ltSeenCount;

  lt.currentStreak = getStreak();
  lt.longestStreak = Math.max(lt.longestStreak || 0, getStreak());

  if (!lt.dailyCompletions || lt.dailyCompletions._week !== weekKey) {
    lt.dailyCompletions = { _week: weekKey };
  }
  if (!lt._dcSeen) lt._dcSeen = {};
  GAMES.forEach(g => {
    const dayKey = dk(g.id);
    if (allDaily(g.id, s) && lt._dcSeen[g.id] !== dayKey) {
      lt._dcSeen[g.id] = dayKey;
      lt.dailyCompletions[g.id] = (lt.dailyCompletions[g.id] || 0) + 1;
    }
  });

  // v5.22 (T9): consecutive WW weeks with the Tacet Discord weekly done.
  // Owned here (HANDOFF §8). A week counts once, the first time it is seen
  // done; the run continues only from the week immediately before.
  const ti = tacetIdx();
  if (ti >= 0 && getv(null, 'ww', 'weekly', ti)) {
    const cur = wk('ww');
    const tr  = lt.tacetRun || { week: '', run: 0 };
    if (tr.week !== cur) {
      lt.tacetRun = { week: cur, run: tr.week === prevWeekKey(cur) ? tr.run + 1 : 1 };
    }
  }

  // v5.25: full-sweep run — consecutive local days with every game's
  // dailies done (v_sweep). Owned here.
  if (GAMES.every(g => allDaily(g.id))) {
    const today = localISO(), sr = lt.sweepRun || { day: '', run: 0 };
    if (sr.day !== today) lt.sweepRun = { day: today, run: sr.day === yesterdayISO() ? sr.run + 1 : 1 };
  }
  // v5.25: patches closed clean (v_patches). Ledger events are registered
  // while live (_ledgerSeen); when a game's patch version changes, the old
  // patch's registered items are checked against the claims store. A patch
  // with nothing to claim leaves the run alone. Owned here.
  if (!lt._ledgerSeen) lt._ledgerSeen = {};
  ledgerEvents().forEach(e => { lt._ledgerSeen[e.id] = { g: e.game, ends: e.ends }; });
  if (!lt._patchSeen) lt._patchSeen = {};
  const claims = getClaims();
  CONFIG.patches.forEach(p => {
    const prev = lt._patchSeen[p.game];
    if (prev && prev.version !== p.version) {
      const items = Object.keys(lt._ledgerSeen).filter(id => lt._ledgerSeen[id].g === p.game && lt._ledgerSeen[id].ends <= prev.ends);
      if (items.length) lt.cleanPatchRun = items.every(id => claims[id]?.claimed) ? (lt.cleanPatchRun || 0) + 1 : 0;
      items.forEach(id => delete lt._ledgerSeen[id]);
    }
    lt._patchSeen[p.game] = { version: p.version, ends: p.ends };
  });

  lt.hasNote = !!(localStorage.getItem(NK)?.length > 3 || localStorage.getItem(QNK)?.length > 3);
  saveLT(lt);
  markSavedLocally();
}

// ── LOCAL SAVE INDICATOR ──
// v5.15: Notion sync removed. The record-sync dot in the NEXUS RECORD
// panel is repurposed as an on-device save indicator. setSyncStatus is
// retained — it was already used for non-sync messages ("Cycle states
// reset") and now reports local save state.
function markSavedLocally() {
  const t = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  setSyncStatus('ok', 'Saved locally · ' + t);
}

function setSyncStatus(state, msg) {
  const dot = document.getElementById('syncDot');
  const m   = document.getElementById('syncMsg');
  if (!dot || !m) return;
  dot.className = 'sync-dot' + (state==='pending'?' pending':state==='err'?' err':'');
  m.textContent = msg;
  if (state === 'ok') {
    dot.style.transform = 'scale(1.6)';
    setTimeout(() => { dot.style.transform = 'scale(1)'; }, 600);
  }
}

function initSyncStatus() {
  setSyncStatus('idle', 'Local archive — data stored on this device');
}

// ── LOCAL ARCHIVE BACKUP (v5.16) ──
// localStorage is the only copy of the NEXUS RECORD. These functions
// export every nexus_v53* key as a single timestamped JSON file and
// restore it. The PIN (nexus_pin) is deliberately EXCLUDED — the file
// carries no credential, so a restore re-enters the PIN at the gate.
// Import REPLACES all tracked keys (confirmed twice); merge semantics
// for divergent lifetime stats would be guesswork.

const BACKUP_KEYS = [
  SK, LTK, NK, CNK, QNK, STRK, PREVWK, CURK, PITYK, GUARK, FDK, COLK, CLMK,
];
const BACKUP_FORMAT = 1;

function exportBackup() {
  try {
    const payload = {
      _format:    BACKUP_FORMAT,
      _app:       'NEXUS',
      _version:   CONFIG.version,
      _exported:  new Date().toISOString(),
      data: {},
    };
    BACKUP_KEYS.forEach(k => {
      const v = localStorage.getItem(k);
      if (v !== null) payload.data[k] = v;
    });

    // Local date, not UTC: toISOString() would stamp an evening export
    // in a UTC-behind timezone with tomorrow's date. Matches dk()/wk().
    const now   = new Date();
    const stamp = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
                    .toISOString().slice(0, 10);
    const blob  = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url   = URL.createObjectURL(blob);
    const a     = document.createElement('a');
    a.href = url;
    a.download = `nexus-backup-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    try { localStorage.setItem(BAKK, new Date().toISOString()); } catch {}
    renderBackupAge();
    setSyncStatus('ok', 'Backup exported · ' + stamp);
  } catch (e) {
    setSyncStatus('err', 'Export failed — try again');
  }
}

function handleImportFile(ev) {
  const file = ev.target.files && ev.target.files[0];
  ev.target.value = '';           // allow re-selecting the same file
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    let payload;
    try {
      payload = JSON.parse(reader.result);
    } catch {
      alert('That file could not be read as JSON. Make sure it is a NEXUS backup file.');
      return;
    }
    applyImport(payload);
  };
  reader.onerror = () => alert('Could not read that file.');
  reader.readAsText(file);
}

function applyImport(payload) {
  // Validate shape before touching anything
  if (!payload || payload._app !== 'NEXUS' || !payload.data || typeof payload.data !== 'object') {
    alert('That does not look like a NEXUS backup file. Nothing was changed.');
    return;
  }
  // `undefined > 1` is false, so a missing _format used to pass this
  // guard and restore anyway. Require a real number.
  if (typeof payload._format !== 'number') {
    alert('That backup file is missing its format version and may be corrupt. Nothing was changed.');
    return;
  }
  if (payload._format > BACKUP_FORMAT) {
    alert('That backup was made by a newer version of NEXUS than this one. Nothing was changed.');
    return;
  }

  const keys = Object.keys(payload.data).filter(k => BACKUP_KEYS.includes(k));
  if (!keys.length) {
    alert('That backup contains no NEXUS data. Nothing was changed.');
    return;
  }

  // Summarise what is coming in so the confirmation is informed
  let summary = '';
  try {
    const lt = JSON.parse(payload.data[LTK] || '{}');
    summary = `\n\nBackup contains:\n· ${lt.totalTasksCompleted || 0} tasks completed\n· ${lt.totalCycleClears || 0} cycle clears\n· ${Object.keys(lt.unlockedAch || {}).length} achievements\n· Best streak ${lt.longestStreak || 0}`;
  } catch {}

  const when = payload._exported ? payload._exported.slice(0, 10) : 'unknown date';
  if (!confirm(`Restore backup from ${when}?\n\nThis REPLACES all current NEXUS data on this device — tasks, cycle clears, lifetime stats, achievements, currency, and notes.${summary}`)) return;
  if (!confirm('This cannot be undone. Restore now?')) return;

  try {
    // Clear tracked keys first so anything absent from the backup is
    // genuinely removed rather than left behind as a stale remnant.
    BACKUP_KEYS.forEach(k => { try { localStorage.removeItem(k); } catch {} });
    keys.forEach(k => localStorage.setItem(k, payload.data[k]));
  } catch (e) {
    alert('Restore failed partway through. Your data may be incomplete — re-import the backup file.');
    return;
  }

  alert('Restore complete. NEXUS will reload.');
  location.reload();
}

function renderBackupAge() {
  const el = document.getElementById('rbAge');
  if (!el) return;
  let last = null;
  try { last = localStorage.getItem(BAKK); } catch {}

  if (!last) {
    el.textContent = 'Never backed up';
    el.className = 'rb-age never';
    return;
  }
  const days = Math.floor((Date.now() - new Date(last)) / 86400000);
  el.textContent = days <= 0 ? 'Backed up today'
    : days === 1 ? 'Backed up yesterday'
    : `Backed up ${days}d ago`;
  el.className = 'rb-age' + (days >= 14 ? ' stale' : '');
}

// ── ACHIEVEMENT CHECKING ──
let achTimer = null;
const ACH_DEBOUNCE_SIGNAL    = 5000;
const ACH_DEBOUNCE_OPERATIVE = 60000;
const ACH_MIN_TASKS = 2;

// v5.22 (T5): three debounced passes instead of one. Dispatches (5s) are
// scheduled first so the SIGNAL/OPERATIVE+ passes read this tap's latch.
// The old single timer used 60s whenever any OPERATIVE+ was still locked —
// which is always — so the SIGNAL 5s rule never applied.
let dispTimer = null, achSignalTimer = null;
function checkAllAchievements() {
  clearTimeout(dispTimer); clearTimeout(achSignalTimer); clearTimeout(achTimer);
  dispTimer      = setTimeout(checkDispatches, ACH_DEBOUNCE_SIGNAL);
  achSignalTimer = setTimeout(() => evaluateAchievements(t => t === 'signal'), ACH_DEBOUNCE_SIGNAL);
  achTimer       = setTimeout(() => evaluateAchievements(t => t !== 'signal'), ACH_DEBOUNCE_OPERATIVE);
}
function evaluateAchievements(tierFilter) {
  const s2 = wsFull(); const lt2 = getLT();
  if (!lt2.unlockedAch) lt2.unlockedAch = {};
  const currentTasks = totalDone(s2);
  let changed = false;
  ACHIEVEMENTS.forEach(a => {
    if (!tierFilter(a.tier) || lt2.unlockedAch[a.id]) return;
    if (a.tier !== 'signal' && currentTasks < ACH_MIN_TASKS) return;
    try {
      if (a.check(s2, lt2)) {
        lt2.unlockedAch[a.id] = a.tier; changed = true;
        showAchToast(a);   // v5.26: OPERATIVE+ -> full-screen moment
      }
    } catch {}
  });
  if (changed) {
    const tiers = ['signal','operative','vanguard','phantom'];
    lt2.highestTier = tiers.reduce((h,t) => Object.values(lt2.unlockedAch).includes(t) ? t : h, 'signal');
    saveLT(lt2); renderAchievements();
  }
}
// Owner of unlockedDispatches and totalDispatchesEarned (HANDOFF §8).
function checkDispatches() {
  const s2 = wsFull(); const lt2 = getLT();
  let changed = false;
  // DISPATCHES are WEEKLY commendations and must reset each Monday.
  // Before v5.18 this latch was a flat map in lifetime state that nothing
  // ever cleared, so each dispatch could be earned exactly once EVER:
  // totalDispatchesEarned capped at DISPATCHES.length permanently and the
  // toasts went silent after the first few weeks. It is now scoped to a
  // week key and reset on rollover.
  const curWeek = wk();
  let ud = lt2.unlockedDispatches;
  if (!ud || typeof ud.week !== 'string' || !ud.ids) {
    // Migrate the pre-v5.18 flat map by CARRYING its ids into the current
    // week rather than discarding them. Discarding would re-fire a toast
    // for every already-earned dispatch on the first tap after upgrading
    // — up to DISPATCHES.length of them at once, which overflows the
    // toast stack on a phone — and would double-count them into
    // totalDispatchesEarned. Proper weekly resets begin at the next
    // rollover.
    const legacy = (ud && typeof ud === 'object') ? ud : {};
    const ids = {};
    Object.keys(legacy).forEach(k => { if (legacy[k] === true) ids[k] = true; });
    ud = { week: curWeek, ids };
  }
  if (ud.week !== curWeek) ud = { week: curWeek, ids: {} };
  lt2.unlockedDispatches = ud;
  DISPATCHES.forEach(d => {
    if (!ud.ids[d.id] && checkDispatch(d, s2, lt2)) {
      ud.ids[d.id] = true; changed = true;
      showDispatchToast(d, Object.keys(ud.ids).length);
      lt2.totalDispatchesEarned = (lt2.totalDispatchesEarned||0) + 1;
    }
  });
  // Saved every pass: a rolled week replaces the latch even when nothing
  // new was earned, and a stale week must not linger in storage.
  saveLT(lt2);
  if (changed) renderAchievements();
  updateDispatchBar();
}

// ── TOASTS + REWARD MOMENTS (v5.26 — B+ stage 4) ──
// Every moment here is DISPLAY ONLY. Each one is fired by the existing owner
// of the fact it celebrates, at the moment that owner flips it:
//   - Dispatch-earned banner  <- checkDispatches() (week latch flips once)
//   - Permanent unlock        <- evaluateAchievements() (unlockedAch flips once)
//   - +currency banked chip   <- clearNext() / togT() / togCy() (a tap)
//   - Front secured / streak at risk <- derived on render, never stored
// No moment writes state, so a reload, a re-render or a second Clear cannot
// make one fire twice (HANDOFF §8 — v5.26 adds no tracked fields).
const MOMENTS = { topQ: [], topBusy: false, fullQ: [], fullOpen: false, fired: [] };
const FULLSCREEN_TIERS = ['operative', 'vanguard', 'phantom'];   // SIGNAL stays a toast
const TIER_COLOR = { signal: 'var(--signal)', operative: 'var(--operative)', vanguard: 'var(--vanguard)', phantom: 'var(--phantom)' };
function noteMoment(kind, id) { MOMENTS.fired.push(kind + ':' + id); if (MOMENTS.fired.length > 20) MOMENTS.fired.shift(); }

// Drawn tier badge (replaces the emoji icons). One hexagon family with the
// Dispatch shelf: SIGNAL one chevron, OPERATIVE two, VANGUARD three,
// PHANTOM a four-point star. Locked = outline in the tier colour.
const BADGE_GLYPH = {
  signal:    'M8 17l4-4 4 4',
  operative: 'M8 14.5l4-4 4 4M8 19l4-4 4 4',
  vanguard:  'M8 12l4-4 4 4M8 16.5l4-4 4 4M8 21l4-4 4 4',
  phantom:   'M12 6.5l1.6 5.3 5.4 2.2-5.4 2.2L12 21.5l-1.6-5.3L5 14l5.4-2.2z',
};
function achBadge(tier, unlocked, size) {
  const w = size || 24, h = Math.round(w * 28 / 24);
  const c = TIER_COLOR[tier] || 'var(--text-mid)';
  const hex = 'M12 1 23 7.5v13L12 27 1 20.5v-13z';
  const g = BADGE_GLYPH[tier] || BADGE_GLYPH.signal;
  const glyph = tier === 'phantom'
    ? `<path d="${g}" style="fill:${unlocked ? '#07080b' : c}"/>`
    : `<path d="${g}" fill="none" style="stroke:${unlocked ? '#07080b' : c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<svg class="tbadge${unlocked ? ' on' : ''}" width="${w}" height="${h}" viewBox="0 0 24 28" aria-hidden="true" style="--tc:${c}">`
    + `<path d="${hex}" style="fill:${unlocked ? c : 'transparent'};stroke:${c}" stroke-width="1.4"${unlocked ? '' : ' stroke-opacity="0.55"'}/>${glyph}</svg>`;
}

function showAchToast(ach) {
  if (FULLSCREEN_TIERS.includes(ach.tier)) { queueUnlock(ach); return; }
  noteMoment('toast', ach.id);
  const wrap = document.getElementById('toastWrap');
  if (!wrap) return;
  const el   = document.createElement('div');
  el.className = `toast ${ach.tier}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `<div class="t-icon">${achBadge(ach.tier, true, 26)}</div>
    <div><div class="t-tier">${ach.tier.toUpperCase()} unlocked</div>
    <div class="t-name">${ach.name}</div>
    <div class="t-flavor">${ach.flavor.slice(0,90)}${ach.flavor.length>90?'…':''}</div></div>`;
  wrap.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 500); }, 4500);
}

// Dispatch earned: slides down from the top for 4s. Several at once queue
// one after another instead of stacking over the tracker.
function showDispatchToast(d, nth) {
  MOMENTS.topQ.push({ d, nth }); noteMoment('dispatch', d.id);
  if (!MOMENTS.topBusy) nextTopMoment();
}
function nextTopMoment() {
  const m = MOMENTS.topQ.shift();
  const host = document.getElementById('momentTop');
  if (!m || !host) { MOMENTS.topBusy = false; return; }
  MOMENTS.topBusy = true;
  host.innerHTML = `<div class="mt-banner" role="status">
      <span class="mt-hex" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 18 18"><path d="M4 9.5l3.2 3.2L14 5.5" fill="none" stroke="#07080b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
      <div class="mt-body"><div class="mt-lbl">Dispatch earned${m.nth ? ` · ${m.nth} of ${DISPATCHES.length}` : ''}</div>
      <div class="mt-name">${m.d.name}</div><div class="mt-cond">${m.d.condition}</div></div></div>`;
  host.classList.add('show');
  setTimeout(() => { host.classList.remove('show'); setTimeout(nextTopMoment, 350); }, 4000);
}

// Permanent achievement (OPERATIVE and up): a full-screen moment, tap
// anywhere or Continue to dismiss; queued ones follow.
function queueUnlock(ach) {
  MOMENTS.fullQ.push(ach); noteMoment('unlock', ach.id);
  if (!MOMENTS.fullOpen) nextUnlockMoment();
}
function nextUnlockMoment() {
  const a  = MOMENTS.fullQ.shift();
  const ov = document.getElementById('unlockMoment');
  if (!a || !ov) { MOMENTS.fullOpen = false; return; }
  MOMENTS.fullOpen = true;
  const lt = getLT(); const ul = lt.unlockedAch || {};
  const got = ACHIEVEMENTS.filter(x => ul[x.id]).length;
  const nu  = nextUnlock(lt);
  const tierName = a.tier[0].toUpperCase() + a.tier.slice(1);
  ov.className = 'unlock-moment show ' + a.tier;
  ov.innerHTML = `<div class="um-card" role="dialog" aria-modal="true" aria-labelledby="umName">
      <div class="um-badge">${achBadge(a.tier, true, 64)}</div>
      <div class="um-tier">${tierName} unlocked</div>
      <div class="um-name" id="umName">${a.name}</div>
      <div class="um-flavor">“${a.flavor}”</div>
      <div class="um-meta">${got} of ${ACHIEVEMENTS.length} unlocked${nu ? ` · next: ${nu.a.name} (${nu.target === 100 ? nu.cur + '%' : nu.cur + '/' + nu.target})` : ''}</div>
      <button type="button" class="um-btn" onclick="closeUnlockMoment()">Continue</button>
    </div>`;
  ov.onclick = e => { if (e.target === ov) closeUnlockMoment(); };
  setTimeout(() => ov.querySelector('.um-btn')?.focus(), 50);
  if (a.tier === 'phantom') triggerPhantomFlash();
}
function closeUnlockMoment() {
  const ov = document.getElementById('unlockMoment');
  if (ov) { ov.className = 'unlock-moment'; ov.innerHTML = ''; }
  MOMENTS.fullOpen = false;
  if (MOMENTS.fullQ.length) setTimeout(nextUnlockMoment, 250);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && MOMENTS.fullOpen) closeUnlockMoment(); });

// +currency banked chip after a completion. Lives 2.6s in the card's meta
// row; survives re-renders inside that window because buildCard reads it.
let _chip = null;
function flashBanked(gid, text, pay) {
  _chip = { gid, text, pay: pay || 0, until: Date.now() + 2600 };
  noteMoment('chip', gid);
  rerenderCard(gid);
  setTimeout(() => { if (_chip && _chip.gid === gid && Date.now() >= _chip.until) { _chip = null; rerenderCard(gid); } }, 2700);
}
function chipText(c) {
  return c.pay ? `+${c.pay} ${currencyShort(c.gid)} banked · ${c.text} cleared` : `${c.text} cleared`;
}

// Front secured: currency this game's paid tasks banked in its current week
// (dailies across the week's day keys + weeklies). Derived, never stored.
function weekCurrency(gid, all) {
  const a = all || ld();
  const g = GAMES.find(x => x.id === gid);
  if (!g) return 0;
  const wKey = wk(gid);
  const start = new Date(wKey.replace(/^W(CZN)?/, '') + 'T00:00:00Z');
  let n = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(start); d.setUTCDate(d.getUTCDate() + i);
    const key = 'D' + d.toISOString().slice(0, 10) + '-' + gid;
    g.daily.forEach((t, j) => { if (t.jade && a[key]?.[gid]?.daily?.[j]) n += t.jade; });
  }
  g.weekly.forEach((t, j) => { if (t.jade && a[wKey]?.[gid]?.weekly?.[j]) n += t.jade; });
  return n;
}

// Streak at risk: the quickest open daily, scored login/check-in first, then
// claim/collect, then game priority. null if every daily is ticked.
function fastestDaily(all) {
  all = all || ld();
  const score = t => /log ?in|check-in/i.test(t) ? 0 : /claim|collect/i.test(t) ? 1 : 2;
  const c = [];
  GAMES.forEach(g => g.daily.forEach((t, i) => {
    if (!getv(null, g.id, 'daily', i, all)) c.push({ gid: g.id, idx: i, short: g.short, text: t.t.split(' — ')[0], s: score(t.t), p: g.priority });
  }));
  c.sort((a, b) => a.s - b.s || a.p - b.p || a.idx - b.idx);
  return c[0] || null;
}
function streakRisk() {
  const st = readStreak(); const n = getStreak();
  if (!n || st.last === localISO()) return null;
  const mid = new Date(); mid.setHours(24, 0, 0, 0);
  const mins = Math.max(0, Math.round((mid - new Date()) / 60000));
  if (mins >= 120) return null;
  return { count: n, left: `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`, fastest: fastestDaily() };
}
function holdStreak() {
  const f = fastestDaily();
  if (!f) return;
  setv(f.gid, 'daily', f.idx, true);
  recordActivity();
  afterChange(f.gid);
}

function triggerPhantomFlash() {
  const el = document.getElementById('phantomFlash');
  if (!el) return;
  el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 1200);
}

// ── END OF WEEK MODAL ──
// Returns the storage keys belonging to the week that just ended, for one
// game. `prevAnchorISO` is the YYYY-MM-DD Monday anchor taken from the
// generic previous week key. CZN's week starts the PRECEDING Sunday at
// 18:00 UTC, so its anchor is one day earlier; every other game is
// Monday-anchored. Daily keys are the 7 consecutive dates from that anchor
// — dk() has already done the reset-hour shifting at write time, so the
// dates are directly comparable.
function prevWeekKeys(gid, prevAnchorISO) {
  const anchor = new Date(prevAnchorISO + 'T00:00:00Z');
  if (gid === 'czn') anchor.setUTCDate(anchor.getUTCDate() - 1);
  const iso = d => d.toISOString().slice(0, 10);
  const weekKey   = (gid === 'czn' ? 'WCZN' : 'W') + iso(anchor);
  const dailyKeys = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(anchor); d.setUTCDate(d.getUTCDate() + i);
    dailyKeys.push('D' + iso(d) + '-' + gid);
  }
  return { weekKey, dailyKeys };
}

function checkWeekRollover() {
  const prev    = localStorage.getItem(PREVWK);
  const current = wk();
  if (prev && prev !== current) {
    const a = ld();
    const prevAnchor = prev.slice(1);   // strip the leading 'W'
    let t = 0, d = 0;
    GAMES.forEach(g => {
      // v5.18: was reading weeklies from a[prev] (the GENERIC key), which
      // meant CZN's 10 weekly tasks — half the total — were counted in the
      // denominator but could never be found. And the daily loop scanned
      // EVERY 'D' key ever stored rather than the 7 from the week that
      // ended, so the denominator grew without bound. Together those made
      // the same quality of week report a different number depending only
      // on how long the app had been installed, and totalPerfectWeeks
      // under-fired early then falsely over-fired later.
      const { weekKey, dailyKeys } = prevWeekKeys(g.id, prevAnchor);
      g.weekly.forEach((_,i) => { t++; if (a[weekKey]?.[g.id]?.weekly?.[i]) d++; });
      dailyKeys.forEach(dKey => {
        g.daily.forEach((_,i) => { t++; if (a[dKey]?.[g.id]?.daily?.[i]) d++; });
      });
    });
    const prevPct  = t > 0 ? Math.round(d/t*100) : 0;
    // v5.22 (T4): clears STAMPED inside the week that ended (Mon–Sun, local
    // stamp dates), not whatever happens to be cleared right now.
    const endD = parseDay(prevAnchor); if (endD) endD.setDate(endD.getDate() + 6);
    const prevEnd = endD ? localISO(endD) : prevAnchor;
    let prevCyc = 0;
    GAMES.forEach(g => g.endgameModes.forEach(m => {
      const e = a['CY_' + m.cycleKey];
      if (e?.cleared && e.date >= prevAnchor && e.date <= prevEnd) prevCyc++;
    }));
    const lt = getLT();

    // Dispatches earned during the week that ended are read from the latch,
    // which is week-scoped and has NOT yet been rolled: this function runs
    // at init, before any checkAllAchievements(). Recomputing them here
    // would be wrong — the dispatch predicates are day-scoped and would
    // evaluate against today. If the latch belongs to some older week (the
    // app wasn't opened for a while) we report 0 rather than a wrong number.
    const ud = lt.unlockedDispatches;
    const prevDisp = (ud && ud.week === prev && ud.ids) ? Object.keys(ud.ids).length : 0;

    if (prevPct >= 100) {
      lt.totalPerfectWeeks = (lt.totalPerfectWeeks || 0) + 1;
    }
    lt.weeksTracked = (lt.weeksTracked || 0) + 1;
    saveLT(lt);

    document.getElementById('modalSub').textContent = `${prev} is complete. Add a highlight before it archives.`;
    document.getElementById('modalStats').innerHTML = `
      <div class="ms"><div class="ms-val">${prevPct}%</div><div class="ms-lbl">Completion</div></div>
      <div class="ms"><div class="ms-val">${prevDisp}</div><div class="ms-lbl">Dispatches</div></div>
      <div class="ms"><div class="ms-val">${prevCyc}</div><div class="ms-lbl">Cycle Clears</div></div>`;
    document.getElementById('weekModal').classList.add('show');
  }
  localStorage.setItem(PREVWK, current);
}

function closeModal(save) {
  const highlight = document.getElementById('modalHighlight').value;
  if (save && highlight) {
    const lt = getLT();
    if (!lt.highlights) lt.highlights = [];
    lt.highlights.push({ week: localStorage.getItem(PREVWK), text: highlight, date: new Date().toISOString() });
    saveLT(lt);
    markSavedLocally();
  }
  document.getElementById('weekModal').classList.remove('show');
  document.getElementById('modalHighlight').value = '';
}

// ── ACHIEVEMENTS VIEW ──
function renderAchievements() {
  const lt  = getLT(); const s = wsFull();
  const ul  = lt.unlockedAch || {};
  const tier = lt.highestTier || 'signal';
  const tierEl = document.getElementById('recordTier');
  if (tierEl) { tierEl.textContent = tier.toUpperCase(); tierEl.className = 'record-tier tier-' + tier; }
  const rg = document.getElementById('recordGrid');
  if (rg) rg.innerHTML = [
    { v: lt.totalTasksCompleted||0,     l: 'Tasks Completed' },
    { v: lt.totalCycleClears||0,        l: 'Cycle Clears' },
    { v: lt.longestStreak||0,           l: 'Best Streak' },
    { v: lt.currentStreak||getStreak(), l: 'Current Streak' },
    { v: lt.totalPerfectWeeks||0,       l: 'Perfect Weeks' },
    { v: lt.weeksTracked||0,            l: 'Weeks Tracked' },
    { v: lt.totalDispatchesEarned||0,   l: 'Dispatches Earned' },
    { v: lt.deployDate||'—',            l: 'Deployed' },
  ].map(s => `<div class="record-stat"><div class="rs-val">${s.v}</div><div class="rs-lbl">${s.l}</div></div>`).join('');

  const syncMsgEl = document.getElementById('syncMsg');
  if (syncMsgEl && (syncMsgEl.textContent === '—' || syncMsgEl.textContent === '')) {
    initSyncStatus();
  }

  renderBackupAge();   // v5.16

  const dg = document.getElementById('dispatchGrid');
  const earnedIds = earnedDispatchIds(lt);   // v5.22 (T2): earned this week
  if (dg) dg.innerHTML = DISPATCHES.map(d => {
    const earned = !!earnedIds[d.id];
    return `<div class="dw-card${earned?' earned':''}">
      <div class="dw-check"></div>
      <div><div class="dw-name">${d.name}</div><div class="dw-cond">${d.condition}</div></div>
    </div>`;
  }).join('');

  const TC = { signal:'var(--signal)', operative:'var(--operative)', vanguard:'var(--vanguard)', phantom:'var(--phantom)' };
  let html = '';
  ['signal','operative','vanguard','phantom'].forEach(t => {
    const achs   = ACHIEVEMENTS.filter(a => a.tier === t);
    const ucount = achs.filter(a => ul[a.id]).length;
    html += `<div class="tier-section">
      <div class="tier-hdr">
        <div class="tier-name" style="color:${TC[t]}">${t.toUpperCase()}</div>
        <div class="tier-line" style="background:linear-gradient(90deg,${TC[t]}44,transparent)"></div>
        <div class="tier-count">${ucount}/${achs.length}</div>
      </div>
      <div class="ach-grid">`;
    achs.forEach(a => {
      const isU = !!ul[a.id];
      html += `<div class="ach-card${isU?' unlocked '+a.tier:''}">
        <div class="ach-icon">${achBadge(a.tier, isU, 26)}</div>
        <div class="ach-body">
          <div class="ach-name">${a.name}</div>
          <div class="ach-flavor">${a.flavor}</div>
          <div class="ach-meta">
            <span class="ach-tier-badge" style="background:${TC[a.tier]}22;color:${TC[a.tier]}">${a.tier.toUpperCase()}</span>
            <span class="ach-game-badge">${a.game}</span>
          </div>
        </div>
      </div>`;
    });
    html += '</div></div>';
  });
  const pa = document.getElementById('permAch'); if (pa) pa.innerHTML = html;
}

// ── CALENDAR ──
function resetCountdownLabel(gameId) {
  const rt = CONFIG.resetTimes[gameId];
  if (!rt || rt.dailyUTC === null) {
    const now = new Date();
    const next = new Date(now);
    const day = now.getUTCDay();
    const daysUntilSun = day === 0 ? 7 : 7 - day;
    next.setUTCDate(now.getUTCDate() + daysUntilSun);
    next.setUTCHours(18, 0, 0, 0);
    if (day === 0 && now.getUTCHours() < 18) {
      next.setUTCDate(now.getUTCDate());
      next.setUTCHours(18, 0, 0, 0);
    }
    const diff = next - now;
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  }
  const now = new Date();
  const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), rt.dailyUTC, 0, 0));
  if (now >= next) next.setUTCDate(next.getUTCDate() + 1);
  const diff = next - now;
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function buildFeaturedDay() {
  const s   = wsFull();
  const now = new Date();
  const CYCLE_MINS = 30;

  const urgent   = [];
  const normal   = [];
  const canWait  = [];

  GAMES.forEach(g => {
    const accent = `var(${g.accent})`;

    g.endgameModes.forEach(m => {
      if (getCy(m.cycleKey)) return;
      if (!isCycleOpen(m.cycleKey)) return;
      const d = daysUntilCycleEnds(m.cycleKey);
      if (d !== null && d <= 2) {
        urgent.push({
          game: g.short, label: m.name, color: accent,
          meta: d <= 0 ? 'Resets TODAY' : d === 1 ? 'Resets TOMORROW' : d + 'd left',
          mins: CYCLE_MINS, urgent: true
        });
      } else if (d === null || d <= 14) {
        normal.push({
          game: g.short, label: m.name, color: accent,
          meta: d === null ? 'Weekly reset' : d + 'd left',
          mins: CYCLE_MINS, urgent: false
        });
      } else {
        canWait.push({
          game: g.short, label: m.name, color: accent,
          meta: d + 'd left'
        });
      }
    });

    const undoneDailies = g.daily.filter((_,i) => !getv(s, g.id, 'daily', i));
    if (undoneDailies.length > 0) {
      const countdown = resetCountdownLabel(g.id);
      normal.push({
        game: g.short,
        label: `${undoneDailies.length} ${undoneDailies.length === 1 ? 'daily' : 'dailies'} remaining`,
        color: accent,
        meta: `resets in ${countdown}`,
        mins: Math.round(g.dailyLoad * 60 * (undoneDailies.length / g.daily.length)),
        urgent: false,
        isDailies: true,
        tasks: undoneDailies.map(t => t.t)
      });
    }
  });

  urgent.sort((a, b) => {
    const da = a.meta.includes('TODAY') ? 0 : a.meta.includes('TOMORROW') ? 1 : 2;
    const db = b.meta.includes('TODAY') ? 0 : b.meta.includes('TOMORROW') ? 1 : 2;
    return da - db;
  });

  const allItems = [...urgent, ...normal];
  const { loadClass, budgetLabel, totalMins } = getSessionLoadLabel();
  const loadColor = totalMins > 90 ? 'var(--danger)' : totalMins > 45 ? 'var(--warn)' : 'var(--ok)';
  const dateStr = now.toLocaleDateString('en-US', { weekday:'long', month:'short', day:'numeric' }).toUpperCase();

  function renderItem(item, rank) {
    const rankLabels = ['01 FIRST','02 THEN','03 NEXT','04 AFTER','05 THEN','06 THEN','07 THEN','08 THEN'];
    const rankLabel = rankLabels[rank] || `${String(rank+1).padStart(2,'0')} THEN`;
    const taskList = item.tasks && item.tasks.length
      ? `<div class="fd-task-list">${item.tasks.map(t =>
          `<div class="fd-task-item">· ${t}</div>`
        ).join('')}</div>`
      : '';
    return `<div class="fd-item${item.urgent ? ' fd-urgent' : ''}">
      <div class="fd-item-top">
        <span class="fd-rank">${rankLabel}</span>
        <span class="fd-game-tag" style="background:${item.color}22;color:${item.color}">${item.game}</span>
        <span class="fd-label">${item.label}</span>
        <span class="fd-meta${item.urgent ? ' fd-meta-urgent' : ''}">${item.meta}</span>
      </div>
      ${taskList}
    </div>`;
  }

  const priorityHTML = allItems.length
    ? allItems.map((item, i) => renderItem(item, i)).join('')
    : `<div class="fd-clear">✓ ALL TASKS COMPLETE — NOTHING LEFT FOR TODAY</div>`;

  const canWaitHTML = canWait.length
    ? canWait.map(item => `
        <div class="fd-wait-item">
          <span class="fd-wait-game" style="color:${item.color}">${item.game}</span>
          <span class="fd-wait-label">${item.label}</span>
          <span class="fd-wait-meta">${item.meta}</span>
        </div>`).join('')
    : `<div class="fd-wait-empty">No deferred content — all modes are time-sensitive this week.</div>`;

  return `
    <div class="featured-day">
      <div class="fd-header">
        <div class="fd-date-block">
          <div class="fd-day-label">TODAY</div>
          <div class="fd-date">${dateStr}</div>
        </div>
        <div class="fd-budget">
          <div class="fd-budget-val" style="color:${loadColor}">${budgetLabel}</div>
          <div class="fd-budget-lbl ${loadClass}">${loadClass} session</div>
        </div>
      </div>
      <div class="fd-divider"></div>
      <div class="fd-section-label">SESSION PRIORITY</div>
      <div class="fd-priority-list">${priorityHTML}</div>
      <div class="fd-divider" style="margin-top:16px"></div>
      <div class="fd-section-label">CAN WAIT <span class="fd-wait-count">${canWait.length} mode${canWait.length !== 1 ? 's' : ''}</span></div>
      <div class="fd-wait-list">${canWaitHTML}</div>
    </div>`;
}

// ── WEEK STRIP SELECTED DAY ──
let wsSelectedDay = -1;

function wsSelectDay(i) {
  wsSelectedDay = wsSelectedDay === i ? -1 : i;
  renderWeekStrip();
  renderWsDayDetail();
}

// ── v5.14: DYNAMIC WEEK STRIP LOAD CALCULATION ──
// Each day's load bar now reflects actual cycle completion state.
// Tasks with a cycleKey are checked via getCy(); cleared cycles
// subtract their share from the day's effective load value.
// Calculation order:
//   1. Count total keyed tasks for the day
//   2. Count how many are cleared
//   3. Calculate clearedFraction (0–1)
//   4. Subtract cleared contribution from static LP baseline
//   5. Apply existing past-day decay (unchanged)
//   6. Re-derive bar color from dynamic value
function renderWeekStrip() {
  const s   = wsFull();
  const now = new Date();
  const dow = now.getDay();
  const ti  = dow === 0 ? 6 : dow - 1;
  const LC  = { light:'#4ade80', medium:'#ffb347', heavy:'#ff5252' };
  const LP  = { light:30, medium:60, heavy:90 };
  const compRatio = totalDone(s) / Math.max(1, GAMES.reduce((a,g) => a + g.daily.length + g.weekly.length, 0));

  document.getElementById('weekStrip').innerHTML = WEEK_PLAN.map((d, i) => {
    const isT    = i === ti;
    const isPast = i < ti;
    const isSel  = i === wsSelectedDay;

    // Static baseline from WEEK_PLAN load string
    let lp = LP[d.load];

    // Dynamic adjustment: subtract cleared cycles
    // Only tasks with a cycleKey participate in this calculation.
    // Tasks without cycleKey (dailies, weeklies, misc) are static weight.
    const keyedTasks = d.tasks.filter(t => t.cycleKey);
    if (keyedTasks.length > 0) {
      const clearedCount = keyedTasks.filter(t => getCy(t.cycleKey)).length;
      if (clearedCount > 0) {
        // Each keyed task represents an equal share of the keyed portion.
        // Keyed tasks are treated as contributing proportionally to total LP.
        // We reduce LP by the cleared fraction of the keyed tasks' share.
        // Conservative weighting: keyed tasks account for ~60% of day load
        // (remaining ~40% is dailies and static tasks — never clears to zero).
        const KEYED_WEIGHT = 0.60;
        const clearedFraction = clearedCount / keyedTasks.length;
        lp = Math.round(lp - (lp * KEYED_WEIGHT * clearedFraction));
        lp = Math.max(8, lp); // floor: bar never disappears entirely
      }
    }

    // Past-day decay (unchanged from v5.13 — applies after cycle subtraction)
    if (isPast) lp = Math.max(5, lp - Math.round(compRatio * lp));

    // Derive color from dynamic lp value (same thresholds as before)
    const lc = lp > 65 ? LC.heavy : lp > 35 ? LC.medium : LC.light;

    const dots = d.tasks.map(t =>
      `<div class="ws-dot" style="background:${t.c};opacity:${isPast?0.3:1}"></div>`
    ).join('');

    return `<div class="ws-day${isT?' ws-today':''}${isPast?' ws-past':''}${isSel?' ws-selected':''}"
      onclick="wsSelectDay(${i})" role="button" aria-expanded="${isSel}">
      <div class="ws-name">${d.day}</div>
      <div class="ws-bar-wrap">
        <div class="ws-bar"><div class="ws-fill" style="width:${lp}%;background:${lc}"></div></div>
      </div>
      <div class="ws-dots">${dots}</div>
      <div class="ws-focus">${d.focus}</div>
      <div class="ws-chevron">${isSel ? '▴' : '▾'}</div>
    </div>`;
  }).join('');
}

function renderWsDayDetail() {
  const container = document.getElementById('wsDayDetail');
  if (!container) return;

  if (wsSelectedDay === -1) {
    container.innerHTML = '';
    container.classList.remove('open');
    return;
  }

  const day  = WEEK_PLAN[wsSelectedDay];
  const now  = new Date();
  const dow  = now.getDay();
  const ti   = dow === 0 ? 6 : dow - 1;
  const isT  = wsSelectedDay === ti;
  const isPast = wsSelectedDay < ti;

  const LC = { light: { label: 'Light', color: 'var(--ok)' }, medium: { label: 'Medium', color: 'var(--warn)' }, heavy: { label: 'Heavy', color: 'var(--danger)' } };
  const loadInfo = LC[day.load] || LC.medium;

  const dayLabel = isT ? 'TODAY' : isPast ? 'PAST' : 'UPCOMING';
  const dayLabelColor = isT ? 'var(--amber)' : isPast ? 'var(--text-dim)' : 'var(--text-mid)';

  const tasksHTML = day.tasks.map(t => `
    <div class="wsd-task">
      <div class="wsd-task-dot" style="background:${t.c}"></div>
      <span class="wsd-task-label">${t.l}</span>
    </div>`).join('');

  container.innerHTML = `
    <div class="wsd-header">
      <div class="wsd-day-meta">
        <span class="wsd-day-name">${day.day}</span>
        <span class="wsd-day-badge" style="color:${dayLabelColor}">${dayLabel}</span>
      </div>
      <div class="wsd-focus">${day.focus}</div>
      <div class="wsd-load" style="color:${loadInfo.color}">${loadInfo.label} session</div>
    </div>
    <div class="wsd-divider"></div>
    <div class="wsd-tasks">${tasksHTML}</div>`;

  container.classList.add('open');
}

function buildCalendar() {
  const now = new Date();
  const dow = now.getDay();
  const ti  = dow === 0 ? 6 : dow - 1;

  const mon = new Date(now); mon.setDate(now.getDate() - ti);
  const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
  const f   = d => d.toLocaleDateString('en-US', { month:'short', day:'numeric' });
  document.getElementById('calTitle').textContent = `WEEK OF ${f(mon).toUpperCase()} — ${f(sun).toUpperCase()}`;

  document.getElementById('featuredDay').innerHTML = buildFeaturedDay();

  if (wsSelectedDay === -1) wsSelectedDay = ti;

  renderWeekStrip();
  renderWsDayDetail();

  const s = wsFull();
  document.getElementById('burnGames').innerHTML = GAMES.map(g => {
    const p = Math.round(g.weeklyLoad / 3 * 100);
    return `<div class="burn-row">
      <div class="burn-name" style="color:var(${g.accent})">${g.short}</div>
      <div class="burn-bw">
        <div class="burn-bar"><div class="burn-fill" style="width:${p}%;background:var(${g.accent})"></div></div>
        <div class="burn-sub">~${g.weeklyLoad}h/wk · ~${Math.round(g.dailyLoad*60)}min/day</div>
      </div>
      <div class="burn-pct">${p}%</div>
    </div>`;
  }).join('');
}

// ── VIEW SWITCHING ──
function switchView(id, el) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
  document.getElementById('view-' + id)?.classList.add('active');
  if (el) { el.classList.add('active'); el.setAttribute('aria-selected', 'true'); }
  window.scrollTo({ top: 0, behavior: 'instant' });   // v5.21: a tab switch starts at the top of the new view
  if (id === 'calendar') {
    wsSelectedDay = -1;
    buildCalendar();
  }
  if (id === 'achievements') renderAchievements();
  if (id === 'currency')     buildCurrencySection();
  if (id === 'ledger')       buildLedger();
}

// ── NOTE SAVES ──
// Text is written on every keystroke (nothing lost if the app is killed);
// the lifetime sweep only needs to see the note exists, so it is debounced.
let _noteLTTimer = null;
const noteLT = () => { clearTimeout(_noteLTTimer); _noteLTTimer = setTimeout(updateLT, 800); };
const saveNotes     = () => { try { localStorage.setItem(NK,  document.getElementById('notesMain').value); noteLT(); } catch {} };
const saveCalNotes  = () => { try { localStorage.setItem(CNK, document.getElementById('calNotes').value); } catch {} };
const saveQuickNote = () => { try { localStorage.setItem(QNK, document.getElementById('quickNote').value); noteLT(); } catch {} };

// ── v5.20 MIGRATION (idempotent, runs every boot) ──
// 1. Legacy cycle clears (no `ends` stamp) are judged by the OLD rule one
//    last time — cleared on/before the current end date and that date not
//    passed — and stamped with the current `ends` if they pass, so nothing
//    the Operator sees changes on upgrade. Weekly clears stored under the
//    generic Monday key are moved to the owning game's week key (F4).
// 2. Lifetime cycle-clear latch is seeded for every cycle that is cleared
//    right now — those were already counted.
// 3. Collapse prefs are lifted out of the current week bucket into COLK.
function migrateV520() {
  const a = ld();
  let dirty = false;
  Object.keys(CONFIG.cycles).forEach(k => {
    const e = a['CY_' + k];
    const c = CONFIG.cycles[k];
    if (!e || !e.cleared) return;
    if (c.type === 'weekly') {
      const owner = wk(cycleGame(k));
      if (e.weekKey && e.weekKey !== owner && e.weekKey === wk()) { e.weekKey = owner; dirty = true; }
    } else if (!('ends' in e)) {
      const clear = parseDay(e.date);
      const end   = parseDay(c.ends);
      const ok    = !!(clear && end && clear <= end && (daysUntil(c.ends) ?? -1) >= 0);
      e.ends = ok ? c.ends : null;
      dirty  = true;
    }
  });

  const lt = getLT();
  if (!lt._cyCounted) {
    lt._cyCounted = {};
    Object.keys(CONFIG.cycles).forEach(k => { if (getCy(k)) lt._cyCounted[k] = cycleIdentity(k); });
    saveLT(lt);
  }

  let colRaw = null;
  try { colRaw = localStorage.getItem(COLK); } catch {}
  if (colRaw === null) {
    const prefs = {};
    GAMES.forEach(g => {
      const v = a[wk(g.id)]?._col?.[g.id];
      if (v !== undefined) prefs[g.id] = !!v;
    });
    try { localStorage.setItem(COLK, JSON.stringify(prefs)); } catch {}
  }
  if (dirty) sv(a);
}

// ── ONE-TIME MIGRATION (v5.22, T8) ──
// Operator decision: the streak starts fresh, because every count before
// v5.22 measured app opens. Runs once (flag in LT). Like migrateV520(), this
// is a one-time migration write, not a second owner of these fields.
function migrateV522() {
  const lt = getLT();
  if (lt._v522StreakReset) return;
  try { localStorage.removeItem(STRK); } catch {}
  lt.currentStreak = 0;
  lt.longestStreak = 0;
  lt._v522StreakReset = true;
  saveLT(lt);
}

// ── STORE PRUNING (v5.20, F7) ──
// Day and week buckets older than 70 days are never read again: the week
// rollover only looks at the week that just ended, and nothing else scans
// history. Must run AFTER checkWeekRollover(). CY_ and other keys untouched.
const PRUNE_DAYS = 70;
function pruneStore() {
  const a = ld();
  const cut = new Date(); cut.setDate(cut.getDate() - PRUNE_DAYS);
  const cutoff = localISO(cut);
  let n = 0;
  Object.keys(a).forEach(k => {
    const m = /^(?:D|WCZN|W)(\d{4}-\d{2}-\d{2})/.exec(k);
    if (m && m[1] < cutoff) { delete a[k]; n++; }
  });
  if (n) sv(a);
  return n;
}

// ── MAIN RENDER ──
function render() {
  const s = wsFull();
  const n = new Date(); const dow = n.getDay();
  const d = new Date(n); d.setDate(n.getDate() - (dow===0?6:dow-1));
  const e = new Date(d); e.setDate(d.getDate() + 6);
  const f = x => x.toLocaleDateString('en-US', { month:'short', day:'numeric' });

  // v5.15: logo version rendered from CONFIG.version — single source of
  // truth, can no longer drift from config/README/SW.
  const lv = document.getElementById('logoVer');
  if (lv) lv.textContent = 'v' + CONFIG.version;

  document.getElementById('weekLbl').textContent = `${f(d).toUpperCase()} — ${f(e).toUpperCase()}`;
  document.getElementById('footerDate').textContent = new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' }).toUpperCase();
  document.getElementById('gameGrid').innerHTML = GAMES.map(g => buildCard(g, s)).join('');
  try { document.getElementById('notesMain').value = localStorage.getItem(NK)  || ''; } catch {}
  try { document.getElementById('calNotes').value  = localStorage.getItem(CNK) || ''; } catch {}
  try { document.getElementById('quickNote').value = localStorage.getItem(QNK) || ''; } catch {}
  buildTodayPanel(); buildEvents(); updateGlobals();
  renderAchievements(); checkFreshness();
}

// ── KEYBOARD (v5.21, audit D8) ──
// Rows, card headers and tabs are divs with roles; Enter/Space activates
// them like the buttons they behave as.
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const t = e.target;
  if (!t || !t.getAttribute) return;
  const role = t.getAttribute('role');
  if ((role === 'checkbox' || role === 'button' || role === 'tab') && t.tagName !== 'BUTTON') {
    e.preventDefault();
    t.click();
  }
});

// ── INIT ──
// v5.15 migration: remove stranded Notion sync outbox entries (idempotent)
try { localStorage.removeItem('nexus_v53_ob'); } catch {}
migrateV520();
migrateV522();
// v5.22 (T1): no streak call at boot — opening the app is not activity.
checkWeekRollover();   // must precede pruneStore() and checkAllAchievements()
pruneStore();
render();
updateLT();
initSyncStatus();
setTimeout(initDebugLongPress, 500);
setInterval(buildOpsPanel, 60000);   // v5.24: streak countdown stays current

// v5.23: updates land on the FIRST open after a push. Before, the cached
// shell was served and the new one only appeared on the launch after that.
// The page asks for an update on load and whenever it comes back to the
// foreground; when a new worker takes control it reloads once. The very
// first install (no previous controller) does not reload.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      location.reload();
    });
    navigator.serviceWorker.register('/czn-ops-theory/sw.js', { updateViaCache: 'none' })
      .then(reg => {
        reg.update().catch(() => {});
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') reg.update().catch(() => {});
        });
      })
      .catch(err => console.log('SW registration failed:', err));
  });
}
