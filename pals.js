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

const RENAMED = {
  '가정식 모둠 뚝배기': '가정식 모둠 전골',
  '건강 금옥 샐러드': '건강 황금 샐러드',
  '꽃과일 단지 우유': '베리 듬뿍 우유',
  '꿈결 딸기 케이크': '환상 딸기 우유 케이크',
  '꿈결 모둠 뚝배기': '환상의 모둠 전골',
  '꿈결 바다조개 해물 스튜': '환상 해산물 구이',
  '꿈결 별베리 파이': '환상 스타베리 파이',
  '꿈결 토마토 탕면': '환상 토마토 국수',
  '꿈결 해안 새우 생선 잔치': '환상 해산물 플레이트',
  '나무열매 1호 파티': '과일 파티 1호',
  '달콤 쌀과자 감주': '달콤 과일 감주',
  '돌돌 새우 물고기튀김': '돌돌 생선&새우 튀김',
  '돌연변이 작물 조각상': '특이한 작물 조각상',
  '마늘 꿈결랍스터': '환상 갈릭 랍스터',
  '만향과 오트밀크': '과일향 귀리 우유',
  '매콤 과일 꼬치': '과일 듬뿍 꼬치구이',
  '멋쟁이 생선 새우탕': '멋쟁이 생선새우탕',
  '바다를 건넌 매콤 랍스터': '매콤 랍스터 수프',
  '베리베리 꽃우유': '베리베리 꽃 우유',
  '불꽃 로로': '파인캐럿 주스',
  '붉은 술 복숭아만주': '발그레 복숭아만주',
  '블루베리 밀크 팬케이크': '블루베리 우유 팬케이크',
  '새봄맞이 만두 머리띠': '반가운 새봄 만두 헤어밴드',
  '생선·새우·조개구이': '생선 새우 조개 구이',
  '신비한 베이킹': '신비한 빵',
  '알록달록 채소 착즙 주스': '알록달록 야채 주스',
  '오리지널 통밀 케이크': '고소한 통밀 케이크',
  '유리빛 과일 파이': '크리스털 후르츠 파이',
  '제철 채소 바비큐 파티': '제철 야채 바비큐 파티',
  '조개 볶음': '게와 조개 볶음',
  '진귀한 모둠 바비큐': '유니크 모둠 바비큐',
  '채소 생선구이': '야채 생선구이',
  '천연 샐러드': '신선 샐러드',
  '축하의 순간 케이크': '축하 케이크',
  '토마토 생선탕': '토마토 생선 조림',
  '토마토 죽순 홍송탕': '토마토 죽순 보르시치',
  '토마토 해시브라운 구이': '토마토 해시브라운',
  '파인애플 리조토': '파인애플 리소토',
  '파인애플 생선 꼬치 조림': '파인애플 생선 꼬치',
  '해물 도리아': '해산물 도리아',
  '해안풍 꼬치구이': '바닷바람 꼬치구이',
  '헤샤 열매 한 잔': '헤샤 열매 주스',
  '환상 불꽃 퐁당 케이크': '환상 하트 라바 케이크',
  '환상 오름물고기 만찬': '환상 알록달록 생선 만찬',
  '환상 충격 감자 파이': '환상 코티지 파이',
  '환상의 과일 새우 플래터': '환상 과일 새우 플래터',
  '환상의 만찬 대왕 꼬치구이': '꿈의 만찬: 대왕 꼬치구이',
  '환상의 만찬 디저트 타워': '꿈의 만찬: 디저트 타워',
  '환상의 매콤 불맛 볶음밥': '환상 매콤 볶음밥',
  '환상의 멜팅 파인애플 타르트': '환상 촉촉 파인애플 타르트',
  '환상의 모둠 바비큐': '환상 모둠 바비큐',
  '환상적인 만찬 한솥 스튜': '꿈의 만찬: 대왕 스튜',
};
const PAL = 'petit-pals';
const HEART = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 17S2.5 12.4 2.5 7.300A3.9 3.9 0 0 1 10 5.700a3.9 3.9 0 0 1 7.5 1.600C17.5 12.4 10 17 10 17z"/></svg>';
const palOf = id => PALS.find(p => p.id === id);
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
const face = id => `<img class="face" src="img/pals/${id}.webp" alt="" decoding="sync" draggable="false">`;
const AGO = ['오늘', '어제', '그제'];
let order, here, hide, fav, gifts, mine, ever, tally, often, ago = 0;
function heartsFirst() {
  const loved = id => fav.includes(id);
  here = [...here.filter(loved), ...here.filter(id => !loved(id))];
}
function loadPals() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(PAL), (k, v) => Object.hasOwn(RENAMED, v) ? RENAMED[v] : v) || {}; } catch {}
  const ids = list => Array.isArray(list) ? [...new Set(list)].filter(palOf) : [];
  const lists = o => Object.fromEntries(Object.entries(o || {}).filter(([id, list]) => palOf(id) && Array.isArray(list)));
  const once = o => Object.fromEntries(Object.entries(lists(o)).map(([id, list]) => [id, [...new Set(list)]]));
  here = ids(s.here);
  hide = ids(s.hide);
  fav = ids(s.fav);
  order = ids([...ids(s.order || s.here), ...PALS.map(p => p.id)]);
  if (!s.added) here = order.filter(id => here.includes(id));
  here = [...new Set([...here, ...hide])];
  heartsFirst();
  gifts = lists(s.gifts);
  mine = once(s.mine);
  ever = once(s.ever);
  often = once(s.often);
  tally = lists(s.tally);
  for (const id in tally) tally[id] = [...tally[id].reduce((sum, [name, n]) => sum.set(name, (sum.get(name) || 0) + n), new Map())];
}
function savePals() {
  try { localStorage.setItem(PAL, JSON.stringify({ added: true, order, here, hide, fav, gifts, mine, ever, tally, often })); } catch {}
}
loadPals();

