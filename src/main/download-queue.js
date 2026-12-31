import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import { isCoverDataUrl } from './cover.js';
import { isSongUrl } from './khinsider/album-url.js';
import { FORMAT_PATTERN, isCoverUrl } from './khinsider/normalize.js';
import { fileNameFromUrl, sanitizeFilename } from './filenames.js';

const MAX_SONGS = 2000;
const MAX_TAG_LENGTH = 500;
const TAG_NAMES = ['album', 'artist', 'genre'];
const PROGRESS_STEP = 0.5;

class InvalidQueueRequestError extends Error {}

function requireString(value, name) {
    if (typeof value !== 'string' || value.trim() === '') {
        throw new InvalidQueueRequestError(`\`${name}\` must be a non-empty string`);
    }
    return value.trim();
}

function readTags(tags) {
    if (tags === undefined || tags === null) return {};
    if (typeof tags !== 'object') {
        throw new InvalidQueueRequestError('`tags` must be an object');
    }

    const result = {};
    for (const name of TAG_NAMES) {
        const value = tags[name] ?? '';
        if (typeof value !== 'string' || value.length > MAX_TAG_LENGTH) {
            throw new InvalidQueueRequestError(`\`tags.${name}\` must be a string of up to ${MAX_TAG_LENGTH} characters`);
        }
        if (value.trim() !== '') result[name] = value.trim();
    }
    return result;
}

function readCover(cover) {
    if (cover === undefined || cover === null) return null;
    if (!isCoverUrl(cover) && !isCoverDataUrl(cover)) {
        throw new InvalidQueueRequestError('`cover` must be a JPEG or PNG image');
    }
    
    return { source: cover, image: null };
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

    const tags = readTags(request.tags);
    const cover = readCover(request.cover);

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
            tags,
            cover,
        };
    });
}

class DownloadQueue extends EventEmitter {
    #items = [];
    #isRunning = false;
    #nextId = 1;
    #covers = new WeakMap();
    #getSongFiles;
    #downloadFile;
    #loadCover;
    #writeTags;

    constructor({ getSongFiles, downloadFile, loadCover = null, writeTags = null }) {
        super();
        this.#getSongFiles = getSongFiles;
        this.#downloadFile = downloadFile;
        this.#loadCover = loadCover;
        this.#writeTags = writeTags;
    }

    getItems() {
        return this.#items.map((item) => ({ ...item }));
    }

    add(entries) {
        for (const { cover, ...entry } of entries) {
            console.log(`[DownloadQueue] Queued: ${entry.soundtrackTitle} - ${entry.title}`);
            const item = {
                ...entry,
                id: this.#nextId++,
                state: 'queued',
                progress: 0,
                error: null,
            };
            if (cover) this.#covers.set(item, cover);
            this.#items.push(item);
        }
        this.#emitUpdated();
        this.#run();
    }

    clearDone() {
        this.#items = this.#items.filter((item) => item.state !== 'done');
        this.#emitUpdated();
    }

    retryFailed() {
        this.#requeue(this.#items.filter((item) => item.state === 'failed'));
    }

    retry(id) {
        this.#requeue(this.#items.filter((item) => item.id === id && item.state === 'failed'));
    }

    #requeue(items) {
        for (const item of items) {
            item.state = 'queued';
            item.progress = 0;
            item.error = null;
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
        const cover = await this.#getCover(item);

        const files = await this.#getSongFiles(item.url);
        const fileUrl = files[item.format];
        if (!fileUrl) {
            throw new Error(`This song has no ${item.format.toUpperCase()} file`);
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

        if (this.#writeTags && (cover || Object.keys(item.tags ?? {}).length > 0)) {
            try {
                await this.#writeTags(destination, item.format, item.tags ?? {}, cover);
            } catch (error) {
                console.error(`[DownloadQueue] Tags: ${error.message}`);
                throw new Error('The song was downloaded, but its tags couldn\'t be written', { cause: error });
            }
        }
    }

    async #getCover(item) {
        const cover = this.#covers.get(item);
        if (!cover || !this.#loadCover) return null;

        cover.image ??= this.#loadCover(cover.source, item.outputPath);
        try {
            return await cover.image;
        } catch (error) {
            cover.image = null;
            throw error;
        }
    }

    #emitUpdated() {
        this.emit('updated', this.getItems());
    }

    #emitItem(item) {
        // Skip items that were cleared
        if (this.#items.includes(item)) {
            this.emit('item', { ...item });
        }
    }
}

export { DownloadQueue, InvalidQueueRequestError, createQueueEntries };
