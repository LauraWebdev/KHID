import fs from 'node:fs';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { net } from 'electron';

// Abort when no data arrives for this long
const STALL_TIMEOUT = 60_000;

// Download to a .part file first, then rename
async function downloadFile(fileUrl, destination, onProgress = () => {}) {
    const partial = `${destination}.part`;
    const controller = new AbortController();
    let stallTimer = null;
    const watchForStall = () => {
        clearTimeout(stallTimer);
        stallTimer = setTimeout(() => controller.abort(new Error('The download stalled.')), STALL_TIMEOUT);
    };

    try {
        watchForStall();
        const response = await net.fetch(fileUrl, { signal: controller.signal });
        if (!response.ok || !response.body) {
            throw new Error(`The file server answered with HTTP ${response.status}.`);
        }

        const total = Number(response.headers.get('content-length')) || 0;
        let received = 0;
        const progress = new Transform({
            transform(chunk, _encoding, callback) {
                received += chunk.length;
                watchForStall();
                if (total > 0) onProgress(Math.min((received / total) * 100, 100));
                callback(null, chunk);
            },
        });

        await pipeline(Readable.fromWeb(response.body), progress, fs.createWriteStream(partial), { signal: controller.signal });
        await fs.promises.rename(partial, destination);
    } catch (error) {
        await fs.promises.rm(partial, { force: true });
        throw error;
    } finally {
        clearTimeout(stallTimer);
    }
}

export { downloadFile };
