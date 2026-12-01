#!/usr/bin/env node
// ═══════════════════════════════════════════════════════════
// NEXUS — logic tests (v5.20, T-series added v5.22)
// Run:  node tools/test.js
// Loads the SHIPPED files (data/*.js + app.js) into a sandbox with a fake
// DOM, fake localStorage and a fixed clock, then exercises the date, cycle,
// lifetime-counter and storage logic. No dependencies, no browser.
// The timezone matters: the v5.19 off-by-one (F1) only shows west of UTC.
// The scenarios are written in the Operator's wall-clock time (US Central),
// so the script pins TZ=America/Chicago itself before any Date is made.
// ═══════════════════════════════════════════════════════════
process.env.TZ = 'America/Chicago';
const fs   = require('fs');
const path = require('path');
const vm   = require('vm');

const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

// ── Fake DOM: every element accepts anything and returns harmless values ──
function fakeEl() {
  const el = {
    style: {}, dataset: {}, value: '', textContent: '', innerHTML: '', className: '',
    classList: { _s: new Set(),
      add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); },
      contains(c) { return this._s.has(c); },
      toggle(c, f) { const on = f === undefined ? !this._s.has(c) : f; on ? this._s.add(c) : this._s.delete(c); return on; } },
    appendChild() {}, removeChild() {}, remove() {}, addEventListener() {}, click() {},
    setAttribute() {}, getAttribute() { return ''; }, closest() { return null; },
    querySelector() { return fakeEl(); }, querySelectorAll() { return []; },
    getBoundingClientRect() { return { left: 0, top: 0 }; },
    getContext() { return new Proxy({}, { get: () => () => ({ addColorStop() {} }) }); },
  };
  return el;
}

// ── Sandbox factory with a fixed clock ──
// `preInit` is JS run after the data files and BEFORE app.js boots, for
// tests whose outcome is decided during init (migration). Keeps them
// independent of whatever dates the live config.js holds.
function boot(isoNow, store = {}, preInit = '') {
  const FIXED = new Date(isoNow).getTime();
  const RealDate = Date;
  class FakeDate extends RealDate {
    constructor(...a) { super(...(a.length ? a : [FIXED])); }
    static now() { return FIXED; }
  }
  const ls = {
    _d: { ...store },
    getItem(k) { return k in this._d ? this._d[k] : null; },
    setItem(k, v) { this._d[k] = String(v); },
    removeItem(k) { delete this._d[k]; },
  };
  const els = {};
  const document = {
    getElementById: id => (els[id] ||= fakeEl()),
    createElement: () => fakeEl(), querySelectorAll: () => [], querySelector: () => fakeEl(),
    body: fakeEl(), addEventListener() {},
  };
  const ctx = {
    Date: FakeDate, Math, JSON, console, Set, Map, Object, Array, String, Number, Promise, RegExp, Proxy,
    localStorage: ls, document, navigator: {}, location: { reload() {} },
    window: { addEventListener() {}, innerWidth: 380, innerHeight: 800 },
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    requestAnimationFrame: () => 0, confirm: () => true, alert() {},
    Blob: function () {}, URL: { createObjectURL: () => '', revokeObjectURL() {} },
  };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  // Top-level const/let in classic scripts share one global lexical scope,
  // exactly as in the browser, so load them as one script in load order.
  const src = ['data/config.js', 'data/games.js', 'data/achievements.js'].map(read).join('\n;\n')
    + '\n;' + preInit + '\n;' + read('app.js')
    + '\n;globalThis.__T = { CONFIG, GAMES, ld, sv, getLT, saveLT, getCy, setCy, setCyWeekly, togCy, togT,'
    + ' recordCycleClear, updateLT, setv, getv, wk, dk, parseDay, daysUntil, localISO, resolveDeadline,'
    + ' daysUntilCycleEnds, cycleResetLabel, isCycleExpired, checkCycleFreshness, migrateV520, pruneStore,'
    + ' confirmReset, getColPrefs, togCol, cycleIdentity, BACKUP_KEYS, COLK, SK, LTK, buildEvents, cardSummary,'
    + ' recordActivity, getStreak, STRK, PREVWK, dispatchesDone, earnedDispatchIds, checkDispatches, checkDispatch,'
    + ' checkAllAchievements, cyclesClearedThisWeek, eventTaskInWindow, ACHIEVEMENTS, DISPATCHES,'
    + ' nextObjective, clearNext, cardChip, cardProgress, buildCard, nextUnlock, horizonItems, streakStatus,'
    + ' toggleClaim, getClaims, ledgerUnclaimed, ledgerEvents, pullsBanked, pullsOutlook, buildTodayPanel, CLMK, toaEarlyClear, ledgerWeekClean,'
    + ' MOMENTS, weekCurrency, fastestDaily, streakRisk, holdStreak, showAchToast, achBadge, readStreak };';
  vm.runInContext(src, ctx, { filename: 'nexus-bundle.js' });
  return { T: ctx.__T, ls, els, ctx };
}

