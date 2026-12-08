// The room: on-demand render loop, interactions, CRT screen.
import * as THREE from 'three';
import { CSS3DRenderer, CSS3DObject } from '../../lib/CSS3DRenderer.js';
import { PROJECTS, LINKS } from '../projects.js';
import { nowHour } from '../time.js';
import { buildRoom, outlines } from './scene.js';
import { toggleSound } from './sound.js';
import { initCursor } from '../cursor.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
const bar = $('bar'), loader = $('loader');
const progress = p => { bar.style.width = Math.round(p * 220) + 'px'; };

// accessible list of everything in the room
$('srList').innerHTML = PROJECTS.map(p => `<li>${p.url ? `<a href="${p.url}">${p.title}</a>` : p.title} — ${p.text}</li>`).join('');
initCursor();

// Fonts are nice-to-have for the hand lettering; never wait more than 2.5s for them.
await Promise.race([document.fonts.load('700 60px Caveat').catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
progress(.15);

// ---------- renderer ----------
const W = () => innerWidth, H = () => innerHeight;
const renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, alpha: true, powerPreference: 'low-power' });
let dpr = Math.min(devicePixelRatio, 1.5);
renderer.setPixelRatio(dpr); renderer.setSize(W(), H()); renderer.setClearColor(0, 0);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
const css = new CSS3DRenderer(); css.setSize(W(), H()); $('css').appendChild(css.domElement);
const scene = new THREE.Scene(), cssScene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, W() / H(), .1, 60);
const HOME = { pos: new THREE.Vector3(6.6, 4.5, 8.2), look: new THREE.Vector3(-.5, 2.1, -1.8) };
camera.position.copy(HOME.pos); camera.lookAt(HOME.look);
const look = HOME.look.clone(), camTarget = { pos: HOME.pos.clone(), look: HOME.look.clone() };

const room = await buildRoom(scene, PROJECTS, p => progress(.15 + p * .8));
const { carts, things, screenPos: sp } = room;

// ---------- CRT screen: poster first, live piece only on request ----------
const SW = 960, SH = 700, SWORLD = 1.42;
const screenEl = document.createElement('div'); screenEl.style.cssText = `width:${SW}px;height:${SH}px;overflow:hidden;background:#000`;
const screenObj = new CSS3DObject(screenEl); screenObj.scale.setScalar(SWORLD / SW); screenObj.position.copy(sp); cssScene.add(screenObj);
const hole = new THREE.Mesh(new THREE.PlaneGeometry(SWORLD, SWORLD * SH / SW), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0, blending: THREE.NoBlending }));
hole.position.copy(sp); scene.add(hole);
let current = null, liveTimer = 0;
function showPoster(p) {
  screenEl.innerHTML = p.poster ? `<img src="${p.poster}" alt="">` : `<div class="static">${p.title.toUpperCase()}<br>NOT ON AIR YET</div>`;
  const img = screenEl.querySelector('img'); if (img) img.onerror = () => { screenEl.innerHTML = `<div class="static">${p.title.toUpperCase()}</div>`; };
}
function tune(p) {
  current = p; clearTimeout(liveTimer); showPoster(p);
  if (p.url) liveTimer = setTimeout(() => { if (current === p && mode === 'screen') screenEl.innerHTML = `<iframe src="${p.url}" title="${p.title}" allow="autoplay"></iframe>`; }, reduced ? 50 : 900);
}
function untune() { clearTimeout(liveTimer); if (current) showPoster(current); }
showPoster(PROJECTS[0]);

