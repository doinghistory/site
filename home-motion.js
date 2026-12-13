(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cover = document.querySelector('.cover');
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

  // The outgoing frame keeps travelling until it is completely covered.
  const interval = 8600;
  const overlap = 2500;
  const travel = interval + overlap + 700;
  const paths = [
    // 中宮寺 — 顔から光背へ、少しずつ引く
    ['translate3d(-3.6%, 2.1%, 0) scale(1.225)', 'translate3d(1.6%, -1%, 0) scale(1.055)'],
    // 洛中洛外図 — 金雲に沿って横にたどる
    ['translate3d(-8.5%, -1.6%, 0) scale(1.23)', 'translate3d(8.5%, 1.6%, 0) scale(1.2)'],
    // 瑠璃光院 — 庭とその映り込みへ寄る
    ['translate3d(-1%, -.6%, 0) scale(1.04)', 'translate3d(4.5%, -4.7%, 0) scale(1.24)']
  ];

  // Decode just the next work before the transition. A slow connection
  // never interrupts the movement of the picture already on screen.
  let preload;
  function prepare(i) {
    if (preload?.index === i) return preload;
    const photo = new Image();
    photo.alt = art[i].alt;
    photo.className = 'cover-image';
    photo.dataset.scene = i;
    photo.src = art[i].src;
    const ready = photo.decode().then(() => photo, () => null);
    preload = {index:i, ready};
    return preload;
  }

  // Pause the cover while it is off screen or a dialog is open.
  function autoplay(element, delay, next, onState) {
    let visible = false;
    let timer = 0;
    function update() {
      clearTimeout(timer);
      const playing = visible && !reduced.matches && !document.hidden && !document.querySelector('dialog[open]');
      onState(playing);
      if (playing) timer = setTimeout(() => { next(); update(); }, delay);
    }
    reduced.addEventListener('change', update);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(element);
    new MutationObserver(update).observe(document.body, {subtree:true, attributes:true, attributeFilter:['open']});
    document.addEventListener('visibilitychange', update);
    update();
  }

  let current = 0;
  let request = 0;
  let moving = false;
  let captionTimer;
  const unavailable = new Set();
  let picture = cover.querySelector('.cover-image');
  let drift;
  let dissolve;

  function pan() {
    drift = null;
    if (!picture.animate || (reduced.matches && !moving)) return;
    // Keep the face in the frame on narrow portrait screens.
    const portrait = current === 0 && cover.clientWidth < cover.clientHeight;
    const frames = portrait
      ? ['translate3d(5.8%, 2.6%, 0) scale(1.18)', 'translate3d(1.8%, -1.6%, 0) scale(1.05)']
      : paths[current];
    drift = picture.animate({transform:frames}, {
      duration:travel, easing:'linear', iterations:Infinity, direction:'alternate'
    });
    if (!moving) drift.pause();
  }
  function setCaption(i) {
    const entry = art[i];
    openArt.firstChild.textContent = entry.title;
    openArt.setAttribute('aria-label', entry.title + 'の全体と出典を見る');
    image.src = entry.src;
    image.alt = entry.alt;
    caption.innerHTML = entry.credit;
  }
  async function show(i) {
    const id = ++request;
    if (i === current) return;
    const pending = prepare(i);
    const next = await pending.ready;
    if (id !== request) return;
    if (!next) {
      if (preload === pending) preload = null;
      unavailable.add(i);
      if (moving) advanceScene();
      return;
    }
    unavailable.delete(i);
    if (plate.open || !moving) return;
    preload = null;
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
      if (moving && picture === next) prepare((i + 1) % art.length);
    }
    if (reduced.matches || !next.animate) {
      setCaption(i);
      return clear();
    }
    const duration = overlap;
    captionTimer = setTimeout(() => { if (!plate.open) setCaption(i); }, duration / 2);
    dissolve = next.animate([{opacity:0},{opacity:1}], {duration, easing:'ease-in-out'});
    dissolve.finished.then(clear);
  }

  function advanceScene() {
    for (let step = 1; step < art.length; step++) {
      const i = (current + step) % art.length;
      if (!unavailable.has(i)) return show(i);
    }
    unavailable.clear();
  }

  // Opening a work during a dissolve must not change the image being examined.
  plate.addEventListener('close', () => {
    if (image.getAttribute('src') !== art[current].src) setCaption(current);
  });
  picture.dataset.scene = '0';
  autoplay(cover, interval,
    advanceScene, playing => {
      if (moving === playing) return;
      moving = playing;
      if (playing) {
        if (drift) drift.play();
        else pan();
        if (!preload) prepare((current + 1) % art.length);
      } else {
        drift?.pause();
        if (dissolve?.playState === 'running' && !plate.open) {
          clearTimeout(captionTimer);
          dissolve.finish();
          setCaption(current);
        }
      }
    });
})();
