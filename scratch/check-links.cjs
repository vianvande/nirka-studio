const fs = require('fs');
const path = require('path');

const html = fs.readFileSync('index.html', 'utf8');

// Regex for src and href
const regex = /(?:src|href)="([^"]+)"/g;
let match;
const missing = [];
const checked = [];

while ((match = regex.exec(html)) !== null) {
  let val = match[1];
  if (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('#') || val.startsWith('mailto:') || val.startsWith('tel:')) {
    continue;
  }
  const cleanVal = val.split('?')[0].split('#')[0];
  if (!cleanVal) continue;
  
  const resolved = path.resolve('.', cleanVal);
  if (!fs.existsSync(resolved)) {
    missing.push({ original: val, resolved });
  } else {
    checked.push({ original: val, resolved });
  }
}

console.log('Checked assets/links count:', checked.length);
if (missing.length > 0) {
  console.log('MISSING ASSETS/LINKS:', missing);
} else {
  console.log('All local assets and links exist!');
}