// ── Tiny runner ──
let pass = 0, fail = 0;
function test(name, fn) {
  try { fn(); pass++; console.log('  ok   ' + name); }
  catch (e) { fail++; console.log('  FAIL ' + name + '\n       ' + e.message); }
}
function eq(a, b, msg) {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${msg || ''} expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);
}
const el = () => fakeEl();

// Pin config to known values so tests don't depend on the live data pass.
function pin(T, overrides) {
  Object.assign(T.CONFIG.cycles.zzz_shiyu, { ends: '2026-11-13', type: 'date' });
  Object.assign(T.CONFIG.patches.find(p => p.game === 'zzz'), { ends: '2026-12-01' });
  if (overrides) overrides(T.CONFIG);
}

console.log('\nNEXUS logic tests — TZ=' + process.env.TZ + '\n');

// ── F1: local dates ──
test('F1 parseDay builds a LOCAL calendar date', () => {
  const { T } = boot('2026-11-12T16:00:00Z');   // 10:00 CT
  const d = T.parseDay('2026-11-13');
  eq([d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours()], [2026, 11, 13, 0]);
});
test('F1 daysUntil: Shiyu ending Nov 13 is 1 day away on Nov 12 morning CT', () => {
  const { T } = boot('2026-11-12T16:00:00Z'); pin(T);
  eq(T.daysUntilCycleEnds('zzz_shiyu'), 1);
  eq(T.cycleResetLabel('zzz_shiyu'), '1d left');
});
test('F1 daysUntil: still 1 day at 11pm CT (after UTC midnight)', () => {
  const { T } = boot('2026-11-13T05:00:00Z'); pin(T);   // Nov 12 23:00 CT
  eq(T.daysUntilCycleEnds('zzz_shiyu'), 1);
});
test('F1 patch deadline label shows the configured day (Dec 1, not Nov 30)', () => {
  const { T } = boot('2026-11-12T16:00:00Z'); pin(T);
  eq(T.resolveDeadline('zzz').text, 'Dec 1, 2026');
});
test('F1 a cleared cycle stays cleared through its last day (evening CT)', () => {
  const { T } = boot('2026-11-14T03:00:00Z'); pin(T);   // Nov 13 21:00 CT
  T.setCy('zzz_shiyu', true);
  eq(T.getCy('zzz_shiyu'), true);
});

// ── F2: cycle identity ──
test('F2 a clear does NOT carry into the next cycle when config rolls forward', () => {
  const { T } = boot('2026-11-12T16:00:00Z'); pin(T);
  T.setCy('zzz_shiyu', true);
  eq(T.getCy('zzz_shiyu'), true, 'before roll');
  T.CONFIG.cycles.zzz_shiyu.ends = '2026-11-27';
  eq(T.getCy('zzz_shiyu'), false, 'after roll');
});
test('F2 expired (config not yet rolled) rows read as Awaiting data and refuse clears', () => {
  const { T } = boot('2026-11-15T16:00:00Z'); pin(T);
  eq(T.isCycleExpired('zzz_shiyu'), true);
  eq(T.cycleResetLabel('zzz_shiyu'), 'Awaiting data');
  T.togCy('zzz_shiyu', el());
  eq(T.getCy('zzz_shiyu'), false);
  eq(T.getLT().totalCycleClears || 0, 0, 'no lifetime count');
});

// ── F3: idempotent lifetime counting ──
test('F3 cycle clear toggled on/off/on counts once', () => {
  const { T } = boot('2026-11-12T16:00:00Z'); pin(T);
  T.togCy('zzz_shiyu', el()); T.togCy('zzz_shiyu', el()); T.togCy('zzz_shiyu', el());
  eq(T.getCy('zzz_shiyu'), true);
  eq(T.getLT().totalCycleClears, 1);
  eq(T.getLT().zzzLifetimeCycleClears, 1);
});
test('F3 next cycle instance counts again', () => {
  const { T } = boot('2026-11-12T16:00:00Z'); pin(T);
  T.togCy('zzz_shiyu', el());
  T.CONFIG.cycles.zzz_shiyu.ends = '2026-11-27';
  T.togCy('zzz_shiyu', el());
  eq(T.getLT().totalCycleClears, 2);
});
test('F3 task untick/retick counts once in totalTasksCompleted', () => {
  const { T } = boot('2026-11-12T16:00:00Z'); pin(T);
  T.updateLT();                                   // seed (upgrade path)
  const before = T.getLT().totalTasksCompleted || 0;
  T.setv('hsr', 'daily', 0, true);  T.updateLT();
  T.setv('hsr', 'daily', 0, false); T.updateLT();
  T.setv('hsr', 'daily', 0, true);  T.updateLT();
  eq((T.getLT().totalTasksCompleted || 0) - before, 1);
});
test('F3 upgrade seeds already-ticked tasks without re-counting them', () => {
  const { T } = boot('2026-11-12T16:00:00Z'); pin(T);
  T.setv('hsr', 'daily', 0, true); T.setv('ww', 'weekly', 1, true);
  // boot() already ran init; rewind LT to its pre-upgrade (v5.19) shape.
  const lt = T.getLT(); delete lt._ltSeenTasks; lt.totalTasksCompleted = 50; lt._ltSeenWeek = T.wk(); lt._ltSeenCount = 2; T.saveLT(lt);
  T.updateLT();
  eq(T.getLT().totalTasksCompleted, 50);
  eq(T.getLT()._ltSeenWeek, undefined, 'legacy fields removed');
});

