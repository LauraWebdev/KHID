import fs from 'node:fs';
import Metaflac from 'metaflac-js';
import NodeID3 from 'node-id3';

async function writeMp3Tags(filePath, tags, cover) {
    const frames = { ...tags };

    // ID3v2.3 writes the year differently
    const { year, recordingTime } = await NodeID3.Promise.read(filePath, { noRaw: true });
    if (!year && /^\d{4}/.test(recordingTime ?? '')) {
        frames.year = recordingTime.slice(0, 4);
    }
    if (cover) frames.image = cover.data;
    
    await NodeID3.Promise.update(frames, filePath);
}

async function writeFlacTags(filePath, tags, cover) {
    const flac = new Metaflac(await fs.promises.readFile(filePath));

    for (const [name, value] of Object.entries(tags)) {
        flac.removeTag(name);
        flac.setTag(`${name.toUpperCase()}=${value}`);
    }
    if (cover) {
        // Replace the pictures of the file
        flac.pictures = [];
        flac.importPictureFromBuffer(cover.data);
    }

    const temporaryPath = `${filePath}.tags`;
    try {
        await fs.promises.writeFile(temporaryPath, flac.save());
        await fs.promises.rename(temporaryPath, filePath);
    } catch (error) {
        await fs.promises.rm(temporaryPath, { force: true });
        throw error;
    }
}

const WRITERS = {
    mp3: writeMp3Tags,
    flac: writeFlacTags,
};
const TAGGABLE_FORMATS = Object.keys(WRITERS);

async function writeTags(filePath, format, tags, cover = null) {
    const writer = WRITERS[format];
    if (!writer) return false;

    await writer(filePath, tags, cover);
    return true;
}

export { TAGGABLE_FORMATS, writeTags };
