const PALS = [
  { id: 'yunguo', name: '윈키', loves: ['사과', '대나무', '대나무 사과 슬러시', '외할머니 볶음밥'], likes: ['죽제', '초록색', '빨간색', '농장 장식', '비료', '수수께끼 요리'], hates: ['검은색', '플라스틱'] },
  { id: 'isaki', name: '이사키', loves: ['장수풍뎅이', '카부토 쌀빵', '소박한 강아지집', '황금 오오카부토마루 조각상'], likes: ['딱정벌레', '노란색', '목제', '거리 장식', '스포츠 어드벤처'], hates: ['수생 생물', '클래식'], perk: ['beetle', '이사키 곤충 배틀', '친밀도 8부터, 딱정벌레 필요'] },
  { id: 'msafiri', name: '사피르', loves: ['이삭 밀짚더미', '노란꽃 선인장 화분', '황금빛 초원 회오리풀', '핸드메이드 태비캣 인형', '써니 오렌지 운동화'], likes: ['갈색', '바비큐', '덩굴풀'], hates: ['과일 샐러드', '욕조', '음료수'], perk: ['sapphir', '사피르 탐험 보내기', '친밀도 5부터, 음식 두 가지'] },
  { id: 'dorjelang', name: '도제랑', loves: ['동충하초 보양탕', '구름목장 모자 제작함'], likes: ['빨간색', '주황색', '덩굴풀', '바비큐', '머리 장식', '해산물 포함', '낭만'], hates: ['딱정벌레', '금속'], perk: ['hat', '도제랑 모자 구매', '친밀도 2부터, 하루 1개'] },
  { id: 'manna', name: '만만', loves: ['전문 프로젝터', '도원무림 목인장', '도원무림 매화장'], likes: ['흰색', '검은색', '과일 포함', '슬리퍼'], hates: ['고추', '크림색 재활용통'], perk: ['spar', '만만 영춘권 대련', '친밀도 6부터'] },
  { id: 'harpeno', name: '하페노', loves: ['카라풀크라 스튜', '전기 충전소', '정박의 빛 무드등', '정박의 빛 충전 책장'], likes: ['컬러풀', '스튜', '안경', '목제'], hates: ['노트북', '유리'], perk: ['traffic', '하페노 교통 퀴즈', '친밀도 6부터, 하루 1문제'] },
  { id: 'tika', name: '티카', loves: ['아보카도', '과일 듬뿍 도넛', '아보팡 실험 상자', '시크 캣아이 선글라스'], likes: ['농장 장식', '초록색', '목제', '나무 열매', '과일 포함', '털실'], hates: ['잡초', '학용품'], perk: ['weed', '티카 제초 상자 비우기', '친밀도 4부터'] },
  { id: 'heyu', name: '하옥', loves: ['지삼선', '영객송 씨앗', '한가로이 찻주전자', '학장생 서예 세트'], likes: ['흰색', '검은색', '디저트', '욕조', '수경'], hates: ['고기 요리', '생선 포함', '해산물 포함'] },
  { id: 'medowlyn', name: '메돌린', loves: ['잡초', '솜구름 쿠키', '포근구름 인형', '슬리피문 나이트가운'], likes: ['인형', '파란색', '흰색', '원피스', '꽃', '토마토 포함'], hates: ['금속', '해안 생물', '해산물 포함'], perk: ['doll', '메돌린 인형 교환', '친밀도 2부터, 아이디어 카드 2장'] },
  { id: 'rebella', name: '리벨라', loves: ['유금석', '폭탄 버섯고기'], likes: ['초록색', '청색', '석제', '고기 요리', '냉장고'], hates: ['채소 요리', '클래식', '플라스틱'], perk: ['geode', '리벨라 돌 깨기', '친밀도 4부터, 미지의 돌', 3] },
];

