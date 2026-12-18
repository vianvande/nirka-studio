// Match the existing admin's publishable-key integration. No service-role key.
const BASE = 'https://wbszcorktzlvjvafniat.supabase.co/rest/v1/';
const KEY = 'sb_publishable_I7RMXV2gCoPVqg6HXDNDHA_ow1CdoU3';
export async function request(table, params = {}, options = {}) {
  const response = await fetch(BASE + table + '?' + new URLSearchParams(params), {
    ...options,
    signal: AbortSignal.timeout(12000),
    headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal', ...options.headers }
  });
  if (!response.ok) throw new Error('Permintaan gagal (' + response.status + '). Silakan coba lagi.');
  if (options.method === 'POST') return;
  return response.json();
}
export function arrayValue(value) {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string') return [];
  try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : []; } catch { return []; }
}
export function imageURL(value) {
  if (typeof value !== 'string') return '';
  if (/^data:image\/(png|jpe?g|webp|avif|gif);base64,/i.test(value)) return value;
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : ''; } catch { return ''; }
}
export function webURL(value) {
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : ''; } catch { return ''; }
}
export function audioURL(value) {
  if (typeof value === 'string' && /^data:audio\/(mpeg|mp3|wav|x-wav|ogg|mp4|x-m4a|aac|webm);base64,/i.test(value)) return value;
  return webURL(value);
}
export function accountsFor(data) {
  const accounts = arrayValue(data.giftAcc).filter(a => a && typeof a === 'object');
  if (accounts.length) return accounts;
  // A serialized empty array is not a legacy account number.
  if (typeof data.giftAcc === 'string' && data.giftAcc.trim() && !data.giftAcc.trim().startsWith('[')) {
    return [{ bank: data.giftBank || '', acc: data.giftAcc, name: data.giftName || '' }];
  }
  return [];
}
export function eventTimestamp(date, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return null;
  const calendar = new Date(date + 'T00:00:00Z');
  if (!Number.isFinite(calendar.getTime()) || calendar.toISOString().slice(0, 10) !== date) return null;
  const match = String(time || '').match(/(\d{1,2})[.:](\d{2})/);
  if (!match || +match[1] > 23 || +match[2] > 59) return null;
  const offset = /WITA/i.test(time) ? '+08:00' : /WIT\b/i.test(time) ? '+09:00' : /WIB/i.test(time) ? '+07:00' : null;
  if (!offset) return null; // Do not silently guess an event timezone.
  const result = Date.parse(`${date}T${match[1].padStart(2, '0')}:${match[2]}:00${offset}`);
  return Number.isFinite(result) ? result : null;
}
export async function loadOrder(params, storage = localStorage) {
  const id = params.get('id');
  if (!id) {
    // ?demo=photos shows the photo version of the demo; both files are fictional and have no real order.
    const response = await fetch(params.get('demo') === 'photos' ? 'data-photos.json' : 'data.json');
    if (!response.ok) throw new Error('Data contoh belum bisa dimuat.');
    return { data: resolveDemoAssets(await response.json(), globalThis.location?.href), mode: 'demo' };
  }
  // Explicit admin preview: exact ID only; never fall back to another order.
  if (params.get('preview') === 'local') {
    const data = arrayValue(storage.getItem('ns_pesanan')).find(p => p.id === id);
    if (!data) throw new Error('Pesanan preview tidak ditemukan di browser ini.');
    return { data, mode: 'preview' };
  }
  const rows = await request('pesanan', { id: 'eq.' + id, select: '*', limit: '1' });
  if (!rows.length) throw new Error('Undangan tidak ditemukan. Periksa kembali link dari pengundang.');
  return { data: rows[0], mode: 'live' };
}

// Demo files point at photos relative to the template folder; imageURL() only accepts absolute URLs.
export function resolveDemoAssets(data, base) {
  if (!base || !data || typeof data !== 'object') return data;
  const abs = value => typeof value === 'string' && value && !/^(https?:|data:)/i.test(value) ? new URL(value, base).href : value;
  const copy = { ...data };
  for (const key of ['cover', 'priaPhoto', 'wanitaPhoto']) if (copy[key]) copy[key] = abs(copy[key]);
  if (Array.isArray(copy.gallery)) copy.gallery = copy.gallery.map(abs);
  if (Array.isArray(copy.stories)) copy.stories = copy.stories.map(story => story && story.photo ? { ...story, photo: abs(story.photo) } : story);
  return copy;
}
