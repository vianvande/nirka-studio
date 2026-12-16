const fs = require('fs');

const html = fs.readFileSync('scratch/rose-ring.html', 'utf8');

const rpgIdx = html.indexOf('id="rpgInv"');
const styleStart = html.lastIndexOf('<style', rpgIdx);
const styleEnd = html.indexOf('</style>', styleStart);

console.log('--- Style block before rpgInv ---');
console.log(html.slice(styleStart, styleEnd + 8));

