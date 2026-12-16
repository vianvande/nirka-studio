const fs = require('fs');

const html = fs.readFileSync('scratch/rose-ring.html', 'utf8');
const inlineScripts = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/gi)];

console.log('Script #2 preview (first 2000 chars):');
console.log(inlineScripts[2][1].slice(0, 2000));

console.log('\n===============================\nScript #6 preview (first 2000 chars):');
console.log(inlineScripts[6][1].slice(0, 2000));

