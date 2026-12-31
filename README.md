# KHInsider Downloader

![](docs/screenshot.png)

A desktop app to download media from downloads.khinsider.com, built with Electron and Vue.

## Tags and cover

When adding an album, the album, artist and genre tags of its songs can be overridden. Fields left empty keep what the files already have. The cover can be replaced with one of khinsider's album images or an image file of your own (JPEG or PNG). Tags and covers are written for MP3 and FLAC.

## Keyboard shortcuts

| Shortcut | Action         |
| -------- | -------------- |
| `Ctrl+N` | Add Soundtrack |
| `Ctrl+,` | Preferences    |
| `F10`    | Main Menu      |
| `Ctrl+Q` | Quit           |

## Development

Requires [Node.js](https://nodejs.org/) 22.12 or newer.

```sh
npm install

# Starts the Vite dev server
npm run dev

# Runs the app with the built UI
npm start
```

| Command                | Description                         |
| ---------------------- | ----------------------------------- |
| `npm run lint`         | Checks the code with ESLint         |
| `npm run lint-fix`     | Fixes what ESLint can fix           |
| `npm run format-check` | Checks the formatting with Prettier |
| `npm run format`       | Formats all files with Prettier     |
| `npm test`             | Runs the unit tests                 |

`lint` and `format-check` run on GitHub for every push and pull request.

### Structure

| Folder         | Description                                                    |
| -------------- | -------------------------------------------------------------- |
| `src/main`     | Main process: khinsider reader, download queue, tags, settings |
| `src/preload`  | The bridge between the UI and the main process (`window.khid`) |
| `src/renderer` | The Vue UI                                                     |
| `build`        | Icons for the packaged app                                     |

## Build

```sh
npm run dist
```

| Platform | Output                    | Build on |
| -------- | ------------------------- | -------- |
| Windows  | Setup and portable `.exe` | Windows  |
| Linux    | AppImage and Flatpak      | Linux    |
| macOS    | `.dmg`                    | macOS    |

The version comes from `package.json`.

### Release

Create a branch named `release/x.y.z`:

```sh
git push origin dev:release/2.0.0
```

GitHub then builds the Windows setup, the portable `.exe`, the AppImage and the Flatpak with version `x.y.z` and publishes them as release `vx.y.z`. Later pushes to the branch don't release again.

### Flatpak

The Flatpak target needs `flatpak-builder` and the runtime it builds on:

```sh
sudo apt install flatpak flatpak-builder
flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
flatpak install flathub org.freedesktop.Platform//26.08 org.freedesktop.Sdk//26.08 org.electronjs.Electron2.BaseApp//26.08
```

## Credits

The icons in `src/renderer/assets/icons` come from the [Adwaita icon theme](https://gitlab.gnome.org/GNOME/adwaita-icon-theme) by the GNOME Project (CC BY-SA 3.0). The UI font is [Inter](https://rsms.me/inter/) (SIL Open Font License 1.1).
