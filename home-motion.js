(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cover = document.querySelector('.cover');
  const scenes = document.querySelector('#scenes');
  const strip = document.querySelector('#eras-strip');
  const index = document.querySelector('#era-index');
  const plate = document.querySelector('#plate');
  const caption = plate.querySelector('figcaption');
  const image = plate.querySelector('img');
  const openArt = cover.querySelector('.see-art');
  const art = [plate.querySelector('figure'), ...document.querySelector('#cover-art').content.children]
    .map(figure => ({
      src: figure.querySelector('img').getAttribute('src'),
      alt: figure.querySelector('img').alt,
      title: figure.querySelector('h2').textContent,
      credit: figure.querySelector('figcaption').innerHTML
    }));

  // Each section has its own timer. Time spent off screen does not advance it.
  function autoplay(element, button, name, delay, next, onState = () => {}) {
    let enabled = !reduced.matches;
    let visible = false;
    let timer = 0;
    let held = false;
    function update() {
      clearTimeout(timer);
      const playing = enabled && visible && !held && !document.hidden && !document.querySelector('dialog[open]');
      button.classList.toggle('stopped', !enabled);
      const label = name + (enabled ? 'を止める' : 'を再開する');
      button.setAttribute('aria-label', label);
      button.title = label;
      onState(playing);
      if (playing) timer = setTimeout(() => { next(); update(); }, delay);
    }
    button.hidden = false;
    button.addEventListener('click', () => { enabled = !enabled; update(); });
    reduced.addEventListener('change', () => { enabled = !reduced.matches; update(); });
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(element);
    new MutationObserver(update).observe(document.body, {subtree:true, attributes:true, attributeFilter:['open']});
    document.addEventListener('visibilitychange', update);
    update();
    return {restart:update, hold(value) { held = value; update(); }};
  }

  let current = 0;
  let request = 0;
  let moving = false;
  let captionTimer;
  const unavailable = new Set();
  let picture = cover.querySelector('.cover-image');
  let drift;
  let dissolve;
  const keys = art.map((entry, i) => {
    const key = document.createElement('button');
    key.type = 'button';
    key.className = 'scene-key';
    key.setAttribute('aria-label', entry.title + 'を表示');
    key.title = entry.title;
    key.addEventListener('click', () => {
      show(i, true);
      background.restart();
    });
    scenes.querySelector('.play-toggle').before(key);
    return key;
  });

  function pan() {
    drift = null;
    if (!picture.animate || !moving) return;
    const frames = current === 1
      ? [{scale:'1.09',translate:'-2% 0'}, {scale:'1.045',translate:'1.8% 0'}]
      : [{scale:'1.062',translate:'.65% .35%'}, {scale:'1.005',translate:'0 0'}];
    drift = picture.animate(frames, {duration:15500, direction:'alternate', iterations:Infinity, easing:'linear'});
  }
  function setCaption(i) {
    const entry = art[i];
    keys.forEach((key, j) => {
      if (j === i) key.setAttribute('aria-current','true');
      else key.removeAttribute('aria-current');
    });
    openArt.firstChild.textContent = entry.title;
    openArt.setAttribute('aria-label', entry.title + 'の全体と出典を見る');
    image.src = entry.src;
    image.alt = entry.alt;
    caption.innerHTML = entry.credit;
  }
  async function show(i, manual) {
    const id = ++request;
    if (i === current) return;
    const next = new Image();
    next.src = art[i].src;
    next.alt = art[i].alt;
    next.className = 'cover-image';
    next.dataset.scene = i;
    try { await next.decode(); }
    catch {
      unavailable.add(i);
      if (id === request && !manual && moving) advanceScene();
      return;
    }
    unavailable.delete(i);
    if (id !== request || plate.open || (!manual && !moving)) return;
    clearTimeout(captionTimer);
    dissolve?.finish();
    const previous = picture;
    const oldDrift = drift;
    previous.setAttribute('aria-hidden','true');
    previous.after(next);
    picture = next;
    current = i;
    pan();
    function clear() {
      oldDrift?.cancel();
      previous.remove();
    }
    if (reduced.matches || !next.animate) {
      setCaption(i);
      return clear();
    }
    const duration = manual ? 650 : 2100;
    captionTimer = setTimeout(() => { if (!plate.open) setCaption(i); }, duration / 2);
    dissolve = next.animate([{opacity:0},{opacity:1}], {duration, easing:'ease-in-out'});
    dissolve.finished.then(clear);
  }

  function advanceScene() {
    for (let step = 1; step < art.length; step++) {
      const i = (current + step) % art.length;
      if (!unavailable.has(i)) return show(i, false);
    }
    unavailable.clear();
  }

  // Opening a work during a dissolve must not change the image being examined.
  plate.addEventListener('close', () => {
    if (!keys[current].hasAttribute('aria-current')) setCaption(current);
  });
  picture.dataset.scene = '0';
  keys[0].setAttribute('aria-current','true');
  scenes.hidden = false;
  const background = autoplay(cover, scenes.querySelector('.play-toggle'), '背景の動き', 10500,
    advanceScene, playing => {
      moving = playing;
      if (playing) { if (drift) drift.play(); else pan(); }
      else {
        drift?.pause();
        if (dissolve?.playState === 'running' && !plate.open) {
          clearTimeout(captionTimer);
          dissolve.finish();
          setCaption(current);
        }
      }
    });

  // Advance one period at a time, leaving the names stationary between moves.
  const eras = [...strip.children];
  const timeline = autoplay(strip, document.querySelector('#era-play'), '年表の自動送り', 4800, () => {
    const step = eras[1].getBoundingClientRect().left - eras[0].getBoundingClientRect().left;
    const atEnd = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2;
    if (atEnd) {
      strip.scrollTo({left:0, behavior:'instant'});
      if (!reduced.matches) strip.animate?.([{opacity:.35},{opacity:1}], {duration:500});
    } else {
      const next = (Math.floor(strip.scrollLeft / step + .05) + 1) * step;
      strip.scrollTo({left:next, behavior:reduced.matches ? 'instant' : 'smooth'});
    }
  });

  let hover = false;
  let touching = false;
  function hold() {
    timeline.hold(hover || touching || index.open || strip.matches(':focus-within'));
  }
  strip.addEventListener('pointermove', e => {
    if (!hover && e.pointerType === 'mouse') { hover = true; hold(); }
  });
  strip.addEventListener('pointerleave', () => { hover = false; hold(); });
  strip.addEventListener('touchstart', () => { touching = true; hold(); }, {passive:true});
  for (const type of ['touchend','touchcancel']) {
    strip.addEventListener(type, () => { touching = false; hold(); }, {passive:true});
  }
  strip.addEventListener('focusin', hold);
  strip.addEventListener('focusout', () => queueMicrotask(hold));
  strip.addEventListener('scrollend', timeline.restart);
  strip.addEventListener('wheel', timeline.restart, {passive:true});
  index.addEventListener('toggle', hold);
  document.querySelectorAll('.era-head [data-direction]').forEach(button => {
    button.addEventListener('click', timeline.restart);
  });
  hold();
})();
