const fs = require('fs');

const html = fs.readFileSync('scratch/rose-ring.html', 'utf8');

console.log('=== BASIC INFO ===');
const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
console.log('Title:', titleMatch ? titleMatch[1] : 'N/A');
console.log('Is WordPress:', html.includes('wp-content'));
console.log('Is Elementor:', html.includes('elementor'));

// Find meta tags
console.log('\n=== META TAGS ===');
const metas = html.match(/<meta[^>]+>/gi) || [];
metas.filter(m => m.includes('og:') || m.includes('description')).forEach(m => console.log(m));

// Find stylesheets
console.log('\n=== STYLESHEETS ===');
const cssMatches = [...html.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]+href=["']([^"']+)["']/gi)];
cssMatches.slice(0, 15).forEach(m => console.log(m[1]));

// Find script tags
console.log('\n=== SCRIPTS ===');
const scriptMatches = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)];
scriptMatches.forEach(m => console.log(m[1]));

// Check for game, canvas, phaser, pixi, audio, or custom script
console.log('\n=== GAME / CANVAS / AUDIO CHECKS ===');
console.log('Has <canvas>:', html.includes('<canvas'));
console.log('Has Phaser:', html.toLowerCase().includes('phaser'));
console.log('Has Pixi:', html.toLowerCase().includes('pixi'));
console.log('Has Unity:', html.toLowerCase().includes('unity'));
console.log('Has Three.js:', html.toLowerCase().includes('three.js') || html.toLowerCase().includes('three.min.js'));
console.log('Has Howler (audio):', html.toLowerCase().includes('howler'));
console.log('Has lottie:', html.toLowerCase().includes('lottie'));

// Search for inline script keywords
const inlineScripts = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/gi)];
console.log('Inline script count:', inlineScripts.length);
inlineScripts.forEach((s, idx) => {
  const content = s[1];
  const keywords = ['game', 'player', 'avatar', 'hotspot', 'map', 'canvas', 'character', 'wedding', 'audio', 'rose', 'quest'];
  const matches = keywords.filter(k => content.toLowerCase().includes(k));
  if (matches.length > 0) {
    console.log(`Inline script #${idx} matches:`, matches.join(', '), `(length: ${content.length})`);
  }
});

