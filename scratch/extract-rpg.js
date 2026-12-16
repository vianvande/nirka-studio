const fs = require('fs');

const html = fs.readFileSync('scratch/rose-ring.html', 'utf8');

// Find all script tags containing RPG or game logic
const inlineScripts = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);

const rpgScripts = inlineScripts.filter(s => s.includes('PLACES') || s.includes('rpg') || s.includes('InvSafePlus') || s.includes('avatar'));
console.log('Found RPG scripts:', rpgScripts.length);

rpgScripts.forEach((s, idx) => {
  fs.writeFileSync(`scratch/rpg-script-${idx}.js`, s);
  console.log(`Saved scratch/rpg-script-${idx}.js (length: ${s.length})`);
});

// Also extract inline CSS or custom CSS related to rpg
const inlineStyles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]);
const rpgStyles = inlineStyles.filter(s => s.includes('rpg') || s.includes('invPopup') || s.includes('avatar'));
console.log('Found RPG styles:', rpgStyles.length);
rpgStyles.forEach((s, idx) => {
  fs.writeFileSync(`scratch/rpg-style-${idx}.css`, s);
  console.log(`Saved scratch/rpg-style-${idx}.css (length: ${s.length})`);
});

// Search for images in HTML (especially map background, characters, sprites)
const images = [...html.matchAll(/https?:\/\/[^"'\s)]+\.(?:png|jpg|jpeg|webp|gif|svg)/gi)].map(m => m[0]);
const uniqueImages = [...new Set(images)];
console.log('Total unique images:', uniqueImages.length);
const gameImages = uniqueImages.filter(url => 
  url.includes('rose') || url.includes('ring') || url.includes('game') || url.includes('map') || 
  url.includes('rpg') || url.includes('karakter') || url.includes('avatar') || url.includes('chibi') ||
  url.includes('taman') || url.includes('2026') || url.includes('2025')
);
console.log('Relevant game images:', gameImages);
fs.writeFileSync('scratch/all-images.json', JSON.stringify(uniqueImages, null, 2));

