const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');

// Test 1: Check doctype, html, head, body tags
console.log('Has <!doctype html>:', /<!doctype html>/i.test(html));
console.log('Has <head> and </head>:', /<head>[\s\S]*<\/head>/i.test(html));
console.log('Has <body> and </body>:', /<body>[\s\S]*<\/body>/i.test(html));

// Test 2: Check unclosed tags (basic check for common tags)
const tagsToCheck = ['div', 'section', 'article', 'nav', 'header', 'footer', 'main', 'p', 'h1', 'h2', 'h3', 'a', 'button'];
tagsToCheck.forEach(tag => {
  const openRegex = new RegExp(`<${tag}(\\s+[^>]*)?>`, 'gi');
  const closeRegex = new RegExp(`</${tag}>`, 'gi');
  const openCount = (html.match(openRegex) || []).length;
  const closeCount = (html.match(closeRegex) || []).length;
  if (openCount !== closeCount) {
    console.log(`Mismatch tag <${tag}>: opened ${openCount}, closed ${closeCount}`);
  }
});

// Test 3: Check duplicate IDs
const idRegex = /\sid="([^"]+)"/g;
const ids = {};
let m;
while ((m = idRegex.exec(html)) !== null) {
  ids[m[1]] = (ids[m[1]] || 0) + 1;
}
for (const [id, count] of Object.entries(ids)) {
  if (count > 1) {
    console.log(`Duplicate id: ${id} (${count} times)`);
  }
}

// Test 4: Check DOM elements queried in home.js
const selectors = [
  '.menu-toggle',
  '#navigation',
  '[data-filter]',
  '[data-category]',
  '[data-chat]',
  '[data-design]',
  '[data-package]',
  '#year',
  '.scroll-story',
  '.story-stage',
  '.story-detail',
  '.hero-copy',
  '.phone-content',
  '.background-pause',
  '.phone-event',
  '.phone-rsvp',
  '.story-card',
  '.header',
  '.phone-screen',
  '.statement',
  '.scroll-message',
  '.message-stage',
  '.message-line'
];

selectors.forEach(sel => {
  if (sel.startsWith('#')) {
    const id = sel.slice(1);
    const has = html.includes(`id="${id}"`);
    if (!has) console.log('Missing element for selector:', sel);
  } else if (sel.startsWith('.')) {
    const cls = sel.slice(1);
    const has = html.includes(`class="`) && new RegExp(`class="[^"]*\\b${cls}\\b[^"]*"`).test(html);
    if (!has) console.log('Missing element for selector:', sel);
  } else if (sel.startsWith('[')) {
    const attr = sel.slice(1, -1);
    const has = html.includes(attr);
    if (!has) console.log('Missing element for selector:', sel);
  }
});
console.log('DOM queries validation complete.');
