/* Shared contracts for the admin's isolated, in-memory invitation preview. */
(function(root) {
  'use strict';
  const FIELDS = Object.freeze(('id pria wanita akadTgl akadJam akadLokasi akadLink resepsiTgl resepsiJam resepsiLokasi resepsiLink music quote quoteRef priaFather priaMother wanitaFather wanitaMother priaIg wanitaIg giftBank giftAcc giftName giftAddress cover priaPhoto wanitaPhoto stories gallery').split(' '));
  const TEMPLATES = Object.freeze(Object.fromEntries([
    ...['Sekar','Special 03','Special 03 (Premium)','Elegant Gold','Nusantara Heritage','Floral Romance','Bold Contemporary'].map(key => [key,'invitation-sekar']),
    ...['Warta','Special 04','Special 04 (No Photo)','Special 04 (Editorial Minimal)','Minimalist Modern'].map(key => [key,'invitation-warta']),
    ['Special 05 (Romantic Doodle)','invitation-romantic'],
    ['Kala','invitation-kala'], ['Laras','invitation-laras'], ['Jejak','invitation-jejak'], ['Rilisan','invitation-rilisan'], ['Teduh','invitation-teduh'], ['Dreamy','invitation-dreamy']
  ]));
  const folderFor = template => Object.hasOwn(TEMPLATES,template) ? TEMPLATES[template] : null;
  function draft(order) {
    return JSON.parse(JSON.stringify(Object.fromEntries(FIELDS.map(key => [key,order[key] ?? (['stories','gallery'].includes(key) ? [] : '')]))));
  }
  // JSON is inserted as code in a srcdoc bootstrap, never as HTML or a URL.
  const scriptJSON = value => JSON.stringify(value).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  function accepts(event,frameWindow,token) {
    return event.source === frameWindow && event.origin === 'null' && event.data?.channel === 'nirka-draft' && event.data.token === token;
  }
  const api = Object.freeze({FIELDS,TEMPLATES,folderFor,draft,scriptJSON,accepts});
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NirkaPreviewCore = api;
})(globalThis);
