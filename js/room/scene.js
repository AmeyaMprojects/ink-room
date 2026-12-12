// Builds the drawn room: shell, furniture, CRT, shelf of cartridges, cut-outs. No render loop here.
import * as THREE from 'three';
import { SPRITES } from '../sprites.js';
import { timeOfDay } from '../time.js';
import { PHOTOS } from '../projects.js';

export const INK = 0x1c1a17;
const ramp = new THREE.DataTexture(new Uint8Array([110,110,110,255, 200,200,200,255, 255,255,255,255]), 3, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
const toon = (color, map) => new THREE.MeshToonMaterial(map ? { color, gradientMap: ramp, map } : { color, gradientMap: ramp });
const inkMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
export const outlines = []; // hull meshes, jittered for the "boil"

function inked(geo, mat, t = .03) {
  const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true;
  geo.computeBoundingSphere();
  const o = new THREE.Mesh(geo, inkMat); const s = 1 + t / geo.boundingSphere.radius; o.scale.setScalar(s);
  o.userData.base = s; outlines.push(o); m.add(o); return m;
}
const box = (w, h, d, c, map) => inked(new THREE.BoxGeometry(w, h, d), toon(c, map));
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// seeded random so the room looks the same every visit
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Never rejects or hangs: a sprite that fails to decode (or takes over 10s) becomes a blank cut-out, not a stuck loader.
const loadImg = src => new Promise(ok => { const i = new Image(); const t = setTimeout(() => ok(null), 10000);
  i.onload = () => { clearTimeout(t); ok(i); }; i.onerror = () => { clearTimeout(t); ok(null); }; i.src = src; });
async function cutout(name, height) {
  const s = SPRITES[name], img = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.svg));
  const k = 1.5, cw = Math.round(s.w * k), ch = Math.round(s.h * k);
  const tex = canvasTex(cw, ch, g => { if (img) g.drawImage(img, 0, 0, cw, ch); if (s.post) { g.save(); g.scale(k, k); s.post(g); g.restore(); } });
  const backTex = canvasTex(cw, ch, g => { if (img) g.drawImage(img, 0, 0, cw, ch); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#e6dccb'; g.fillRect(0, 0, cw, ch); });
  const geo = new THREE.PlaneGeometry(height * cw / ch, height); geo.translate(0, height / 2, 0);
  const front = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ map: tex, gradientMap: ramp, alphaTest: .5 }));
  front.castShadow = true; front.receiveShadow = true;
  front.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: .5 });
  const back = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ map: backTex, gradientMap: ramp, alphaTest: .5, side: THREE.BackSide }));
  back.position.z = -.015;
  const g = new THREE.Group(); g.add(back, front);
  g.userData = { sway: 0, swayV: 0 };
  return g;
}

