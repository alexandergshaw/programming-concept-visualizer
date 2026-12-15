import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { platform, release } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';

const [base, output, commit, tree] = process.argv.slice(2);
const origin = new URL(base).origin;
assert.ok(output, 'Supply an output directory.');
for (const sha of [commit, tree]) assert.match(sha ?? '', /^[a-f0-9]{40}$/);
await mkdir(output, { recursive: true });
const require = createRequire(resolve(process.env.PLAYWRIGHT_PACKAGE || './package.json'));
const { chromium } = require('playwright');
const id = 'compact-320-reduced-dismiss';
const scene = 'canvas[data-season]';
const date = '2026-04-15T17:00:00Z';
const timezone = 'America/Chicago';
const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({ viewport: { width: 320, height: 900 }, timezoneId: timezone, reducedMotion: 'reduce' });
const page = await context.newPage();
const hint = page.getByRole('button', { name: 'Dismiss Seasonal view hint', exact: true });
const gear = page.getByRole('button', { name: 'Settings', exact: true });
const evidence = { id, origin, commit, tree, chrome: browser.version(), system: `${platform()} ${release()}`,
  date, timezone, started: new Date().toISOString(), status: 'failed', screenshots: [], pageErrors: [] };
page.on('pageerror', error => evidence.pageErrors.push(error.message));

// Track the live Canvas renderer's own frame callback by observing the task that
// actually paints. Every instrumented method still calls the native method.
await context.addInitScript(() => {
  const request = window.requestAnimationFrame.bind(window);
  const cancel = window.cancelAnimationFrame.bind(window);
  const identifiers = new WeakMap();
  const seasonal = new Set();
  const pending = new Map();
  const timeline = [];
  let next = 1;
  let current;
  window.requestAnimationFrame = callback => {
    if (!identifiers.has(callback)) identifiers.set(callback, next++);
    const token = identifiers.get(callback);
    const frame = request(time => {
      pending.delete(frame);
      timeline.push({ type: 'run', token, frame, time: performance.now() });
      const previous = current;
      current = { token, frame };
      try {
        callback(time);
      } finally {
        current = previous;
      }
    });
    pending.set(frame, token);
    timeline.push({ type: 'schedule', token, frame, time: performance.now() });
    return frame;
  };
  window.cancelAnimationFrame = frame => {
    const token = pending.get(frame);
    if (token) timeline.push({ type: 'cancel', token, frame, time: performance.now() });
    pending.delete(frame);
    return cancel(frame);
  };
  for (const [method, type] of [['clearRect', 'paint'], ['setTransform', 'measure']]) {
    const native = CanvasRenderingContext2D.prototype[method];
    CanvasRenderingContext2D.prototype[method] = function (...args) {
      const result = native.apply(this, args);
      if (this.canvas.matches('canvas[data-season]')) {
        const frame = current ?? { token: 0, frame: null };
        seasonal.add(frame.token);
        timeline.push({ type, ...frame, time: performance.now(), args });
      }
      return result;
    };
  }
  window.__seasonalStaticReceipt = () => ({
    pending: [...pending.entries()].filter(([, token]) => seasonal.has(token)),
    timeline: timeline.filter(event => seasonal.has(event.token)),
  });
});

async function screenshot(label) {
  const path = join(output, `${id}-${label}.png`);
  await page.screenshot({ path });
  evidence.screenshots.push(path);
}

async function waitForPaint() {
  await page.locator(`${scene}[data-season="spring"][data-motion="still"]`).waitFor();
  await page.waitForFunction(() => window.__seasonalStaticReceipt().timeline.some(event => event.type === 'paint'),
    undefined, { polling: 100 });
}

