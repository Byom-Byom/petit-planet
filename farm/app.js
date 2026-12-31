const COLS = 60, ROWS = 40, MAX = 90, SIDE = 15, WATCH = 30, ZOOMS = [18, 24, 30, 38, 48, 60];
const $ = id => document.getElementById(id);
const all = sel => [...document.querySelectorAll(sel)];
const rowOf = i => Math.floor(i / COLS), colOf = i => i % COLS;

const GOALS = { plump: '풍성', strange: '기이', both: '풍성×기이', dream: '환상' };
const CROPS = [
  ['rice', '벼', 1, '글렌 상점'],
  ['wheat', '밀', 1, '글렌 상점 (농사 2레벨)'],
  ['chili', '고추', 1, '글렌 상점'],
  ['garlic', '마늘', 1, '별바다 마늘밭 섬'],
  ['dragon', '용과', 1, '별바다 과수원섬'],
  ['tomato', '토마토', 2, '글렌 상점 (농사 2레벨)'],
  ['carrot', '당근', 2, '글렌 상점 (농사 3레벨)'],
  ['potato', '감자', 2, '글렌 상점 (농사 3레벨)'],
  ['cabbage', '양배추', 2, '글렌 상점 (농사 5레벨)'],
  ['corn', '옥수수', 2, '글렌 상점 (농사 4레벨)'],
  ['pine', '파인애플', 2, '글렌 상점 (농사 3레벨)'],
  ['melon', '멜론', 2, '글렌 상점 (농사 4레벨)'],
  ['straw', '딸기', 2, '글렌 상점 (농사 6레벨)'],
  ['eggplant', '가지', 2, '글렌 상점 (농사 5레벨)'],
  ['cucumber', '오이', 2, '글렌 상점 (농사 6레벨)'],
  ['blue', '블루베리', 2, '별바다 눈베리 섬'],
  ['passion', '패션프루트', 2, '이웃 이벤트 보상'],
].map(([id, name, days, from]) => ({ id, name, days, from }));
const mixed = goal => goal === 'strange' || goal === 'both';
const share = { even: () => 1, step: (k, n) => n - k, main: (k, n) => k ? 1 / (n - 1) : 2 };
const banded = new Map();
function bands(h, n, ratio = 'even') {
  const key = [h, n, ratio].join();
  if (banded.has(key)) return banded.get(key);
  const part = Array.from({ length: n }, (_, k) => share[ratio](k, n)), whole = part.reduce((a, b) => a + b), steps = Array.from({ length: h + 1 }, () => []);
  const miss = (b, r) => b.count.reduce((a, c, k) => a + (c - part[k] / whole * r) ** 2, b.single * (ratio === 'main' ? .3 : 1.5));
  const rough = b => b.count.reduce((a, c, k) => a + (c ? 0 : 1000) + (k && ratio !== 'even' && (ratio === 'step' || k === 1) && c >= b.count[k - 1] ? c > b.count[k - 1] ? 50 : 5 : 0), 0);
  steps[0].push({ rows: [], count: part.map(() => 0), single: 0 });
  for (let r = 0; r < h; r++) {
    for (const b of steps[r].sort((a, b) => miss(a, r) - miss(b, r)).slice(0, 80)) part.forEach((_, k) => {
      if (b.rows[r - 1] === k) return;
      for (const t of r && r + 2 < h ? [2, 1] : [1]) {
        const count = b.count.map((c, j) => c + (j === k ? t : 0));
        if (count.filter(c => !c).length <= h - r - t) steps[r + t].push({ rows: [...b.rows, ...Array(t).fill(k)], count, single: b.single + (t === 1) });
      }
    });
  }
  const rows = steps[h].reduce((a, b) => miss(b, h) + rough(b) < miss(a, h) + rough(a) ? b : a).rows;
  banded.set(key, rows);
  return rows;
}
const rowsOf = h => {
  const n = Math.ceil(h / 3), last = n > 1 && h > 4 ? h - 2 : h - 1;
  return new Set(Array.from({ length: n }, (_, k) => n > 1 ? 1 + Math.round(k * (last - 1) / (n - 1)) : Math.min(1, h - 1)));
};
const squares = (at, spots) => spots.filter(i => colOf(i) < COLS - 1).map(i => [i, i + 1, i + COLS, i + COLS + 1])
  .filter(q => q.every(j => at.has(j)) && q.map(j => at.get(j)).sort().join() === 'dream,dream,plump,strange');
function lined(spots, blend) {
  const { top, left, w, h } = bounds(spots);
  let best = { score: [0, 0, 0, 0], at: new Map(spots.map(i => [i, 'dream'])) };
  for (const turn of [false, true]) {
    const step = turn ? COLS : 1, order = i => turn ? colOf(i) - left : rowOf(i) - top;
    const base = rowsOf(turn ? w : h);
    for (const pick of [r => base.has(r), ...[0, 1, 2].map(k => r => r % 3 === k)]) {
      const line = spots.filter(i => pick(order(i))).sort((a, b) => order(a) - order(b) || a - b), runs = [];
      line.forEach(i => { if (runs.at(-1)?.at(-1) === i - step) runs.at(-1).push(i); else runs.push([i]); });
      const long = runs.filter(run => run.length > 1);
      if (blend === 'equal' && long.reduce((n, run) => n + run.length, 0) % 2) long.findLast(run => run.length % 2).pop();
      const at = new Map(spots.map(i => [i, 'dream']));
      long.reduce((n, run) => {
        run.forEach((i, k) => { at.set(i, (blend === 'equal' ? (n + k) % 2 : k % 3 === 1 || k === run.length - 1 && k % 3 === 0) ? 'strange' : 'plump'); });
        return n + run.length;
      }, 0);
      const good = squares(at, spots), near = new Set(good.flat());
      spots.forEach(i => { if (!near.has(i)) at.set(i, 'dream'); });
      const count = mark => [...near].filter(i => at.get(i) === mark).length, seeds = count('dream');
      const score = [seeds && (blend !== 'equal' || count('plump') === count('strange')) ? 1 : 0, seeds, near.size, good.length];
      const k = score.findIndex((v, j) => v !== best.score[j]);
      if (k >= 0 && score[k] > best.score[k]) best = { score, at };
    }
  }
  return best.at;
}
const COST = { plump: [1, 3], equal: [2, 2] };
function refined(spots, start, blend) {
  const { top, left, w, h } = bounds(spots), W = w + 2, rel = i => (rowOf(i) - top + 1) * W + colOf(i) - left + 1;
  const at = new Int8Array(W * (h + 2)).fill(3), cover = new Int8Array(at.length), list = spots.map(rel), KEYS = ['dream', 'plump', 'strange'];
  const price = [0, ...COST[blend]], total = [0, 0, 0], fair = () => blend !== 'equal' || total[1] === total[2];
  const good = a => {
    let p = 0, s = 0, d = 0;
    for (const j of [a, a + 1, a + W, a + W + 1]) if (at[j] === 1) p++; else if (at[j] === 2) s++; else if (!at[j]) d++;
    return p === 1 && s === 1 && d === 2;
  };
  const count = (a, n) => { if (good(a)) for (const j of [a, a + 1, a + W, a + W + 1]) cover[j] += n; };
  const near = x => {
    let n = 0;
    for (const y of [x - W, x, x + W]) for (let j = y - 1; j < y + 2; j++) if (!at[j] && cover[j]) n++;
    return n;
  };
  const put = (x, mark) => {
    const was = at[x], had = near(x), gap = Math.abs(total[1] - total[2]), four = [x - W - 1, x - W, x - 1, x];
    four.forEach(a => count(a, -1));
    at[x] = mark;
    four.forEach(a => count(a, 1));
    total[was]--;
    total[mark]++;
    return (near(x) - had) * 100 - price[mark] + price[was] - (blend === 'equal' ? (Math.abs(total[1] - total[2]) - gap) * 25 : 0);
  };
  list.forEach(x => { at[x] = 0; total[0]++; });
  let now = 0, seed = 7;
  const random = () => (seed = seed * 48271 % 2147483647) / 2147483647;
  spots.forEach((i, k) => { now += put(list[k], KEYS.indexOf(start.get(i))); });
  let top1 = now, kept = at.slice();
  const turns = Math.min(260000, list.length * 5000);
  for (let k = 0; k < turns; k++) {
    const x = list[Math.floor(random() * list.length)], was = at[x], mark = (was + 1 + Math.floor(random() * 2)) % 3, gain = put(x, mark), heat = 45 * (1 - k / turns) + 1;
    if (gain < 0 && random() > Math.exp(gain / heat)) put(x, was);
    else if ((now += gain) > top1 && fair()) { top1 = now; kept = at.slice(); }
  }
  return new Map(spots.map((i, k) => [i, KEYS[kept[list[k]]]]));
}
const solved = new Map(), FLIP = { dream: 'dream', plump: 'strange', strange: 'plump' };
function crowned(spots, blend, quick) {
  if (blend === 'strange') return new Map([...crowned(spots, 'plump', quick)].map(([i, mark]) => [i, FLIP[mark]]));
  const kind = blend || 'plump', { top, left, w } = bounds(spots), rel = i => (rowOf(i) - top) * w + colOf(i) - left;
  const key = `${kind},${+!!quick},${w},${spots.map(rel).sort((a, b) => a - b).join()}`;
  if (!solved.has(key)) {
    const start = lined(spots, kind), seeds = new Set(squares(start, spots).flat().filter(i => start.get(i) === 'dream')).size;
    const at = quick || seeds >= Math.floor(spots.length * 2 / 3) ? start : refined(spots, start, kind);
    const n = mark => spots.filter(i => at.get(i) === mark).length;
    solved.set(key, new Map(spots.map(i => [rel(i), n('strange') > n('plump') ? FLIP[at.get(i)] : at.get(i)])));
  }
  return new Map(spots.map(i => [i, solved.get(key).get(rel(i))]));
}
function row(p, s) {
  const [many, few, a, b] = p < s ? ['strange', 'plump', p, s - p] : ['plump', 'strange', s, p - s];
  return Array.from({ length: a }, (_, k) => [many, ...(k && k < b ? [many] : []), few]).flat().concat(b ? [many] : []);
}
function nested(id, have, cells) {
  const p = Math.min(have.plump, have.strange * 2), s = Math.min(have.strange, have.plump * 2), n = Math.min(p + s, Math.floor(cells / 3));
  if (n < 2) return pattern('dream', [id], rect(12, 12, 2, 2));
  const few = Math.min(Math.max(Math.round(n * s / (p + s)), Math.ceil(n / 3)), Math.floor(n * 2 / 3)), forms = [];
  for (let k = 1; k <= n >> 1; k++) {
    const rows = Array.from({ length: k }, (_, j) => {
      const share = v => Math.floor(v * (j + 1) / k) - Math.floor(v * j / k), long = share(n), odd = share(few);
      return [long - odd, odd];
    });
    if (rows.every(([a, b]) => a && b && a <= b * 2 && b <= a * 2 && a + b <= SIDE)) forms.push(rows);
  }
  const wide = rows => Math.max(...rows.map(([a, b]) => a + b)), rows = forms.reduce((a, b) => wide(b) + b.length * 3 < wide(a) + a.length * 3 ? b : a);
  return rows.flatMap(([a, b], k) => [0, 1, 2].flatMap(y => row(a, b).map((mark, x) => ({ i: (12 + k * 3 + y) * COLS + 12 + x, crop: id, mark: y === 1 ? mark : 'dream' }))));
}
function pattern(goal, kinds, spots, free, ratio) {
  if (!spots.length) return [];
  const { top, left, w, h } = bounds(spots), n = kinds.length;
  if (!mixed(goal) && n > 1) {
    const least = goal === 'dream' ? 2 : 1, wide = goal === 'dream' ? w >= 4 || h < 4 : w >= h, half = Math.ceil(n / 2);
    const long = wide ? w : h, edge = Math.max(Math.min(Math.round(long * half / n), long - least), least);
    const first = i => (wide ? colOf(i) - left : rowOf(i) - top) < edge;
    return [...pattern(goal, kinds.slice(0, half), spots.filter(first), free, ratio), ...pattern(goal, kinds.slice(half), spots.filter(i => !first(i)), free, ratio)];
  }
  if (goal === 'dream') {
    const at = crowned(spots, ratio, free === 'quick');
    return spots.map(i => ({ i, crop: kinds[0], mark: at.get(i) }));
  }
  const rows = goal === 'both' && w > 1 && n > 1 && n <= h && bands(h, n, ratio);
  const skip = n < 4 ? 1 : n === 4 ? Math.min(w, 2) : free ? 3 : Math.min(w, Math.max(3, Math.ceil((n - w) / (h - 1 || 1))));
  const parts = Math.max(1, Math.min(w >> 1, h === 1 ? w : Math.ceil(n / h)));
  return spots.map(i => {
    const r = rowOf(i) - top, c = colOf(i) - left;
    if (goal === 'strange') return { i, crop: kinds[(free ? rowOf(i) * skip + colOf(i) : r * skip + c) % n], mark: goal };
    if (rows) return { i, crop: kinds[rows[r]], mark: goal };
    if (goal === 'both') return { i, crop: kinds[(free ? rowOf(i) : r * parts + Math.floor(c * parts / w)) % n], mark: goal };
    return { i, crop: kinds[0], mark: goal };
  });
}
const rect = (r, c, w, h) => Array.from({ length: w * h }, (_, k) => (r + Math.floor(k / w)) * COLS + c + k % w);
function samples() {
  const list = [
    ['plump', ['tomato', 'melon'], rect(15, 21, 8, 4)],
    ['strange', ['rice', 'wheat'], rect(15, 30, 4, 4)],
    ['both', ['corn', 'straw'], rect(20, 21, 4, 4)],
    ['dream', ['carrot'], rect(20, 26, 4, 3)],
    ['plump', ['chili'], [...rect(20, 32, 2, 1), ...rect(21, 31, 4, 2), ...rect(23, 32, 2, 1)], true],
  ];
  return [{ name: '농장 1', limit: MAX, scares: [], fields: list.map(([goal, crops, spots, free], k) => ({ id: k + 1, name: `밭 ${k + 1}`, goal, crops, free, cells: pattern(goal, crops, spots, free) })) }];
}

