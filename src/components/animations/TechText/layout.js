// Measure the whole word and cache each glyph's solid and dashed artwork.
// The scratch canvas is reused by the area reveal between measurements.
export function createLayout(container, probe, wake) {
  let layoutKey = '';
  let requestedFont = '';
  let word = null;
  const invalidate = () => {
    layoutKey = '';
    wake();
  };

  const family = s => s.fontFamily || getComputedStyle(container).fontFamily || 'sans-serif';
  const fontFor = (s, size) => `${s.fontWeight} ${size}px ${family(s)}`;

  const setFont = (target, s, size) => {
    target.font = fontFor(s, size);
    if ('letterSpacing' in target) target.letterSpacing = `${s.letterSpacing * size}px`;
    target.textAlign = 'left';
    target.textBaseline = 'alphabetic';
  };

  const sprite = (s, view, glyph, stroke, ink, dpr) => {
    const pad = Math.ceil(s.strokeWidth * 2 + 4);
    const left = glyph.box.x1 - pad;
    const top = glyph.box.y1 - pad;
    const w = glyph.box.x2 - glyph.box.x1 + pad * 2;
    const h = glyph.box.y2 - glyph.box.y1 + pad * 2;
    const image = document.createElement('canvas');
    image.width = Math.max(1, Math.ceil(w * dpr));
    image.height = Math.max(1, Math.ceil(h * dpr));
    const c = image.getContext('2d');
    if (!c) return { image, left, top };
    c.setTransform(dpr, 0, 0, dpr, -left * dpr, -top * dpr);
    setFont(c, s, view.size);
    if (stroke) {
      c.lineJoin = 'round';
      c.lineWidth = s.strokeWidth * 2;
      c.lineCap = 'butt';
      c.strokeStyle = ink;
      if (s.lineStyle !== 'solid') c.setLineDash([Math.max(1, s.dashLength), Math.max(1, s.dashGap)]);
      c.strokeText(glyph.char, glyph.x, view.baseline);
      c.setLineDash([]);
      c.globalCompositeOperation = 'destination-out';
      c.fillText(glyph.char, glyph.x, view.baseline);
      c.globalCompositeOperation = 'source-over';
    } else {
      c.fillStyle = ink;
      c.fillText(glyph.char, glyph.x, view.baseline);
    }
    return { image, left, top };
  };

  const measure = (s, ink, { width, height, dpr }) => {
    const key = [
      s.text,
      family(s),
      s.fontWeight,
      s.fontSize,
      s.letterSpacing,
      s.align,
      ink,
      s.dashLength,
      s.dashGap,
      s.strokeWidth,
      s.lineStyle,
      width,
      height,
      dpr
    ].join('|');
    if (key === layoutKey && word) return word;
    layoutKey = key;
    const wanted = fontFor(s, 64);
    if (document.fonts && wanted !== requestedFont) {
      requestedFont = wanted;
      document.fonts.load(wanted, s.text).then(invalidate, invalidate);
    }

    setFont(probe, s, s.fontSize);
    let m = probe.measureText(s.text);
    const fit = Math.min(
      1,
      (width * 0.9) / Math.max(m.actualBoundingBoxLeft + m.actualBoundingBoxRight, 1),
      (height * 0.66) / Math.max(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, 1)
    );
    const size = s.fontSize * fit;
    setFont(probe, s, size);
    m = probe.measureText(s.text);
    const inkWidth = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const inkHeight = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    const margin = width * 0.05;
    const start =
      s.align === 'left' ? margin : s.align === 'right' ? width - margin - inkWidth : (width - inkWidth) / 2;
    const x = start + m.actualBoundingBoxLeft;
    const baseline = (height - inkHeight) / 2 + m.actualBoundingBoxAscent;
    const xHeight = baseline - probe.measureText('x').actualBoundingBoxAscent;
    const capHeight = baseline - probe.measureText('H').actualBoundingBoxAscent;
    const ascender = baseline - probe.measureText('d').actualBoundingBoxAscent;
    const descender = baseline + probe.measureText('p').actualBoundingBoxDescent;
    const top = baseline - m.actualBoundingBoxAscent;
    const bottom = baseline + m.actualBoundingBoxDescent;
    const inkTop = Math.min(top, capHeight) - 2;
    const inkBottom = Math.max(bottom, baseline) + 2;
    const next = {
      size,
      labelFont: `500 10px ${family(s)}`,
      baseline,
      left: x - m.actualBoundingBoxLeft,
      right: x + m.actualBoundingBoxRight,
      top,
      bottom,
      lines: [
        { y: baseline, label: 'baseline' },
        { y: xHeight, label: 'x-height' },
        { y: capHeight, label: 'cap height' },
        ...(capHeight - ascender > Math.max(11, size * 0.06) ? [{ y: ascender, label: 'ascender' }] : []),
        { y: descender, label: 'descender' }
      ],
      bands: [
        { y0: xHeight, y1: baseline, up: true, order: 0 },
        { y0: capHeight, y1: xHeight, up: true, order: 1 },
        { y0: inkTop, y1: capHeight, up: true, order: 2 },
        { y0: baseline, y1: inkBottom, up: false, order: 1 }
      ].filter(band => band.y1 - band.y0 > 0.5)
    };
    const glyphs = [];
    const previous = word?.glyphs ?? [];
    const chars = Array.from(s.text);
    let prefix = '';
    chars.forEach((char, i) => {
      prefix += char;
      const own = probe.measureText(char);
      const gx = x + probe.measureText(prefix).width - own.width;
      if (!char.trim()) return;
      const base = {
        char,
        x: gx,
        box: {
          x1: gx - own.actualBoundingBoxLeft,
          y1: baseline - own.actualBoundingBoxAscent,
          x2: gx + own.actualBoundingBoxRight,
          y2: baseline + own.actualBoundingBoxDescent
        }
      };
      const kept = previous[glyphs.length];
      glyphs.push({
        ...base,
        offset: kept?.char === char ? kept.offset : { x: 0, y: 0 },
        velocity: { x: 0, y: 0 },
        outline: 0,
        shown: 1,
        cells: null,
        assembled: 0,
        index: i,
        fill: sprite(s, next, base, false, ink, dpr),
        dashes: sprite(s, next, base, true, ink, dpr)
      });
    });
    word = { ...next, glyphs };
    return word;
  };

  return { measure, invalidate };
}

export function glyphAt(word, x, y) {
  if (!word || y < word.top - 24 || y > word.bottom + 24) return -1;
  let best = -1;
  let bestDistance = Infinity;
  word.glyphs.forEach((glyph, i) => {
    const x1 = glyph.box.x1 + glyph.offset.x;
    const x2 = glyph.box.x2 + glyph.offset.x;
    const d = x < x1 ? x1 - x : x > x2 ? x - x2 : 0;
    if (d < bestDistance) {
      bestDistance = d;
      best = i;
    }
  });
  return bestDistance < 28 ? best : -1;
}
