import fs from 'node:fs';
import { app, dialog, ipcMain, shell } from 'electron';
import { InvalidQueueRequestError, createQueueEntries } from './download-queue.js';
import { KhinsiderError } from './khinsider/scraper.js';
import { isWebUrl } from './khinsider/normalize.js';

// Settings the UI is allowed to change
const SETTING_KEYS = ['output.defaultPath'];

// Handlers for the calls in src/preload/preload.cjs
function registerIpc({ getMainWindow, settings, scraper, queue }) {
    // Only accept calls from the app window
    const handle = (channel, handler) => {
        ipcMain.handle(channel, (event, ...args) => {
            if (event.sender !== getMainWindow()?.webContents) {
                throw new Error(`Rejected ${channel} from an unknown sender`);
            }
            return handler(...args);
        });
    };
    const send = (channel, payload) => {
        const mainWindow = getMainWindow();
        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send(channel, payload);
        }
    };

    handle('app:info', () => ({
        name: app.getName(),
        version: app.getVersion(),
    }));

    handle('app:open-external', async (url) => {
        if (isWebUrl(url)) {
            await shell.openExternal(url);
        }
    });

    handle('settings:get-all', () => settings.getAll());

    handle('settings:set', (key, value) => {
        if (!SETTING_KEYS.includes(key) || typeof value !== 'string') {
            throw new Error(`Unknown setting: ${key}`);
        }
        console.log(`[Settings] Writing setting: ${key}`);
        settings.set(key, value);
        return settings.getAll();
    });

    handle('dialog:select-output-path', async (currentPath) => {
        const candidates = [currentPath, settings.get('output.defaultPath'), app.getPath('home')];
        const defaultPath = candidates.find((candidate) => typeof candidate === 'string' && candidate !== '' && fs.existsSync(candidate));

        const result = await dialog.showOpenDialog(getMainWindow(), {
            title: 'Output path',
            defaultPath,
            properties: ['openDirectory', 'createDirectory'],
        });
        return result.canceled ? null : (result.filePaths[0] ?? null);
    });

    handle('soundtrack:get', async (urlOrSlug) => {
        console.log(`[Soundtrack] Loading: ${urlOrSlug}`);
        try {
            return { ok: true, soundtrack: await scraper.loadAlbum(urlOrSlug) };
        } catch (error) {
            console.error(`[Soundtrack] ${error.message}`);
            if (error instanceof KhinsiderError) {
                return { ok: false, code: error.code, message: error.message };
            }
            return { ok: false, code: 'error', message: "Couldn't load the album." };
        }
    });

    handle('queue:get', () => queue.getItems());

    handle('queue:add', (request) => {
        try {
            queue.add(createQueueEntries(request));
            return { ok: true };
        } catch (error) {
            if (error instanceof InvalidQueueRequestError) {
                return { ok: false, message: error.message };
            }
            throw error;
        }
    });

    handle('queue:clear-done', () => queue.clearDone());
    handle('queue:retry-failed', () => queue.retryFailed());

    queue.on('updated', (items) => send('queue:updated', items));
    queue.on('item', (item) => send('queue:item', item));

    return { send };
}

export { registerIpc };
