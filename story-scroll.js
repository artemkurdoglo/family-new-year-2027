function startStoryScroll(reader, slides, { onEnter, onChange }) {
  const listeners = new AbortController();
  const { signal } = listeners;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let destination = null;
  let height;
  let settleTimer;
  let wheelTimer;
  let wheelMode;
  let wheelDistance = 0;
  let touch;

  function activate(index) {
    const slide = slides[index];
    slide.inert = false;
    slide.classList.add('is-playing');
    slide.querySelector('h1').focus({ preventScroll: true });

    for (const other of slides) {
      if (other === slide) continue;
      other.inert = true;
      other.classList.remove('is-playing');
    }

    current = index;
    destination = null;
  }

  function settle() {
    clearTimeout(settleTimer);
    const nearest = Math.round(reader.scrollTop / height);
    const adjacent = Math.max(current - 1, Math.min(current + 1, nearest));
    const index = destination ?? adjacent;
    if (Math.abs(reader.scrollTop - index * height) > 1) {
      reader.scrollTo({ top: index * height, behavior: 'auto' });
    }
    if (index !== current) {
      if (destination === null) onChange(index);
      activate(index);
    }
    destination = null;
  }

  function afterScroll() {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settle, 110);
  }

  function move(direction) {
    if (destination !== null) return;
    const index = current + direction;
    if (!slides[index]) return;
    destination = index;
    onChange(index);
    slides[index].scrollTop = 0;
    slides[index].classList.add('is-playing');
    onEnter(slides[index], slides[current]);
    reader.scrollTo({ top: index * height, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    if (reducedMotion.matches) settle();
    else afterScroll();
  }

  function canReadFurther(direction) {
    const slide = slides[current];
    return direction < 0
      ? slide.scrollTop > 1
      : slide.scrollTop + slide.clientHeight < slide.scrollHeight - 1;
  }

  function onWheel(event) {
    if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    const multiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1;
    const delta = event.deltaY * multiplier;
    const direction = Math.sign(delta);

    clearTimeout(wheelTimer);
    // Keep the entire wheel burst together, including a trackpad's momentum.
    wheelTimer = setTimeout(() => {
      wheelMode = undefined;
      wheelDistance = 0;
    }, 170);

    if (destination !== null) wheelMode = 'page';
    if (wheelMode === undefined && canReadFurther(direction)) wheelMode = 'content';
    if (wheelMode === 'content' && canReadFurther(direction)) return;

    event.preventDefault();
    if (wheelMode !== undefined) return;
    if (Math.sign(wheelDistance) !== direction) wheelDistance = 0;
    wheelDistance += delta;
    if (Math.abs(wheelDistance) < 20) return;
    wheelMode = 'page';
    move(direction);
  }

  function onTouchStart(event) {
    const finger = event.touches[0];
    touch = event.touches.length === 1 ? { x: finger.clientX, y: finger.clientY } : null;
  }

  function onTouchMove(event) {
    if (!touch || event.touches.length !== 1) return;
    const finger = event.touches[0];
    const vertical = touch.y - finger.clientY;
    if (!touch.mode && Math.abs(vertical) > Math.abs(touch.x - finger.clientX)) {
      touch.mode = destination === null && canReadFurther(Math.sign(vertical)) ? 'content' : 'page';
    }
    if (touch.mode === 'page' && event.cancelable) event.preventDefault();
  }

  function onTouchEnd(event) {
    const gesture = touch;
    touch = null;
    if (gesture?.mode !== 'page') return;
    const finger = event.changedTouches[0];
    const delta = gesture.y - finger.clientY;
    if (Math.abs(delta) < 42 || Math.abs(delta) < Math.abs(gesture.x - finger.clientX) * 1.15) return;
    if (event.cancelable) event.preventDefault();
    move(Math.sign(delta));
  }

  function onKeyDown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const keys = { ArrowUp: -1, PageUp: -1, ArrowDown: 1, PageDown: 1 };
    const direction = event.key === ' ' && !event.target.closest('button, a')
      ? (event.shiftKey ? -1 : 1)
      : keys[event.key];
    if (!direction || (destination === null && canReadFurther(direction))) return;
    event.preventDefault();
    if (!event.repeat) move(direction);
  }

  reader.replaceChildren(...slides);
  height = reader.clientHeight;
  reader.scrollTo({ top: 0, behavior: 'auto' });
  activate(0);
  onChange(0);

  reader.addEventListener('scroll', afterScroll, { passive: true, signal });
  reader.addEventListener('scrollend', () => {
    if (destination !== null && Math.abs(reader.scrollTop - destination * height) <= 1) settle();
  }, { signal });
  reader.addEventListener('wheel', onWheel, { passive: false, signal });
  reader.addEventListener('touchstart', onTouchStart, { passive: true, signal });
  reader.addEventListener('touchmove', onTouchMove, { passive: false, signal });
  reader.addEventListener('touchend', onTouchEnd, { passive: false, signal });
  reader.addEventListener('touchcancel', () => { touch = null; }, { signal });
  reader.addEventListener('keydown', onKeyDown, { signal });

  const sizeObserver = new ResizeObserver(() => {
    if (reader.clientHeight === height) return;
    height = reader.clientHeight;
    reader.scrollTo({ top: (destination ?? current) * height, behavior: 'auto' });
    settle();
  });
  sizeObserver.observe(reader);

  return () => {
    listeners.abort();
    sizeObserver.disconnect();
    clearTimeout(settleTimer);
    clearTimeout(wheelTimer);
    reader.replaceChildren();
  };
}
