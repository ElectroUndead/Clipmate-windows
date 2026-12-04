# ClipMate

<p align="center">
  <strong>A Windows clipboard manager with Russian and English UI</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Tauri-2-24C8D8" alt="Tauri" />
  <img src="https://img.shields.io/badge/Vite-6-646cff" alt="Vite" />
  <img src="https://img.shields.io/badge/Windows-10%2F11-0078d4" alt="Windows" />
  <img src="https://img.shields.io/badge/License-MIT-green" alt="License" />
</p>

<p align="center">
  <a href="../README.md">Русский</a> | <a href="README.en.md">English</a>
</p>

## Screenshots

<p align="center">
  <img src="../assets/preview.png" alt="ClipMate bottom layout" width="760" />
  <br />
  <img src="../assets/preview-right.png" alt="ClipMate right-side layout" width="240" />
</p>

The screenshots were taken in the running app with invented data: sample tickets, `example.com` links and generated images. No real clipboard entries, phone numbers, e-mail addresses or personal photos are shown.

## About

ClipMate is a small Windows clipboard manager built with Tauri 2. This is the [ElectroUndead/Clipmate-windows](https://github.com/ElectroUndead/Clipmate-windows) fork, not the upstream Chinese project the codebase came from. The interface and docs are maintained in two languages: Russian and English.

The panel can sit at the bottom of the screen or on the right. It stores text, links and images, searches by content, notes and tags, helps with reply templates, and hides phone numbers and e-mail addresses in the list until you reveal them.

## Features

- **Two UI languages** — Russian and English, switched in settings.
- **Two layouts** — a horizontal bar at the bottom or a vertical sidebar on the right; the default monitor, theme and status bar are configurable.
- **Clip types** — text, links and images with thumbnails and previews.
- **Notes and tags** — the “Note and tags” dialog edits text or URL, adds a description and tags; tags double as filters.
- **Client grouping** — `client:` tags collect a client's clips under the Clients tab.
- **Field-scoped search** — `tag:`, `note:` and `type:` with `text`, `link` and `image` values, plus All, Pinned, Text, Links and Images tabs.
- **Pinned clips** — kept at the top; keys `1`–`9` paste the matching slot.
- **Templates** — clips tagged `tpl:` with `{{ticket}}`, `{{name}}`, `{{client}}`, `{{phone}}` and `{{email}}` fields open a fill-in dialog before pasting.
- **PII masking** — phone numbers and e-mail addresses are hidden in previews; a reveal button exposes the value on a single card.
- **Incognito mode** — the “Do not record new copies” switch pauses clipboard capture.
- **Sequence paste** — `Ctrl+click`, the ☑️ button on a card, the 📑 button or the `L` key mark clips that are pasted in history order.
- **End-of-shift purge** — a separate action deletes all pinned clips along with their images.
- **Content editing** — text and links can be corrected in the same dialog used for notes and tags.
- **Image context menu** — a single “Copy image” action.
- **Storage** — images are separate PNG files with thumbnails; the defaults are 200 clips, a 7-day lifetime, a 200 MB image cap and orphan-file cleanup.
- **Background operation** — system tray icon, optional autostart, single instance and update checks.
- **Installers** — ready-made NSIS and MSI packages.

## Keyboard shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + Shift + V` | Show or hide the panel (global, customizable) |
| `Ctrl + Shift + S` | Open settings from inside the app (customizable) |
| `Ctrl + ,` | Open settings (fixed) |
| `1`–`9` | Paste the pinned clip in that slot |
| `←` `↑` / `→` `↓` | Move the selection (direction follows the layout) |
| `Enter` or double-click | Paste the selected clip |
| `Space` | Open the clip preview |
| `E` | Open the “Note and tags” dialog |
| `Ctrl + click` / ☑️ / 📑 | Add a clip to the sequence |
| `L` | Paste the marked sequence |
| `Esc` | Close the panel |

The status bar shows hints for the main actions.

## Project structure

```text
Clipmate-windows/
├── src/                    # Vanilla JavaScript frontend
│   ├── main.js             # Panel logic, search, tags, templates, settings, keyboard
│   └── styles.css          # Both layouts, dark and light themes
├── src-tauri/              # Rust backend
│   ├── src/
│   │   ├── main.rs         # Window, tray, clipboard watcher, global shortcuts
│   │   ├── commands.rs     # Tauri commands: CRUD, paste, settings, autostart
│   │   └── models.rs       # Models, persistence, images and thumbnails, cleanup
│   ├── icons/              # App icons
│   ├── capabilities/       # Tauri permissions
│   ├── Cargo.toml          # Rust dependencies
│   └── tauri.conf.json     # Tauri configuration
├── assets/                 # Screenshots used in the docs
├── docs/                   # README translations
├── index.html              # Entry point
├── package.json            # Frontend dependencies
├── vite.config.js          # Vite configuration
└── build.bat               # Windows build script
```

## Tech stack

| Technology | Purpose | Version |
|------------|---------|---------|
| [Tauri](https://tauri.app/) | Desktop app shell | 2.x |
| [Rust](https://www.rust-lang.org/) | Backend | edition 2021 |
| [Vite](https://vitejs.dev/) | Frontend build | 6.x |
| [Vanilla JS](https://developer.mozilla.org/en-US/docs/Web/JavaScript) | UI | ES6+ |

The backend uses `arboard` for clipboard access, `tauri-plugin-global-shortcut`, `tauri-plugin-autostart`, `tauri-plugin-single-instance`, `tauri-plugin-opener`, `image` for thumbnails, `reqwest` for update checks and `windows` for simulated paste through Win32.

## Development

You need Node.js 18+, Rust via `rustup` and Windows 10/11.

```bash
npm install
npx tauri dev
```

Build the installers with:

```bash
build.bat
# or
npx tauri build
```

The NSIS and MSI packages are written to `src-tauri/target/release/bundle/`.

## Data storage

Everything lives under `%APPDATA%\clipmate\`:

| Path | Contents |
|------|----------|
| `clipboard-history.json` | History, pinned clips, notes and tags |
| `settings.json` | Layout, theme, language, limits and shortcuts |
| `images/{id}.png`, `images/thumb_{id}.png` | Images and thumbnails |
| `debug.log` | Rotating runtime log |

## License

[MIT](../LICENSE)
