# KHInsider Downloader

![](docs/screenshot.png)

A desktop app to download media from downloads.khinsider.com, built with Electron and Vue.

## How it reads khinsider

khinsider only serves its pages to real browsers (everything else gets a Cloudflare challenge), so KHID reads the album and song pages in a browser window of its own. The window stays hidden. If khinsider asks for a check, the window shows up so you can finish it, and hides again afterwards.

The audio files are then downloaded directly from khinsider's file servers.

## Development

Requires [Node.js](https://nodejs.org/) 22.12 or newer.

```sh
npm install

# Starts the Vite dev server and opens the app on it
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
| `src/main`     | Main process: khinsider reader, download queue, settings       |
| `src/preload`  | The bridge between the UI and the main process (`window.khid`) |
| `src/renderer` | The Vue UI                                                     |
| `build`        | Icons for the packaged app                                     |

## Build

```sh
# Builds the UI and packages the app for the current platform into ./release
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

## Settings

Settings are stored in `settings.json` in the app's data folder (`%APPDATA%\KHID` on Windows, `~/.config/KHID` on Linux, `~/Library/Application Support/KHID` on macOS).
