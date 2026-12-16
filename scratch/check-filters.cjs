const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');

const cards = [...html.matchAll(/class="design-card"[^>]*data-category="([^"]+)"/g)];
console.log('Total cards:', cards.length);
const counts = {};
cards.forEach(c => {
  counts[c[1]] = (counts[c[1]] || 0) + 1;
});
console.log('Category breakdown:', counts);

const filterButtons = [...html.matchAll(/data-filter="([^"]+)"/g)].map(m => m[1]);
console.log('Filter buttons:', filterButtons);