// ── F4: CZN weekly cycle on CZN week ──
test('F4 czn_sortie clear is keyed to the CZN (Sunday 18:00 UTC) week', () => {
  const { T } = boot('2026-11-12T16:00:00Z');
  T.setCyWeekly('czn_sortie', true);
  const e = T.ld().CY_czn_sortie;
  eq(e.weekKey.startsWith('WCZN'), true, e.weekKey);
  eq(T.getCy('czn_sortie'), true);
});
test('F4 czn_sortie clear expires at Sunday 18:00 UTC, not Monday', () => {
  const { T } = boot('2026-11-15T17:00:00Z');   // Sun 17:00 UTC — before CZN reset
  T.setCyWeekly('czn_sortie', true);
  const later = boot('2026-11-15T19:00:00Z', T.ld && { nexus_v53: JSON.stringify(T.ld()) });
  eq(later.T.getCy('czn_sortie'), false);
});

// ── F5: reset scope ──
test('F5 Reset this week clears CZN weeklies and every game\'s dailies', () => {
  const { T } = boot('2026-11-12T16:00:00Z');
  T.setv('czn', 'weekly', 0, true); T.setv('hsr', 'weekly', 0, true);
  T.setv('ww', 'daily', 0, true);   T.setv('zzz', 'daily', 1, true);
  T.confirmReset();
  eq([T.getv(null, 'czn', 'weekly', 0), T.getv(null, 'hsr', 'weekly', 0),
      T.getv(null, 'ww', 'daily', 0),  T.getv(null, 'zzz', 'daily', 1)], [false, false, false, false]);
});

// ── Migration ──
test('Migration keeps a valid legacy clear and seeds the lifetime latch', () => {
  const store = { nexus_v53: JSON.stringify({ CY_zzz_shiyu: { cleared: true, date: '2026-11-10' } }) };
  const { T } = boot('2026-11-12T16:00:00Z', store, "CONFIG.cycles.zzz_shiyu.ends = '2026-11-13';"); pin(T);
  T.migrateV520();
  eq(T.getCy('zzz_shiyu'), true, 'still cleared');
  eq(T.getLT()._cyCounted.zzz_shiyu, '2026-11-13', 'latched');
  T.togCy('zzz_shiyu', el()); T.togCy('zzz_shiyu', el());   // off, on
  eq(T.getLT().totalCycleClears || 0, 0, 'no double count of a pre-upgrade clear');
});
test('Migration drops a legacy clear made after the cycle ended', () => {
  const store = { nexus_v53: JSON.stringify({ CY_zzz_shiyu: { cleared: true, date: '2026-11-20' } }) };
  const { T } = boot('2026-11-12T16:00:00Z', store, "CONFIG.cycles.zzz_shiyu.ends = '2026-11-13';"); pin(T);
  T.migrateV520();
  eq(T.getCy('zzz_shiyu'), false);
});
test('Migration lifts collapse prefs out of the week bucket', () => {
  const { T: t0 } = boot('2026-11-12T16:00:00Z');
  const store = { nexus_v53: JSON.stringify({ [t0.wk('ww')]: { _col: { ww: false } } }) };
  const { T } = boot('2026-11-12T16:00:00Z', store);
  T.migrateV520();
  eq(T.getColPrefs(), { ww: false });
});

// ── F7: pruning ──
test('F7 pruneStore drops buckets older than 70 days, keeps recent + CY_', () => {
  const store = { nexus_v53: JSON.stringify({
    'D2026-08-01-hsr': {}, 'W2026-08-03': {}, 'WCZN2026-08-02': {},
    'D2026-11-11-hsr': {}, 'W2026-11-09': {}, CY_hsr_moc: { cleared: true } }) };
  const { T } = boot('2026-11-12T16:00:00Z', store);   // init runs pruneStore()
  eq(Object.keys(T.ld()).sort(),
     ['CY_hsr_moc', 'D2026-11-11-hsr', 'W2026-11-09']);
  eq(T.pruneStore(), 0, 'idempotent');
});

// ── F8 / F9 ──
test('F8 COLK is part of the backup set', () => {
  const { T } = boot('2026-11-12T16:00:00Z');
  eq(T.BACKUP_KEYS.includes(T.COLK), true);
});
test('F9 an expired event row makes the data stale', () => {
  const { T } = boot('2026-11-12T16:00:00Z');
  T.CONFIG.events.push({ id: 'ev_test', game: 'hsr', tier: 'standard', name: 'Old Event', ends: '2026-11-01' });
  const cf = T.checkCycleFreshness();
  eq(cf.stale, true);
  eq(cf.warnings.some(w => w.includes('Old Event')), true);
});

