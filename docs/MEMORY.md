# Working memory

Current state of the project. Update it at the end of every task; remove anything that is no longer true.

_Last updated: 2027-01-02 (APK 1.1 with back handling; v72 published: Notes page, smaller bottom bar, back gesture)_

## About the user

- **Wants to approve before anything is published (2026-09-29):** build locally, show screenshots/preview, and only push/deploy
  after the user says they are happy.
- Writes in Norwegian → reply in Norwegian. App and code are in English.
- Security-conscious: no secrets in GitHub, ever (see DECISIONS #6).
- Wants Claude to keep notes and decisions in these Markdown files.
- Loves being able to create programs with their own nicknames. Keep that front and centre.
- Chose the "Steel & orange" look (slate greys, Barlow / Barlow Condensed); since 2026-10-03 the accent is the icon's plate blue
  #2c5aa8 (lighter #6b97e0 for text/lines), not orange (DECISIONS #48). Keep new UI in that style.
- Wants a **minimal, calm** UI: small controls, few colours, no figures except in exercise lists/search and the detail page.
- Does not want RIR/RPE; the set levels are enough.
- Progression rule: after a failure set, fill all sets up to the same reps at the same weight before adding reps or weight.
- Trains with wide, exercise-specific rep ranges (deadlift 1–5, sometimes 10 at lighter weight; bench 1–12; triceps 10–30).
- Blocks: Russian Squat (and Smolov) must use 100 % of the real 1RM, not a 90 % training max (the user corrected this 2026-09-28).
- Since 2026-10-07 the start screen is Home (Food / Exercise / History buttons, DECISIONS #57); History keeps the compact cards; the Android back button must never close the app by surprise.
- Does not want food/calorie tracking in Loadlog (tried it in v39–v40, removed 2026-10-16, DECISIONS #59).
- Doesn't want to be sent to GitHub settings. Solve it in code or git whenever possible.

## Current status

- **Coach setup (2026-12-22):** one rulebook in the Vektlogg database: `innstillinger/handbok` (rules, formats, block weights) and `innstillinger/mal` (numbers).
  The daily check-in, Sunday review, food reminder and the user's Claude project all read it: change a rule there, never in each prompt.
  Loadlog 1RM should be squat 160, bench 137.5, deadlift 200, press 90 (the user edits it himself). Garmin sync can be started with `gh api` (see `handbok.synk`).
- **v72 (2027-01-01):** Notes page (DECISIONS #88), back gesture via CloseWatcher and bottom bar Home/Log/Notes (#89), asked for by the user. Published 2027-01-01 at the user's OK. The back gesture still closes the app on his phone: he runs the APK, which has no back handling (#89). He chose a new APK: 1.1 (`app.loadlog.test`, #90) handles back. Waiting for him to move the data and confirm.
- **v71 (2026-12-30):** new built-in exercises Seated Curl (`seated-curl`) and Seated Hammer Curl (`seated-hammer-curl`), Dumbbell, asked for by the user. Published.
- **v70 (2026-12-21):** audit fixes (DECISIONS #87): blocks follow the calendar, done days need a done set, Replace exercise, midnight, safe storage. Asked for by the user ("Fiks alt"). Published.
- **v69 (2026-12-15):** "Finish workout" button instead of auto-finish (DECISIONS #86). Published.
- **v68 (2026-12-14):** ranked exercise search, names before muscle group, short forms (DECISIONS #85). Published.
- **v67 (2026-12-14):** motion touches incl. menus growing from the tapped button (DECISIONS #84). Published 2026-12-14.
- **v65–v66 (2026-12-13):** new built-in exercise Chest-Supported Row, Dumbbell (`chest-supported-row`) and Barbell (`chest-supported-row-bb`), asked for by the user. Published.
- **v64 (2026-12-02):** "Not training today?" with reasons rest day / holiday / sick day (DECISIONS #83). Published 2026-12-02.
- **v63 (2026-12-02):** sick day button on Home + day menu (DECISIONS #82). Published 2026-12-02.
- **v62 (2026-11-24):** tester fixes (16 px inputs, bar start 20 kg, whole-number axes, 40 px buttons, search on top), last time under each set (on trial, setting to turn off), share workout as image (DECISIONS #77–#79), Replace exercise rebuilds the sets (#80). App stays English. Published 2026-11-24 (live via GitHub's built-in branch build; pages.yml is now manual only, DECISIONS #81).
- **v61 (2026-11-13, published):** Settings → Start today's workout: program and block selects (DECISIONS #76).
- **v60 (2026-11-13, published):** Start today's workout works for programs without weekday names (asks which day) and for built-ins (DECISIONS #75). Synnøve's exact setup not confirmed.
- **v59 (2026-11-13, published):** cards fold by hand with a ^ button instead of automatically (DECISIONS #74).
- **v58 (2026-11-11, published):** plate colours and sizes as at his gym: 20 blue, 15 yellow, 10 green (full size), 5 white (smaller), 2.5 black, 1.25 (smallest).
- **v56 (2026-11-11, published):** heaviest plate 20 kg by default (setting), DECISIONS #73.
- **v55 (2026-11-11, published):** review → 14 changes (DECISIONS #72): clearer sets, main lift first, auto warm-ups, 3 min rest for main lifts, focus mode, supersets, rule line, plates, day tiles, finish summary, block strip, compact history, block/top-set charts, real records only. Coach arbeidsmaks now 152/130/190/85 (Loadlog 1RM 160/137.5/200/90).
- **v54 (2026-11-10):** coach sync sends the setup row first, keeps a skipped setup row pending, shows "Sending… N left". Published.
- **2026-11-10 (Makrologg, not Loadlog):** content 21 (dishes + weekly budget) and content 22 (shared weekly menu + shopping list,
  `menu` doc, "Fra ukemenyen" card on Day) published to Makrologg main. Sleep plan doc: https://claude.ai/artifact/6JJTfrBpcYwpyBHuSoCJ9g.
  **The user has ANAPHYLACTIC allergy to chicken and fish** (tolerates egg and shellfish): never use them in examples, suggestions or
  test data. Stored in the coach Vektlogg `mal.allergi` and both coach prompts. He declined the 10 Makrologg ideas from 10.11 (none to build).
- **v53 (2026-11-10):** readiness from the watch on Home (needs Kode.gs with `?read=garmin`), DECISIONS #71. Ideas list 10.11: user wants #2 dishes weighed in the pot, #3 weekly kcal budget, #7 meal plan + shopping list (all Makrologg – another session is working on Makrologg, ask before touching it), #4 maybe, #9 sleep plan around night shifts. Dropped: #1 shift-based moving of days (fixed plan), #5 hunger log. #10 already exists (progression).
- **v52 (2026-11-10):** Start today's workout (block + own program by weekday), Home today card, "Last:" on cards, filled done sets, set editor tidy-up, History done-only + names, trend main lifts, Log tab, backup on Home after 14 d, setup sync to «Oppsett», programs as day lists (DECISIONS #70).
- **v51 (2026-11-06):** built-in "Hybrid PPL" program from the user's own split + 2 new exercises (DECISIONS #69).
- **v50 (2026-11-03):** optional "Plan first, tick off when done" setting (for the girlfriend): sets saved as plan, check boxes per set and per exercise (DECISIONS #68).
- **v49 (2026-11-03):** block days can be done in any order: schedule → add / mark done / undo; next = first day not done (DECISIONS #67).
- **v48 (2026-11-03):** 12-week block = main lifts only, Mon squat / Tue bench / Wed deadlift / Fri light paused/high-bar squat / Sat paused bench + press + light beltless deadlift (DECISIONS #66). User runs his own Hybrid PPL program for accessories.
- 2026-11-03: coach scheduled tasks (daily + weekly) now use the v48 day mapping and a %-table of the block; the plan doc's A–E table is outdated.

- **v47 (2026-10-31):** record tiles show heaviest lift × reps + date, best single, est. 1RM with its source set (DECISIONS #65).

- **v46 (2026-10-30):** 12-week block takes the real 1RM, base 95 % (DECISIONS #64). Old blocks converted with the same weights. Published 2026-10-31 at the user's OK.

- **v45 (2026-10-24):** exercise notes and workout notes (DECISIONS #63). Kode.gs in Makrologg updated to match;
  the user deployed it (new /exec address, pasted into both apps 2026-10-24). Published at the user's OK.

- **v44 (2026-10-17):** built-in block "12-Week Strength Period" with 5 days A–E (DECISIONS #62). The user's training maxes: bench 130,
  squat 145 (adjust after the Russian Squat test), deadlift 185, OHP 85. Published 2026-10-17 at the user's OK.

- **v43 (2026-10-17), published at the user's request:** synced exercise names include the equipment when names are shared (DECISIONS #61).

- **v42 (2026-10-16), published after the user's OK:** coach sync to Google Sheets in Settings (`js/sync.js`, DECISIONS #60).
  Tested in headless Chromium with a mocked Apps Script. Next: the user sets up the sheet and sends Claude the link.
  The user sets up the sheet + Apps Script from the Makrologg repo (`data/coach/Kode.gs`) and pastes the /exec address.

- The first full version of the app is built and tested in headless Chromium (no console errors):
  log, programs, exercises, progress/settings, timers.
- Branch: `claude/gymkeeper-app-pq7o0u`.
- Pushed to GitHub (2026-09-27) after the user granted the Claude GitHub App access to the repo.
  If a push returns 403 again, check the app's repository access at
  https://github.com/apps/claude/installations/select_target.
- The repo is public. PR #1 was closed without merging when the user renamed the feature branch to `Main`.
- **LIVE:** https://breenskillz-ctrl.github.io/GymApp/ (first deployed 2026-09-28 from commit 848cb47).
- The deploy branch is `claude/gymkeeper-app-pq7o0u` (DECISIONS #12). Every push to it deploys. `Main`/`main` are
  leftovers kept in sync. Branch deletion returns 403 for both the user and Claude.

## Next steps / ideas (not yet requested unless noted)

- [x] Push once GitHub access works (done 2026-09-27).
- [x] Open a PR to `main` (done 2026-09-27; closed, then `main` fast-forwarded instead on 2026-09-28).
- [x] Add a GitHub Pages deploy workflow (requested, done 2026-09-27).
- [x] Get the Pages deploy working without the user changing settings (2026-09-28).
- [x] Deploy succeeded (verified via the Actions run and the deployments API; the sandbox can't open github.io).
- [ ] User: test the app on the phone and give feedback.
- [x] First redesign (2026-09-28): black/green theme, drawer, + sheet, card day view,
      set editor dialog, 6 intensity levels, program grid with rename/import/export, 9 muscle groups.
- [x] Exercise library expanded to 231 exercises, with group lists and filters (2026-09-28).
- [x] Exercise photos added: 198/231 from free-exercise-db (public domain), 2026-09-28 (DECISIONS #19).
- [x] Progressive overload suggestions: +1 rep per working set, warm-ups unchanged (2026-09-28, DECISIONS #20).
- [x] Per-exercise rep ranges with double progression (2026-09-28, DECISIONS #21). User's ranges: DL 1–5, bench 1–12, triceps 10–30.
- [x] "Last time → Suggestion" deltas on cards and in the set editor (2026-09-28, DECISIONS #22).
- [x] Block training built (2026-09-28, DECISIONS #23): Russian Squat, 5/3/1, Smolov Jr, custom builder, schedule table,
      1RM update at the end. Base %: 100 % (Russian/Smolov/custom), 90 % (5/3/1), see DECISIONS #25. Sequential progress, all three templates.
- [x] Blocks moved under Programs (tabs + active-block cards at the top), 2026-09-28, DECISIONS #26.
- [x] Text/number size slider in Settings, 80–150 % (2026-09-28, DECISIONS #24).
- [x] Feature batch v15 (2026-09-28, DECISIONS #27–#32): GymKeeper CSV import, log all, warm-up sets, rest per exercise,
      wake lock, workout duration, strength trend + weekly sets charts, body measurements (weight/chest/waist/arm/thigh),
      5/3/1 next cycle from AMRAP, stall/deload, backup reminder.
- [ ] User: import their GymKeeper CSV on the phone (Settings → Import from GymKeeper). Tested locally with their file:
      320 days, 7512 sets, 22 new custom exercises. The file must never be committed.
- [ ] Imported custom exercises have guessed groups/equipment; the user may want to fix some (e.g. Bayesian Curls → Cable).
- [x] Left/right arm and thigh (v16, DECISIONS #33). Progress photos with compare (v17, DECISIONS #34).
- [x] Export/import of progress photos (v18, DECISIONS #35).
- [x] Failure rule: failure at a weight → all sets there repeat at the best reps before progressing (v21, DECISIONS #38).
- [x] New look "Steel & orange" with bottom tab bar and self-hosted Barlow fonts (v22, DECISIONS #40). Preview page of the
      three options: https://claude.ai/artifact/LE1Tts48g3CwKzv79Z4Ff2 (private to the user).
- [x] Persistent storage request + status in Settings, one backup file incl. photos, share to Drive/iCloud (v23, DECISIONS #41).
- [x] Own muscle-map thumbnails for all 231 exercises + custom ones (v24, DECISIONS #42). Photos only on the detail page.
- [x] Own minimal buttons/controls, approved after two preview rounds (v26, DECISIONS #44).
- [x] Local profile (name, username, optional password lock), greeting + muscle-group pie at the top of History (v27,
      DECISIONS #45). Approved and published 2026-10-03.
- [x] New app icon: five dark-blue plates with black outlines on a bar, stopper + clip (v28, DECISIONS #46). Published 2026-10-03.
- [x] "What's new" sheet after each update (v28, DECISIONS #47). Add a CHANGELOG entry with every release.
- [x] Blue accent instead of orange, icon with four plates, motivating text on an empty day (v29, DECISIONS #48).
      Published 2026-10-03.
- [x] Explained how to import all GymKeeper workouts: Settings & backup → Import from GymKeeper (CSV), on the phone (2026-10-03).
- [x] Records page with all PRs, always 1/3/5/10RM (v30, DECISIONS #49). Published 2026-10-03.
- [x] Fix: rack pulls logged as deadlifts move to a new Rack Pull exercise (v31, DECISIONS #50). Published 2026-10-03.
- [x] Set variants as tags (DECISIONS #51): now Paused, Tempo (= speed), Beltless, Deficit, Close grip, Wide grip, Sumo,
      Unilateral (v34). Backoff and Touch & go were dropped by the user; never re-add them without asking.
- [x] Removed every "inspired by / built like" reference to other apps from code comments and docs (DECISIONS #53).
      Still open (asked the user 2026-10-04): keep the GymKeeper CSV import label? Fresh private repo (drops the git
      history and the branch name)?
- [ ] iPhone (asked 2026-10-04): explained (1) the web app already installs on iPhone via Safari → Add to Home Screen,
      (2) an App Store app = Capacitor iOS + Apple Developer Program (99 USD/year) + macOS build (GitHub Actions) + bundled
      files (Apple rejects thin website wrappers) + StoreKit for the 199 NOK unlock. 2026-10-04: the web app works well on
      iPhone (user tested). Plan: Android in Play first, iOS app when the app is bundled for selling.
- [x] Food tab ported from Makrologg (v39, DECISIONS #56). Published 2026-10-07.
- [x] Home page with Food / Exercise / History buttons (v39, DECISIONS #57). Published 2026-10-07.
- [x] Live barcode scanner like Makrologg (v40, DECISIONS #58). Published 2026-10-08; the APK with the native scanner is built by
  android.yml (check the run if the user reports problems).
- [x] Food tab and scanner removed again (v41, DECISIONS #59). Published 2026-10-16; android.yml rebuilds the APK without
  the camera permission.
- iPhone (2026-10-08): recommended the Safari home-screen app; a native iOS app needs Apple's 99 USD/year even when free.
  The user asked "what if the app is not sold?" – no decision yet on dropping the paid plan (#54).
      Makrologg repo (breenskillz-ctrl/makrologg, private) was read-only input; its keystore + password are committed there
      (told the user). Open Food Facts is not reachable from the sandbox: tests mock it with page.route.
- [ ] Selling (DECISIONS #54): 7 days free + 199 NOK one-time, decided. Name: Loadlog (2026-10-04, DECISIONS #55). Needs: private repo, bundled files, Play Billing, merchant account.
- The user's imported set notes use "rackpull" for rack pulls; other variants may hide in set notes the same way.
- [x] Figure redrawn and approved by the user; zoomed thumbnails, muscle close-up + equipment on the detail page (v25, DECISIONS #43).
- [ ] Android app + safe storage (DECISIONS #52). The user chose Google Play; storage: no preference → folder backup.
      Phase 1 done 2026-10-04: Capacitor project in android-app/, CI builds a test APK (pre-release `android-test`, file Loadlog-test.apk; the file is replaced, the release is kept).
      Waiting for: the user to test the APK and to create a Google Play developer account (25 USD, ID check).
      Phase 2 done 2026-10-04: app renamed Loadlog (appId app.loadlog), automatic backup to a picked folder (v36).
      Next: (3) upload key in GitHub Secrets + signed .aab,
      (4) privacy policy page + store texts/screenshots, internal testing track.
      The user's phone is Android. The sandbox cannot download Actions artifacts or release files (gh refuses the redirect).
- [ ] Ideas offered, not yet requested: supersets, goals ("bench 120 by Christmas"), Monday weekly summary, voice logging,
      shareable workout card, long-press plate calculator.
- [ ] Ideas offered again 2026-10-03 (after v31), waiting for the user's pick: goals on the Records page, weekly summary on
      History, set variants as tags (paused/speed/backoff, seen in the user's set notes), supersets, Google Drive
      backup/sync, Android app (APK/Play Store), an automated test suite in the repo.
- [x] RIR/RPE: declined by the user (2026-09-29, DECISIONS #39). Don't suggest it again.
- [x] History page as the start screen + "Start workout", and the phone back button no longer closes the app (v19, DECISIONS #36, #37).
- [ ] Ideas for blocks (not requested): RPE-based prescriptions, exporting/sharing block templates, a warm-up set generator.
- [ ] 33 exercises still have no photo (list in docs/photo-sources.json → ids not in map).
- [ ] Optional: commit an automated Playwright smoke test under `tests/`.
- [ ] Optional ideas: exercise illustrations, supersets, plate calculator, workout duration, cloud sync
      (cloud sync would need a backend and secrets → GitHub Secrets / server-side only).

## Known limitations

- 2026-09-28: right after the redesign, the user's phone showed a broken page (a mix of new and old cached files). Fixed in
  `sw.js` (no-cache fetch, reload on update) and with `?v=` in index.html. See the CLAUDE.md release rule.

- Data lives only in the browser's localStorage. Clearing browser data deletes it, so export a backup first.
- No unit conversion: switching kg ↔ lb changes only the label, not the stored numbers.
- The service worker is network-first. Bump `CACHE` in `sw.js` when cached files change.

## Block training notes (2026-09-28, implemented)

The user's example is the Russian Squat Program (from ExRx's calculator, 1RM = 150 kg). The percentages are ours to encode, not copied text:

| Week | Day 1 | Day 2 | Day 3 |
|---|---|---|---|
| 1 | 80 % 6×2 | 80 % 6×3 | 80 % 6×2 |
| 2 | 80 % 6×4 | 80 % 6×2 | 80 % 6×5 |
| 3 | 80 % 6×2 | 80 % 6×6 | 80 % 6×2 |
| 4 | 85 % 5×5 | 80 % 6×2 | 90 % 4×4 |
| 5 | 80 % 6×2 | 95 % 3×3 | 80 % 6×2 |
| 6 | 100 % 2×2 | 80 % 6×2 | 105 % 1×1 (test) |

Proposed design: the block is a program type with weeks × days and a prescription per exercise (sets × reps @ %1RM, a fixed kg, or
"normal progression" for accessories). The user enters a 1RM per main lift; weights are rounded to the plate step. The app tracks
the position ("Week 2 · Day 3"), so "Next workout" adds the right day. While a block is active, it overrides rep-range suggestions for
its lifts. At the end, it offers to update the 1RM from the test.
