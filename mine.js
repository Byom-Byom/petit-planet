const MINE = 'petit-list';
const PLACES = { must: '하루 필수', free: '선택' };
const BASE = Object.keys(PLACES).flatMap(to => LIST[to].flatMap(([, rows]) => rows.map(r => [r, to])));
const HOLD = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 5h10M3 8h10M3 11h10"/></svg>';
let own, place, rank;
function loadMine() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(MINE)) || {}; } catch {}
  own = (Array.isArray(s.own) ? s.own : []).filter(o => Array.isArray(o) && /^own-\d+$/.test(o[0]) && typeof o[1] === 'string' && o[1].trim());
  place = Object.fromEntries(Object.entries(s.place || {}).filter(([, to]) => Object.hasOwn(PLACES, to)));
  const ids = [...BASE.map(([r]) => r[0]), ...own.map(o => o[0])];
  rank = [...new Set(Array.isArray(s.rank) ? s.rank : [])].filter(id => ids.includes(id));
  ids.forEach((id, i) => { if (!rank.includes(id)) rank.splice(rank.indexOf(ids[i - 1]) + 1, 0, id); });
}
function saveMine() {
  try { localStorage.setItem(MINE, JSON.stringify({ own, place, rank })); } catch {}
}

const spot = (id, home) => place[id] || home;
function parts(to) {
  const sort = rows => rows.sort((a, b) => rank.indexOf(a[0]) - rank.indexOf(b[0]));
  const here = home => LIST[home].map(([title, rows, aside]) => [title, sort(rows.filter(([id]) => spot(id, home) === to)), aside]).filter(([, rows]) => rows.length);
  const came = here(to === 'must' ? 'free' : 'must'), swaps = ([title]) => title.includes('|');
  const added = own.filter(([id]) => spot(id, 'must') === to).map(([id, name]) => [id, esc(name).replaceAll('|', '&#124;')]);
  const mixed = sort([...came.filter(g => !swaps(g)).flatMap(([, rows]) => rows), ...added]);
  return [...here(to), ...came.filter(swaps), ...(mixed.length ? [['내 항목', mixed]] : [])];
}
function drawMine() {
  for (const to in PLACES) document.querySelector(`[data-list=${to}]`).innerHTML = parts(to).map(group).join('');
  paint();
}

