const fs = require('fs');

const html = fs.readFileSync('scratch/rose-ring.html', 'utf8');

const targets = ['#popup-greeting', '#popup-pengantin', '#popup-acara', '#popup-galeri', '#popup-rsvp', '#popup-amplop'];
targets.forEach(t => {
  const id = t.slice(1);
  const idx = html.indexOf('id="' + id + '"');
  console.log(t, 'found at index:', idx);
  if (idx !== -1) {
    console.log(t, 'sample:', html.slice(idx, idx + 600).replace(/\s+/g, ' '));
  }
});