const PAL = 'petit-pals';
const HEART = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 17S2.5 12.4 2.5 7.300A3.9 3.9 0 0 1 10 5.700a3.9 3.9 0 0 1 7.5 1.600C17.5 12.4 10 17 10 17z"/></svg>';
const palOf = id => PALS.find(p => p.id === id);
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
const face = id => `<img class="face" src="img/pals/${id}.webp" alt="" decoding="sync" draggable="false">`;
const AGO = ['오늘', '어제', '그제'];
let order, here, hide, fav, gifts, mine, ever, ago = 0;
function heartsFirst() {
  const loved = id => fav.includes(id);
  here = [...here.filter(loved), ...here.filter(id => !loved(id))];
}
function loadPals() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(PAL)) || {}; } catch {}
  const ids = list => Array.isArray(list) ? [...new Set(list)].filter(palOf) : [];
  const lists = o => Object.fromEntries(Object.entries(o || {}).filter(([id, list]) => palOf(id) && Array.isArray(list)));
  here = ids(s.here);
  hide = ids(s.hide);
  fav = ids(s.fav);
  order = ids([...ids(s.order || s.here), ...PALS.map(p => p.id)]);
  if (!s.added) here = order.filter(id => here.includes(id));
  heartsFirst();
  gifts = lists(s.gifts);
  mine = lists(s.mine);
  ever = lists(s.ever);
}
function savePals() {
  try { localStorage.setItem(PAL, JSON.stringify({ added: true, order, here, hide, fav, gifts, mine, ever })); } catch {}
}
loadPals();

const given = (id, day) => (gifts[id] || []).find(([d]) => d === day)?.[1];
const picked = p => mine[p.id] || p.loves;
const free = () => order.filter(id => !hide.includes(id));
const shown = () => here.filter(id => !hide.includes(id));
function ageGifts(id) {
  const all = gifts[id] || [], fresh = ([d]) => d > today() - AGO.length;
  ever[id] = [...new Set([...(ever[id] || []), ...all.filter(g => !fresh(g)).map(([, n]) => n)])];
  gifts[id] = all.filter(fresh);
}
function give(id, name, day = today()) {
  ageGifts(id);
  gifts[id] = [...(name ? [[day, name]] : []), ...gifts[id].filter(([d]) => d !== day)];
  if (day === today()) state.done[`gift-${id}`] = +!!name;
}

function card(p) {
  return `<div class="pal" data-pal="${p.id}">
    <div class="top"><h4><button type="button" class="grip" aria-label="${p.name}, 화살표로 순서 변경, Delete로 숨기기">${face(p.id)}${p.name}</button></h4><button type="button" class="fav" aria-label="${p.name} 즐겨찾기">${HEART}</button>${item([`chat-${p.id}`, '대화'])}${item([`gift-${p.id}`, '선물'])}</div>
    <div class="gifts"><button type="button" class="more" aria-label="${p.name} 선물 담기">선물 담기</button>${picked(p).map(n => `<button type="button" class="gift" data-gift="${esc(n)}"><span class="was"></span>${esc(n)}</button>`).join('')}</div></div>`;
}
const chip = (p, key) => `<button type="button" class="out" data-${key}="${p.id}">${face(p.id)}${p.name}</button>`;

function renderPals() {
  const cards = shown().map(palOf), perks = cards.filter(p => p.perk).map(p => p.perk);
  $('pals').style.minHeight = `${$('pals').offsetHeight}px`;
  $('tray').innerHTML = free().map(id => chip(palOf(id), 'add')).join('');
  $('hidden').innerHTML = hide.map(id => chip(palOf(id), 'back')).join('');
  $('pals').innerHTML = cards.map(card).join('');
  document.querySelector('[data-list=perk]').innerHTML = perks.length ? group(['이웃 콘텐츠', perks]) : '<p class="keep">추가한 이웃의 콘텐츠 없음</p>';
  for (const b of $('hidden').children) b.setAttribute('aria-label', `${b.textContent} 다시 보이기`);
  for (const b of document.querySelectorAll('.pal .item')) b.setAttribute('aria-label', `${palOf(b.closest('.pal').dataset.pal).name} ${b.textContent}`);
  paint();
}
function paintPals() {
  for (const b of document.querySelectorAll('[data-add]')) b.setAttribute('aria-pressed', here.includes(b.dataset.add));
  for (const b of document.querySelectorAll('[data-ago]')) b.setAttribute('aria-pressed', +b.dataset.ago === ago);
  const cards = document.querySelectorAll('.pal');
  let met = 0;
  for (const c of cards) {
    const id = c.dataset.pal, on = fav.includes(id), done = !!(state.done[`chat-${id}`] && state.done[`gift-${id}`]);
    met += done;
    c.classList.toggle('met', done);
    c.classList.toggle('loved', on);
    c.querySelector('.fav').setAttribute('aria-pressed', on);
    for (const b of c.querySelectorAll('.gift')) {
      b.setAttribute('aria-pressed', given(id, today()) === b.dataset.gift);
      const days = AGO.filter((_, k) => given(id, today() - k) === b.dataset.gift);
      b.classList.toggle('past', days.length > 0);
      b.querySelector('.was').textContent = days.join('·');
    }
  }
  digits($('met'), `${String(met).padStart(String(cards.length).length, '\u2007')} / ${cards.length}`);
}
function settlePals() {
  $('pals').style.minHeight = '';
}

