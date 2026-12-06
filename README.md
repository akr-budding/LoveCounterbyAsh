# LoveCounter ♡

**Every little moment matters.**

LoveCounter is a small romantic diary for the moments you want to keep: the day you met, a first date, a promise. Each memory gets a title, a date, an optional time, a few notes, and a **live counter** that ticks every second to show how long it has been. If the moment is still ahead, it counts down instead.

It runs entirely in the browser. It needs no server, no accounts and no paid services, and it can be hosted for free on GitHub Pages.

> Crafted with love by Ashwini for ❤️ SONA · Made for our little universe ♡

---

## Features

- **Password screen.** A pink lock screen with floating hearts and a show/hide toggle. Once unlocked, it stays unlocked until the browser session ends.
- **Live counters.** Every memory shows years, months, days, hours, minutes and seconds in pill-shaped chips. The counters use real calendar months and leap years (a month is never treated as 30 days).
- **Countdowns.** Memories with a future date count down, then switch to counting up when the moment arrives.
- **Our story so far.** A large live counter that starts from your earliest memory, plus the number of memories, the "days of us" and the next upcoming moment.
- **Timeline.** Memories appear on a vertical timeline with year markers. You can add, edit, share and delete them. Deleting asks for confirmation and offers an **Undo**.
- **Search and sort.** Search titles and notes (matches are highlighted). Sort by latest, oldest or upcoming.
- **Sharing.** Uses your phone's native share sheet where available, and copies to the clipboard otherwise.
- **✨ Little Reminder.** Soft romantic messages that rotate on their own.
- **💡 Little Facts.** Playful, live-updating facts about the time since your first memory (heartbeats, sunrises, full moons, kilometres around the Sun…). Tap 🔀 to shuffle to another one.
- **Two themes.** *Soft pink* (the default) and *dark romance*. Your choice is remembered.
- **Backups.** Download all memories as a file and restore them later, even on another device.
- **Mobile first.** Works on screens from 320px wide up to large desktops. Dialogs open as bottom sheets on phones, and every button is easy to tap.
- **Accessibility.** Labelled controls, keyboard support (Escape closes dialogs, focus stays inside open dialogs) and support for the "reduce motion" setting.

## Privacy: please read

- **The password is a cute lock, not real security.** It is checked in the browser, and the password is in the site's JavaScript, where anyone who looks can find it. Please don't store anything that must stay truly secret.
- **Your memories are not uploaded anywhere.** They stay in the `localStorage` of the browser you use. They are **not** in the GitHub repository and **not** on GitHub's servers.
- As a result, memories **don't sync between devices or browsers**, and **clearing your browser data deletes them**. Use **⚙ Settings → Download backup** now and then to keep a copy.
- On a free GitHub account, GitHub Pages requires a **public** repository. That means the code, including the password in `src/config.js`, can be seen by anyone. Your memories can't, because they live only in your browser.

---

## Run it on your computer

