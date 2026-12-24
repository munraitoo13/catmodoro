<div align="center">
  <img src="resources/icon.png" width="96" alt="Catmodoro icon" />
  <h1>Catmodoro</h1>
  <p>
    A calm, lightweight desktop Pomodoro timer with a cat companion, gentle meow alerts, and a built-in to-do list.
  </p>
  <p>
    <img src="https://img.shields.io/badge/Tauri_v2-%2324C8DB?style=for-the-badge&logo=tauri&logoColor=white" alt="Tauri v2" />
    <img src="https://img.shields.io/badge/Rust-%23000000?style=for-the-badge&logo=rust&logoColor=white" alt="Rust" />
    <img src="https://img.shields.io/badge/React-%2320232a?style=for-the-badge&logo=react&logoColor=%2361DAFB" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-%23007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-%2338B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  </p>
</div>

<p align="center">
  <img width="23%" src="docs/screenshots/focus.png" alt="Catmodoro Focus timer" />
  <img width="23%" src="docs/screenshots/short-break.png" alt="Catmodoro Short Break" />
  <img width="23%" src="docs/screenshots/tasks.png" alt="Catmodoro Tasks list" />
  <img width="23%" src="docs/screenshots/settings.png" alt="Catmodoro Settings" />
</p>

## What is Catmodoro?

Catmodoro helps you stay focused using the **Pomodoro Technique**: work in short, calm sessions, then take a break so you do not burn out.

1. **Focus** for 25 minutes.
2. Take a **Short Break** for 5 minutes.
3. After 4 rounds, enjoy a **Long Break** for 15 minutes.

You can customize every duration to match your own pace.

## Features

- **Reactive cat companion** — Cat ears and facial expressions change with your timer: alert during focus, resting while paused, happy on short breaks, and sleeping during long breaks.
- **Cat round tracker** — A row of little cats lights up as you finish each round, plus a quiet daily paw counter in the top bar.
- **Gentle meow alerts** — Native audio cues play when a session changes, even when the window is hidden in the system tray.
- **Auto-complete to-do list** — Set a pomodoro goal for each task. Every finished focus round adds progress, marks the task done when it hits the goal, and moves to the next task automatically. Filter by **All**, **Pending**, or **Completed**.
- **System tray & desktop notifications** — Control the timer (Play/Pause, Reset, Skip, Show/Hide) right from your tray icon. Notifications only fire on automatic session changes so manual skips never spam your screen.
- **English & Portuguese (PT-BR)** — Switch between **Auto** (follows your system language), **EN**, and **PT** in Settings. The UI, notifications, and tray menu all update together.
- **Customizable shortcuts & settings** — Remap keyboard shortcuts, test sound/notifications, pin the window on top, start on login, or move your data folder anywhere you like.
- **Tiny & fast** — Powered by Tauri v2 and Rust, so it uses a fraction of the memory of Electron apps.

## Download & Install

1. Open the [**Releases**](https://github.com/munraitoo13/catmodoro/releases) page on GitHub.
2. Download the installer for your system:
   - **Windows:** `.msi` or `.exe`
   - **macOS:** `.dmg`
   - **Linux:** `.AppImage` or `.deb`
3. Open **Catmodoro** and press **Play** (or hit `Space`).

> **Note for Linux (Hyprland / Wayland):** System tray, notifications, autostart, and storage work out of the box. Because Wayland lets the compositor control window layering, add these rules if you want Catmodoro pinned on top:
>
> ```ini
> windowrule = float, class:^(Catmodoro)$
> windowrule = pin, class:^(Catmodoro)$
> ```

## Quick Guide

- **Start / Pause:** Click the center button or press `Space`.
- **Adjust volume:** Hover over the speaker icon in the bottom-left corner to reveal the slider. Hold and drag to see the exact percentage (`0%–100%`). Click the speaker to mute or unmute.
- **Manage tasks:** Click the task pill below the cat rounds to open **Tasks**. Click any task title to make it active, and adjust its target with `−` / `+`.
- **Customize:** Click the gear icon in the bottom-right corner. Use **General** for times, language, and daily preferences, and **Advanced** for shortcuts, diagnostics, config folder actions, and resetting defaults.

### Default Keyboard Shortcuts

You can customize or disable all shortcuts under **Settings → Advanced**.

| Key | Action |
| --- | --- |
| `Space` | Play / Pause |
| `R` | Reset timer |
| `S` | Skip round *(still counts focus progress without notification)* |
| `M` | Mute / Unmute |

## Where Your Data Is Saved

Catmodoro stores everything locally in three simple JSON files (`settings.json`, `tasks.json`, and `stats.json`). No account or internet connection required.

| System | Default Folder |
| --- | --- |
| **Linux** | `~/.config/com.munraitoo13.catmodoro/` |
| **Windows** | `%APPDATA%\com.munraitoo13.catmodoro\` |
| **macOS** | `~/Library/Application Support/com.munraitoo13.catmodoro/` |

Want to sync your data with Dropbox, iCloud, or another folder? Open **Settings → Advanced → Config file** and click **Move**. Catmodoro moves all three files together.

## Roadmap

- [x] Add kitten sounds on timer changes
- [x] Add persistent storage support
- [x] Add multi-language support (EN / PT-BR)
- [x] Add an auto-complete to-do list

<details>
<summary><strong>Building from Source (For Developers)</strong></summary>

### Prerequisites

- [Git](https://git-scm.com/downloads)
- [Node.js](https://nodejs.org/) (LTS) and [pnpm](https://pnpm.io/)
- [Rust](https://www.rust-lang.org/tools/install) (stable via `rustup`)
- On Linux, Tauri v2 system dependencies (`webkit2gtk-4.1`, `gtk+-3.0`, `libayatana-appindicator3`)

### Commands

```bash
# 1. Clone the repository
git clone https://github.com/munraitoo13/catmodoro
cd catmodoro

# 2. Install frontend dependencies
pnpm install

# 3. Run in development mode
pnpm tauri dev

# 4. Build the production app
pnpm tauri build
```

</details>

## Contributing & Contact

Suggestions, bug reports, and pull requests are always welcome! Feel free to open an issue on GitHub.

<div align="center">
  <b>Augusto Mendes</b><br />
  <a href="https://linktr.ee/munraitoo13">@munraitoo13</a> on all socials.<br />
  If Catmodoro helps you focus, consider leaving a star. Cheers!
</div>