// ── v5.21 ──
test('D1 Events panel lists every live event, critical pinned, expired hidden', () => {
  const { T, els } = boot('2026-11-12T16:00:00Z');
  T.CONFIG.events.length = 0;
  T.CONFIG.events.push(
    { id: 'a', game: 'ww',  tier: 'standard', name: 'Soon Std',  ends: '2026-11-14', desc: 'x' },
    { id: 'b', game: 'hsr', tier: 'critical', name: 'Late Crit', ends: '2026-12-20', desc: 'y' },
    { id: 'c', game: 'zzz', tier: 'standard', name: 'Gone',      ends: '2026-11-01', desc: 'z' });
  T.buildEvents();
  const html = els.eventsPanel.innerHTML;
  eq(html.includes('Gone'), false, 'expired hidden;');
  eq(html.indexOf('Late Crit') < html.indexOf('Soon Std'), true, 'critical first;');
  eq(html.includes('2 days left'), true, 'local day count;');
});
test('D5 collapsed-card summary counts dailies, cycles and cycles due', () => {
  const { T } = boot('2026-11-12T16:00:00Z'); pin(T);
  T.setv('zzz', 'daily', 0, true);
  const g = T.GAMES.find(x => x.id === 'zzz');
  const txt = T.cardSummary(g);
  eq(txt.startsWith('Daily 1/4 · Cycles 0/3'), true, txt);
  eq(txt.includes('1 due'), true, 'Shiyu due tomorrow;');
});


// ── v5.22 tracking integrity (T1–T6) ──
const MON = '2026-11-30T18:00:00Z';   // Mon Nov 30, 12:00 CT
const TUE = '2026-12-01T18:00:00Z';
const THU = '2026-12-03T18:00:00Z';
const ev0 = { clientX: 0, clientY: 0 };
const LTKEY = boot(MON).T.LTK;
const carry = (ls) => ({ ...ls._d });   // reopen the app later with the same storage

test('T1 opening the app does not start or extend a streak', () => {
  const { T, ls } = boot(MON);
  eq(T.getStreak(), 0);
  eq(ls.getItem(T.STRK), null, 'nothing written at boot');
});
test('T1 a completed task starts the streak; unticking does not add a day', () => {
  const { T } = boot(MON);
  T.togT('hsr', 'daily', 0, el(), ev0);   // on
  T.togT('hsr', 'daily', 0, el(), ev0);   // off
  T.togT('hsr', 'daily', 0, el(), ev0);   // on again, same day
  eq(T.getStreak(), 1);
});
test('T1 consecutive days with a completion extend; a missed day breaks to 0', () => {
  const a = boot(MON); a.T.togT('hsr', 'daily', 0, el(), ev0);
  const b = boot(TUE, carry(a.ls));
  eq(b.T.getStreak(), 1, 'still alive next day before doing anything;');
  b.T.togCy('hsr_moc', el());
  eq(b.T.getStreak(), 2, 'cycle clear counts;');
  const c = boot(THU, carry(b.ls));
  eq(c.T.getStreak(), 0, 'Wednesday missed;');
  c.T.togT('ww', 'daily', 1, el(), ev0);
  eq(c.T.getStreak(), 1);
});
test('T1 legacy toDateString streak is read and continued', () => {
  // Flag set = the one-time v5.22 reset already happened; tests format only.
  const { T } = boot(MON, { nexus_v53_str: JSON.stringify({ last: 'Sun Nov 29 2026', count: 5 }),
                            [LTKEY]: JSON.stringify({ _v522StreakReset: true }) });
  eq(T.getStreak(), 5);
  T.togT('zzz', 'daily', 0, el(), ev0);
  eq(T.getStreak(), 6);
  eq(T.getLT().currentStreak, 6, 'updateLT copies it;');
});
test('T2 dispatches stay earned after the daily reset (latch, not "true right now")', () => {
  const a = boot(MON);
  a.T.GAMES.find(g => g.id === 'hsr').daily.forEach((_, i) => a.T.setv('hsr', 'daily', i, true));
  a.T.checkDispatches();
  eq(a.T.dispatchesDone(), 2, 'd_first + d_hsr;');
  const b = boot(TUE, carry(a.ls));
  eq(b.T.checkDispatch(b.T.DISPATCHES.find(d => d.id === 'd_hsr')), false, 'predicate false today;');
  eq(b.T.dispatchesDone(), 2, 'still earned this week;');
});
test('T2 a new week starts the dispatch count at 0', () => {
  const a = boot(MON); a.T.setv('hsr', 'daily', 0, true); a.T.checkDispatches();
  const b = boot('2026-12-07T18:00:00Z', carry(a.ls));
  eq(b.T.dispatchesDone(), 0);
});
test('T2 s_deploy (The Orders Started Arriving) counts dispatches earned this week', () => {
  const { T } = boot(MON);
  const lt = T.getLT();
  lt.unlockedDispatches = { week: T.wk(), ids: { d_first: true, d_czn: true, d_ww: true, d_hsr: true, d_zzz: true } };
  T.saveLT(lt);
  eq(T.ACHIEVEMENTS.find(a => a.id === 's_deploy').check(null, T.getLT()), true);
});
test('T3 Three Theaters counts clears stamped this week, not old ones', () => {
  const { T } = boot(MON);
  const a = T.ld();
  ['hsr_as', 'hsr_moc', 'ww_toa'].forEach(k => { a['CY_' + k] = { cleared: true, ends: T.CONFIG.cycles[k].ends, date: '2026-11-20' }; });
  T.sv(a);
  eq(T.cyclesClearedThisWeek(), 0, 'all from last week;');
  eq(T.checkDispatch(T.DISPATCHES.find(d => d.id === 'd_cycles')), false);
  ['hsr_as', 'hsr_moc', 'ww_toa'].forEach(k => T.togCy(k, el()));   // off
  ['hsr_as', 'hsr_moc', 'ww_toa'].forEach(k => T.togCy(k, el()));   // on, stamped today
  eq(T.cyclesClearedThisWeek(), 3);
});
test('T4 end-of-week report counts cycle clears dated inside the ended week', () => {
  const store = { nexus_v53_pw: 'W2026-11-23', nexus_v53: JSON.stringify({
    CY_hsr_as:  { cleared: true, ends: '2026-12-28', date: '2026-11-25' },
    CY_ww_toa:  { cleared: true, ends: '2026-12-07', date: '2026-11-16' },
    CY_hsr_moc: { cleared: true, ends: '2026-12-14', date: '2026-11-30' } }) };
  const { els } = boot(MON, store);
  const m = /<div class="ms-val">(\d+)<\/div><div class="ms-lbl">Cycle Clears/.exec(els.modalStats.innerHTML);
  eq(m && m[1], '1', els.modalStats.innerHTML);
});
test('T5 SIGNAL is checked at 5s, OPERATIVE+ at 60s, dispatches first at 5s', () => {
  const { T, ctx } = boot(MON);
  const calls = [];
  ctx.setTimeout = (fn, ms) => { calls.push(ms); return calls.length; };
  T.checkAllAchievements();
  eq(calls, [5000, 5000, 60000]);
});
test('T6 Window Did Not Close: event task while that game\'s critical event closes', () => {
  const { T } = boot(MON);
  T.CONFIG.events.length = 0;
  T.CONFIG.events.push({ id: 'x', game: 'hsr', tier: 'critical', name: 'Free 5★', ends: '2026-12-02' });
  const ach = T.ACHIEVEMENTS.find(a => a.id === 'o_event');
  const hsrEv = T.GAMES.find(g => g.id === 'hsr').daily.findIndex(t => t.tag === 'event');
  const wwEv  = T.GAMES.find(g => g.id === 'ww').daily.findIndex(t => t.tag === 'event');
  T.setv('ww', 'daily', wwEv, true);
  eq(ach.check(null, T.getLT()), false, 'other game\'s event task;');
  T.setv('hsr', 'daily', hsrEv, true);
  eq(ach.check(null, T.getLT()), true, 'same game, 2 days left;');
  T.CONFIG.events[0].ends = '2026-12-20';
  eq(ach.check(null, T.getLT()), false, '20 days left is not the window;');
});