const KEY = 'petit-farm';
let state = { v: 4, cur: 0, layouts: samples(), names: {}, custom: [], order: [], brush: { goal: 'plump', crops: ['tomato'], size: [3, 3], shape: 'rect', count: 36, have: { plump: 2, strange: 1 } }, view: 'same', feed: {} };
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  if (saved?.v === 4) state = { ...state, ...saved, custom: saved.custom.filter(c => /^my\d+$/.test(c.id)).map(c => ({ ...c, color: /^#[\da-f]{6}$/i.test(c.color) ? c.color : '#2E9C8F' })) };
} catch {}
if (!['same', 'mix', 'quad'].includes(state.view)) state.view = 'same';
state.brush = { ...state.brush, have: { plump: 2, strange: 1, ...state.brush.have } };
state.feed = { mode: 'spot', count: 30, first: 'both', by: 'any', crops: [], ...state.feed };
let sel = null, brushCrop = null, editing = null, tab = 'plan', zoom = 3, cursor = (ROWS / 2) * COLS + COLS / 2, keys = false;

const plan = () => state.layouts[state.cur];
const crops = () => [...CROPS, ...state.custom];
const crop = id => crops().find(c => c.id === id);
const nameOf = c => state.names[c.id] || c.name;
const mine = c => c.id.startsWith('my');
const group = c => mine(c) ? 0 : c.days;
const rank = c => { const k = state.order.indexOf(c.id); return k < 0 ? 999 : k; };
const sorted = list => [...list].sort((a, b) => rank(a) - rank(b));
const used = () => plan().fields.reduce((n, f) => n + f.cells.length, 0);
const field = () => sel && plan().fields.find(f => f.id === sel.id);
const cell = () => sel && sel.i != null ? field().cells.find(x => x.i === sel.i) : null;
function gridOf() {
  const g = Array(COLS * ROWS).fill(null);
  plan().fields.forEach(f => f.cells.forEach(x => { g[x.i] = { f, x }; }));
  return g;
}
const scare = i => plan().scares.includes(i);
function bounds(spots) {
  const rs = spots.map(rowOf), cs = spots.map(colOf), top = Math.min(...rs), left = Math.min(...cs);
  return { top, left, w: Math.max(...cs) - left + 1, h: Math.max(...rs) - top + 1 };
}

const past = new Map();
function remember() {
  const p = plan(), h = past.get(p) || [];
  h.push(JSON.stringify([p.fields, p.scares]));
  if (h.length > 60) h.shift();
  past.set(p, h);
}
let sayTimer;
function say(text) {
  $('say').textContent = text;
  clearTimeout(sayTimer);
  sayTimer = setTimeout(() => { $('say').textContent = ''; }, 3500);
}

function around(i) {
  const out = [], r = rowOf(i), c = colOf(i);
  for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++)
    if ((y !== r || x !== c) && y >= 0 && y < ROWS && x >= 0 && x < COLS) out.push(y * COLS + x);
  return out;
}
const beside = i => around(i).filter(j => rowOf(j) === rowOf(i) || colOf(j) === colOf(i));
function guards(spots = plan().scares) {
  const ground = new Set(plan().fields.flatMap(f => f.cells.map(x => x.i))), taken = new Set();
  spots.forEach(s => ground.delete(s));
  const walk = (from, land) => {
    const steps = new Map(from.map(i => [i, 0]));
    for (const [i, n] of steps) for (const j of beside(i)) if (land.has(j) && !steps.has(j)) steps.set(j, n + 1);
    return steps;
  };
  return spots.map(s => {
    const down = i => Math.abs(rowOf(i) - rowOf(s)), side = i => Math.abs(colOf(i) - colOf(s));
    const far = i => down(i) + side(i), straight = i => down(i) ** 2 + side(i) ** 2;
    for (const start of around(s).filter(i => ground.has(i)).sort((a, b) => far(a) - far(b) || b - a)) {
      const whole = walk([start], ground), doors = beside(s).filter(i => whole.has(i)), steps = walk(doors.length ? doors : [start], whole);
      const got = [...steps.keys()].filter(i => !taken.has(i)).sort((a, b) => steps.get(a) - steps.get(b) || straight(a) - straight(b)).slice(0, WATCH);
      if (!got.length) continue;
      got.forEach(i => taken.add(i));
      return new Set(got);
    }
    return new Set();
  });
}
function study(list = plan().fields.flatMap(f => f.cells)) {
  const g = new Map(list.map(x => [x.i, x])), quad = new Set(), info = new Map();
  list.forEach(({ i }) => {
    if (colOf(i) === COLS - 1) return;
    const q = [i, i + 1, i + COLS, i + COLS + 1].map(j => g.get(j));
    if (q.some(x => !x || x.crop !== q[0].crop)) return;
    if (q.map(x => x.mark).sort().join() === 'dream,dream,plump,strange') q.forEach(x => quad.add(x.i));
  });
  list.forEach(x => {
    const near = around(x.i).map(j => g.get(j)).filter(Boolean), other = near.filter(y => y.crop !== x.crop);
    const same = near.length - other.length, mix = new Set(other.map(y => y.crop)).size;
    const ok = quad.has(x.i) || { plump: same > 0, strange: mix > 0, both: same > 0 && mix > 0, dream: false }[x.mark];
    info.set(x.i, { same, mix, ok, quad: quad.has(x.i), seed: quad.has(x.i) && x.mark === 'dream' });
  });
  return info;
}

const WORTH = { plump: x => x.same, strange: x => x.mix, both: x => x.same + x.mix };
function gather(full, n) {
  const on = new Set(full), near = i => around(i).filter(j => on.has(j)).length;
  const poorest = () => [...on].reduce((a, b) => near(b) < near(a) ? b : a);
  while (on.size > n) on.delete(poorest());
  for (;;) {
    let move = null;
    for (const from of [...on]) {
      const had = near(from);
      if (had > 5) continue;
      on.delete(from);
      for (const to of new Set([...on].flatMap(around))) if (!on.has(to) && near(to) - had > (move?.gain || 0)) move = { from, to, gain: near(to) - had };
      on.add(from);
    }
    if (!move) return [...on];
    on.delete(move.from);
    on.add(move.to);
  }
}
const kindsIn = cells => new Set(cells.map(x => x.crop)).size;
const found = new Map();
function best(goal, crops, n, ratio) {
  const key = [goal, n, ratio, ...crops].join();
  if (found.has(key)) return found.get(key);
  let top = { worth: -Infinity };
  for (let h = 1; h <= Math.min(n, SIDE); h++) for (let w = Math.ceil(n / h); w <= SIDE; w++) {
    const full = rect(12, 12, w, h), gap = w * h - n, shapes = [];
    if (gap < w) shapes.push(full.slice(0, n));
    if (gap < h) shapes.push(full.filter(i => colOf(i) < 11 + w || rowOf(i) < 12 + h - gap));
    if (goal === 'plump' && n > 1 && Math.abs(w - h) < 3 && gap <= n / 2) shapes.push(gather(full, n));
    shapes.forEach(spots => {
      const cells = pattern(goal, crops, spots, false, ratio), info = [...study(cells).values()];
      const worth = (info.filter(x => x.ok).length + kindsIn(cells)) * 1000 + info.reduce((a, x) => a + WORTH[goal](x), 0) - (goal === 'plump' ? 0 : (w + h) * 20);
      if (worth > top.worth) top = { worth, cells };
    });
  }
  found.set(key, top.cells);
  return top.cells;
}
function auto() {
  const { goal, crops, count, ratio } = state.brush, n = crops.length, dream = goal === 'dream';
  if (!dream && (mixed(goal) || n === 1)) return best(goal, crops, count, ratio);
  const blocks = crops.map((id, k) => Math.floor(count / n) + (k < count % n)).flatMap((size, k) => dream ? [nested(crops[k], state.brush.have, size)] : size ? [best(goal, [crops[k]], size)] : []);
  const boxes = blocks.map(b => bounds(b.map(x => x.i))), w = Math.max(...boxes.map(b => b.w)), h = Math.max(...boxes.map(b => b.h));
  const across = n < 4 ? n : Math.ceil(Math.sqrt(n));
  return blocks.flatMap((b, k) => b.map(x => ({ ...x, i: x.i + (Math.floor(k / across) * h + 1 - boxes[k].top) * COLS + k % across * w + 1 - boxes[k].left })));
}

const view = $('view'), map = $('map');
map.style.setProperty('--cols', COLS);
map.style.setProperty('--rows', ROWS);
function icon(c) {
  return `<svg class="ico" viewBox="0 0 32 32"${mine(c) ? ` style="color:${c.color}"` : ''} aria-hidden="true"><use href="#i-${mine(c) ? 'sprout' : c.id}"/></svg>`;
}
const ODD = {
  rice: ['B98A1E', 'B8481F', 'E9BC45', 'F08A50'],
  wheat: ['B57A1F', 'B33A2A', 'E8AE4A', 'EE6B52'],
  chili: ['A01D17', 'C2630F', 'DB3A2D', 'F79A3E'],
  garlic: ['B9A98A', '6B4A8C', 'F2EADA', 'B794D6'],
  dragon: ['B02660', 'BF8A10', 'EA4F8B', 'F7CF45'],
  tomato: ['B92A1C', 'A82766', 'EE4E37', 'EE6FAE'],
  carrot: ['C9650C', '9E2230', 'F8953A', 'E4525A'],
  potato: ['93642F', '8E2F3A', 'D3A163', 'D9737A'],
  cabbage: ['3F7F26', '5A3A86', '74B84C', '8F68BD', '5DA23B', '7A53AB', 'B2DD84', 'CDB0E8'],
  corn: ['C58C0A', '5E3A8C', 'FACF3E', 'A77BD0'],
  pine: ['C48309', 'A32A2E', 'F7C52E', 'EC6A52', 'B5780C', '8E1F26'],
  melon: ['7BA336', 'C49A1E', 'B5D967', 'F3D658'],
  straw: ['AF2034', 'E08A9B', 'EF4B5F', 'FFEDEE', 'FFE08A', 'E0566C'],
  eggplant: ['432471', '9A4FA0', '7A52B5', 'E0A3DC'],
  cucumber: ['2B6B2B', 'B98512', '57A847', 'F0C93F'],
  blue: ['2F4399', 'A8325E', '6381DE', 'EF7FA5', '26357A', '8A2148'],
  passion: ['5A2257', 'B98512', '8F4389', 'F2C53D'],
};
const drawn = c => $('i-' + (mine(c) ? 'sprout' : c.id)).innerHTML.replace(/currentColor/g, c.color);
function odd(c) {
  const dye = ODD[c.id] || [], one = drawn(c).replace(/#([\dA-F]{6})/g, (all, hex) => dye.includes(hex) ? '#' + dye[dye.indexOf(hex) + 1] : all);
  return [[-1, 0], [14, 0], [6.5, 13]].map(([x, y]) => `<svg x="${x}" y="${y}" width="19" height="19" viewBox="0 0 32 32">${one}</svg>`).join('');
}
const grain = (x, y, a, dark, light) => `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse rx="4.3" ry="4.9" fill="${dark}"/><ellipse cx="-.5" cy="-.5" rx="3.4" ry="4" fill="${light}"/><ellipse cx="-1.4" cy="-1.8" rx=".9" ry="1.4" fill="#fff" fill-opacity=".5"/></g>`;
const FAT = {
  rice: '<path fill="none" stroke="#6E8F2E" stroke-width="2.2" stroke-linecap="round" d="M14 27C6 18 6 5 17 4"/>' + [[18, 5, 70], [24, 8.5, 30], [17.5, 12, 10], [25, 16, 5], [18.5, 20, 0]].map(g => grain(...g, '#B98A1E', '#F2C64E')).join(''),
  wheat: '<path fill="none" stroke="#B57A1F" stroke-width="1.3" stroke-linecap="round" d="M8 9L5 3M24 9l3-6M7.500 15L3.500 10M24.500 15l4-5"/>' + [[11.8, 20, -24], [20.2, 20, 24], [11.8, 13.5, -24], [20.2, 13.5, 24], [16, 6.5, 0]].map(g => grain(...g, '#B57A1F', '#EDB64F')).join(''),
  chili: '<path fill="#A01D17" d="M10 9c6-4 17-1 17 7.500C27 23 20 27 13 26c-5-.8-6.500-6-2.500-7.500 2-.6 3 1.500 1.500 2.500 2 .5 3-1.500 2-4-1-2.600-5.500-5-4-8z"/><path fill="#DB3A2D" d="M12 9.500c5-2.500 13.500-.5 13.500 6.800 0 5-5 8-9.500 8.200 1.500-3 .8-6-1-8.500-1.500-2-4.200-4.200-3-6.500z"/><ellipse cx="21" cy="13.500" rx="1.600" ry="3" fill="#fff" fill-opacity=".45" transform="rotate(-24 21 13.500)"/><path fill="#356620" d="M9 11c0-3.500 2.500-5.500 6-6l1-4 3 1-.8 3.300c4.300.3 6.800 2.700 6.800 6-3-1.300-4.600-1.200-6.500.2-1.700-1.700-3.300-1.800-5 0C12 10 10.700 10 9 11z"/>',
  blue: '<circle cx="16" cy="13.500" r="11" fill="#2F4399"/><circle cx="15.500" cy="13" r="9.900" fill="#6381DE"/><path fill="#26357A" d="M16 4.500l2 3.800 4.300.4-3.300 2.900 1 4.300-4-2.300-4 2.300 1-4.300-3.300-2.900 4.300-.4z"/><ellipse cx="9" cy="15" rx="1.500" ry="3" fill="#fff" fill-opacity=".45" transform="rotate(20 9 15)"/>',
  cucumber: '<path fill="#2B6B2B" d="M16 1c7 0 10 5.500 10 12.500S23 26.500 16 26.500 6 20.500 6 13.500 9 1 16 1z"/><path fill="#57A847" d="M15.700 2.200c6 0 8.800 5 8.800 11.300S21.700 25 15.700 25 7.300 19.800 7.300 13.500s2.400-11.300 8.400-11.300z"/><path fill="none" stroke="#A5D98A" stroke-width="1.400" stroke-linecap="round" d="M11.500 8v11M16 5v17M20.500 8v11"/>',
};
const fat = c => (FAT[c.id] || `<svg x="${WIDE.includes(c.id) ? 2 : 4}" y="0" width="${WIDE.includes(c.id) ? 28 : 24}" height="26" viewBox="0 0 32 32" preserveAspectRatio="none">${drawn(c)}</svg>`)
  + '<path fill="#5B3A22" d="M3.500 31.500c.5-4.500 5-7 12.500-7s12 2.500 12.500 7z"/><path fill="#356620" d="M16 28.500C10 30.500 3.500 27.500 1.500 20 9 19.500 14 22.500 16 28.500zM16 28.500c6 2 12.500-1 14.500-8.500C23 19.500 18 22.500 16 28.500z"/><path fill="#5DA23B" d="M15 27.500C10.500 28.300 6 26 3.500 21.300 9 21.500 13 23.500 15 27.500zM17 27.500c4.500.8 9-1.500 11.500-6.200C23 21.500 19 23.500 17 27.500z"/>';
const WIDE = ['corn', 'carrot', 'pine', 'garlic'];
const special = (c, mark) => mark === 'plump' ? fat(c) : mark === 'strange' ? odd(c) : '';
const SCARE = '<svg class="ico" viewBox="0 0 32 32" aria-hidden="true"><use href="#i-scare"/></svg>';
const edges = (i, has) => [has(i - COLS) && 'n', has(i + COLS) && 's', colOf(i) > 0 && has(i - 1) && 'w', colOf(i) < COLS - 1 && has(i + 1) && 'e'].filter(Boolean).join(' ');
const roleOf = (x, goal) => goal !== 'dream' ? '' : x.mark === goal ? '씨앗' : GOALS[x.mark];
function tile(x, has, cls = '', mark = '', role = '') {
  const d = document.createElement('div');
  d.className = `on m-${x.mark} ${edges(x.i, has)} ${cls} ${role && 'role'}`;
  d.style.cssText = `--r:${rowOf(x.i)};--c:${colOf(x.i)}`;
  const own = role && special(crop(x.crop), x.mark);
  d.innerHTML = (own ? `<svg class="ico" viewBox="0 0 32 32" aria-hidden="true">${own}</svg>` : icon(crop(x.crop))) + (role && `<b>${role}</b>`) + (mark === '' ? '' : `<i>${mark}</i>`);
  return d;
}
function post(i, count, cls = '') {
  const d = document.createElement('div');
  d.className = `post ${cls} ${count ? '' : 'idle'}`;
  d.style.cssText = `--r:${rowOf(i)};--c:${colOf(i)}`;
  d.innerHTML = `${SCARE}<i>${count}</i>`;
  return d;
}
const fence = cells => [...cells].map(i => {
  const d = document.createElement('div');
  d.className = `fence ${edges(i, j => cells.has(j))}`;
  d.style.cssText = `--r:${rowOf(i)};--c:${colOf(i)}`;
  return d;
});
const fed = () => plan().fields.flatMap(f => f.cells.filter(x => f.goal !== 'dream' || x.mark === 'dream'));
const feedOrder = () => {
  const planted = new Set(fed().map(x => x.crop));
  return [...new Set([...state.feed.crops, ...sorted(crops()).map(c => c.id)])].filter(id => planted.has(id));
};
function pours(spots) {
  const on = new Set(spots), seen = new Map();
  for (const i of spots) for (const [h, w] of [[2, 3], [3, 2]]) for (let k = 0; k < h * w; k++) {
    const top = rowOf(i) - Math.floor(k / w), left = colOf(i) - k % w;
    const list = rect(0, 0, w, h).map(j => [top + rowOf(j), left + colOf(j)]).filter(([r, c]) => c >= 0 && c < COLS && on.has(r * COLS + c)).map(([r, c]) => r * COLS + c);
    seen.set(list.join(), list);
  }
  return [...seen.values()];
}
function feeding(info) {
  const aim = state.feed.first, aims = { both: Object.keys(GOALS), strange: ['strange', 'both'], plump: ['plump', 'both'] }[aim];
  const { mode, count } = state.feed, first = state.feed.by === 'crop' ? feedOrder() : [];
  const worth = x => {
    const { ok, same, mix, seed } = info.get(x.i), k = first.indexOf(x.crop), lead = ok * 1e5 + (k < 0 ? 0 : 99 - k) * 1000;
    return seed ? lead + 900 : lead + aims.includes(x.mark) * 500 + { both: same + mix * 3, strange: mix * 10 + same, plump: same * 10 + mix }[aim];
  };
  const line = fed().map(x => [x.i, worth(x)]).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  if (mode === 'count') {
    const value = new Map(line), got = new Map(), each = pours([...value.keys()]), end = Math.min(count, line.length);
    while (got.size < end) {
      let top = { mean: -1, list: [line.find(([i]) => !got.has(i))[0]] };
      for (const p of each) {
        const list = p.filter(i => !got.has(i)), mean = list.reduce((n, i) => n + value.get(i), 0) / list.length;
        if (list.length && list.length <= end - got.size && mean > top.mean) top = { mean, list };
      }
      top.list.forEach(i => got.set(i, 'feed'));
    }
    return got;
  }
  const upTo = n => line.findLastIndex(x => x[1] === line[n - 1][1]) + 1;
  const top = line.length && upTo(Math.ceil(line.length / 4)), next = line.length && upTo(Math.ceil(line.length * 2 / 3));
  return new Map(line.slice(0, next).map(([i], k) => [i, k < top ? 'feed' : 'feed next']));
}
const bloomIcon = '<svg class="ico" viewBox="0 0 32 32" aria-hidden="true"><use href="#i-bloom"/></svg>';
const tints = id => (RADIANT[id] || '').split(' ').filter(Boolean).map((word, k) => {
  const [, tint, own] = word.match(/(\D+)(\d?)/), [name, base] = CROWNS[tint];
  return { tint, name, hue: id === 'melon' && tint === 'aqua' ? 'teal' : base, need: +own || (k < 3 ? 2 : 4) };
});
const tintOf = f => f.goal === 'dream' && cropsOf(f).length === 1 && tints(cropsOf(f)[0]).find(x => x.tint === f.ring);
function blooms() {
  const taken = new Set([...plan().fields.flatMap(f => f.cells.map(x => x.i)), ...plan().scares]), out = new Map();
  plan().fields.forEach(f => {
    const own = tintOf(f);
    if (own) f.cells.flatMap(x => around(x.i)).forEach(i => { if (!taken.has(i) && !out.has(i)) out.set(i, own.hue); });
  });
  return out;
}
function drawMap(info) {
  const stats = tab === 'stats', feed = tab === 'feed' && feeding(info);
  const watch = guards();
  $('scares').replaceChildren(...watch.flatMap((cells, k) => [...(feed ? [] : fence(cells)), post(plan().scares[k], cells.size)]));
  $('watch').textContent = watch.reduce((n, c) => n + c.size, 0);
  $('watchBox').hidden = !watch.length;
  const ring = blooms();
  $('bloomBox').hidden = !ring.size;
  $('bloom').textContent = `${ring.size}칸`;
  $('blooms').replaceChildren(...[...ring].map(([i, hue]) => {
    const d = document.createElement('div');
    d.className = `bloom h-${hue}`;
    d.style.cssText = `--r:${rowOf(i)};--c:${colOf(i)}`;
    d.innerHTML = bloomIcon;
    return d;
  }));
  $('fields').replaceChildren(...plan().fields.flatMap(f => {
    const has = new Set(f.cells.map(x => x.i));
    return f.cells.map(x => {
      const me = info.get(x.i);
      const cls = [sel?.id === f.id && 'sel', sel?.i === x.i && 'one', stats && state.view === 'quad' && !me.quad && 'dim', feed && (feed.get(x.i) || 'dim')].filter(Boolean).join(' ');
      return tile(x, j => has.has(j), cls, stats && ['same', 'mix'].includes(state.view) ? me[state.view] : '', roleOf(x, f.goal));
    });
  }));
}
function ghost(cells, cls = '', goal = '') {
  const has = new Set(cells.map(x => x.i));
  $('ghost').replaceChildren(...cells.map(x => tile(x, j => has.has(j), cls, '', roleOf(x, goal))));
}

function setZoom(k, x = view.clientWidth / 2, y = view.clientHeight / 2) {
  const box = map.getBoundingClientRect(), out = view.getBoundingClientRect(), before = ZOOMS[zoom];
  const px = (out.left + x - box.left) / before, py = (out.top + y - box.top) / before;
  zoom = Math.min(Math.max(k, 0), ZOOMS.length - 1);
  map.style.setProperty('--cell', ZOOMS[zoom] + 'px');
  map.classList.toggle('small', ZOOMS[zoom] < 30);
  const now = map.getBoundingClientRect();
  view.scrollBy(now.left + px * ZOOMS[zoom] - out.left - x, now.top + py * ZOOMS[zoom] - out.top - y);
  $('zoomOut').disabled = zoom === 0;
  $('zoomIn').disabled = zoom === ZOOMS.length - 1;
}
function showAll() {
  const spots = [...plan().scares, ...blooms().keys(), ...plan().fields.flatMap(f => f.cells.map(x => x.i))];
  const b = spots.length ? bounds(spots) : { top: ROWS / 2 - 4, left: COLS / 2 - 6, w: 12, h: 8 };
  setZoom(Math.max(0, ZOOMS.findLastIndex(s => s < 60 && s * (b.w + 2) <= view.clientWidth && s * (b.h + 2) <= view.clientHeight)));
  const s = ZOOMS[zoom];
  view.scrollTo((b.left + b.w / 2) * s - view.clientWidth / 2, (b.top + b.h / 2) * s - view.clientHeight / 2);
}
view.addEventListener('wheel', e => {
  if (!e.ctrlKey) return;
  e.preventDefault();
  const out = view.getBoundingClientRect();
  setZoom(zoom + (e.deltaY < 0 ? 1 : -1), e.clientX - out.left, e.clientY - out.top);
}, { passive: false });

const nudges = {};
function nudge(n) {
  if (!nudges[n]) {
    nudges[n] = [];
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) nudges[n].push([y, x]);
    nudges[n].sort((a, b) => a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2);
  }
  return nudges[n];
}
function settle(shape, skip, moves) {
  const g = gridOf();
  for (const [dy, dx] of moves) {
    const to = shape.map(([r, c]) => [r + dy, c + dx]);
    if (to.every(([r, c]) => r >= 0 && r < ROWS && c >= 0 && c < COLS && !scare(r * COLS + c) && (!g[r * COLS + c] || g[r * COLS + c].f === skip))) return to.map(([r, c]) => r * COLS + c);
  }
  return null;
}
function aim(i) {
  const b = state.brush, model = b.shape === 'auto' && auto(), box = model ? bounds(model.map(x => x.i)) : { w: b.size[0], h: b.size[1] };
  const r = rowOf(i) - Math.floor((box.h - 1) / 2), c = colOf(i) - Math.floor((box.w - 1) / 2);
  const shape = model ? model.map(x => [rowOf(x.i) - box.top + r, colOf(x.i) - box.left + c]) : Array.from({ length: box.w * box.h }, (_, k) => [r + Math.floor(k / box.w), c + k % box.w]);
  const spots = settle(shape, null, nudge(Math.ceil(Math.max(box.w, box.h) / 2) + 1));
  const to = spots || shape.map(([y, x]) => y >= 0 && y < ROWS && x >= 0 && x < COLS ? y * COLS + x : null);
  const cells = model ? model.map((x, k) => ({ ...x, i: to[k] })).filter(x => x.i != null) : pattern(b.goal, b.crops, to.filter(x => x != null), false, shareOf(b));
  return { cells, free: shape.length < box.w * box.h || box.w > SIDE, why: lacking(b) ? '작물 2종 이상 필요' : spots ? '' : '놓을 자리 없음' };
}
function hover(i) {
  const b = state.brush;
  if (i != null && tab === 'stats') return neighbors(i);
  if (i == null || sel || tab !== 'plan') return ghost([]);
  const t = gridOf()[i];
  if (scare(i)) return ghost([]);
  if (b.shape === 'scare') {
    const cells = guards([...plan().scares, i]).at(-1);
    return $('ghost').replaceChildren(...fence(cells), post(i, cells.size, 'on-hover'));
  }
  if (b.shape === 'erase') return ghost(t ? [t.x] : [], 'bad');
  if (b.shape === 'free') return ghost(t ? [{ ...t.x, crop: active() }] : sow(i));
  if (t) return ghost([]);
  const a = aim(i);
  ghost(a.cells, a.why ? 'bad' : '', b.goal);
}
function neighbors(i) {
  const g = gridOf(), t = g[i];
  $('ghost').replaceChildren(...(t ? [i, ...around(i).filter(j => g[j])] : []).map(j => {
    const d = document.createElement('div');
    d.className = `near ${j === i ? '' : g[j].x.crop === t.x.crop ? 'm-plump' : 'm-strange'}`;
    d.style.cssText = `--r:${rowOf(j)};--c:${colOf(j)}`;
    return d;
  }));
}
const lacking = t => mixed(t.goal) && cropsOf(t).length < 2;
const active = () => state.brush.crops.includes(brushCrop) ? brushCrop : state.brush.crops[0];
const sow = i => pattern(state.brush.goal, mixed(state.brush.goal) ? state.brush.crops : [active()], [i], true);
function addField(cells, free, ratio, blend = state.brush.blend || 'plump') {
  const p = plan(), b = state.brush, id = Math.max(0, ...p.fields.map(f => f.id)) + 1;
  const f = { id, name: `밭 ${id}`, goal: b.goal, crops: [...b.crops], ratio, blend, ring: b.ring, free, cells };
  p.fields.push(f);
  return f;
}
function plant(i) {
  const a = aim(i);
  if (a.why) { say(a.why); return; }
  remember();
  addField(a.cells, a.free, state.brush.ratio || 'even', state.brush.shape === 'auto' ? '' : undefined);
  changed();
}
let kept = false;
function keep() { if (!kept) { remember(); kept = true; } }
function joining(f, x) {
  if (!mixed(f.goal)) return x;
  const at = j => f.cells.find(y => y.i === j)?.crop, near = beside(x.i), both = f.goal === 'both';
  const side = near.filter(j => rowOf(j) === rowOf(x.i)).map(at).filter(Boolean);
  const line = near.filter(j => rowOf(j) !== rowOf(x.i)).map(at).filter(Boolean);
  if (both && side.length) return { ...x, crop: side[0] };
  const avoid = both ? line : [...side, ...line];
  return { ...x, crop: [x.crop, ...f.crops].find(id => !avoid.includes(id)) || x.crop };
}
function remark(f, done) {
  if (f.goal !== 'dream') return;
  new Set(f.cells.map(x => x.crop)).forEach(id => {
    const own = f.cells.filter(x => x.crop === id);
    pattern('dream', [id], own.map(x => x.i), done || 'quick', f.blend).forEach((x, k) => { own[k].mark = x.mark; });
  });
}
function draw(i, stroke) {
  const g = gridOf(), b = state.brush, t = g[i];
  if (scare(i)) return stroke;
  if (t) {
    const id = active();
    if (t.x.crop === id) return stroke;
    keep();
    t.x.crop = id;
    remark(t.f);
    changed();
    return stroke;
  }
  keep();
  const near = beside(i).map(j => g[j]?.f);
  const f = stroke || near.find(f => f?.free && f.goal === b.goal && f.crops.join() === b.crops.join() && (b.goal !== 'dream' || (f.blend || 'plump') === (b.blend || 'plump')));
  if (f) f.cells.push(...sow(i).map(x => joining(f, x)));
  const made = f || addField(sow(i), true);
  remark(made);
  changed();
  return made;
}
function erase(i) {
  const t = gridOf()[i], p = plan();
  if (!t) return;
  t.f.cells = t.f.cells.filter(x => x !== t.x);
  t.f.free = true;
  if (!t.f.cells.length) p.fields = p.fields.filter(f => f !== t.f);
  changed();
}

function press(i) {
  const t = gridOf()[i];
  if (!t) {
    if (sel) pick(null);
    else if (scare(i)) return;
    else if (tab === 'plan' && state.brush.shape === 'scare') stand(i);
    else if (tab === 'plan') plant(i);
  } else if (sel?.id !== t.f.id) pick({ id: t.f.id, i: null });
  else pick({ id: t.f.id, i: sel.i === i ? null : i });
}
function pick(next) { sel = next; changed(); }
function at(e) {
  const b = map.getBoundingClientRect(), s = ZOOMS[zoom], r = Math.floor((e.clientY - b.top) / s), c = Math.floor((e.clientX - b.left) / s);
  return r >= 0 && r < ROWS && c >= 0 && c < COLS ? r * COLS + c : null;
}
function line(a, b) {
  const n = Math.max(Math.abs(rowOf(b) - rowOf(a)), Math.abs(colOf(b) - colOf(a)));
  return Array.from({ length: n }, (_, k) => Math.round(rowOf(a) + (rowOf(b) - rowOf(a)) * (k + 1) / n) * COLS + Math.round(colOf(a) + (colOf(b) - colOf(a)) * (k + 1) / n));
}
let drag = null, pinch = null;
const fingers = new Map();
const span = () => {
  const [a, b] = [...fingers.values()], out = view.getBoundingClientRect();
  return { gap: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), x: (a.clientX + b.clientX) / 2 - out.left, y: (a.clientY + b.clientY) / 2 - out.top };
};
map.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch') fingers.set(e.pointerId, e);
  if (fingers.size > 1) {
    e.preventDefault();
    map.setPointerCapture(e.pointerId);
    if (drag && ['draw', 'erase'].includes(drag.kind) && kept) $('undo').click();
    if (drag) drop();
    pinch = span();
    return;
  }
  const i = at(e);
  if (e.button > 1 || i == null) return;
  e.preventDefault();
  keys = false;
  view.focus({ preventScroll: true });
  map.setPointerCapture(e.pointerId);
  const t = gridOf()[i], shape = state.brush.shape, tool = e.button === 0 && tab === 'plan' && !sel;
  drag = { kind: 'pan', from: i, at: i, e, left: view.scrollLeft, top: view.scrollTop, moved: e.button === 1 };
  kept = false;
  if (tool && shape === 'erase') { drag.kind = 'erase'; wipe(i); }
  else if (scare(i) && e.button === 0) drag.kind = 'scare';
  else if (t && e.button === 0) Object.assign(drag, { kind: 'field', f: t.f });
  else if (tool && shape === 'free') { drag.kind = 'draw'; drag.stroke = draw(i); }
  if (!['field', 'scare'].includes(drag.kind)) ghost([]);
  cursor = i;
  drawCursor();
});
map.addEventListener('pointermove', e => {
  if (fingers.has(e.pointerId)) fingers.set(e.pointerId, e);
  if (pinch) {
    if (fingers.size < 2) return;
    const now = span(), step = now.gap > pinch.gap * 1.25 ? 1 : now.gap < pinch.gap / 1.25 ? -1 : 0;
    view.scrollBy(pinch.x - now.x, pinch.y - now.y);
    if (step) setZoom(zoom + step, now.x, now.y);
    pinch = { ...now, gap: step ? now.gap : pinch.gap };
    return;
  }
  if (!drag) return hover(at(e));
  const was = drag.e;
  drag.now = e;
  if (drag.kind === 'pan') {
    if (Math.hypot(e.clientX - was.clientX, e.clientY - was.clientY) > 4) drag.moved = true;
    if (!drag.moved) return;
    view.classList.add('grab');
    view.scrollTo(drag.left - e.clientX + was.clientX, drag.top - e.clientY + was.clientY);
    return;
  }
  const i = at(e), out = view.getBoundingClientRect();
  if (i == null || i === drag.at) return;
  if (!['field', 'scare'].includes(drag.kind) && (e.clientX < out.left || e.clientX > out.right || e.clientY < out.top || e.clientY > out.bottom)) return;
  const path = line(drag.at, i);
  drag.at = i;
  if (drag.kind === 'draw') path.forEach(j => { drag.stroke = draw(j, drag.stroke); });
  if (drag.kind === 'erase') path.forEach(wipe);
  if (['field', 'scare'].includes(drag.kind) && tab === 'plan') {
    if (!drag.moved) { drag.moved = true; view.classList.add('grab'); requestAnimationFrame(glide); }
    carry(i);
  }
});
function carry(i) {
  if (drag.kind === 'scare') {
    drag.to = gridOf()[i] || scare(i) && i !== drag.from ? null : i;
    const cells = drag.to == null ? new Set() : guards(plan().scares.map(s => s === drag.from ? i : s))[plan().scares.indexOf(drag.from)];
    $('ghost').replaceChildren(...(drag.to == null ? [] : [...fence(cells), post(i, cells.size, 'on-hover')]));
    return;
  }
  const dy = rowOf(i) - rowOf(drag.from), dx = colOf(i) - colOf(drag.from);
  drag.to = settle(drag.f.cells.map(x => [rowOf(x.i) + dy, colOf(x.i) + dx]), drag.f, nudge(3));
  ghost(drag.to ? drag.f.cells.map((x, k) => ({ ...x, i: drag.to[k] })) : [], '', drag.f.goal);
}
function glide() {
  if (!['field', 'scare'].includes(drag?.kind)) return;
  const b = view.getBoundingClientRect(), push = (v, lo, hi) => v < lo + 36 ? -9 : v > hi - 36 ? 9 : 0;
  const dx = push(drag.now.clientX, b.left, b.right), dy = push(drag.now.clientY, b.top, b.bottom);
  if (dx || dy) {
    view.scrollBy(dx, dy);
    const i = at(drag.now);
    if (i != null && i !== drag.at) { drag.at = i; carry(i); }
  }
  requestAnimationFrame(glide);
}
function drop() {
  const d = drag;
  drag = null;
  view.classList.remove('grab');
  ghost([]);
  return d;
}
function lift(e) {
  fingers.delete(e.pointerId);
  if (!fingers.size) pinch = null;
}
map.addEventListener('pointerup', e => {
  lift(e);
  if (!drag) return;
  const d = drop();
  if (d.kind === 'draw' && d.stroke?.goal === 'dream') { remark(d.stroke, true); changed(); }
  if (d.kind === 'pan' && !d.moved) press(d.from);
  if (d.kind === 'scare' && !d.moved) tap(d.from);
  else if (d.kind === 'scare' && d.to != null && d.to !== d.from) {
    remember();
    plan().scares[plan().scares.indexOf(d.from)] = d.to;
    changed();
  }
  if (d.kind === 'field' && d.at !== d.from && d.to) moveTo(d.f, d.to);
  else if (d.kind === 'field' && d.at === d.from && !d.moved) tap(d.from);
  if (e.pointerType !== 'touch' || tab === 'stats') hover(at(e));
});
map.addEventListener('pointercancel', e => { lift(e); if (drag) drop(); });
map.addEventListener('pointerleave', () => { if (!drag) ghost([]); });
function tap(i) {
  const shape = state.brush.shape;
  if (sel || tab !== 'plan' || !['free', 'scare'].includes(shape)) press(i);
  else if (shape === 'free') draw(i);
  else if (scare(i)) wipe(i);
  else stand(i);
}
function wipe(i) {
  if (scare(i)) {
    keep();
    plan().scares = plan().scares.filter(s => s !== i);
    changed();
  } else if (gridOf()[i]) { keep(); erase(i); }
}
function stand(i) {
  keep();
  plan().scares.push(i);
  if (gridOf()[i]) erase(i); else changed();
}
function moveTo(f, spots) {
  remember();
  f.cells.forEach((x, k) => { x.i = spots[k]; });
  pick(sel?.id === f.id ? { id: f.id, i: null } : sel);
}
function drawCursor() {
  $('cursor').hidden = !keys;
  $('cursor').style.cssText = `--r:${rowOf(cursor)};--c:${colOf(cursor)}`;
}
view.addEventListener('keydown', e => {
  const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
  if (!step && e.key !== 'Enter') return;
  e.preventDefault();
  keys = true;
  if (step) {
    const r = Math.min(Math.max(rowOf(cursor) + step[0], 0), ROWS - 1), c = Math.min(Math.max(colOf(cursor) + step[1], 0), COLS - 1);
    cursor = r * COLS + c;
  } else if (!sel && tab === 'plan' && state.brush.shape === 'free') { kept = false; draw(cursor); }
  else if (!sel && tab === 'plan' && state.brush.shape === 'erase') { kept = false; wipe(cursor); }
  else if (!sel && tab === 'plan' && state.brush.shape === 'scare') { kept = false; tap(cursor); }
  else press(cursor);
  drawCursor();
  $('cursor').scrollIntoView({ block: 'nearest', inline: 'nearest' });
  hover(cursor);
  const t = gridOf()[cursor];
  $('where').textContent = `${rowOf(cursor) + 1}행 ${colOf(cursor) + 1}열 ${t ? `${t.f.name} ${GOALS[t.x.mark]} ${nameOf(crop(t.x.crop))}` : scare(cursor) ? '허수아비' : '빈칸'}`;
});
let tabbed = false;
addEventListener('keydown', e => { tabbed = e.key === 'Tab'; }, true);
addEventListener('pointerdown', () => { tabbed = false; }, true);
view.addEventListener('focus', () => { keys = tabbed; drawCursor(); });
view.addEventListener('blur', () => { keys = false; drawCursor(); ghost([]); });

