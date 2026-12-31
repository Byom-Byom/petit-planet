const KEY = 'petit-daily';
const RESET = 22 * 36e5;
const DAY = 864e5;
const WHEN = 'petit-when';
const SWAP = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 5.5h11M10 2.5l3 3-3 3M14 10.5H3M6 7.5l-3 3 3 3"/></svg>';
const STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path class="body" d="M12 3.4l2.7 5.7 6.2.8-4.5 4.3 1.1 6.2L12 17.4l-5.5 3 1.1-6.2L3.1 9.9l6.2-.8z"/><path class="tick" d="M8.7 12.6l2.4 2.3 4.2-4.6"/></svg>';

const SEAL = '<svg class="seal" hidden viewBox="0 0 16 16" role="img" aria-label="완료"><path d="M4.300 8.300l2.600 2.500 4.800-5.300"/></svg>';

const $ = id => document.getElementById(id);
const today = () => Math.floor((Date.now() - RESET) / DAY);
const tabs = [...document.querySelectorAll('[role=tab]')];
let state = load();
let when = 0;
try { when = +localStorage.getItem(WHEN) || 0; } catch {}

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s.day === today() && s.done) return s;
  } catch {}
  return { day: today(), done: {} };
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  savePals();
}

const digits = (e, text) => e.replaceChildren(...[...text].map(c => {
  if (!/\d/.test(c)) return c;
  const slot = document.createElement('i');
  slot.textContent = c;
  return slot;
}));
const count = (e, box, done, all) => {
  digits(e, `${done} / ${all}`);
  box.style.setProperty('--short', String(all).length - String(done).length);
};
const names = s => s.includes('|') ? `<span data-names="${s}"></span>` : s;
const item = ([id, name, note, n = 1]) => `<button type="button" class="item" role="checkbox" data-id="${id}" data-n="${n}"><span class="stars">${STAR.repeat(n)}</span><span class="name">${names(name)}</span>${note ? `<span class="note">${note}</span>` : ''}</button>`;
const row = it => `<li>${item(it)}</li>`;
const group = ([title, rows, aside]) => `<section class="group"><header><h3>${title.includes('|') ? `<button type="button" class="swap">${names(title)}${SWAP}</button>` : title}</h3>${aside ? `<p class="aside">${aside}</p>` : ''}<button type="button" class="all"></button></header><ul>${rows.map(row).join('')}</ul></section>`;

const full = g => [...g.querySelectorAll('.item')].every(b => state.done[b.dataset.id] >= +b.dataset.n);

function paint() {
  paintPals();
  for (const e of document.querySelectorAll('[data-names]')) e.textContent = e.dataset.names.split('|')[when];
  for (const b of document.querySelectorAll('.swap')) {
    const [a, z] = b.firstChild.dataset.names.split('|');
    b.setAttribute('aria-label', when ? `${z}, 누르면 ${a}` : `${a}, 누르면 ${z}`);
  }
  for (const b of document.querySelectorAll('.item')) {
    const n = +b.dataset.n, v = Math.min(state.done[b.dataset.id] || 0, n);
    b.setAttribute('aria-checked', v >= n ? 'true' : v ? 'mixed' : 'false');
    if (n > 1) b.setAttribute('aria-label', `${b.querySelector('.name').textContent} ${n}번 중 ${v}번 ${b.querySelector('.note')?.textContent || ''}`.trim());
    b.querySelectorAll('.star').forEach((s, i) => s.classList.toggle('on', i < v));
  }
  for (const t of tabs) {
    const to = t.dataset.to, all = document.querySelectorAll(`[data-list=${to}] .item`);
    const done = [...all].filter(b => b.getAttribute('aria-checked') === 'true').length, every = all.length > 0 && done === all.length;
    const shut = every || !!state.done[`tab-${to}`];
    t.classList.toggle('shut', shut);
    t.querySelector('.seal').toggleAttribute('hidden', !shut);
    if (to === document.body.dataset.tab && $('finish')) {
      $('finish').setAttribute('aria-pressed', shut);
      $('finish').disabled = every;
    }
    if (to === 'near') continue;
    count(t.querySelector('.num'), t, done, all.length);
  }
  for (const g of document.querySelectorAll('.group')) {
    const all = g.querySelector('.all');
    all.textContent = full(g) ? '모두 해제' : '모두 체크';
    all.setAttribute('aria-label', `${g.querySelector('h3').textContent} ${all.textContent}`);
  }
}

