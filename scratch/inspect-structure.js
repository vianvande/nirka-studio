const fs = require('fs');

const html = fs.readFileSync('scratch/rose-ring.html', 'utf8');

const coverIdx = html.indexOf('id="cover"');
console.log('Cover index:', coverIdx);
if (coverIdx !== -1) {
  const slice = html.slice(coverIdx, coverIdx + 2500);
  console.log('--- Cover HTML slice ---');
  console.log(slice);
}

// Find RPG container
const rpgIdx = html.indexOf('id="rpgInv"');
console.log('\nrpgInv index:', rpgIdx);
if (rpgIdx !== -1) {
  const slice = html.slice(rpgIdx - 200, rpgIdx + 2000);
  console.log('--- rpgInv HTML slice ---');
  console.log(slice);
}

