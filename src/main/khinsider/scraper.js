import { BrowserWindow, session } from 'electron';
import { ALBUM_URL_PREFIX, getAlbumSlug, getAlbumUrl, isKhinsiderUrl, isSongUrl } from './album-url.js';
import { normalizeAlbum, normalizeSongFiles } from './normalize.js';
import { probePage, readAlbumPage, readSongFiles } from './page-scripts.js';

// khinsider answers non-browser requests with a Cloudflare challenge
// Pages are read in a hidden browser window, shown only when a check has to be passed
const PARTITION = 'persist:khinsider';
const POLL_INTERVAL = 300;
const LOAD_TIMEOUT = 30_000;
// Time for Cloudflare's automatic check before the window is shown
const VERIFICATION_GRACE = 8_000;
const VERIFICATION_TIMEOUT = 180_000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class KhinsiderError extends Error {
    constructor(code, message) {
        super(message);
        this.name = 'KhinsiderError';
        this.code = code;
    }
}

class KhinsiderScraper {
    #window = null;
    #session = null;
    #pending = Promise.resolve();
    #onVerification;
    #cancelled = false;
    #disposed = false;

    constructor({ onVerification = () => {} } = {}) {
        this.#onVerification = onVerification;
    }

    loadAlbum(urlOrSlug) {
        return this.#enqueue(async () => {
            const albumUrl = getAlbumUrl(urlOrSlug);
            if (!albumUrl) {
                throw new KhinsiderError('invalid', 'Enter a khinsider album URL or album ID.');
            }

            await this.#open(albumUrl);

            const album = normalizeAlbum(await this.#run(readAlbumPage));
            if (!album || album.songs.length === 0) {
                throw new KhinsiderError('empty', 'No songs found on this album page.');
            }
            console.log(`[Scraper] ${album.title}: ${album.songs.length} songs, formats: ${album.formats.join(', ')}`);
            return album;
        });
    }

    getSongFiles(songUrl) {
        return this.#enqueue(async () => {
            if (!isSongUrl(songUrl)) {
                throw new KhinsiderError('invalid', 'Not a khinsider song URL.');
            }
            const albumUrl = `${ALBUM_URL_PREFIX}${getAlbumSlug(songUrl)}`;

            for (let attempt = 0; attempt < 2; attempt++) {
                // Song pages are fetched from within a khinsider page
                if (attempt > 0 || !this.#isOnKhinsider()) {
                    await this.#open(albumUrl);
                }

                const result = await this.#run(readSongFiles, songUrl);
                if (result?.ok) {
                    return normalizeSongFiles(result.files);
                }
                // Blocked: open the album again and retry once
                if (!result?.blocked || attempt > 0) {
                    throw new KhinsiderError('song-page', `The song page answered with HTTP ${result?.status ?? '?'}.`);
                }
            }
            throw new KhinsiderError('song-page', "Couldn't read the song page.");
        });
    }

    dispose() {
        this.#disposed = true;
        if (this.#window && !this.#window.isDestroyed()) {
            this.#window.destroy();
        }
        this.#window = null;
    }

    // Run page operations one at a time (single window)
    #enqueue(task) {
        const run = this.#pending.then(task, task);
        this.#pending = run.catch(() => {});
        return run;
    }

    #getWindow() {
        if (this.#disposed) {
            throw new KhinsiderError('cancelled', 'KHID is closing.');
        }
        if (this.#window && !this.#window.isDestroyed()) {
            return this.#window;
        }

        if (!this.#session) {
            this.#session = session.fromPartition(PARTITION);
            this.#session.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));
            this.#session.on('will-download', (event) => event.preventDefault());
        }
        const browserSession = this.#session;

        const window = new BrowserWindow({
            width: 1000,
            height: 760,
            show: false,
            title: 'khinsider',
            autoHideMenuBar: true,
            webPreferences: {
                session: browserSession,
                sandbox: true,
                contextIsolation: true,
                nodeIntegration: false,
                // Keep the page running at full speed while the window is hidden
                backgroundThrottling: false,
            },
        });
        window.webContents.setAudioMuted(true);
        window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
        window.webContents.on('will-navigate', (event, url) => {
            if (!isKhinsiderUrl(url)) event.preventDefault();
        });
        // Closing the window cancels the request
        window.on('close', (event) => {
            if (this.#disposed) return;
            event.preventDefault();
            this.#cancelled = true;
            window.hide();
        });

        this.#window = window;
        return window;
    }

    #isOnKhinsider() {
        return !!this.#window && !this.#window.isDestroyed() && isKhinsiderUrl(this.#window.webContents.getURL());
    }

    #run(pageFunction, ...args) {
        const source = `(${pageFunction.toString()})(${args.map((arg) => JSON.stringify(arg)).join(', ')})`;
        return this.#getWindow().webContents.executeJavaScript(source, true);
    }

    // Load a khinsider page and wait until it shows an album
    async #open(url) {
        const window = this.#getWindow();
        const { webContents } = window;
        this.#cancelled = false;

        let loadError = null;
        const onFailLoad = (_event, errorCode, errorDescription, _validatedUrl, isMainFrame) => {
            // -3 = aborted load, happens on redirects and after a passed check
            if (isMainFrame && errorCode !== -3) {
                loadError = errorDescription || `error ${errorCode}`;
            }
        };
        webContents.on('did-fail-load', onFailLoad);

        // The window shows the previous album until the new page has loaded
        let navigated = false;
        const onNavigate = () => {
            navigated = true;
        };
        webContents.on('did-navigate', onNavigate);

        const startedAt = Date.now();
        let blockedSince = null;
        let verifying = false;

        try {
            webContents.loadURL(url).catch(() => {});

            for (;;) {
                await sleep(POLL_INTERVAL);

                if (this.#disposed || window.isDestroyed()) {
                    throw new KhinsiderError('cancelled', 'KHID is closing.');
                }
                if (this.#cancelled) {
                    throw new KhinsiderError('cancelled', 'The khinsider check was cancelled.');
                }
                if (loadError) {
                    throw new KhinsiderError('network', `Couldn't reach khinsider (${loadError}).`);
                }

                // Fails while navigating, retried on the next round
                const state = navigated ? await this.#run(probePage).catch(() => 'loading') : 'loading';

                if (state === 'album') {
                    return;
                }
                if (state === 'missing') {
                    throw new KhinsiderError('not-found', 'Album not found.');
                }

                if (state === 'blocked') {
                    blockedSince ??= Date.now();

                    if (!verifying && Date.now() - blockedSince > VERIFICATION_GRACE) {
                        console.log('[Scraper] khinsider asks for a check, showing the window');
                        verifying = true;
                        window.show();
                        this.#onVerification(true);
                    }
                    if (Date.now() - blockedSince > VERIFICATION_TIMEOUT) {
                        throw new KhinsiderError('blocked', "khinsider didn't let KHID in. Try again in a moment.");
                    }
                } else if (!verifying && Date.now() - startedAt > LOAD_TIMEOUT) {
                    throw new KhinsiderError('timeout', 'khinsider took too long to answer.');
                }
            }
        } finally {
            webContents.off('did-fail-load', onFailLoad);
            webContents.off('did-navigate', onNavigate);
            if (verifying) {
                if (!window.isDestroyed()) window.hide();
                this.#onVerification(false);
            }
        }
    }
}

export { KhinsiderScraper, KhinsiderError };