function show(to) {
  document.body.dataset.tab = to;
  for (const t of tabs) {
    const on = t.dataset.to === to;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
  }
  for (const l of document.querySelectorAll('[data-list]')) l.hidden = l.dataset.list !== to;
  document.querySelector('.duo').hidden = to !== 'event';
  document.querySelector('.earn').hidden = to !== 'must';
  $('edit-open').disabled = !(to in PLACES);
  $('list').setAttribute('aria-labelledby', `tab-${to}`);
  ago = 0;
  settlePals();
  paint();
}

function tick() {
  if (state.day !== today()) { state = load(); renderPals(); }
  const now = new Date();
  digits($('clock'), now.toLocaleTimeString('ko-KR', { timeZone: 'Asia/Seoul', hour: 'numeric', minute: '2-digit' }));
  $('date').textContent = now.toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', weekday: 'long' });
  for (const p of document.querySelectorAll('[data-open]')) {
    if (now < new Date(p.dataset.open)) continue;
    p.classList.add('open');
    p.querySelector('span').textContent = '열림';
  }
  for (const e of document.querySelectorAll('[data-until]')) e.hidden = now >= new Date(e.dataset.until);
  for (const e of document.querySelectorAll('[data-from]')) {
    if (now < new Date(e.dataset.from)) continue;
    const over = now >= new Date(e.dataset.to), text = over ? '종료' : e.dataset.end, dd = e.querySelector('dd');
    e.className = over ? 'over' : 'on';
    if (dd.textContent !== text) dd.textContent = text;
  }
}

$('list').addEventListener('click', e => {
  if (pressPals(e)) return;
  if (e.target.closest('.swap')) {
    when = 1 - when;
    try { localStorage.setItem(WHEN, when); } catch {}
    paint();
    return;
  }
  const b = e.target.closest('.item'), all = e.target.closest('.all');
  if (!b && !all) return;
  tick();
  if (b) {
    const n = +b.dataset.n, v = state.done[b.dataset.id] || 0;
    state.done[b.dataset.id] = v >= n ? 0 : v + 1;
    if (v >= n && b.dataset.id.startsWith('gift-')) give(b.dataset.id.slice(5), '');
  } else {
    const g = all.closest('.group'), off = full(g);
    for (const i of g.querySelectorAll('.item')) state.done[i.dataset.id] = off ? 0 : +i.dataset.n;
  }
  save();
  paint();
});
$('clear').addEventListener('click', () => {
  for (const id in gifts) give(id, '');
  state.done = {};
  save();
  paint();
});
$('finish')?.addEventListener('click', () => {
  tick();
  const key = `tab-${document.body.dataset.tab}`;
  state.done[key] = +!state.done[key];
  save();
  paint();
});
$('rights').addEventListener('click', () => $('notice').showModal());
$('help-open')?.addEventListener('click', () => $('help').showModal());
for (const t of tabs) {
  t.insertAdjacentHTML('beforeend', SEAL);
  t.addEventListener('click', () => show(t.dataset.to));
}
document.querySelector('[role=tablist]').addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!d) return;
  const t = tabs[(tabs.indexOf(document.activeElement) + d + tabs.length) % tabs.length];
  t.focus();
  show(t.dataset.to);
});
addEventListener('storage', e => {
  if (e.key === KEY || e.key === PAL) { state = load(); loadPals(); renderPals(); }
  if (e.key === MINE) { loadMine(); drawMine(); if ($('editor').open) drawEditor(); }
});
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

document.querySelector('[data-list=event]').innerHTML = LIST.event.map(group).join('');
startPals();
startMine();
show('must');
tick();
setInterval(tick, 1000);
