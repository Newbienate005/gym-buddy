# Gym buddy

A bodyweight workout log with two plans you can switch between: a 4-day calisthenics split with no pull-up bar, and a 3-day toning plan (glutes, legs, arms, back and core, no weight-loss targets). It is an installable web app (PWA): open it in Chrome on Android, add it to the home screen, and it works offline. All data stays on the phone in localStorage; there are no accounts and no server.

## Plans

- **Calisthenics (4 days):** Day 1 chest and triceps, Day 2 legs and abs, Day 3 back and biceps, Day 4 full body and abs.
- **Toning (3 days):** Day 1 glutes and legs, Day 2 upper body and arms, Day 3 full body. Strength card instead of weigh-ins.
- Switch from the chip in the top bar or in Settings. Each plan saves its own data (`gymbuddy.v1` and `tonebuddy.v1`), so switching never mixes workouts. A new phone asks which plan to start with; phones that used version 1 stay on Calisthenics with their data as it was.

## Features
- **Exercise ladders:** each move runs from easy to hard (for example incline push-up → full push-up → decline → archer).
- **No table needed:** push-ups start on a bed edge, and back and biceps work uses towel rows on a closed door (knot the towel and shut it in a door that opens away from you). Steps that replaced the old table moves keep their old names in older history.
- **Obliques:** a side plank ladder (knees, full, top leg lifted) on the abs days of both plans.
- **Workout log:** reps or seconds per set, plus how it felt (Easy, Good, Hard, Hurt).
- **Level-up prompt:** after two sessions where every target set reaches the top of the range, the app offers the next step.
- **Rest timer** with vibration, weekly streak, weekly bodyweight log.
- **Share progress:** a Share my progress button on Today, Progress, History and the workout-saved screen draws a picture card of the current plan's stats (workouts logged, weeks in a row, sessions this week, reps, current ladder steps and up to two skill guides) in that plan's colours, and opens the phone's share sheet. Where a browser can't share pictures, the card can be saved or the stats shared or copied as text. Nothing else from the phone goes in it.
- **Progress dashboard (Progress tab):** worked out from the saved workouts of the current plan, nothing new stored. A 12-week calendar of training days, this week against the plan's goal, weeks in a row, workouts per week and reps per week for 12 weeks, sets per muscle group in the last 4 weeks against the 4 before, a card per ladder (current step, best set at that step, top set per session with step changes marked), how sets felt, skill guide steps, and bodyweight on Calisthenics. The same tab's Workout history button shows the old History list; `#history` links still open it.
- **Backup:** download or copy a JSON backup and restore it.
- **Skill guides (Skills tab):** slow, step-by-step routes to the handstand push-up, L-sit, freestanding handstand, crow pose, tuck planche, pistol squat and one-arm push-up. Each step has a demo, form tips, how much to practise and a test to pass before moving on. Steps that match a ladder step say so. Progress is saved per plan under its own key (`gymbuddy.v1.skills`, `tonebuddy.v1.skills`), apart from workout data, and is included in backups.

## Files

- `index.html`, `styles.css`, `app.js` — the app, plain HTML, CSS and JavaScript with no build step.
- `skills.js` — the skill guides and their extra demos.
- `data.js` — both plans: exercise ladders, days, rest times and colours. Edit this to change moves, ranges or days.
- `sw.js` — offline cache. Bump `VERSION` whenever a file changes so phones pick up the update.
- `manifest.webmanifest`, `icons/` — install details and app icons.

## Run locally

Serve the folder with any static server, for example `python -m http.server`, then open http://localhost:8000.

## Safety

The app gives general training guidance only, not medical or diet advice. For towel door rows, use only a door that opens away from you, closed firmly, and test the towel with a hard lean first. Check any chair holds your weight and can't slide before dips or push-ups.