const line = to => ([id, name]) => `<li data-row="${id}"><button type="button" class="hold">${HOLD}</button><span class="name">${names(name)}</span>${id.startsWith('own-') ? '<button type="button" class="drop">삭제</button>' : ''}<span class="seg" role="group">${Object.keys(PLACES).map(x => `<button type="button" data-put="${x}" aria-pressed="${x === to}">${x === 'must' ? '필수' : '선택'}</button>`).join('')}</span></li>`;
const rowOf = id => $('edit-list').querySelector(`[data-row="${id}"]`);
const nameOf = li => li.querySelector('.name').textContent;
function drawEditor() {
  $('edit-list').innerHTML = Object.keys(PLACES).map(to => `<h3 data-part="${to}">${PLACES[to]}</h3>${parts(to).map(([title, rows]) => `<h4>${names(title)}</h4><ul>${rows.map(line(to)).join('')}</ul>`).join('')}`).join('');
  paint();
  for (const li of $('edit-list').querySelectorAll('li')) {
    li.querySelector('.hold').setAttribute('aria-label', `${nameOf(li)}, 위아래 화살표로 순서 변경`);
    li.querySelector('.seg').setAttribute('aria-label', `${nameOf(li)} 둘 곳`);
    li.querySelector('.drop')?.setAttribute('aria-label', `${nameOf(li)} 삭제`);
  }
}
function openEditor() {
  const to = PLACES[document.body.dataset.tab];
  $('edit-word').value = '';
  $('edit-word').placeholder = `「${to}」에 새 항목`;
  $('edit-note').textContent = '왼쪽 손잡이를 끌어서 순서 변경';
  drawEditor();
  $('editor').showModal();
  $('edit-list').scrollTop = 0;
  if (document.body.dataset.tab === 'free') $('edit-list').scrollTop = $('edit-list').querySelector('[data-part=free]').offsetTop - $('edit-list').offsetTop;
}
function addOwn(e) {
  e.preventDefault();
  const name = $('edit-word').value.trim(), to = document.body.dataset.tab;
  if (!name) return;
  const id = `own-${Date.now()}`;
  own.push([id, name]);
  rank.push(id);
  place[id] = to;
  saveMine();
  drawEditor();
  rowOf(id).scrollIntoView({ block: 'nearest' });
  $('edit-word').value = '';
  $('edit-note').textContent = `「${PLACES[to]}」에 「${name}」 추가됨`;
}
function pressEditor(e) {
  const b = e.target.closest('.drop, [data-put]'), id = b?.closest('li').dataset.row;
  if (!b || b.getAttribute('aria-pressed') === 'true') return;
  const name = nameOf(b.closest('li'));
  if (b.dataset.put) {
    place[id] = b.dataset.put;
    if (BASE.some(([r, home]) => r[0] === id && home === place[id])) delete place[id];
    for (const x of b.parentElement.children) x.setAttribute('aria-pressed', x === b);
    $('edit-note').textContent = `「${name}」, 「${PLACES[b.dataset.put]}」 탭으로 옮김`;
  } else {
    own = own.filter(o => o[0] !== id);
    rank = rank.filter(x => x !== id);
    delete place[id];
    delete state.done[id];
    save();
    drawEditor();
    $('edit-title').focus();
    $('edit-note').textContent = `「${name}」 삭제됨`;
  }
  saveMine();
}

function sortKey(e) {
  const li = e.target.closest('.hold')?.closest('li'), step = { ArrowUp: 'previousElementSibling', ArrowDown: 'nextElementSibling' }[e.key];
  if (!li || !step || e.altKey || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  const id = li.dataset.row, to = li[step]?.dataset.row;
  if (!to) return;
  shift(rank, id, to);
  saveMine();
  drawEditor();
  const now = rowOf(id);
  now.querySelector('.hold').focus();
  $('edit-note').textContent = `「${nameOf(now)}」 ${[...now.parentElement.children].indexOf(now) + 1}번째`;
}
const sorting = {
  get box() { return $('edit-list'); },
  find(e) {
    const id = e.target.closest(e.pointerType === 'mouse' ? '.hold, .name' : '.hold')?.closest('li').dataset.row;
    return id && { id };
  },
  label: ({ id }) => rowOf(id)?.querySelector('.name').innerHTML || '',
  over(at, { id, nowY }) {
    const own = rowOf(id);
    if (!own) return;
    const area = own.parentElement.getBoundingClientRect(), y = Math.min(Math.max(nowY, area.top + 1), area.bottom - 1);
    const li = [...own.parentElement.children].find(x => x.getBoundingClientRect().bottom > y && x.getBoundingClientRect().top <= y);
    if (li && li !== own) {
      const to = li.dataset.row, { top, bottom } = li.getBoundingClientRect();
      if (rank.indexOf(id) < rank.indexOf(to) ? y > bottom - own.offsetHeight : y < top + own.offsetHeight) shift(rank, id, to);
    }
    for (const x of own.parentElement.children) {
      x.style.order = rank.indexOf(x.dataset.row);
      x.classList.toggle('lifted', x === own);
    }
  },
  drop() {
    saveMine();
    drawEditor();
  },
};

function startMine() {
  loadMine();
  drawMine();
  $('edit-open').addEventListener('click', openEditor);
  $('edit-add').addEventListener('submit', addOwn);
  dragFrom($('edit-list'), sorting);
  $('edit-list').addEventListener('click', pressEditor);
  $('edit-list').addEventListener('keydown', sortKey);
  $('editor').addEventListener('close', () => {
    drawMine();
    $('edit-open').focus({ preventScroll: true });
  });
}
