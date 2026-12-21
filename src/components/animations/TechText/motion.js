import { clamp01, smoothstep } from '../math.js';
import { glyphAt } from './layout.js';

const SPRING = 320;
const INTRO_DELAY = 0.15;
const KICK_DECAY = 0.62;

const approach = (current, target, dt, seconds) => current + (target - current) * (1 - Math.exp(-dt / seconds));

// Persistent interaction state for a single word. The controller supplies
// pointer and font updates, then advances this state before each paint.
export function createMotion() {
  return {
    pointer: { x: 0, y: 0, inside: false },
    grab: { x: 0, y: 0 },
    lens: { x: 0, y: 0 },
    frame: { x1: 0, y1: 0, x2: 0, y2: 0, alpha: 0, index: -1 },
    kicks: [],
    dragging: -1,
    introducing: false,
    cursor: '',
    progress: 0,
    introKind: '',
    introClock: 0,
    fontsReady: !document.fonts,
    guideAlpha: 0,
    presence: 0,
    clock: 0,
    pulse: 0,
    placed: false,
    reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  };
}

export function kick({ kicks, pulse }, word, index) {
  if (!word) return;
  const strength = word.size * 11;
  kicks.push({ index, at: pulse, velocity: strength });
  for (let d = 1; d < word.glyphs.length; d++) {
    const velocity = strength * Math.pow(KICK_DECAY, d);
    if (velocity < 30) break;
    for (const j of [index - d, index + d]) {
      if (j >= 0 && j < word.glyphs.length) kicks.push({ index: j, at: pulse + d * 0.055, velocity });
    }
  }
}

function updateLens(motion, view, s, dt) {
  const { pointer, lens, dragging, reducedMotion } = motion;
  const sweeping = !motion.introducing && s.sweep && !reducedMotion && !pointer.inside && dragging < 0;
  if (sweeping) motion.clock += dt * s.speed;
  motion.pulse += dt;
  let targetX = pointer.x;
  let targetY = pointer.y;
  if (sweeping) {
    targetX = view.left + (view.right - view.left) * (0.5 - 0.5 * Math.cos(motion.clock * 0.45));
    targetY = view.top + (view.bottom - view.top) * (0.45 + 0.1 * Math.sin(motion.clock * 0.8));
  }
  const active = !motion.introducing && (pointer.inside || sweeping || dragging >= 0);
  if (active && !motion.placed) {
    lens.x = targetX;
    lens.y = targetY;
  }
  if (active) {
    const lag = pointer.inside ? 0.05 : 0.22;
    lens.x = approach(lens.x, targetX, dt, lag);
    lens.y = approach(lens.y, targetY, dt, lag);
  }
  motion.placed = active;
  return active;
}

function updateSprings({ pointer, grab, dragging, kicks, pulse }, glyphs, bounce, dt) {
  const damping = 2 * Math.sqrt(SPRING) * (1 - clamp01(bounce) * 0.96);
  for (let k = kicks.length - 1; k >= 0; k--) {
    if (kicks[k].at > pulse) continue;
    const glyph = glyphs[kicks[k].index];
    if (glyph) glyph.velocity.y -= kicks[k].velocity;
    kicks.splice(k, 1);
  }

  let moving = false;
  glyphs.forEach((glyph, i) => {
    if (i === dragging) {
      glyph.offset.x = approach(glyph.offset.x, pointer.x - grab.x, dt, 0.03);
      glyph.offset.y = approach(glyph.offset.y, pointer.y - grab.y, dt, 0.03);
      glyph.velocity.x = 0;
      glyph.velocity.y = 0;
      moving = true;
      return;
    }
    const { offset, velocity } = glyph;
    if (Math.abs(offset.x) < 0.05 && Math.abs(offset.y) < 0.05 && Math.hypot(velocity.x, velocity.y) < 0.5) {
      offset.x = 0;
      offset.y = 0;
      velocity.x = 0;
      velocity.y = 0;
      return;
    }
    velocity.x += (-SPRING * offset.x - damping * velocity.x) * dt;
    velocity.y += (-SPRING * offset.y - damping * velocity.y) * dt;
    offset.x += velocity.x * dt;
    offset.y += velocity.y * dt;
    moving = true;
  });
  return moving;
}

