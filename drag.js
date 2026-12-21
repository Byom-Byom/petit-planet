let lift = null, dropped = false;
function shift(list, id, to) {
  const from = list.indexOf(id), at = list.indexOf(to);
  list.splice(at, 0, list.splice(from, 1)[0]);
}
function dragFrom(area, how) {
  area.addEventListener('click', e => { if (dropped) { dropped = false; e.stopImmediatePropagation(); } }, true);
  area.addEventListener('pointerdown', e => {
    const got = lift || e.button ? null : how.find(e);
    if (!got) return;
    lift = { ...got, how, pointer: e.pointerId, x: e.clientX, y: e.clientY, nowX: e.clientX, nowY: e.clientY, on: false };
    if (got.hold) lift.timer = setTimeout(() => { raise(); carry(); }, 350);
  });
  area.addEventListener('touchmove', e => { if (lift?.on && e.cancelable) e.preventDefault(); }, { passive: false });
  area.addEventListener('contextmenu', e => { if (lift?.hold) e.preventDefault(); });
}
function raise() {
  lift.on = true;
  $('carry').innerHTML = lift.how.label(lift);
  $('carry').showPopover();
  document.body.classList.add('lifting');
  requestAnimationFrame(glide);
}
function drag(e) {
  if (lift?.pointer !== e.pointerId) return;
  if (!e.buttons) return letGo(e);
  Object.assign(lift, { nowX: e.clientX, nowY: e.clientY });
  if (!lift.on) {
    if (Math.hypot(e.clientX - lift.x, e.clientY - lift.y) < (lift.hold ? 10 : 6)) return;
    if (lift.hold) return letGo(e);
    raise();
  }
  carry();
}
function carry() {
  $('carry').style.translate = `${lift.nowX + 12}px ${lift.nowY + 12}px`;
  lift.how.over(document.elementFromPoint(lift.nowX, lift.nowY), lift);
}
function slide(own, y, list) {
  if (!own) return;
  const rows = [...own.parentElement.querySelectorAll('[data-row]')], boxes = rows.map(x => x.getBoundingClientRect());
  const at = Math.min(Math.max(y, Math.min(...boxes.map(b => b.top)) + 1), Math.max(...boxes.map(b => b.bottom)) - 1);
  const k = boxes.findIndex(b => b.bottom > at && b.top <= at), id = own.dataset.row, to = rows[k]?.dataset.row;
  if (to && to !== id && (list.indexOf(id) < list.indexOf(to) ? at > boxes[k].bottom - own.offsetHeight : at < boxes[k].top + own.offsetHeight)) shift(list, id, to);
  for (const x of rows) {
    x.style.order = list.indexOf(x.dataset.row);
    x.classList.toggle('lifted', x === own);
  }
}
function glide() {
  if (!lift?.on) return;
  const box = lift.how.box, edge = box ? 30 : 70, { top, bottom } = box ? box.getBoundingClientRect() : { top: 0, bottom: innerHeight };
  const step = lift.nowY < Math.min(top + edge, lift.y) ? -12 : lift.nowY > Math.max(bottom - edge, lift.y) ? 12 : 0;
  if (step) {
    (box || window).scrollBy(0, box ? step / 2 : step);
    carry();
  }
  requestAnimationFrame(glide);
}
function letGo(e) {
  if (lift?.pointer !== e.pointerId) return;
  const done = lift;
  lift = null;
  clearTimeout(done.timer);
  if (!done.on) return;
  dropped = true;
  setTimeout(() => { dropped = false; });
  $('carry').hidePopover();
  document.body.classList.remove('lifting');
  done.how.drop(done, e.type);
}
addEventListener('pointermove', drag);
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, letGo);