const given = (id, day) => (gifts[id] || []).find(([d]) => d === day)?.[1];
const picked = p => mine[p.id] || p.loves;
const free = () => order.filter(id => !hide.includes(id));
const shown = () => here.filter(id => !hide.includes(id));
const past = (id, name) => (tally[id] || []).find(([n]) => n === name)?.[1] || 0;
const times = (id, name) => past(id, name) + (gifts[id] || []).filter(([, n]) => n === name).length;
function ageGifts(id) {
  const all = gifts[id] || [], fresh = ([d]) => d > today() - AGO.length;
  ever[id] = [...new Set([...(ever[id] || []), ...all.filter(g => !fresh(g)).map(([, n]) => n)])];
  for (const [, name] of all.filter(g => !fresh(g))) tally[id] = [...(tally[id] || []).filter(([n]) => n !== name), [name, past(id, name) + 1]];
  gifts[id] = all.filter(fresh);
}
function give(id, name, day = today()) {
  ageGifts(id);
  gifts[id] = [...(name ? [[day, name]] : []), ...gifts[id].filter(([d]) => d !== day)];
  if (day === today()) state.done[`gift-${id}`] = +!!name;
}

function card(p) {
  const off = hide.includes(p.id);
  const who = off ? `<h4 class="who">${face(p.id)}${p.name}</h4>` : `<h4><button type="button" class="grip" aria-label="${p.name}, 화살표로 순서 변경, Delete로 숨기기">${face(p.id)}${p.name}</button></h4><button type="button" class="fav" aria-label="${p.name} 즐겨찾기">${HEART}</button>`;
  return `<div class="pal" data-pal="${p.id}">
    <div class="top">${who}${item([`chat-${p.id}`, '대화'])}${item([`gift-${p.id}`, '선물'])}</div>
    <div class="gifts"><button type="button" class="more" aria-label="${p.name} 선물 목록">선물 목록</button>${off ? `<button type="button" class="back" data-back="${p.id}" aria-label="${p.name} 다시 보이기">다시 보이기</button>` : ''}${picked(p).map(n => `<button type="button" class="gift" data-gift="${esc(n)}"><span class="was"></span>${esc(n)}</button>`).join('')}</div></div>`;
}
const chip = p => `<button type="button" class="out" data-add="${p.id}">${face(p.id)}${p.name}</button>`;

