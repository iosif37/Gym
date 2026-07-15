# Gym Progress

A free, install-on-your-phone workout tracker. No accounts, no subscriptions, no ads,
no server — every workout, bodyweight entry, and personal record lives only in your
phone's browser storage. It works fully offline once installed.

## What it tracks

- **Log Workout** — pick an exercise (or add your own), log sets of weight × reps,
  finish the workout. Automatically flags new personal records.
- **History** — every past workout, editable or deletable.
- **Progress** — per-exercise charts of max weight, estimated 1-rep max, and volume
  over time, plus a full personal-records list.
- **Body** — bodyweight and optional measurements (waist, chest, arms, thighs, hips)
  with a trend chart.
- **Settings** — kg/lb, light/dark/system theme, and **export/import your data as a
  JSON file** — this is your only backup, since nothing is stored in the cloud.

## Try it locally first

From this folder:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in a browser.

## Install it on your Android phone (free, forever)

The app is just static files, so it needs to be hosted *somewhere* reachable by
your phone — **GitHub Pages** is free and permanent. One-time setup:

1. **Create a free GitHub account** at github.com, if you don't have one.
2. In this folder, turn it into a git repo and commit the files:
   ```bash
   git init
   git add .
   git commit -m "Gym progress tracker"
   ```
3. On github.com, create a new **empty** repository (no README/license), e.g. named
   `gym-app`.
4. Push this folder to it (GitHub shows you this exact command after creating the
   repo — it'll look like):
   ```bash
   git remote add origin https://github.com/<your-username>/gym-app.git
   git branch -M main
   git push -u origin main
   ```
5. On GitHub, go to the repo's **Settings → Pages**, and under "Build and
   deployment" choose **Deploy from a branch**, branch `main`, folder `/ (root)`.
   Save. After a minute your app is live at:
   `https://<your-username>.github.io/gym-app/`
6. On your **phone**, open that URL in **Chrome**, then open Chrome's menu (⋮) and
   tap **"Add to Home screen" / "Install app"**. It now behaves like a real app —
   its own icon, full screen, and works with no signal once loaded once.

Whenever you edit the code, just `git add . && git commit -m "..." && git push`
again and the live site updates within a minute.

## Backing up your data

Since data lives only on your phone, use **Settings → Export backup (JSON)**
occasionally (e.g. before switching phones), and **Import** to restore it.
