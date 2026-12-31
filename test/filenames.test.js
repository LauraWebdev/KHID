import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileNameFromUrl, sanitizeFilename } from '../src/main/filenames.js';

test('uses the decoded file name of the server', () => {
    assert.equal(fileNameFromUrl('https://jetta.vgmtreasurechest.com/soundtracks/portal/kgbprsmg/01.%20Subject%20Name%20Here.mp3', 'fallback.mp3'), '01. Subject Name Here.mp3');
});

test('falls back when the URL has no usable name', () => {
    assert.equal(fileNameFromUrl('https://example.com/', 'Still Alive.mp3'), 'Still Alive.mp3');
    assert.equal(fileNameFromUrl('not a url', 'Still Alive.mp3'), 'Still Alive.mp3');
    assert.equal(fileNameFromUrl('https://example.com/%E0%A4%A.mp3', 'Still Alive.mp3'), 'Still Alive.mp3');
});

test('never lets a name leave its folder', () => {
    assert.equal(fileNameFromUrl('https://example.com/a/..%2F..%2Fevil.mp3', 'x.mp3'), '.._.._evil.mp3');
    assert.equal(sanitizeFilename('../../evil'), '.._.._evil');
    assert.equal(sanitizeFilename('..'), '_');
    assert.equal(sanitizeFilename(''), '_');
});

test('replaces what Windows does not allow', () => {
    assert.equal(sanitizeFilename('What? A "Title": <1>|2*'), 'What_ A _Title__ _1__2_');
    assert.equal(sanitizeFilename('trailing dots... '), 'trailing dots');
    assert.equal(sanitizeFilename('CON'), '_CON');
    assert.equal(sanitizeFilename('nul.mp3'), '_nul.mp3');
});
