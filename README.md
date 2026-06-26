<div align="center">
  <img src="src-tauri/icons/off-icon/128x128.png" width="96" alt="Shutdown Scheduler icon" />
  <h1>Shutdown Scheduler</h1>
  <p>A lightweight Windows desktop app to schedule automatic PC shutdowns — by countdown timer or exact time.</p>

  <img src="https://img.shields.io/badge/Windows-0078D4?style=flat&logo=windows&logoColor=white" alt="Windows" />
  <img src="https://img.shields.io/badge/Tauri_v2-FFC131?style=flat&logo=tauri&logoColor=black" alt="Tauri v2" />
  <img src="https://img.shields.io/badge/React_19-61DAFB?style=flat&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/Rust-CE422B?style=flat&logo=rust&logoColor=white" alt="Rust" />
</div>

---

## Features

- **Countdown Timer** — set hours, minutes, and seconds, or pick a quick preset (15 min · 30 min · 1 hr · 2 hr)
- **Scheduled Time** — pick a specific date and time for the shutdown
- **Live status bar** — shows remaining time and a one-click cancel button while a shutdown is pending
- **Desktop overlay** — a transparent, always-on-top countdown display that floats on your screen
- **Dynamic icons** — app icon and tray icon switch between **off** (idle) and **on** (active) states
- **Native notifications** — warns you 5 minutes and 1 minute before shutdown
- **Runs in tray** — closing the window hides it to the system tray; the app keeps running
- **Cancel anytime** — from the main window, the status bar, or the tray right-click menu

## Icon States

| State | App & Tray Icon |
|-------|----------------|
| Idle (no shutdown scheduled) | <img src="src-tauri/icons/off-icon/32x32.png" width="24" /> Off |
| Active (shutdown scheduled) | <img src="src-tauri/icons/on-icon/32x32.png" width="24" /> On |

## Screenshots

| Main Window (Idle) | Main Window (Active) |
|---|---|
| _screenshot coming soon_ | _screenshot coming soon_ |

| Desktop Overlay | System Tray |
|---|---|
| _screenshot coming soon_ | _screenshot coming soon_ |

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Desktop runtime | [Tauri v2](https://tauri.app) |
| Backend | Rust |
| Frontend | React 19 + TypeScript |
| Styling | Tailwind CSS v4 |
| Components | shadcn/ui (Base UI) |
| Build tool | Vite 7 |
| Package manager | Bun |

## Getting Started

### Prerequisites

- [Rust](https://rustup.rs/) (stable toolchain)
- [Bun](https://bun.sh/) (or Node.js / npm)
- [Tauri prerequisites for Windows](https://tauri.app/start/prerequisites/) (WebView2, Visual Studio Build Tools)

### Development

```bash
# Install frontend dependencies
bun install

# Start the dev server + Tauri window
bun tauri dev
```

### Production Build

```bash
bun tauri build
```

The installer and standalone `.exe` are output to `src-tauri/target/release/bundle/`.

## How It Works

1. **Open the app** and choose a mode — **Timer** or **Scheduled**.
2. Set the time, then click **Start Countdown** or **Schedule Shutdown**.
3. The app calls `shutdown /s /f /t <seconds>` via the Windows OS.
4. A live countdown appears in the status bar and in a transparent overlay on your desktop.
5. The app icon and tray icon switch to the **on** state.
6. You receive a native notification at 5 minutes and 1 minute remaining.
7. Click **Cancel** (in the app, status bar, or tray menu) at any time to call `shutdown /a` and abort.

## Project Structure

```
windows-simple-toolkit/
├── src/                          # React frontend
│   ├── components/
│   │   ├── TimerMode.tsx         # Countdown timer input + quick presets
│   │   ├── ScheduleMode.tsx      # Date/time picker
│   │   ├── StatusBar.tsx         # Active countdown bar with cancel button
│   │   └── CountdownDisplay.tsx  # Transparent overlay digit display
│   ├── windows/
│   │   ├── MainWindow.tsx        # Primary app window
│   │   └── OverlayWindow.tsx     # Transparent floating overlay
│   └── hooks/
│       └── useShutdownStatus.ts  # Polls backend status every second
└── src-tauri/                    # Rust backend
    ├── src/
    │   ├── lib.rs                # App setup, window close-to-tray
    │   ├── commands.rs           # Tauri commands (schedule, cancel, status)
    │   ├── tray.rs               # System tray + dynamic icon switching
    │   └── state.rs              # Shared shutdown state (Mutex-guarded)
    ├── icons/
    │   ├── off-icon/             # Idle state icons (ICO + PNGs)
    │   └── on-icon/              # Active state icons (ICO + PNGs)
    └── tauri.conf.json
```

## License

MIT
