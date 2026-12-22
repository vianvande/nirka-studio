import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { assertOffered } from '../tests/collection.mjs';
const require = createRequire(import.meta.url);
const preview = require('../assets/js/admin-preview-core.js');
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const html = read('./index.html');

test('the admin name and folder stay the same, so old orders and links keep working', () => {
  assert.equal(preview.folderFor('Special 05 (Romantic Doodle)'), 'invitation-romantic');
  assertOffered('romantic', { name: 'Romantic Doodle', template: 'Special 05', admin: 'Special 05 (Romantic Doodle)' });
});

test('every sticker the page asks for exists in the inline sprite and as a file', () => {
  const symbols = new Set([...html.matchAll(/<symbol id="s-([a-z]+)"/g)].map(m => m[1]));
  const used = new Set([...html.matchAll(/data-sticker="([a-z]+)"/g)].map(m => m[1]));
  for (const name of used) assert.ok(symbols.has(name), 'sprite kehilangan s-' + name);
  for (const name of symbols) assert.ok(existsSync(new URL('./assets/stickers/' + name + '.svg', import.meta.url)), 'berkas stiker ' + name);
});

test('each album page has a slot, a counter and a focusable title', () => {
  const pages = [...html.matchAll(/<section class="page[^"]*" id="(p-[a-z]+)" data-sticker="[a-z]+" data-label="[^"]+"[^>]*>([\s\S]*?)<\/section>/g)];
  assert.equal(pages.length, 9);
  for (const [, id, body] of pages) {
    assert.match(body, /class="slot"/, id);
    assert.match(body, /class="page-no label"/, id);
    assert.match(body, /class="page-title[^"]*" id="t-[a-z]+" tabindex="-1"/, id);
  }
});

test('markup has no inline handlers; dynamic values are written as text', () => {
  assert.doesNotMatch(html, /\son[a-z]+=/i);
  const content = read('./content.mjs');
  assert.doesNotMatch(content, /innerHTML|insertAdjacentHTML|outerHTML/);
});

test('an unknown order never falls back to the demo couple, and demo RSVP is never sent', () => {
  const service = read('./data-service.mjs');
  assert.match(service, /Undangan tidak ditemukan/);
  const content = read('./content.mjs');
  assert.match(content, /if \(current\.mode === 'live'\) await request\('ucapan'/);
});

test('reduced motion turns every sticker animation off', () => {
  const css = read('./style.css');
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*\*, \*::before, \*::after \{ animation: none !important;/);
});

test('Nirka Studio lives on its own page, linked from the closing page', () => {
  assert.match(html, /id="made-by" href="studio\.html"/);
  assert.match(read('./content.mjs'), /'studio\.html' \+ location\.search/);
  const studio = read('./studio.html');
  assert.match(studio, /href="\.\.\/order\.html\?design=romantic"/);
  assert.match(studio, /'index\.html' \+ location\.search/);
});

test('the opening page has a photo and a photo-free version; demo photos are only in data-photos.json', async () => {
  assert.match(html, /id="hero-photo"/);
  assert.match(html, /id="hero-plain"/);
  const plain = JSON.parse(read('./data.json'));
  for (const key of ['cover', 'priaPhoto', 'wanitaPhoto']) assert.equal(key in plain, false);
  const photos = JSON.parse(read('./data-photos.json'));
  assert.ok(photos.cover && existsSync(new URL('./' + photos.cover, import.meta.url)));
  const { resolveDemoAssets } = await import('./data-service.mjs');
  const resolved = resolveDemoAssets(photos, 'http://localhost/invitation-romantic/index.html');
  assert.equal(resolved.cover, 'http://localhost/invitation-romantic/assets/demo/cover.webp');
  assert.ok(resolved.gallery.every(src => src.startsWith('http://localhost/')));
});

test('the old invitation-special-05 folder only forwards to invitation-romantic, keeping query and hash', () => {
  const old = readFileSync(new URL('../invitation-special-05/index.html', import.meta.url), 'utf8');
  assert.match(old, /location\.replace\('\.\.\/invitation-romantic\/index\.html' \+ location\.search \+ location\.hash\)/);
  assert.doesNotMatch(old, /<link rel="stylesheet"|data\.json/);
});