test('T8 streak starts fresh once on upgrade, then counts normally', () => {
  const store = { nexus_v53_str: JSON.stringify({ last: 'Sun Nov 29 2026', count: 41 }),
                  [LTKEY]: JSON.stringify({ longestStreak: 41, currentStreak: 41, unlockedAch: { o_streak7: 'operative' } }) };
  const a = boot(MON, store);
  eq([a.T.getStreak(), a.T.getLT().longestStreak, a.T.getLT().currentStreak], [0, 0, 0]);
  eq(a.T.getLT().unlockedAch.o_streak7, 'operative', 'unlocked achievements kept;');
  a.T.togT('hsr', 'daily', 0, el(), ev0);
  const b = boot(TUE, carry(a.ls));
  b.T.togT('hsr', 'daily', 0, el(), ev0);
  eq([b.T.getStreak(), b.T.getLT().longestStreak], [2, 2], 'no second reset;');
});
test('T9 Discord achievement needs six consecutive WW weeks', () => {
  const ach = boot(MON).T.ACHIEVEMENTS.find(a => a.id === 'v_tacet');
  let ls = null;
  const weeks = ['2026-11-30', '2026-12-07', '2026-12-14', '2026-12-21', '2026-12-28', '2027-01-04'];
  weeks.forEach((d, i) => {
    const x = boot(d + 'T22:00:00Z', ls ? carry(ls) : {});
    const ti = x.T.GAMES.find(g => g.id === 'ww').weekly.findIndex(t => /tacet/i.test(t.t));
    x.T.setv('ww', 'weekly', ti, true); x.T.updateLT(); x.T.updateLT();
    eq(x.T.getLT().tacetRun.run, i + 1, 'week ' + (i + 1) + ';');
    eq(ach.check(null, x.T.getLT()), i === 5, 'fires only at six;');
    ls = x.ls;
  });
  const gap = boot('2027-01-18T22:00:00Z', carry(ls));   // skipped Jan 11
  const ti = gap.T.GAMES.find(g => g.id === 'ww').weekly.findIndex(t => /tacet/i.test(t.t));
  gap.T.setv('ww', 'weekly', ti, true); gap.T.updateLT();
  eq(gap.T.getLT().tacetRun.run, 1, 'a missed week restarts the run;');
});

