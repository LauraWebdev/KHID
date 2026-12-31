import fs from 'node:fs';
import { app, dialog, ipcMain, shell } from 'electron';
import { InvalidQueueRequestError, createQueueEntries } from './download-queue.js';
import { KhinsiderError } from './khinsider/scraper.js';
import { isWebUrl } from './khinsider/normalize.js';
import { TAGGABLE_FORMATS } from './tags/index.js';
import { getWindowControls } from './window-controls.js';

const SETTING_KEYS = ['output.defaultPath'];

function registerIpc({ getMainWindow, settings, scraper, queue }) {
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

    const getWindowState = () => {
        const mainWindow = getMainWindow();
        return { maximized: !!mainWindow && (mainWindow.isMaximized() || mainWindow.isFullScreen()) };
    };
    const sendWindowState = () => send('window:state', getWindowState());

    const windowControls = getWindowControls();

    handle('app:info', async () => ({
        name: app.getName(),
        version: app.getVersion(),
        taggableFormats: TAGGABLE_FORMATS,
        windowControls: await windowControls,
    }));

    handle('window:get-state', getWindowState);
    handle('window:minimize', () => getMainWindow().minimize());
    handle('window:toggle-maximize', () => {
        const mainWindow = getMainWindow();
        if (mainWindow.isFullScreen()) {
            mainWindow.setFullScreen(false);
        } else if (mainWindow.isMaximized()) {
            mainWindow.unmaximize();
        } else {
            mainWindow.maximize();
        }
    });
    handle('window:close', () => getMainWindow().close());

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
            title: 'Choose Folder',
            defaultPath,
            properties: ['openDirectory', 'createDirectory'],
        });
        return result.canceled ? null : (result.filePaths[0] ?? null);
    });

    handle('soundtrack:get', async (urlOrSlug) => {
        console.log(`[Soundtrack] Loading: ${urlOrSlug}`);
        try {
            const soundtrack = await scraper.loadAlbum(urlOrSlug);
            return { ok: true, soundtrack };
        } catch (error) {
            console.error(`[Soundtrack] ${error.message}`);
            if (error instanceof KhinsiderError) {
                return { ok: false, code: error.code, message: error.message };
            }
            return { ok: false, code: 'error', message: 'Couldn\'t load the album' };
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
    handle('queue:retry', (id) => queue.retry(id));

    queue.on('updated', (items) => send('queue:updated', items));
    queue.on('item', (item) => send('queue:item', item));

    return { send, sendWindowState };
}

export { registerIpc };