function renderPals() {
  const cards = shown().map(palOf), perks = cards.filter(p => p.perk).map(p => p.perk);
  $('pals').style.minHeight = `${$('pals').offsetHeight}px`;
  $('tray').innerHTML = free().map(id => chip(palOf(id))).join('');
  $('hidden').innerHTML = hide.map(id => card(palOf(id))).join('');
  $('pals').innerHTML = cards.map(card).join('');
  document.querySelector('[data-list=perk]').innerHTML = perks.length ? group(['이웃 콘텐츠', perks]) : '<p class="keep">추가한 이웃의 콘텐츠 없음</p>';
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
    c.querySelector('.fav')?.setAttribute('aria-pressed', on);
    for (const b of c.querySelectorAll('.gift')) {
      b.setAttribute('aria-pressed', given(id, today()) === b.dataset.gift);
      const days = AGO.filter((_, k) => given(id, today() - k) === b.dataset.gift);
      const main = !!often[id]?.includes(b.dataset.gift);
      b.classList.toggle('past', days.length > 0);
      b.classList.toggle('often', main);
      b.title = main ? '자주 주는 선물' : '';
      b.querySelector('.was').textContent = days.join('·');
    }
  }
  count($('met'), $('met'), met, cards.length);
}
function settlePals() {
  $('pals').style.minHeight = '';
}