const flip = (list, id) => list.includes(id) ? list.filter(x => x !== id) : [...list, id];
const look = (q, still) => document.querySelector(q)?.focus({ preventScroll: !!still });
function hidePal(id) {
  hide = [...hide.filter(x => x !== id), id];
  save();
  renderPals();
}
function pressPals(e) {
  const b = e.target.closest('button'), id = b?.closest('.pal')?.dataset.pal;
  if (!b) return false;
  if (b.dataset.add) {
    here = flip(here, b.dataset.add);
    heartsFirst();
    renderPals();
    look(`[data-add=${b.dataset.add}]`);
  } else if (b.dataset.back) {
    hide = flip(hide, b.dataset.back);
    renderPals();
    look(`[data-add=${b.dataset.back}]`, e.detail);
  } else if (b.matches('.fav')) {
    fav = flip(fav, id);
    if (fav.includes(id)) here = [id, ...here.filter(x => x !== id)];
    heartsFirst();
    renderPals();
    look(`[data-pal=${id}] .fav`, e.detail);
  } else if (b.dataset.ago) {
    ago = +b.dataset.ago;
    paint();
  } else if (b.matches('.gift')) {
    tick();
    const day = today() - ago;
    give(id, given(id, day) === b.dataset.gift ? '' : b.dataset.gift, day);
    paint();
  } else if (b.matches('.more')) {
    openPicker(id);
  } else return b.matches('.grip');
  save();
  return true;
}

function move(id, to, card) {
  const [a, b] = card ? [here, order] : [order, here], after = list => list.indexOf(id) > list.indexOf(to), mixed = fav.includes(id) !== fav.includes(to);
  if (card && mixed) return;
  shift(a, id, to);
  if (!mixed && b.includes(id) && b.includes(to) && after(a) !== after(b)) shift(b, id, to);
}
const palDrag = {
  find(e) {
    const b = e.target.closest(e.pointerType === 'mouse' ? '.grip, [data-add]' : '.grip');
    return b && { id: b.dataset.add || b.closest('.pal').dataset.pal, card: !b.dataset.add, was: [[...order], [...here]] };
  },
  label: ({ id }) => `${face(id)}${palOf(id).name}`,
  over(at, { id, card }) {
    const spot = at?.closest(card ? '.pal' : '[data-add]'), over = spot?.dataset.pal || spot?.dataset.add;
    $('hide').classList.toggle('over', !!at?.closest('#hide'));
    if (over && over !== id) move(id, over, card);
    for (const c of document.querySelectorAll('.pal, [data-add]')) {
      const own = c.dataset.pal || c.dataset.add;
      c.style.order = (c.dataset.pal ? here : order).indexOf(own);
      c.classList.toggle('lifted', own === id);
    }
  },
  drop({ id, was }, type) {
    const gone = type === 'pointerup' && $('hide').matches('.over');
    $('hide').classList.remove('over');
    if (gone) {
      [order, here] = was;
      return hidePal(id);
    }
    save();
    renderPals();
  },
};
function gripKey(e) {
  const chip = e.target.dataset.add, id = chip || e.target.closest('.grip')?.closest('.pal').dataset.pal, list = chip ? free() : shown();
  if (!id || e.altKey || e.ctrlKey || e.metaKey) return;
  const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
  if (!step && e.key !== 'Delete') return;
  e.preventDefault();
  if (e.key === 'Delete') {
    hidePal(id);
    return look(`[data-back=${id}]`);
  }
  const to = list[list.indexOf(id) + step];
  if (!to) return;
  move(id, to, !chip);
  save();
  renderPals();
  look(chip ? `[data-add=${id}]` : `[data-pal=${id}] .grip`);
}

