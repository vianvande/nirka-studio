// Dipakai tes tiap undangan: homepage dan halaman order membangun daftar desain dari koleksi-data.js.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';

const at = path => new URL('../' + path, import.meta.url);
const read = path => readFileSync(at(path), 'utf8');

export function assertOffered(id, { name, template = name, admin = name }) {
  const window = {};
  vm.runInNewContext(read('assets/js/koleksi-data.js'), { window });
  const item = window.NIRKA_KOLEKSI.koleksi.find(entry => entry.id === id);
  assert.ok(item, id + ' tidak ada di koleksi-data.js');
  assert.equal(item.nama, name);
  assert.equal(item.template || item.nama, template);
  assert.ok(existsSync(at(item.demo)), 'demo hilang: ' + item.demo);
  assert.ok(existsSync(at(`assets/koleksi/${id}.webp`)), 'sampul hilang: ' + id);
  for (const page of ['index.html', 'order.html']) assert.match(read(page), /<script src="assets\/js\/koleksi-data\.js/, page);
  assert.match(read('assets/js/order.js'), /window\.NIRKA_KOLEKSI/);
  assert.match(read('assets/js/home.js'), /order\.html\?design=\$\{/);
  assert.ok(read('admin.html').includes(`<option value="${admin}">`), 'tidak ada di admin: ' + admin);
}
