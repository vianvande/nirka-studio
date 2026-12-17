import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { loadOrder, request, accountsFor, imageURL, webURL, audioURL, eventTimestamp } from './data-service.mjs';

test('a missing order never becomes the demo or another local order', async t => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: true, json: async () => [] }));
  await assert.rejects(loadOrder(new URLSearchParams('id=missing'), { getItem: () => '[{"id":"other"}]' }), /tidak ditemukan/);
});
test('cloud failure stays a failure; exact local preview is explicitly opt-in', async t => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 503 }));
  const storage = { getItem: () => '[{"id":"NS-5","pria":"Raka"}]' };
  await assert.rejects(loadOrder(new URLSearchParams('id=NS-5'), storage), /503/);
  const result = await loadOrder(new URLSearchParams('id=NS-5&preview=local'), storage);
  assert.equal(result.mode, 'preview'); assert.equal(result.data.pria, 'Raka');
  await assert.rejects(loadOrder(new URLSearchParams('id=other&preview=local'), storage), /tidak ditemukan/);
});
test('RSVP network errors cannot report successful writes', async t => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 403 }));
  await assert.rejects(request('ucapan', {}, { method: 'POST', body: '{}' }), /403/);
});
test('demo load only requests the local data file', async t => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async url => { calls.push(url); return { ok: true, json: async () => ({ id: 'DEMO-05' }) }; });
  assert.equal((await loadOrder(new URLSearchParams(), {})).mode, 'demo');
  assert.deepEqual(calls, ['data.json']);
});
test('gift accounts support admin array JSON and legacy strings without inventing accounts', () => {
  assert.deepEqual(accountsFor({giftAcc:'[{"bank":"A","acc":"123"}]'}), [{bank:'A',acc:'123'}]);
  assert.equal(accountsFor({giftAcc:'123',giftBank:'B'} )[0].acc,'123');
  assert.deepEqual(accountsFor({giftAcc:'[]'}), []);
  assert.deepEqual(accountsFor({giftAcc:'[broken'}), []);
});
test('event countdown respects WIB, WITA and WIT and rejects ambiguous time', () => {
  assert.equal(eventTimestamp('2026-12-20','08.00 — 10.00 WIB'), Date.parse('2026-12-20T01:00:00Z'));
  assert.equal(eventTimestamp('2026-12-20','08:00 WITA'), Date.parse('2026-12-20T00:00:00Z'));
  assert.equal(eventTimestamp('2026-12-20','08:00 WIT'), Date.parse('2026-12-19T23:00:00Z'));
  assert.equal(eventTimestamp('2026-12-20','08:00'), null);
  assert.equal(eventTimestamp('2026-12-20','99:00 WIB'), null);
  assert.equal(eventTimestamp('2026-02-30','08:00 WIB'), null);
  assert.equal(eventTimestamp('2026-13-01','08:00 WIB'), null);
});
test('URL fields cannot execute script and image data excludes SVG', () => {
  assert.equal(webURL('javascript:alert(1)'), '');
  assert.equal(imageURL('data:image/svg+xml,<svg/>'), '');
  assert.ok(imageURL('data:image/png;base64,abc'));
  assert.equal(webURL('https://maps.google.com/'), 'https://maps.google.com/');
  assert.equal(audioURL('data:audio/mpeg;base64,abc'), 'data:audio/mpeg;base64,abc');
  assert.equal(audioURL('data:text/html;base64,abc'), '');
});
test('admin routes all three special templates without changing previous routes', async () => {
  const html = await readFile(new URL('../admin.html', import.meta.url), 'utf8');
  const fn = html.match(/function getTemplateFolder\(tmplName\) \{[\s\S]*?\n    \}/)[0];
  const context = vm.createContext({}); vm.runInContext(fn, context);
  assert.equal(context.getTemplateFolder('Special 05 (Romantic Doodle)'), 'invitation-special-05');
  assert.equal(context.getTemplateFolder('Special 04 (Editorial Minimal)'), 'invitation-warta');
  assert.equal(context.getTemplateFolder('Warta'), 'invitation-warta');
  assert.equal(context.getTemplateFolder('Special 03'), 'invitation-sekar');
  assert.equal(context.getTemplateFolder('Sekar'), 'invitation-sekar');
});