const target = () => cell() || field() || state.brush;
const goalOf = t => t.mark || t.goal;
const cropsOf = t => t.mark ? [t.crop] : [...new Set([...t.crops, ...(t.cells || []).map(x => x.crop)])];
const shareOf = t => goalOf(t) === 'dream' ? t.blend : t.ratio;
function repaint(f) { f.cells = pattern(f.goal, f.crops, f.cells.map(x => x.i), f.free, shareOf(f)); }
function setGoal(goal) {
  const t = target();
  if (sel) remember();
  if (t.mark) t.mark = goal;
  else {
    t.goal = goal;
    if (sel) repaint(t);
  }
  changed();
}
function setShare(key, value) {
  const t = target();
  if (t[key] === value) return;
  if (sel) remember();
  t[key] = value;
  if (sel && key !== 'ring') repaint(t);
  changed();
}
function reorder(list, id, to) {
  const next = list.filter(x => x !== id);
  next.splice(list.indexOf(to), 0, id);
  return next;
}
function setOrder(id, to) {
  const t = target();
  if (sel && !slide?.moved) remember();
  t.crops = reorder(cropsOf(t), id, to);
  if (sel) repaint(t);
  changed();
}
function setFeedOrder(id, to) {
  state.feed.crops = reorder(feedOrder(), id, to);
  changed();
}
let slide = null;
function chip(c, k, move) {
  const n = document.createElement('button');
  n.type = 'button';
  n.className = 'sort';
  n.innerHTML = `${icon(c)}<b>${k + 1}</b>`;
  n.title = nameOf(c);
  n.ariaLabel = `${k + 1}번째 ${nameOf(c)}, 왼쪽·오른쪽 화살표로 순서 변경`;
  n.dataset.sort = c.id;
  n.onpointerdown = e => { if (e.button === 0) slide = { id: c.id, box: n.parentElement, move, moved: false }; };
  n.onkeydown = e => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key], box = n.parentElement, to = step && box.children[k + step]?.dataset.sort;
    if (!step) return;
    e.preventDefault();
    if (!to) return;
    move(c.id, to);
    box.children[k + step].focus();
  };
  return n;
}
addEventListener('pointermove', e => {
  if (!slide) return;
  const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-sort]');
  if (!b || b.parentElement !== slide.box || b.dataset.sort === slide.id) return;
  slide.move(slide.id, b.dataset.sort);
  slide.moved = true;
});
['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => { slide = null; }));
function setCrop(id) {
  const t = target(), list = cropsOf(t), had = list.includes(id);
  if (had && list.length === 1) { if (!t.mark) say('작물 1종 이상 필요'); return; }
  if (sel) remember();
  if (t.mark) t.crop = id;
  else if (!had) {
    t.crops.push(id);
    brushCrop = id;
    if (sel) repaint(t);
  } else {
    const drawn = t.free && !mixed(t.goal) || !t.crops.includes(id);
    t.crops = list.filter(x => x !== id && (t.crops.includes(x) || !t.crops.some(y => y !== id)));
    if (sel && drawn) t.cells.forEach(x => { if (x.crop === id) x.crop = t.crops[0]; });
    else if (sel) repaint(t);
  }
  changed();
}
function setSize(w, h) {
  const f = field();
  w = Math.min(Math.max(w, 1), SIDE);
  h = Math.min(Math.max(h, 1), SIDE);
  if (!f) { state.brush.size = [w, h]; changed(); return; }
  const b = bounds(f.cells.map(x => x.i)), shape = Array.from({ length: w * h }, (_, k) => [b.top + Math.floor(k / w), b.left + k % w]);
  const spots = settle(shape, f, [[0, 0]]);
  if (!spots) { say('늘릴 자리 없음'); return; }
  remember();
  const old = new Map(f.cells.map(x => [x.i, x])), next = pattern(f.goal, f.crops, spots, false, shareOf(f));
  const steady = f.goal === 'plump' ? !f.crops[1] : f.goal === 'strange' && f.crops.length < 4;
  f.cells = steady ? next.map(x => old.get(x.i) || x) : next;
  f.free = false;
  pick({ id: f.id, i: null });
}
function drawPanel(info) {
  const f = field(), x = cell(), t = target(), b = state.brush, list = cropsOf(t), goal = goalOf(t);
  $('shapes').hidden = !!f;
  $('fieldHead').hidden = $('fieldTool').hidden = !f;
  if (f && document.activeElement !== $('fieldName')) $('fieldName').value = f.name;
  $('scopeAll').ariaChecked = !x;
  $('scopeOne').ariaChecked = !!x;
  $('fieldDelete').textContent = x ? '칸 삭제' : '밭 삭제';

  all('[data-goal]').forEach(n => { n.ariaChecked = n.dataset.goal === goal; });
  const bad = f ? (x ? [x] : f.cells).filter(y => !info.get(y.i).ok) : [];
  const short = !x && !(f && f.free) && list.length - kindsIn(f ? f.cells : b.shape === 'auto' ? auto() : pattern(goal, b.crops, rect(12, 12, ...b.size), false, shareOf(b)));
  const trouble = !x && lacking(t) ? '작물 2종 이상 필요'
    : bad.length ? `${goal === 'dream' ? '환상을 노릴 수 없는 칸' : '조건에 안 맞는 칸'} ${bad.length}`
    : short > 0 && (f || ['rect', 'auto'].includes(b.shape)) ? `고른 작물 ${list.length}종 중 ${list.length - short}종만 들어감` : '';
  $('how').textContent = trouble;

  const box = f ? bounds(f.cells.map(y => y.i)) : { w: b.size[0], h: b.size[1] };
  const shape = f ? 'rect' : b.shape, fixed = f ? !!x || !!f.free : shape !== 'rect';
  all('[data-shape]').forEach(n => { n.ariaChecked = n.dataset.shape === b.shape; });
  all('[data-move]').forEach(n => { n.disabled = !!x; });
  $('sizeTool').hidden = shape === 'auto';
  $('autoTool').hidden = shape !== 'auto';
  $('sizeTool').classList.toggle('off', fixed);
  all('#sizeTool button').forEach(n => { n.disabled = fixed; });
  $('sizeHead').textContent = f ? '크기' : '도구';
  $('sizeW').textContent = box.w;
  $('sizeH').textContent = box.h;
  all('[data-size]').forEach(n => { n.ariaPressed = n.dataset.size === `${box.w},${box.h}` && !fixed; });
  if (document.activeElement !== $('count')) $('count').value = b.count;
  const rest = plan().limit - used();
  $('countRest').textContent = rest > 0 ? `남은 ${rest}칸에 맞추기` : '남은 칸 없음';
  $('countRest').disabled = rest <= 0;
  const dream = goal === 'dream' && !x;
  $('autoName').textContent = goal === 'dream' ? '가진 수' : '자동';
  $('haveTool').hidden = goal !== 'dream';
  $('countRest').hidden = goal === 'dream';
  $('countName').textContent = goal === 'dream' ? '최대 칸 수' : '칸 수';
  all('[data-have]').forEach(n => { if (document.activeElement !== n) n.value = b.have[n.dataset.have]; });
  $('toolNote').textContent = dream && (f || ['rect', 'auto'].includes(shape)) ? dreamNote(f ? f.cells : shape === 'auto' ? auto() : pattern(goal, b.crops, rect(12, 12, ...b.size), false, b.blend)) : shape === 'auto' && !f ? autoNote() : '';
  const tint = dream && list.length === 1 ? tints(list[0]) : [];
  $('ring').hidden = !tint.length || !!editing;
  $('ringPick').replaceChildren(new Option('안 심음', ''), ...tint.map(y => new Option(`${y.name} (${HUES[y.hue]} ${y.need}포기)`, y.tint)));
  $('ringPick').value = tint.some(y => y.tint === t.ring) ? t.ring : '';

  const choose = !f && b.shape === 'free', even = (t.ratio || 'even') === 'even';
  const room = shape === 'auto' && goal === 'both' ? bounds(auto().map(y => y.i)) : box;
  const differs = list.length > 1 && list.length <= room.h && room.w > 1 && new Set(Object.keys(share).map(k => bands(room.h, list.length, k).join())).size > 1;
  $('ratio').hidden = goal !== 'both' || !!x || choose || !!editing || !differs;
  all('[data-ratio]').forEach(n => { n.ariaChecked = n.dataset.ratio === (t.ratio || (f?.free ? '' : 'even')); });
  $('blend').hidden = !dream || !!editing || shape === 'auto';
  all('[data-blend]').forEach(n => { n.ariaChecked = n.dataset.blend === (t.blend || (f ? '' : 'plump')); });
  const rank = !$('ratio').hidden && !even && list.length > 1;
  $('ratioTip').hidden = !rank;
  $('slots').replaceChildren(...list.map((id, k) => {
    if (rank) return chip(crop(id), k, setOrder);
    const n = document.createElement(choose ? 'button' : 'span'), c = crop(id);
    n.innerHTML = icon(c);
    n.title = nameOf(c);
    if (choose) {
      n.type = 'button';
      n.ariaLabel = nameOf(c);
      n.ariaPressed = id === active();
      n.onclick = () => { brushCrop = id; changed(); };
    }
    return n;
  }));
  const c = crop(editing) || crop(list[0]);
  $('slots').hidden = !!editing;
  $('editor').hidden = !editing;
  $('cropHead').textContent = editing ? '누르면 이름, 끌면 순서 변경' : '작물';
  $('editCrops').textContent = editing ? '완료' : '목록 순서·이름 변경';
  $('orderReset').hidden = !editing || !state.order.length;
  if (document.activeElement !== $('cropName')) $('cropName').value = nameOf(c);
  $('cropName').dataset.id = c.id;
  $('cropReset').hidden = mine(c);
  $('cropReset').disabled = !state.names[c.id];
  $('cropColor').hidden = $('cropDelete').hidden = !mine(c);
  if (mine(c)) $('cropColor').value = c.color;
  const peers = sorted(crops()).filter(y => group(y) === group(c));
  $('cropBack').disabled = peers[0] === c;
  $('cropNext').disabled = peers.at(-1) === c;
}
const PLUS = '<svg class="ico plus" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 8v16M8 16h16"/></svg>';
function dreamNote(cells) {
  const info = study(cells), n = mark => cells.filter(x => x.mark === mark).length;
  return `풍성 ${n('plump')}, 기이 ${n('strange')}, 노리는 씨앗 ${cells.filter(x => info.get(x.i).seed).length}`;
}
function autoNote() {
  const cells = auto(), info = [...study(cells).values()], box = bounds(cells.map(x => x.i));
  const mean = key => (info.reduce((n, x) => n + x[key], 0) / info.length).toFixed(1);
  return `${box.w}×${box.h}, ` + {
    plump: () => `같은 작물 평균 ${mean('same')}칸`,
    strange: () => `다른 작물 평균 ${mean('mix')}종`,
    both: () => `같은 작물 ${mean('same')}칸, 다른 작물 ${mean('mix')}종`,
  }[state.brush.goal]();
}
function drawPalette() {
  const count = {}, now = editing ? [editing] : cropsOf(target());
  plan().fields.forEach(f => f.cells.forEach(x => { count[x.crop] = (count[x.crop] || 0) + 1; }));
  const item = (html, label, pressed, act) => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = html;
    b.querySelector('.nm').textContent = label;
    if (pressed !== null) b.ariaPressed = pressed;
    b.onclick = act;
    li.append(b);
    return li;
  };
  const title = text => Object.assign(document.createElement('li'), { className: 'title', textContent: text });
  const list = k => sorted(crops()).filter(c => group(c) === k).map(c => {
    const li = item(`${icon(c)}<span class="nm"></span><span class="ct">${count[c.id] || ''}</span>`, nameOf(c), now.includes(c.id), () => {
      if (!editing) return setCrop(c.id);
      editing = c.id;
      changed();
    });
    li.firstChild.dataset.crop = c.id;
    return li;
  });
  $('palette').classList.toggle('moving', !!editing);
  $('palette').replaceChildren(
    title('하루 걸리는 작물'), ...list(1),
    title('이틀 걸리는 작물'), ...list(2),
    title('내 작물'), ...list(0),
    item(`${PLUS}<span class="nm"></span>`, '새 작물', null, addCrop));
}
function moveCrop(id, to) {
  const ids = [1, 2, 0].flatMap(k => sorted(crops()).filter(c => group(c) === k)).map(c => c.id), from = ids.indexOf(id);
  ids.splice(ids.indexOf(to), 0, ids.splice(from, 1)[0]);
  state.order = ids;
  changed();
}
function shift(step) {
  const c = crop(editing), peers = sorted(crops()).filter(y => group(y) === group(c));
  moveCrop(c.id, peers[peers.indexOf(c) + step].id);
}
let lifted = null;
$('palette').addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-crop]');
  if (editing && b && e.button === 0) lifted = b.dataset.crop;
});
addEventListener('pointermove', e => {
  if (!lifted) return;
  const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-crop]');
  if (!b || b.dataset.crop === lifted || group(crop(b.dataset.crop)) !== group(crop(lifted))) return;
  editing = lifted;
  moveCrop(lifted, b.dataset.crop);
});
['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => { lifted = null; }));
function addCrop() {
  const n = Math.max(0, ...state.custom.map(c => +c.id.slice(2))) + 1;
  state.custom.push({ id: 'my' + n, name: '새 작물 ' + n, color: '#2E9C8F' });
  editing = 'my' + n;
  changed();
  $('cropName').focus();
  $('cropName').select();
}

function drawReport(info) {
  const row = values => {
    const li = document.createElement('li');
    values.forEach(v => { const s = document.createElement('span'); s.textContent = v; li.append(s); });
    return li;
  };
  const mean = (cells, key) => (cells.reduce((n, x) => n + info.get(x.i)[key], 0) / cells.length).toFixed(1);
  const part = cells => [mean(cells, 'same') + '칸', mean(cells, 'mix') + '종', `${cells.filter(x => info.get(x.i).ok).length}/${cells.length}`];
  $('report').replaceChildren(row(['밭', '목표', '같은 작물', '다른 작물', '조건 충족']), ...plan().fields.map(f => {
    const li = row([f.name, GOALS[f.goal], ...part(f.cells)]);
    li.classList.toggle('now', sel?.id === f.id);
    return li;
  }));
  const cells = plan().fields.flatMap(f => f.cells);
  $('cropReport').replaceChildren(row(['작물', '칸', '같은 작물', '다른 작물', '조건 충족']), ...sorted(crops()).flatMap(c => {
    const own = cells.filter(x => x.crop === c.id);
    return own.length ? [row([nameOf(c), own.length, ...part(own)])] : [];
  }));
  all('[data-view]').forEach(b => { b.ariaChecked = b.dataset.view === state.view; });
}
function drawFeed() {
  const { mode, first, by, count } = state.feed, n = fed().length;
  all('[data-mode]').forEach(b => { b.ariaChecked = b.dataset.mode === mode; });
  all('[data-first]').forEach(b => { b.ariaChecked = b.dataset.first === first; });
  all('[data-by]').forEach(b => { b.ariaChecked = b.dataset.by === by; });
  $('feedKey').hidden = mode !== 'spot';
  $('feedAmount').hidden = mode !== 'count';
  if (document.activeElement !== $('feedCount')) $('feedCount').value = count;
  $('feedNote').textContent = !n ? '추천할 칸 없음' : count < n ? `${n}칸 중 ${count}칸` : '모든 칸에 충분';
  $('feedTip').hidden = $('feedCrops').hidden = by !== 'crop';
  $('feedCrops').replaceChildren(...feedOrder().map((id, k) => chip(crop(id), k, setFeedOrder)));
}
function drawBook() {
  $('book').replaceChildren(...sorted(CROPS).map(c => {
    const tr = document.createElement('tr'), one = c.days === 1;
    tr.innerHTML = `<th scope="row">${icon(c)}<span></span></th>` + [one ? '하루' : '이틀', (one ? 1 : 3) + '회', ...(one ? [12, 25, 150] : [24, 50, 300]), c.from].map(v => `<td>${v}</td>`).join('');
    tr.querySelector('span').textContent = nameOf(c);
    return tr;
  }));
}

const CROWNS = {
  pink: ['벨벳핑크', 'red'], amber: ['앰버옐로우', 'yellow'], jade: ['에메랄드', 'green'], aqua: ['아쿠아', 'green'], azure: ['아주르블루', 'blue'], lilac: ['라일락', 'purple'],
  haze: ['선헤이즈', 'yellow'], flare: ['선플레어', 'red'], cerulean: ['세룰리언', 'green'], peridot: ['페리도트', 'green'], frost: ['프로스트', 'blue'], nebula: ['네뷸라', 'purple'],
};
const HUES = { red: '빨강', yellow: '노랑', green: '초록·청록', teal: '청록', blue: '파랑', purple: '보라' };
const RADIANT = {
  rice: 'lilac pink jade cerulean', wheat: 'aqua pink jade cerulean', chili: 'lilac jade pink4 frost', garlic: 'jade aqua lilac haze6', dragon: 'lilac azure jade nebula',
  tomato: 'pink4 amber jade nebula', carrot: 'aqua jade lilac haze6', potato: 'pink amber4 jade nebula', cabbage: 'pink amber azure haze', corn: 'lilac azure jade cerulean',
  pine: 'pink azure jade peridot', melon: 'pink aqua lilac frost', straw: 'amber azure lilac frost', eggplant: 'amber aqua jade flare', cucumber: 'azure pink amber flare',
  blue: 'aqua amber lilac peridot', passion: 'pink jade azure peridot',
};
function drawRadiant() {
  $('radiant').replaceChildren(...sorted(CROPS).map(c => {
    const li = document.createElement('li');
    li.innerHTML = `<b>${icon(c)}<span></span></b><ul>${tints(c.id).map(y => `<li><i class="h-${y.hue}"></i>${y.name} <small>${HUES[y.hue]} ${y.need}</small></li>`).join('')}</ul>`;
    li.querySelector('span').textContent = nameOf(c);
    return li;
  }));
}

function changed() {
  const p = plan(), n = used();
  if (sel && (!field() || (sel.i != null && !cell()))) sel = null;
  const info = study();
  $('say').textContent = '';
  document.body.dataset.tab = tab;
  document.querySelector('.work').tabIndex = hasMap() ? -1 : 0;
  view.dataset.tool = sel || tab !== 'plan' ? '' : state.brush.shape;
  all('[data-tab-to]').forEach(b => { b.ariaSelected = b.dataset.tabTo === tab; });
  if (document.activeElement !== $('limit')) $('limit').value = p.limit;
  $('used').textContent = n;
  $('over').textContent = n > p.limit ? `보유 칸보다 ${n - p.limit}칸 많음` : '';
  $('used').classList.toggle('over', n > p.limit);
  Object.keys(GOALS).forEach(k => { $('sum-' + k).textContent = p.fields.reduce((s, f) => s + f.cells.filter(x => (f.goal === 'dream' ? 'dream' : x.mark) === k).length, 0) + '칸'; });
  $('undo').disabled = !past.get(p)?.length;
  $('clear').disabled = !n && !p.scares.length;
  $('layout').replaceChildren(...state.layouts.map((l, i) => new Option(l.name, i, false, i === state.cur)));
  $('layoutDelete').disabled = state.layouts.length < 2;
  drawMap(info);
  drawPanel(info);
  drawPalette();
  drawReport(info);
  drawFeed();
  if (tab === 'crops') drawBook();
  if (tab === 'rules') drawRadiant();
  if (sel || tab !== 'plan') ghost([]);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { say('배치 저장 실패'); }
}

all('[data-tab-to]').forEach(b => { b.onclick = () => { tab = b.dataset.tabTo; changed(); document.querySelector('.work').scrollTop = 0; if (late && hasMap()) { late = false; showAll(); } }; });
all('[data-goal]').forEach(b => { b.onclick = () => setGoal(b.dataset.goal); });
all('[data-shape]').forEach(b => { b.onclick = () => { state.brush.shape = b.dataset.shape; changed(); }; });
all('[data-size]').forEach(b => { b.onclick = () => setSize(...b.dataset.size.split(',').map(Number)); });
all('[data-grow]').forEach(b => {
  b.onclick = () => {
    const [dw, dh] = b.dataset.grow.split(',').map(Number);
    setSize(+$('sizeW').textContent + dw, +$('sizeH').textContent + dh);
  };
});
all('[data-view]').forEach(b => { b.onclick = () => { state.view = b.dataset.view; changed(); }; });
all('[data-by]').forEach(b => { b.onclick = () => { state.feed.by = b.dataset.by; changed(); }; });
all('[data-mode]').forEach(b => { b.onclick = () => { state.feed.mode = b.dataset.mode; changed(); }; });
all('[data-ratio]').forEach(b => { b.onclick = () => setShare('ratio', b.dataset.ratio); });
all('[data-blend]').forEach(b => { b.onclick = () => setShare('blend', b.dataset.blend); });
all('[data-first]').forEach(b => { b.onclick = () => { state.feed.first = b.dataset.first; changed(); }; });
all('[data-move]').forEach(b => {
  b.onclick = () => {
    const f = field(), to = settle(f.cells.map(x => [rowOf(x.i), colOf(x.i)]), f, [b.dataset.move.split(',').map(Number)]);
    if (to) moveTo(f, to); else say('옮길 자리 없음');
  };
});
$('zoomOut').onclick = () => setZoom(zoom - 1);
$('zoomIn').onclick = () => setZoom(zoom + 1);
$('zoomFit').onclick = showAll;
$('undo').onclick = () => { [plan().fields, plan().scares] = JSON.parse(past.get(plan()).pop()); changed(); };
$('clear').onclick = () => { remember(); plan().fields = []; plan().scares = []; changed(); };
$('editCrops').onclick = () => { editing = editing ? null : cropsOf(target())[0]; changed(); };
$('orderReset').onclick = () => { state.order = []; changed(); };
$('cropBack').onclick = () => shift(-1);
$('cropNext').onclick = () => shift(1);
const fit = (n, top) => Math.min(Math.max(Math.round(n) || 1, 1), top);
function setCount(n) { state.brush.count = Math.max(fit(n, SIDE * SIDE), state.brush.goal === 'dream' ? state.brush.crops.length * 4 : 1); changed(); }
$('count').oninput = e => { if (+e.target.value) setCount(+e.target.value); };
$('count').onblur = e => { e.target.value = state.brush.count; };
$('limit').oninput = e => { if (+e.target.value) { plan().limit = fit(+e.target.value, MAX); changed(); } };
$('limit').onblur = e => { e.target.value = plan().limit; };
$('feedCount').oninput = e => { if (+e.target.value) { state.feed.count = fit(+e.target.value, 999); changed(); } };
$('feedCount').onblur = e => { e.target.value = state.feed.count; };
$('limit').onfocus = $('count').onfocus = $('feedCount').onfocus = e => e.target.select();
all('[data-have]').forEach(n => {
  n.oninput = () => { if (+n.value) { state.brush.have[n.dataset.have] = fit(+n.value, MAX); changed(); } };
  n.onblur = () => { n.value = state.brush.have[n.dataset.have]; };
  n.onfocus = () => n.select();
});
all('[data-more]').forEach(n => {
  n.onclick = () => {
    const [mark, step] = n.dataset.more.split(',');
    state.brush.have[mark] = fit(state.brush.have[mark] + +step, MAX);
    changed();
  };
});
$('ringPick').onchange = e => setShare('ring', e.target.value);
$('countDown').onclick = () => setCount(state.brush.count - 1);
$('countUp').onclick = () => setCount(state.brush.count + 1);
$('countRest').onclick = () => setCount(plan().limit - used());
$('fieldClose').onclick = () => pick(null);
$('scopeAll').onclick = () => pick({ id: sel.id, i: null });
$('scopeOne').onclick = () => { if (sel.i == null) pick({ id: sel.id, i: field().cells[0].i }); };
$('fieldName').oninput = e => { field().name = e.target.value.trim() || field().name; changed(); };
function removePicked() {
  const f = field(), x = cell(), p = plan();
  remember();
  if (x) erase(x.i);
  else p.fields = p.fields.filter(y => y !== f);
  pick(x && f.cells.length ? { id: f.id, i: null } : null);
}
$('fieldDelete').onclick = removePicked;
addEventListener('keydown', e => {
  const typing = e.target.matches('input:not([type=number], [type=color])');
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.code === 'KeyZ' && !typing) {
    e.preventDefault();
    if (!drag && hasMap() && !$('undo').disabled) $('undo').click();
  }
  if (e.target.matches('input, select')) return;
  if (e.key === 'Escape' && editing) { editing = null; changed(); }
  else if (e.key === 'Escape' && sel) pick(null);
  if (e.key === 'Delete' && sel && tab === 'plan') removePicked();
});

