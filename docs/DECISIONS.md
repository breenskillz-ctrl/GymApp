# Decision log

Newest first. Each entry: date, decision, reason, and status (Active / Superseded by #N).
Add an entry whenever the user decides something or a non-trivial technical choice is made.

---

## #90 · 2027-01-02 · Android app handles the back gesture; test APK gets its own id
**Decision:** `MainActivity` catches back and calls `history.back()` while the web app has its guard entry (#37); otherwise the app goes
to the background. Debug builds use the id `app.loadlog.test`, so they install next to the old test build and the data can be moved
with a backup before the old app is removed.
**Reason:** the user keeps the APK. Tested on an Android 15 emulator in CI (branch `claude/apk-back-test`): the old APK left the app
from the set editor, the new one closes only the editor. Open: a fixed signing key in GitHub Secrets (not reachable from the sandbox),
so later APKs can update this one.
**Status:** Active.

## #89 · 2027-01-01 · Back gesture through CloseWatcher; bottom bar with three tabs
**Decision:** dialogs and the side menu register a `CloseWatcher` (`onBack()` in utils.js), so the back gesture closes them without
using the browser history. The guard entry (#37) stays for pages and for browsers without CloseWatcher.
The bottom bar shows only Home, Log and Notes; Programs, History and Progress are in the side menu (changes #40).
**Reason:** the user reported that swiping back with the set editor open closed the app, and asked for the smaller bottom bar.
The closing could not be reproduced in desktop Chromium. The Android wrapper has no back handling of its own (no @capacitor/app),
so there every back press would close the app: check which one the user runs if it still happens.
Update 2027-01-02: the user runs the APK, so that is the cause; web changes cannot fix it. Each CI run signs the test APK with a new
debug key, so a new APK cannot be installed over the old one. Recommended: back up to a folder, install from Chrome, restore there.
**Status:** Active.

## #88 · 2027-01-01 · Notes page
**Decision:** one permanent Notes page (`js/views/notes.js`, `state.notes = [{ id, text, at }]`) for things to remember in later
workouts, not tied to a day or an exercise (those have their own notes, #63). Opened from the bottom bar or the side menu. Last edited first. Text is saved while typing; an emptied note is removed. Notes are part of the backup
file but are **not** sent with the coach sync.
**Reason:** asked for by the user ("en side med notater … som er der hele tiden").
**Status:** Active.

## #87 · 2026-12-21 · v70: fixes after a full audit (blocks follow the calendar, safe storage)
**Decision:** the user asked for all audit findings to be fixed.
- Blocks where every day has a weekday name follow the calendar (`calendarWeek()`/`calendarNext()` in blocks.js): last trained
  block week + 1 when a new calendar week starts. Missed days stay open in the schedule and don't hold the block back; a calendar
  week without any block day pauses it. The block ends when the last week is over. Blocks without weekday names keep
  "next = first day not done". Changes #67 for weekday blocks. A block started mid-week skips the first days of week 1.
- `loggedDays()` counts a day only when a working set is done (planned days count from today on, so they aren't offered twice).
- Replace exercise: done sets stay on the old card, the new exercise gets its own card (corrects #80).
- `isLiveDay()`/`liveKey()`: a workout goes on past midnight while its last set is under 4 h old. Time stops at Finish or after 2 h idle.
- `repair()` in store.js fixes damaged days before `migrate()`; unreadable data is copied to `gymapp.unreadable`; a failed save shows a message.
- sync.js clears deleted days in the sheet (max 5, last 60 days, never from an emptied phone).
- sw.js: saved copy after 5 s on a slow network, error pages are never cached, and only our own caches are deleted (Makrologg shares the origin).
**Status:** Active.

## #77 · 2026-11-24 · Fixes from an outside review; the app stays in English
**Decision:** after a review by an outside tester the user picked five small fixes:
- `.input` gets `font: inherit` and at least 16 px (inputs don't inherit the font; under 16 px iPhone zooms on focus).
- A new barbell exercise with no history starts at the empty bar (20 kg / 45 lb) in the set editor.
- `barChart` uses whole numbers on the axis when all values are whole (no "0.5 workouts" on an empty chart).
- Level, variant, filter and segment buttons are at least 40 px high.
- The exercise picker has a search field at the top of the first page (typing opens the results); the quick pills wrap.
**Also decided:** the app UI stays in **English** – the user said that is how it is meant to be (not Norwegian like
Makrologg). Not done from the review: Home before the profile screen (a "Skip for now" button already exists), shorter backup
reminder on iPhone, automatic tests, deleting the "Main" branch, Loadlog training calories into Makrologg (declined).
**Status:** Active.

## #78 · 2026-11-24 · Last time under each set (easy to undo)
**Decision:** each set chip shows the matching set from the previous session in small text ("100×5"; warm-ups next to
warm-ups, work sets next to work sets, by position). On by default; Settings → "Show last time under each set"
(`settings.lastPerSet = false`) hides it. The "Last: …" line per exercise stays.
**Why:** the most used feature in Strong/Hevy, suggested by the tester. The user asked for it but wants to be able to go back:
**to undo, turn the setting off, or remove `prevFor`/`prevText` and the `.set-prev` span in js/views/log.js and the CSS rule.**
**Status:** Active, on trial.

## #86 · 2026-12-15 · Finish workout by hand (replaces the auto-summary from #72)
**Decision:** logging the last planned set no longer sets `day.finished` or opens the summary. Today's list ends with a
"Finish workout" button (when at least one work set is done); it asks first if planned sets are left, then sets
`day.finished`, stops the rest timer and opens the summary. Afterwards the button reads "Workout finished · Summary".
**Why:** the user found the automatic finish wrong: a workout often goes on after the planned sets (extra sets or exercises).
**Status:** Active

## #85 · 2026-12-14 · Ranked exercise search
**Decision:** one search for the "+" sheet and the exercise picker: store.js `searchExercises(query, list)`. Tiers: name starts
with the text → a word in the name starts with it → every typed word starts a name word → name contains it → words match
name + equipment → match anywhere (group, sub). Within a tier: favourites, most used, curated order. Short forms (db, bb, kb,
sm, bw, ohp, rdl) and a trailing plural "s" ("triceps") are tried as well; accents are ignored.
**Why:** the user's girlfriend searched "tri" and got Close-Grip Bench Press first: the old search matched the muscle group
"Triceps" and kept the curated group order, so name matches were not preferred.
**Status:** Active

## #84 · 2026-12-14 · Small motion touches
**Decision:** js/motion.js adds short animations, inspired by a video the user shared ("20 high craft transitions"):
the check badge draws itself and the chip pops when a set is marked done (flagDone() in tickSet/logAll/set editor,
playPending() at the end of renderLog); plate-coloured confetti from the chip on a new record; digits pop in on the
workout summary tiles (popDigits()); the toast springs in and leaves faster; menus (menuDialog) grow out of the tapped
button (last pointerdown sets transform-origin) with items following one after another. Hover-only effects from the video were left
out (no hover on phones). Everything is off with prefers-reduced-motion.
**Why:** the user asked for these after seeing the video; logging a set is the most frequent action, so it gets the polish.
**Status:** Active

## #83 · 2026-12-02 · Day off with a reason (generalises #82)
**Decision:** "Sick today" became "Not training today?", which opens a menu: Rest day, Holiday, Sick day (the user wanted
exactly these three; a first draft with travel/injured/no time was dropped). Stored as `day.off` ('rest' | 'holiday' | 'sick');
`OFF_REASONS` in store.js has each label and icon (new rest = moon and travel = plane icons). Old `day.sick = true` days still count as 'sick'. Everything from #82 applies to every reason; summaries read
"1 rest · 1 sick". The day menu offers "Not training – add a reason" / "Remove …". Sync sends the label as the title and
`off: reason` (plus `sick: true` for sick days).
**Why:** the user wanted rest days and holidays too, not only illness.
**Status:** Active

## #82 · 2026-12-02 · Sick day
**Decision:** a day can be marked as sick (`day.sick: true`, store.js `isSick()`/`setSick()`): "Sick today" under the Start
button on Home (only while no set is done today) and "Mark as sick day" / "Not a sick day" in the day menu. Marking removes the
exercises with no done sets and the auto name; the block doesn't move. Shown as a dashed thermometer in This week (plus
"· 1 sick day"), a "Sick day" row in History and in the week headings, a hollow dot in the calendar, and a Sick day screen in
the log with Undo. Sync sends the day to the coach sheet with title "Sick day" and `sick: true`. cleanupDay keeps sick days.
**Why:** the user wants a missed workout to show it was because of illness, not skipped for no reason.
**Status:** Extended by #83

## #81 · 2026-11-24 · Pages workflow runs only by hand
**Decision:** pages.yml no longer runs on push (workflow_dispatch only). The site is published by GitHub's built-in
"pages build and deployment" run, which deploys the branch on every push. Partly supersedes #12 (the branch stays the same).
**Why:** from v62 the workflow's deploy-pages step failed every time ("No artifacts named github-pages") and sent the user
failure e-mails, while the built-in build deployed the same commit successfully.
**Status:** Active

## #80 · 2026-11-24 · Replace exercise rebuilds the sets
**Decision:** "Replace exercise" keeps the sets already marked done and replaces the rest with the new exercise's plan:
its last session with progression (warm-ups included, unless sets are already done), else the old card's number of work
sets and reps (barbell with no history starts at the empty bar). Block and deload marks are removed from the card.
**Why:** the user swapped cable row for bent-over barbell row and the cable row's weights and reps stayed on the card.
**Status:** Active

## #79 · 2026-11-24 · Share a workout as an image
**Decision:** js/shareimg.js draws a 1080 px wide card (1080–1350 high) on canvas: Loadlog, date, block week/day, workout
name, four tiles (time, sets, volume, records), up to 9 exercises with a one-line summary (records in gold) and the block
name. The sheet shows the image with Share (Web Share with a file, where supported) and Save image (download). Opened from
the workout summary ("Share as image") and the day menu.
**Why:** the user thought it would be fun to share workouts. The Android app's web view supports neither Web Share nor
downloads, so the sheet says to take a screenshot there; native sharing would need a new APK.
**Status:** Active.

## #76 · 2026-11-13 · Pick the program and block in Settings
**Decision:** Settings get a "Start today's workout" section with two selects: Program (`settings.myProgram`: a program id,
own or built-in, or 'none') and Block (`settings.myBlock`: a running block id or 'none'; empty = the first running block).
`myBlock()` in today.js is used by todayPlan() and the Home card.
**Why:** the user wanted to switch program and block himself without the ⋮ menu or guessing which one the app picks.
**Status:** Active.

## #75 · 2026-11-13 · Start today's workout with any program
**Decision:** `myProgram()` = the program picked with "Use for Start today's workout" (now also built-ins), else the first
own program with weekday names, else the only own program. When that program has no weekday names at all ("Push", "Day 1"),
`todayPlan()` returns `pick` and `startTodayFlow()` asks which day to add (or "Only the block today") before adding the
block day and that program day. Home, Log and History use `startTodayFlow()`.
**Why:** the user's girlfriend got only the block, not her program, from the Start button. Her program days most likely
aren't named after weekdays (or she uses a built-in program), which the weekday matching from #70 needed.
**Status:** Active.

## #74 · 2026-11-13 · Cards fold by hand, not automatically
**Decision:** finished cards no longer fold up on their own (part of #72). Each card with a done set gets a ^ button that
minimises it to one line (`logState.folded`, reset when the date changes); tapping the line opens it. A minimised card that
still has sets left shows "N left" and an empty circle. The blue "next set" ring skips minimised cards.
**Why:** the user often adds an extra set or logs warm-ups by hand, and the card folded away before he was finished.
**Status:** Active. Supersedes the automatic folding in #72.

## #73 · 2026-11-11 · Heaviest plate 20 kg by default
**Decision:** the plate line and plate tool use `settings.maxPlate` (default 20, choice 25/20 in Settings, kg only).
**Why:** the user's gym has no 25 kg plates; 100 kg showed "25 + 15" instead of "20 + 20".
**Status:** Active.

## #72 · 2026-11-11 · v55: the workout on the gym floor (14 of 15 review points)
**Decision:** after a fresh review the user picked 14 changes (all but the shoulder score), shown as mockups first:
- Planned sets: white text, dashed 1.5 px edge; done: filled accent; the next set to do has a blue ring.
- "Main lift": block entries and the big four (`isBigLift`: squat, bench-press, deadlift, overhead-press) get an accent edge
  and a kicker; Home leads with the block's first % lift ("Deadlift 3 × 5 · 155 kg" + warm-up weights) and shows a strip of
  block weeks (done, now, lighter = top % below the week before, test = last week of the 12-week template).
- Warm-ups: `addBlockWorkout` puts `warmupSets()` in front of each % lift (`settings.autoWarmup`, default on). Deadlifts start
  at 60 kg (135 lb) instead of the empty bar. Warm-ups are shown in their own row and don't count in volume, set counts or
  `dayDone`. Readiness lowering rebuilds undone warm-ups.
- Rest: `getRest(exId, entry)` = the exercise's own rest, else `settings.restMain` (180 s) for block sets and the big four,
  else `settings.rest`. Supersets (`entry.ss`, set from the ⋮ menu, consecutive cards): `restFor()` starts rest only after
  the round's last card that still has sets.
- Focus: while a workout is going on (some sets done, some planned) finished cards fold to one line; tap opens them
  (`logState.open`, reset when the date changes).
- Rule line on non-block weighted cards: "6–12 reps · at 3 × 12: +2.5 kg" with a bar; green when all sets hit the top.
- Plates per side under barbell cards (`platesPerSide()` from the set editor).
- Day header: four tiles (minutes from the first set to now while training, sets done/planned, volume, records).
- Summary: when the last planned set of today is done, once per day (`day.finished`), also from the day menu. Compares each
  exercise's top set with the previous session.
- Records (`recordInfo`): only main lifts (`isMainLift`: barbell, Legs/Chest/Back/Shoulders), a work set of 1–10 reps heavier
  than an earlier set with at least as many reps. `isPR` now means this everywhere (trophies, toasts, Home, History).
  Other exercises show their best set with "best" and no e1RM or rep maxes on the Records page.
- History: one line per workout grouped by week (main lift + duration + records), tap for the detail table.
- Progress: "Main lifts in the block" (plan % dashed vs lifted % of training max, one lift at a time) and "Top set per week"
  (heaviest work set, 1–6 reps for the big four, ≤12 for others, 16 weeks) instead of e1RM per month, which made volume weeks
  look like a drop. Week labels "12 Oct"; "Other" only once in legends; weighted bodyweight sets read "+20 kg × 10".
**Why:** the user wanted the app judged as an active lifter would; these were the points that made the log harder to read
in the gym or made the numbers misleading. Not done: shoulder score (#11 in the review).
**Status:** Active.

## #71 · 2026-11-10 · Readiness from the watch on Home
**Decision:** `js/readiness.js` reads the last 10 days of the Garmin tab through the coach sheet's Apps Script
(`GET ?read=garmin&pid=p0`, cached 30 min in `gymapp.garmin`, per device). Today's row is scored: sleep hours (<5 / <6.5),
sleep score (<50 / <65), HRV against the 7-day average (<85 % / <92 %), resting pulse (>avg+4) and body battery (<40).
Result: good (train as planned), reduced (main lift −5 %) or poor (−10 % and drop the last set), shown under the today card
with the numbers. "Lower today's block sets by N %" changes only planned, non-warmup sets of block entries and stores
`day.readiness`. Hidden when the sheet is not connected or there is no row for today. The plan itself is fixed: days are
never moved because of shifts (the user wants a fixed plan regardless of work).
**Reason:** Idea #6 from the 10-ideas list; the user often trains after short sleep around night shifts.
**Status:** Active

## #70 · 2026-11-10 · v52: ten usability fixes (start today, last time, clearer sets, history, trend, programs)
**Decision:** After a review of every screen the user asked for all ten proposals:
1. `js/today.js`: weekday from workout names (English/Norwegian, e.g. "Tue · Bench", "Tirsdag Chest+Tri");
   `todayPlan()` = the running block's open day for today's weekday + the matching day of "my program"
   (`settings.myProgram`, set from the program ⋮ menu, else the first own program with weekday names); `startToday()` adds
   both (skips exercises already on the day) and stores `day.workout` = program day name.
2. Home: today card (plan or progress + "Start today's workout"/"Continue"), this week (Mon–Sun), latest record.
3. Log cards show "Last: 90 kg × 6, 6, 6 · 3 Nov" (previous session, warmups left out).
4. Done sets are filled (accent) with a tick badge; planned sets are dimmer.
5. Set editor: "Last time" line, labelled rows, all six levels in a 3×2 grid, max 3 tags (in use + most used) with "More",
   sticky save button.
6. History lists and counts only days with done sets (`dayDone()` in store; also workout count, week count, Progress).
   Card title = `workoutName(day)` (program day, else block day, else time of day). Pie → thin bar.
7. Strength trend: `settings.trendLifts`, default the four main lifts with data; chips to hide, "+ Choose" to add (max 5).
8. Tab "Exercise" → "Log".
9. Backup reminder only on Home and after 14 days (counts `lastAutoBackup`). The coach sync sends a `setup` record
   (own programs, running blocks with 1RM/base/progress, settings) to a new «Oppsett» tab (Makrologg Kode.gs; not forwarded
   to Supabase). An older script answers "ukjent type"; the app then skips that record instead of blocking the sync.
10. Programs: own programs as lists of days with "Add today" on today's weekday; built-ins as a smaller 3-column grid.
**Reason:** The user wants fewer taps per session and screens that show what matters; the coach should see phone-only setup.
**Status:** Active

## #69 · 2026-11-06 · Built-in "Hybrid PPL" program (the user's own split)
**Decision:** The user's own Hybrid PPL is now a built-in program (`p-hybrid-ppl`, Advanced, 5 days + walking on Thu/Sun),
accessories only, so it pairs with the 12-Week Strength Period block for the main lifts. Others start from it with "Copy and
customise". His custom exercises without a built-in match got new built-ins: `cable-one-arm-row` (One Arm Row · Cable, his "Single arm pulldown")
and `single-arm-pushdown`; "Rear delt flies" maps to `cable-reverse-fly`, "Overhead Tricep Extension" to the cable version (what
he logs). Walking days use `walking` with one set and no target.
**Reason:** The user wants his program available to everyone as a starting point.
**Status:** Active

## #68 · 2026-11-03 · Optional plan mode: plan first, tick off when done
**Decision:** New setting `settings.planFirst` (default off, Settings → "Plan first, tick off when done"). When on, the set
editor's main button saves the set as planned (`done: false`) and a second button saves it as done; a done set gets
"Save set" / "Mark as not done". Every set with numbers gets a small round check box, and each exercise card a big one that
ticks all its sets (rest timer and PR toast as usual) or un-ticks them. "Log all as suggested" is hidden in plan mode, and
the day line shows "N of M exs done". Planned sets still don't count in records, history, charts or the coach sync. Off =
exactly the old behaviour. The setting is per device, so each person chooses on their own phone. "Copy workout to today"
(day menu and History) already copies a past workout as a plan.
**Reason:** The user's girlfriend wants to enter exercises with sets and reps as a plan and tick them off when done; the
user likes the current flow, so it is a setting.
**Status:** Active

## #67 · 2026-11-03 · Block days can be done in any order
**Decision:** A block no longer steps through a fixed position. A day is done when its sets are in the log (entries with
`block: { id, w, d }`) or when the user marked it done without logging (`b.marked: ['w-d']`). `syncBlock()` sets `b.pos`
to the first day that is not done and `b.finished` when none is left; it runs at startup and when block views render.
Removing a block exercise from the log makes that day open again. Schedule: tap any day → Add to today / Open workout /
Remove from the log / Mark as done / Mark as not done; done days show ✓ and the date. "Go back one day" is gone; "Skip next
day" marks it done. Restart sets `b.since` (logs before it don't count) and clears `marked`. On the first run old blocks
mark every unlogged day before their old position, so nothing moves.
**Reason:** The user wants to add or remove days he has done or plans to do instead of being forced through them in order.
**Status:** Active

## #66 · 2026-11-03 · 12-week block: main lifts only, on the Hybrid PPL week
**Decision:** `bt-strength-12` holds only the main lifts on five days that match the user's Hybrid PPL program:
Mon squat (heavy), Tue bench (heavy), Wed heavy deadlift with belt, Fri light paused / high-bar squat (new % table
`P12.fri`, 65–80 % of the training max, same light weeks), Sat paused bench + overhead press + light beltless deadlift
(`P12.dlLight`, 60–75 %). Heavy deadlift is Wednesday, not Saturday, so it never lands the day after Friday's squat and two
days before Monday's heavy squat. Test week: Mon squat, Tue bench, Wed deadlift,
Sat press. Accessories come from the user's own program. Running blocks are rebuilt once at startup by
`upgradeStrengthBlocks()` (lifts read from the old week 1, maxes/base/position kept); new blocks get `layout: STRENGTH_LAYOUT` (2); raise it when the template's days change.
**Reason:** The user wants the block to drive only the main lifts and to fit his Hybrid PPL days; his record period
(Apr–May 2026) had squat twice a week on those days.
**Status:** Active. Changes #62 (A–E with accessories, day E).

## #65 · 2026-10-31 · Personal records lead with actual lifts
**Decision:** The exercise detail's record tiles show, in order: Heaviest lift (weight × reps, date; most reps wins a tie),
Best single (1RM) when a 1-rep set exists, Est. 1RM with the set it came from and the date, Best volume (date), Sessions.
`records()` adds `single` and stores `w`/`r` on `best1rm`. The day's records dialog also leads with the heaviest lift.
**Reason:** The user wanted his real max weight shown, not only an estimate.
**Status:** Active

## #64 · 2026-10-30 · 12-week block takes the real 1RM (base 95 %)
**Decision:** `bt-strength-12` now has `base: 95`: the user enters the real 1RM and the block works from a 95 % training max.
Blocks started earlier (base 100 with a training max) are converted once in `migrate()`: maxes ÷ 0.95 (rounded to 0.5),
base 95, so every planned weight stays the same. New blocks get `rmBase: true` so the conversion never touches them.
**Reason:** The user did not want to work out a training max himself; with a training max typed as the 1RM, the test week
came out about 5 % too heavy (e.g. 222.5 deadlift from 200).
**Status:** Active. Changes #62 (base 100).

## #63 · 2026-10-24 · Exercise notes and workout notes
**Decision:** `entry.note` (one note per exercise in a workout, ⋮ → Add note) and `day.note` (a note for the whole workout,
day menu → Add workout note). The old day "comment" is `day.title` and is now labelled "Workout name". Notes show in
italics under the exercise title / workout name. Coach sync sends `note` and `notes: [[exercise, note]]` only when set,
so days without notes keep their fingerprint and are not re-sent. Kode.gs shows them (plus set tags and comments) in «Økter».
The old load() migration that moved a legacy `day.note` into `title` and deleted it was removed, since it erased the new notes.
**Reason:** The user wanted to comment on a whole exercise or workout instead of on every set.
**Status:** Active

## #62 · 2026-10-17 · Built-in "12-Week Strength Period" block
**Decision:** A built-in block template (`bt-strength-12`) with four slots (squat, bench, deadlift, OHP), 5 days A–E (E = accessories only, skippable), accessories
as normal items, weeks 4/8/11 lighter (accessories 2 sets) and a 3-day test week 12. Percentages are of a training max
(about 95 % of 1RM, base 100) and chosen so the coach plan's kg values come out exactly. Pct items may carry `tags`
(pause bench = bench-press tagged `paused`) and a `note` written as the comment on the first set. Each new period is the
same template restarted with updated maxes.
**Reason:** The user asked to have his coach plan (Claude Docs plan) inside Loadlog under Programs → Blocks.
**Status:** Active

## #61 · 2026-10-17 · Coach sync sends the equipment for shared exercise names
**Decision:** When several exercises share a name (Bench Press, Incline Bench Press, Squat …), `js/sync.js` sends
"Name (Equipment)", e.g. "Incline Bench Press (Dumbbell)". Unique names are sent as before. The change alters the
fingerprints, so the affected days are re-sent automatically and the sheet rows are replaced.
**Reason:** Claude could not tell barbell and dumbbell incline press apart in the sheet (user request).
**Status:** Active

## #60 · 2026-10-16 · Coach sync to Google Sheets
**Decision:** Settings get a "Coach (Google Sheets)" section. With a web app address (`settings.sheetUrl`), `js/sync.js`
POSTs one record per logged day (done sets: exercise, group, weight, reps, time, distance, level, tags, comment, e1RM)
and one per body measurement to an Apps Script web app. The script is shared with Makrologg and lives in that repo
(`data/coach/Kode.gs`); it fills the tabs Økter, Sett and Kroppsmål. Only changed records are sent; fingerprints are kept
per device in `gymapp.sync` (not in backups). `store.save()` fires `gymapp:saved`, which schedules a sync.
Person id is `p0`, the same as "Meg" in Makrologg.
**Reason:** The user wants Claude (as coach) to read the training log daily and weekly. The data was only on the phone.
A text/plain POST avoids a CORS preflight, so no native code or new APK is needed.
**Status:** Active

## #59 · 2026-10-16 · Food removed again
**Decision:** The Food tab (#56) and the barcode scanner (#58) are removed: Food tab, Home's Food button, the kcal line on
History cards, the Makrologg import in Settings, `js/food.js`, `js/views/food.js`, `js/vendor/` (ZXing), and the Android
`BarcodeScanPlugin` with its camera permission. Home keeps three buttons: Exercise, Programs, History. The bottom bar is Home,
Exercise, Programs, History, Progress (Programs is back where Food was). Food data already saved stays untouched in
`state.food` (and in backups); nothing reads it, so it can come back if the user changes their mind.
`openModal`'s `onClose` hook stays (generic).
**Reason:** The user tried it and does not like it: "Gjerne fjern matdelen fra appen. Jeg liker det ikke." (2026-10-16).
**Status:** Active. Approved and published in v41 (2026-10-16). Supersedes #56 and #58; changes #57 (Programs replaces Food).

## #58 · 2026-10-07 · Barcode scanning like Makrologg: live camera
**Decision:** "Scan barcode" opens the camera straight away and reads the code by itself. In the Android app a native plugin
(`BarcodeScanPlugin`, zxing-android-embedded 4.3.0, the scanner Makrologg used) opens a full-screen scanner; it needs a new
APK. In a browser the sheet shows a live camera view and checks a frame every 200 ms with `BarcodeDetector` when it supports
EAN, otherwise with ZXing (`js/vendor/zxing.min.js`, @zxing/library 0.21.3, Apache-2.0, loaded only when scanning). A photo
(same decoders, tried at two sizes) and typing the numbers stay as fallbacks. `openModal` got an `onClose` hook so the camera
always stops. Makrologg's last fallback (AI reading the digits) is not ported (no server, #56).
**Reason:** The user reported that scanning products did not work like in Makrologg (2026-10-07): v39 only read a photo,
and only where `BarcodeDetector` exists, which the Android WebView and iPhone lack.
**Status:** Superseded by #59 (removed 2026-10-16).

## #57 · 2026-10-07 · Home page with three buttons
**Decision:** The app starts on a simple Home page: the greeting ("Are you ready to grind, NAME?") and three big buttons,
Food, Exercise and History, each with a one-line status (today's kcal and protein / today's exercises and sets / number of
workouts and the last one). Food and Exercise open today. Home is the root for the back-button guard (#37): back goes to the screen a view was opened
from (e.g. History → a day → back = History), and from a tab or side-menu screen to Home; the greeting moved
there from History. Bottom bar: Home, Food, Exercise (the day log), History, Progress. Programs is only in the side menu.
Code: `js/views/home.js`.
**Reason:** The user asked for a simple home page with three buttons before the Food tab is published (2026-10-07).
**Status:** Active. Approved and published in v39 (2026-10-07). Supersedes "History as the start page" in #36.

## #56 · 2026-10-07 · Food tab, ported from the user's Makrologg app
**Decision:** Loadlog gets a Food tab (a tab and one of the three Home buttons, #57) with what Makrologg had: a calorie ring with kcal
left, protein/carbs/fat bars against goals, five meals (Breakfast, Lunch, Dinner, Evening meal, Snacks) with "Copy yesterday",
a water counter, goals with a Mifflin–St Jeor calculator, and the last 14 days (chart + averages). Foods: 59 common Norwegian
foods (English names, searchable in Norwegian), own foods, Open Food Facts search and barcode lookup (barcode from a photo via
`BarcodeDetector` where the browser has it, otherwise typed). Data in `state.food` = `{ goals, calc, items, days }`, so it is in
every backup. Body weight stays in `state.body` (one weight log). Settings imports a Makrologg backup (text or file): days,
own foods, goals and weights. History cards show the day's kcal and protein. Code: `js/food.js`, `js/views/food.js`.
Not ported: Makrologg's AI features (read a label / estimate a meal from text or a photo); they only worked inside Claude
and would need a server with an API key. Not ported: Makrologg's own APK self-update.
**Reason:** The user asked to put "almost the whole" Makrologg app into Loadlog (2026-10-07).
**Status:** Superseded by #59 (removed 2026-10-16).

## #55 · 2026-10-04 · The app is called Loadlog
**Decision:** The visible name is **Loadlog** (page title, manifest, side menu, backup and photo export file names, Android
app name). Internal names stay as they are so nothing breaks: the storage keys (`gymapp.v1`, `gymapp.session`,
`gymapp.seenVersion`), the IndexedDB name, the cache name prefix, the repo name and the web address.
**Reason:** The user chose "Loadlog" from the name ideas (GrindLog and OmniGym were taken). Not a trademark search; the user
should still check Play and Patentstyret before the store launch.
**Status:** Active (supersedes the open name question in #54)

## #54 · 2026-10-04 · Paid app: 7 days free, then 199 NOK once
**Decision:** If the app is sold on Google Play: free download with everything open for 7 days, then a one-time in-app
purchase of 199 NOK unlocks it for good (Google Play Billing; the trial is counted in the app, since Play only has built-in
trials for subscriptions). After the trial, the user's own data stays readable and exportable; only logging new workouts
needs the purchase. A subscription (e.g. 25 NOK/month) can be added later as an alternative.
**Reason:** The user's choice. No server costs, so a one-time price is fair and easy to sell.
**Status:** Active. Requires: private repo, bundled web files instead of live loading, Play Billing, merchant account.

## #53 · 2026-10-04 · No references to other apps as inspiration
**Decision:** Code comments, README, CLAUDE.md, MEMORY.md and this log no longer describe the app as built after or inspired by
another app, and `docs/DESIGN-REFERENCE.md` (notes about another app's screens) is deleted. Older entries here were reworded
to match. What stays: the CSV import of the user's own diary export (it names the file format it reads) and the deploy
branch name, which GitHub's Pages environment depends on. Git history still holds the old texts.
**Reason:** The user wants the app to stand on its own, possibly as a paid app.
**Status:** Active

(#52, the Android app plan, is on the branch `wip-android` until that work is merged.)
## #52 · 2026-10-04 · Android app with Capacitor, loading the live web app; Google Play; backup to a folder the user picks
**Decision:** A Capacitor 8 Android project lives in `android-app/` (appId `app.loadlog` since 2026-10-04, name Loadlog; the first test build used `io.github.breenskillzctrl.gymapp`).
The app's WebView loads the live site (`server.url` = https://breenskillz-ctrl.github.io/GymApp/), so every web deploy updates
the app without a new upload; a store upload is only needed for native changes. Dark launch theme, adaptive icon drawn as
a vector (same shapes as icons/icon.svg), legacy icons rendered from icons/icon.svg. `.github/workflows/android.yml` builds a
debug APK on pushes that touch `android-app/` and publishes it as the pre-release `android-test`
(…/releases/download/android-test/Loadlog-test.apk). The signed .aab for Play will use an upload key kept only in GitHub
Secrets. Distribution: Google Play (the user's choice), starting on the internal testing track, which avoids the
12-testers/14-days rule for new personal accounts. Safe storage (user had no preference): planned as automatic backup files
written to a folder the user picks once with Android's folder picker (e.g. a Google Drive folder), plus Android Auto Backup
(`allowBackup`). No Google Cloud project or secrets needed.
**Reason:** The user wants "a real app and safe storage of files" and chose Google Play. Live loading keeps the current
publish flow; the folder picker reaches Google Drive without OAuth setup.
**Status:** Active. Phase 1 (test APK) and phase 2 (folder backup) done 2026-10-04: native `FolderBackupPlugin`
(`android-app/.../app/loadlog/`) picks a folder with ACTION_OPEN_DOCUMENT_TREE, keeps the permission, writes
`loadlog-auto-YYYY-MM-DD.json` and keeps the newest 14; `js/backup.js` `autoBackup()` runs at start and when the app goes to the
background (at most every 3 h), and Settings → Data shows the folder (Android app only). Next: signing + .aab, Play listing.

## #51 · 2026-10-03 · Set variants as tags
**Decision:** A set can carry tags from `SET_TAGS` in data.js: Paused, Tempo, Speed, Backoff, Beltless, Deficit, and (added at the user's yes the same day) Close grip, Wide grip,
Touch & go, Sumo, and Unilateral (asked for later the same day, v33) (`set.tags`, ids in that order).
Update v34 (user, same day): Speed merged into Tempo ("speed" notes and tags become Tempo); Backoff and Touch & go removed,
their sets get the word back in the note (`RETIRED_TAGS` in data.js). Current tags: Paused, Tempo, Beltless, Deficit,
Close grip, Wide grip, Sumo, Unilateral. The set editor has a row of toggle chips under the levels; a new set takes the tags of the set before it, and
suggested sets for next time keep them (`progressSet`). Set chips in the log show the tags in small blue capitals. Old free-text
notes are converted once (`tagSetsFromNotes()` in `migrate()` and on GymKeeper import): "paused", "3 sec paused", "backoff",
"belteløs" … become tags and the words leave the note; the rest of the note stays. The Records page adds a line with the
best set per variant. Variant sets still count for the exercise's normal records: they are harder or lighter, never easier.
**Reason:** The user picked idea #3 ("varianter som merker"); their imported set notes use paused/speed/backoff/belteløs a lot.
**Status:** Active (approved and published 2026-10-03, v32).

## #50 · 2026-10-03 · Rack pulls get their own exercise
**Decision:** New built-in exercise `rack-pull` (Back, Barbell). Deadlift sets whose note mentions "rack pull" ("rackpull",
"høy rackpull", "lav rack pull" …) are moved to a Rack Pull card right after the deadlift card: on import, and once for data
already on the phone (`splitRackPulls()` in `migrate()`).
**Reason:** The user's Records page showed a deadlift 3RM of 200 kg, but they have only pulled 200 kg once. In the imported diary the
rack pulls on 2025-12-03 were logged as "Deadlift" with a note, so they counted as deadlifts.
**Status:** Active (approved and published 2026-10-03, v31).

## #49 · 2026-10-03 · Records page with all personal records
**Decision:** A new view `records` (side menu "Records", also from "All records" on Progress and in the day's records dialog)
lists every logged exercise's records, grouped by muscle group and searchable. Each row shows the best set and date, the
estimated 1RM (weighted lifts) or the best reps/time/distance, and the 1, 3, 5 and 10 rep maxes (heaviest weight for at least
that many reps; all four are always shown, "–" when missing, as the user asked). On top: number of exercises, PRs this year and the five latest PRs.
A PR uses the same rule as `isPR()` (higher e1RM / reps / time / distance than every earlier day); warm-up sets do not count.
**Reason:** The user asked for a separate page with all their PRs.
**Status:** Active (approved and published 2026-10-03, v30).

## #48 · 2026-10-03 · Accent colour changed from orange to the icon's plate blue; icon with four plates
**Decision:** `--accent` is now `#2c5aa8`, the dark blue of the plates in the app icon, with white `--accent-ink` on it. A lighter
tint of the same blue, `--accent-hi` (`#6b97e0`), is used wherever the accent is text, an icon or a thin line on the dark
background (tabs, text buttons, the name in the greeting, rest ring, charts, muscle highlights), because `#2c5aa8` alone is too
dark to read there (contrast about 2.6:1, vs about 6:1). The app icon now has four plates instead of five.
**Reason:** The user asked for the orange in the app (e.g. "Add exercise" and the active "Log" tab) to use the same blue as the
plates, and changed their mind from five to four plates.
The empty log day no longer says "Empty Day" with a zzz drawing: today shows a short motivating line (a new one each day,
one uses the profile name), past days say "Rest day", future days "Nothing planned yet" (asked by the user the same day).
**Status:** Active (approved and published 2026-10-03, v29). Supersedes the orange accent of #40.

## #47 · 2026-10-03 · "What's new" note after every update
**Decision:** `js/changelog.js` holds `APP_VERSION` and a `CHANGELOG` list (version, date, short user-facing points). On start the
app compares `APP_VERSION` with `localStorage['gymapp.seenVersion']` and, after an update, shows the entries the user has not
seen yet in a "What's new" sheet, once. A fresh install only records the version. The side menu has "What's new" to read the
whole list again. Every release that bumps the cache version must add an entry.
**Reason:** The user asked for an update message listing the changes, pushed out with every update.
**Status:** Active (approved and published 2026-10-03, v28).

## #46 · 2026-10-03 · New app icon: dark-blue plates on a bar, on graphite
**Decision:** The orange dumbbell icon is replaced by our own drawing: a loaded barbell sleeve seen from the side: a grey bar that runs out of the left edge, with the
stopper (collar) on the left, five equal dark-blue plates with black outlines, pressed together, that the bar runs through, and a clip on the short right end, on a
graphite gradient. `icons/icon.svg` keeps rounded corners; the PNGs are full
squares so Android and iOS can apply their own mask. The icon URLs carry `?v=2` so phones fetch the new files.
**Reason:** The user wanted a black/white/grey icon without a dumbbell. They picked option A ("Stack") from four drafts and
asked for it turned 90° to the right, with three equal plates in one colour, the bar going through them, a stopper and a clip. After seeing
blue variants they chose dark blue (#2c5aa8) plates with a black outline, pressed together, and five plates (of 2–6 shown); changed to four plates in #48.
**Status:** Active (approved and published 2026-10-03, v28).

## #45 · 2026-10-03 · Local profile with optional password, greeting and muscle-group mix on History
**Decision:** The user can create a profile (name, username, optional password) on first start or skip it. The profile is stored
in `state.profile` on the device; the password is saved only as a salted PBKDF2-SHA256 hash (150k iterations). With a password
the app opens on a sign-in screen ("Stay signed in on this phone" keeps it unlocked; Profile → "Lock app now" signs out).
"Forgot password" removes the password after the username is typed. History starts with "Good morning/afternoon/evening/night",
"Are you ready to grind, NAME?", total workouts, workouts this week, and a pizza-style pie (user 2026-10-03) with the share of working sets
(no warm-ups) per muscle group, all time or last 30 days.
**Reason:** The user asked for a profile with login, a personal greeting and a percentage split of the muscle groups, placed at the
top of History. They had no preference between local and cloud login; local needs no server and no secrets (#3, #6).
The lock keeps casual eyes out but does not encrypt the data, and the app says so in the profile dialog.
**Status:** Active (approved and published 2026-10-03, v27).

## #44 · 2026-10-02 · Own, minimal controls
**Decision:** After two preview rounds with the user (first version felt "big and noisy"):
- Sets are hairline chips; the set level is a thin coloured line at the bottom; suggested sets have a dashed edge. A small
  dashed "+" chip ends the row (no "+" icon in the card header). Log cards have no muscle figure and no group tags.
- Set editor: round outline −/+ steppers around an underlined number, levels as one row of text chips, one "Save set" button;
  delete is a trash icon in the header, cancel = tap outside / back.
- Log: day label with ‹ › arrows (tap the label for the calendar), trophy in the top bar, a small "Add exercise" pill
  bottom-right instead of the round FAB.
- "+" sheet: shortcut text links (Recent, Program, Copy a day, Comment), muscle groups as a plain list with a colour dot;
  closed with ✕ in the header and a grip (no floating "CLOSE").
- Rest timer: a small ring that empties, text buttons.
- Muscle-figure thumbnails stay only in exercise lists/search and on the exercise detail page.
**Reason:** The user wanted the app to have its own identity and asked for a calmer, minimalist look.
**Status:** Active

## #43 · 2026-09-29 · Muscle-map figure redrawn with the user, plus a detail close-up
**Decision:** The body figure was redrawn over several rounds with the user, using their reference pictures for proportions
only (no copied artwork): a muscular build with a larger head, thick arms and legs, light outline between the muscles; then
20 % shorter (option 3 of 3) and about 8 % narrower with the arms moved in, because the shoulders looked too wide. Thumbnails
have no equipment badge and zoom to the upper or lower body when all primary muscles are there (option B), else show the whole
body. The exercise detail page opens with a close-up of the trained body part with muscle fibres (inspired by the user's
engraving-style reference), the primary and secondary muscles as chips and the equipment in large type; photos follow under
"How to". Code: `muscleSvg(ex, crop)`, `muscleDetail(ex)`, `muscleLists(ex)` in `js/musclemap.js`.
**Reason:** The user found the first figure blocky, the head too small and the arms too thin, and approved this version.
**Status:** Active (updates #42)

## #42 · 2026-09-29 · Own muscle-map thumbnails for every exercise
**Decision:** List and card thumbnails are our own drawings (`js/musclemap.js`): a front or back body figure where the trained
muscles are lit (orange = primary, faded orange = secondary) and a small badge for the equipment. Muscles come from an id
override, else the muscle region (`group|sub`), else keywords in the name (covers custom and imported exercises). The
free-exercise-db photos (#19) stay on the exercise detail page only.
**Reason:** The user found the photo thumbnails messy and wanted one style for all exercises. Gym Visual images cannot be used:
the app and repo are public, so even "personal use" would redistribute them (#4). The legal route, if the user ever buys a
Gym Visual licence, is a local image-pack import that never goes into the repo.
**Status:** Active (supersedes the thumbnail part of #19)

## #41 · 2026-09-29 · Persistent storage and one backup file with photos
**Decision:** On start the app calls `navigator.storage.persist()`. Settings shows whether storage is protected (and warns on
iPhone Safari when the app is not opened from the home screen, because of Safari's 7-day rule). A backup is one JSON file: the
state plus `photos` (data URLs) and `backupVersion: 2`; old backups without photos still restore. "Back up to Drive, iCloud…"
uses the Web Share API with the file (shown only where file sharing works); "Download backup" saves to downloads; the weekly
reminder uses sharing when available. Restore replaces workout data and adds the photos. Code: `js/backup.js`.
**Reason:** The user asked whether data can disappear and wanted both protections (2026-09-29).
**Status:** Active (the separate photo export from #35 stays as an extra)

## #40 · 2026-09-29 · "Steel & orange" look, bottom tab bar
**Decision:** Replace the black/green look with the user's pick from a preview of three options:
slate greys (#15181c background, #1e2329 cards with a thin edge) and one orange accent (#ff7a1a, dark text on it). Type is Barlow
for the UI and Barlow Condensed for numbers and page titles (uppercase), self-hosted in `fonts/` (SIL OFL, `fonts/OFL.txt`) so
they work offline. A bottom tab bar (History, Log, Programs, Progress) sits on every page; the drawer keeps the rest. Round FAB,
pill "Start workout", orange app icon. Set level colours and muscle-group colours are unchanged. All colours are tokens in `:root`.
**Reason:** The user wanted a look of its own and chose option 1 of 3 from a preview (2026-09-29).
**Status:** Active (supersedes the colour part of #14)

## #39 · 2026-09-29 · No RIR/RPE
**Decision:** The app does not get RIR or RPE. Effort stays as the six set levels (warm-up, easy, normal, hard, failure, drop).
**Reason:** The user decided against it after the proposal (2026-09-29).
**Status:** Active

## #38 · 2026-09-28 · Failure holds the weight until every set matches
**Decision:** `progressSets()` in store.js: if any working set at a weight ended in failure last time, every working set at that
weight is suggested at the same weight with the best reps done there (110×4, 110×4, 110×3 F → 110×4 ×3). Only when they are all
done without failure does normal double progression (+1 rep, then more weight) continue. Warm-up and drop sets are not affected;
applies to weight+reps and reps-only exercises with suggestions on.
**Reason:** The user's rule (2026-09-28): "110×4, 110×4 and 110×4 before you move on to 110×5".
**Status:** Active. (RIR/RPE was proposed at the same time and declined, see #39.)

## #37 · 2026-09-28 · Phone back button stays inside the app
**Decision:** app.js keeps one "guard" history entry above the app's own entry. Back pops it; the app then closes the drawer or the
top dialog, or goes from any page to History, and pushes the guard again. On History with nothing open it shows "Press back again
to exit", and the next back leaves. The guard is renewed on every tap because Chrome skips entries made without a user gesture.
**Reason:** The user found that the phone's back button closed the app ("fryktelig irriterende").
**Status:** Active

## #36 · 2026-09-28 · History page, and the app opens there
**Decision:** New History view (drawer, above Workout log): compact cards per workout day, newest first, grouped by month, loaded 25
at a time. Each card: title (day comment, else Morning/Afternoon/Evening Workout from set times), date, duration, volume, PRs, and
"n × exercise | best set". Tap opens the day; ⋮ = open, repeat today, delete. The app starts on History; "Start workout" (bottom
right, "Continue workout" when today has exercises) opens today's log. Also: empty 0 kg × 0 rep sets from GymKeeper are skipped on
import and removed from already imported data (they were planned sets that were never done).
**Reason:** The user asked for a history list as the start page.
**Status:** Active. 2026-09-28 update (user): the card title is only Morning/Afternoon/Evening Workout ("Workout" when there
are no set times, e.g. imported days); the day comment or block name goes on its own smaller line right under it.

## #35 · 2026-09-28 · Separate export/import file for progress photos
**Decision:** Photos get their own file (`gymapp-photos-YYYY-MM-DD.json`, images as data URLs) from Settings or the ⬇/⬆ buttons in
Progress photos. Import merges: photos with an id already on the device are skipped. Choosing a photo file under "Import backup"
imports the photos instead of failing. The workout backup stays small and separate.
**Reason:** The user wanted photos to survive a phone change (follow-up to #34).
**Status:** Active

## #34 · 2026-09-28 · Progress photos in IndexedDB
**Decision:** Front/side/back photos per date (drawer → Progress photos, also from Progress and Body measurements). Images are
scaled to 1400 px (plus a 320 px thumbnail), stored as JPEG blobs in IndexedDB (`gymapp-photos`, `js/photodb.js`), never
uploaded and not part of the JSON backup. Compare picks a pose and two dates: side by side or a before/after slider, with days
apart and the body-weight change. "Delete all data" also clears the photos.
**Reason:** The user asked for progress photos that can be compared. localStorage (~5 MB) is too small for images; keeping them
on the device keeps private photos private.
**Status:** Active

## #33 · 2026-09-28 · Left and right arm and thigh
**Decision:** Body measurements have `armL`/`armR` and `thighL`/`thighR` instead of `arm`/`thigh`. `migrate()` moves an old
single value to the right side.
**Reason:** The user asked for left/right on arm and thigh (screenshot of the measurement form).
**Status:** Active (updates #28)

## #32 · 2026-09-28 · Weekly backup reminder
**Decision:** A banner on today's log when there are 3+ workout days and no backup (or "later") in 7 days. Export sets
`state.lastBackup`; the ✕ sets `state.backupSnooze`.
**Reason:** All data lives only in localStorage; the user asked for the reminder (idea #11).
**Status:** Active

## #31 · 2026-09-28 · 5/3/1 next cycle from the AMRAP sets
**Decision:** Block AMRAP sets store `goal` (prescribed reps). When a block ends, a lift whose "+" sets all reached their goal
gets its training max raised one step (2.5 kg upper / 5 kg lower); stored 1RM += step ÷ base %. A missed "+" set keeps the max.
Blocks without AMRAP sets still suggest the best e1RM (#23). "Start again from week 1" stays ticked.
**Reason:** Wendler's standard progression; user asked for auto training max (idea #9).
**Status:** Active

## #30 · 2026-09-28 · Stall detection and one-tap deload
**Decision:** A weighted card (not a block card, nothing logged yet) shows "No progress in 3 sessions" when the best working e1RM
of the last 3 sessions did not beat the session before. "Deload −10 %" lowers the planned working weights by 10 % (rounded).
**Reason:** Idea #10.
**Status:** Active

## #29 · 2026-09-28 · Strength trend and weekly sets charts
**Decision:** Progress shows best e1RM per month (sets ≤ 12 reps, warm-ups excluded) for the 4 most-trained weighted lifts over
12 months, and stacked weekly working sets per muscle group for 12 weeks. Own canvas code, no libraries.
**Reason:** Idea #7.
**Status:** Active

## #28 · 2026-09-28 · Body measurements
**Decision:** `state.body` entries become `{ date, weight?, chest?, waist?, arm?, thigh? }` (old entries still valid, no migration).
Chips on Progress pick the measure for the chart; the drawer item opens a form for all five. Lengths in cm (in for lb).
**Reason:** Idea #8; the user added chest.
**Status:** Active

## #27 · 2026-09-28 · GymKeeper CSV import, plus log-all, warm-ups, rest per exercise, wake lock, duration
**Decision:** Settings → "Import from GymKeeper (CSV)" (`js/import.js`). Exercises match by "Name · Equipment" plus an alias table;
unknown ones become custom exercises with a guessed group/type. Set comments map to levels ("Hard (failure)" → failure, other
text in brackets → set comment). Day rows give `duration` and the 💬 title. Existing days are kept or replaced (user chooses).
The user's own export file is never committed (public repo, personal data).
Also: "Log all as suggested" (button + menu), "Add warm-up sets" (bar×10, 50 %×5, 70 %×3, 85 %×1), rest seconds per exercise
in "Exercise settings" (`progression.rest`), set timestamps `at` → workout duration in the day summary, and a screen wake lock
while today has exercises (Settings toggle, on by default).
**Reason:** The user asked for all suggested ideas (#1–#6) and sent their export.
**Status:** Active

## #26 · 2026-09-28 · Blocks live under Programs
**Decision:** The Programs page has two tabs, **Programs | Blocks**. The Blocks tab holds everything the old Blocks page had.
Running blocks show as an **"Active blocks" card at the top** of the Programs tab and of the "From program" sheet, with an "Add"
button for the next block day. The drawer item is now "Programs & blocks". The old `#blocks` link opens the Blocks tab.
**Reason:** The user wanted blocks under Programs, possibly as their own category at the top. This was the suggested option.
**Status:** Active

## #25 · 2026-09-28 · Block base % per template: 100 % for Russian Squat and Smolov Jr.
**Decision:** The default base % comes from the template: **Russian Squat Program 100 %, Smolov Jr. 100 %, 5/3/1 90 %** (training
max is part of 5/3/1), and custom blocks 100 %. It can still be changed per block. Running Russian/Smolov blocks that were started
with 90 % are corrected to 100 % once, by `migrate()`.
**Reason:** The user said the 90 % training max is wrong for blocks, at least for the Russian Squat Program, whose percentages are
of the real 1RM (1RM 150 → 120 kg at 80 %, as in the user's ExRx table).
**Status:** Active. Supersedes the "base defaults to 90 %" part of #23.

## #24 · 2026-09-28 · Adjustable text and number size
**Decision:** Settings has a "Text and number size" slider (80–150 %, step 5, live preview), stored as `settings.textScale`. Every
font size in `styles.css` is written as `calc(Npx * var(--fs))`, and `applyTextScale()` sets `--fs` on `<html>` at startup and while
dragging. The canvas charts scale their fonts too. Only text and numbers scale; icons, buttons and spacing stay the same.
**Reason:** The user asked for a slider to change the text and number size.
**Status:** Active

## #23 · 2026-09-28 · Block training
**Decision:** A new "Blocks" page (drawer). A block is weeks × days × items. An item is either sets × reps @ % (with optional AMRAP
"+" and weight steps) or "normal progression" for accessories. Weight = 1RM × base % × set % (+ steps), rounded to the exercise's
weight step. Base % per block (defaults: see #25). Progress is sequential ("Week 2 · Day 3"): "Add next workout to today" adds the day as planned sets (showing "80 %")
and moves on. You can skip, go back, or tap any day in the schedule table. At the end, the app suggests new 1RMs (best e1RM
during the block) and can restart the block. Built-in templates: Russian Squat Program (6×3, per the user's ExRx table), 5/3/1
(4-week cycle, "+" sets, deload) and Smolov Jr. (3×4, +steps in weeks 2–3). The user can create their own templates (copy week,
add week). The code is in `js/blocks.js`, `js/views/blocks.js` and `js/views/blockeditor.js`. The data is in `state.blocks` and
`state.blockTemplates`. Entries created by a block carry `entry.block = { id, w, d }`, and their sets carry `pct` / `amrap`.
**Reason:** The user asked for block training and answered: training max 90 %, sequential progress, templates Russian/5-3-1/Smolov Jr + custom.
The accessory choice was left open, so the recommended option (normal progression) was used.
**Status:** Active

## #22 · 2026-09-28 · Show "Last time → Suggestion" in the app
**Decision:** Suggested sets keep last session's values (`set.last`). The card shows the change under each suggested set
(green "+1 rep" / "+2.5 kg"), and the set editor shows a "Last time | Suggestion" table for that set. Logged sets don't store `last`.
**Reason:** The user liked the "Sist / Forslag" table from the chat and wanted it in the app.
**Status:** Active

## #21 · 2026-09-28 · Per-exercise rep ranges with double progression
**Decision:** Each exercise has a rep range (min–max), a weight step and an on/off switch (`state.progression[exId]`,
defaults in `getProgression()`). Suggestions per working set:
- below max: same weight, +1 rep
- at max: + weight step, with reps from the same estimated 1RM (Epley), rounded, capped at max−1 and at least min
- far above max (e.g. 10 reps on deadlift with a 1–5 range): jump to the weight where max reps fits
- warm-ups are unchanged; bodyweight without added weight stays at max; timed exercises get +5 s
Defaults are the user's own ranges: Deadlift 1–5, Bench Press (barbell) 1–12, all triceps 10–30. Otherwise 6–12 (weight + reps)
or 5–20 (reps only). The weight step is 2.5 kg (dumbbell 2, kettlebell 4, lb 5). Edit it via the card or list ⋮ → "Rep range", or in
the exercise details. Changing the range recalculates today's suggestions if nothing has been logged on that card yet.
Examples: DL 180×5 → 182.5×4; Bench 110×12 → 112.5×11; Triceps 20×30 → 22.5×23.
**Reason:** The user pointed out that different exercises have different rep targets.
**Status:** Active. Extends #20 (the flat +1 rep rule).

## #20 · 2026-09-28 · Progressive overload suggestions
**Decision:** When an exercise is added manually or from a program and it has history, the card gets *suggested* (planned) sets
copied from the last session with progression: **same weight, same number of sets, +1 rep** on every working set (+5 s for timed
exercises; distance unchanged). **Warm-up sets (grey) are repeated unchanged.** Suggested sets show a hollow dot in last time's
level colour; tapping one opens the editor pre-filled, and saving marks it done. Exercises without history still open the set
editor directly. "From another day" and "Copy to today" copy sets exactly, without progression. The logic is in `progressSet()` / `makeSets()` in `store.js`.
**Reason:** The user asked for it. Example: last time 3 × 110 kg × 3 → suggestion 3 × 110 kg × 4.
**Status:** Active, refined by #21 (rep ranges)

## #19 · 2026-09-28 · Exercise photos from free-exercise-db (public domain) for now
**Decision:** 198 of 231 exercises show photos from free-exercise-db (Unlicense / public domain): a 144px thumbnail and
two 420×280 frames (start and end position) that alternate in the detail view. The rest keep our pictograms. The mapping is in
`js/photos.js` and `docs/photo-sources.json`. A credit is shown in Settings → About.
**Reason:** The user wanted real exercise images. The dataset the user found (hasaneyldrm/exercises-dataset) is MIT for data
only; its images/GIFs are © Gym visual and need our own purchased licence ("cloning this repository does not grant you any licence
to the media"). Gym visual's licence is a one-time purchase per item. The user may buy it later. The images are swappable
per exercise id (replace `img/ex/<id>-*.jpg`). If Gym visual media is bought, check its redistribution terms first, because the
repo is public.
**Status:** Active

## #18 · 2026-09-28 · Exercise library and lists
**Decision:** 231 built-in exercises, named "Movement" + equipment variant ("Curl · Cable") in a curated order, each with a muscle
region (`sub`). Group lists have ★/region/equipment filter chips, "N days" since last done, favourites (★, first) and a ⋮ menu.
The Exercises page uses the same lists. Chin Up moved from Back to Arms; Pullover to Chest; Swing/Farmer's Walk to Full-Body;
Burpee/Mountain Climber/Jumping Jack to Cardio. Brand names are replaced ("Hammer Strength Press" →
"Plate-Loaded Chest Press"). The equipment "Dumbbells" was renamed "Dumbbell", and saved custom exercises are migrated.
**Reason:** The user's wishes for how exercises are organised. Exercise names are generic; no images are copied (#4).
**Status:** Active

## #17 · 2026-09-28 · Filled muscle-group icons
**Decision:** Muscle-group icons are body outlines with the trained muscle filled in the group colour (chest = pecs, back = lats,
core = six-pack, and so on). They are drawn larger (40px) with bolder strokes, and each group row has a ⋮ menu.
**Reason:** The user found the first thin line icons poor. The drawings are our own (#4).
**Status:** Active

## #16 · 2026-09-28 · Adding exercises and sets
**Decision:** The + button opens an "Exercises" sheet (four quick tiles, then muscle groups showing days since last trained).
Picking an exercise adds an empty card and opens the set editor. Sets are entered in a dialog, not typed inline.
Sets from a program or another day are added as *planned* sets (`done: false`, no dot) and become done when saved in the editor.
**Reason:** The flow the user asked for.
**Status:** Active

## #15 · 2026-09-28 · Nine muscle groups
**Decision:** Chest, Arms, Back, Legs, Shoulders, Core, Full-Body, Cardio, Other, each with its own colour (`GROUP_COLORS`).
Biceps/Triceps/Forearms became Arms, and Glutes/Calves became Legs. Exercise ids are unchanged, and `migrate()` in `store.js`
converts old saved data.
**Reason:** The grouping the user asked for.
**Status:** Active

## #14 · 2026-09-28 · Black and green look, drawer navigation
**Decision:** Pure black background, dark grey cards and a green accent (`#3bb54a`), dark theme only. Navigation uses a ☰ side
drawer and a top bar; there is no bottom tab bar. Programs are shown as a two-column card grid with our own SVG artwork.
The app icon is green.
**Reason:** The user's feedback on the first version. We use our own artwork only (#4).
**Status:** Active. Replaces the first version's orange theme with a bottom nav.

## #13 · 2026-09-28 · Set intensity levels, with failure in purple
**Decision:** Each set gets an intensity level shown as a coloured dot: **grey = warm-up, green = easy, yellow = normal,
red = hard, purple = failure, blue = drop**. Failure is a full level of its own and is shown in purple. The user also wanted a
DROP level, shown in blue.
**Reason:** The levels and colours the user asked for. The user wanted failure as a level of its own
and suggested purple. Purple is also clearly different from red, so the two are easy to tell apart.
**Status:** Active

## #12 · 2026-09-28 · Deploy from `claude/gymkeeper-app-pq7o0u`
**Decision:** The Pages workflow deploys on pushes to `claude/gymkeeper-app-pq7o0u`. `Main` and `main` are kept in sync as
harmless leftovers.
**Reason:** The `github-pages` environment rejected both `main` and `Main` ("not allowed to deploy to github-pages due to
environment protection rules"). A test deploy from `claude/gymkeeper-app-pq7o0u` succeeded, because that was the default
branch when Pages was enabled. The user wanted it solved without changing GitHub settings. It is also the session's
designated work branch.
**Status:** Active. Supersedes #11.

## #11 · 2026-09-28 · `Main` (capital M) is the main and deploy branch
**Decision:** `Main` is the single main branch. The Pages workflow deploys on pushes to `Main`. Lowercase `main` is obsolete.
**Reason:** The `github-pages` environment only allows deploys from `Main` (it was the default branch when Pages was
enabled). The deploy from `main` failed with "Branch main is not allowed to deploy to github-pages due to environment
protection rules". The user could not delete `Main` and did not want to be asked to change more settings.
**Status:** Superseded by #12 (Main was also rejected).

## #10 · 2026-09-28 · Use lowercase `main`; `Main` to be removed
**Decision:** Fast-forward `main` to the full app instead of a new PR. Lowercase `main` is the only main branch;
the user deletes the accidental `Main` branch and sets `main` as the default.
**Reason:** PR #1 closed when the feature branch was renamed to `Main`. The user chose option 1 (fast-forward `main`).
Branch names are case-sensitive, and the Pages workflow listens on `main`.
**Status:** Superseded by #11

## #9 · 2026-09-27 · Hosting on GitHub Pages via Actions
**Decision:** A workflow (`.github/workflows/pages.yml`) deploys the app files to GitHub Pages on every push to `main`.
Only `index.html`, `manifest.webmanifest`, `sw.js`, `css/`, `js/` and `icons/` are published.
**Reason:** The user wanted to install the app on their phone. Pages is free for public repos and needs no secrets
(the workflow uses the built-in `GITHUB_TOKEN`).
**Status:** Active

## #8 · 2026-09-27 · `main` is the base branch; work is merged through PRs
**Decision:** Created `main` from an empty signed "Initial commit" and rebased the feature branch onto it
(force-push to the feature branch approved by the user), so the whole app lands on `main` via a pull request.
**Reason:** The repo was empty, so the first pushed branch became the default branch. A PR needs a base branch with shared history.
Note: never create commits with `git commit-tree`. It skips signing, and GitHub then shows the commit as Unverified.
**Status:** Active

## #7 · 2026-09-27 · Memory is kept in Markdown files in the repo
**Decision:** Project knowledge lives in `CLAUDE.md` (rules and conventions), `docs/DECISIONS.md` (this log) and
`docs/MEMORY.md` (status, preferences, next steps).
**Reason:** The user asked for `.md` files so Claude can remember decisions across sessions.
**Status:** Active

## #6 · 2026-09-27 · Never commit secrets; use GitHub Secrets
**Decision:** No secrets, API keys, tokens or passwords in the repository. Use GitHub Secrets. `.env` and key
files are git-ignored.
**Reason:** An explicit requirement from the user.
**Status:** Active

## #5 · 2026-09-27 · App language is English
**Decision:** All UI text, exercise names/descriptions, programs, dates, code comments and docs are in English.
Exercise ids were changed to English slugs at the same time (this was safe because no user data existed yet).
**Reason:** The user asked for the app in English. (The user still writes to Claude in Norwegian.)
**Status:** Active. Supersedes the original Norwegian UI from #1.

## #4 · 2026-09-27 · Exercise animations not included
**Decision:** Exercises have text descriptions only. No other app's illustrations or animations are copied.
**Reason:** We have no licensed assets and must never copy another app's content. We could add our own illustrations later.
**Status:** Active

## #3 · 2026-09-27 · Local-only storage with JSON export/import
**Decision:** All data is stored in `localStorage` (`gymapp.v1`). There is no account and no cloud sync. Backup is
done through JSON export/import in Settings.
**Reason:** It is simple and private, needs no backend and so no secrets. Cloud sync can be added later if wanted.
**Status:** Active

## #2 · 2026-09-27 · Vanilla PWA, no framework or build step
**Decision:** Plain HTML/CSS/ES modules, no dependencies. Installable PWA with a service worker for offline use.
**Reason:** Easy to host anywhere (e.g. GitHub Pages), fast, nothing to install or keep up to date.
**Status:** Active

## #1 · 2026-09-27 · Build a workout tracker
**Decision:** Build a workout log with a daily log with calendar, smart autofill from the last session, an exercise
library, ready-made and custom programs, PRs, progress charts and rest/countdown/Tabata timers.
**Reason:** The user's original request.
**Status:** Active (the language part was superseded by #5)
