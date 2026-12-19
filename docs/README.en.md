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

The screenshots come from the current app build with invented data: sample tickets, `example.com` links, generated SAMPLE images and demo folders “Projects”, “Clients”, “Templates”. No real clipboard entries, phone numbers, e-mail addresses or personal photos are shown.

## About

ClipMate is a small Windows clipboard manager built with Tauri 2. This is a reworked fork of [WinterChenS/Clipmate-windows](https://github.com/WinterChenS/Clipmate-windows), not the original Chinese version. The interface and docs are maintained in only two languages: Russian and English.

The panel can sit at the bottom of the screen or on the right, with a configurable default monitor. It stores text, links and images, sorts them into folders, searches by content, notes and tags, and helps with reply templates.

## Features

- **Two UI languages** — Russian and English, switched in settings.
- **Two layouts** — a bottom bar or a vertical right sidebar; the default monitor and theme are configurable.
- **Built-in SVG icons** — one stroked icon set using `currentColor`, with no external images or icon fonts.
- **Text, links, images and folders** — image thumbnails and previews; a folder can hold clips of different types. Folders appear as filter chips and card badges; the folder button or the folder field in the dialog moves a clip.
- **Notes, tags and editing** — a separate movable “Note and tags” window changes the text or URL itself and adds a description, tags and folder. The window can be moved around the screen and resized; tags double as filters.
- **Field-scoped search** — `tag:`, `note:`, `type:` (`text`, `link`, `image`); the Russian aliases `тег:`, `заметка:`, `тип:` also work. Beside it are compact SVG type filters: All, Pinned, Text, Links and Images.
- **Pinned clips** — kept at the top; keys `1`–`9` paste the matching slot.
- **Templates** — clips tagged `tpl:` with `{{ticket}}`, `{{name}}`, `{{client}}`, `{{phone}}` and `{{email}}` fields open a fill-in dialog and paste the result.
- **Incognito mode** — the “Do not record new copies” switch pauses clipboard capture.
- **Copy without closing** — the copy button on a card and `Ctrl + right-click` on a card or input field copy the value while the panel stays visible.
- **Standalone preview window** — `Space` opens a clip in a compact window above other apps; drag it anywhere on screen, keep it visible while typing elsewhere, and close it with the X button or `Esc`. Images can be zoomed with the mouse wheel or the `−` / `100%` / `+` buttons, panned while enlarged, and reset with a double-click.
- **The window does not hide itself on focus loss** — by default the panel stays above other windows when it loses focus and closes only on purpose: the X button in the header, `Esc`, from the tray or with the global shortcut. Disable it with the “Keep open when focus is lost” switch in settings.
- **Cursor auto-hide** — the “Hide when cursor leaves” switch (on by default). A hidden panel appears when the pointer approaches a thin strip along its screen edge: the bottom edge in the bottom layout or the right edge in the sidebar layout. The panel shows without taking keyboard focus. When the pointer leaves the panel, it hides after about 350 ms; a panel opened by hotkey or from the tray stays put until the pointer visits and leaves it. Auto-hide is suppressed while settings, dialogs or the preview are open, or while a paste sequence is selected.
- **Sequence paste** — `Ctrl + left-click`, the ☑️ button on a card, the “Select all” button at the top, or a left-button sweep across cards mark clips; paste them with the `L` key or the global shortcut in history order. Repeat `Ctrl + click`, click ☑️ again, click “Select all” again, click an empty part of the list, or press `Esc` to clear the selection. Selected cards can also be dragged straight into a target field.
- **Interface scale** — 90–150% in preferences; the window grows with the content, so text and buttons stay readable on a 34-inch monitor.
- **Screenshots folder** — a custom path can be set in preferences; otherwise images are stored in the application data folder.
- **Full-screen settings** — the settings window opens across the whole panel; the content scrolls while the “Save and apply” footer stays visible. Tall images are shown in full, without cropping.
- **Image context menu** — a single “Copy image” action.
- **Storage** — images are separate PNG files with thumbnails; the defaults are 200 clips, a 7-day lifetime, a 200 MB image cap and orphan-file cleanup.
- **Background operation** — system tray icon, optional autostart and single instance.
- **Updates** — checked at startup and via “Check for updates” in About; when a newer version exists, a banner links to the release.
- **Installers and Portable** — ready-made NSIS and MSI packages, plus `ClipMate_*_portable.zip`: unpack it anywhere and run `clipmate.exe` without installing.

## Keyboard shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + Shift + V` | Show or hide the panel (global, customizable) |
| `Ctrl + Shift + S` | Open settings from inside the app (customizable) |
| `Ctrl + Shift + B` | Paste the marked sequence (global, customizable) |
| `Ctrl + ,` | Open settings (second shortcut, customizable) |
| `1`–`9` | Paste the pinned clip in that slot (slot list customizable) |
| `←` `↑` / `→` `↓` | Move the selection (direction follows the layout, keys customizable) |
| `Enter` or double-click | Paste the selected clip (key customizable) |
| `Space` | Open the clip preview (key customizable) |
| `E` | Open the “Note and tags” window (key customizable) |
| `Ctrl + left-click` / ☑️ / “Select all” button | Add a clip to the sequence; repeat the action to deselect |
| `Drag a card into an input field` | Paste that clip or the whole sequence |
| `L` | Paste the marked sequence (key customizable) |
| `Esc` | First clears the batch selection, a second press closes the panel (key customizable; Esc always works in dialogs) |

Every shortcut can be reassigned in settings: the three global hotkeys live in the Shortcuts section, and all other action keys and key lists live in the In-app keys section.

## Project structure

```text
Clipmate-windows/
├── src/                    # Vanilla JavaScript frontend
│   ├── main.js             # Panel, search, folders, tags, templates, settings, keyboard
│   └── styles.css          # Both layouts, dark and light themes
├── src-tauri/              # Rust backend
│   ├── src/
│   │   ├── main.rs         # Window, tray, clipboard watcher, global shortcuts
│   │   ├── commands.rs     # Tauri commands: CRUD, folders, paste, settings, autostart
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

The NSIS and MSI packages are written to `src-tauri/target/release/bundle/`. Build the portable ZIP with:

```powershell
.\build-portable.ps1
```

It appears next to the installers as `ClipMate_1.2.3_x64-portable.zip`.

## Data storage

With a normal install, everything lives under `%APPDATA%\clipmate\`:

| Path | Contents |
|------|----------|
| `clipboard-history.json` | History, pinned clips, folders, notes and tags |
| `settings.json` | Layout, monitor, theme, language, limits and shortcuts |
| `images/{id}.png`, `images/thumb_{id}.png` | Images and thumbnails |
| `debug.log` | Rotating runtime log |

In the Portable build, data lives in `clipmate-data\` next to `clipmate.exe`. The `portable.txt` file shipped in the ZIP enables this mode; to move history from an installed copy, copy the contents of `%APPDATA%\clipmate\` into `clipmate-data\`.

## License

[MIT](../LICENSE)
