import { drawGround, drawHangingVine, drawMovingInk, drawPaintEdge, drawParticle, drawShelf, drawSquirrel, type ParticleKind } from './drawSeason';
import type { Season } from './season';

const species: Record<Season, ParticleKind> = {
  winter: 'snow', spring: 'petal', summer: 'spark', autumn: 'leaf',
};

const CAP = 40;
const FRAME_INTERVAL = 1000 / 30;
const DRAWER_OR_DIALOG = '[aria-modal="true"], .MuiDrawer-modal, .js-sidebar-backdrop';
const REPOSITION = `${DRAWER_OR_DIALOG}, [data-seasonal-hint]`;
const wave = (value: number) => Math.sin(value * Math.PI * 2);
const fraction = (value: number) => value - Math.floor(value);
const noise = (index: number) => fraction(Math.sin(index * 127.1 + 311.7) * 43758.5453);

type Lane = { left: number; width: number };
type Band = Lane & { top: number; height: number };

export function mountScene(canvas: HTMLCanvasElement, season: Season, animated: boolean, dark: boolean) {
  const context = canvas.getContext('2d');
  if (!context) return { dispose() {}, stir() {} };
  const ctx: CanvasRenderingContext2D = context;

  let frame = 0;
  let previous = 0;
  let elapsed = 0;
  let stirredAt = -100;
  let pointerAt = -100;
  let pointerX = 0;
  let width = 0;
  let height = 0;
  let dirty = true;
  let covered = false;
  let lanes: Lane[] = [];
  let shelves: DOMRect[] = [];
  let ground: Band | undefined;
  let nook: Band | undefined;

  function measure(context: CanvasRenderingContext2D) {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const density = Math.min(window.devicePixelRatio || 1, 1.5);
    const bufferWidth = Math.round(width * density);
    const bufferHeight = Math.round(height * density);
    if (canvas.width !== bufferWidth || canvas.height !== bufferHeight) {
      canvas.width = bufferWidth;
      canvas.height = bufferHeight;
    }
    context.setTransform(density, 0, 0, density, 0, 0);

    const guard = document.querySelector('[data-seasonal-content]');
    const bounds = guard?.getBoundingClientRect();
    const edges = guard && getComputedStyle(guard);
    const paddingLeft = edges ? Number.parseFloat(edges.paddingLeft) || 0 : 0;
    const paddingRight = edges ? Number.parseFloat(edges.paddingRight) || 0 : 0;
    const paddingBottom = edges ? Number.parseFloat(edges.paddingBottom) || 0 : 0;
    const rail = document.querySelector('.js-sidebar')?.getBoundingClientRect();
    const left = rail && rail.left >= 0 && rail.width > 0 ? Math.max(0, rail.right) : 0;
    const innerLeft = Math.max(left, Math.min(width, (bounds?.left ?? 14) + paddingLeft - 5));
    const innerRight = Math.min(width, Math.max(0, (bounds?.right ?? width - 14) - paddingRight + 5));
    lanes = [
      { left: innerLeft - Math.min(160, innerLeft - left), width: Math.min(160, innerLeft - left) },
      { left: innerRight, width: Math.min(180, width - innerRight) },
    ].filter((lane) => lane.width >= 3);
    shelves = Array.from(document.querySelectorAll('[data-seasonal-shelf], [data-instruction]'), (node) => node.getBoundingClientRect())
      .filter((rect) => rect.top >= 62 && rect.top < height && rect.width >= 40).slice(0, 5);
    const finalGap = bounds ? height - Math.max(62, bounds.bottom - paddingBottom + 8) : 0;
    ground = finalGap >= 16
      ? { left: Math.max(left, innerRight - 155), top: height - Math.min(finalGap, 64), width: Math.min(innerRight - left, 155), height: Math.min(finalGap, 64) }
      : undefined;
    const trim = document.querySelector('[data-seasonal-nook]')?.getBoundingClientRect();
    const hint = document.querySelector('[data-seasonal-hint]')?.getBoundingClientRect();
    nook = undefined;
    if (trim && trim.top >= 0 && trim.width >= 36 && trim.height > 0) {
      let start = trim.left;
      let end = trim.right;
      if (hint && hint.bottom > trim.top && hint.top < trim.bottom && hint.left < end && hint.right > start) {
        if (hint.left > start) end = hint.left - 3;
        else start = hint.right + 3;
      }
      if (end - start >= 35) nook = { left: start, width: end - start, top: trim.top, height: trim.height };
    }
    covered = !!document.querySelector(DRAWER_OR_DIALOG);
  }

  function paintBand(context: CanvasRenderingContext2D, band: Band, paint: number, accumulation: number, deliberate: number) {
    const { left, top, width: span, height: depth } = band;
    const bottom = top + depth;
    const stage = animated ? elapsed % 17 : 10;
    drawPaintEdge(context, season, left, top, span, depth, paint, dark);
    drawGround(context, season, left, top, span, depth, accumulation, dark);
    const squirrel = span >= 30 && season === 'spring';
    const fallingApple = animated && span >= 32 && season === 'autumn' && stage > 9 && stage < 10.1;
    if (!squirrel && !fallingApple) return;
    // Keep moving details inside the same reserved band as the painted ground.
    context.save();
    context.beginPath();
    context.rect(left, top, span, depth);
    context.clip();
    if (squirrel) {
      const run = deliberate > 0 ? 1 - deliberate : Math.min(1, stage / 2.6);
      drawSquirrel(context, left + span * (.24 + run * .49), bottom - Math.min(13, depth * .27),
        Math.min(25, span * .31, depth * .72), 1, animated && run < 1 ? elapsed * 15 : 0, dark);
    }
    if (fallingApple) {
      const fall = (stage - 9) / 1.1;
      const treeHeight = Math.min(depth, span * .36, 70);
      const x = left + Math.min(span, 200) * .73 + treeHeight * .13;
      drawParticle(context, 'apple', x + fall * 5, bottom - treeHeight * .82 * (1 - fall * fall),
        Math.max(2, treeHeight * .063), fall * 2, 1, dark);
    }
    context.restore();
  }

  function draw(context: CanvasRenderingContext2D) {
    context.clearRect(0, 0, width, height);
    if (covered) return;

    const paint = animated ? 1 - (1 - Math.min(1, elapsed / 2.8)) ** 2 : 1;
    const accumulation = animated ? Math.min(.94, .3 + paint * .31 + elapsed / 125) : .78;
    for (const shelf of shelves) {
      const size = Math.min(150, shelf.width * .48);
      const start = shelf.right - size - 5;
      drawPaintEdge(context, season, start, shelf.top - 15, size, 15, paint, dark);
      // The growing painted front carries the botanical or weather silhouettes.
      context.save();
      context.beginPath();
      context.rect(start, shelf.top - 16, size * Math.max(.08, paint), 16);
      context.clip();
      drawShelf(context, season, start, shelf.top, size, accumulation, dark);
      context.restore();
      const externalLane = lanes.find(({ left, width: span }) => shelf.right <= left && left - shelf.right <= 12 && span >= 7);
      if (season === 'spring' && externalLane) {
        drawHangingVine(context, externalLane.left, shelf.top, externalLane.width, dark);
      }
    }
    const deliberate = Math.max(0, 1 - (elapsed - stirredAt) / 3.5);
    const passive = Math.max(0, 1 - (elapsed - pointerAt) / 1.5);
    if (ground) paintBand(context, ground, paint, accumulation, deliberate);
    if (nook) paintBand(context, nook, paint, accumulation, deliberate);
    for (const lane of lanes) {
      const { left, width: span } = lane;
      const depth = Math.min(92, Math.max(16, span * .56));
      paintBand(context, { left, top: height - depth, width: span, height: depth }, paint, accumulation, deliberate);
      context.save();
      context.beginPath();
      context.rect(left, 57, span, Math.max(0, height - 57));
      context.clip();

      const count = Math.min(CAP / 2, Math.max(3, Math.round(span / 6)));
      const drift = season === 'autumn' ? Math.max(0, wave(elapsed / 13) - .56) : .05;
      for (let index = 0; index < count; index++) {
        const seed = index + left * .07;
        const spread = .12 + noise(seed + 2) * .76;
        const nearPointer = Math.max(0, 1 - Math.abs(left + span / 2 - pointerX) / 150);
        const flow = (drift + deliberate * .53 + passive * nearPointer * .29) * wave(elapsed * .52 + noise(seed));
        const sway = animated ? flow + wave(elapsed * .1 + seed) * .12 : 0;
        const x = left + span * fraction(spread + sway + 1);
        const available = Math.max(0, height - 70);
        const rate = season === 'autumn' ? .044 : season === 'summer' ? .021 : .032;
        const offset = fraction(noise(seed + 7) + (animated ? elapsed * rate * (.6 + noise(seed + 4)) : 0));
        const y = 58 + available * (season === 'summer' ? .58 + offset * .41 : offset);
        const size = Math.min(span * .24, 1.7 + noise(seed + 9) * (season === 'autumn' ? 4.6 : 2.1));
        const glimmer = season === 'summer' && animated ? .58 + wave(seed + elapsed * .23) * .31 : .79;
        if (animated && index % 3 === 0) {
          const strength = Math.min(.95, .18 + deliberate * .63 + passive * .33 + drift * .65);
          const tilt = season === 'autumn' ? wave(elapsed * .22 + seed) * .6 : .48 + wave(seed) * .45;
          drawMovingInk(context, season, x, y, size, tilt, strength, dark);
        }
        drawParticle(context, species[season], x, y, size, seed + (animated ? elapsed * .42 : 0), glimmer, dark);
      }

      context.restore();
    }
  }

  function render(now: number) {
    frame = 0;
    if (document.hidden) return;
    const delta = previous ? now - previous : FRAME_INTERVAL;
    if (dirty || (animated && delta >= FRAME_INTERVAL - 2)) {
      elapsed += animated ? Math.min(delta, 70) / 1000 : 0;
      previous = now;
      if (dirty) {
        measure(ctx);
        dirty = false;
      }
      draw(ctx);
    }
    if (animated && !covered) frame = window.requestAnimationFrame(render);
  }

  const invalidate = () => {
    dirty = true;
    if (!document.hidden && !frame) frame = window.requestAnimationFrame(render);
  };
  const visibility = () => {
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
    invalidate();
  };
  const pointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || elapsed - pointerAt < .2 ||
        !lanes.some(({ left, width: span }) => event.clientX >= left && event.clientX <= left + span)) return;
    pointerAt = elapsed;
    pointerX = event.clientX;
  };

  const observer = new ResizeObserver(invalidate);
  observer.observe(canvas);
  const guard = document.querySelector('[data-seasonal-content]');
  if (guard) observer.observe(guard);
  const overlayObserver = new MutationObserver((records) => {
    if (records.some(({ target, addedNodes, removedNodes }) => target === document.body ||
      [...addedNodes, ...removedNodes].some((node) => node instanceof Element &&
        (node.matches(REPOSITION) || node.querySelector(REPOSITION))))) invalidate();
  });
  overlayObserver.observe(document.body, { childList: true, subtree: true });
  window.addEventListener('scroll', invalidate, { passive: true, capture: true });
  window.addEventListener('resize', invalidate, { passive: true });
  window.addEventListener('transitionend', invalidate);
  document.addEventListener('visibilitychange', visibility);
  if (animated) window.addEventListener('pointermove', pointer, { passive: true });
  invalidate();

  return {
    stir() {
      if (animated) stirredAt = elapsed;
    },
    dispose() {
      if (frame) window.cancelAnimationFrame(frame);
      observer.disconnect();
      overlayObserver.disconnect();
      window.removeEventListener('scroll', invalidate, true);
      window.removeEventListener('resize', invalidate);
      window.removeEventListener('transitionend', invalidate);
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pointermove', pointer);
    },
  };
}