const LOVE = '가장 좋아하는 것', OWN = '담은 선물', LOG = '스타 코브', ANY = '전체', SORTS = [ANY, '의상', '가구', '꽃'];
let who, kind, sort;
const tagged = (name, tag) => typeof ITEMS !== 'undefined' && ITEMS.some(i => i.name === name && i.tags.includes(tag));
const covers = (names, want) => names.some(n => n === want || tagged(n, want));
const wants = p => [...p.loves, ...p.likes];
const lately = (p, want) => covers((gifts[p.id] || []).map(([, n]) => n), want);
const gave = (p, want) => lately(p, want) || covers(ever[p.id] || [], want);
const logging = () => kind === LOG && !$('pick-word').value.trim();
function openPicker(id) {
  who = palOf(id);
  ageGifts(id);
  kind = who.likes[0];
  sort = ANY;
  $('pick-title').innerHTML = `${face(id)}${who.name} 선물 담기`;
  $('pick-avoid').textContent = `싫어하는 것: ${who.hates.join(', ')}`;
  $('pick-kinds').innerHTML = [OWN, LOG, LOVE, ...who.likes].map(t => `<button type="button" data-to="${t}">${t}</button>`).join('');
  $('pick-word').value = '';
  $('pick-hide').setAttribute('aria-label', `${who.name} 숨기기`);
  $('picker').showModal();
  listGifts();
  if (typeof ITEMS === 'undefined') {
    const s = document.createElement('script');
    s.src = 'items.js';
    s.onload = listGifts;
    s.onerror = () => { $('pick-note').textContent = '목록을 불러오지 못했습니다. 이름을 직접 입력할 수 있습니다.'; };
    document.head.append(s);
  }
}
function listGifts() {
  const word = $('pick-word').value.trim(), bare = s => s.replace(/\s/g, '');
  for (const b of $('pick-kinds').children) b.setAttribute('aria-pressed', !word && b.dataset.to === kind);
  const all = typeof ITEMS === 'undefined' ? [] : ITEMS, HATE = '싫어하는 것';
  const bad = (n, tags = []) => !who.loves.includes(n) && who.hates.some(h => n === h || tags.includes(h));
  const pair = i => [i.name, bad(i.name, i.tags) ? HATE : i.kind];
  const about = n => {
    const i = all.find(x => x.name === n);
    return i ? pair(i) : [n, bad(n) ? HATE : ''];
  };
  const some = all.filter(i => !word && i.tags.includes(kind) && !bad(i.name, i.tags)), sorts = new Set(some.map(i => i.kind));
  for (const b of $('pick-sorts').children) {
    b.hidden = sorts.size < 2 || b.dataset.sort !== ANY && !sorts.has(b.dataset.sort);
    b.setAttribute('aria-pressed', b.dataset.sort === sort);
  }
  const hit = word ? [...new Map([...[...who.loves, ...picked(who)].map(about), ...all.map(pair)])].filter(([n]) => bare(n).includes(bare(word)))
    : kind === LOG ? wants(who).map(w => [w, lately(who, w) ? '최근에 줌' : who.likes.includes(w) ? '선호하는 것' : '선호'])
    : kind === OWN ? picked(who).map(about) : kind === LOVE ? who.loves.map(about) : some.filter(i => sort === ANY || i.kind === sort).map(pair);
  if (word && !hit.some(([n]) => n === word)) hit.push([word, bad(word) ? HATE : '직접 입력']);
  $('pick-list').innerHTML = hit.map(([n, k]) => `<li><button type="button" data-name="${esc(n)}">${STAR}<span>${esc(n)}</span><small>${k}</small></button></li>`).join('');
  $('pick-list').scrollTop = 0;
  countPicked();
}
function countPicked() {
  const log = logging(), all = wants(who), left = all.filter(w => !gave(who, w));
  $('pick-rest').textContent = left.length ? `남은 빈칸: ${left.join(', ')}` : `별지기님의 ${who.name}에 대한 애정이 확인되었어요!`;
  $('pick-note').textContent = log ? `${all.length - left.length} / ${all.length} 채움` : `${picked(who).length}개 담음`;
  for (const b of $('pick-list').querySelectorAll('button')) {
    const on = log ? !left.includes(b.dataset.name) : picked(who).includes(b.dataset.name);
    b.disabled = log && lately(who, b.dataset.name);
    b.setAttribute('aria-pressed', on);
    b.querySelector('.star').classList.toggle('on', on);
  }
}

