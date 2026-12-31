const KHINSIDER_HOST = 'downloads.khinsider.com';
const KHINSIDER_ORIGIN = `https://${KHINSIDER_HOST}`;
const ALBUM_PATH = '/game-soundtracks/album/';
const ALBUM_URL_PREFIX = `${KHINSIDER_ORIGIN}${ALBUM_PATH}`;

// Accepts an album URL (with or without https://), a song URL or a bare album ID
function getAlbumSlug(urlOrSlug) {
    if (typeof urlOrSlug !== 'string') return null;

    let value = urlOrSlug
        .trim()
        .split(/[?#]/)[0]
        .replace(/\/+$/, '')
        .replace(/^https?:\/\//i, '');

    const hostAndPath = `${KHINSIDER_HOST}${ALBUM_PATH}`;
    if (value.toLowerCase().startsWith(hostAndPath)) {
        // A song URL has the album as first segment
        value = value.slice(hostAndPath.length).split('/')[0];
    }

    return /^[^\s/\\?#]+$/.test(value) ? value : null;
}

function getAlbumUrl(urlOrSlug) {
    const slug = getAlbumSlug(urlOrSlug);
    return slug ? `${ALBUM_URL_PREFIX}${slug}` : null;
}

function isKhinsiderUrl(value) {
    try {
        return new URL(value).origin === KHINSIDER_ORIGIN;
    } catch {
        return false;
    }
}

// Song pages are one level below their album
function isSongUrl(value) {
    if (typeof value !== 'string' || value.length > 2048 || !isKhinsiderUrl(value)) return false;

    const { pathname } = new URL(value);
    return pathname.startsWith(ALBUM_PATH) && pathname.slice(ALBUM_PATH.length).split('/').filter(Boolean).length === 2;
}

export { KHINSIDER_ORIGIN, ALBUM_URL_PREFIX, getAlbumSlug, getAlbumUrl, isKhinsiderUrl, isSongUrl };
