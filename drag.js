let lift = null, dropped = false;
function shift(list, id, to) {
  const from = list.indexOf(id), at = list.indexOf(to);
  list.splice(at, 0, list.splice(from, 1)[0]);
}
function dragFrom(area, how) {
  area.addEventListener('click', e => { if (dropped) { dropped = false; e.stopImmediatePropagation(); } }, true);
  area.addEventListener('pointerdown', e => {
    const got = lift || e.button ? null : how.find(e);
    if (got) lift = { ...got, how, pointer: e.pointerId, x: e.clientX, y: e.clientY, on: false };
  });
}
function drag(e) {
  if (lift?.pointer !== e.pointerId) return;
  if (!e.buttons) return letGo(e);
  Object.assign(lift, { nowX: e.clientX, nowY: e.clientY });
  if (!lift.on) {
    if (Math.hypot(e.clientX - lift.x, e.clientY - lift.y) < 6) return;
    lift.on = true;
    $('carry').innerHTML = lift.how.label(lift);
    $('carry').showPopover();
    document.body.classList.add('lifting');
    requestAnimationFrame(glide);
  }
  carry();
}
function carry() {
  $('carry').style.translate = `${lift.nowX + 12}px ${lift.nowY + 12}px`;
  lift.how.over(document.elementFromPoint(lift.nowX, lift.nowY), lift);
}
function glide() {
  if (!lift?.on) return;
  const box = lift.how.box, edge = box ? 30 : 70, { top, bottom } = box ? box.getBoundingClientRect() : { top: 0, bottom: innerHeight };
  const step = lift.nowY < top + edge ? -12 : lift.nowY > bottom - edge ? 12 : 0;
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
  if (!done.on) return;
  dropped = true;
  setTimeout(() => { dropped = false; });
  $('carry').hidePopover();
  document.body.classList.remove('lifting');
  done.how.drop(done, e.type);
}
addEventListener('pointermove', drag);
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, letGo);