You need [Node.js](https://nodejs.org/) **20.19 or newer** (version 22 LTS is recommended).

### 1. Install dependencies

```bash
cd LoveCounterbyAsh
npm install
```

### 2. Run locally

```bash
npm run dev
```

Open the address it prints (usually http://localhost:5173/). The password is `SONA`, and capital letters matter.

### 3. Build for production

```bash
npm run build      # creates the finished site in dist/
npm run preview    # serves dist/ at http://localhost:4173/LoveCounterbyAsh/
```

`npm run preview` serves the site at the same `/LoveCounterbyAsh/` path GitHub Pages will use, so it's a good last check before you publish.

### Run the tests

```bash
npm test
```

The tests cover the counter's calendar maths (month lengths, leap years, countdowns), how saved data is loaded and repaired, and the search and sort logic.

---

## Publish on GitHub Pages (free)

### 4. Create a GitHub repository

1. Sign in at [github.com](https://github.com) and click **+ → New repository**.
2. Name it **`LoveCounterbyAsh`**. Another name works too; see [Using a different repository name](#using-a-different-repository-name).
3. Choose **Public**. On a free account, GitHub Pages needs a public repository.
4. **Don't** tick "Add a README", ".gitignore" or "license", because this project already has them.
5. Click **Create repository**.

### 5. Push the code

In a terminal inside the `LoveCounterbyAsh` folder, replace `<your-username>` and run:

```bash
git init
git add .
git commit -m "LoveCounter: our little universe ♡"
git branch -M main
git remote add origin https://github.com/<your-username>/LoveCounterbyAsh.git
git push -u origin main
```

### 6. Turn on GitHub Pages (with GitHub Actions)

1. In your repository on GitHub, open **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Open the **Actions** tab. Select **Deploy to GitHub Pages**, click **Run workflow** and choose `main`.

   The first automatic run (started by your push) may have failed if Pages wasn't turned on yet. That's expected. Running the workflow again fixes it.
4. When the run turns green (about a minute), your site is live at:

   **`https://<your-username>.github.io/LoveCounterbyAsh/`**

From now on, **every push to `main` rebuilds and redeploys the site automatically.** The workflow is in [.github/workflows/deploy.yml](.github/workflows/deploy.yml). It installs dependencies, runs the tests, builds the site and publishes it.

### Using a different repository name

You don't need to change any code. The deploy workflow reads the repository name from GitHub and builds the site for that path. A custom domain works the same way.

The only place the name `LoveCounterbyAsh` appears is the fallback used by `npm run build` and `npm run preview` on your own computer (`DEFAULT_REPO_BASE` in [vite.config.js](vite.config.js)). To preview a different path locally, set `BASE_PATH` first:

```bash
# macOS / Linux
BASE_PATH=/MyRepoName/ npm run build
# Windows PowerShell
$env:BASE_PATH="/MyRepoName/"; npm run build
```

---

## Making it yours

| What | Where |
| --- | --- |
| Change the password (case-sensitive) | `APP_PASSWORD` in [src/config.js](src/config.js) |
| Edit the ✨ Little Reminder messages | `REMINDERS` in [src/config.js](src/config.js) |
| Edit the "wrong password" messages | `WRONG_PASSWORD_MESSAGES` in [src/config.js](src/config.js) |
| Colours for both themes | [src/styles/variables.css](src/styles/variables.css) |

After any change, commit and push. GitHub redeploys on its own.

## How it's built

- **React 19 + Vite**, plain CSS (with CSS variables for the themes) and [Lucide](https://lucide.dev) icons. Nothing else is needed at runtime.
- **One shared clock** ([src/hooks/useNow.js](src/hooks/useNow.js)). Every counter subscribes to a single timer that ticks on each second boundary, so dozens of counters stay in step. The timer stops when nothing is listening. Components that only need minute-level updates re-render once a minute.
- **Timezone-safe dates** ([src/utils/dateUtils.js](src/utils/dateUtils.js)). A memory is stored exactly as typed (`"2026-10-15"` and `"15:00"`), and calculations use those clock values directly. "3:00 PM on 15 October" therefore always stays 3:00 PM on 15 October, whatever the timezone and through daylight-saving changes.
- **Resilient storage** ([src/utils/storage.js](src/utils/storage.js)). Saved data is checked when it loads. Broken entries are skipped, and if the data can't be read at all, the app starts fresh and keeps a copy of the original under `lovecounter.events.corrupt-backup`. Open tabs stay in sync.

```
LoveCounterbyAsh/
├── .github/workflows/deploy.yml   # build + deploy to GitHub Pages
├── public/favicon.svg
├── src/
│   ├── components/                # UI pieces, each with its own .css
│   │   ├── PasswordScreen.jsx     # the little lock
│   │   ├── Dashboard.jsx          # puts the main screen together
│   │   ├── Header.jsx, HeaderMenu.jsx
│   │   ├── StoryCard.jsx          # "Our story so far" counter + stats
│   │   ├── LittleReminder.jsx
│   │   ├── Toolbar.jsx            # search + sort
│   │   ├── EventTimeline.jsx, EventCard.jsx
│   │   ├── LiveCounter.jsx        # the ticking pills
│   │   ├── EventModal.jsx         # add / edit form
│   │   ├── ConfirmDialog.jsx, Modal.jsx, Toast.jsx
│   │   ├── EmptyState.jsx, Footer.jsx, HeartBurst.jsx
│   │   └── AppBackground.jsx, Illustrations.jsx
│   ├── hooks/                     # useNow, useEvents, useTheme, usePersistentChoice
│   ├── utils/                     # dates, storage, sharing, timeline (+ tests)
│   ├── styles/                    # design tokens, base styles, animations
│   ├── config.js                  # password, reminders
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── vite.config.js
└── package.json
```

## Troubleshooting

- **The live site is a blank page.** Check that **Settings → Pages → Source** is set to **GitHub Actions**, not "Deploy from a branch". Then re-run the workflow.
- **The workflow fails at "Configure GitHub Pages".** Pages isn't turned on yet. Do step 6, then re-run the workflow.
- **My memories disappeared.** They are stored per browser and per device. Make sure you're using the same browser and haven't cleared its data. If you made a backup, use **⚙ Settings → Restore from backup**.

---

<p align="center">Made for our little universe ♡<br/><b>Crafted with love by Ashwini for ❤️ SONA</b><br/>💜 I purple you</p>
