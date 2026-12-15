type Run = { text: string; box: DOMRect; style: CSSStyleDeclaration };

function headingRuns(heading: HTMLElement): Run[] {
  const range = document.createRange();
  if (typeof range.getClientRects !== 'function') return [];
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const runs: Run[] = [];
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const value = node.textContent ?? '';
    if (!value.trim() || !node.parentElement || value.length > 220) continue;
    const style = getComputedStyle(node.parentElement);
    if (style.visibility !== 'visible') continue;
    range.selectNodeContents(node);
    const boxes = Array.from(range.getClientRects()).filter((box) => box.width > 0);
    if (boxes.length === 1) {
      runs.push({ text: value.replace(/\s+/g, ' ').trim(), box: boxes[0], style });
      continue;
    }

    // Build visual lines from the real ranges so wrapping follows the lesson.
    const lines = new Map<number, { text: string; left: number; right: number; top: number; height: number }>();
    let offset = 0;
    for (const glyph of value) {
      const start = offset;
      offset += glyph.length;
      range.setStart(node, start);
      range.setEnd(node, offset);
      const box = range.getBoundingClientRect();
      if (box.width <= 0) continue;
      const row = Math.round(box.top);
      const line = lines.get(row) ?? { text: '', left: box.left, right: box.right, top: box.top, height: box.height };
      line.text += glyph;
      line.left = Math.min(line.left, box.left);
      line.right = Math.max(line.right, box.right);
      lines.set(row, line);
    }
    for (const { text, left, right, top, height } of lines.values()) {
      if (text.trim()) runs.push({ text: text.trim(), box: new DOMRect(left, top, right - left, height), style });
    }
  }
  return runs;
}

export function brushLettering(heading: HTMLElement, bounds: DOMRect) {
  const runs = headingRuns(heading);
  if (!runs.length) return null;
  const left = Math.min(...runs.map(({ box }) => box.left)) - 3;
  const top = Math.min(...runs.map(({ box }) => box.top)) - 3;
  const width = Math.ceil(Math.max(...runs.map(({ box }) => box.right)) - left + 3);
  const height = Math.ceil(Math.max(...runs.map(({ box }) => box.bottom)) - top + 3);
  if (width < 1 || height < 1 || width > innerWidth * 1.5 || height > 220) return null;
  const density = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * density);
  canvas.height = Math.ceil(height * density);
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.scale(density, density);
  context.lineJoin = 'round';
  for (const { text, box, style } of runs) {
    const size = Number.parseFloat(style.fontSize);
    context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    context.direction = style.direction === 'rtl' ? 'rtl' : 'ltr';
    context.textAlign = context.direction === 'rtl' ? 'right' : 'left';
    const metrics = context.measureText(text);
    if (metrics.width <= 0) continue;
    const ascent = metrics.fontBoundingBoxAscent || size * .8;
    const descent = metrics.fontBoundingBoxDescent || size * .2;
    const baseline = box.top - top + (box.height - ascent - descent) / 2 + ascent;
    const x = (context.direction === 'rtl' ? box.right : box.left) - left;
    context.save();
    context.translate(x, baseline);
    context.scale(box.width / metrics.width, 1);
    context.strokeStyle = style.getPropertyValue('--accent-strong').trim() || '#703528';
    context.fillStyle = style.color || context.strokeStyle;
    context.lineWidth = Math.max(1.1, size * .041);
    context.strokeText(text, 0, 0);
    context.fillText(text, 0, 0);
    context.restore();
  }
  return { source: canvas.toDataURL(), x: left - bounds.left, y: top - bounds.top, width, height };
}
