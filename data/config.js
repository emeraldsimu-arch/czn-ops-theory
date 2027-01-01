// NEXUS v5.26 — CONFIG
// ── THIS IS THE ONLY FILE THAT NEEDS UPDATING ON PATCH DAY ──
// Last verified: 2027-01-01
// Next review: 2027-01-03 (czn_fso — S5 FSO closes Jan 3 18:00 UTC; S6
//   FSO dates still unpublished). Then 2027-01-04 (ww_toa, DERIVED),
//   2027-01-08 (zzz_shiyu, DERIVED), 2027-01-10 (czn_boh ESTIMATE — S6
//   Basin schedule unpublished; re-check sooner if a source appears),
//   2027-01-11 (hsr_pf + ev_zzz_34surprise), 2027-01-12 (ZZZ 3.4 end ->
//   3.5 "In Our Times" Jan 13 + Robin + 300 PC comp; add 3.5 login sets),
//   2027-01-13 (ev_ww_40anna + ev_czn_ethea + ev_czn_ny; WW Phase 2 Jan
//   14 — add Dream in the Shell 800 Astrite login; CZN Latiora banner),
//   2027-01-14 (zzz_deadly, DERIVED), 2027-01-18 (ww_ww, DERIVED),
//   2027-01-22 (ev_hsr_48bug; HSR 5.0 livestream ~Jan 20-24 ESTIMATE —
//   add its 3 x 100 SJ codes), 2027-01-25 (hsr_moc), 2027-01-30
//   (ev_hsr_48odyssey), 2027-01-31 (HSR 4.8 end + hsr_aa + 4.8 rows; WW
//   4.0 event rows), 2027-02-01 (WW 4.0 end + ww_em + ev_ww_40comp),
//   2027-02-08 (hsr_as), 2027-03-17 (CZN S6 end).
//
// 2027-01-01 data pass (scheduled — ZZZ code + Issue Fix comp expiry;
// stacked on the unmerged 2026-12-31 pass. MERGE AFTER Jan 1 10:00 CT —
// WITHCECILIA and the Issue Fix comp stay claimable until 09:59 CT and
// their rows must stay up until then):
//   - REMOVED: ev_zzz_35code (WITHCECILIA, expires Jan 1 23:59 UTC+8 =
//     09:59 CT) and ev_zzz_34fix (Issue Fix comp, same deadline) — both
//     close today.
//   - CONFIRMED: czn_fso Jan 3 — S5 FSO "until 3 January 2027 at 18:00
//     UTC" (The Click). HSR 4.8 ends Jan 31 22:00 UTC (allthings.how,
//     updated Dec 27); 5.0 still unannounced (The Click) — allthings.how
//     ESTIMATES 5.0 Feb 1 and its livestream Jan 20-24. WW 4.0 banners
//     end Feb 1 11:59 server; 4.1 undated (allthings.how, updated Dec 29).
//   - NOT FOUND: S6 Basin / FSO schedule (The Click, Inven Global 30406,
//     no source prints it) — czn_boh stays ESTIMATE. No new CZN codes
//     (Prydwen, updated Dec 22, lists ROAD2027MAP as expired, no active
//     codes). No 4.0 ToA / Whimpering Wastes dates found — ww_toa/ww_ww
//     stay DERIVED. ZZZ 3.4 launch codes on genshin-builds carry no expiry
//     and are from Dec 2 — not added.
//   Confirmed unchanged / not re-sourced: all four patch rows, hsr cycles,
//   ww_em, zzz_shiyu/deadly, all CZN/WW/HSR events, remaining ZZZ events,
//   pulls/weeklyYields/resetTimes.
// Sources (2027-01-01): The Click (CZN FSO S5, HSR 5.0 TBA), allthings.how
//   (HSR 5.0 estimate + 4.8 end, WW 4.0 dates), Prydwen (CZN codes),
//   Inven Global 30406 (CZN S6 events), genshin-builds (ZZZ codes,
//   WW Endstate Matrix), GameMarket (WW ToA 3.0 window).
//
// 2026-12-31 data pass (scheduled — zzz_deadly last day + ev_czn_road
// expiry. MERGE AFTER Dec 31 09:00 CT — ROAD2027MAP stays redeemable
// until 14:59 UTC = 08:59 CT and its row must stay up until then):
//   - zzz_deadly: 2026-12-31 -> 2027-01-14. Next rotation Jan 1 04:00 -
//     Jan 15 04:00 server -> LAST DAY Jan 14 DERIVED (14-day Friday
//     cadence; no source prints any rotation after Oct 9 — Icy Veins /
//     allthings.how / Timesaver pages all stale).
//   - REMOVED: ev_czn_road — ROAD2027MAP expires Dec 31 14:59 UTC
//     (Prydwen codes page, updated Dec 22) — now CONFIRMED; row closes
//     today. No other active CZN codes (Prydwen, Pocket Gamer).
//   - ADDED (Ledger fields filled):
//     ev_zzz_35code (critical, amount 300) — 3.5 livestream code
//       WITHCECILIA: 300 PC + 30,000 Denny + 2 Senior Investigator Log +
//       3 W-Engine Energy Module; expires Jan 1 23:59 UTC+8 = 15:59 UTC
//       = 09:59 CT (Timesaver, GachaFans; Beebom has the code).
//     ev_zzz_34fix (critical, amount 300) — Issue Fix Compensation 300
//       PC, Inter-Knot Lv. 4 before Dec 2, claim before Jan 1 23:59
//       UTC+8 = 09:59 CT (Timesaver quoting HoYoLAB notice 47627486 —
//       single source).
//     ev_zzz_34surprise (critical, amount 1600) — "Surprises Are on the
//       Way" 7-day login, 1,600 PC, opens Jan 1 10:00 server, closes Jan
//       12 03:59 server (America = ~02:59 CT) -> last full day Jan 11.
//       Close time from EverythingEdinburgh/Timesaver 3.4 notes; GachaFans
//       groups it "until January 12". Start by Jan 5.
//   - ev_zzz_34robin: desc only — GachaFans 3.5 table lists Robin as "Log
//     in during 3.5, last chance" (Timesaver: free to Feb 24 05:59
//     UTC+8). ends KEPT at Jan 12 (earlier reading, cannot under-warn).
//   - CONFIRMED: czn_fso Jan 3 — The Click: S5 FSO "until 3 January
//     2027 at 18:00 UTC" (second source after Game8). ZZZ 3.5 "In Our
//     Times" Jan 13 after maintenance (GachaFans, Timesaver); 3.4 end
//     Jan 13 06:00 UTC+8 re-confirmed (HoYoLAB 47627486 via Timesaver).
//     HSR 4.8 end Jan 31 22:00 UTC re-confirmed (allthings.how); 5.0 and
//     its livestream still unannounced (The Click). ww_toa Jan 4 fits a
//     28-day cadence from the sourced Jan 5 2026 - Feb 2 2026 window
//     (GameMarket) — still DERIVED.
//   - NOT ADDED (next pass): ZZZ 3.5 login sets — Grand Opening Gift (10
//     Encrypted Master Tapes, during 3.5), Fireworks for the New Year (10
//     Master Tapes, from Jan 20), First-Rate Audience free A-Rank
//     W-Engine — they open Jan 13+ and events have no start field. ZZZ
//     Kafka (to Jan 21 14:59 server) / Alice (to Jan 12) rate-ups from
//     Jan 1 — not tracked. Older ZZZ codes (no expiry announced).
//   Confirmed unchanged / not re-sourced: CZN/WW/HSR patch rows, czn_boh
//   (ESTIMATE — STOVE notices JS-only, Game8 patch page unreachable),
//   hsr cycles, ww_ww/em, zzz_shiyu, all WW/HSR events, ev_czn_ethea/ny,
//   ev_zzz_34comp, pulls/weeklyYields/resetTimes.
// Sources (2026-12-31): Prydwen + Pocket Gamer (CZN codes), The Click
//   (CZN FSO S5, HSR 5.0 TBA), Timesaver + GachaFans + Beebom +
//   HoyoBuild + EverythingEdinburgh (ZZZ 3.5 code, 3.4 rewards, 3.5
//   overview), allthings.how (HSR 4.8 end, ZZZ Deadly Assault cadence),
//   Icy Veins (Deadly Assault cadence), GameMarket (WW ToA 3.0 window).
//
// 2026-12-27 data pass (scheduled — czn_boh last day; stacked on the
// unmerged 2026-12-25 pass. MERGE AFTER Dec 28 03:00 CT — hsr_as rolls
// forward and the current AS phase stays open until Dec 28 04:00 server):
//   - HSR patch: 2027-02-02 ESTIMATE -> 2027-01-31. 4.8 ends Feb 1 06:00
//     UTC+8 = Jan 31 22:00 UTC (GachaFans 4.8 update notes, tooltip.gg
//     agree). 5.0 date still unannounced.
//   - hsr_aa: 2027-02-02 -> 2027-01-31 (follows the patch row).
//   - hsr_as: 2026-12-28 -> 2027-02-08. New AS "Militant Celestial" Dec 28
//     04:00 - Feb 8 03:59 server (GachaFans, tooltip.gg; Icy Veins
//     confirms the old phase ends Dec 28).
//   - hsr_pf (Jan 11) / hsr_moc (Jan 25) CONFIRMED — next phases start
//     those days (GachaFans).
//   - czn_boh: 2026-12-27 -> 2027-01-10 ESTIMATE. S5 Basin closes Dec 27
//     18:00 UTC; no S6 Basin dates found (STOVE/czn.gg notices
//     unreachable, Game8 pages stale). 2-week S6 cadence (GameMarket)
//     applied from the Dec 27 boundary. Re-check.
//   - ev_hsr_48astra / ev_hsr_48comp / ev_hsr_48ellen: 2027-02-02 ->
//     2027-01-31 (4.8 end; Ellen/Astra Warp to Feb 1 03:59 UTC+8 per
//     tooltip.gg). Astra Yao stays tracked to 4.8 end — ESTIMATE (official
//     window "until the end of Version 5.0", undated).
//   - ADDED (Ledger fields filled):
//     ev_hsr_48bug (critical, amount 300) — second 4.8 mail, bug
//       compensation 300 SJ, expires Jan 22 23:59 UTC+8 = Jan 22 09:59 CT
//       (GachaFans, tooltip.gg; UTC+8 inferred by GachaFans).
//   - NOT CHANGED: czn_fso Jan 3 (Game8 only; S6 FSO dates not found),
//     ev_hsr_48odyssey Jan 30 (Jan 31 03:59 server re-confirmed;
//     GachaFans says 02:59 Europe server), ev_czn_road Dec 31 (ESTIMATE).
//   Confirmed unchanged / not re-sourced: CZN/WW/ZZZ patch rows, WW
//   cycles + events, zzz_shiyu/deadly, ZZZ + CZN events, pulls/
//   weeklyYields/resetTimes.
// Sources (2026-12-27): GachaFans (HSR 4.8 update notes, compensation +
//   deadlines), tooltip.gg (HSR 4.8 dates), Icy Veins (Apocalyptic
//   Shadow), GameMarket (CZN S6 cadence).
//
// 2026-12-25 data pass (scheduled — zzz_shiyu reset day):
//   - zzz_shiyu: 2026-12-25 -> 2027-01-08. Icy Veins (updated Dec 11):
//     "The next reset of Shiyu Defense will happen on December 25th" —
//     CONFIRMED; Jan 8 DERIVED from the 14-day Friday cadence.
//   - ev_czn_ethea: banner end Jan 13 CONFIRMED (PR Newswire release via
//     Kosmo, EnjoyGM). Ethea is NOT the seasonal unit — Pathea (Feb 3)
//     is the S6 Seasonal Combatant. Next banner spelled Latiora (release).
//   - ev_hsr_48: 2027-02-02 -> 2027-01-31. Arcadia Symphony (1,360 Jade)
//     and the dice event "Containment Starts With a Roll" (500 Jade, opens
//     Jan 13 12:00 server) both close Feb 1 03:59 UTC+8 = Jan 31 afternoon
//     CT (The Click events table, Buffget). amount: 1860 (Ledger).
//   - ADDED (Ledger fields filled):
//     ev_czn_road (critical, amount 1000) — code ROAD2027MAP, 1,000
//       Crystals (Pocket Gamer codes page Dec 20, EnjoyGM). Expiry Dec 31
//       from EnjoyGM ONLY, no time printed — ESTIMATE, redeem early.
//     ev_czn_ny (standard, claim) — New Year events + Ethea's Cooking
//       Class (Crystals) "run through January 13th, 2027" (Inven Global
//       30406). Crystal total not published.
//     ev_hsr_48comp (critical, amount 300) — 4.8 maintenance comp, TB Lv.
//       4 before Dec 22 22:00 GMT; "collect before Version 4.8 ends" (The
//       Click) -> follows the 4.8 row, ESTIMATE.
//     ev_hsr_48odyssey (critical, pulls 10, extra 'Eous pet') — Gift of
//       Odyssey login, 10 Special Passes, to Jan 31 03:59 server time
//       (America server = Jan 31 ~03:00 CT) -> last full day Jan 30.
//   - NOT CHANGED: ev_hsr_48astra stays on the 4.8 end (ESTIMATE) — The
//     Click's table now prints "23rd December to end of Version 5.0", but
//     no 5.0 end date exists, so the earlier boundary is kept. ev_hsr_48ellen
//     stays Feb 2 — Buffget alone puts the Ellen Warp at Feb 1 03:59 UTC+8.
//     czn_boh/fso — S6 cadence change (BoH 3 -> 2 weeks, FSO 6 -> 4 weeks:
//     GameMarket, EnjoyGM) but no dates published; current windows stand.
//   Confirmed unchanged / not re-sourced: all four patch rows, hsr_moc/pf/
//   as/aa, WW cycles + events, zzz_deadly, ZZZ events, pulls/weeklyYields/
//   resetTimes.
// Sources (2026-12-25): Icy Veins (Shiyu), The Click (HSR 4.8 maintenance,
//   4.8 events, 5.0 date TBA), Buffget (4.8 expiries), Inven Global 30406
//   (CZN S6 events), Kosmo/PR Newswire + EnjoyGM (CZN S6 roadmap, code),
//   Pocket Gamer (CZN codes), GameMarket (S6 cadence).
//
// 2026-12-22 data pass (scheduled — HSR 4.7 last day; stacked on the
// unmerged 2026-12-21 WW pass. MERGE AFTER Dec 22 16:00 CT — the 4.7
// free-5★ selector closes 15:59 CT and its row must stay up until then):
//   - HSR patch: 4.7 -> 4.8 "Traveler from the Film Reel" (ZZZ collab),
//     Dec 23 UTC+8 (Gematsu, Topuplist). 4.7 ended Dec 23 06:00 UTC+8
//     (The Click, Timesaver). ends 2027-02-02 ESTIMATE — 5.0 undated;
//     6-week Wednesday cadence -> Feb 3 06:00 UTC+8. Topuplist/Siliconera
//     print Phase 2 to Feb 1, Dot Esports Feb 3 — re-check Jan 13.
//   - hsr_aa: 2026-12-22 -> 2027-02-02 (follows the patch row, ESTIMATE).
//   - CZN patch: S5 -> S6 "Immortality: A Hypothesis" (Chaos "Sprouted
//     Evolution"), opens Dec 23 (Inven Global roadmap, Dec 18). S7 opens
//     Mar 17 2027 -> S6 ends 2027-03-17 (same before-maintenance KST-date
//     convention as S5). Updates Jan 13 / Feb 3 / Feb 24.
//   - REMOVED: ev_hsr_47free, ev_hsr_47comp (close Dec 22 CT),
//     ev_czn_dahlia (closes at the Dec 23 maintenance).
//   - ADDED (Ledger fields filled):
//     ev_hsr_48astra (critical, claim, extra '1 limited 5★') — free Astra
//       Yao from after the 4.8 update "until the end of Version 5.0"
//       (HoYoverse via Timesaver, The Click); Gematsu's copy says "during
//       Version 4.8" -> ends tracked to 4.8 end, ESTIMATE.
//     ev_hsr_48 (standard, claim) — Arcadia Symphony collab event,
//       Containment Starts With a Roll, Eous check-in (Gematsu). No
//       per-event dates/Jade published — ESTIMATE to 4.8 end.
//     ev_hsr_48ellen (standard rate-up, amount 0) — Ellen + Astra Yao all
//       version; Robin rerun to Jan 13, Aventurine Jan 13 - ~Feb 1.
//     ev_czn_ethea (standard rate-up, amount 0) — Ethea (5★ Void
//       Controller) + Tonia, Dec 23 to the Jan 13 update (Inven).
//       Seasonal status not stated — re-check.
//   - NOT ADDED: HSR 4.8 maintenance compensation (not announced — the
//     usual 300 SJ expected). Unverified "10 Special Passes" / "1,860 SJ"
//     teasers. CZN S6 free rewards (none found).
//   Confirmed unchanged / not re-sourced: WW rows (2026-12-21 pass),
//   hsr_moc/pf/as, czn_boh/fso (S6 BoH/FSO schedule not published),
//   zzz rows + events, pulls/weeklyYields/resetTimes.
// Sources (2026-12-22): Gematsu (HSR 4.8 overview), Timesaver + The Click
//   (free Astra Yao, 4.7 end), Topuplist + EverythingEdinburgh (4.8
//   banners), Inven Global 30243 (CZN S6 + 2027 roadmap), Automaton
//   20261218-485903 (CZN S6 kit).
//
// 2026-12-21 data pass (scheduled — WW 3.8 last day; MERGE AFTER the
// 4.0 maintenance starts, Dec 21 14:00 CT, so the 3.8 comp row stays up
// until it closes):
//   - WW patch: 3.8 -> 4.0 "Embers of the Everbright". Maintenance
//     2026-12-22 04:00-11:00 UTC+8 (Kuro notice quoted by Timesaver) =
//     Dec 21 14:00-21:00 CT. Version runs to the 4.1 maintenance on
//     Feb 2 2027 UTC+8 (Timesaver "official update content", u7buy) ->
//     ends 2027-02-01 Americas. Banners: Phase 1 Anna (new) + Aemeath /
//     Mornye reruns to Jan 14 09:59 server; Phase 2 Lucielle (new) +
//     Qingxiao / Denia reruns Jan 14 - Feb 1 11:59 (Timesaver, u7buy;
//     EverythingEdinburgh still calls Phase 2 unannounced).
//   - ww_ww: 2026-12-21 -> 2027-01-18. 28-day cadence Nov 23 / Dec 21 /
//     Jan 18 — DERIVED, no source prints the Jan 18 reset.
//   - ww_em: 2026-12-21 -> 2027-02-01, label v4.0 phase. "Nightmare's
//     End" Main Phase from Dec 29 04:00 to the 4.1 update (Timesaver) —
//     row is live from the roll but the phase itself opens Dec 29.
//   - REMOVED (expire today): ev_ww_38, ev_ww_38comp.
//   - ADDED (Ledger fields filled):
//     ev_ww_40comp (critical) — 300 Astrite + 2 Crystal Solvent, mail
//       unlocked before Dec 22 04:00 UTC+8, claimable until the next
//       version update -> 2027-02-01 (Timesaver, EE, u7buy). amount: 300.
//     ev_ww_40mail (critical) — "Behold, New Federation's Tomorrow!"
//       Radiant Tide x10 + Crystal Solvent x10 by mail (Gematsu), Union
//       Lv. 2, to Feb 1 03:59 UTC+8 = Jan 31 CT (Timesaver). pulls: 10.
//     ev_ww_40login (critical) — "Gifts of Wilderness" 7-day login,
//       Radiant Tide x5 + Lustrous Tide x5 (Gematsu), Union Lv. 8, to
//       Jan 31 CT (Timesaver). pulls: 5, extra: '+5 Lustrous Tide'.
//     ev_ww_40quest (standard, claim) — "New Federation: An Invitation"
//       300 Astrite for the 4.0 main quest, to Feb 1 11:59 UTC+8 = Jan 31
//       CT (Timesaver). amount: 300.
//     ev_ww_40 (standard, claim) — 4.0 event set; Square Up limited
//       rewards to Jan 31 CT. Per-event Astrite only in u7buy — not used.
//     ev_ww_40anna (standard rate-up, amount 0) — to Jan 14 09:59 UTC+8
//       = Jan 13 CT.
//   - NOT ADDED: "Dream in the Shell" 800 Astrite login — Phase II only
//     (Jan 14 - Jan 31 CT, Timesaver), events have no start field; add on
//     the Jan 13/14 pass. "New Federation Encounters" web event (up to
//     140 Astrite, to Jan 22 19:00 UTC+8) — off-client. Pre-registration
//     100 Astrite closes at maintenance — no time to act.
//   - CZN: Season 6 (JP title 「不滅の仮説」, "Immortal Hypothesis") opens
//     Dec 23 with new combatant Etea + partner Tonya (Automaton, Dec 21,
//     citing Smilegate's Dec 19 roadmap) -> S5 end Dec 23 now CONFIRMED
//     (single source). Roadmap: S6 updates Jan 13 / Feb 3 / Feb 24, S7
//     Mar 17 2027. English S6 title + BoH/FSO S6 schedule still needed
//     for the Dec 23 roll.
//   - HSR: 4.7 end 2026/12/23 06:00 UTC+8 re-confirmed (Timesaver quoting
//     the 4.7 notice); 4.8 Dec 23 (Inven Global). Astra Yao free claim
//     "from after the Version 4.8 update until the end of Version 5.0";
//     PlayerOne: exact deadline unconfirmed. No change this pass.
//   Confirmed unchanged: CZN/HSR/ZZZ patch rows, hsr_moc/pf/as (Timesaver),
//   hsr_aa, ww_toa, czn_boh/fso, zzz_shiyu/deadly (not re-sourced this
//   pass — no new info), ev_czn_dahlia, ev_hsr_47free/47comp,
//   ev_zzz_34comp/34robin, pulls/weeklyYields/resetTimes.
// Sources (2026-12-21): Gematsu + Timesaver + u7buy + EverythingEdinburgh
//   (WW 4.0), Automaton 20261221-486287 (CZN S6), Inven Global +
//   Timesaver + Topuplist + PlayerOne (HSR 4.8).
//
// 2026-12-17 data pass (scheduled — zzz_deadly last day today):
//   - zzz_deadly: 2026-12-17 -> 2026-12-31. Rotation Dec 4 - Dec 18 04:00
//     server ends; next rotation Dec 18 - Jan 1 2027 04:00 server -> LAST
//     DAY Dec 31 DERIVED from the 14-day Friday cadence (sourced resets
//     Aug 28 / Sep 11 (Timesaver, Icy Veins), Oct 9 (allthings.how) ->
//     Oct 23 / Nov 6 / Nov 20 / Dec 4 / Dec 18 / Jan 1). No source prints
//     the Dec 18 rotation yet; TopUpLive's 3.4 guide dates the current
//     cycle "December 2" (3.4 patch day, not a Friday reset) — ignored.
//   - WW 4.0 events (Gematsu, TopUpLive): NOT ADDED yet — they open Dec 22
//     and events have no start field; add on the Dec 21 roll (see above).
//   - HSR 4.8: Gematsu confirms free Astra Yao "during Version 4.8";
//     theclick.gg "until the end of Version 5.0". Check-in pet "Eous".
//     NOT ADDED yet (opens Dec 23).
//   - CZN: no new notice; S5 end Dec 23 still DERIVED (Dahlia event
//     Dec 2 - Dec 23 re-confirmed, PlayDay). OnStove "Apology Regarding
//     the Release of Seasonal Character" (view/11593297) is a Dec 2025
//     notice — not current.
//   Confirmed unchanged: all four patch rows (WW 4.0 Dec 22: Gematsu;
//   HSR 4.8 Dec 23: Gematsu, Inven Global; 4.7 end Dec 23 06:00 UTC+8:
//   theclick.gg), hsr_moc (Jan 25) / hsr_pf (Jan 11) / hsr_as (Dec 28)
//   (theclick.gg), hsr_aa, ww_toa/ww/em, czn_boh/fso, zzz_shiyu, all seven
//   events, pulls/weeklyYields/resetTimes.
// Sources (2026-12-17): Timesaver + Icy Veins + allthings.how + TopUpLive
//   (ZZZ Deadly Assault cadence), Gematsu + TopUpLive (WW 4.0), Gematsu +
//   Inven Global + theclick.gg (HSR 4.8 / endgame), PlayDay (CZN Phase 3).
//
// 2026-12-14 data pass (scheduled — hsr_moc reset today; stacked on the
// unmerged 2026-12-07/12-11 passes, PR #42):
//   - hsr_moc: 2026-12-14 -> 2027-01-25. New MoC "Echo of Darkness"
//     Dec 14 04:00 - Jan 25 2027 03:59 server — CONFIRMED (theclick.gg
//     December events, updated Dec 11; Timesaver 4.8 guide agrees).
//   - HSR 4.8 "Traveler from the Film Reel" now OFFICIALLY announced for
//     Dec 23 (Gematsu, RPG Site). 4.7 ends 2026/12/23 06:00 UTC+8 = Dec 22
//     16:00 CT -> Dec 22 row stays. 4.8 end unannounced (~40 days,
//     Timesaver ESTIMATE). Free Astra Yao opens with 4.8 (to end of 5.0)
//     — still NOT ADDED (events have no start field); add on the 4.8 roll.
//   - NOT ADDED: HSR Discord 4.7 reward redemption (closes Dec 21 03:00
//     GMT) and "Come With Me, Take the Journey" returning-player web event
//     (to Dec 22) — off-client / returning-player only.
//   Confirmed unchanged: all four patch rows (WW 4.0 Dec 22 re-confirmed:
//   Gematsu), hsr_pf (Jan 11) / hsr_as (Dec 28) (theclick.gg), hsr_aa,
//   ww_toa/ww/em, czn_boh/fso, zzz_shiyu/deadly, all events,
//   pulls/weeklyYields/resetTimes. CZN: no new notice beyond Phase 3 —
//   Dahlia event Dec 2 - Dec 23 re-confirmed (PlayDay); S5 end still DERIVED.
// Sources (2026-12-14): theclick.gg (HSR December events/endgame),
//   Timesaver (HSR 4.8 release times), Gematsu + RPG Site (HSR 4.8 Dec 23),
//   Gematsu (WW 4.0 Dec 22), PlayDay (CZN Phase 3 event window).
//
// 2026-12-11 data pass (scheduled — zzz_shiyu reset today; stacked on
// the unmerged 2026-12-07 pass, PR #42):
//   - zzz_shiyu: 2026-12-11 -> 2026-12-25. Icy Veins (updated Nov 27):
//     "The next reset of Shiyu Defense will happen on December 11th";
//     Nov 13 / Nov 27 / Dec 11 cadence -> next reset Dec 25 DERIVED.
//     NEXT RESET convention.
//   - ev_hsr_47comp ADDED (critical): v4.7 maintenance compensation
//     Stellar Jade x300 (Trailblaze Lv. 4 before the Nov 11 06:00 UTC+8
//     maintenance), claimable until the end of 4.7 -> ends 2026-12-22.
//     amount: 300 (Ledger ~1.9 pulls). theclick.gg + Buffget agree.
//   - NOT ADDED: separate 4.7 BUG compensation (300 SJ) expires TODAY
//     2026/12/11 23:59 UTC+8 = 09:59 CT — would be stale before merge;
//     the Operator was pinged directly.
//   - HSR 4.8: special program Dec 11 19:30 UTC+8 (HoYoLAB via Buffget);
//     still no maintenance notice. 4.7 end 2026/12/23 06:00 UTC+8
//     re-confirmed -> Dec 22 row stays. Free Astra Yao opens with 4.8
//     (to end of 5.0) — add on the 4.8 roll.
//   - ev_hsr_47free: theclick.gg describes the 4.7 Opening Gifts 5★ as a
//     separate selector with Acheron / IL / Jing Yuan as the Affinitive
//     Eidolon picks — row text left as-is (deadline unaffected); re-check
//     wording on the Dec 22 pass.
//   Confirmed unchanged: all four patch rows (WW 4.0 Dec 22 re-confirmed:
//   RPG Site, Inven Global), hsr_moc/pf/as/aa (theclick: AS to Dec 28
//   03:59, PF to Jan 11 03:59, MoC new from Dec 14 04:00), ww_toa/ww/em,
//   czn_boh/fso, zzz_deadly, all other events, pulls/weeklyYields/
//   resetTimes. No new CZN notices beyond Phase 3.
// Sources (2026-12-11): Icy Veins (Shiyu Critical Node), theclick.gg +
//   Buffget (HSR 4.7 remaining Jade/deadlines, 4.8 special program),
//   Timesaver (HSR 4.8 expected Dec 23 UTC+8), RPG Site + Inven Global
//   (WW 4.0 Dec 22).
//
// 2026-12-07 data pass (scheduled — ww_toa reset today):
//   - ww_toa: 2026-12-07 -> 2027-01-04. Nov 9 -> Dec 7 period confirmed
//     (TopUpLive 3.8 ToA guide, Nov 10); Game8's Mar 30 2026 Hazard Zone
//     reset + 28 days x 9 lands exactly on Dec 7, so the next reset is
//     Jan 4 2027. DERIVED from the 28-day cadence — no source prints the
//     Jan 4 date yet. Reset is 04:00 UTC+8 (Sun 14:00 CT the day before).
//   - HSR 4.8: still no maintenance notice. 4.7 ends 2026/12/23 06:00
//     UTC+8 = Dec 22 22:00 UTC (HoYoverse 4.7 notice quoted by Timesaver)
//     -> Dec 22 row stays; 4.8 EXPECTED Dec 23 UTC+8. 4.8 livestream not
//     announced yet (projected ~Dec 11-15).
//   - Free Astra Yao (HoYoverse post Nov 20, via Timesaver): "From after
//     the Version 4.8 update until the end of Version 5.0, log in to claim
//     the limited 5-star character Astra Yao". NOT ADDED — the claim does
//     not open until 4.8 and events have no start field; add it as a
//     critical row (extra: '1 limited 5★', claim: true) on the 4.8 roll.
//   Confirmed unchanged: all four patch rows, hsr_moc/pf/as/aa, ww_ww/em,
//   czn_boh/fso, zzz_shiyu/deadly, all six events, pulls/weeklyYields/
//   resetTimes.
// Sources (2026-12-07): TopUpLive (WW 3.8 ToA period), Game8 (ToA
//   28-day cadence), Timesaver (HSR 4.8 release/4.7 end/free Astra Yao),
//   u7buy + Siliconera (HSR 4.8 crossover, no official date).
//
// 2026-12-03 data pass (scheduled — zzz_deadly last day today; stacked
// on the unmerged 2026-12-02 pass, PR #41):
//   - zzz_deadly: 2026-12-03 -> 2026-12-17. Current rotation Nov 20 -
//     Dec 4, next reset Fri Dec 4 on the two-week cycle (GameMarket,
//     updated Nov 22; Icy Veins: "resets every 2 weeks on Friday"). New
//     window Dec 4 - Dec 18 04:00 server -> LAST DAY Dec 17. DERIVED from
//     the 14-day Friday cadence — no source yet prints the Dec 18 reset.
//   - ev_ww_38comp ADDED (critical): v3.8 update compensation Astrite
//     x300 + Crystal Solvent x2 (accounts with mail unlocked before
//     Nov 12 04:00 UTC+8), claimable until the next update -> ends
//     2026-12-21 (Buffget, citing Kuro's 2026-11-07/09 notices). amount:
//     300 (Ledger ~1.9 pulls). Was missing from the 11-12 pass.
//   - ev_ww_38 desc: Whither the Wind login Dec 7 04:00 - Dec 21 03:59
//     server (Union Lv. 8) re-confirmed (Buffget). No date change.
//   - HSR 4.8: still no official date. u7buy cites the 4.7 notice ending
//     4.7 at Dec 23 06:00 UTC+8 -> Dec 22 NA row stays (ESTIMATE). 4.8 =
//     ZZZ crossover (Ellen Joe / Astra Yao); any free unit unconfirmed.
//   Confirmed unchanged: all four patch rows, hsr_moc/pf/as/aa, ww_toa
//   (Dec 7 = 28-day Hazard Zone cadence)/ww/em, czn_boh/fso, zzz_shiyu,
//   all other events, pulls/weeklyYields/resetTimes.
// Sources (2026-12-03): GameMarket (ZZZ Deadly Assault rotation), Icy
//   Veins (DA cadence), Buffget (WW 3.8 key dates/compensation), u7buy
//   (HSR 4.8 + ZZZ 3.4 banners), Game8 (WW ToA Hazard Zone cadence).
//
// 2026-12-02 data pass (CZN Phase 3 + ZZZ 3.4 confirmation):
//   CZN — Season 5 Phase 3 "Dahlia" live Dec 2 (maintenance 00:00-05:00 UTC).
//   - ev_czn_rossweisse, ev_czn_blazebell, ev_czn_carnival REMOVED: all
//     closed at the Dec 2 maintenance (last day Dec 1 Americas).
//   - ev_czn_dahlia ADDED (standard): Dahlia & Edelyn rate-up "12/02 after
//     the maintenance – 12/23 before the maintenance" -> ends 2026-12-23
//     CONFIRMED (official 12/02 Update Notice via czn.gg; PR Newswire/Inven
//     Global, Dot Esports agree). Not seasonal — she joins the Normal
//     Combatant Rescue pool afterward, hence standard, not critical.
//   - czn_boh: 2026-12-02 -> 2026-12-27 CONFIRMED. New Basin "Dimensional
//     Twilight" Dec 2 after maintenance - Dec 27 18:00 UTC, extended from
//     21 to 26 days (official 12/02 Update Notice via czn.gg).
//   - czn_fso: 2026-12-02 -> 2027-01-03. Game8's event list prints the
//     current FSO as Nov 11 2026 - Jan 03 2027 — single third-party source,
//     official notice not reachable. Re-verify ~Dec 23.
//   - CZN S5 patch row Dec 23 kept, still DERIVED — but now strongly backed:
//     Phase 3 is the final S5 story chapter, and the Dahlia banner, Dahlia
//     celebration event and Great Rift Second Half all end Dec 23 before
//     maintenance.
//   ZZZ —
//   - ev_zzz_33login REMOVED (last day Dec 1).
//   - zzz patch row 2027-01-12 now CONFIRMED: official 3.4 update
//     announcement — "will run for 42 days, ending on 2027/01/13 06:00
//     (UTC+8)" = Jan 12 16:00 CT (patchbot mirror of the HoYoverse notice).
//   - ev_zzz_34comp ADDED (critical): Server Update Compensation Polychrome
//     x300, Inter-Knot Lv. 4 before 2026/12/02 06:00 UTC+8, claimable until
//     the end of 3.4 -> ends 2027-01-12. amount: 300 (Ledger = ~1.9 pulls).
//   - ev_zzz_34robin unchanged: claim deadline still unpublished; Jan 12
//     now equals the confirmed version end, so it stays the safe bound.
//   Confirmed unchanged: WW/HSR patch rows, all HSR/WW/ZZZ cycles, ev_ww_38,
//   ev_hsr_47free, pulls/weeklyYields/resetTimes.
// Sources (2026-12-02): czn.gg (official 12/02 Update Notice + maintenance
//   notice mirror), PR Newswire / Inven Global / Dot Esports (CZN Phase 3),
//   Game8 (CZN event list — FSO end), patchbot.io (official ZZZ 3.4 update
//   announcement mirror).
//
// 2026-12-01 ZZZ 3.4 roll (prepared 2026-11-30 for merge after the Dec 1
// reset — 3.3 is live until Dec 2 06:00 UTC+8 = Dec 1 22:00 UTC):
//   - zzz patch row: 3.3 "Journey to the Sky" -> 3.4 "The Finality of
//     the Day". Live Dec 2 06:00 UTC+8 (HoYoverse update notice via
//     APKPure; Game8, u7buy agree on Dec 2). Ends 2027-01-12 — ESTIMATE:
//     Sunbringer/Robin/Alice channels close Jan 12 14:59 server (Game8,
//     Timesaver), but no source prints the 3.4 END date and Kafka's
//     channel runs to Jan 21. Re-verify at the 3.5 announcement; if 3.4
//     runs to ~Jan 21, move the row and ev_zzz_34robin together.
//   - ev_zzz_34robin ADDED (critical): free S-Rank Robin for logging in
//     during the 3.4 event period (official Intel Report via Timesaver;
//     RerollGacha, u7buy). Claim deadline NOT published — ends set to
//     Jan 12 (her channel close) as the safe early bound. extra: '1
//     limited S-Rank', no pulls value.
//   - ev_zzz_33login KEPT: Dec 1 is its last day (03:59 server Dec 2);
//     removing it before the Operator's merge would hide a live claim.
//     Remove on the Dec 2 pass.
//   Confirmed unchanged: zzz_shiyu (Dec 11), zzz_deadly (Dec 3), all
//   other patch rows, cycles and events.
// Sources (2026-11-30): APKPure (3.3 end notice 2026/12/02 06:00 UTC+8),
//   Game8 (3.4 release/Robin banner), Timesaver (3.4 banners, Intel
//   Report quote), u7buy + RerollGacha (free Robin), EarlyGG (no official
//   end date for the Robin promotion).
//
// 2026-11-30 data pass (scheduled check — zzz_shiyu had expired Nov 27):
//   - zzz_shiyu: 2026-11-27 -> 2026-12-11. Icy Veins confirms the Nov 27
//     reset (twice-monthly, Oct 30 / Nov 13 / Nov 27). Next reset Dec 11
//     DERIVED from the 14-day Friday cadence. NEXT RESET convention.
//   - hsr_pf: 2026-11-30 -> 2027-01-11. New PF "Fiction Made Truth"
//     Nov 30 04:00 - Jan 11 03:59 server (Animon Life, official 4.7
//     Update Details; Hoyobuild agrees Nov 30 -> Jan 11).
//   - ev_zzz_spooky REMOVED: closed Nov 30 03:59 server (this morning).
//   - ZZZ 3.4 "The Finality of the Day" set for Dec 2 (Inven Global, u7buy)
//     -> zzz patch row Dec 1 Americas CONFIRMED, no change. 3.4 brings a
//     FREE Robin (HSR collab) for logging in during 3.4 — NOT added yet,
//     claim deadline unpublished; add on the Dec 1/2 pass.
//   - HSR 4.7 free-claim window to Dec 23 05:59 UTC+8 re-confirmed
//     (Hoyobuild, from HoYoLAB). hsr_aa still has no published 4.7 dates.
//   Confirmed unchanged: all four patch rows, hsr_moc/as/aa, ww_toa/ww/em,
//   czn_boh/fso, zzz_deadly, events (except Spooky), pulls/weeklyYields/
//   resetTimes. CZN Phase 3 / S5 end still not printed by any source
//   checked — Dec 2 and Dec 23 kept as DERIVED.
// Sources (2026-11-30): Icy Veins (Shiyu Critical Node), Animon Life +
//   Hoyobuild (HSR 4.7 endgame/free claims), Inven Global + u7buy (ZZZ 3.4
//   Dec 2, CZN Flames Illuminating Memories to Dec 2).
//
// 2026-11-24 follow-up pass (on top of 2026-11-23):
//   - ev_czn_tiphera REMOVED: rerun closes today 18:00 UTC and would trip
//     the stale banner from tomorrow. Follow-up rerun (Rita & Ivy, Nov 24 -
//     Dec 15 per the 11-12 pass) NOT added — standard rerun, dates not
//     re-verifiable today.
//   - WW 4.0 "Embers of the Everbright" officially Dec 22 (RPG Site, Inven
//     Global, Final Weapon) -> ww patch row Dec 21 Americas CONFIRMED, no
//     date change. ww_ww Dec 21 now lines up with the version boundary.
//   - HSR 4.8: still no official date found. hsr row unchanged.
//   Everything else unchanged from 2026-11-23.
//
// 2026-11-23 data pass (three cycles, scheduled check):
//   - hsr_as: 2026-11-16 -> 2026-12-28. New AS "Navigator's Netherveil"
//     Nov 16 04:00 - Dec 28 03:59 server (Animon Life 4.7 endgame
//     schedule, citing the official 4.7 Update Details; matches the
//     6-week Monday cadence per Icy Veins).
//   - zzz_deadly: 2026-11-19 -> 2026-12-03. Cycle (3.3 Phase III) runs
//     Nov 20 - Dec 4 04:00 server (GuildMeta). LAST DAY convention -> Dec 3.
//   - ww_ww: 2026-11-23 -> 2026-12-21. The Nov 23 reset has passed; next
//     on the 28-day cadence is Dec 21 (= WW 3.8 end). DERIVED — no current
//     source found that prints the date; re-verify at the 4.0 pass.
//   - Events: none expired (Tiphera rerun closes tomorrow, kept). No new
//     critical/standard rows found.
//   Confirmed unchanged: all four patch rows, hsr_moc/pf/aa, ww_toa/em,
//   czn_boh/fso, zzz_shiyu, every event row, pulls/weeklyYields/resetTimes.
//   CZN Flames Illuminating Memories still closes Dec 2 (PlayDay, Inven).
//   HSR 4.8 and WW 4.0 dates still unannounced in sources checked.
// Sources (2026-11-23): Animon Life (HSR 4.7 endgame), Icy Veins (AS),
//   GuildMeta (ZZZ Deadly Assault), PlayDay + Inven Global (CZN S5 Phase 2).
//
// 2026-11-13 data pass (one row): zzz_shiyu 2026-11-13 -> 2026-11-27.
//   Critical Node reset this morning (every other Friday, Icy Veins); the
//   new window runs to the Nov 27 reset. NEXT RESET convention. DERIVED
//   from the fixed 14-day cadence (Sep 4 / 18 / Oct 2 / 16 / 30 / Nov 13).
//   Everything else confirmed unchanged from the 2026-11-12 pass.
//
// v5.26 code release (B+ stage 4 — reward moments + tier badges):
//   CONFIG.version 5.25 -> 5.26. No date, event or field changed.
//
// v5.25 code release (B+ stage 3 — Ledger): CONFIG.version 5.24 -> 5.25.
//   NEW EVENT FIELDS read by the Ledger tab (patch-day data from now on):
//   - currency.pulls  — pulls' worth of a free claim (passes/tapes = 1 each).
//   - currency.amount — premium currency amount (converted at perPull).
//   - currency.extra  — non-pull extras worth naming ("1 limited 5★").
//   - claim: true     — a missable reward with no confirmed amount yet.
//   An event shows in the Ledger if it has pulls, amount, or claim:true.
//   Rate-up banners are NOT ledger rows (nothing to claim). Set this pass:
//   ev_zzz_33login pulls 10; ev_hsr_47free pulls 20 + extra; carnival and
//   ev_ww_38 claim:true (amounts not confirmed — fill in when known).
//
// v5.24 code release (B+ redesign stage 2 — top of the tracker):
//   CONFIG.version 5.23 -> 5.24. No date or event changed.
//
// v5.23 code release (B+ redesign stage 1 — cards + legibility):
//   CONFIG.version 5.22 -> 5.23. No date or event changed.
//
// v5.22 code release (Tracking integrity, audit T1–T7): CONFIG.version
//   5.21 -> 5.22. No date or event changed for the release. Note for event
//   rows: a CRITICAL event in its final 3 days is now what "The Window Did
//   Not Close" watches for (with that game's event task), so keep `tier`
//   accurate — critical = hard-deadline limited units or free claims.
//
// v5.21 code release (Field-ready, audit D1–D9): CONFIG.version 5.20 -> 5.21.
//   No date changed. Every live `events[]` row is now SHOWN in the Events
//   panel above the game cards (critical pinned, then soonest first) with
//   its `desc` and `currency.note` on tap — write those for a phone reader.
//
// v5.20 code release (Integrity, audit F1–F9): CONFIG.version 5.19 -> 5.20.
//   No date changed in this file for the release. Two things the app now
//   does differently with these values:
//   - every `ends` / `unlocks` / `lastVerified` is read as a LOCAL calendar
//     day (it used to be UTC midnight = the day before in US Central);
//   - a cycle clear belongs to the exact `ends` value it was made against,
//     so rolling `ends` forward correctly un-clears the row. Never "fix" a
//     cycle by editing its old date back — just set the new one.
//   - an event row past its `ends` now trips the stale banner, same as a
//     cycle: remove expired events on each pass (the scheduled check does).
//   Run `node tools/check.js` before merging any config change.
//
// Changes from 2026-09-04 verify — DATA-ONLY pass, no version bump.
//   ** This pass was ~2 MONTHS overdue: Next review had been 2026-09-09.
//   Every patch, cycle and event row had expired on the live site. Each
//   game moved 1-2 full versions: CZN S4 -> S5, WW 3.6 -> 3.8, HSR 4.5 ->
//   4.7, ZZZ 3.1 -> 3.3. Everything below is re-derived from scratch
//   against current sources, not rolled forward from old values. **
//
//   PRIORITY ORDER: Operator re-confirmed CZN / WW / HSR / ZZZ as P1-P4.
//   Already the order in data/games.js — no change.
//
//   PATCH ROWS — all four rolled:
//   - czn: S4 (ended Sep 30) -> S5 "A Promise Upon the Snow", Phase 1 Oct
//     21, Phase 2 (Blazebell) Nov 11 - Dec 2, Phase 3 (Dahlia) from Dec 2
//     (Game8, Prydwen, Inven). Season end Dec 23 is DERIVED: the 11/11
//     notice lists a window to "12/23 before maintenance", and it matches
//     S4's 9-week length (Oct 21 + 63d). Re-verify at the Dec 2 update.
//   - ww: 3.6 -> 3.8 "Lilies in a Dying Dream", live Nov 12 11:00 UTC+8
//     (= Nov 11 evening Americas). Runs to Dec 21 (Game8; every 3.8 event
//     closes Dec 21). WW 4.0 is unannounced (~Dec 22-23 estimated) —
//     re-verify the end date at the 4.0 broadcast.
//   - hsr: 4.5 -> 4.7 "Now, Lay Laughter to All Stars", NA Nov 10 / server
//     Nov 11. Ends Dec 22 NA — the free-claim window closes Dec 23 05:59
//     UTC+8 (HoYoverse notice via Timesaver), which is the version
//     boundary. 4.8 (ZZZ collab) still unannounced — ESTIMATE.
//   - zzz: 3.1 -> 3.3 "Journey to the Sky", live Oct 21. 42-day version,
//     ends Dec 2 UTC+8 = Dec 1 Americas (TheClick); events close Dec 1.
//
//   CYCLES — all rolled (EXPIRED unless noted):
//   - hsr_moc: Sep 28 -> Dec 14. "Survival of the Fittest" Nov 2 - Dec 14
//     03:59 server (NeonSect, Timesaver, from the official 4.6 post).
//   - hsr_pf: Sep 14 -> Nov 30. "Imagined Words" Oct 19 - Nov 30 03:59.
//   - hsr_as: Oct 12 -> Nov 16. "Dominance of Oblivion" Oct 5 - Nov 16.
//   - hsr_aa: Sep 27 -> Dec 22. Refreshed with 4.7, runs to the version
//     boundary (same rule as before). Follows the hsr patch row.
//   - ww_toa: Sep 14 -> Dec 7. 28-day cadence Sep 14 / Oct 12 / Nov 9 /
//     Dec 7; Nov 9 reset matches GamsGo's calendar. DERIVED, not published.
//   - ww_ww: Sep 28 -> Nov 23. Cadence Sep 28 / Oct 26 / Nov 23 — matches
//     GamsGo's projected Nov 23 reset. DERIVED.
//   - ww_em: Sep 29 -> Dec 21. Patch-tied, follows 3.8.
//   - czn_fso: Sep 9 -> Dec 2. NEW FSO season opened Nov 11 (Aavarck,
//     Suppressed Servant, Woman Within the Fog — Game8). Rolls on the
//     3-week phase boundary, same rule as before -> Dec 2. DERIVED.
//   - czn_boh: Sep 30 -> Dec 2, and type 'patch' -> 'date'. The 11/11
//     notice lists a NEW Basin of Hyperspace opening for the Phase 2
//     window (11/11 - 12/02), so it no longer runs to season end.
//   - zzz_shiyu: Sep 18 -> Nov 13. Current window Oct 30 - Nov 13; Icy
//     Veins: "next reset ... November 13th". NEXT RESET convention.
//   - zzz_deadly: Sep 10 -> Nov 19. Current cycle started Nov 6
//     (TopUpLive); 14-day Friday cadence -> last day Nov 19, next reset
//     Fri Nov 20. LAST DAY convention.
//
//   EVENTS — every old row expired and was REMOVED: ev_czn_arabella,
//   ev_czn_primal, ev_czn_beach (Sep 9/30), ev_ww_36 (Sep 29), ev_hsr_45
//   (Sep 27), ev_hsr_fate2 (end of 4.6 = Nov 10 — the free Archer/
//   Gilgamesh claim is gone), ev_zzz_31anniv (Sep 8).
//   ADDED:
//   - ev_czn_rossweisse (critical, Dec 2) — S5 SEASONAL combatant.
//   - ev_czn_blazebell (standard, Dec 2), ev_czn_tiphera rerun (Nov 24).
//   - ev_czn_carnival (standard, Dec 2) — 1st anniv Nightmare Carnival +
//     Flames Illuminating Memories + Rules of Good Order.
//   - ev_ww_38 (standard, Dec 21) — 3.8 events + Gifts of Bygone Dreams.
//   - ev_hsr_47free (critical, Dec 22) — free limited 5★ selector.
//   - ev_zzz_33login (critical, Dec 1) — 10 Master Tapes + 10 Boopons.
//   - ev_zzz_spooky (standard, Nov 30) — free W-Engine + limited outfit.
//
//   - pulls / weeklyYields / resetTimes: unchanged.
//   - KNOWN CONVENTION SPLIT (deferred, not fixed here): zzz_shiyu tracks
//     NEXT RESET date, zzz_deadly tracks LAST DAY of the cycle. Design
//     decision, not a patch-day edit — see prior header note.
// Sources: Game8 (CZN S5 + banners, WW 3.8 schedule/events), Prydwen,
//   chaoszeronightmare.net, czn.gg 11/11 notice, Inven Global, Final
//   Weapon, RPG Site, wuwa.uk, wudamage, GamsGo (WW endgame calendar),
//   Notebookcheck (HSR 4.6), NeonSect + Timesaver (HSR endgame + 4.7
//   free claims), Gematsu / TheClick (ZZZ 3.3), AllThingsHow (ZZZ 3.3
//   events), Icy Veins (Shiyu), TopUpLive (Deadly Assault) —
//   cross-checked 2026-11-12.
// ═══════════════════════════════════════════════════════════

