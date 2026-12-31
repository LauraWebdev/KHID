import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import { isSongUrl } from './khinsider/album-url.js';
import { FORMAT_PATTERN } from './khinsider/normalize.js';
import { fileNameFromUrl, sanitizeFilename } from './filenames.js';

const MAX_SONGS = 2000;
// Minimum progress change (in percent) before the UI is updated
const PROGRESS_STEP = 0.5;

class InvalidQueueRequestError extends Error {}

function requireString(value, name) {
    if (typeof value !== 'string' || value.trim() === '') {
        throw new InvalidQueueRequestError(`\`${name}\` must be a non-empty string`);
    }
    return value.trim();
}

function createQueueEntries(request) {
    if (!request || typeof request !== 'object') {
        throw new InvalidQueueRequestError('The request must be an object');
    }

    const outputPath = requireString(request.outputPath, 'outputPath');
    if (!path.isAbsolute(outputPath)) {
        throw new InvalidQueueRequestError('`outputPath` must be an absolute path');
    }
    const folderName = sanitizeFilename(requireString(request.folderName, 'folderName'));
    const soundtrackTitle = requireString(request.soundtrackTitle, 'soundtrackTitle');

    const format = requireString(request.format, 'format').toLowerCase();
    if (!FORMAT_PATTERN.test(format)) {
        throw new InvalidQueueRequestError('`format` is not a file format');
    }

    if (!Array.isArray(request.songs) || request.songs.length === 0 || request.songs.length > MAX_SONGS) {
        throw new InvalidQueueRequestError(`\`songs\` must be a list of 1 to ${MAX_SONGS} songs`);
    }

    return request.songs.map((song, index) => {
        if (!song || !isSongUrl(song.url)) {
            throw new InvalidQueueRequestError(`Song ${index + 1} has no khinsider song URL`);
        }
        return {
            title: requireString(song.title, `songs[${index}].title`),
            url: song.url,
            soundtrackTitle,
            outputPath: path.join(outputPath, folderName),
            format,
        };
    });
}

// Downloads the queued songs one after another
// Events: "updated" with all items, "item" with the one that changed
class DownloadQueue extends EventEmitter {
    #items = [];
    #isRunning = false;
    #nextId = 1;
    #getSongFiles;
    #downloadFile;

    constructor({ getSongFiles, downloadFile }) {
        super();
        this.#getSongFiles = getSongFiles;
        this.#downloadFile = downloadFile;
    }

    getItems() {
        return this.#items.map((item) => ({ ...item }));
    }

    add(entries) {
        for (const entry of entries) {
            console.log(`[DownloadQueue] Queued: ${entry.soundtrackTitle} - ${entry.title}`);
            this.#items.push({
                ...entry,
                id: this.#nextId++,
                state: 'queued',
                progress: 0,
                error: null,
            });
        }
        this.#emitUpdated();
        this.#run();
    }

    clearDone() {
        this.#items = this.#items.filter((item) => item.state !== 'done');
        this.#emitUpdated();
    }

    retryFailed() {
        for (const item of this.#items) {
            if (item.state === 'failed') {
                item.state = 'queued';
                item.progress = 0;
                item.error = null;
            }
        }
        this.#emitUpdated();
        this.#run();
    }

    async #run() {
        if (this.#isRunning) return;
        this.#isRunning = true;
        console.log('[DownloadQueue] Starting queue');

        let item;
        while ((item = this.#items.find((candidate) => candidate.state === 'queued'))) {
            item.state = 'downloading';
            this.#emitItem(item);

            try {
                await this.#download(item);
                item.state = 'done';
                item.progress = 100;
                console.log(`[DownloadQueue] Done: ${item.soundtrackTitle} - ${item.title}`);
            } catch (error) {
                // Keep going with the next song
                item.state = 'failed';
                item.error = error.message;
                console.error(`[DownloadQueue] Failed: ${item.soundtrackTitle} - ${item.title}: ${error.message}`);
            }
            this.#emitItem(item);
        }

        this.#isRunning = false;
        console.log('[DownloadQueue] Queue finished');
        this.#emitUpdated();
    }

    async #download(item) {
        const files = await this.#getSongFiles(item.url);
        const fileUrl = files[item.format];
        if (!fileUrl) {
            throw new Error(`This song has no .${item.format} file.`);
        }

        await fs.promises.mkdir(item.outputPath, { recursive: true });
        const destination = path.join(item.outputPath, fileNameFromUrl(fileUrl, `${item.title}.${item.format}`));

        let reported = 0;
        await this.#downloadFile(fileUrl, destination, (progress) => {
            item.progress = progress;
            if (progress - reported >= PROGRESS_STEP) {
                reported = progress;
                this.#emitItem(item);
            }
        });
    }

    #emitUpdated() {
        this.emit('updated', this.getItems());
    }

    #emitItem(item) {
        // Skip items that were cleared in the meantime
        if (this.#items.includes(item)) {
            this.emit('item', { ...item });
        }
    }
}

export { DownloadQueue, InvalidQueueRequestError, createQueueEntries };
