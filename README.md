<p align="center">
  <img src="resources/icon.png" width="88" alt="Catmodoro icon" />
</p>

<h1 align="center">Catmodoro</h1>

<p align="center">
  A calm, lightweight desktop Pomodoro timer with a cat companion, gentle meow alerts, and a built-in to-do list.
</p>

<p align="center">
  <img src="https://skillicons.dev/icons?i=tauri,rust,react,ts,vite,tailwind&theme=dark" alt="Built with Tauri, Rust, React, TypeScript, Vite, and Tailwind CSS" />
</p>

<p align="center">
  <img width="23.5%" src="docs/screenshots/focus.png" alt="Catmodoro Focus timer" />&nbsp;
  <img width="23.5%" src="docs/screenshots/short-break.png" alt="Catmodoro Short Break" />&nbsp;
  <img width="23.5%" src="docs/screenshots/tasks.png" alt="Catmodoro Tasks list" />&nbsp;
  <img width="23.5%" src="docs/screenshots/settings.png" alt="Catmodoro Settings" />
</p>

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%" /></p>

### At a Glance

- **Purpose** — Calm, distraction-free focus sessions using the Pomodoro Technique
- **Languages** — English and Portuguese (`Auto`, `EN`, `PT-BR`) across UI, notifications, and tray
- **Privacy** — 100% local JSON storage; no account, cloud, or tracking
- **Stack** — Tauri v2 · Rust · React 19 · TypeScript · Tailwind CSS 4

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%" /></p>

### What is Catmodoro?

Catmodoro helps you stay focused in short, gentle rounds so you do not burn out:

1. **Focus** for 25 minutes.
2. Take a **Short Break** for 5 minutes.
3. After 4 rounds, enjoy a **Long Break** for 15 minutes.

You can adjust every duration to match your own pace.

### Features

- **Reactive cat companion** — Ears and facial expressions change with your timer: alert during focus, resting while paused, happy on short breaks, and sleeping during long breaks.
- **Cat round tracker** — A row of little cats lights up as you finish each round, plus a subtle daily paw counter in the top bar.
- **Gentle meow alerts** — Native audio cues play when a session changes, even when the window is hidden in the system tray.
- **Auto-complete to-do list** — Set a pomodoro target for each task. Every finished focus round adds progress, completes the task automatically at its target, and moves to the next one. Filter by **All**, **Pending**, or **Completed**.
- **System tray & notifications** — Control the timer (Play/Pause, Reset, Skip, Show/Hide) right from your tray icon. Notifications only trigger on automatic cycle changes so manual skips never spam your screen.
- **English & Portuguese (PT-BR)** — Switch between **Auto**, **EN**, and **PT** in Settings. The UI, notifications, and tray menu all update together.
- **Customizable shortcuts & settings** — Remap keyboard shortcuts, test sound/notifications, pin the window on top, start on login, or move your data folder anywhere you like.

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%" /></p>

### Download & Install

1. Open the [**Releases**](https://github.com/munraitoo13/catmodoro/releases) page on GitHub.
2. Download the installer for your system:
   - **Windows:** `.msi` or `.exe`
   - **macOS:** `.dmg`
   - **Linux:** `.AppImage` or `.deb`
3. Open **Catmodoro** and press **Play** (or hit `Space`).

> **Tip for Linux (Hyprland / Wayland):** System tray, notifications, autostart, and storage work out of the box. Because Wayland lets the compositor control window layering, add these rules if you want Catmodoro pinned on top:
>
> ```ini
> windowrule = float, class:^(Catmodoro)$
> windowrule = pin, class:^(Catmodoro)$
> ```

### Quick Guide

- **Start / Pause** — Click the center button or press `Space`.
- **Adjust volume** — Hover over the speaker icon (bottom-left) to reveal the slider. Hold and drag to see the exact percentage (`0%–100%`). Click the speaker to mute or unmute.
- **Manage tasks** — Click the task pill below the cat rounds to open **Tasks**. Click any task title to make it active, and adjust its target with `−` / `+`.
- **Customize** — Click the gear icon (bottom-right). Use **General** for times, language, and daily preferences, and **Advanced** for shortcuts, diagnostics, config folder actions, and resetting defaults.

| Key | Action |
| --- | --- |
| `Space` | Play / Pause |
| `R` | Reset timer |
| `S` | Skip round *(still counts focus progress without notification)* |
| `M` | Mute / Unmute |

### Where Your Data Is Saved

Catmodoro stores everything locally in three simple JSON files (`settings.json`, `tasks.json`, and `stats.json`).

| System | Default Folder |
| --- | --- |
| **Linux** | `~/.config/com.munraitoo13.catmodoro/` |
| **Windows** | `%APPDATA%\com.munraitoo13.catmodoro\` |
| **macOS** | `~/Library/Application Support/com.munraitoo13.catmodoro/` |

To sync with Dropbox, iCloud, or another folder, open **Settings → Advanced → Config file** and click **Move**. All three files move together.

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%" /></p>

### Roadmap

- [x] Add kitten sounds on timer changes
- [x] Add persistent storage support
- [x] Add multi-language support (`EN` / `PT-BR`)
- [x] Add an auto-complete to-do list

<details>
<summary><strong>Building from Source (For Developers)</strong></summary>

<br />

- **Prerequisites:** [Git](https://git-scm.com/downloads), [Node.js](https://nodejs.org/) (LTS), [pnpm](https://pnpm.io/), and [Rust](https://www.rust-lang.org/tools/install) (stable via `rustup`).
- **Linux system libs:** `webkit2gtk-4.1`, `gtk+-3.0`, and `libayatana-appindicator3`.

```bash
git clone https://github.com/munraitoo13/catmodoro
cd catmodoro
pnpm install
pnpm tauri dev     # run in development mode
pnpm tauri build   # build the production app
```

</details>

<p align="center"><img src="docs/assets/divider.svg" alt="" width="100%" /></p>

<p align="center">
  <b>Augusto Mendes</b> · <a href="https://munraitoo13.dev">munraitoo13.dev</a> · <a href="https://linktr.ee/munraitoo13">@munraitoo13</a><br />
  <sub>Suggestions and pull requests are welcome. If Catmodoro helps you focus, consider leaving a star.</sub>
</p>