const CONFIG = {
  version: '5.26',
  lastVerified: '2027-01-01',

  resetTimes: {
    hsr: { dailyUTC: 10, weeklyDay: 1, weeklyUTC: 10 },
    ww:  { dailyUTC: 20, weeklyDay: 1, weeklyUTC: 20 },
    zzz: { dailyUTC: 10, weeklyDay: 1, weeklyUTC: 10 },
    czn: { dailyUTC: 18, weeklyDay: 0, weeklyUTC: 18 },
  },

  patches: [
    // CZN: Season 6 "Immortality: A Hypothesis" (Chaos "Sprouted
    // Evolution", 2027 "Galactic Cataclysm" arc) — opens Dec 23. Updates
    // Jan 13 (Ratiora) / Feb 3 (Fascia, seasonal) / Feb 24 (Rinai). Season
    // 7 opens Mar 17 2027 -> S6 ends Mar 17 before maintenance (Inven
    // Global roadmap; same KST-date convention as S5's Dec 23).
    { game: 'czn', version: 'S6', label: 'SEASON 6 — IMMORTALITY: A HYPOTHESIS', ends: '2027-03-17', resetDay: 0 },
    // WW 4.0 "Embers of the Everbright" — maintenance Dec 22 04:00-11:00
    // UTC+8 (Dec 21 14:00-21:00 CT). Phase 1 Anna to Jan 14, Phase 2
    // Lucielle Jan 14 - Feb 1. Ends at the 4.1 maintenance Feb 2 UTC+8
    // -> Feb 1 Americas (Timesaver, u7buy).
    { game: 'ww',  version: '4.0', label: 'VER 4.0 — EMBERS OF THE EVERBRIGHT', ends: '2027-02-01', resetDay: 1 },
    // HSR 4.8 "Traveler from the Film Reel" (ZZZ collab) — live Dec 23
    // UTC+8 (4.7 ended 06:00 UTC+8 = Dec 22 16:00 CT). Ends Feb 1 06:00
    // UTC+8 = Jan 31 22:00 UTC = Jan 31 16:00 CT (GachaFans 4.8 update
    // notes, tooltip.gg; matches Topuplist / Siliconera Phase 2 to Feb 1).
    // 5.0 date itself still unannounced.
    { game: 'hsr', version: '4.8', label: 'VER 4.8 — TRAVELER FROM THE FILM REEL', ends: '2027-01-31', resetDay: 1 },
    // ZZZ 3.4 "The Finality of the Day" — live Dec 2 06:00 UTC+8 (Dec 1
    // evening Americas). Phase 1 Sunbringer + Robin to Jan 12 14:59 server;
    // Kafka + Alice from Jan 1. Ends 2027/01/13 06:00 UTC+8 = Jan 12
    // 16:00 CT — CONFIRMED by the official 3.4 update announcement.
    { game: 'zzz', version: '3.4', label: 'VER 3.4 — THE FINALITY OF THE DAY', ends: '2027-01-12', resetDay: 1 },
  ],

  cycles: {
    // HSR v4.7 endgame calendar (dates from the official 4.6 post — these
    // windows run past the 4.6/4.7 boundary):
    // MoC "Echo of Darkness" Dec 14 04:00 - Jan 25 2027 03:59 server
    //   (theclick.gg, Timesaver) — CONFIRMED.
    // PF "Fiction Made Truth" Nov 30 04:00 - Jan 11 2027 03:59 (Animon Life).
    // Next: PF "Painted Mortal Realm" Jan 11 - Feb 22, MoC "Lotus of
    //   Afterlife" Jan 25 - Mar 8 (GachaFans, tooltip.gg).
    // AS "Militant Celestial" Dec 28 04:00 - Feb 8 2027 03:59 server
    //   (GachaFans, tooltip.gg) — rolled from "Navigator's Netherveil"
    //   (to Dec 28 03:59).
    // AA refreshed with 4.8 -> runs to the version boundary (Jan 31 NA —
    //   follows the hsr patch row).
    hsr_moc:    { ends: '2027-01-25', type: 'date',   label: 'Memory of Chaos' },
    hsr_pf:     { ends: '2027-01-11', type: 'date',   label: 'Pure Fiction' },
    hsr_as:     { ends: '2027-02-08', type: 'date',   label: 'Apocalyptic Shadow' },
    hsr_aa:     { ends: '2027-01-31', type: 'date',   label: 'Anomaly Arbitration' },

    // WW v4.0 (Dec 22 - Feb 1 2027)
    // ToA 28-day Monday cadence: Nov 9 / Dec 7 / Jan 4 (DERIVED).
    // WhiWa 28-day cadence: Nov 23 / Dec 21 / Jan 18 (DERIVED).
    // Endstate Matrix "Nightmare's End" Main Phase opens Dec 29 04:00,
    //   runs to the 4.1 update -> follows 4.0 to Feb 1 (Timesaver).
    ww_toa:     { ends: '2027-01-04', type: 'date',   label: 'Tower of Adversity (all zones incl. Hazard Zone)' },
    ww_ww:      { ends: '2027-01-18', type: 'date',   label: 'Whimpering Wastes' },
    ww_em:      { ends: '2027-02-01', type: 'patch',  label: 'Endstate Matrix (v4.0 phase)' },
    ww_tg:      { ends: 'weekly',     type: 'weekly', label: 'Fantasies of Thousand Gateways' },

    // CZN — Season 6 opens Dec 23. BoH/FSO S6 schedule not published
    // (official notices JS-only / unreachable). S6 cadence: Dimensional
    // Twilight 3 -> 2 weeks, FSO 6 -> 4 weeks (GameMarket, EnjoyGM).
    // BoH: S5 Basin "Dimensional Twilight" Dec 2 - Dec 27 18:00 UTC
    //   (official notice) closed. Next window ESTIMATE: 2-week cadence
    //   from the Dec 27 18:00 UTC boundary -> Jan 10 2027. Re-check.
    // FSO: current season Nov 11 - Jan 3 2027 per Game8 — single source,
    //   re-verify ~Dec 23.
    czn_boh:    { ends: '2027-01-10', type: 'date',   label: 'Basin of Hyperspace' },
    czn_fso:    { ends: '2027-01-03', type: 'date',   label: 'Full-Scale Offensive' },
    czn_sortie: { ends: 'weekly',     type: 'weekly', label: 'Sortie Mode run' },

    // ZZZ v3.3 "Journey to the Sky" live Oct 21, closes Dec 1/2.
    // Shiyu Critical: window Dec 25 - Jan 8, tracks NEXT RESET date per
    //   this key's convention (Dec 11 / Dec 25 confirmed by Icy Veins;
    //   Jan 8 DERIVED from the 14-day Friday cadence).
    // Deadly Assault: cycle Jan 1 - Jan 15 2027 04:00 server (14-day
    //   Friday cadence; Dec 4 / Dec 18 / Jan 1), tracks LAST DAY per this
    //   key's convention -> Jan 14 DERIVED.
    zzz_shiyu:  { ends: '2027-01-08', type: 'date',   label: 'Shiyu Defense / Critical Node' },
    zzz_deadly: { ends: '2027-01-14', type: 'date',   label: 'Deadly Assault' },
    zzz_hollow: { ends: 'weekly',     type: 'weekly', label: 'Hollow Zero / Operation Matrix' },
  },

  events: [
    // ── CZN ── Season 6 opens Dec 23. Ethea is a regular Combatant —
    // Pathea (Feb 3) is the S6 Seasonal Combatant (PR Newswire release).
    // Banner end = Jan 13 update (Kosmo/PR Newswire, EnjoyGM) — CONFIRMED.
    { id: 'ev_czn_ethea', game: 'czn', tier: 'standard', name: 'Ethea & Tonia Rate-Up (S6 Update 1)', ends: '2027-01-13', desc: 'New 5★ Void Controller Ethea — card draw and healing when Status cards are generated or played. Tonia is the Partner. Dec 23 to the Jan 13 update (Latiora & Felicity next; Pathea, the S6 Seasonal Combatant, Feb 3). Sortie season "Beyond Singularity" (30 -> 40 stages) opens the same day', currency: { type: 'crystal', amount: 0, note: 'Not seasonal — Pathea (Feb 3) is. Soft pity 58 / hard 70' } },
    { id: 'ev_czn_ny', game: 'czn', tier: 'standard', claim: true, name: 'S6 New Year Events — Ethea\'s Cooking Class', ends: '2027-01-13', desc: 'New Year missions (plus a New Year card from a Combatant of your choice) and Ethea\'s Cooking Class — a new dish each day, Crystals and upgrade currency. Both run through the Jan 13 update (Inven Global)', currency: { type: 'crystal', amount: 0, note: 'Daily dishes — log in each day before Jan 13; Crystal total unpublished' } },

    // ── WW ── v4.0 "Embers of the Everbright", Dec 22 - Feb 1 2027.
    // Event windows close Feb 1 03:59 / 11:59 UTC+8 = Jan 31 CT (Timesaver).
    // Dream in the Shell (800 Astrite login) opens with Phase 2 Jan 14 —
    // add on that pass.
    { id: 'ev_ww_40comp', game: 'ww', tier: 'critical', name: 'v4.0 Update Compensation — 300 Astrite', ends: '2027-02-01', desc: 'Astrite x300 + Crystal Solvent x2 by mail for Rovers who unlocked mail before Dec 22 04:00 UTC+8. Claimable until the next version update (4.1, ~Feb 2 UTC+8)', currency: { type: 'astrite', amount: 300, note: 'Free 300 Astrite — claim from mail now' } },
    { id: 'ev_ww_40mail', game: 'ww', tier: 'critical', name: 'Behold, New Federation\'s Tomorrow! — 10 Radiant Tide', ends: '2027-01-31', desc: 'Radiant Tide x10 + Crystal Solvent x10 by in-game mail (Union Lv. 2, mail unlocked). Available to Feb 1 03:59 UTC+8 = Jan 31 afternoon CT', currency: { type: 'astrite', amount: 0, pulls: 10, note: '10 free limited pulls — claim from mail' } },
    { id: 'ev_ww_40login', game: 'ww', tier: 'critical', name: 'Gifts of Wilderness — 7-Day Login', ends: '2027-01-31', desc: 'Log in on any 7 days: Radiant Tide x5 + Lustrous Tide x5 (Union Lv. 8). Closes Feb 1 03:59 UTC+8 = Jan 31 afternoon CT', currency: { type: 'astrite', amount: 0, pulls: 5, extra: '+5 Lustrous Tide', note: 'Start by Jan 25 to finish all 7 days' } },
    { id: 'ev_ww_40quest', game: 'ww', tier: 'standard', claim: true, name: 'New Federation: An Invitation — 300 Astrite', ends: '2027-01-31', desc: 'Clear the 4.0 Main Quest (Chapter V Act I) for 300 Astrite (Union Lv. 14). Closes Feb 1 11:59 UTC+8 = Jan 31 evening CT', currency: { type: 'astrite', amount: 300, note: 'Quest reward — clear the main story before 4.1' } },
    { id: 'ev_ww_40', game: 'ww', tier: 'standard', claim: true, name: 'v4.0 Events — Square Up / Traces of the Past / Sync Simulation', ends: '2027-01-31', desc: 'Square Up: Game of Fate (limited rewards to Jan 31 CT, then permanent). Later: Traces of the Past Dec 31 - Jan 14, Bountiful Crescendo Jan 7 - 14, Sync Simulation Jan 14, Beyond the Waves: Sierra Buffalo Jan 21, Chord Cleansing Jan 25. Buffalo Gold Rush / New Fed Old Scars / Mechsuit Prime are permanent', currency: { type: 'astrite', amount: 0, note: 'Patch-length event Astrite — clear before Jan 31' } },
    { id: 'ev_ww_40anna', game: 'ww', tier: 'standard', name: 'Anna Rate-Up (Phase 1) + Aemeath / Mornye Reruns', ends: '2027-01-13', desc: 'New 5★ Anna (Fusion, Rectifier) with Aemeath and Mornye reruns, to Jan 14 09:59 UTC+8 (Jan 13 evening CT). Phase 2: Lucielle (Spectro, Pistols) + Qingxiao / Denia from Jan 14. Cyberpunk collab rerun (Lucy, Rebecca) runs all of 4.0', currency: { type: 'astrite', amount: 0, note: 'Soft pity ~62, hard 80' } },

    // ── HSR ── v4.8 "Traveler from the Film Reel" (ZZZ collab), Dec 23 -
    // Jan 31 NA (Feb 1 06:00 UTC+8). Collab + dice events close Feb 1 03:59 UTC+8 =
    // Jan 31 CT (The Click, Buffget). Free Astra Yao: "From after the Version 4.8
    // update until the end of Version 5.0" (HoYoverse via Timesaver);
    // Gematsu's copy says "during Version 4.8" -> tracked to the EARLIER
    // reading (4.8 end) so the row cannot under-warn.
    { id: 'ev_hsr_48astra', game: 'hsr', tier: 'critical', claim: true, name: 'v4.8 Free 5★ — Astra Yao (ZZZ collab)', ends: '2027-01-31', desc: 'Log in after the 4.8 update to claim Astra Yao (Quantum, Harmony) + materials to Lv. 60. No code or selector needed. Official window "until the end of Version 5.0" (one copy says during 4.8) — no date printed', currency: { type: 'jade', amount: 0, extra: '1 limited 5★', note: 'Claim on first login of 4.8 — deadline tracked to 4.8 end (ESTIMATE)' } },
    { id: 'ev_hsr_48comp', game: 'hsr', tier: 'critical', name: 'v4.8 Update Compensation — 300 Stellar Jade', ends: '2027-01-31', desc: 'Stellar Jade x300 by mail for Trailblazers at TB Lv. 4 before the Dec 23 06:00 UTC+8 maintenance. Collect before Version 4.8 ends (Jan 31 22:00 UTC = Jan 31 afternoon CT)', currency: { type: 'jade', amount: 300, note: 'Free 300 SJ — claim from mail now' } },
    // Second 4.8 mail — bug compensation, separate from the maintenance
    // comp; deadline Jan 22 23:59 UTC+8 = Jan 22 09:59 CT (GachaFans,
    // tooltip.gg; timezone inferred UTC+8 by GachaFans).
    { id: 'ev_hsr_48bug', game: 'hsr', tier: 'critical', name: 'v4.8 Bug Compensation — 300 Stellar Jade', ends: '2027-01-22', desc: 'Second 4.8 compensation mail: Stellar Jade x300. Expires Jan 22 23:59 UTC+8 = Jan 22 morning CT — earlier than the maintenance comp', currency: { type: 'jade', amount: 300, note: 'Free 300 SJ — claim from mail now, expires Jan 22' } },
    { id: 'ev_hsr_48odyssey', game: 'hsr', tier: 'critical', name: 'Gift of Odyssey — 10 Special Passes + Eous', ends: '2027-01-30', desc: 'Log in on 7 days for 10 Star Rail Special Passes and the pet Eous. Closes Jan 31 03:59 server time (America server = early Jan 31 CT) — treat Jan 30 as the last day', currency: { type: 'jade', amount: 0, pulls: 10, extra: 'Eous pet', note: 'Start by Jan 24 to finish all 7 days' } },
    { id: 'ev_hsr_48', game: 'hsr', tier: 'standard', claim: true, name: 'v4.8 Events — Arcadia Symphony / Containment Starts With a Roll', ends: '2027-01-31', desc: 'Collab event "\'En-nah\' Arcadia Symphony!" (1,360 Jade, 1,000 of it limited; Awesome Jawsome headwear) to Feb 1 03:59 UTC+8. Dice event "Containment Starts With a Roll" (500 Jade) Jan 13 12:00 server - Feb 1 03:59 UTC+8. Planar Fissure Jan 4 - 18. Ready to Move Out from Jan 20', currency: { type: 'jade', amount: 1860, note: 'Event Jade — clear both before Jan 31 afternoon CT' } },
    { id: 'ev_hsr_48ellen', game: 'hsr', tier: 'standard', name: 'Ellen + Astra Yao Rate-Up, Robin / Aventurine Reruns', ends: '2027-01-31', desc: 'Ellen (Ice, Destruction) and Astra Yao run all of 4.8, to Feb 1 03:59 UTC+8 (Jan 31 CT). Robin rerun Dec 23 - Jan 13 11:59 server, Aventurine rerun Jan 13 - Feb 1 03:59 UTC+8', currency: { type: 'jade', amount: 0, note: 'Soft pity ~74, hard 90' } },

    // ── ZZZ ── v3.4 "The Finality of the Day", Dec 2 - Jan 12 (CONFIRMED).
    { id: 'ev_zzz_34comp', game: 'zzz', tier: 'critical', name: 'v3.4 Server Update Compensation — 300 Polychrome', ends: '2027-01-12', desc: 'Polychrome x300 for Proxies at Inter-Knot Lv. 4 before Dec 2 06:00 UTC+8. Sent with the 3.4 update — claim before the end of Version 3.4 (Jan 13 06:00 UTC+8 = Jan 12 afternoon CT)', currency: { type: 'polychrome', amount: 300, note: 'Free 300 PC — claim now, it expires with 3.4' } },
    // v3.4 "The Finality of the Day" (Dec 2). HSR collab: free Robin.
    { id: 'ev_zzz_34robin', game: 'zzz', tier: 'critical', name: 'v3.4 Free S-Rank — Robin (HSR collab)', ends: '2027-01-12', desc: 'Log in during the 3.4 event period to claim the limited S-Rank Agent Robin (Ether / Defense) with her level-up materials and a Drive Disc set. 3.5 overview lists her again ("log in during 3.5, last chance"; one source says free to Feb 24) — tracked to her 3.4 channel close, Jan 12 14:59 server, so the row cannot under-warn', currency: { type: 'polychrome', amount: 0, extra: '1 limited S-Rank', note: 'Free limited Agent — claim on the first login of 3.4, do not wait for the deadline' }, claim: true },
    // "Surprises Are on the Way" — opens Jan 1 10:00 server, closes Jan 12
    // 03:59 server (America = ~02:59 CT) -> last full day Jan 11.
    { id: 'ev_zzz_34surprise', game: 'zzz', tier: 'critical', name: 'Surprises Are on the Way — 1,600 Polychrome Login', ends: '2027-01-11', desc: 'New 7-day login event, opens Jan 1 10:00 server time: 1,600 Polychrome over 7 login days. Closes Jan 12 03:59 server (early Jan 12 CT) — treat Jan 11 as the last day', currency: { type: 'polychrome', amount: 1600, note: 'Start by Jan 5 to finish all 7 days' } },
  ],

  pulls: {
    hsr: { currency: 'Stellar Jade', currencyShort: 'SJ',  perPull: 160, softPity: 74, hardPity: 90, worstCase: 180, has50_50: true, pityCarries: true, note: 'Soft pity ~74. Hard pity 90. Lose 50/50 = guaranteed next. Pity carries same-type banners.' },
    ww:  { currency: 'Astrite',      currencyShort: 'AST', perPull: 160, softPity: 62, hardPity: 80, worstCase: 160, has50_50: true, pityCarries: true, note: 'Soft pity ~62–65 (community verified). Hard pity 80. Lose 50/50 = guaranteed next.' },
    czn: { currency: 'Crystals',     currencyShort: 'CR',  perPull: 160, softPity: 58, hardPity: 70, worstCase: 140, has50_50: true, pityCarries: true, note: 'Combatant: 50/50, soft pity 58, hard 70. Partner banner: no 50/50, always featured at 70.' },
    zzz: { currency: 'Polychrome',   currencyShort: 'PC',  perPull: 160, softPity: 75, hardPity: 90, worstCase: 180, has50_50: true, pityCarries: true, note: 'Soft pity ~75. Hard pity 90. Lose 50/50 = guaranteed next.' },
  },

  weeklyYields: {
    hsr: { daily: 420, endgame: 800, weekly: 225, events: 0, note: '~645 SJ/week from daily+weekly tasks.' },
    ww:  { daily: 420, endgame: 800, weekly: 160, events: 0, note: '~580 Astrite/week.' },
    czn: { daily: 420, endgame: 0,   weekly: 200, events: 0, note: '~620 Crystals/week from dailies + Guild Office.' },
    zzz: { daily: 420, endgame: 335, weekly: 105, events: 0, note: '~775 PC/week F2P.' },
  },
};

if (typeof module !== 'undefined') module.exports = CONFIG;