// ---------- loop: render only when something changes ----------
const stats = window.__inkStats = { frames: 0, get running() { return running; } };
let running = false, last = 0, idleUntil = 0, lastBoil = 0, shadowsDirty = true, slow = 0, slowN = 0;
function wake(ms = 3000) { idleUntil = Math.max(idleUntil, performance.now() + ms); if (!running && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
function frame(now) {
  const dt = Math.min((now - last) / 1000, .05); last = now;
  const busy = update(dt, now / 1000);
  let draw = busy;
  if (!busy && !reduced && now < idleUntil && now - lastBoil > 83) { lastBoil = now; boil(); draw = true; } // "on twos"
  if (draw) {
    if (shadowsDirty) { renderer.shadowMap.needsUpdate = true; shadowsDirty = false; }
    renderer.render(scene, camera); css.render(cssScene, camera); stats.frames++;
    if (busy && dt > 0) { slow += dt; if (++slowN === 40) { if (slow / slowN > .04 && dpr > 1) { dpr = 1; renderer.setPixelRatio(1); } slow = slowN = 0; } }
  }
  if (busy || now < idleUntil) requestAnimationFrame(frame); else running = false;
}
function boil() {
  for (const o of outlines) o.scale.setScalar(o.userData.base * (1 + (Math.random() - .5) * .012));
  for (const c of Object.values(things)) c.userData.jit = (Math.random() - .5) * .012;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
addEventListener('resize', () => { camera.aspect = W() / H(); camera.updateProjectionMatrix(); renderer.setSize(W(), H()); css.setSize(W(), H()); wake(); });

// ---------- interaction ----------
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(9, 9);
const tagEl = $('tag'), hint = $('hint'), panel = $('panel');
let hovered = null, mode = 'room', mx = 0, my = 0, hoverDirty = false;
const pickables = [...carts, ...Object.values(things)];
const rootOf = o => { while (o && !o.userData.project && !o.userData.tag && o.parent) o = o.parent; return o && (o.userData.project || o.userData.tag) ? o : null; };
function pick(x, y) { mouse.set(x / W() * 2 - 1, -(y / H()) * 2 + 1); ray.setFromCamera(mouse, camera); const h = ray.intersectObjects(pickables, true); return h.length ? rootOf(h[0].object) : null; }
let px = 0, py = 0;
addEventListener('pointermove', e => {
  mx = e.clientX / W() * 2 - 1; my = -(e.clientY / H()) * 2 + 1; px = e.clientX; py = e.clientY; hoverDirty = true;
  tagEl.style.transform = `translate(${px + 28}px,${py - 38}px) rotate(-3deg)`; wake();
}, { passive: true });

function showPanel(kind, title, text, buttons) {
  $('pKind').textContent = kind; $('pTitle').textContent = title; $('pText').textContent = text;
  const row = $('pRow'); row.innerHTML = '';
  for (const [label, act, cls] of buttons) {
    const b = document.createElement(typeof act === 'string' ? 'a' : 'button'); b.className = 'btn ' + (cls || ''); b.textContent = label;
    if (typeof act === 'string') { b.href = act; if (act.startsWith('http')) { b.target = '_blank'; b.rel = 'noopener'; } } else { b.type = 'button'; b.onclick = act; }
    row.appendChild(b);
  }
  panel.classList.add('on'); hint.style.opacity = 0; document.body.classList.add('close');
}
function backToRoom() {
  mode = 'room'; document.body.classList.remove('screen'); untune();
  camTarget.pos.copy(HOME.pos); camTarget.look.copy(HOME.look); panel.classList.remove('on'); document.body.classList.remove('close');
  carts.forEach(c => { if (c.userData.flyT != null) c.userData.flyT = -1; }); wake();
}
function about() {
  backToRoom(); mode = 'zoom';
  const bc = things.board.position.clone().add(new THREE.Vector3(0, .75, 0));
  camTarget.look.copy(bc).add(new THREE.Vector3(0, -.25, -.75)); camTarget.pos.copy(bc).add(new THREE.Vector3(4.4, .1, .2));
  showPanel('notice board', "Hi, I'm Ameya.", 'I make little worlds that move: generative sketches, small templates and, soon, photographs. Basketball, F1, and good headphones.',
    [['CV site ↗', LINKS.cv, 'fill'], ['Say hi', LINKS.hi], ['← Room', backToRoom]]);
}
function playProject(cart) {
  const p = cart.userData.project;
  carts.forEach(c => { c.userData.flyT = c === cart ? 0 : (c.userData.flyT != null ? -1 : null); });
  mode = 'screen'; document.body.classList.add('screen'); tune(p);
  camTarget.pos.set(sp.x + 1.0, sp.y + .15, sp.z + 3.5); camTarget.look.set(sp.x + .62, sp.y, sp.z);
  showPanel(p.kind + (p.url ? ' · live' : ' · soon'), p.title, p.text, [...(p.url ? [['Open full ↗', p.url, 'fill']] : []), ['← Room', backToRoom]]);
  wake();
}
$('aboutBtn').onclick = about;
addEventListener('keydown', e => { if (e.key === 'Escape') backToRoom(); });

const hourIn = $('hour'); let hour = nowHour(), hourDirty = true; hourIn.value = hour;
hourIn.oninput = () => { hour = +hourIn.value; hourDirty = true; wake(); };

const act = {
  ball: u => { u.vy = 5.5; },
  f1: u => { u.drive = 1; },
  sneakers: u => { u.kick = 1; },
  lamp: () => { room.setLamp(!room.lampIsOn()); hourDirty = true; },
  headphones: u => { u.sub = toggleSound() ? 'click: sound off' : 'click: sound on'; hovered = null; hoverDirty = true; },
  window: () => { hour = (hour + 1) % 24; hourIn.value = hour; hourDirty = true; },
  board: () => about(),
  door: () => { location.href = 'work.html'; },
};
$('gl').addEventListener('click', e => {
  if (mode !== 'room') return;
  const h = pick(e.clientX, e.clientY); if (!h) return;
  if (h.userData.project) return playProject(h);
  h.userData.swayV += .35; act[h.userData.name]?.(h.userData); wake();
});

// ---------- per-frame update; returns true while anything is still moving ----------
const tmpV = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
let started = performance.now() / 1000;
function update(dt, t) {
  let busy = false, moved = false;
  if (hourDirty) { hourDirty = false; room.applyTime(hour); shadowsDirty = true; busy = true; }

  if (hoverDirty && mode === 'room') {
    hoverDirty = false; const h = pick(px, py);
    if (h !== hovered) { hovered = h; busy = true;
      if (h) { const u = h.userData; tagEl.innerHTML = (u.project ? u.project.title : u.tag) + `<small>${u.project ? u.project.kind + (u.project.url ? ' · live' : ' · soon') : u.sub}</small>`; tagEl.style.opacity = 1; }
      else tagEl.style.opacity = 0; }
  } else if (mode !== 'room' && tagEl.style.opacity !== '0') tagEl.style.opacity = 0;

  // cut-outs: entrance pop, sway spring, boil jitter
  let i = 0;
  for (const c of Object.values(things)) {
    const u = c.userData;
    if (!u.popped) { const k = reduced ? 1 : Math.min(1, Math.max(0, (t - started - .1 - i * .08) / .5)); const e = k === 1 ? 1 : 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
      c.scale.setScalar(Math.max(.001, e)); if (k === 1) u.popped = true; busy = moved = true; }
    const target = c === hovered ? .08 : 0;
    u.swayV += ((target - u.sway) * 40 - u.swayV * 6) * dt; u.sway += u.swayV * dt;
    if (Math.abs(u.swayV) > .002 || Math.abs(target - u.sway) > .002) busy = moved = true;
    const sway = u.sway + (u.jit || 0);
    if (u.name === 'photos') c.position.x = u.home.x + sway * .4;
    else if (u.name === 'jersey' || u.name === 'board') c.rotation.x = sway * .3;
    else c.rotation.z = -sway;
    i++;
  }
  const ball = things.ball, bu = ball.userData;
  if (bu.vy != null) { bu.vy -= 14 * dt; ball.position.y = Math.max(0, ball.position.y + bu.vy * dt); ball.rotation.z -= dt * 6;
    if (ball.position.y === 0 && bu.vy < 0) bu.vy = Math.abs(bu.vy) > 1 ? -bu.vy * .6 : null; busy = moved = true; }
  const fu = things.f1.userData; if (fu.drive > 0) { fu.drive = Math.max(0, fu.drive - dt * .7); things.f1.position.x = fu.home.x - Math.sin((1 - fu.drive) * Math.PI) * .5; busy = moved = true; }
  const su = things.sneakers.userData; if (su.kick > 0) { su.kick = Math.max(0, su.kick - dt * 1.5); things.sneakers.rotation.x = -Math.sin(su.kick * Math.PI) * .5; busy = moved = true; }

  for (const c of carts) {
    const u = c.userData;
    if (u.flyT == null) { const want = c === hovered ? .18 : 0; if (Math.abs(want - u.lift) > .001) { u.lift += (want - u.lift) * .2; busy = moved = true; } c.position.y = u.home.y + u.lift; c.rotation.y = u.lift * 1.2; }
    else if (u.flyT >= 0 && u.flyT < 1) { u.flyT = reduced ? 1 : Math.min(1, u.flyT + dt * 1.1); const k = 1 - Math.pow(1 - u.flyT, 3);
      // fly to the slot mouth (first 70%), then slide in, leaving a third sticking out
      const SC = .5, LEN = .72 * SC, sl = room.slotPos;
      const a = Math.min(1, u.flyT / .7), ka = 1 - Math.pow(1 - a, 3), b = Math.max(0, (u.flyT - .7) / .3), kb = b * b * (3 - 2 * b);
      tmpV.set(sl.x, sl.y, sl.z + LEN / 2 + .12 - kb * (LEN * .67 + .12)); room.shelf.worldToLocal(tmpV);
      c.position.lerpVectors(u.home, tmpV, ka); c.position.y += Math.sin(ka * Math.PI) * .8;
      c.rotation.set(-ka * Math.PI / 2, 0, u.homeRot.z * (1 - ka)); c.scale.setScalar(1 - ka * (1 - SC)); busy = moved = true; }
    else if (u.flyT < 0) { c.position.lerp(u.home, .15); c.rotation.x *= .85; c.rotation.y *= .85; c.scale.lerp(ONE, .15); busy = moved = true;
      if (c.position.distanceTo(u.home) < .01) { u.flyT = null; c.position.copy(u.home); c.rotation.copy(u.homeRot); c.scale.setScalar(1); } }
  }

  // camera
  const par = mode === 'room' ? .55 : .06;
  tmpV.copy(camTarget.pos).add({ x: mx * par, y: my * par * .6, z: 0 });
  const k = reduced ? 1 : .08;
  if (camera.position.distanceToSquared(tmpV) > 1e-6 || look.distanceToSquared(camTarget.look) > 1e-6) {
    camera.position.lerp(tmpV, k); look.lerp(camTarget.look, k); camera.lookAt(look); busy = true;
  }
  if (moved) shadowsDirty = true;
  return busy;
}

loader.classList.add('out'); setTimeout(() => loader.remove(), 700);
wake(4000);
