import { clamp01, noise, smoothstep } from '../math.js';
import { drawFrame, drawLines } from './guides.js';

const FALLOFF_STEPS = 8;

const falloff = (target, cx, cy, radius, strength, softness) => {
  const inner = Math.min(1, Math.max(0, 1 - softness));
  const gradient = target.createRadialGradient(cx, cy, 0, cx, cy, radius);
  gradient.addColorStop(0, `rgba(0, 0, 0, ${strength})`);
  if (inner > 0.995) {
    gradient.addColorStop(0.995, `rgba(0, 0, 0, ${strength})`);
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    return gradient;
  }
  for (let i = 0; i <= FALLOFF_STEPS; i++) {
    const t = i / FALLOFF_STEPS;
    const eased = t * t * (3 - 2 * t);
    gradient.addColorStop(inner + (1 - inner) * t, `rgba(0, 0, 0, ${strength * (1 - eased)})`);
  }
  return gradient;
};

const blit = (dpr, target, art, dx, dy, originX, originY) => {
  target.drawImage(
    art.image,
    Math.round((art.left + dx) * dpr - originX),
    Math.round((art.top + dy) * dpr - originY)
  );
};

const drawReveal = (surface, glyphs, motion, s) => {
  const { ctx, scratchCtx, dpr, pad } = surface;
  const { lens, presence } = motion;
  const canvas = ctx.canvas;
  const scratch = scratchCtx.canvas;
  const radius = s.reach * dpr;
  const cx = lens.x * dpr;
  const cy = lens.y * dpr;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = falloff(ctx, cx, cy, radius, presence, s.softness);
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  ctx.globalCompositeOperation = 'source-over';

  const edge = pad * dpr;
  const x0 = Math.max(-edge, Math.floor(cx - radius));
  const y0 = Math.max(-edge, Math.floor(cy - radius));
  const x1 = Math.min(canvas.width - edge, Math.ceil(cx + radius));
  const y1 = Math.min(canvas.height - edge, Math.ceil(cy + radius));
  if (x1 <= x0 || y1 <= y0) return;
  const w = x1 - x0;
  const h = y1 - y0;
  if (scratch.width < w || scratch.height < h) {
    scratch.width = Math.max(scratch.width, w);
    scratch.height = Math.max(scratch.height, h);
  }
  scratchCtx.setTransform(1, 0, 0, 1, 0, 0);
  scratchCtx.globalCompositeOperation = 'source-over';
  scratchCtx.clearRect(0, 0, w, h);
  for (const glyph of glyphs) blit(dpr, scratchCtx, glyph.dashes, glyph.offset.x, glyph.offset.y, x0, y0);
  scratchCtx.globalCompositeOperation = 'destination-in';
  scratchCtx.fillStyle = falloff(scratchCtx, cx - x0, cy - y0, radius, 1, s.softness);
  scratchCtx.fillRect(0, 0, w, h);
  scratchCtx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = presence;
  ctx.drawImage(scratch, 0, 0, w, h, x0, y0, w, h);
  ctx.globalAlpha = 1;
};

// Intro effects use the glyph sprites, with all drawing in device pixels.
const ensureCells = (dpr, glyph, view) => {
  if (glyph.cells) return glyph.cells;
  const art = glyph.fill;
  const size = Math.max(3, Math.round(view.size / 26));
  const w = art.image.width;
  const h = art.image.height;
  const source = art.image.getContext('2d');
  const cells = [];
  glyph.cells = cells;
  glyph.assembled = 0;
  if (!source || w < 2 || h < 2) return cells;
  const data = source.getImageData(0, 0, w, h).data;
  const gx = Math.floor(art.left / size) * size;
  const gy = Math.floor(art.top / size) * size;
  const cols = Math.ceil((art.left + w / dpr - gx) / size) + 1;
  const rows = Math.ceil((art.top + h / dpr - gy) / size) + 1;
  const hit = new Uint8Array(cols * rows);
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      if (data[(py * w + px) * 4 + 3] < 24) continue;
      const cx = Math.floor((art.left + px / dpr - gx) / size);
      const cy = Math.floor((art.top + py / dpr - gy) / size);
      hit[cy * cols + cx] = 1;
    }
  }
  const center = (glyph.box.x1 + glyph.box.x2) / 2;
  const along = clamp01((center - view.left) / Math.max(1, view.right - view.left));
  for (let k = 0; k < hit.length; k++) {
    if (!hit[k]) continue;
    const angle = noise(glyph.index, k, 1) * Math.PI * 2;
    const distance = view.size * (0.25 + 0.6 * noise(glyph.index, k, 2));
    const start = 0.03 + 0.36 * along + 0.12 * noise(glyph.index, k, 3);
    const land = start + 0.3 + 0.14 * noise(glyph.index, k, 4);
    cells.push({
      x: gx + (k % cols) * size,
      y: gy + Math.floor(k / cols) * size,
      size,
      dx: Math.cos(angle) * distance,
      dy: Math.sin(angle) * distance * 0.7,
      start,
      land
    });
    glyph.assembled = Math.max(glyph.assembled, land);
  }
  return cells;
};

const cellRect = (dpr, x, y, size) => {
  const left = Math.round(x * dpr);
  const top = Math.round(y * dpr);
  return [left, top, Math.round((x + size) * dpr) - left, Math.round((y + size) * dpr) - top];
};

