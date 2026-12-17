'use strict';
const designs = {
  teduh: { name: 'Teduh', template: 'Teduh' },
  rilisan: { name: 'Rilisan', template: 'Rilisan' },
  jejak: { name: 'Jejak', template: 'Jejak' },
  laras: { name: 'Laras', template: 'Laras' },
  kala: { name: 'Kala', template: 'Kala' },
  warta: { name: 'Warta', template: 'Warta' },
  romantic: { name: 'Romantic Doodle', template: 'Special 05' },
  sekar: { name: 'Sekar', template: 'Sekar' }
};
// Old homepage links used ?design=botanical before the template became Sekar,
// and ?design=editorial before Editorial Minimal became Warta.
const designAliases = { botanical: 'sekar', editorial: 'warta' };
const packages = {
  starter: { name: 'Starter', price: 149000 },
  premium: { name: 'Premium', price: 249000 },
  vip: { name: 'VIP', price: 399000 }
};
const form = document.querySelector('#order-form');
const panels = [...document.querySelectorAll('[data-step]')];
const steps = [...document.querySelectorAll('.stepper li')];
const error = document.querySelector('#form-error');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const whatsapp = document.querySelector('#continue-wa');
let current = 1;
const money = value => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);
const chosen = name => form.querySelector(`input[name="${name}"]:checked`)?.value;
const value = id => document.getElementById(id).value.trim();
const text = (id, content) => { document.getElementById(id).textContent = content; };
function selections() {
  return { design: designs[chosen('design')], package: packages[chosen('package')] };
}
function updateSummary() {
  const picked = selections();
  text('summary-design', picked.design?.name || 'Belum dipilih');
  text('summary-package', picked.package?.name || 'Belum dipilih');
  text('summary-total', picked.package ? money(picked.package.price) : '—');
}
function validate(step, focus = true) {
  if (step === 1 && !selections().design) {
    error.textContent = 'Pilih satu desain untuk melanjutkan.';
    if (focus) form.querySelector('[name="design"]').focus();
    return false;
  }
  if (step === 2 && !selections().package) {
    error.textContent = 'Pilih satu paket untuk melanjutkan.';
    if (focus) form.querySelector('[name="package"]').focus();
    return false;
  }
  if (step === 3) {
    const customer = document.querySelector('#customer');
    const contact = document.querySelector('#contact');
    const validName = value('customer').length > 0;
    const raw = value('contact');
    const digits = raw.replace(/\D/g, '');
    const validContact = /^\+?[\d\s().-]+$/.test(raw) && digits.length >= 8 && digits.length <= 15;
    text('customer-error', validName ? '' : 'Isi nama pemesan.');
    text('contact-error', validContact ? '' : 'Isi nomor WhatsApp dengan 8–15 digit.');
    customer.setAttribute('aria-invalid', String(!validName));
    customer.setAttribute('aria-describedby', 'customer-error');
    contact.setAttribute('aria-invalid', String(!validContact));
    if (!validName || !validContact) {
      error.textContent = 'Periksa data yang ditandai sebelum melanjutkan.';
      if (focus) (validName ? contact : customer).focus();
      return false;
    }
  }
  error.textContent = '';
  return true;
}
function dateLabel() {
  const date = value('event-date');
  if (!date) return 'Belum ditentukan';
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(document.querySelector('#event-date').valueAsDate);
}
function review() {
  const picked = selections();
  const fields = {
    design: picked.design.name,
    package: `${picked.package.name} · ${money(picked.package.price)}`,
    customer: value('customer'), contact: value('contact'),
    couple: value('couple') || 'Belum diisi', date: dateLabel(),
    notes: value('notes') || 'Tidak ada catatan'
  };
  Object.entries(fields).forEach(([key, content]) => text('review-' + key, content));
  const message = `Halo Nirka Studio, saya ingin konsultasi pemesanan undangan digital.\n\nDesain: ${fields.design} (${picked.design.template})\nPaket: ${fields.package}\nNama pemesan: ${fields.customer}\nWhatsApp: ${fields.contact}\nNama pasangan: ${fields.couple}\nTanggal acara: ${fields.date}\nCatatan: ${fields.notes}\n\nMohon konfirmasi ketersediaan desain, harga akhir, dan jadwal pengerjaannya.`;
  whatsapp.href = 'https://wa.me/6285606797629?text=' + encodeURIComponent(message);
}
function showStep(step) {
  current = step;
  panels.forEach(panel => { panel.hidden = Number(panel.dataset.step) !== current; });
  steps.forEach((item, index) => {
    if (index + 1 === current) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  });
  previous.hidden = current === 1;
  next.hidden = current === 4;
  whatsapp.hidden = current !== 4;
  next.firstChild.textContent = ['', 'Pilih paket ', 'Isi data singkat ', 'Cek ringkasan '][current] || '';
  error.textContent = '';
  if (current === 4) review();
  panels[current - 1].querySelector('h2').focus({ preventScroll: true });
  document.querySelector('.workspace').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
}
form.addEventListener('submit', event => {
  event.preventDefault();
  if (current < 4 && validate(current)) showStep(current + 1);
});
previous.addEventListener('click', () => { if (current > 1) showStep(current - 1); });
form.addEventListener('change', () => { updateSummary(); error.textContent = ''; });
whatsapp.addEventListener('click', event => {
  for (let step = 1; step <= 3; step++) {
    if (!validate(step, false)) { event.preventDefault(); showStep(step); validate(step); return; }
  }
  review();
});
// Only allow known identifiers from homepage URLs; never trust a URL-supplied price.
const params = new URLSearchParams(location.search);
const invalid = [];
for (const [parameter, registry, field] of [['design', designs, 'design'], ['package', packages, 'package']]) {
  const raw = params.get(parameter);
  const id = parameter === 'design' && Object.hasOwn(designAliases, raw || '') ? designAliases[raw] : raw;
  if (id && Object.hasOwn(registry, id)) form.querySelector(`input[name="${field}"][value="${id}"]`).checked = true;
  else if (id) invalid.push(parameter === 'design' ? 'desain' : 'paket');
}
if (invalid.length) {
  const notice = document.querySelector('#selection-notice');
  notice.hidden = false;
  notice.textContent = `Pilihan ${invalid.join(' dan ')} dari tautan tidak ditemukan. Silakan pilih kembali.`;
}
updateSummary();

