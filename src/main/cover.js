import fs from 'node:fs';
import path from 'node:path';

const MAX_COVER_SIZE = 10 * 1024 * 1024;
const DATA_URL_PATTERN = /^data:image\/(png|jpeg);base64,([a-z0-9+/]+={0,2})$/i;

function isCoverDataUrl(value) {
    return typeof value === 'string' && value.length < MAX_COVER_SIZE * 1.4 && DATA_URL_PATTERN.test(value);
}

async function loadCover(source, fetch) {
    if (isCoverDataUrl(source)) {
        const [, type, data] = source.match(DATA_URL_PATTERN);
        return { extension: type.toLowerCase() === 'png' ? 'png' : 'jpg', data: Buffer.from(data, 'base64') };
    }

    const response = await fetch(source);
    if (!response.ok) {
        throw new Error(`The cover image answered with HTTP ${response.status}`);
    }
    return { extension: /\.png$/i.test(new URL(source).pathname) ? 'png' : 'jpg', data: Buffer.from(await response.arrayBuffer()) };
}

async function saveCover(cover, folder) {
    await fs.promises.mkdir(folder, { recursive: true });
    const filePath = path.join(folder, `cover.${cover.extension}`);
    await fs.promises.writeFile(filePath, cover.data);
    return filePath;
}

export { isCoverDataUrl, loadCover, saveCover };