// ── v5.23 cards ──
test('C1 next objective: highest-payoff daily first, then list order', () => {
  const { T } = boot(MON);
  const czn = T.GAMES.find(g => g.id === 'czn');
  eq(T.nextObjective(czn).idx, czn.daily.findIndex(t => t.jade > 0), 'paid daily first;');
  T.clearNext('czn');
  eq(T.getv(null, 'czn', 'daily', czn.daily.findIndex(t => t.jade > 0)), true, 'Clear ticks it;');
  eq(T.nextObjective(czn).idx, 1, 'then list order;');
  eq(T.getStreak(), 1, 'Clear is activity;');
});
test('C2 after the dailies, Clear points at the most urgent open cycle', () => {
  const { T } = boot(MON);
  const zzz = T.GAMES.find(g => g.id === 'zzz');
  zzz.daily.forEach((_, i) => T.setv('zzz', 'daily', i, true));
  T.CONFIG.cycles.zzz_deadly.ends = '2026-12-02';
  const nx = T.nextObjective(zzz);
  eq([nx.kind, nx.key, nx.dailiesDone], ['cycle', 'zzz_deadly', true]);
  T.clearNext('zzz');
  eq(T.getCy('zzz_deadly'), true);
  eq(T.getLT().totalCycleClears, 1, 'counted once via recordCycleClear;');
});
test('C3 grouped Spiral Tower diamonds keep their own weekly indices', () => {
  const { T } = boot(MON);
  const html = T.buildCard(T.GAMES.find(g => g.id === 'czn'), {});
  eq((html.match(/class="tpip(?: on)?"/g) || []).length, 5, 'five diamonds;');
  eq((html.match(/Spiral Tower of Screams — attempt/g) || []).length, 0, 'no separate rows;');
  [0, 1, 2, 3, 4].forEach(i => eq(html.includes(`togT('czn','weekly',${i},this,event)`), true, 'index ' + i));
});
test('C4 chip: a patch ending sooner beats a later cycle', () => {
  const { T } = boot(MON);
  const zzz = T.GAMES.find(g => g.id === 'zzz');
  T.CONFIG.patches.find(p => p.game === 'zzz').ends = '2026-12-01';
  T.CONFIG.cycles.zzz_deadly.ends = '2026-12-03';
  eq(T.cardChip(zzz).text, 'Ends tomorrow');
  T.CONFIG.cycles.zzz_deadly.ends = '2026-11-30';
  eq(T.cardChip(zzz).text, 'Assault today');
});

// ── v5.24 top of the tracker ──
test('H1 next unlock picks the locked achievement closest to done', () => {
  const { T } = boot(MON);
  const lt = T.getLT(); lt.totalCycleClears = 20; lt.currentStreak = 1; T.saveLT(lt);
  const nu = T.nextUnlock(T.getLT());
  eq([nu.a.id, nu.cur, nu.target], ['v_cycles25', 20, 25]);
  lt.unlockedAch = { v_cycles25: 'vanguard' }; T.saveLT(lt);
  eq(T.nextUnlock(T.getLT()).a.id !== 'v_cycles25', true, 'unlocked ones drop out;');
});
test('H2 horizon lists patches, open cycles and events by day; cleared cycles flagged', () => {
  const { T } = boot(MON);
  T.CONFIG.cycles.zzz_deadly.ends = '2026-12-03';
  T.setCy('zzz_deadly', true);
  const it = T.horizonItems().find(x => x.name === 'Deadly Assault');
  eq([it.d, it.done], [3, true]);
  eq(T.horizonItems().some(x => x.kind === 'patch' && x.g === 'zzz'), true);
});
test('H3 streak status: secured after a completion today, warns otherwise', () => {
  const a = boot(MON); a.T.togT('hsr', 'daily', 0, el(), ev0);
  eq(a.T.streakStatus().cls, 'ok');
  const b = boot(TUE, carry(a.ls));
  eq(b.T.streakStatus().cls === 'warn' || b.T.streakStatus().cls === 'risk', true);
});

// ── v5.25 Ledger + achievements ──
const ledgerEv = (T, extra) => { T.CONFIG.events.length = 0; T.CONFIG.events.push(
  { id: 'L1', game: 'zzz', tier: 'critical', name: 'Tapes', ends: '2026-12-01', currency: { pulls: 10 } },
  { id: 'L2', game: 'hsr', tier: 'critical', name: 'Free 5', ends: '2026-12-22', currency: { pulls: 20, extra: '1 limited 5★' } },
  { id: 'L3', game: 'czn', tier: 'standard', name: 'Banner', ends: '2026-12-02', currency: { amount: 0 } },
  ...(extra || [])); };
