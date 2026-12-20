const $ = id => document.getElementById(id), GRADES = ['일반', '파랑', '보라', '금'], PRICES = [2, 12, 48, 240];
const WAYS = {
  rows: ['ABABAB', 'BABABA'],
  cross: ['.B.', 'BAB', '.B.'],
  ladder: ['B.B', 'AAA', 'B.B', 'AAA', 'B.B'],
};
const FACE = [4, 1, 0, 1, 2, 1, 3, 0, 4, 0, 3, 0, 1, 4];
const named = (k, i) => `${KINDS[k][4][i][0]} ${KINDS[k][1]}`.trim();
const label = (k, i) => `<span class="name">${[KINDS[k][4][i][0], KINDS[k][1]].filter(Boolean).map(x => `<span>${x}</span>`).join(' ')}</span>`;
const bloom = (k, i) => {
  const [, , a, b, c] = KINDS[k][4][i];
  return `<svg class="bloom" style="--a:${a};--b:${b};--c:${c}" aria-hidden="true"><use href="#f-${KINDS[k][0]}"/></svg>`;
};
const disc = (k, i) => `<span class="disc g${KINDS[k][4][i][1]}">${bloom(k, i)}</span>`;
const bred = k => KINDS[k][4].flatMap((c, i) => c.length > 5 ? [i] : []);
const parents = (k, i) => KINDS[k][4][i].slice(5);
const key = (k, i) => `${KINDS[k][0]}-${i}`;

let kind = 0, child = 3, way = 'rows', tab = 'mix';
function readHash() {
  const [id, n] = location.hash.slice(1).split('-');
  if (id === 'rules') { tab = id; return; }
  const k = KINDS.findIndex(x => x[0] === id);
  if (k < 0) return;
  tab = 'mix';
  kind = k;
  child = bred(k).includes(+n) ? +n : bred(k)[0];
}
const writeHash = () => history.replaceState(null, '', `#${tab === 'mix' ? key(kind, child) : tab}`);
function check(b, on) {
  b.setAttribute('aria-checked', on);
  b.tabIndex = on ? 0 : -1;
}

const tips = (a, b) => a === b ? {
  rows: '기본으로 추천합니다. 같은 색끼리 닿는 짝이 가장 많습니다.',
  cross: '꽃이 다섯 포기뿐일 때 추천합니다.',
  ladder: '같은 색 조합에는 추천하지 않습니다. 두 줄보다 닿는 짝이 적습니다.',
} : {
  rows: '기본으로 추천합니다. 두 색이 바로 옆에 닿는 짝이 가장 많습니다.',
  cross: `${named(kind, a)} 한 포기가 네 포기와 짝을 이룹니다. ${KINDS[kind][4][a][1] ? '귀한 꽃이' : '한쪽 꽃이'} 한 포기뿐일 때 추천합니다.`,
  ladder: '안쪽 빈칸에서도 새 꽃을 받고 싶을 때 추천합니다.',
};

