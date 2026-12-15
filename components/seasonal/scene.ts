import { drawParticle, type ParticleKind } from './drawSeason';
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
const ease = (value: number) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

function response(age: number, rise: number, duration: number, from: number) {
  if (age < rise) return from + (1 - from) * ease(age / rise);
  return 1 - ease((age - rise) / (duration - rise));
}

type Lane = { left: number; width: number };

export function mountScene(canvas: HTMLCanvasElement, season: Season, animated: boolean, dark: boolean) {
  const context = canvas.getContext('2d');
  if (!context) return { dispose() {}, stir() {} };
  const ctx: CanvasRenderingContext2D = context;

  let frame = 0;
  let previous = 0;
  let elapsed = 0;
  let stirredAt = -100;
  let stirredFrom = 0;
  let pointerAt = -100;
  let pointerFrom = 0;
  let pointerX = 0;
  let pointerTarget = 0;
  let width = 0;
  let height = 0;
  let dirty = true;
  let covered = false;
  let lanes: Lane[] = [];
  let controls: DOMRect[] = [];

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
    const rail = document.querySelector('.js-sidebar')?.getBoundingClientRect();
    const left = rail && rail.left >= 0 && rail.width > 0 ? Math.max(0, rail.right) : 0;
    const innerLeft = Math.max(left, Math.min(width, (bounds?.left ?? 14) + paddingLeft - 5));
    const innerRight = Math.min(width, Math.max(0, (bounds?.right ?? width - 14) - paddingRight + 5));
    lanes = [
      { left: innerLeft - Math.min(160, innerLeft - left), width: Math.min(160, innerLeft - left) },
      { left: innerRight, width: Math.min(180, width - innerRight) },
    ].filter((lane) => lane.width >= 3);
    controls = Array.from(document.querySelectorAll('.MuiAppBar-root, [aria-label="Settings"], [data-seasonal-hint]'),
      (node) => node.getBoundingClientRect()).filter((rect) => rect.width > 0 && rect.height > 0);
    covered = !!document.querySelector(DRAWER_OR_DIALOG);
  }

  function draw(context: CanvasRenderingContext2D) {
    context.clearRect(0, 0, width, height);
    if (covered) return;

    const deliberate = response(elapsed - stirredAt, .46, 4.8, stirredFrom);
    const passive = response(elapsed - pointerAt, .32, 1.8, pointerFrom);
    for (const lane of lanes) {
      const { left, width: span } = lane;
      context.save();
      context.beginPath();
      context.rect(left, 0, span, height);
      context.clip();

      const count = Math.min(CAP / 2, Math.max(3, Math.round(span / 6)));
      const drift = season === 'autumn' ? Math.max(0, wave(elapsed / 13) - .56) : .05;
      for (let index = 0; index < count; index++) {
        const seed = index + left * .07;
        const spread = .12 + noise(seed + 2) * .76;
        const nearPointer = Math.max(0, 1 - Math.abs(left + span / 2 - pointerX) / 150);
        const flow = (drift + deliberate * .38 + passive * nearPointer * .2) * wave(elapsed * .23 + noise(seed));
        const sway = animated ? flow + wave(elapsed * .075 + seed) * .13 : 0;
        const x = left + span * (spread + sway * Math.min(spread, 1 - spread));
        const margin = 16;
        const distance = height + margin * 2;
        const speed = season === 'autumn' ? 60 : 43;
        const summer = season === 'summer';
        const age = elapsed - noise(seed + 7) * 2.2;
        const travel = Math.max(0, age) * speed * (.76 + noise(seed + 4) * .48) / distance;
        const offset = animated ? fraction(travel) : noise(seed + 7);
        const y = summer
          ? height * (.64 + noise(seed + 7) * .27 + (animated ? wave(elapsed * .07 + seed) * .045 : 0))
          : offset * distance - margin;
        const rareApple = animated && season === 'autumn' && index === 0 && lane === lanes.at(-1) && Math.floor(travel) % 4 === 1;
        const size = Math.min(span * .24, rareApple ? 6 : 1.7 + noise(seed + 9) * (season === 'autumn' ? 4.6 : 2.1));
        const glimmer = summer && animated ? .62 + wave(seed + elapsed * .21) * .24 : .82;
        const edge = summer ? 1 : ease((y + margin) / margin) * ease((height + margin - y) / margin);
        const clearance = controls.reduce((alpha, rect) => {
          const dx = Math.max(rect.left - x, 0, x - rect.right);
          const dy = Math.max(rect.top - y, 0, y - rect.bottom);
          return Math.min(alpha, ease((Math.hypot(dx, dy) - size * 2) / 12));
        }, 1);
        drawParticle(context, rareApple ? 'apple' : species[season], x, y, size, seed + (animated ? elapsed * .3 : 0), glimmer * edge * clearance, dark);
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
      if (animated) pointerX += (pointerTarget - pointerX) * (1 - Math.exp(-Math.min(delta, 70) / 120));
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
    if (elapsed - pointerAt >= 1.8) pointerX = event.clientX;
    pointerFrom = response(elapsed - pointerAt, .32, 1.8, pointerFrom);
    pointerAt = elapsed;
    pointerTarget = event.clientX;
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
      if (!animated) return;
      stirredFrom = response(elapsed - stirredAt, .46, 4.8, stirredFrom);
      stirredAt = elapsed;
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
