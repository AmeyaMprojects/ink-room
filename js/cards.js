// Card index: every project as a trading card. Also the phone home page.
import { PROJECTS, KINDS, LINKS } from './projects.js';
import { initCursor } from './cursor.js';

const $ = id => document.getElementById(id);
const fine = matchMedia('(pointer: fine) and (hover: hover)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ART = { // shown when there is no poster image
  prom: 'radial-gradient(circle at 50% 50%,#fff3f6,#f0b8c8 60%,#d77a96)',
  recipe: 'repeating-linear-gradient(#fbf7ee 0 22px,#9fc28a55 22px 24px)',
  diary: 'linear-gradient(135deg,#e6d6b2,#c9b48a)',
};
$('cvLink').href = LINKS.cv; $('hiLink').href = LINKS.hi;
initCursor();

let kind = new URLSearchParams(location.search).get('kind') || 'generative';
if (!KINDS[kind]) kind = 'generative';

function renderTabs() {
  $('tabs').innerHTML = Object.entries(KINDS).map(([k, v]) => {
    const n = PROJECTS.filter(p => p.kind === k).length;
    return `<button role="tab" aria-selected="${k === kind}" data-k="${k}">${v.label}<span class="c">${v.soon ? 'soon' : n}</span></button>`;
  }).join('');
  $('tabs').querySelectorAll('button').forEach(b => b.onclick = () => { kind = b.dataset.k; renderTabs(); render(); });
}

function render() {
  const K = KINDS[kind], list = PROJECTS.filter(p => p.kind === kind);
  const slots = Math.max(list.length + 1, 3);
  $('grid').innerHTML = Array.from({ length: slots }, (_, i) => {
    const p = list[i];
    if (!p) return `<div class="sleeve empty"><div>${K.soon ? 'this set ships soon' : 'next card'}<small>${K.soon ? 'photography' : 'coming soon'}</small></div></div>`;
    const no = String(PROJECTS.indexOf(p) + 1).padStart(2, '0');
    const art = p.poster ? `<img src="${p.poster}" alt="" loading="lazy" onerror="this.remove()">` : '';
    return `<div class="sleeve"><button class="card" data-id="${p.id}" style="--team:${K.team};--teamInk:${K.ink}" aria-label="${p.title}: ${p.url ? 'play' : 'coming soon'}">
      <span class="face"><span class="ribbon"><span>ROOKIE · '26</span><span>#${no}</span></span>
        <span class="photo"><span class="art" style="background:${ART[p.id] || p.color}"></span>${art}</span>
        <span class="name">${p.title}</span><span class="pos"><span>${p.tags.join(' · ')}</span><b>${p.url ? 'LIVE' : 'SOON'}</b></span>
        <span class="holo"></span><span class="glare"></span></span></button></div>`;
  }).join('');
  $('grid').querySelectorAll('.card').forEach(wire);
}

function wire(el) {
  const p = PROJECTS.find(x => x.id === el.dataset.id);
  if (fine && !reduced) {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.classList.add('hover');
      el.style.setProperty('--ry', (x - .5) * 20 + 'deg'); el.style.setProperty('--rx', (.5 - y) * 20 + 'deg');
      el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
    });
    el.addEventListener('pointerleave', () => { el.classList.remove('hover'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  }
  el.addEventListener('click', () => play(p, el));
}

const player = $('player'), screen = $('plScreen');
let opener = null;
function play(p, el) {
  opener = el;
  const open = () => {
    screen.innerHTML = p.url ? `<iframe src="${p.url}" title="${p.title}" allow="autoplay"></iframe>`
      : `<div class="static">${p.title.toUpperCase()}<br>SOON</div>`;
    $('plKind').textContent = KINDS[p.kind].label + (p.url ? ' · live' : ' · soon');
    $('plTitle').textContent = p.title; $('plText').textContent = p.text;
    const a = $('plOpen'); a.hidden = !p.url; if (p.url) a.href = p.url;
    player.hidden = false; document.body.style.overflow = 'hidden'; $('plClose').focus();
  };
  const photo = el.querySelector('.photo');
  if (document.startViewTransition && !reduced) { photo.style.viewTransitionName = 'hero'; document.startViewTransition(() => { photo.style.viewTransitionName = ''; open(); }); }
  else open();
}
function close() {
  const done = () => { player.hidden = true; screen.innerHTML = ''; document.body.style.overflow = ''; opener?.focus(); };
  document.startViewTransition && !reduced ? document.startViewTransition(done) : done();
}
$('plClose').onclick = close;
addEventListener('keydown', e => { if (e.key === 'Escape' && !player.hidden) close(); });

renderTabs(); render();