function drawPoster() {
  const list = KINDS[kind][4], grade = list[child][1], plan = WAYS[way], w = plan[0].length + 2, h = plan.length + 2, n = { A: 0, B: 0 };
  let [a, b] = parents(kind, child);
  if (list[a][1] < list[b][1]) [a, b] = [b, a];
  $('bed').style.cssText = `--w:${w};--h:${h}`;
  $('bed').innerHTML = Array.from({ length: w * h }, (_, i) => {
    const r = Math.floor(i / w), c = i % w, at = plan[r - 1]?.[c - 1];
    if (at in n) { n[at]++; return `<i class="set">${bloom(kind, at === 'A' ? a : b)}</i>`; }
    const beside = [[r - 2, c - 1], [r, c - 1], [r - 1, c - 2], [r - 1, c]].some(([y, x]) => plan[y]?.[x] in n);
    return beside ? `<i class="new">${bloom(kind, child)}</i>` : '<i></i>';
  }).join('');
  const need = a === b ? `${named(kind, a)} ${n.A + n.B}포기` : `${named(kind, a)} ${n.A}포기, ${named(kind, b)} ${n.B}포기`;
  document.documentElement.style.setProperty('--field', KINDS[kind][3]);
  $('child').textContent = named(kind, child);
  $('grade').textContent = `${GRADES[grade]} 등급, 판매가 ${PRICES[grade]}`;
  $('need').textContent = need;
  $('tip').textContent = tips(a, b)[way];
  document.querySelectorAll('[data-way]').forEach(x => {
    check(x, x.dataset.way === way);
    if (x.dataset.way === way) $('bed').setAttribute('aria-label', `${x.textContent} 배치, ${need}`);
  });
}
function drawMix() {
  const node = i => `<span class="node">${disc(kind, i)}${label(kind, i)}</span>`;
  document.querySelectorAll('[data-kind]').forEach((b, k) => check(b, k === kind));
  $('kind').textContent = KINDS[kind][1];
  $('where').textContent = `씨앗: ${KINDS[kind][2]}`;
  $('mixes').innerHTML = [1, 2, 3].map(g => {
    const rows = bred(kind).filter(i => KINDS[kind][4][i][1] === g);
    return rows.length ? `<h3>${GRADES[g]} 등급</h3>` + rows.map(i => {
      const [a, b] = parents(kind, i);
      return `<button type="button" class="mix" data-child="${i}" aria-pressed="${i === child}">${node(a)}<svg class="op" viewBox="0 0 14 14" role="img" aria-label="더하기"><path d="M7 2v10M2 7h10"/></svg>${node(b)}<svg class="op" viewBox="0 0 14 14" role="img" aria-label="결과"><path d="M2 7h10M8 3l4 4-4 4"/></svg>${node(i)}</button>`;
    }).join('') : '';
  }).join('');
}
function show() {
  document.body.dataset.tab = tab;
  document.querySelectorAll('[data-to]').forEach(b => {
    const on = b.dataset.to === tab;
    b.setAttribute('aria-selected', on);
    b.tabIndex = on ? 0 : -1;
    $(`pane-${b.dataset.to}`).hidden = !on;
  });
}
function draw() {
  show();
  drawPoster();
  drawMix();
}
function go(to) {
  tab = to;
  writeHash();
  show();
  scrollTo(0, 0);
}
function pick(k, i) {
  kind = k;
  child = i;
  writeHash();
  drawPoster();
  drawMix();
}
const focusMix = () => document.querySelector(`[data-child="${child}"]`).focus({ preventScroll: true });

$('kinds').innerHTML = KINDS.map(([, name], k) => `<button type="button" role="radio" data-kind="${k}">${bloom(k, FACE[k])}<span>${name}</span></button>`).join('');
$('kinds').onclick = e => {
  const b = e.target.closest('[data-kind]');
  if (b) pick(+b.dataset.kind, bred(+b.dataset.kind)[0]);
};
$('mixes').onclick = e => {
  const b = e.target.closest('[data-child]');
  if (!b) return;
  pick(kind, +b.dataset.child);
  focusMix();
  if ($('bed').getBoundingClientRect().top < 0 && !matchMedia('(min-width: 1200px)').matches) scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
};
document.querySelector('.ways').onclick = e => {
  const b = e.target.closest('[data-way]');
  if (!b) return;
  way = b.dataset.way;
  drawPoster();
};
document.querySelector('.tabs').onclick = e => {
  const b = e.target.closest('[data-to]');
  if (b) go(b.dataset.to);
};
document.addEventListener('keydown', e => {
  const group = e.target.closest?.('[role=radiogroup], [role=tablist]'), step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!group || !step || e.altKey || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  const list = [...group.children], to = list[(list.indexOf(e.target) + step + list.length) % list.length];
  to.click();
  to.focus();
});
addEventListener('hashchange', () => { readHash(); draw(); });
readHash();
draw();