const flip = (list, id) => list.includes(id) ? list.filter(x => x !== id) : [...list, id];
const look = (q, still) => document.querySelector(q)?.focus({ preventScroll: !!still });
function hidePal(id) {
  hide = [...hide.filter(x => x !== id), id];
  if (!here.includes(id)) here.push(id);
  heartsFirst();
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
    return b && { id: b.dataset.add || b.closest('.pal').dataset.pal, hold: e.pointerType !== 'mouse', card: !b.dataset.add, was: [[...order], [...here]] };
  },
  label: ({ id }) => `${face(id)}${palOf(id).name}`,
  over(at, { id, card }) {
    const spot = at?.closest(card ? '#pals .pal' : '[data-add]'), over = spot?.dataset.pal || spot?.dataset.add;
    $('hide').classList.toggle('over', !!at?.closest('#hide'));
    if (over && over !== id) move(id, over, card);
    for (const c of document.querySelectorAll('#pals .pal, [data-add]')) {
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

const LOVE = '가장 좋아하는 것', LIKE = '선호하는 것', HATE = '싫어하는 것', OWN = '별지기가 고른 선물', LOG = '스타 코브', REST = '그 밖의 물건', ANY = '전체', SORTS = [ANY, '의상', '가구', '꽃'];
let who, kind, sort, undone = {};
const tagged = (name, tag) => typeof ITEMS !== 'undefined' && ITEMS.some(i => i.name === name && i.tags.includes(tag));
const covers = (names, want) => names.some(n => n === want || tagged(n, want));
const wants = p => [...p.loves, ...p.likes];
const lately = (p, want) => covers((gifts[p.id] || []).map(([, n]) => n), want);
const gave = (p, want) => lately(p, want) || covers(ever[p.id] || [], want);
const owning = () => kind === OWN && !$('pick-word').value.trim();
function openPicker(id) {
  who = palOf(id);
  undone = {};
  ageGifts(id);
  kind = OWN;
  sort = ANY;
  $('pick-title').innerHTML = `${face(id)}${who.name} 선물 목록`;
  $('pick-avoid').textContent = `싫어하는 것: ${who.hates.join(', ')}`;
  $('pick-kinds').innerHTML = who.likes.map(t => `<button type="button" data-to="${t}">${t}</button>`).join('');
  $('pick-word').value = '';
  $('pick-hide').textContent = hide.includes(id) ? '다시 보이기' : '이웃 숨기기';
  $('pick-hide').setAttribute('aria-label', `${who.name} ${hide.includes(id) ? '다시 보이기' : '숨기기'}`);
  $('picker').showModal();
  listGifts();
  if (typeof ITEMS === 'undefined') {
    const s = document.createElement('script');
    s.src = 'items.js';
    s.onload = () => listGifts(true);
    s.onerror = () => { $('pick-note').textContent = '목록을 불러오지 못했습니다. 이름을 직접 입력할 수 있습니다.'; };
    document.head.append(s);
  }
}
function listGifts(still) {
  const word = $('pick-word').value.trim(), bare = s => s.replace(/\s/g, ''), top = $('pick-list').scrollTop;
  for (const b of [...$('pick-main').children, ...$('pick-kinds').children]) b.setAttribute('aria-pressed', !word && b.dataset.to === kind);
  const all = typeof ITEMS === 'undefined' ? [] : ITEMS, has = (i, t) => i.name === t || !!i.tags?.includes(t);
  const about = n => who.likes.includes(n) ? { name: n, kind: '종류 전체' } : all.find(i => i.name === n) || { name: n, kind: '' };
  const bad = i => who.loves.includes(i.name) ? [] : who.hates.filter(h => has(i, h));
  const good = i => who.loves.includes(i.name) ? [LOVE] : bad(i).length ? [] : who.likes.filter(t => has(i, t));
  const some = all.filter(i => !word && i.tags.includes(kind) && !bad(i).length), sorts = new Set(some.map(i => i.kind));
  for (const b of $('pick-sorts').children) {
    b.hidden = sorts.size < 2 || b.dataset.sort !== ANY && !sorts.has(b.dataset.sort);
    b.setAttribute('aria-pressed', b.dataset.sort === sort);
  }
  const what = (i, more, under = word ? LOVE : kind) => {
    const loved = who.loves.includes(i.name), off = bad(i), tags = word ? (i.tags || []).filter(t => !off.includes(t)) : [];
    const fit = [...good(i), ...loved ? who.likes.filter(t => tags.includes(t)) : []].filter(t => t !== under && t !== i.name);
    const why = [fit.length && `<b>${fit.join(', ')}</b>`, ...tags.filter(t => t !== i.name && !fit.includes(t))].filter(Boolean).join(', ');
    const no = off.filter(t => !word || t !== i.name).join(', ');
    return `<span class="what">${esc(i.name)}<small>${[i.kind, no && `${HATE}(${no})`, why, more].filter(Boolean).join(' · ')}</small></span>`;
  };
  const head = (title, note) => `<li class="head"><h3>${title}</h3><small>${note}</small></li>`;
  const pick = i => `<li><button type="button" class="line" data-put="${esc(i.name)}">${what(i)}<span class="put" aria-hidden="true"></span></button></li>`;
  const check = n => `<li><button type="button" class="line" data-name="${n}">${STAR}<span>${n}</span><small></small></button></li>`;
  const log = n => times(who.id, n) ? `${times(who.id, n)}번 줌` : '';
  let html;
  if (word) {
    const hit = [...new Map([...[...who.loves, ...who.likes, ...picked(who)].map(about), ...all].map(i => [i.name, i])).values()].filter(i => bare(i.name).includes(bare(word)));
    if (!hit.some(i => i.name === word)) hit.push({ name: word, kind: '직접 입력' });
    const place = i => good(i)[0] === LOVE ? LOVE : good(i).length ? LIKE : bad(i).length ? HATE : REST;
    html = [LOVE, LIKE, REST, HATE].map(t => [t, hit.filter(i => place(i) === t)]).filter(([, some]) => some.length).map(([t, some]) => head(t, `${some.length}개`) + some.map(pick).join('')).join('');
  } else if (kind === LOG) {
    html = head(LOVE, '게임 표기 「선호」') + who.loves.map(check).join('') + head(LIKE, '게임 표기 「선호하는 것」') + who.likes.map(check).join('');
  } else if (kind === OWN) {
    const gone = who.loves.filter(n => !picked(who).includes(n));
    html = (picked(who).map(n => `<li data-row="${esc(n)}"><button type="button" class="hold" aria-label="${esc(n)}, 위아래 화살표로 순서 변경">${HOLD}</button>${what(about(n), log(n))}<button type="button" class="put" data-often="${esc(n)}" aria-label="${esc(n)} 자주 주는 선물">자주</button><button type="button" class="put" data-put="${esc(n)}" aria-label="${esc(n)} 빼기">빼기</button></li>`).join('')
      || '<li class="none">담은 선물이 없습니다. 위의 종류에서 고르거나 이름으로 찾을 수 있습니다.</li>')
      + (gone.length ? head('스타 코브에서 빠진 것', '가장 좋아하는 것 중 목록에 없음') + gone.map(n => `<li>${what(about(n), log(n), LOVE)}<button type="button" class="put" data-put="${esc(n)}" aria-label="${esc(n)} 담기">담기</button></li>`).join('') : '');
  } else html = (sort === ANY ? pick(about(kind)) : '') + some.filter(i => sort === ANY || i.kind === sort).map(pick).join('');
  $('pick-list').innerHTML = html;
  $('pick-list').scrollTop = still === true ? top : 0;
  countPicked();
}
function mark(name) {
  const id = who.id, on = gave(who, name), days = on ? (gifts[id] || []).filter(([, n]) => covers([n], name)) : (undone[name] || []).filter(([day]) => !given(id, day));
  for (const [day, n] of days) give(id, on ? '' : n, day);
  undone[name] = on ? days : [];
  if (!on && days.length) return;
  const old = ever[id] || [], was = typeof ITEMS === 'undefined' ? old : wants(who).filter(w => covers(old, w));
  ever[id] = on ? was.filter(w => w !== name) : [...was, name];
}
function countPicked() {
  const word = $('pick-word').value.trim(), all = wants(who), left = all.filter(w => !gave(who, w)), many = `${picked(who).length}개 담음`;
  $('pick-rest').textContent = left.length ? `남은 빈칸: ${left.join(', ')}` : `별지기님의 ${who.name}에 대한 애정이 확인되었어요!`;
  $('pick-note').textContent = word ? `전체 물건에서 찾음, ${many}` : kind === LOG ? `${all.length - left.length} / ${all.length} 채움, 누르면 기록, 다시 누르면 취소` : kind === OWN ? `${many}, 「자주」를 누르면 카드에 색 테두리` : many;
  for (const b of $('pick-list').querySelectorAll('[data-name]')) {
    const on = !left.includes(b.dataset.name);
    b.querySelector('small').textContent = lately(who, b.dataset.name) ? '최근에 줌' : '';
    b.setAttribute('aria-pressed', on);
    b.querySelector('.star').classList.toggle('on', on);
  }
  for (const b of $('pick-list').querySelectorAll('[data-often]')) b.setAttribute('aria-pressed', !!often[who.id]?.includes(b.dataset.often));
  for (const b of $('pick-list').querySelectorAll('.line[data-put]')) {
    const on = picked(who).includes(b.dataset.put);
    b.setAttribute('aria-pressed', on);
    b.querySelector('.put').textContent = on ? '담음' : '담기';
  }
}
const giftRow = name => [...$('pick-list').querySelectorAll('[data-row]')].find(li => li.dataset.row === name);
function sortGifts(list) {
  mine[who.id] = list;
  save();
  listGifts(true);
}
const giftDrag = {
  get box() { return $('pick-list'); },
  find(e) {
    const id = e.target.closest(e.pointerType === 'mouse' ? '.hold, .what' : '.hold')?.closest('[data-row]')?.dataset.row;
    return id && { id, list: [...picked(who)] };
  },
  label: ({ id }) => esc(id),
  over: (at, { id, list, nowY }) => slide(giftRow(id), nowY, list),
  drop: ({ list }) => { if ($('picker').open) sortGifts(list); },
};
function giftKey(e) {
  const id = e.target.closest('.hold')?.closest('[data-row]').dataset.row, step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
  if (!id || !step || e.altKey || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  const list = [...picked(who)], to = list[list.indexOf(id) + step];
  if (!to) return;
  shift(list, id, to);
  sortGifts(list);
  giftRow(id).querySelector('.hold').focus();
}

function startPals() {
  document.querySelector('[data-list=near]').innerHTML = `<section>
    <header><h3>이웃 추가</h3><p class="tip">누르면 추가·빼기<span class="drag">, 끌어서 순서 변경</span></p></header>
    <div class="chips" id="tray"></div>
    <p class="keep">이웃과 선물 목록은 초기화되지 않습니다.</p>
    <header class="bond"><h3>친밀도</h3><p class="num" id="met"></p><p class="tip">준 선물 누르기, 얼굴<span class="press"> 길게 눌러</span> 끌어서 순서 변경</p><div class="seg" role="group" aria-labelledby="ago-name"><span class="tip" id="ago-name">선물 준 날</span>${AGO.map((t, k) => `<button type="button" data-ago="${k}">${t}</button>`).join('')}</div></header>
    <div class="grid" id="pals"></div>
    <div id="hide"><header><h3>숨긴 이웃</h3><p class="tip">여기로 끌어서 숨기기</p></header><div class="grid" id="hidden"></div></div></section>`;
  $('pick-word').addEventListener('input', () => listGifts());
  const main = document.createElement('div');
  main.id = 'pick-main';
  main.setAttribute('role', 'group');
  main.setAttribute('aria-label', '목록 고르기');
  main.innerHTML = [OWN, LOG].map(t => `<button type="button" data-to="${t}">${t}</button>`).join('');
  $('pick-kinds').before(main);
  for (const box of [main, $('pick-kinds')]) box.addEventListener('click', e => {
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
    const { name, put, often: main } = e.target.closest('button')?.dataset || {};
    if (put) {
      if (owning() && e.detail > 1) return;
      const at = picked(who).indexOf(put);
      mine[who.id] = flip(picked(who), put);
      if (owning()) {
        listGifts(true);
        const all = [...$('pick-list').querySelectorAll('[data-put]')];
        (all.find(b => b.dataset.put === put) || all[Math.min(at, all.length - 1)])?.focus({ preventScroll: true });
      }
    } else if (main) {
      often[who.id] = flip(often[who.id] || [], main);
    } else if (name) {
      mark(name);
    } else return;
    save();
    countPicked();
  });
  dragFrom($('pick-list'), giftDrag);
  $('pick-list').addEventListener('keydown', giftKey);
  $('pick-hide').addEventListener('click', () => {
    if (hide.includes(who.id)) {
      hide = flip(hide, who.id);
      save();
    } else hidePal(who.id);
    $('picker').close();
  });
  let outside = false;
  const off = e => {
    const r = $('picker').getBoundingClientRect();
    return e.target === $('picker') && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
  };
  $('picker').addEventListener('pointerdown', e => { outside = off(e); });
  $('picker').addEventListener('click', e => { if (outside && off(e)) $('picker').close(); });
  $('picker').addEventListener('close', () => {
    renderPals();
    look(`[data-pal=${who.id}] .more`, hide.includes(who.id));
  });
  dragFrom($('list'), palDrag);
  $('list').addEventListener('keydown', gripKey);
  let wide = innerWidth;
  addEventListener('resize', () => { if (wide !== innerWidth) { wide = innerWidth; settlePals(); } });
  renderPals();
}