$('cropName').oninput = e => {
  const c = crop(e.target.dataset.id), v = e.target.value.trim();
  if (mine(c)) c.name = v || c.name;
  else if (v && v !== c.name) state.names[c.id] = v;
  else delete state.names[c.id];
  changed();
};
$('cropName').onblur = e => { const c = crop(e.target.dataset.id); if (c) e.target.value = nameOf(c); };
$('fieldName').onblur = e => { if (field()) e.target.value = field().name; };
$('cropReset').onclick = () => { delete state.names[$('cropName').dataset.id]; changed(); };
$('cropColor').oninput = e => { crop($('cropName').dataset.id).color = e.target.value; changed(); };
$('cropDelete').onclick = () => {
  const id = $('cropName').dataset.id;
  if (state.layouts.some(l => l.fields.some(f => f.cells.some(x => x.crop === id)))) { say('배치한 작물은 삭제 불가'); return; }
  state.custom = state.custom.filter(c => c.id !== id);
  [state.brush, ...state.layouts.flatMap(l => l.fields)].forEach(t => {
    t.crops = t.crops.filter(x => x !== id);
    if (!t.crops.length) t.crops = [t.cells?.[0].crop || 'tomato'];
  });
  past.clear();
  editing = state.brush.crops[0];
  changed();
};

