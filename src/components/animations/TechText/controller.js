import { resolveColor } from '../resolveColor.js';
import { createLayout, glyphAt } from './layout.js';
import { createMotion, kick, advance } from './motion.js';
import { render } from './render.js';

const INHERIT = /^(currentcolor|inherit)$/i;

function palette(container, s) {
  const styles = getComputedStyle(container);
  const pick = value => !value || INHERIT.test(String(value).trim())
    ? styles.color
    : resolveColor(styles, value) || styles.color;
  return { ink: pick(s.color), accent: pick(s.accentColor) };
}

export function mountTechText(container, canvas, settingsRef, wakeRef) {
  const ctx = canvas?.getContext('2d');
  const scratch = document.createElement('canvas');
  const scratchCtx = scratch.getContext('2d');
  if (!container || !canvas || !ctx || !scratchCtx) return undefined;
  const surface = { ctx, scratchCtx };
  const motion = createMotion();
  const { pointer, grab, reducedMotion } = motion;
  const press = { x: 0, y: 0, time: 0, index: -1 };
  let raf = 0;
  let last = performance.now();
  let visible = false;
  let alive = true;
  let word = null;

  const tick = now => {
    raf = 0;
    const s = settingsRef.current;
    if (!s) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    const { ink, accent } = palette(container, s);
    const view = layout.measure(s, ink, surface);
    if (word !== view) {
      word = view;
      motion.dragging = -1;
      motion.frame.index = -1;
    }
    const pending = advance(motion, view, s, dt);
    if (container.style.cursor !== motion.cursor) container.style.cursor = motion.cursor;
    render(surface, view, motion, s, accent);
    if (pending && visible && alive) raf = requestAnimationFrame(tick);
  };

  const wake = () => {
    if (raf || !visible || !alive) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  wakeRef.current = wake;
  const layout = createLayout(container, scratchCtx, wake);
  const fontsLoaded = () => {
    motion.fontsReady = true;
    layout.invalidate();
  };

  // The canvas extends beyond the layout box so kicks and drags don't clip.
  const resize = () => {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pad = Math.max(0, settingsRef.current?.bleed || 0);
    canvas.style.inset = `${-pad}px`;
    canvas.style.width = `${width + pad * 2}px`;
    canvas.style.height = `${height + pad * 2}px`;
    canvas.width = Math.round((width + pad * 2) * dpr);
    canvas.height = Math.round((height + pad * 2) * dpr);
    Object.assign(surface, { width, height, dpr, pad });
    layout.invalidate();
  };

  const locate = e => {
    const rect = container.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
  };
  const onMove = e => {
    locate(e);
    pointer.inside = true;
    wake();
  };
  const onLeave = () => {
    if (motion.dragging >= 0) return;
    pointer.inside = false;
    wake();
  };
  const onDown = e => {
    locate(e);
    pointer.inside = true;
    const s = settingsRef.current;
    const primary = e.pointerType !== 'mouse' || e.button === 0;
    const index = motion.introducing || !primary ? -1 : glyphAt(word, pointer.x, pointer.y);
    press.x = pointer.x;
    press.y = pointer.y;
    press.time = performance.now();
    press.index = index;
    if (s?.draggable && index >= 0) {
      motion.dragging = index;
      grab.x = pointer.x - word.glyphs[index].offset.x;
      grab.y = pointer.y - word.glyphs[index].offset.y;
      container.setPointerCapture?.(e.pointerId);
    }
    wake();
  };
  const onUp = e => {
    if (motion.dragging >= 0) {
      motion.dragging = -1;
      container.releasePointerCapture?.(e.pointerId);
      const rect = container.getBoundingClientRect();
      pointer.inside =
        e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
    }
    if (
      e.type === 'pointerup' &&
      press.index >= 0 &&
      settingsRef.current?.clickKick &&
      !reducedMotion &&
      performance.now() - press.time < 450
    ) {
      const rect = container.getBoundingClientRect();
      if (Math.hypot(e.clientX - rect.left - press.x, e.clientY - rect.top - press.y) < 6) kick(motion, word, press.index);
    }
    press.index = -1;
    wake();
  };

  container.addEventListener('pointermove', onMove, { passive: true });
  container.addEventListener('pointerenter', onMove, { passive: true });
  container.addEventListener('pointerdown', onDown, { passive: true });
  container.addEventListener('pointerup', onUp, { passive: true });
  container.addEventListener('pointercancel', onUp, { passive: true });
  container.addEventListener('pointerleave', onLeave, { passive: true });

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  intersectionObserver.observe(container);
  const themeObserver = new MutationObserver(wake);
  for (const node of [document.documentElement, document.body]) {
    if (node) themeObserver.observe(node, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
  }
  const schemeQuery = window.matchMedia?.('(prefers-color-scheme: dark)');
  schemeQuery?.addEventListener?.('change', wake);
  if (document.fonts) document.fonts.ready.then(fontsLoaded, fontsLoaded);

  resize();

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    wakeRef.current = () => {};
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    themeObserver.disconnect();
    schemeQuery?.removeEventListener?.('change', wake);
    container.style.cursor = '';
    container.removeEventListener('pointermove', onMove);
    container.removeEventListener('pointerenter', onMove);
    container.removeEventListener('pointerdown', onDown);
    container.removeEventListener('pointerup', onUp);
    container.removeEventListener('pointercancel', onUp);
    container.removeEventListener('pointerleave', onLeave);
  };
}
