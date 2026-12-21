import { clamp } from '../math.js';

const FLIP_THRESHOLD = 6;

export function bindCardInput(figure, { pointer, press, tilt, state, coarse, settingsRef, wake }) {
  const locate = (event, area) => {
    const rect = area.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      width: Math.max(1, rect.width),
      height: Math.max(1, rect.height)
    };
  };

  const track = event => {
    const spot = locate(event, figure);
    const now = performance.now();
    const elapsed = Math.max(8, now - (pointer.last || now - 16)) / 1000;
    const dx = spot.x - pointer.x;
    pointer.vx += (dx / elapsed - pointer.vx) * 0.5;
    pointer.last = now;
    pointer.x = spot.x;
    pointer.y = spot.y;
    pointer.nx = clamp((spot.x - spot.width / 2) / (spot.width / 2), -1, 1);
    pointer.ny = clamp((spot.y - spot.height / 2) / (spot.height / 2), -1, 1);
  };

  const onEnter = event => {
    pointer.inside = true;
    pointer.mouse = event.pointerType === 'mouse' || event.pointerType === 'pen';
    const spot = locate(event, figure);
    pointer.x = spot.x;
    pointer.y = spot.y;
    state.tx = spot.x;
    state.tyy = spot.y;
    pointer.vx = 0;
    track(event);
    wake();
  };
  const onMove = event => {
    pointer.mouse = event.pointerType === 'mouse' || event.pointerType === 'pen';
    if (!pointer.inside && pointer.mouse) {
      pointer.inside = true;
      const spot = locate(event, figure);
      pointer.x = spot.x;
      pointer.y = spot.y;
      state.tx = spot.x;
      state.tyy = spot.y;
      pointer.vx = 0;
    }
    track(event);
    if (press.active && Math.hypot(event.clientX - press.x, event.clientY - press.y) > FLIP_THRESHOLD)
      press.moved = true;
    wake();
  };
  const onLeave = () => {
    pointer.inside = false;
    pointer.vx = 0;
    wake();
  };
  const onWindowMove = event => {
    if (pointer.inside && pointer.mouse && !figure.contains(event.target)) onLeave();
    if (!settingsRef.current.trackWindow || pointer.inside) return;
    const rect = figure.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    pointer.seen = true;
    pointer.nx = clamp((event.clientX - cx) / Math.max(1, window.innerWidth / 2), -1, 1);
    pointer.ny = clamp((event.clientY - cy) / Math.max(1, window.innerHeight / 2), -1, 1);
    wake();
  };
  const onWindowLeave = () => {
    pointer.seen = false;
    wake();
  };

  const askMotion = () => {
    const s = settingsRef.current;
    if (!s.gyroscope || !coarse || tilt.asked) return;
    tilt.asked = true;
    const request = window.DeviceOrientationEvent?.requestPermission;
    if (typeof request === 'function') request.call(window.DeviceOrientationEvent).catch(() => {});
  };

  const onDown = event => {
    press.active = true;
    press.moved = false;
    press.x = event.clientX;
    press.y = event.clientY;
    pointer.mouse = event.pointerType === 'mouse' || event.pointerType === 'pen';
    if (!pointer.mouse) {
      pointer.inside = true;
      track(event);
    }
    askMotion();
    wake();
  };
  const onUp = event => {
    if (!press.active) return;
    press.active = false;
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') pointer.inside = false;
    wake();
  };
  const onCancel = () => {
    press.active = false;
    press.moved = true;
    pointer.inside = false;
    wake();
  };

  const onOrientation = event => {
    if (event.gamma == null || event.beta == null) return;
    tilt.gamma = event.gamma;
    tilt.beta = event.beta;
    if (!tilt.calibrated) {
      tilt.baseGamma = event.gamma;
      tilt.baseBeta = event.beta;
      tilt.calibrated = true;
    }
    tilt.live = coarse;
    wake();
  };

  const onFocus = () => {
    pointer.focused = figure.matches(':focus-visible');
    wake();
  };
  const onBlur = () => {
    pointer.focused = false;
    wake();
  };

  figure.addEventListener('pointerenter', onEnter);
  figure.addEventListener('pointermove', onMove);
  figure.addEventListener('pointerleave', onLeave);
  figure.addEventListener('pointerdown', onDown);
  figure.addEventListener('focus', onFocus);
  figure.addEventListener('blur', onBlur);
  window.addEventListener('pointerup', onUp, { passive: true });
  window.addEventListener('pointercancel', onCancel, { passive: true });
  window.addEventListener('pointermove', onWindowMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onWindowLeave);
  window.addEventListener('deviceorientation', onOrientation);

  return () => {
    figure.removeEventListener('pointerenter', onEnter);
    figure.removeEventListener('pointermove', onMove);
    figure.removeEventListener('pointerleave', onLeave);
    figure.removeEventListener('pointerdown', onDown);
    figure.removeEventListener('focus', onFocus);
    figure.removeEventListener('blur', onBlur);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onCancel);
    window.removeEventListener('pointermove', onWindowMove);
    document.documentElement.removeEventListener('pointerleave', onWindowLeave);
    window.removeEventListener('deviceorientation', onOrientation);
  };
}
