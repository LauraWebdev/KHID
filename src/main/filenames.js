import path from 'node:path';

// Not allowed in file names on Windows
// eslint-disable-next-line no-control-regex
const INVALID_CHARACTERS = /[<>:"/\\|?*\u0000-\u001f]/g;
const RESERVED_NAMES = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

function sanitizeFilename(name) {
    let safe = String(name ?? '')
        .replace(INVALID_CHARACTERS, '_')
        .replace(/[. ]+$/, '')
        .trim();

    if (safe === '' || safe === '.' || safe === '..') return '_';
    if (RESERVED_NAMES.test(safe)) safe = `_${safe}`;
    return safe;
}

// File name from the download URL, e.g. "01. Subject Name Here.mp3"
function fileNameFromUrl(fileUrl, fallback) {
    let name = '';
    try {
        name = decodeURIComponent(path.posix.basename(new URL(fileUrl).pathname));
    } catch {
        // Use the fallback
    }
    return sanitizeFilename(name || fallback);
}

export { sanitizeFilename, fileNameFromUrl };