async function composition() {
  return page.evaluate(() => {
    const canvas = document.querySelector('canvas[data-season]');
    const trim = document.querySelector('[data-seasonal-nook]');
    const cue = document.querySelector('[data-seasonal-hint]');
    const gear = document.querySelector('[aria-label="Settings"]');
    const title = document.querySelector('h1');
    const intro = title.nextElementSibling;
    const search = document.querySelector('[aria-label="Search topics and concepts"]');
    const box = element => element?.getBoundingClientRect().toJSON();
    const viewport = [innerWidth, innerHeight];
    const bounds = box(trim);
    const cueBounds = box(cue);
    const board = box(canvas);
    const density = [canvas.width / board.width, canvas.height / board.height];
    const x1 = Math.floor((bounds.left - board.left) * density[0]);
    const x2 = Math.floor((bounds.right - board.left) * density[0]);
    const y1 = Math.floor((bounds.top - board.top) * density[1]);
    const y2 = Math.floor((bounds.bottom - board.top) * density[1]);
    const width = x2 - x1;
    const height = y2 - y1;
    const { data } = canvas.getContext('2d').getImageData(x1, y1, width, height);
    const protectedBounds = [box(title), box(intro), box(gear), box(search), box(cue?.querySelector('span'))].filter(Boolean);
    const colors = new Set();
    let hash = 2166136261;
    let inside = 0;
    let left = Infinity;
    let right = -Infinity;
    let top = Infinity;
    let bottom = -Infinity;
    let protectedPixels = 0;
    for (let offset = 0; offset < data.length; offset += 4) {
      const alpha = data[offset + 3];
      if (alpha < 32) continue;
      const x = board.left + (x1 + offset / 4 % width + .5) / density[0];
      const y = board.top + (y1 + Math.floor(offset / 4 / width) + .5) / density[1];
      const color = (data[offset] << 16) | (data[offset + 1] << 8) | data[offset + 2];
      hash = Math.imul(hash ^ offset ^ (color << 8) ^ alpha, 16777619);
      colors.add(color);
      inside++;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      if (protectedBounds.some(rect => x > rect.left + 1 && x < rect.right - 1 &&
          y > rect.top + 1 && y < rect.bottom - 1)) protectedPixels++;
    }
    const path = cue?.querySelector('svg path');
    const gearBounds = box(gear);
    const tip = path && new DOMPoint(45, 9).matrixTransform(path.getScreenCTM());
    const tipDistance = tip && Math.hypot(Math.max(gearBounds.left - tip.x, tip.x - gearBounds.right, 0),
      Math.max(gearBounds.top - tip.y, tip.y - gearBounds.bottom, 0));
    const active = document.activeElement;
    const activeBounds = box(active);
    const center = [activeBounds.left + activeBounds.width / 2, activeBounds.top + activeBounds.height / 2];
    const style = getComputedStyle(active);
    return {
      url: location.href, viewport, board, bounds, protectedBounds, cue: cueBounds, gear: gearBounds,
      scroll: [scrollX, scrollY], duration: performance.now(), dpr: devicePixelRatio,
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
      motion: canvas.dataset.motion, season: canvas.dataset.season, tipDistance,
      cueAnimation: path ? getComputedStyle(path).animationName : null,
      painted: { count: inside, colors: colors.size, hash, contour: inside ? { left, top, right, bottom } : null, protectedPixels },
      focus: { label: active.getAttribute('aria-label'), visible: active.matches(':focus-visible'), rect: activeBounds,
        hit: active.contains(document.elementFromPoint(...center)), outline: [style.outlineStyle, style.outlineWidth, style.outlineOffset] },
      frame: window.__seasonalStaticReceipt(),
    };
  });
}

const eventKinds = ['schedule', 'run', 'measure', 'paint'];
function counts(witness) {
  return Object.fromEntries(eventKinds.map(type => [type, witness.frame.timeline.filter(event => event.type === type).length]));
}

function assertStill(witness) {
  assert.equal(witness.viewport[0], 320, 'Fixture must stay at a true 320 CSS pixels');
  assert.ok(witness.reduced && witness.motion === 'still' && witness.season === 'spring');
  assert.equal(witness.scroll[0], 0);
  assert.equal(witness.painted.protectedPixels, 0, 'Paint overlaps a protected cue or content area');
  assert.ok(witness.painted.count >= 40 && witness.painted.colors >= 4, 'Spring artwork is not visible in the compact nook');
  assert.ok(witness.painted.contour.left >= witness.bounds.left && witness.painted.contour.right <= witness.bounds.right);
}

async function navigate(path, revisit = false) {
  const response = revisit ? await page.reload({ waitUntil: 'domcontentloaded' })
    : await page.goto(origin + path, { waitUntil: 'domcontentloaded' });
  assert.equal(response?.status(), 200);
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await waitForPaint();
  return { status: response.status(), url: page.url(), headers: response.headers() };
}

