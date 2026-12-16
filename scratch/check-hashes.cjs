const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');

// Check href="#..."
const hashRegex = /href="#([^"]+)"/g;
let m;
const missingTargets = [];
while ((m = hashRegex.exec(html)) !== null) {
  const targetId = m[1];
  const idRegex = new RegExp(`id="${targetId}"`);
  if (!idRegex.test(html)) {
    missingTargets.push(targetId);
  }
}
console.log('Missing hash targets:', missingTargets);