const hasMap = () => ['plan', 'feed', 'stats'].includes(tab);
let late = false;
function open(k) {
  state.cur = k;
  pick(null);
  if (hasMap()) showAll(); else late = true;
}
$('layout').onchange = e => open(+e.target.value);
$('layoutNew').onclick = () => {
  rename(false);
  const n = Math.max(0, ...state.layouts.map(l => +(/^농장 (\d+)$/.exec(l.name)?.[1] || 0))) + 1;
  state.layouts.push({ name: `농장 ${n}`, limit: plan().limit, scares: [], fields: [] });
  open(state.layouts.length - 1);
};
function rename(on) {
  const box = $('layoutName');
  if (!on && !box.hidden) plan().name = box.value.trim() || plan().name;
  box.hidden = !on;
  $('layout').hidden = on;
  $('layoutRename').textContent = on ? '확인' : '이름 변경';
  if (on) { box.value = plan().name; box.focus(); box.select(); }
  changed();
}
$('layoutRename').onclick = () => rename($('layoutName').hidden);
$('layoutName').onkeydown = e => { if (e.key === 'Enter') rename(false); };
let armed = null, armTimer;
$('layoutDelete').onclick = e => {
  const b = e.currentTarget;
  rename(false);
  clearTimeout(armTimer);
  if (armed !== plan()) {
    b.textContent = '정말 삭제';
    armed = plan();
    armTimer = setTimeout(() => { armed = null; b.textContent = '농장 삭제'; }, 2500);
    return;
  }
  armed = null;
  b.textContent = '농장 삭제';
  state.layouts.splice(state.cur, 1);
  open(Math.max(0, state.cur - 1));
};

