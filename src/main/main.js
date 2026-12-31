import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { app, BrowserWindow, Menu, nativeTheme, net, shell } from 'electron';
import { loadCover, saveCover } from './cover.js';
import { downloadFile } from './download-file.js';
import { DownloadQueue } from './download-queue.js';
import { registerIpc } from './ipc.js';
import { isWebUrl } from './khinsider/normalize.js';
import { KhinsiderScraper } from './khinsider/scraper.js';
import { Settings } from './settings.js';
import { writeTags } from './tags/index.js';

const APP_ID = 'media.laura.khid';
const ROOT_DIR = fileURLToPath(new URL('../..', import.meta.url));
const DEV_SERVER_URL = process.env.KHID_DEV_SERVER_URL;

let mainWindow = null;

const getBackgroundColor = () => (nativeTheme.shouldUseDarkColors ? '#222226' : '#fafafb');

function createMainWindow({ onStateChanged }) {
    const devIcon = path.join(ROOT_DIR, 'build', 'icon.png');

    mainWindow = new BrowserWindow({
        title: 'KHID',
        width: 850,
        height: 720,
        minWidth: 400,
        minHeight: 400,
        center: true,
        show: false,
        frame: false,
        backgroundColor: getBackgroundColor(),
        icon: !app.isPackaged && fs.existsSync(devIcon) ? devIcon : undefined,
        webPreferences: {
            preload: path.join(ROOT_DIR, 'src', 'preload', 'preload.cjs'),
            sandbox: true,
            contextIsolation: true,
            nodeIntegration: false,
        },
    });

    // Open links in the browser
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
        if (isWebUrl(url)) shell.openExternal(url);
        return { action: 'deny' };
    });
    mainWindow.webContents.on('will-navigate', (event, url) => {
        // Allow reloads by the dev server
        if (!DEV_SERVER_URL || !url.startsWith(DEV_SERVER_URL)) event.preventDefault();
    });

    mainWindow.once('ready-to-show', () => mainWindow.show());
    for (const event of ['maximize', 'unmaximize', 'enter-full-screen', 'leave-full-screen']) {
        mainWindow.on(event, onStateChanged);
    }
    mainWindow.on('closed', () => {
        mainWindow = null;
    });

    if (DEV_SERVER_URL) {
        console.log('[KHID] Development mode, loading the dev server');
        mainWindow.loadURL(DEV_SERVER_URL);
        mainWindow.webContents.openDevTools({ mode: 'detach' });
    } else {
        mainWindow.loadFile(path.join(ROOT_DIR, 'dist', 'index.html'));
    }
}

if (!app.requestSingleInstanceLock()) {
    app.quit();
} else {
    app.setAppUserModelId(APP_ID);

    app.on('second-instance', () => {
        if (!mainWindow) return;
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.focus();
    });

    app.whenReady().then(() => {
        if (process.platform !== 'darwin') {
            Menu.setApplicationMenu(null);
        }

        const settings = new Settings(app.getPath('userData'));
        let ipc = null;
        const scraper = new KhinsiderScraper({
            onVerification: (isVerifying) => ipc?.send('soundtrack:verification', isVerifying),
        });
        const queue = new DownloadQueue({
            getSongFiles: (songUrl) => scraper.getSongFiles(songUrl),
            downloadFile,
            loadCover: async (source, folder) => {
                const cover = await loadCover(source, (url) => net.fetch(url));
                await saveCover(cover, folder);
                return cover;
            },
            writeTags,
        });
        ipc = registerIpc({ getMainWindow: () => mainWindow, settings, scraper, queue });

        app.on('before-quit', () => scraper.dispose());
        app.on('window-all-closed', () => app.quit());
        nativeTheme.on('updated', () => mainWindow?.setBackgroundColor(getBackgroundColor()));

        createMainWindow({ onStateChanged: () => ipc.sendWindowState() });
    });
}