test('L1 ledger rows: claimable events only (not rate-up banners)', () => {
  const { T } = boot(MON); ledgerEv(T);
  eq(T.ledgerEvents().map(e => e.id), ['L1', 'L2']);
});
test('L2 claiming counts once toward lifetime, survives untick/re-tick', () => {
  const { T } = boot(MON); ledgerEv(T);
  T.toggleClaim('L1'); T.toggleClaim('L1'); T.toggleClaim('L1');
  eq([T.getLT().ledgerClaims, T.getLT().claimPullsBanked], [1, 10]);
  eq(T.getClaims().L1.claimed, true);
  eq(T.getStreak(), 1, 'a claim is activity;');
});
test('L3 unclaimed total = open events + today\'s unticked paid dailies', () => {
  const { T } = boot(MON); ledgerEv(T);
  const paid = T.GAMES.reduce((n, g) => n + g.daily.filter(t => t.jade).reduce((m, t) => m + t.jade / 160, 0), 0);
  eq(Math.round((T.ledgerUnclaimed().pulls - 30 - paid) * 1000), 0);
  T.toggleClaim('L2');
  eq(Math.round((T.ledgerUnclaimed().pulls - 10 - paid) * 1000), 0);
  eq(T.ledgerUnclaimed().extras, []);
});
test('L4 paid tasks bank currency once; pullsBanked adds claims + tasks', () => {
  const { T } = boot(MON); ledgerEv(T); T.updateLT();
  const i = T.GAMES.find(g => g.id === 'hsr').daily.findIndex(t => t.jade);
  T.togT('hsr', 'daily', i, el(), ev0); T.togT('hsr', 'daily', i, el(), ev0); T.togT('hsr', 'daily', i, el(), ev0);
  eq(T.getLT().dailyCurrencyBanked.hsr, 60);
  T.toggleClaim('L1');
  eq(T.pullsBanked(), 10 + 60 / 160);
});
test('L5 claims are part of the backup set', () => {
  const { T } = boot(MON); eq(T.BACKUP_KEYS.includes(T.CLMK), true);
});
test('L6 Next resets list is gone from the Today panel', () => {
  const { T, els } = boot(MON); T.buildTodayPanel();
  eq(els.todayPanel.innerHTML.includes('Next resets'), false);
});
test('A1 Four Fronts / Sweep: full sweep days in a row', () => {
  let ls = null;
  ['2026-11-30', '2026-12-01', '2026-12-02'].forEach((d, k) => {
    const x = boot(d + 'T18:00:00Z', ls ? carry(ls) : {});
    x.T.GAMES.forEach(g => g.daily.forEach((_, i) => x.T.setv(g.id, 'daily', i, true)));
    x.T.updateLT();
    eq(x.T.getLT().sweepRun.run, k + 1);
    eq(x.T.ACHIEVEMENTS.find(a => a.id === 's_fourfronts').check(null, x.T.getLT()), true);
    ls = x.ls;
  });
});
test('A2 The Clock Lost: activity in the last 2h of a live streak', () => {
  const a = boot('2026-11-30T18:00:00Z'); a.T.togT('hsr', 'daily', 0, el(), ev0);
  const b = boot('2026-12-02T04:30:00Z', carry(a.ls));   // Dec 1, 22:30 CT
  b.T.togT('hsr', 'daily', 1, el(), ev0);
  eq(b.T.getLT().streakSaves, 1);
  eq(b.T.ACHIEVEMENTS.find(x => x.id === 'o_clock').check(null, b.T.getLT()), true);
});
test('A3 Every Patch Closed Clean: run grows only when a patch closes fully claimed', () => {
  const { T } = boot(MON); ledgerEv(T);
  // Pin the patch rows this test rolls, so it does not depend on the live
  // config (which rolls ZZZ 3.3 -> 3.4 itself on patch day).
  Object.assign(T.CONFIG.patches.find(p => p.game === 'zzz'), { version: '3.3', ends: '2026-12-01' });
  Object.assign(T.CONFIG.patches.find(p => p.game === 'hsr'), { version: '4.7', ends: '2026-12-22' });
  const lt0 = T.getLT(); delete lt0._ledgerSeen; delete lt0._patchSeen; T.saveLT(lt0);   // drop the live config's registrations
  T.updateLT();
  T.toggleClaim('L1');
  const z = T.CONFIG.patches.find(p => p.game === 'zzz');
  z.version = '3.4'; z.ends = '2027-01-12'; T.updateLT();
  eq(T.getLT().cleanPatchRun, 1, 'ZZZ closed clean;');
  const h = T.CONFIG.patches.find(p => p.game === 'hsr');
  h.version = '4.8'; h.ends = '2027-02-01'; T.updateLT();
  eq(T.getLT().cleanPatchRun, 0, 'HSR free 5★ left unclaimed resets it;');
});
test('A4 Resonance Before the Tide: ToA cleared within 3 days of its reset', () => {
  const { T } = boot(MON);
  T.CONFIG.cycles.ww_toa.ends = '2026-12-28';          // reset Nov 30
  T.togCy('ww_toa', el());
  eq(T.toaEarlyClear(), true);
  T.CONFIG.cycles.ww_toa.ends = '2026-12-07';          // reset Nov 9 — 21 days in
  T.setCy('ww_toa', true);
  eq(T.toaEarlyClear(), false);
});
test('A5 Nothing Left on the Table: every missable closing this week claimed', () => {
  const { T } = boot(MON); ledgerEv(T);
  eq(T.ledgerWeekClean(), false);
  T.toggleClaim('L1');
  eq(T.ledgerWeekClean(), true, 'L2 closes next week, L3 is not a ledger row;');
});
test('P1 Pulls outlook adds weekly yield to the version end plus the Ledger', () => {
  const { T } = boot(MON); ledgerEv(T);
  T.CONFIG.patches.find(p => p.game === 'hsr').ends = '2026-12-14';   // 14 days
  const o = T.pullsOutlook('hsr', 1600);
  const wy = T.CONFIG.weeklyYields.hsr;
  eq(o.byEnd, Math.floor((1600 + (wy.daily + wy.weekly) * 2) / 160 + T.ledgerUnclaimed('hsr').pulls));
});


