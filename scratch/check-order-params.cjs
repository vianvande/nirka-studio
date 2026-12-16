const fs = require('fs');

const orderHtml = fs.readFileSync('order.html', 'utf8');
const homeHtml = fs.readFileSync('index.html', 'utf8');

// Get all data-design and data-package in index.html
const designMatches = [...homeHtml.matchAll(/data-design="([^"]+)"/g)].map(m => m[1]);
const packageMatches = [...homeHtml.matchAll(/data-package="([^"]+)"/g)].map(m => m[1]);

console.log('index.html designs:', designMatches);
console.log('index.html packages:', packageMatches);

// Check if order.html supports them
designMatches.forEach(d => {
  const has = orderHtml.includes(`value="${d}"`) || orderHtml.includes(`data-design="${d}"`) || orderHtml.includes(`id="design-${d}"`);
  console.log(`Order page supports design '${d}':`, has);
});

packageMatches.forEach(p => {
  const has = orderHtml.includes(`value="${p}"`) || orderHtml.includes(`data-package="${p}"`) || orderHtml.includes(`id="pkg-${p}"`) || orderHtml.includes(`id="package-${p}"`);
  console.log(`Order page supports package '${p}':`, has);
});