function showLetters(glyphs, typeIntro, progress) {
  let typing = -1;
  if (typeIntro) {
    const step = 0.86 / glyphs.length;
    const cursorAt = Math.min(glyphs.length - 1, Math.floor(progress / step));
    typing = progress < 0.93 ? cursorAt : -1;
    glyphs.forEach((glyph, i) => {
      glyph.shown = i < cursorAt ? 1 : i === cursorAt ? smoothstep(0, step * 0.3, progress - i * step) : 0;
    });
  } else {
    glyphs.forEach(glyph => {
      glyph.shown = 1;
    });
  }
  return typing;
}

function updateFrame({ frame, dragging }, glyphs, focus, selection, dt) {
  if (focus >= 0 && selection) {
    const glyph = glyphs[focus];
    const bx1 = glyph.box.x1 + glyph.offset.x - 6;
    const by1 = glyph.box.y1 + glyph.offset.y - 6;
    const bx2 = glyph.box.x2 + glyph.offset.x + 6;
    const by2 = glyph.box.y2 + glyph.offset.y + 6;
    if (frame.index < 0 || frame.alpha < 0.02) {
      frame.x1 = bx1;
      frame.y1 = by1;
      frame.x2 = bx2;
      frame.y2 = by2;
    }
    const glide = focus === dragging ? 0.02 : 0.08;
    frame.x1 = approach(frame.x1, bx1, dt, glide);
    frame.y1 = approach(frame.y1, by1, dt, glide);
    frame.x2 = approach(frame.x2, bx2, dt, glide);
    frame.y2 = approach(frame.y2, by2, dt, glide);
    frame.index = focus;
  }
  frame.alpha = approach(frame.alpha, focus >= 0 && selection ? 1 : 0, dt, 0.1);
}

// Only request another frame while a gesture, intro or spring is in motion.
export function advance(motion, view, s, dt) {
  const { pointer, lens, frame, kicks, dragging, reducedMotion, fontsReady } = motion;
  const { glyphs } = view;
  if (s.intro !== motion.introKind) {
    motion.introKind = s.intro;
    motion.introClock = 0;
  }
  const introOn = motion.introKind !== 'none' && !reducedMotion && glyphs.length > 0;
  if (introOn && fontsReady) motion.introClock += dt;
  const progress = introOn ? clamp01((motion.introClock - INTRO_DELAY) / Math.max(0.3, s.introDuration)) : 1;
  motion.introducing = introOn && progress < 1;
  motion.progress = progress;

  const active = updateLens(motion, view, s, dt);
  const presenceTarget = s.reveal === 'area' && active && dragging < 0 ? 1 : 0;
  motion.presence = approach(motion.presence, presenceTarget, dt, 0.16);

  let moving = updateSprings(motion, glyphs, s.bounce, dt);
  const typeIntro = motion.introducing && motion.introKind === 'type';
  const typing = showLetters(glyphs, typeIntro, progress);
  const focus = motion.introducing ? typing : dragging >= 0 ? dragging : active ? glyphAt(view, lens.x, lens.y) : -1;
  updateFrame(motion, glyphs, focus, s.selection, dt);

  glyphs.forEach((glyph, i) => {
    const outlined = motion.introducing
      ? typeIntro && typing >= 0 && i >= typing
      : s.reveal === 'letter' && i === focus && i !== dragging;
    const target = outlined ? 1 : 0;
    if (motion.introducing && glyph.shown === 0) glyph.outline = target;
    glyph.outline = approach(glyph.outline, target, dt, 0.09);
    if (Math.abs(glyph.outline - target) > 0.002) moving = true;
    else glyph.outline = target;
  });
  const showGuides = s.guides && !motion.introducing && (focus >= 0 || motion.presence > 0.4);
  motion.guideAlpha = approach(motion.guideAlpha, showGuides ? 1 : 0, dt, 0.14);

  const hovering = !motion.introducing && focus >= 0 && pointer.inside;
  motion.cursor =
    dragging >= 0 ? 'grabbing' : hovering && s.draggable ? 'grab' : hovering && s.clickKick ? 'pointer' : '';
  const settling =
    moving ||
    motion.introducing ||
    kicks.length > 0 ||
    (motion.guideAlpha > 0.005 && motion.guideAlpha < 0.995) ||
    Math.abs(motion.presence - presenceTarget) > 0.002 ||
    (frame.alpha > 0.01 && frame.alpha < 0.99);
  return active || settling;
}