// ── R-series (v5.26): reward moments are display-only and fire once ──
const LATE = '2026-12-01T04:30:00Z';   // Mon Nov 30, 22:30 CT — 1h30m to local midnight
test('R1 Clear on a paid daily shows the banked chip; no state written for it', () => {
  const { T, ls } = boot(MON);
  const before = new Set(Object.keys(ls._d));
  T.clearNext('czn');                                        // Achievement Schedule, 60 CR
  eq(T.MOMENTS.fired.filter(x => x === 'chip:czn').length, 1);
  eq(T.buildCard(T.GAMES[0], {}).includes('+60 CR banked · Achievement Schedule cleared'), true);
  const added = Object.keys(ls._d).filter(k => !before.has(k)).sort();
  eq(added.every(k => k === T.SK || k === T.STRK), true, 'only the task store and streak (written by their owners);');
});
test('R2 Dispatch banner fires once per latch flip, with its ordinal', () => {
  const { T } = boot(MON);
  T.GAMES.find(g => g.id === 'czn').daily.forEach((_, i) => T.setv('czn', 'daily', i, true));
  T.checkDispatches(); T.checkDispatches(); T.checkDispatches();
  eq(T.MOMENTS.fired.filter(x => x === 'dispatch:d_czn').length, 1);
});
test('R3 OPERATIVE+ unlocks go full screen; SIGNAL stays a toast', () => {
  const { T } = boot(MON);
  const op = T.ACHIEVEMENTS.find(a => a.tier === 'operative');
  const sg = T.ACHIEVEMENTS.find(a => a.tier === 'signal');
  T.showAchToast(op); T.showAchToast(sg);
  eq([T.MOMENTS.fired.includes('unlock:' + op.id), T.MOMENTS.fired.includes('toast:' + sg.id)], [true, true]);
  eq(T.MOMENTS.fullOpen, true);
});
test('R4 Front secured shows the week\'s banked currency across day keys', () => {
  const { T } = boot(MON);
  const a = T.ld(), g = 'hsr';
  a['D2026-11-30-hsr'] = { hsr: { daily: { 0: true } } };   // Mon, 60 SJ
  a['D2026-12-02-hsr'] = { hsr: { daily: { 0: true } } };   // Wed, same week
  a['D2026-11-29-hsr'] = { hsr: { daily: { 0: true } } };   // Sun — previous week
  T.sv(a);
  eq(T.weekCurrency(g), 120);
});
test('R5 Streak at risk: only a live streak, not yet held today, under 2h', () => {
  const a = boot(MON); a.T.togT('hsr', 'daily', 0, el(), ev0);     // streak 1 on Nov 30
  eq(a.T.streakRisk(), null, 'held today;');
  const b = boot('2026-12-01T20:00:00Z', carry(a.ls));               // Tue 14:00 CT
  eq(b.T.streakRisk(), null, 'more than 2h left;');
  const c = boot('2026-12-02T04:30:00Z', carry(a.ls));               // Tue 22:30 CT
  const r = c.T.streakRisk();
  eq([r.count, r.left, r.fastest.gid, r.fastest.text], [1, '1h 30m', 'ww', 'Claim daily login reward']);
});
test('R6 One-tap hold ticks the fastest daily and keeps the streak', () => {
  const a = boot(MON); a.T.togT('hsr', 'daily', 0, el(), ev0);
  const c = boot('2026-12-02T04:30:00Z', carry(a.ls));
  c.T.holdStreak();
  const wi = c.T.GAMES.find(g => g.id === 'ww').daily.findIndex(t => /login/i.test(t.t));
  eq([c.T.getv(null, 'ww', 'daily', wi), c.T.getStreak(), c.T.streakRisk()], [true, 2, null]);
  eq(c.T.getLT().streakSaves, 1, 'counted as a save by its one owner;');
});
test('R7 Tier badges: drawn SVG, no emoji, outline when locked', () => {
  const { T } = boot(MON);
  const on = T.achBadge('vanguard', true), off = T.achBadge('vanguard', false);
  eq([on.startsWith('<svg'), on.includes('tbadge on'), off.includes('tbadge on'), /\p{Extended_Pictographic}/u.test(on)], [true, true, false, false]);
});

// ── Boot smoke: the full init path runs against the live config ──
test('Boot: full init runs against shipped config without throwing', () => {
  boot(new Date().toISOString());
});

console.log(`\n${pass} passed, ${fail} failed\n`);
process.exit(fail ? 1 : 0);