export async function buildRoom(scene, PROJECTS, progress = () => {}) {
  const lights = {};
  lights.hemi = new THREE.HemisphereLight(0xffffff, 0xcbb894, 1.7); scene.add(lights.hemi);
  lights.sun = new THREE.DirectionalLight(0xffffff, 2.2); lights.sun.castShadow = true;
  lights.sun.shadow.mapSize.set(1024, 1024); Object.assign(lights.sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  lights.sun.shadow.bias = -.0008; lights.sun.shadow.radius = 3; scene.add(lights.sun);

  // shell
  const wallTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#efe6d3'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(28,26,23,.08)'; g.lineWidth = 1;
    for (let i = 0; i < 120; i++) { const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 9, y - 9); g.stroke(); } });
  wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping; wallTex.repeat.set(5, 5);
  const floorTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9c6a4'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(28,26,23,.35)'; g.lineWidth = 2;
    for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 1); g.stroke(); for (let x = (y / 32 % 2) * 45; x < w; x += 90) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } } });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(3, 3);
  const floor = box(10, .2, 9, 0xffffff, floorTex); floor.position.set(0, -.1, 0); scene.add(floor);
  const WX = .35, WY = 4.25, WW = 2.0, WH = 1.5;
  const wallPiece = (x0, x1, y0, y1) => { const m = inked(new THREE.BoxGeometry(x1 - x0, y1 - y0, .2), toon(0xffffff, wallTex), .02); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, -4.6); scene.add(m); };
  wallPiece(-5, WX - WW / 2, 0, 6); wallPiece(WX + WW / 2, 5, 0, 6); wallPiece(WX - WW / 2, WX + WW / 2, 0, WY - WH / 2); wallPiece(WX - WW / 2, WX + WW / 2, WY + WH / 2, 6);
  const left = box(.2, 6, 9, 0xffffff, wallTex); left.position.set(-5, 3, 0); scene.add(left);

  const skyCv = document.createElement('canvas'); skyCv.width = 256; skyCv.height = 192;
  const skyTex = new THREE.CanvasTexture(skyCv); skyTex.colorSpace = THREE.SRGBColorSpace;
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(WW + 1, WH + 1), new THREE.MeshBasicMaterial({ map: skyTex })); sky.position.set(WX, WY, -4.9); scene.add(sky);

  const rugTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#e9a86a'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#f3ecdd'; g.lineWidth = 7; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 15, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(15, h / 2); g.lineTo(w - 15, h / 2); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 60, 0, Math.PI * 2); g.stroke();
    g.strokeRect(w / 2 - 75, h / 2, 150, 160); g.beginPath(); g.arc(w / 2, h / 2 + 160, 75, 0, Math.PI); g.stroke(); });
  const rug = inked(new THREE.CylinderGeometry(2.4, 2.4, .04, 48), [toon(0xe9a86a), toon(0xffffff, rugTex), toon(0xe9a86a)], .02); rug.position.set(.9, .02, 1.0); scene.add(rug);

  // desk
  const desk = new THREE.Group(); desk.position.set(.3, 0, -3.4); scene.add(desk);
  const top = box(4.6, .16, 1.8, 0xc98f5a); top.position.y = 1.55; desk.add(top);
  for (const [x, z] of [[-2.1, -.75], [2.1, -.75], [-2.1, .75], [2.1, .75]]) { const l = box(.14, 1.5, .14, 0x8a5a33); l.position.set(x, .75, z); desk.add(l); }

  // CRT
  const crt = new THREE.Group(); crt.position.set(.35, 1.63, -3.45); scene.add(crt);
  const body = box(1.9, 1.5, 1.5, 0xe9e1cc); body.position.y = .75; crt.add(body);
  const bezel = box(1.6, 1.2, .08, 0x2b2925); bezel.position.set(0, .8, .76); crt.add(bezel);
  const foot = box(1.1, .12, .9, 0xd8cfb8); foot.position.y = -.02; crt.add(foot);
  const lip = box(.5, .18, .04, 0xcfc5ac); lip.position.set(.45, .1, .76); crt.add(lip);
  const slot = box(.36, .14, .1, INK); slot.position.set(.45, .1, .77); crt.add(slot);
  const knob = inked(new THREE.CylinderGeometry(.06, .06, .05, 16), toon(0xe8742a), .01); knob.rotation.x = Math.PI / 2; knob.position.set(-.6, .12, .77); crt.add(knob);
  crt.updateMatrixWorld();
  const screenPos = new THREE.Vector3(0, .8, .805); crt.localToWorld(screenPos);
  const slotPos = new THREE.Vector3(.45, .1, .82); crt.localToWorld(slotPos); // centre of the slot mouth

  // shelf + cartridges + zines
  const shelf = new THREE.Group(); shelf.position.set(-2.6, 3.3, -4.25); scene.add(shelf);
  shelf.add(box(3.4, .12, .7, 0xb07a47)); const p2 = box(3.4, .12, .7, 0xb07a47); p2.position.y = -1.1; shelf.add(p2);
  const carts = []; let gi = 0, ti = 0;
  for (const p of PROJECTS) {
    const gen = p.kind === 'generative';
    const label = canvasTex(192, 288, (g, w, h) => { g.fillStyle = p.color; g.fillRect(0, 0, w, h); g.fillStyle = '#f3ecdd'; g.fillRect(14, gen ? 52 : 22, w - 28, gen ? 142 : h - 44);
      g.fillStyle = '#1c1a17'; g.font = '700 48px Caveat'; g.textAlign = 'center'; const ws = p.title.split(' ');
      ws.forEach((t, i) => g.fillText(t, w / 2, (gen ? 112 : 135) + i * 45 - (ws.length - 1) * 22));
      if (gen) for (let i = 0; i < 6; i++) g.fillRect(30 + i * 24, 225, 13, 38); });
    const geo = gen ? new THREE.BoxGeometry(.5, .72, .22) : new THREE.BoxGeometry(.12, .8, .6);
    const base = toon(new THREE.Color(p.color)); const mats = [base, base, base, base, base, base];
    mats[gen ? 4 : 0] = toon(0xffffff, label);
    const m = new THREE.Mesh(geo, mats); m.castShadow = true;
    const o = new THREE.Mesh(geo, inkMat); o.scale.setScalar(1.06); o.userData.base = 1.06; outlines.push(o); m.add(o);
    if (gen) { m.position.set(-1.2 + gi * .62, .44, .08); m.rotation.z = gi % 2 ? -.04 : .05; gi++; }
    else { m.position.set(-1.25 + ti * .26, -.64, 0); m.rotation.z = -.05 * ti; ti++; }
    m.userData = { project: p, home: m.position.clone(), homeRot: m.rotation.clone(), lift: 0, flyT: null };
    shelf.add(m); carts.push(m);
  }
  const nextTex = canvasTex(256, 128, (g, w) => { g.fillStyle = '#1c1a17'; g.font = '700 56px Caveat'; g.textAlign = 'center'; g.fillText('next →?', w / 2, 80); });
  const nextM = new THREE.Mesh(new THREE.PlaneGeometry(.7, .35), new THREE.MeshBasicMaterial({ map: nextTex, transparent: true }));
  nextM.position.set(-1.2 + gi * .62 + .1, .4, .3); shelf.add(nextM);
  progress(.5);

  // cut-out cast
  const face = .62, WALL = Math.PI / 2;
  const spec = [
    ['ball', 1.0, [2.4, 0, .2], face, 'basketball', 'click: shoot'],
    ['f1', .5, [1.95, 1.63, -2.75], -.25, 'f1 car', 'click: send it'],
    ['jersey', 2.0, [-4.88, 2.3, .35], WALL, 'warriors · 30', 'never trade him'],
    ['headphones', .7, [-1.35, 1.63, -2.75], .35, 'headphones', 'click: sound on'],
    ['lamp', 1.2, [-1.75, 1.63, -3.95], .3, 'lamp', 'click: lights'],
    ['board', 1.5, [-4.88, 2.6, -1.9], WALL, 'notice board', 'about · say hi · cv'],
    ['door', 3.4, [3.7, 0, -4.47], 0, 'door', 'view all work'],
    ['plant', 1.3, [4.2, 0, -1.4], -.3, 'plant', 'still alive'],
    ['window', WH + .5, [WX, WY - WH / 2 - .25, -4.47], 0, 'window', 'click: skip ahead an hour'],
  ];
  const things = {};
  await Promise.all(spec.map(async ([name, h, pos, ry, tag, sub]) => {
    const c = await cutout(name, h); c.position.set(...pos); c.rotation.y = ry;
    Object.assign(c.userData, { name, tag, sub, home: c.position.clone() }); scene.add(c); things[name] = c;
  }));
  progress(.85);

  // polaroid wall: real prints from the photo set; click goes to the Photos tab
  const wallPhotos = PHOTOS.slice(0, 5), wallImgs = await Promise.all(wallPhotos.map(p => loadImg(p.thumb)));
  const polTex = (img, txt) => canvasTex(256, 300, (g, w, h) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h);
    const pw = w - 30, ph = h - 92; g.fillStyle = '#d9d0bd'; g.fillRect(15, 15, pw, ph);
    if (img) { const k = Math.max(pw / img.width, ph / img.height), sw = pw / k, sh = ph / k; // cover-crop into the window
      g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 15, 15, pw, ph); }
    if (txt) { g.fillStyle = '#1c1a17'; g.font = '700 40px Caveat'; g.textAlign = 'center'; g.fillText(txt, w / 2, h - 28); } });
  const pw = new THREE.Group(); pw.position.set(-4.88, 3.0, 2.5); pw.rotation.y = WALL; scene.add(pw);
  [[-.8, .35, -.08], [.3, .6, .06], [1.2, .2, -.04], [-.3, -.75, .05], [.8, -.7, -.06]]
    .forEach(([x, y, r], i) => { const pf = box(.8, .95, .04, 0xffffff, polTex(wallImgs[i], wallPhotos[i]?.caption)); pf.position.set(x, y, 0); pf.rotation.z = r; pw.add(pf); });
  Object.assign(pw.userData, { name: 'photos', tag: 'photo wall', sub: 'click: see the photos', sway: 0, swayV: 0, home: pw.position.clone() });
  things.photos = pw;

  lights.bulb = new THREE.PointLight(0xffc27a, 0, 3.6, 1.8); lights.bulb.position.set(-1.6, 2.6, -3.3); scene.add(lights.bulb);
  lights.glow = new THREE.PointLight(0x7fd8ff, 0, 6, 1.5); lights.glow.position.copy(screenPos).add(new THREE.Vector3(0, 0, .8)); scene.add(lights.glow);

  // time of day
  let lampOverride = null;
  const lerpC = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
  function applyTime(hour) {
    const t = timeOfDay(hour);
    document.documentElement.style.setProperty('--night', t.night.toFixed(3));
    lights.hemi.intensity = .35 + t.day * 1.4; lights.hemi.color = lerpC(0x6a78b8, 0xffffff, t.day);
    lights.sun.intensity = .15 + t.day * 2.2; lights.sun.color = lerpC(0xffa560, 0xffffff, Math.min(1, t.day * 1.6));
    const a = (t.hour - 6) / 12 * Math.PI; lights.sun.position.set(Math.cos(a) * -8 + 2, 3 + Math.sin(Math.max(a, .1)) * 9, 5);
    lights.bulb.intensity = (lampOverride ?? (t.night > .45)) ? 3.5 : 0; lights.glow.intensity = t.night * 4;
    const g = skyCv.getContext('2d'), w = skyCv.width, h = skyCv.height;
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, t.isDusk ? '#f08a5d' : t.isNight ? '#0d1330' : '#7fc4ec'); gr.addColorStop(1, t.isDusk ? '#ffd27a' : t.isNight ? '#2a2f5c' : '#d6eefc');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (t.isNight) { g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) g.fillRect((i * 97) % w, (i * 53) % (h * .7), 2, 2); g.fillStyle = '#f6f1d8'; g.beginPath(); g.arc(w * .72, h * .3, 15, 0, Math.PI * 2); g.fill(); }
    else { g.fillStyle = t.isDusk ? '#ff6b3d' : '#fff3b0'; g.beginPath(); g.arc(w * (.2 + ((t.hour - 6) / 12) * .6), h * (.85 - t.day * .6), 18, 0, Math.PI * 2); g.fill(); }
    for (let x = 0; x < w; x += 23) { const bh = 20 + ((x * 37) % 45); g.fillStyle = t.isNight ? '#151a33' : '#8aa0b5'; g.fillRect(x, h - bh, 20, bh);
      if (t.isNight) { g.fillStyle = '#ffd27a'; for (let y = h - bh + 5; y < h - 3; y += 8) for (let xx = x + 3; xx < x + 18; xx += 6) if ((xx * y) % 7 < 3) g.fillRect(xx, y, 3, 4); } }
    skyTex.needsUpdate = true;
  }
  const setLamp = on => { lampOverride = on; };
  progress(1);
  return { lights, carts, things, shelf, crt, screenPos, slotPos, applyTime, setLamp, lampIsOn: () => lights.bulb.intensity > 0 };
}