const drawAssembling = ({ ctx, dpr }, glyph, progress, accent) => {
  const cells = glyph.cells || [];
  ctx.save();
  ctx.beginPath();
  let landed = 0;
  for (const cell of cells) {
    if (progress < cell.land) continue;
    const [x, y, w, h] = cellRect(dpr, cell.x, cell.y, cell.size);
    ctx.rect(x, y, w, h);
    landed++;
  }
  if (landed) {
    ctx.clip();
    blit(dpr, ctx, glyph.fill, 0, 0, 0, 0);
  }
  ctx.restore();
  ctx.fillStyle = accent;
  for (const cell of cells) {
    if (progress < cell.start || progress >= cell.land) continue;
    const u = (progress - cell.start) / (cell.land - cell.start);
    const eased = 1 - Math.pow(1 - u, 4);
    const size = cell.size * (0.4 + 0.6 * eased);
    const x = cell.x + (cell.size - size) / 2 + cell.dx * (1 - eased);
    const y = cell.y + (cell.size - size) / 2 + cell.dy * (1 - eased);
    const [left, top, w, h] = cellRect(dpr, x, y, size);
    ctx.globalAlpha = Math.min(1, u * 4) * (0.55 + 0.45 * eased);
    ctx.fillRect(left, top, Math.max(1, w), Math.max(1, h));
  }
  ctx.globalAlpha = 1;
};

const drawFilling = ({ ctx, dpr }, glyph, lead, progress, view) => {
  const art = glyph.fill;
  const left = Math.floor(art.left * dpr);
  const top = Math.floor(art.top * dpr);
  const w = art.image.width + 2;
  const h = art.image.height + 2;
  const fill = clamp01((progress - 0.24 - 0.28 * lead) / 0.48);
  const rects = [];
  for (const band of view.bands) {
    const amount = smoothstep(0.3 * band.order, 0.3 * band.order + 0.4, fill);
    if (amount <= 0) continue;
    const span = (band.y1 - band.y0) * amount;
    const y0 = Math.round((band.up ? band.y1 - span : band.y0) * dpr);
    const y1 = Math.round((band.up ? band.y1 : band.y0 + span) * dpr);
    if (y1 > y0) rects.push([y0, y1 - y0]);
  }
  const outline = smoothstep(0.08 + 0.2 * lead, 0.22 + 0.2 * lead, progress);
  if (outline > 0.001) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(left - 2, top - 2, w + 2, h + 2);
    for (const [y, span] of rects) ctx.rect(left - 2, y, w + 2, span);
    ctx.clip('evenodd');
    ctx.globalAlpha = outline;
    blit(dpr, ctx, glyph.dashes, 0, 0, 0, 0);
    ctx.restore();
  }
  if (rects.length) {
    ctx.save();
    ctx.beginPath();
    for (const [y, span] of rects) ctx.rect(left - 2, y, w + 2, span);
    ctx.clip();
    blit(dpr, ctx, glyph.fill, 0, 0, 0, 0);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
};

export function render(surface, view, motion, s, accent) {
  const { ctx, dpr, pad } = surface;
  const { canvas } = ctx;
  const { glyphs } = view;
  const { introducing, introKind, progress, guideAlpha, presence } = motion;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(1, 0, 0, 1, pad * dpr, pad * dpr);
  for (const glyph of glyphs) {
    const moved = Math.hypot(glyph.offset.x, glyph.offset.y);
    if (moved > 1) {
      ctx.globalAlpha = Math.min(1, moved / 24) * 0.55;
      blit(dpr, ctx, glyph.dashes, 0, 0, 0, 0);
      ctx.globalAlpha = 1;
    }
  }
  if (introducing && introKind === 'metrics') {
    drawLines(surface, s, view, accent, 1 - smoothstep(0.84, 1, progress), k =>
      smoothstep(0.02 + 0.04 * k, 0.2 + 0.04 * k, progress)
    );
  } else if (guideAlpha > 0.005) {
    drawLines(surface, s, view, accent, guideAlpha * 0.6, () => 1);
  }
  glyphs.forEach((glyph, i) => {
    if (introducing && introKind === 'assemble') {
      ensureCells(dpr, glyph, view);
      if (progress < glyph.assembled) {
        drawAssembling(surface, glyph, progress, accent);
        return;
      }
    }
    if (introducing && introKind === 'metrics') {
      const lead = glyphs.length > 1 ? i / (glyphs.length - 1) : 0;
      if (progress < 0.72 + 0.28 * lead) {
        drawFilling(surface, glyph, lead, progress, view);
        return;
      }
    }
    if (glyph.shown < 0.001) return;
    if (glyph.outline < 0.999) {
      ctx.globalAlpha = (1 - glyph.outline) * glyph.shown;
      blit(dpr, ctx, glyph.fill, glyph.offset.x, glyph.offset.y, 0, 0);
    }
    if (glyph.outline > 0.001) {
      ctx.globalAlpha = glyph.outline * glyph.shown;
      blit(dpr, ctx, glyph.dashes, glyph.offset.x, glyph.offset.y, 0, 0);
    }
    ctx.globalAlpha = 1;
  });
  if (presence > 0.001) drawReveal(surface, glyphs, motion, s);
  drawFrame(surface, view, motion, s, accent);
}
