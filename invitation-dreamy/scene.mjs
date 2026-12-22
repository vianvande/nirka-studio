/* Dreamy: adegan 3D. Satu renderer untuk padang (depan dan penutup) dan pulau tiap ruang.
   Hanya grup yang sedang aktif yang digambar. Isi undangan tidak pernah bergantung pada berkas ini. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const INK = '#1c4a4c';
let seed = 11;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const clay = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .72, ...o });
const M = {
  cream: clay('#fff6e8'), peach: clay('#ffb596'), peachDeep: clay('#f59f82'), mint: clay('#a9dca5', { roughness: 1 }), stone: clay('#fbeee2'), rock: clay('#ffd2c4', { side: THREE.DoubleSide }),
  lilac: clay('#cfc4f2'), pink: clay('#ffc6d3'), butter: clay('#ffe08a'), gold: clay('#ffd98a', { roughness: .3, metalness: .15 }), sky: clay('#a9d3ee'), ink: clay('#2a5b5c'), stem: clay('#84c795'), leaf: clay('#93d09c'), petal: clay('#ffffff'),
  moon: clay('#fff1c4', { emissive: '#ffe9a8', emissiveIntensity: .25 }), water: clay('#b5def3', { roughness: .18 }),
  cloud: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#dcebf7', emissiveIntensity: .22 })
};
const mesh = (g, m, x = 0, y = 0, z = 0, cast = true) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); k.castShadow = cast; k.receiveShadow = true; return k; };
const ball = (r, m, x, y, z, cast) => mesh(new THREE.SphereGeometry(r, 28, 18), m, x, y, z, cast);
const box = (w, h, d, m, x, y, z, r = .06) => mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m, x, y, z);
const archPath = (s, w, h, r, y = 0) => { s.moveTo(-w / 2, y); s.lineTo(-w / 2, y + h - r); s.absarc(-w / 2 + r, y + h - r, r, Math.PI, Math.PI / 2, true); s.absarc(w / 2 - r, y + h - r, r, Math.PI / 2, 0, true); s.lineTo(w / 2, y); return s; };
const solid = (s, depth, bevel, curveSegments = 28) => new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 5, curveSegments });
const texture = canvas => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const paper = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function writeLabel(canvas, text, weight = 600, max = .56) {
  const c = canvas.getContext('2d'), { width: w, height: h } = canvas; c.clearRect(0, 0, w, h);
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle';
  let size = h * max; do { c.font = `${weight} ${size}px "Albert Sans", sans-serif`; size -= 2; } while (c.measureText(text).width > w * .92 && size > 12);
  c.fillText(text, w / 2, h * .53);
}
function label(text, w, h) {
  const c = paper(Math.round(w * 400), Math.round(h * 400)); writeLabel(c, text);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture(c), transparent: true, depthWrite: false }));
  m.userData.write = t => { writeLabel(c, t); m.material.map.needsUpdate = true; }; return m;
}
function photo(url, w, h) { // null bila gambar tidak bisa dipakai di WebGL (CORS atau gagal)
  return new Promise(done => {
    if (!url) return done(null);
    const img = new Image(); img.crossOrigin = 'anonymous'; img.onerror = () => done(null);
    img.onload = () => { try {
      const c = paper(w, h), k = Math.max(w / img.width, h / img.height); c.getContext('2d').drawImage(img, (w - img.width * k) / 2, (h - img.height * k) / 2, img.width * k, img.height * k);
      c.getContext('2d').getImageData(0, 0, 1, 1); done(texture(c));
    } catch { done(null); } };
    img.src = url;
  });
}

const petalG = new THREE.SphereGeometry(1, 16, 10); petalG.scale(.2, .5, .07); petalG.translate(0, .72, 0);
function daisy(height, r, color, turn = 0) {
  const g = new THREE.Group(), bend = (rnd() - .5) * .5;
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(bend, height * .55, 0), new THREE.Vector3(bend * .4, height, 0));
  g.add(mesh(new THREE.TubeGeometry(curve, 16, r * .085, 10), M.stem));
  const leaf = ball(r * .42, M.leaf, bend * .5 + r * .34, height * .36, 0); leaf.scale.set(1, .16, .42); leaf.rotation.z = .55; g.add(leaf);
  const head = new THREE.Group(); head.position.copy(curve.v2); head.rotation.set(-.12 + rnd() * .1, turn, bend * .3); head.scale.setScalar(r); g.add(head);
  const pet = new THREE.InstancedMesh(petalG, M.petal, 24), o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < 24; i++) { const back = i > 11; o.rotation.set(back ? -.02 : .2, 0, (i % 12 + (back ? .5 : 0)) * Math.PI / 6, 'ZXY'); o.position.z = back ? -.05 : .02; o.updateMatrix(); pet.setMatrixAt(i, o.matrix); pet.setColorAt(i, c.set(back ? color : '#fffdf8')); }
  pet.castShadow = pet.receiveShadow = true; head.add(pet);
  const eye = ball(.33, M.butter, 0, 0, .08); eye.scale.z = .55; head.add(eye); return g;
}
const wind = { value: 0 };
const grassG = new THREE.PlaneGeometry(.12, 1, 1, 2); grassG.translate(0, .5, 0);
{ const p = grassG.attributes.position, n = grassG.attributes.normal; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 - y * y * .85)); p.setZ(i, y * y * .28); n.setXYZ(i, 0, 1, 0); } }
const grassM = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 1 });
grassM.onBeforeCompile = s => {
  s.uniforms.uT = wind;
  s.vertexShader = 'uniform float uT;varying float vH;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0., 1., 0.);')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      vH = position.y; vec3 ip = instanceMatrix[3].xyz;
      transformed.x += (sin(uT * 1.3 + ip.x * .7 + ip.z * .5) * .2 + sin(uT * 2.7 + ip.x * 2.) * .06) * position.y * position.y;`);
  s.fragmentShader = 'varying float vH;\n' + s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
    .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= mix(.8, 1.1, vH);');
};
const TONES = ['#a9dca5', '#b8e4ae', '#c9ecb8', '#9dd5a4', '#d8f2c2'];
function grass(count, spot, ground, low, high) {
  const g = new THREE.InstancedMesh(grassG, grassM, count), o = new THREE.Object3D(), c = new THREE.Color();
  for (let k = 0, tries = 0; k < count && tries < count * 6; tries++) {
    const at = spot(); if (!at) continue; const [x, z] = at;
    o.position.set(x, ground(x, z) - .02, z); o.rotation.set(0, rnd() * 6.28, 0);
    const s = low + rnd() * (high - low); o.scale.set(.75 + rnd() * .5, s, s * 1.6); o.updateMatrix(); g.setMatrixAt(k, o.matrix); g.setColorAt(k++, c.set(TONES[rnd() * 5 | 0]));
  }
  g.receiveShadow = true; g.frustumCulled = false; return g;
}
function cloud(x, y, z, s) {
  const parts = [[0, 0, 0, 1], [-1.05, -.2, .1, .74], [1.1, -.16, 0, .8], [-.5, .5, -.1, .74], [.52, .42, .1, .7], [1.85, -.38, 0, .5], [-1.75, -.4, 0, .48], [.1, -.28, .5, .72]].map(([a, b, c, r]) => new THREE.SphereGeometry(r * (.94 + rnd() * .14), 24, 16).translate(a, b, c));
  const c = mesh(mergeGeometries(parts), M.cloud, x, y, z, false); c.scale.set(s, s * .82, s * .8); c.userData.x = x; c.userData.p = rnd() * 6; return c;
}
function peg(color, r = .17) { // boneka pasak: Nadia pink, Raka biru
  const g = new THREE.Group(), pts = [[0, 0], [1.05, 0], [1.1, .12], [.95, .9], [.62, 1.7], [.34, 2.05], [0, 2.1]].map(p => new THREE.Vector2(p[0] * r, p[1] * r));
  g.add(mesh(new THREE.LatheGeometry(pts, 26), color), ball(r * .78, M.cream, 0, r * 2.6, 0));
  const hair = ball(r * .84, color === M.pink ? M.peachDeep : M.ink, 0, r * 2.74, -r * .12); hair.scale.y = .86; g.add(hair);
  return g;
}

export async function createStage({ canvas, guest, names, portraits, steps, gallery, calm, onPick }) {
  const phone = Math.min(innerWidth, innerHeight) < 600;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  let ratio = Math.min(devicePixelRatio, phone ? 1.75 : 1.5); renderer.setPixelRatio(ratio);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  await Promise.all([document.fonts.load('600 40px "Albert Sans"'), document.fonts.load('600 40px "Fredoka"')]).catch(() => {});

  const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#e4f1ea', 20, 58);
  const camera = new THREE.PerspectiveCamera(38, 1, .1, 120);
  scene.add(new THREE.HemisphereLight('#f6fbff', '#ffe6dc', 2.15));
  const sun = new THREE.DirectionalLight('#fff1dc', 1.6); sun.position.set(-7, 11, 13); sun.target.position.set(0, 1, 0); sun.castShadow = true;
  sun.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048); sun.shadow.radius = 5; sun.shadow.normalBias = .04; scene.add(sun, sun.target);
  const shadowSpan = s => { Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 40 }); sun.shadow.camera.updateProjectionMatrix(); };

  let t = 0, reach = 8;
  /* ================= Padang ================= */
  const field = new THREE.Group(); scene.add(field);
  const hill = (x, z) => 1.25 * Math.exp(-(x * x * .035 + z * z * .03)) + .16 * Math.sin(x * .55 + 1) * Math.cos(z * .4) * Math.min(1, (x * x + z * z) / 12) - .0035 * z * z * (z < 0 ? 1 : .4);
  const Y0 = hill(0, 0), sway = [], drift = [], isles = [];
  {
    const g = new THREE.PlaneGeometry(70, 50, 120, 90).rotateX(-Math.PI / 2); g.translate(0, 0, -8);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hill(p.getX(i), p.getZ(i))); g.computeVertexNormals(); field.add(mesh(g, M.mint, 0, 0, 0, false));
    for (const [x, z, r, c] of [[-13, -25, 11, '#bfe6c4'], [11, -28, 13, '#c9ead0'], [1, -36, 16, '#d6efdc']]) { const b = ball(r, clay(c, { roughness: 1 }), x, -r * .62 - 1.2, z, false); b.scale.y = .72; field.add(b); }
    const stones = Array.from({ length: 8 }, (_, i) => [Math.sin(i * 1.15) * .42 * (.4 + i * .13), 1.25 + i * .95, .4 + i * .018]);
    for (const [x, z, r] of stones) { const s = ball(r, M.stone, x, hill(x, z) + .1, z); s.scale.set(1.25, .3, .86); field.add(s); }
    field.add(grass(phone ? 10000 : 18000, () => {
      const x = (rnd() + rnd() - 1) * 15, z = -6 + rnd() * 15;
      return (Math.abs(x) < 1.15 && Math.abs(z) < .5) || stones.some(([a, b, r]) => ((x - a) / (r * 1.42)) ** 2 + ((z - b) / (r * 1.25)) ** 2 < 1) ? null : [x, z];
    }, hill, .2, .46));
    for (const [x, z, h, r, c, a] of [[-1.95, 2.6, 2.5, .62, '#ffd3de', .25], [2.05, 3, 2.15, .74, '#ffe2b8', -.3], [-1.35, 4.5, 1.05, .4, '#dcd5ff', .2], [1.35, 1.5, 1.2, .36, '#ffd3de', -.15], [-1.75, .9, 1.35, .38, '#ffe2b8', .2], [1.55, 5.2, .75, .34, '#ffd3de', -.2], [-4.6, 2.2, 2.2, .66, '#dcd5ff', .3], [4.8, 1.8, 2.7, .7, '#ffd3de', -.35], [-6.6, 3.4, 1.7, .6, '#ffe2b8', .4], [6.9, 3.2, 1.6, .56, '#dcd5ff', -.4], [-3.2, 4.6, 1, .42, '#ffd3de', .2], [3.6, 4.9, .95, .4, '#ffe2b8', -.2]]) { const d = daisy(h, r, c, a); d.position.set(x, hill(x, z) - .05, z); field.add(d); sway.push([d, rnd() * 6]); }
    for (const a of [[-5.2, 4.1, -13, 1.35], [5.4, 3.6, -14, 1.5], [-11, 7.5, -20, 1.9], [12, 8.2, -22, 2.1], [1.2, 3.2, -20, 1.8], [-17, 4.4, -22, 2.2], [18, 4, -22, 2.3]]) { const c = cloud(...a); field.add(c); drift.push(c); }
  }
  const stairs = () => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const h = .2 * (i + 1), z = .5 - i * .28; g.add(box(.8, h, .3, M.cream, 0, h / 2, z, .04), box(.86, .06, .32, M.pink, 0, h + .01, z + .01, .028)); } g.add(mesh(solid(archPath(new THREE.Shape(), .56, .82, .27), .08, .03), M.cream, 0, .82, -.42), mesh(solid(archPath(new THREE.Shape(), .4, .7, .19), .05, .02), M.peach, 0, .82, -.33)); g.rotation.y = .5; return g; };
  const smallMoon = () => { const g = new THREE.Group(); g.add(ball(.66, M.moon, 0, .72, 0)); for (const [len, a] of [[.36, 0], [.24, Math.PI * 4 / 3]]) { const h = mesh(new THREE.CapsuleGeometry(.035, len, 4, 10), M.ink, Math.sin(a) * len / 2, .72 + Math.cos(a) * len / 2, .67); h.rotation.z = -a; g.add(h); } return g; };
  const present = () => { const g = new THREE.Group(); g.add(box(.8, .62, .8, M.lilac, 0, .32, 0), box(.9, .2, .9, M.pink, 0, .7, 0), box(.16, .84, .92, M.cream, 0, .4, .01, .02)); for (const s of [-1, 1]) { const b = mesh(new THREE.TorusGeometry(.16, .055, 12, 28), M.cream, s * .17, .93, 0); b.rotation.z = s * .5; g.add(b); } g.rotation.y = .5; return g; };
  const smallMirrors = () => { const g = new THREE.Group(); for (const s of [-1, 1]) { const a = ball(.4, M.cream, s * .42, .66, 0), b = ball(.4, M.sky, s * .42, .66, .035); a.scale.set(.86, 1.4, .16); b.scale.set(.7, 1.2, .14); a.rotation.y = b.rotation.y = -s * .25; g.add(a, b); } return g; };
  function isle(near, wide, y, z, s, item) {
    const g = new THREE.Group(), rock = new THREE.LatheGeometry([[0, -1.15], [.16, -1.02], [.3, -.72], [.56, -.5], [.72, -.24], [.95, -.06], [1, 0]].map(p => new THREE.Vector2(...p)), 30), p = rock.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .07 * Math.sin(a * 5 + p.getY(i) * 6); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } rock.computeVertexNormals();
    const top = ball(1.07, M.mint, 0, 0, 0); top.scale.y = .2; item.position.y = .18; g.add(mesh(rock, M.rock), top, item); g.scale.setScalar(s); g.traverse(m => { m.castShadow = false; }); field.add(g); isles.push({ g, near, wide, y, z, p: rnd() * 6 });
  }
  isle(-2.5, -5.4, 5.5, -5, .92, stairs()); isle(2.55, 5.2, 6, -6, .9, smallMoon()); isle(-3.3, -9.2, 3.5, -9, .8, present()); isle(3.4, 9.4, 3.9, -10, .8, smallMirrors());

  const door = new THREE.Group(); door.position.y = Y0 + .12; door.userData.pick = ['door', 0]; field.add(door);
  const hinge = new THREE.Group(); hinge.position.set(-.86, 0, .1); door.add(hinge);
  const plate = label(guest, 1.16, .3); plate.position.set(.78, 1.51, .23);
  {
    const f = new THREE.Shape(), W = 2.28, H = 3.42, R = 1.02, w = 1.74, h = 3.14, r = .78;
    f.moveTo(-W / 2, 0); f.lineTo(-W / 2, H - R); f.absarc(-W / 2 + R, H - R, R, Math.PI, Math.PI / 2, true); f.absarc(W / 2 - R, H - R, R, Math.PI / 2, 0, true); f.lineTo(W / 2, 0);
    f.lineTo(w / 2, 0); f.lineTo(w / 2, h - r); f.absarc(w / 2 - r, h - r, r, 0, Math.PI / 2, false); f.absarc(-w / 2 + r, h - r, r, Math.PI / 2, Math.PI, false); f.lineTo(-w / 2, 0);
    door.add(mesh(solid(f, .42, .09), M.cream, 0, 0, -.22), box(2.7, .2, 1.1, M.cream, 0, -.06, .16, .09));
    const c = paper(64, 128), x = c.getContext('2d'), gr = x.createRadialGradient(32, 74, 4, 32, 70, 80); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.5, '#fff3bf'); gr.addColorStop(1, '#ffd2bd'); x.fillStyle = gr; x.fillRect(0, 0, 64, 128);
    const vg = new THREE.ShapeGeometry(archPath(new THREE.Shape(), 1.8, 3.18, .8), 24), uv = vg.attributes.uv, vp = vg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, vp.getX(i) / 1.8 + .5, vp.getY(i) / 3.18);
    const glow = new THREE.Mesh(vg, new THREE.MeshBasicMaterial({ map: texture(c), fog: false })); glow.position.z = -.06; door.add(glow);
    hinge.add(mesh(solid(archPath(new THREE.Shape(), 1.68, 3.08, .75), .1, .04), M.peach, .84, .03, 0));
    for (const [h2, r2, y] of [[1.06, .54, 1.78], [.98, .1, .26]]) {
      const s = archPath(new THREE.Shape(), 1.22, h2, r2); s.holes.push(archPath(new THREE.Path(), 1.05, h2 - .17, Math.max(.02, r2 - .085), .085));
      hinge.add(mesh(solid(s, .03, .03), M.peach, .84, y, .13), mesh(new THREE.ShapeGeometry(archPath(new THREE.Shape(), 1.12, h2 - .1, Math.max(.02, r2 - .05), .05), 20), M.peachDeep, .84, y, .152, false));
    }
    hinge.add(ball(.09, M.gold, 1.5, 1.36, .27), mesh(new THREE.CylinderGeometry(.045, .07, .12, 20).rotateX(Math.PI / 2), M.gold, 1.5, 1.36, .19), box(1.16, .3, .07, M.cream, .78, 1.51, .19, .034), plate);
  }
  const morning = new THREE.Group(); morning.visible = false; field.add(morning); // hanya di penutup
  { const s = ball(2.1, new THREE.MeshBasicMaterial({ color: '#fff0b0', fog: false }), 3.6, 5.6, -12, false), a = peg(M.pink, .27), b = peg(M.sky, .29); a.position.set(.36, hill(.3, 1.9) + .2, 1.9); b.position.set(-.36, hill(-.3, 1.9) + .2, 1.9); morning.add(s, a, b); }

  /* ================= Diorama ruang ================= */
  const plot = new THREE.Group(), land = new THREE.Group(), sky = new THREE.Group(); scene.add(plot); plot.add(land, sky); // land = pulau yang datang dan pergi, sky = awan yang tinggal
  const dome = (x, z) => -.5 + .5 * Math.max(0, 1 - (x / 3) ** 2 - (z / 2.45) ** 2) ** .3;
  const mound = new THREE.Group(); land.add(mound);
  {
    const turf = Array.from({ length: 25 }, (_, i) => { const r = Math.cos(i / 24 * Math.PI / 2); return new THREE.Vector2(i === 24 ? 0 : r, -.5 + .5 * Math.max(0, 1 - r * r) ** .3); });
    const top = mesh(new THREE.LatheGeometry([new THREE.Vector2(.9, -.68), new THREE.Vector2(.98, -.6), ...turf], 56), M.mint, 0, 0, 0, false); top.scale.set(3, 1, 2.45);
    const rock = new THREE.LatheGeometry([[0, -1.15], [.16, -1.02], [.3, -.72], [.56, -.5], [.72, -.24], [.93, -.06], [.95, 0]].map(p => new THREE.Vector2(...p)), 40), p = rock.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .06 * Math.sin(a * 5 + p.getY(i) * 6); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } rock.computeVertexNormals();
    const under = mesh(rock, M.rock, 0, -.56, 0, false); under.scale.set(3, 1.5, 2.45); mound.add(top, under);
  }
  {
    for (const a of [[-3.9, 2.9, -6, .8], [4.2, 1.9, -7, .95], [-5.2, -1.7, -6, .8], [4.4, -2.5, -5, .7], [-9.5, 1.2, -9, 1.2], [10, 3.6, -10, 1.3]]) { const c = cloud(...a); c.receiveShadow = false; sky.add(c); drift.push(c); } } // tanpa bayangan pulau
  const lawn = grass(phone ? 1800 : 3000, () => { const a = rnd() * 6.283, r = Math.sqrt(.1 + rnd() * .84), x = Math.cos(a) * r * 3, z = Math.sin(a) * r * 2.45; return [x, z]; }, dome, .12, .24); land.add(lawn);
  const garden = new THREE.Group(); land.add(garden);
  for (const [x, z, h, r, c, a] of [[-2.5, .5, .85, .3, '#ffd3de', .3], [2.55, .35, 1.05, .32, '#ffe2b8', -.3], [2, 1.35, .48, .22, '#dcd5ff', -.2], [-1.9, 1.45, .42, .2, '#ffe2b8', .2]]) { const d = daisy(h, r, c, a); d.position.set(x, dome(x, z) - .03, z); garden.add(d); sway.push([d, rnd() * 6]); }

  const rooms = {}, room = (id, frame, build) => { const g = new THREE.Group(); g.visible = false; land.add(g); rooms[id] = { g, frame, tick: build(g) || (() => {}) }; };
  const near = (a, b, dt, k = 6) => a + (b - a) * (calm ? 1 : 1 - Math.exp(-dt * k));

  room('mempelai', portraits ? { w: 5.8, h: 4.2, y: .85, e: .1, low: true } : { w: 6.3, h: 5, y: .72, e: .1 }, g => {
    if (portraits) { // foto besar ada di HTML, jadi pulaunya cukup berisi pasangan di depan pintunya
      const gate = new THREE.Group(); gate.position.set(0, -.04, -.75); gate.add(mesh(solid(archPath(new THREE.Shape(), 1.9, 2.75, .92), .2, .08), M.cream), mesh(solid(archPath(new THREE.Shape(), 1.45, 2.48, .7), .1, .04), M.peach, 0, 0, .17), ball(.09, M.gold, .5, 1.15, .4)); g.add(gate);
      const pair = [peg(M.sky, .43), peg(M.pink, .4)]; pair.forEach((p, i) => { p.position.set(i ? .56 : -.56, -.03, .55); g.add(p); });
      return () => pair.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.3 + i * 1.1) * .05; });
    }
    names.forEach((name, i) => {
      const s = i ? 1 : -1, m = new THREE.Group(); m.position.set(s * 1.2, 1.62, 0); m.rotation.y = -s * .2; m.rotation.z = -s * .05;
      const ring = new THREE.Shape(); ring.absellipse(0, 0, 1.0, 1.38, 0, Math.PI * 2); const hole = new THREE.Path(); hole.absellipse(0, 0, .82, 1.18, 0, Math.PI * 2, true); ring.holes.push(hole); m.add(mesh(solid(ring, .12, .07, 48), M.cream, 0, 0, -.06));
      const c = paper(410, 590), x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 160, 590); gr.addColorStop(0, '#a9d8f2'); gr.addColorStop(.55, '#dcf0f6'); gr.addColorStop(1, '#ffe3d3'); x.fillStyle = gr; x.fillRect(0, 0, 410, 590);
      x.fillStyle = 'rgba(255,255,255,.75)'; for (const [a, b, r] of [[60, 470, 70], [150, 500, 84], [260, 480, 76], [350, 505, 80], [205, 560, 120]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
      x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 270px "Fredoka", sans-serif'; x.fillText((name || '?')[0].toUpperCase(), 205, 290);
      x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.moveTo(250, 0); x.lineTo(330, 0); x.lineTo(110, 590); x.lineTo(30, 590); x.fill();
      const oval = new THREE.CircleGeometry(1, 56); oval.scale(.86, 1.22, 1); const glass = new THREE.Mesh(oval, new THREE.MeshBasicMaterial({ map: texture(c), fog: false })); glass.position.z = .0; m.add(glass); g.add(m); m.userData.y = 1.62;
    });
    return () => g.children.forEach((m, i) => { m.position.y = m.userData.y + Math.sin(t * .9 + i * 1.7) * .06; });
  });

  if (portraits) rooms.mempelai.wide = { w: 6.3, h: 5.4, y: .55, e: .1 }; // desktop: pulau penuh

  let clock = [8, 0];
  room('acara', { w: 6.3, h: 5.2, y: .78, e: .08 }, g => {
    const m = new THREE.Group(); m.position.y = 1.75; g.add(m); const face = ball(1.42, M.moon, 0, 0, 0); face.scale.z = .42; m.add(face);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r = 1.12; m.add(ball(i % 3 ? .04 : .075, M.peachDeep, Math.sin(a) * r, Math.cos(a) * r, .38, false)); }
    const hand = (len, w) => { const h = new THREE.Group(), k = mesh(new THREE.CapsuleGeometry(w, len, 4, 12), M.ink, 0, len / 2, 0); h.add(k); h.position.z = .64; m.add(h); return h; };
    const long = hand(.82, .042), short = hand(.5, .055); m.add(ball(.1, M.ink, 0, 0, .64));
    const stars = [[-2.1, 2.7, -.6, .13], [2.05, 2.9, -.8, .15], [2.35, 1.5, -.4, .09], [-2.3, 1.4, -.3, .1]].map(([x, y, z, r]) => { const s = mesh(new THREE.OctahedronGeometry(r, 0), M.butter, x, y, z, false); g.add(s); return s; });
    let H = 0, N = 0; // jarum selalu berputar maju ke jam yang dipilih
    return dt => { const h = (clock[0] % 12 + clock[1] / 60) / 12, n = clock[1] / 60 + clock[0]; H = near(H, h, dt, 3); N = near(N, n, dt, 3); short.rotation.z = -H * Math.PI * 2; long.rotation.z = -N * Math.PI * 2; m.rotation.y = Math.sin(t * .5) * .12; m.position.y = 1.75 + Math.sin(t * .7) * .05; stars.forEach((s, i) => { s.rotation.y = t + i; }); };
  });

  let step = 0;
  room('cerita', { w: 6, h: 4.4, y: 1.25, e: .12, bare: true }, g => {
    const n = Math.min(6, Math.max(1, steps.length)), w = Math.min(1.05, 4.4 / n), rise = n > 1 ? Math.min(.46, 1.5 / (n - 1)) : 0, spots = [], blocks = [];
    for (let i = 0; i < n; i++) {
      const h = .72 + i * rise, x = (i - (n - 1) / 2) * w; const b = box(w - .02, h, 1.15, M.cream, x, h / 2, 0, .05), top = box(w + .04, .11, 1.25, M.pink, x, h + .03, .01, .05); b.userData.pick = top.userData.pick = ['step', i]; g.add(b, top); blocks.push(top);
      const l = label(steps[i] || String(i + 1), w * .8, .26); l.position.set(x, h - .3, .585); g.add(l); spots.push([x, h + .085]);
    }
    const [dx, dy] = spots[n - 1], a = new THREE.Group(); a.position.set(dx, dy, -.42); a.add(mesh(solid(archPath(new THREE.Shape(), .72, 1.08, .35), .1, .04), M.cream), mesh(solid(archPath(new THREE.Shape(), .52, .94, .25), .06, .02), M.peach, 0, 0, .1)); g.add(a);
    const [nadia, raka] = [peg(M.pink, .13), peg(M.sky, .14)]; g.add(nadia, raka); const at = [spots[0][0], spots[0][1]];
    for (const c of [[-2.3, -.05, .9, .62], [-.5, -.18, 1.25, .66], [1.4, -.12, 1.1, .7], [2.9, .1, .3, .6]]) g.add(cloud(...c));
    return dt => { const i = Math.min(n - 1, step), [x, y] = spots[i]; const left = Math.abs(x - at[0]); at[0] = near(at[0], x, dt, 5); at[1] = near(at[1], y, dt, 8); const hop = Math.min(.45, left * .7) * Math.abs(Math.sin(left * 5)); const tight = Math.min(.17, w * .2);
      nadia.position.set(at[0] + tight, at[1] + hop, .22); raka.position.set(at[0] - tight, at[1] + hop * .8, .22); blocks.forEach((b, k) => { b.material = k === i ? M.peach : M.pink; }); };
  });

  room('galeri', { w: 6.3, h: 4.4, y: 0, e: .5 }, g => {
    const rim = mesh(new THREE.CylinderGeometry(1, 1.04, .1, 64), M.stone, 0, .02, .1), water = mesh(new THREE.CylinderGeometry(1, 1, .1, 64), M.water, 0, .06, .1); rim.scale.set(2.62, 1, 1.84); water.scale.set(2.45, 1, 1.68); g.add(rim, water);
    const spots = [[-1.35, .1, .62], [.05, .62, .7], [1.4, .15, .62], [-.45, -.75, .5], [.85, -.8, .46]], pads = [];
    gallery.slice(0, 5).forEach((url, i) => {
      const [x, z, r] = spots[i], p = new THREE.Group(); p.position.set(x, .16, z); const pad = mesh(new THREE.CylinderGeometry(r, r * .96, .07, 40), M.leaf); const top = new THREE.Mesh(new THREE.CircleGeometry(r * .9, 40), new THREE.MeshBasicMaterial({ color: '#fff6e8' })); top.rotation.x = -Math.PI / 2; top.position.y = .04; p.add(pad, top); p.rotation.x = .3; p.position.y = .22; p.userData.pick = ['photo', i]; g.add(p); pads.push(p);
      photo(url, 256, 256).then(tex => { if (tex) { top.material.map = tex; top.material.color.set('#ffffff'); top.material.needsUpdate = true; wake(); } });
    });
    for (const [x, z, h] of [[-2.5, -.8, 1.3], [-2.3, -1.05, 1.6], [-2.05, -1.2, 1.15], [2.35, -.95, 1.4], [2.6, -.7, 1.1]]) { const s = mesh(new THREE.CapsuleGeometry(.03, h, 4, 8), M.stem, x, h / 2, z), c = mesh(new THREE.CapsuleGeometry(.08, .26, 6, 12), M.peachDeep, x, h, z); g.add(s, c); }
    return () => pads.forEach((p, i) => { p.position.y = .22 + Math.sin(t * 1.1 + i * 1.3) * .025; p.rotation.z = Math.sin(t * .8 + i) * .05; });
  });

  let call = 'ring';
  room('kehadiran', { w: 6.3, h: 4.8, y: .55, e: .16 }, g => {
    const s = new THREE.Shape(); s.moveTo(-1.3, 0); s.lineTo(1.3, 0); s.lineTo(.8, 1.35); s.lineTo(-.8, 1.35); const body = new THREE.Group(); body.position.y = .04; body.add(mesh(solid(s, .9, .16), M.peach, 0, 0, -.45)); g.add(body);
    body.add(mesh(new THREE.CylinderGeometry(.5, .54, .12, 48).rotateX(Math.PI / 2), M.cream, 0, .66, .64)); for (let i = 0; i < 10; i++) { const a = i * .56 - 2.2; body.add(mesh(new THREE.CylinderGeometry(.068, .068, .03, 18).rotateX(Math.PI / 2), M.peachDeep, Math.cos(a) * .35, .66 + Math.sin(a) * .35, .71, false)); } body.add(ball(.13, M.butter, 0, .66, .68));
    for (const x of [-.48, .48]) body.add(box(.2, .3, .5, M.cream, x, 1.48, 0, .08));
    const h = new THREE.Group(); g.add(h); h.add(mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-1.08, 0, 0), new THREE.Vector3(0, .52, 0), new THREE.Vector3(1.08, 0, 0)), 30, .19, 18), M.pink)); for (const x of [-1.1, 1.1]) { const e = mesh(new THREE.CapsuleGeometry(.3, .16, 8, 24), M.pink, x, -.14, 0); h.add(e); }
    const cord = []; for (let i = 0; i <= 120; i++) { const k = i / 120, a = k * Math.PI * 22; cord.push(new THREE.Vector3(-1.22 - Math.sin(k * Math.PI) * .75 + Math.cos(a) * .075, 1.35 - k * 1.2 + Math.sin(a) * .03, .1 + Math.sin(a) * .075)); } const coil = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cord), 360, .028, 6), M.cream); g.add(coil);
    g.userData.pick = ['phone', 0]; let up = 0;
    return dt => { up = near(up, call === 'up' ? 1 : 0, dt, 5); const ring = call === 'ring' && !calm && t % 2.6 < 1.1 ? Math.sin(t * 46) : 0; h.position.set(up * .1, 1.66 + up * .62, up * .3); h.rotation.set(0, up * .2, ring * .035 + up * .22); body.rotation.z = ring * .012; };
  });

  const bubbles = [];
  const film = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uA: { value: 1 } },
    vertexShader: 'varying vec3 vN;varying vec3 vV;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'uniform float uA;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-abs(dot(vN,vV)),1.6);vec3 c=mix(vec3(.80,.93,1.),mix(vec3(1.,.72,.82),vec3(.74,.68,1.),vN.y*.5+.5),f);float s=smoothstep(.965,.985,dot(vN,normalize(vec3(-.45,.6,.66))));gl_FragColor=vec4(mix(c,vec3(1.),s),(.26+f*.7+s)*uA);\n#include <colorspace_fragment>\n}' });
  const SPOTS = [[-1.5, 2.15, .3, .62], [.1, 2.75, 0, .54], [1.55, 2.1, .2, .6], [-.35, 1.45, .7, .5], [2.35, 3, -.6, .38], [-2.4, 3, -.5, .4], [.95, 1.2, .9, .36], [-2.35, 1.2, .1, .38], [2.5, 1.2, 0, .36], [-1, 3.25, -.7, .34], [1.25, 3.3, -.8, .32], [-1.3, .95, 1.1, .28]];
  let holder;
  room('ucapan', { w: 6.3, h: 5.2, y: .95, e: .06 }, g => {
    holder = g; const jar = mesh(new THREE.CylinderGeometry(.34, .38, .62, 32), M.pink, .2, .34, -.4), cap = mesh(new THREE.CylinderGeometry(.24, .24, .16, 28), M.cream, .2, .72, -.4), wand = mesh(new THREE.TorusGeometry(.2, .035, 12, 30), M.butter, .2, 1.25, -.4), rod = mesh(new THREE.CapsuleGeometry(.025, .3, 4, 8), M.butter, .2, .92, -.4); g.add(jar, cap, wand, rod);
    return dt => bubbles.forEach((b, i) => { const [x, y, z] = SPOTS[i]; b.g.position.set(x + Math.sin(t * .5 + i * 2) * .07, y + Math.sin(t * .8 + i) * .09, z);
      if (b.pop >= 0) { b.pop += calm ? .2 : dt; const k = Math.min(1, b.pop / .28); b.g.scale.setScalar(1 + k * .4); b.m.uniforms.uA.value = 1 - k; b.l.material.opacity = 1 - k; if (b.pop > 3.2) { b.pop = -1; b.grow = 0; } }
      else { b.grow = Math.min(1, b.grow + (calm ? 1 : dt * 1.4)); const s = 1 - (1 - b.grow) ** 3; b.g.scale.setScalar(Math.max(.001, s)); b.m.uniforms.uA.value = 1; b.l.material.opacity = 1; } });
  });
  function setWishes(list) {
    bubbles.splice(0).forEach(b => { holder.remove(b.g); b.g.traverse(m => { m.geometry?.dispose(); m.material?.map?.dispose(); m.material?.dispose(); }); });
    list.slice(0, phone ? 7 : 12).forEach((name, i) => { const r = SPOTS[i][3] * (phone ? 1.32 : 1.1), g = new THREE.Group(), m = film.clone(), s = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), m), l = label(name, r * 1.5, r * .5); l.position.z = r * .3; l.renderOrder = 2; s.renderOrder = 1; g.add(s, l); g.userData.pick = ['wish', i]; holder.add(g); bubbles.push({ g, m, l, pop: -1, grow: 0 }); }); wake();
  }

  let playing = false;
  room('hadiah', { w: 6.3, h: 5, y: .7, e: .22 }, g => {
    g.rotation.y = -.22; g.add(box(2.7, 1.05, 1.75, M.peach, 0, .56, 0, .12), box(2.82, .16, 1.87, M.cream, 0, 1.08, 0, .07), box(2.45, .06, 1.5, M.butter, 0, 1.17, 0, .02)); g.add(ball(.14, M.gold, 0, .6, .88));
    const lid = new THREE.Group(); lid.position.set(0, 1.16, -.9); lid.add(box(2.7, .18, 1.75, M.peach, 0, .02, .87, .08), box(2.35, .05, 1.42, M.pink, 0, -.09, .87, .02)); g.add(lid);
    const table = new THREE.Group(); table.position.set(0, 1.2, .1); g.add(table); table.add(mesh(new THREE.CylinderGeometry(.62, .66, .12, 44), M.cream, 0, .06, 0)); const a = peg(M.pink, .19), b = peg(M.sky, .2); a.position.set(.23, .12, 0); b.position.set(-.23, .12, 0); table.add(a, b);
    const crank = new THREE.Group(); crank.position.set(1.42, .6, 0); crank.add(mesh(new THREE.CylinderGeometry(.06, .06, .3, 16).rotateZ(Math.PI / 2), M.cream), box(.1, .5, .1, M.cream, .16, .2, 0, .04), ball(.13, M.pink, .3, .44, 0)); g.add(crank); crank.userData.pick = ['music', 0];
    let open = 0; return { enter() { open = calm ? 1 : 0; }, tick(dt) { open = near(open, 1, dt, 2.4); lid.rotation.x = -1.85 * open; const v = playing ? 1.4 : .35; table.rotation.y += calm ? 0 : dt * v; crank.rotation.x -= calm ? 0 : dt * v * 1.6; } };
  });

  /* ================= Kamera dan waktu ================= */
  let inset = [0, 0], glide = null, mode = 'front', view = 'front', dirty = true, W = 1, H = 1, last = 0, slow = 0, tx = 0, ty = 0, cx = 0, cy = 0, fly = null, awake = true;
  const wake = () => { dirty = true; };
  const pos = new THREE.Vector3(), look = new THREE.Vector3(), from = new THREE.Vector3(), fromLook = new THREE.Vector3(0, Y0 + 2.55, 0), inside = new THREE.Vector3(0, Y0 + 1.62, .35), insideLook = new THREE.Vector3(0, Y0 + 1.62, -4);
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  function frontView() {
    const a = W / H, spread = THREE.MathUtils.clamp((a - .5) / 1.1, 0, 1);
    from.set(0, Y0 + 3, a < .5 ? 16.4 * Math.max(1, .46 / a) : 15.4);
    isles.forEach(i => i.g.position.set(THREE.MathUtils.lerp(i.near, i.wide, spread), i.y, i.z)); isles[2].g.visible = spread > .1;
  }
  function resize() {
    W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; const size = [W, H, ratio].join(); if (size !== resize.was) { resize.was = size; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); } camera.aspect = W / H;
    const desk = matchMedia('(min-width: 1024px)').matches; inset = desk ? [H * .14, H * .13] : [134, mode === 'plot' && rooms[view].frame.low ? H * .27 : H * .03]; // tempat judul di atas pulau
    if (mode === 'plot') camera.setViewOffset(W, H, 0, (inset[1] - inset[0]) / 2, W, H); else if (view === 'bangun') camera.setViewOffset(W, H, 0, desk ? H * .04 : -H * .1, W, H); else camera.clearViewOffset();
    camera.updateProjectionMatrix(); frontView(); renderer.shadowMap.needsUpdate = true; dirty = true;
  }
  function place(dt) {
    cx = near(cx, tx, dt, 4); cy = near(cy, ty, dt, 4); const live = calm ? 0 : 1;
    if (mode === 'field') {
      if (view === 'bangun') { const d = Math.max(9.2, 6.2 / (camera.aspect * .69)); pos.set(1.5 + cx * .8, Y0 + 2.5 - cy * .3, d); look.set(.35, Y0 + 1.75, 0); }
      else { const f = fly ? ease((fly.k - .2) / .76) : 0, s = live * (1 - f); pos.lerpVectors(from, inside, f); pos.x += (cx * 2.1 + Math.sin(t * .35) * .35) * s; pos.y -= cy * .55 * s; look.lerpVectors(fromLook, insideLook, f); }
    } else {
      const f = innerWidth > 1023 && rooms[view].wide || rooms[view].frame, tan = Math.tan(camera.fov * Math.PI / 360), d = Math.max(f.h / 2 / tan * H / (H - inset[0] - inset[1]), f.w / 2 / tan / camera.aspect) + .6, a = cx * .16 * live + Math.sin(t * .3) * .03 * live, e = f.e + .05 - cy * .05 * live;
      reach = d * tan * camera.aspect + 3.8; pos.set(Math.sin(a) * d, f.y + Math.sin(e) * d, Math.cos(a) * Math.cos(e) * d); look.set(0, f.y, 0);
    }
    camera.position.copy(pos); camera.lookAt(look);
  }
  function frame(now) {
    requestAnimationFrame(frame);
    const raw = (now - last) / 1000 || 0, dt = Math.min(.05, raw); last = now;
    if (document.hidden || !awake || (calm && !dirty && !fly && !glide)) return; dirty = false; if (!calm) t += dt;
    if (raw < .2 && t > 1 && (slow = raw > .026 ? slow + 1 : Math.max(0, slow - 1)) > 45 && ratio > 1) { slow = 0; ratio = Math.max(1, ratio * .8); resize(); } // perangkat lambat: turunkan resolusi, bukan isi
    if (fly) { fly.k = calm ? 1 : Math.min(1, fly.k + Math.min(.12, raw) / fly.time); hinge.rotation.y = -1.95 * ease(fly.k / .42); }
    if (glide) { // pulau lama hanyut keluar, pulau berikutnya masuk dari arah sebaliknya
      glide.k = Math.min(1, glide.k + Math.min(.05, raw) / glide.time); if (glide.k >= .5 && !glide.swapped) { glide.swapped = true; set(glide.id); glide.swap(); }
      const u = glide.k * 2, off = u < 1 ? -(u * u) : (2 - u) ** 2; land.position.set(off * glide.dir * reach, -Math.abs(off) * .5, 0); land.rotation.z = -off * glide.dir * .1; sky.position.x = -glide.dir * Math.sin(glide.k * Math.PI) * .9;
      if (glide.k >= 1) { const { done } = glide; glide = null; done(); }
    } else land.position.y = calm ? 0 : Math.sin(t * .8) * .05;
    wind.value = t; sway.forEach(([g, p]) => { g.rotation.z = Math.sin(t * .9 + p) * .035; }); drift.forEach(c => { c.position.x = c.userData.x + Math.sin(t * .09 + c.userData.p) * (mode === 'field' ? .9 : .3); });
    if (mode === 'field') isles.forEach(i => { i.g.position.y = i.y + Math.sin(t * .7 + i.p) * .14; i.g.rotation.y = Math.sin(t * .3 + i.p) * .22; });
    else { const r = rooms[view].tick; (r.tick || r)(dt); }
    if (fly || mode === 'plot') renderer.shadowMap.needsUpdate = true;
    place(dt); renderer.render(scene, camera);
    if (fly && fly.k >= 1) { const done = fly.done; fly = null; done(); }
  }
  function set(id) {
    view = id; mode = id === 'front' || id === 'bangun' ? 'field' : 'plot'; field.visible = mode === 'field'; plot.visible = !field.visible; morning.visible = id === 'bangun'; isles.forEach(i => { i.g.visible = id !== 'bangun'; });
    hinge.rotation.y = id === 'bangun' ? -1.95 : 0; for (const k in rooms) rooms[k].g.visible = k === id;
    if (mode === 'plot') { const f = rooms[id].frame; mound.visible = lawn.visible = !f.bare; garden.visible = !f.bare; rooms[id].tick.enter?.(); }
    shadowSpan(mode === 'field' ? 11 : 4.6); resize();
  }
  addEventListener('resize', resize);
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; wake(); }, { passive: true });
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') tx = ty = 0; });
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let down = [0, 0];
  function hit(e) {
    const r = canvas.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(pt, camera);
    for (const h of ray.intersectObjects(mode === 'field' ? [door] : [rooms[view].g], true)) { let o = h.object; while (o && !o.userData.pick) o = o.parent; if (o) return o.userData.pick; } return null;
  }
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('click', e => { if (fly || glide || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10) return; const p = hit(e); if (p) onPick(...p); });
  canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !fly) canvas.style.cursor = hit(e) ? 'pointer' : ''; });
  canvas.addEventListener('webglcontextlost', () => onPick('lost'));

  set('front'); await renderer.compileAsync(scene, camera); requestAnimationFrame(frame);
  return {
    show: set, resize,
    open(time) { return new Promise(done => { fly = { k: 0, time, done }; }); }, // pintu hanya dibuka sekali, dari depan
    glide(id, dir, time, swap) { if (mode !== 'plot' || id === 'bangun') return null; return new Promise(done => { glide = { id, dir, time, swap, done, k: 0 }; }); },
    skip() { if (fly) fly.k = 1; },
    front() { set('front'); },
    awake(on) { awake = on; if (on) wake(); },
    clock(h, m) { clock = [h, m]; wake(); }, step(i) { step = i; wake(); }, call(s) { call = s; wake(); }, wishes: setWishes,
    pop(i) { if (bubbles[i] && bubbles[i].pop < 0) bubbles[i].pop = 0; wake(); }, music(on) { playing = on; }, info: renderer.info
  };
}