function startPals() {
  document.querySelector('[data-list=near]').innerHTML = `<section>
    <header><h3>이웃 추가</h3><p class="tip">누르면 추가·빼기<span class="drag">, 끌어서 순서 변경</span></p></header>
    <div class="chips" id="tray"></div>
    <p class="keep">이웃과 선물 목록은 초기화되지 않습니다.</p>
    <header class="bond"><h3>친밀도</h3><p class="num" id="met"></p><p class="tip">준 선물 누르기, 얼굴 끌어서 순서 변경</p><div class="seg" role="group" aria-labelledby="ago-name"><span class="tip" id="ago-name">선물 준 날</span>${AGO.map((t, k) => `<button type="button" data-ago="${k}">${t}</button>`).join('')}</div></header>
    <ul>${row(['dinner', '식사 모임', '하루에 한 명만, 테마에 맞는 요리 2개'])}</ul>
    <div class="grid" id="pals"></div>
    <div id="hide"><header><h3>숨긴 이웃</h3><p class="tip">여기로 끌어서 숨기기, 누르면 다시 보이기</p></header><div class="chips" id="hidden"></div></div></section>`;
  $('pick-word').addEventListener('input', listGifts);
  $('pick-kinds').addEventListener('click', e => {
    if (!e.target.dataset.to) return;
    kind = e.target.dataset.to;
    sort = ANY;
    $('pick-word').value = '';
    listGifts();
  });
  const note = $('pick-note'), found = document.createElement('div'), rest = document.createElement('p');
  rest.id = 'pick-rest';
  $('pick-avoid').after(rest);
  found.className = 'found';
  found.innerHTML = `<div id="pick-sorts" role="group" aria-label="물건 분류">${SORTS.map(t => `<button type="button" data-sort="${t}">${t}</button>`).join('')}</div>`;
  note.before(found);
  found.prepend(note);
  $('pick-sorts').addEventListener('click', e => {
    if (!e.target.dataset.sort) return;
    sort = e.target.dataset.sort;
    listGifts();
  });
  $('pick-list').addEventListener('click', e => {
    const name = e.target.closest('button')?.dataset.name;
    if (!name) return;
    if (logging()) {
      const old = ever[who.id] || [];
      ever[who.id] = flip(typeof ITEMS === 'undefined' ? old : wants(who).filter(w => covers(old, w)), name);
    } else mine[who.id] = flip(picked(who), name);
    save();
    countPicked();
  });
  $('pick-hide').addEventListener('click', () => {
    hidePal(who.id);
    $('picker').close();
  });
  $('picker').addEventListener('close', () => {
    renderPals();
    look(hide.includes(who.id) ? `[data-back=${who.id}]` : `[data-pal=${who.id}] .more`, hide.includes(who.id));
  });
  dragFrom($('list'), palDrag);
  $('list').addEventListener('keydown', gripKey);
  let wide = innerWidth;
  addEventListener('resize', () => { if (wide !== innerWidth) { wide = innerWidth; settlePals(); } });
  renderPals();
}
