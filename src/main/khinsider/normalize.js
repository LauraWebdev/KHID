import { ALBUM_URL_PREFIX, getAlbumSlug, isSongUrl } from './album-url.js';

// Validate what was read from the khinsider page
const FORMAT_PATTERN = /^[a-z0-9]{1,8}$/;
const MAX_SONGS = 2000;
const MAX_TITLE_LENGTH = 500;

function cleanTitle(value) {
    return typeof value === 'string' ? value.trim().slice(0, MAX_TITLE_LENGTH) : '';
}

function isWebUrl(value) {
    if (typeof value !== 'string' || value.length > 2048) return false;
    try {
        const url = new URL(value);
        return url.protocol === 'https:' || url.protocol === 'http:';
    } catch {
        return false;
    }
}

function normalizeAlbum(page) {
    if (!page || typeof page !== 'object') return null;
    if (typeof page.url !== 'string' || !page.url.startsWith(ALBUM_URL_PREFIX)) return null;

    const slug = getAlbumSlug(page.url);
    if (!slug) return null;

    const formats = Array.isArray(page.formats) ? [...new Set(page.formats.filter((format) => typeof format === 'string' && FORMAT_PATTERN.test(format)))] : [];

    const songs = (Array.isArray(page.songs) ? page.songs : [])
        .slice(0, MAX_SONGS)
        .filter((song) => song && isSongUrl(song.url) && cleanTitle(song.title) !== '')
        .map((song) => ({ title: cleanTitle(song.title), url: song.url }));

    return {
        url: `${ALBUM_URL_PREFIX}${slug}`,
        slug,
        title: cleanTitle(page.title) || slug,
        formats,
        songs,
    };
}

function normalizeSongFiles(files) {
    const result = {};
    for (const [format, fileUrl] of Object.entries(files ?? {})) {
        if (FORMAT_PATTERN.test(format) && isWebUrl(fileUrl)) {
            result[format] = fileUrl;
        }
    }
    return result;
}

export { FORMAT_PATTERN, isWebUrl, normalizeAlbum, normalizeSongFiles };