try {
  await page.clock.setFixedTime(new Date(date));
  evidence.firstResponse = await navigate('/');
  await hint.waitFor();
  await pause(450);
  evidence.fresh = await composition();
  await screenshot('fresh-reduced');
  assertStill(evidence.fresh);
  assert.ok(evidence.fresh.cue && evidence.fresh.cueAnimation === 'none', 'The fresh reduced-motion cue must be present and static');
  assert.ok(evidence.fresh.tipDistance >= 4 && evidence.fresh.tipDistance <= 16, 'Compact arrow misses the 4–16 CSS px gear target');
  assert.ok(evidence.fresh.cue.left > evidence.fresh.bounds.left && evidence.fresh.cue.left < evidence.fresh.bounds.right,
    'Fresh cue must intersect the tested nook so dismissal can release paintable space');

  for (let attempt = 0; attempt < 25 && !await hint.evaluate(el => el === document.activeElement); attempt++) {
    await page.keyboard.press('Tab');
  }
  assert.ok(await hint.evaluate(el => el === document.activeElement));
  await pause(450);
  evidence.beforeDismiss = await composition();
  await screenshot('dismiss-focus');
  assertStill(evidence.beforeDismiss);
  assert.ok(evidence.beforeDismiss.focus.visible && evidence.beforeDismiss.focus.hit);
  assert.deepEqual(counts(evidence.beforeDismiss), counts(evidence.fresh), 'Idle reduced-motion renderer scheduled frames before dismissal');
  assert.equal(evidence.beforeDismiss.painted.hash, evidence.fresh.painted.hash);
  assert.deepEqual(evidence.beforeDismiss.frame.pending, []);
  const previousPaints = counts(evidence.beforeDismiss).paint;

  await page.keyboard.press('Enter');
  await hint.waitFor({ state: 'detached' });
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Settings');
  await page.waitForFunction(before => window.__seasonalStaticReceipt().timeline.filter(event => event.type === 'paint').length > before,
    previousPaints, { polling: 50, timeout: 4500 });
  evidence.immediate = await composition();
  await screenshot('dismissed-repaint');
  await pause(1600);
  evidence.settled = await composition();
  await screenshot('settled-reduced');
  assertStill(evidence.immediate);
  assertStill(evidence.settled);
  assert.equal(evidence.immediate.cue, undefined);
  assert.equal(evidence.settled.cue, undefined);
  assert.deepEqual(evidence.immediate.bounds, evidence.beforeDismiss.bounds, 'Dismissing cue moved the marked nook');
  assert.deepEqual(evidence.immediate.gear, evidence.beforeDismiss.gear, 'Dismissing cue moved the Settings target');
  assert.deepEqual(evidence.immediate.scroll, evidence.beforeDismiss.scroll, 'Dismissing cue changed document scrolling');
  assert.ok(evidence.immediate.focus.label === 'Settings' && evidence.immediate.focus.visible && evidence.immediate.focus.hit,
    'Keyboard dismissal did not restore visible, hittable focus to Settings');
  assert.equal(evidence.settled.focus.label, 'Settings');
  assert.ok(evidence.settled.painted.contour.right >= evidence.beforeDismiss.cue.left + 1,
    'Recomputed spring artwork did not reclaim any of the previously occupied nook');
  assert.notEqual(evidence.settled.painted.hash, evidence.beforeDismiss.painted.hash, 'The still raster stayed stale after dismissal');
  assert.equal(evidence.settled.painted.hash, evidence.immediate.painted.hash, 'Static repaint did not settle');
  const before = counts(evidence.beforeDismiss);
  const after = counts(evidence.immediate);
  for (const type of eventKinds) assert.equal(after[type] - before[type], 1,
    `Direct reduced-motion dismissal must cause exactly one scene ${type}`);
  assert.deepEqual(counts(evidence.settled), after, 'The still scene continued frame work after dismissal settled');
  assert.deepEqual(evidence.settled.frame.pending, []);

  evidence.acknowledged = await page.evaluate(() => localStorage.getItem('pcv:seasonal:hint-dismissed'));
  assert.equal(evidence.acknowledged, '1');
  evidence.reloadResponse = await navigate('/', true);
  await pause(500);
  assert.equal(await hint.count(), 0, 'Reduced-motion cue returned after reload');
  evidence.reloaded = await composition();
  await screenshot('reload-persistence');
  assertStill(evidence.reloaded);
  assert.equal(evidence.reloaded.painted.hash, evidence.settled.painted.hash);
  evidence.lessonResponse = await navigate('/languages/python?concept=forloops');
  await gear.waitFor();
  await page.getByRole('heading', { name: 'Python For Loops', exact: true }).waitFor();
  await pause(600);
  assert.equal(await hint.count(), 0, 'Reduced-motion cue returned on the next standalone lesson');
  evidence.lessonPersistence = await page.evaluate(() => ({
    acknowledge: localStorage.getItem('pcv:seasonal:hint-dismissed'),
    cue: Boolean(document.querySelector('[data-seasonal-hint]')),
    motion: document.querySelector('canvas[data-season]')?.dataset.motion,
    viewport: [innerWidth, innerHeight],
  }));
  assert.deepEqual(evidence.lessonPersistence, { acknowledge: '1', cue: false, motion: 'still', viewport: [320, 900] });
  await screenshot('lesson-persistence');
  assert.deepEqual(evidence.pageErrors, []);
  evidence.status = 'passed';
} catch (error) {
  evidence.error = error.stack;
  await screenshot('failure').catch(() => {});
  process.exitCode = 1;
} finally {
  await writeFile(join(output, `${id}.json`), JSON.stringify(evidence, null, 2));
  await browser.close();
}

console.log(JSON.stringify({ id, status: evidence.status, error: evidence.error }, null, 2));
