# Gym buddy

A calisthenics workout log for a 4-day bodyweight routine with no pull-up bar. It is an installable web app (PWA): open it in Chrome on Android, add it to the home screen, and it works offline. All data stays on the phone in localStorage; there are no accounts and no server.

## What's in version 1

- **4-day routine:** Day 1 chest and triceps, Day 2 legs and abs, Day 3 back and biceps, Day 4 full body and abs.
- **Exercise ladders:** each move runs from easy to hard (for example incline push-up → full push-up → decline → archer).
- **Workout log:** reps or seconds per set, plus how it felt (Easy, Good, Hard, Hurt).
- **Level-up prompt:** after two sessions where every target set reaches the top of the range, the app offers the next step.
- **Rest timer** with vibration, weekly streak, weekly bodyweight log.
- **Backup:** download or copy a JSON backup and restore it.

## Files

- `index.html`, `styles.css`, `app.js` — the app, plain HTML, CSS and JavaScript with no build step.
- `data.js` — exercise ladders and the 4-day routine. Edit this to change moves, ranges or days.
- `sw.js` — offline cache. Bump `VERSION` whenever a file changes so phones pick up the update.
- `manifest.webmanifest`, `icons/` — install details and app icons.

## Run locally

Serve the folder with any static server, for example `python -m http.server`, then open http://localhost:8000.

## Safety

The app gives general training guidance only, not medical or diet advice. Check that any table or chair holds your weight before rows or dips.
