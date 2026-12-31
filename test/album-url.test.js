import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getAlbumSlug, getAlbumUrl, isSongUrl } from '../src/main/khinsider/album-url.js';

const ALBUM = 'https://downloads.khinsider.com/game-soundtracks/album/portal';

test('accepts the forms shown in the add dialog', () => {
    assert.equal(getAlbumUrl('https://downloads.khinsider.com/game-soundtracks/album/portal'), ALBUM);
    assert.equal(getAlbumUrl('downloads.khinsider.com/game-soundtracks/album/portal'), ALBUM);
    assert.equal(getAlbumUrl('portal'), ALBUM);
});

test('ignores whitespace, query, hash and trailing slashes', () => {
    assert.equal(getAlbumUrl('  portal  '), ALBUM);
    assert.equal(getAlbumUrl(`${ALBUM}/?utm=1#songlist`), ALBUM);
    assert.equal(getAlbumUrl('http://downloads.khinsider.com/game-soundtracks/album/portal/'), ALBUM);
});

test('takes the album from a song URL', () => {
    assert.equal(getAlbumSlug(`${ALBUM}/01.%2520Subject%2520Name%2520Here.mp3`), 'portal');
});

test('rejects everything that is not an album', () => {
    assert.equal(getAlbumUrl(''), null);
    assert.equal(getAlbumUrl('https://example.com/game-soundtracks/album/portal'), null);
    assert.equal(getAlbumUrl('downloads.khinsider.com/somewhere/else'), null);
    assert.equal(getAlbumUrl('two words'), null);
    assert.equal(getAlbumUrl(null), null);
});

test('recognises song pages', () => {
    assert.equal(isSongUrl(`${ALBUM}/01.%2520Subject%2520Name%2520Here.mp3`), true);
    assert.equal(isSongUrl(ALBUM), false);
    assert.equal(isSongUrl('https://example.com/game-soundtracks/album/portal/01.mp3'), false);
    assert.equal(isSongUrl('https://downloads.khinsider.com.example.com/game-soundtracks/album/portal/01.mp3'), false);
    assert.equal(isSongUrl('javascript:alert(1)'), false);
    assert.equal(isSongUrl(undefined), false);
});