$('savePng').onclick = e => {
  const b = e.currentTarget, p = plan(), S = 52, P = 28;
  const flash = text => { b.textContent = text; setTimeout(() => { b.textContent = '그림 저장'; }, 1600); };
  if (!p.fields.length) { flash('밭 없음'); return; }
  const spots = p.fields.flatMap(f => f.cells.map(x => x.i)), ring = blooms(), box = bounds([...spots, ...p.scares, ...ring.keys()]), wide = box.w * S, tall = box.h * S;
  const esc = s => s.replace(/[&<>"]/g, ch => `&#${ch.charCodeAt(0)};`);
  const css = getComputedStyle(document.body), color = (kind, k) => css.getPropertyValue(`--${kind}-${k}`);
  const art = p.fields.map(f => {
    const has = new Set(f.cells.map(x => x.i));
    return f.cells.map(x => {
      const c = crop(x.crop), on = edges(x.i, j => has.has(j)).split(' ');
      const [n, s, w, r] = ['n', 's', 'w', 'e'].map(k => on.includes(k) ? 0 : 2);
      const rim = [[n, `0 ${n} H${S}`], [s, `0 ${S - s} H${S}`], [w, `${w} 0 V${S}`], [r, `${S - r} 0 V${S}`]].filter(a => a[0]).map(a => `M${a[1]}`).join('');
      const role = roleOf(x, f.goal), [ix, iy, size] = role ? { plump: [10, 18, 32], strange: [10, 18, 32], both: [11, 19, 30], dream: [15, 22, 22] }[x.mark] : [8, 8, S - 16];
      return `<g transform="translate(${(colOf(x.i) - box.left) * S} ${(rowOf(x.i) - box.top) * S})"><rect x="${w}" y="${n}" width="${S - w - r}" height="${S - n - s}" fill="${color('fill', x.mark)}"/><path d="${rim}" stroke="${color('rim', x.mark)}" stroke-width="2"/>${role && `<text x="${S / 2}" y="15" font-size="12" font-weight="700" text-anchor="middle">${role}</text>`}<svg x="${ix}" y="${iy}" width="${size}" height="${size}" viewBox="0 0 32 32">${role && special(c, x.mark) || drawn(c)}</svg></g>`;
    }).join('');
  }).join('');
  const spot = i => `translate(${(colOf(i) - box.left) * S} ${(rowOf(i) - box.top) * S})`;
  const petals = [...ring].map(([i, hue]) => `<svg x="${(colOf(i) - box.left) * S + 9}" y="${(rowOf(i) - box.top) * S + 9}" width="${S - 18}" height="${S - 18}" viewBox="0 0 32 32" color="${css.getPropertyValue(`--hue-${hue}`)}">${$('i-bloom').innerHTML}</svg>`).join('');
  const posts = guards().map((cells, k) => [...cells].map(i => {
    const on = edges(i, j => cells.has(j)).split(' ');
    const line = [['n', `0 0 H${S}`], ['s', `0 ${S} H${S}`], ['w', `0 0 V${S}`], ['e', `${S} 0 V${S}`]].filter(a => !on.includes(a[0])).map(a => `M${a[1]}`).join('');
    return line && `<path transform="${spot(i)}" d="${line}" stroke="${css.getPropertyValue('--star')}" stroke-width="4" stroke-dasharray="13 9"/>`;
  }).join('') + `<svg x="${(colOf(p.scares[k]) - box.left) * S + 5}" y="${(rowOf(p.scares[k]) - box.top) * S + 5}" width="${S - 10}" height="${S - 10}" viewBox="0 0 32 32">${$('i-scare').innerHTML}</svg>`).join('');
  const lines = p.fields.map(f => `${f.name}: ${GOALS[f.goal]}, ${[...new Set(f.cells.map(x => nameOf(crop(x.crop))))].join('·')} ${f.cells.length}칸${tintOf(f) ? `, 둘레에 ${HUES[tintOf(f).hue]} 꽃` : ''}`);
  const pen = document.createElement('canvas').getContext('2d');
  pen.font = '15px "Malgun Gothic", sans-serif';
  const list = lines.map((t, k) => `<text x="0" y="${k * 24}">${esc(t)}</text>`).join('');
  const w = Math.max(420, wide + P * 2, ...lines.map(t => Math.ceil(pen.measureText(t).width) + P * 2)), h = tall + P * 3 + 36 + p.fields.length * 24;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" font-family="Malgun Gothic, sans-serif" font-size="15" fill="${css.getPropertyValue('--ink')}"><rect width="100%" height="100%" fill="${css.getPropertyValue('--paper')}"/><text x="${P}" y="${P + 14}" font-size="20" font-weight="700">${esc(p.name)} (${spots.length}칸)</text><g transform="translate(${P} ${P + 36})">${petals}${art}${posts}</g><g transform="translate(${P} ${tall + P * 2 + 46})">${list}</g></svg>`;
  const img = new Image();
  img.onload = () => {
    const cv = Object.assign(document.createElement('canvas'), { width: w * 2, height: h * 2 });
    cv.getContext('2d').drawImage(img, 0, 0, w * 2, h * 2);
    Object.assign(document.createElement('a'), { href: cv.toDataURL('image/png'), download: `${p.name}.png` }).click();
    flash('저장됨');
  };
  img.onerror = () => flash('저장 실패');
  img.src = 'data:image/svg+xml,' + encodeURIComponent(svg);
};

addEventListener('storage', e => { if (e.key === KEY) location.reload(); });
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

changed();
showAll();
