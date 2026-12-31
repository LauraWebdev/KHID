function probePage() {
    if (document.querySelector('#songlist')) return 'album';
    if (document.readyState === 'loading') return 'loading';
    if (document.querySelector('#pageContent')) return 'missing';
    return 'blocked';
}

function readAlbumPage() {
    const NON_FORMAT_HEADERS = ['', 'cd', '#', 'song name'];
    const albumUrl = window.location.href.split(/[?#]/)[0].replace(/\/$/, '');
    const absolute = (href) => new URL(href, albumUrl).href;

    const formats = [...document.querySelectorAll('#songlist_header > th')].map((th) => th.textContent.trim().toLowerCase()).filter((text) => !NON_FORMAT_HEADERS.includes(text));

    const songs = [];
    const seen = new Set();
    for (const row of document.querySelectorAll('#songlist tr:not([id])')) {
        const anchor = row.querySelector('td.album-track-title a[href]') || [...row.querySelectorAll('a[href]')].find((a) => a.textContent.trim() !== '');
        if (!anchor) continue;

        const url = absolute(anchor.getAttribute('href'));
        if (seen.has(url)) continue;
        seen.add(url);
        songs.push({ title: anchor.textContent.trim(), url });
    }

    const covers = [];
    for (const anchor of document.querySelectorAll('#pageContent .albumImage a[href]')) {
        const thumbnail = anchor.querySelector('img')?.getAttribute('src');
        const full = absolute(anchor.getAttribute('href'));
        covers.push({ thumbnail: thumbnail ? absolute(thumbnail) : full, full });
    }

    return {
        url: albumUrl,
        title: document.querySelector('#pageContent > h2')?.textContent.trim() || document.title,
        formats,
        songs,
        covers,
    };
}

async function readSongFiles(songUrl) {
    const AUDIO_EXTENSIONS = ['mp3', 'flac', 'ogg', 'm4a', 'aac', 'opus', 'wav'];

    const response = await fetch(songUrl, { credentials: 'include' });
    if (!response.ok) {
        const blocked = response.headers.get('cf-mitigated') === 'challenge' || response.status === 403 || response.status === 503;
        return { ok: false, status: response.status, blocked };
    }
    const doc = new DOMParser().parseFromString(await response.text(), 'text/html');

    const files = {};
    for (const anchor of doc.querySelectorAll('#pageContent a[href]')) {
        let fileUrl;
        try {
            fileUrl = new URL(anchor.getAttribute('href'), songUrl);
        } catch {
            continue;
        }
        if (fileUrl.hostname === window.location.hostname) continue;

        const extension = fileUrl.pathname.split('.').pop().toLowerCase();
        if (AUDIO_EXTENSIONS.includes(extension) && !files[extension]) {
            files[extension] = fileUrl.href;
        }
    }
    return { ok: true, files };
}

export { probePage, readAlbumPage, readSongFiles };
