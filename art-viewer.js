(() => {
  'use strict';
  const dialog = document.getElementById('plate');
  const figure = dialog.querySelector('figure');
  const image = figure.querySelector('img');
  const viewport = document.createElement('div');
  viewport.className = 'plate-view';
  viewport.tabIndex = 0;
  viewport.setAttribute('role', 'group');
  viewport.setAttribute('aria-label', '図版。拡大後は矢印キーで移動できます');
  image.replaceWith(viewport);
  image.draggable = false;
  viewport.append(image);
  dialog.querySelector('form').insertAdjacentHTML('afterbegin', `
    <div class="zoom" role="group" aria-label="図版の倍率">
      <button type="button" data-zoom="out" aria-label="縮小">−</button>
      <button type="button" data-zoom="reset" aria-label="全体を表示">全体</button>
      <button type="button" data-zoom="in" aria-label="拡大">＋</button>
    </div>`);
  const bar = dialog.querySelector('.zoom');
  const reset = bar.querySelector('[data-zoom=reset]');
  const pointers = new Map();
  let scale = 1;
  let x = 0;
  let y = 0;
  let moved = false;
  let tapScale = 1;
  const clamp = (v, min, max) => Math.max(min, Math.min(v, max));

  function paint() {
    const maxX = Math.max(0, (image.offsetWidth * scale - viewport.clientWidth) / 2);
    const maxY = Math.max(0, (image.offsetHeight * scale - viewport.clientHeight) / 2);
    x = clamp(x, -maxX, maxX);
    y = clamp(y, -maxY, maxY);
    image.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    viewport.classList.toggle('enlarged',scale > 1);
    reset.textContent = scale === 1 ? '全体' : scale.toFixed(1) + '倍';
    bar.firstElementChild.disabled = scale === 1;
    bar.lastElementChild.disabled = scale === 8;
  }
  function zoom(value, focusX = 0, focusY = 0) {
    // A finger or pointer must track the image one-to-one during a gesture.
    image.classList.toggle('zoom-step', dialog.open && !pointers.size);
    const next = clamp(value, 1, 8);
    x = focusX + (x - focusX) * next / scale;
    y = focusY + (y - focusY) * next / scale;
    scale = next;
    paint();
  }
  function point(event) {
    const box = viewport.getBoundingClientRect();
    return {x:event.clientX - box.left - box.width / 2, y:event.clientY - box.top - box.height / 2};
  }
  function gesture() {
    const [a,b] = pointers.values();
    if (!b) return {...a, span:1};
    return {x:(a.x+b.x)/2, y:(a.y+b.y)/2, span:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  viewport.addEventListener('pointerdown', e => {
    if (e.button !== 0 || pointers.size >= 2) return;
    tapScale = scale === 1 ? 2.5 : 1;
    if (image.classList.contains('zoom-step')) {
      // Catch the image where it is if a drag interrupts a zoom.
      const frame = new DOMMatrixReadOnly(getComputedStyle(image).transform);
      scale = clamp(frame.a, 1, 8);
      x = frame.e;
      y = frame.f;
      image.classList.remove('zoom-step');
      paint();
    }
    moved = pointers.size > 0;
    pointers.set(e.pointerId,point(e));
    viewport.setPointerCapture(e.pointerId);
  });
  viewport.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    const start = gesture();
    const next = point(e);
    if (!moved && Math.hypot(next.x-start.x,next.y-start.y) < 5) return;
    moved = true;
    pointers.set(e.pointerId,next);
    const end = gesture();
    x += end.x - start.x;
    y += end.y - start.y;
    zoom(scale * end.span / start.span, end.x, end.y);
  });
  viewport.addEventListener('pointerup', e => {
    if (!pointers.delete(e.pointerId) || moved) return;
    const position = point(e);
    zoom(tapScale, position.x, position.y);
  });
  viewport.addEventListener('lostpointercapture', e => pointers.delete(e.pointerId));
  viewport.addEventListener('keydown', e => {
    const delta = {ArrowUp:[0,60],ArrowDown:[0,-60],ArrowLeft:[60,0],ArrowRight:[-60,0]}[e.key];
    if (delta) {
      x += delta[0];
      y += delta[1];
      paint();
    } else if (e.key === '+' || e.key === '=') zoom(scale * 1.6);
    else if (e.key === '-') zoom(scale / 1.6);
    else if (e.key === '0') zoom(1);
    else if (e.key === 'Enter' || e.key === ' ') zoom(scale === 1 ? 2.5 : 1);
    else return;
    e.preventDefault();
  });
  bar.addEventListener('click', e => {
    const action = e.target.dataset.zoom;
    if (action === 'reset') zoom(1);
    if (action === 'in') zoom(scale * 1.6);
    if (action === 'out') zoom(scale / 1.6);
  });
  dialog.addEventListener('close', () => {
    pointers.clear();
    zoom(1);
  });
  new ResizeObserver(paint).observe(viewport);
  image.addEventListener('load',paint);
  paint();
})();
