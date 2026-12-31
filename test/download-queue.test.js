import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { DownloadQueue, InvalidQueueRequestError, createQueueEntries } from '../src/main/download-queue.js';

const SONG = 'https://downloads.khinsider.com/game-soundtracks/album/portal';
const outputPath = fs.mkdtempSync(path.join(os.tmpdir(), 'khid-test-'));
after(() => fs.rmSync(outputPath, { recursive: true, force: true }));

const request = (overrides = {}) => ({
    soundtrackTitle: 'Portal Soundtrack',
    outputPath,
    folderName: 'portal',
    format: 'mp3',
    songs: [
        { title: 'Subject Name Here', url: `${SONG}/01.mp3` },
        { title: 'Taste of Blood', url: `${SONG}/02.mp3` },
        { title: 'Still Alive', url: `${SONG}/03.mp3` },
    ],
    ...overrides,
});

function whenFinished(queue) {
    return new Promise((resolve) => {
        queue.on('updated', (items) => {
            if (items.every((item) => item.state === 'done' || item.state === 'failed')) resolve(items);
        });
    });
}

test('creates one entry per song inside the album folder', () => {
    const entries = createQueueEntries(request({ folderName: '../outside' }));

    assert.equal(entries.length, 3);
    assert.equal(entries[0].outputPath, path.join(outputPath, '.._outside'));
    assert.equal(entries[0].format, 'mp3');
});

test('rejects requests that could write or fetch somewhere else', () => {
    assert.throws(() => createQueueEntries(request({ outputPath: 'relative/path' })), InvalidQueueRequestError);
    assert.throws(() => createQueueEntries(request({ format: '../mp3' })), InvalidQueueRequestError);
    assert.throws(() => createQueueEntries(request({ songs: [] })), InvalidQueueRequestError);
    assert.throws(() => createQueueEntries(request({ songs: [{ title: 'x', url: 'https://example.com/a/b' }] })), InvalidQueueRequestError);
    assert.throws(() => createQueueEntries(null), InvalidQueueRequestError);
});

test('a failed song does not hold up the queue and can be retried', async () => {
    const downloaded = [];
    let failSecondSong = true;

    const queue = new DownloadQueue({
        getSongFiles: async (songUrl) => {
            if (songUrl.endsWith('/02.mp3') && failSecondSong) throw new Error('The song page answered with HTTP 500.');
            return { mp3: songUrl.replace('downloads.khinsider.com', 'files.example.com') };
        },
        downloadFile: async (fileUrl, destination, onProgress) => {
            onProgress(50);
            downloaded.push(path.basename(destination));
        },
    });

    let finished = whenFinished(queue);
    queue.add(createQueueEntries(request()));
    let items = await finished;

    assert.deepEqual(
        items.map((item) => item.state),
        ['done', 'failed', 'done'],
    );
    assert.equal(items[1].error, 'The song page answered with HTTP 500.');
    assert.deepEqual(downloaded, ['01.mp3', '03.mp3']);

    failSecondSong = false;
    finished = whenFinished(queue);
    queue.retryFailed();
    items = await finished;

    assert.deepEqual(
        items.map((item) => item.state),
        ['done', 'done', 'done'],
    );

    queue.clearDone();
    assert.deepEqual(queue.getItems(), []);
});

test('fails a song that has no file in the chosen format', async () => {
    const queue = new DownloadQueue({
        getSongFiles: async () => ({ mp3: 'https://files.example.com/01.mp3' }),
        downloadFile: async () => assert.fail('nothing to download'),
    });

    const finished = whenFinished(queue);
    queue.add(createQueueEntries(request({ format: 'flac', songs: [{ title: 'Subject Name Here', url: `${SONG}/01.mp3` }] })));
    const [item] = await finished;

    assert.equal(item.state, 'failed');
    assert.equal(item.error, 'This song has no .flac file.');
});
