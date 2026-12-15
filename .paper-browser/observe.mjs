import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { release } from 'node:os';
import { inflateSync } from 'node:zlib';

const [base = 'http://127.0.0.1:3133', output = 'paper-observations', commit, tree] = process.argv.slice(2);
const origin = new URL(base).origin;
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_PACKAGE ?? 'package.json'))('playwright');
const mode = process.env.PAPER_MODE ?? 'candidate';
assert.ok(['baseline', 'candidate', 'production', 'proportional-mutation', 'flat-mutation'].includes(mode));
assert.match(commit ?? '', /^[a-f0-9]{40}$/);
assert.match(tree ?? '', /^[a-f0-9]{40}$/);
await mkdir(output, { recursive: true });

const trace = '/languages/python?concept=forloops';
const workbench = '[id="try-it:-interactive-for-loop"]';
const flow = '/skills/programming-basics?concept=flow-charts';
const flowTarget = '[id="2a)-sample-flowchart"] svg path[fill="none"]';
const bigO = '/skills/programming-basics?concept=big-o-notation';
const chartNumeralFamily = 'Recursive Mono Casual';
const js = '/languages/javascript?concept=variables';
const labels = new Map([['corporate', 'Light'], ['dark', 'Dark'], ['academic', 'Academic'],
  ['terminal', 'Terminal'], ['calligraphy', 'Calligraphy'], ['parchment', 'Parchment']]);
const paperModes = ['calligraphy', 'parchment'];
const layoutVariants = [
  { width: 320 }, { width: 899 }, { width: 900 }, { width: 901 }, { width: 1440 },
  { width: 1440, rtl: true }, { width: 320, spacing: true },
];
const spacingStyle = `*:not(pre):not(pre *) { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; }
  p { margin-block-end: 2em !important; }`;
const inventory = [
  ['/', null], ['/languages/html', 'request'], ['/languages/java', 'objects'], ['/languages/javascript', 'variables'],
  ['/languages/php', 'php-strings'], ['/languages/python', 'sequence-slicing'], ['/languages/react', 'props'],
  ['/languages/sql', 'outer-joins'], ['/languages/typescript', 'annotations'], ['/skills/apis', 'status'],
  ['/skills/cybersecurity', 'security-mindset'], ['/skills/databases', 'primary-keys'], ['/skills/data-science', 'summary'],
  ['/skills/deploying-a-website', 'publish'], ['/skills/github', 'git'], ['/skills/linux', 'hardware'],
  ['/skills/programming-basics', 'big-o-notation'], ['/skills/project-management', 'project-lifecycle'],
  ['/skills/software-testing', 'user-acceptance-testing'], ['/skills/website-management', 'cms-components'],
];

const report = { schemaVersion: 1, commit, tree, origin, mode, system: `${process.platform} ${release()}`, started: new Date().toISOString(), cases: [] };
class AcquisitionError extends Error {}
class BrushProgressError extends assert.AssertionError {}
const acquire = (condition, message) => { if (!condition) throw new AcquisitionError(message); };
const failureKind = error => error instanceof BrushProgressError ? 'brush-progression'
  : error instanceof AcquisitionError ? 'acquisition' : error instanceof assert.AssertionError ? 'assertion' : 'execution';
const requested = new Set(process.env.PAPER_CASES?.split(',').filter(Boolean));
const browser = await chromium.launch({ channel: 'chrome', headless: true });
report.chrome = browser.version();
const resultPath = resolve(output, 'paper-observations.json');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const sanitize = name => name.replace(/[^\w-]+/g, '-').replace(/^-|-$/g, '') || 'home';
const app = path => new URL(path, origin).href;

async function run(id, task) {
  if (requested.size > 0 && !requested.has(id)) return;
  const row = { id, status: 'running', started: new Date().toISOString() };
  report.cases.push(row);
  try {
    await task(row);
    row.status = 'passed';
  } catch (error) {
    row.status = 'failed';
    row.failureKind = failureKind(error);
    if (mode === 'proportional-mutation' && !row.mutationOutcome) row.mutationOutcome = 'blocked';
    if (mode === 'baseline' && id === 'theme-state' && !row.baselineOutcome) row.baselineOutcome = 'blocked';
    row.error = error.stack ?? String(error);
  } finally {
    row.finished = new Date().toISOString();
    await writeFile(resultPath, JSON.stringify(report, null, 2));
    console.log(`${row.status}\t${row.id}${row.error ? '\t' + row.error.split('\n')[0] : ''}`);
  }
}

function captureErrors(page, row) {
  (row.errors ??= []);
  (row.warnings ??= []);
  page.on('pageerror', error => row.errors.push(error.message));
  page.on('console', msg => {
    if (['error', 'warning'].includes(msg.type())) row.warnings.push(`${msg.type()}: ${msg.text()}`);
  });
}

async function snapshot(page, name) {
  const file = `${sanitize(name)}.png`;
  const bytes = await page.screenshot({ path: resolve(output, file), timeout: 10000 });
  return { file, hash: sha(bytes), bytes };
}

async function contextFor(theme, extras = {}, prefs = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', ...extras });
  if (theme) await context.addCookies([{ name: 'pcv_theme', value: theme, url: origin }]);
  await context.addInitScript(({ origin, theme, prefs }) => {
    if (location.origin !== origin || localStorage.getItem('pcv:paper-browser-seeded')) return;
    if (theme) localStorage.setItem('pcv:theme', theme);
    for (const [key, val] of Object.entries(prefs)) localStorage.setItem(key, val);
    localStorage.setItem('pcv:paper-browser-seeded', '1');
  }, { origin, theme, prefs });
  return context;
}

async function ready(page, route, theme, record) {
  const response = await page.goto(app(route), { waitUntil: 'domcontentloaded', timeout: 25000 });
  assert.equal(response?.status(), 200, route);
  const html = await response.text();
  if (theme) assert.match(html, new RegExp(`<html[^>]+data-theme="${theme}"`, 'i'), `initial HTML theme for ${route}`);
  await page.locator('h1, .js-content-inner h2, .js-content-inner h3, main h2').first().waitFor({ state: 'visible', timeout: 12000 });
  if (theme) await page.waitForFunction(value => document.documentElement.dataset.theme === value, theme);
  await page.evaluate(() => Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 2400))]));
  if (record) record.response = { status: response.status(), headers: await response.allHeaders(), url: response.url(), htmlHash: sha(html) };
  return response;
}

function settings(page) { return page.getByRole('button', { name: 'Settings', exact: true }).first(); }
function forLoop(page) {
  return page.locator(workbench).filter({ has: page.getByRole('heading', { name: 'Try It: Interactive For Loop', exact: true }) });
}
function forLoopAdvance(page) { return forLoop(page).getByRole('button', { name: 'Next Step', exact: true }); }
function forLoopCode(page) { return forLoop(page).locator('pre'); }
function forLoopStep(page, step) { return forLoop(page).getByText(`${step}:`, { exact: true }); }
async function tabTo(page, target, maximum = 100) {
  await target.waitFor({ state: 'visible' });
  for (let i = 0; i < maximum && !await target.evaluate(el => el === document.activeElement); i++) await page.keyboard.press('Tab');
  assert.ok(await target.evaluate(el => el === document.activeElement), 'native Tab did not reach the exact For Loop workbench control');
}

async function witnessedActivation(page, control, name, input, activate, outcome, readOutcome, owner) {
  if (mode !== 'production') {
    await activate();
    return outcome();
  }
  const evidence = { name, input, url: page.url(), hydration: { budgetMs: 5000 } };
  ((owner ?? report.cases.at(-1)).inputWitnesses ??= []).push(evidence);
  const began = performance.now();
  const deadline = began + evidence.hydration.budgetMs;
  const probe = timeout => control.evaluate(node => {
    const props = Object.getOwnPropertyNames(node).find(key => key.startsWith('__reactProps$'));
    const activation = props && node[props]?.onClick;
    return { connected: node.isConnected, reactProps: Boolean(props), activation: typeof activation === 'function',
      documentMs: performance.now(), originMs: performance.timeOrigin, documentState: document.readyState,
      label: node.getAttribute('aria-label') ?? node.textContent.trim(), disabled: node.disabled, focused: node === document.activeElement };
  }, undefined, { timeout });
  try {
    while (performance.now() < deadline) {
      const sample = await probe(Math.max(1, deadline - performance.now()));
      evidence.hydration.first ??= sample;
      evidence.hydration.last = sample;
      if (sample.connected && sample.activation) break;
      await new Promise(resolve => setTimeout(resolve, Math.min(50, Math.max(0, deadline - performance.now()))));
    }
  } catch (error) {
    evidence.hydration.probeError = error.message;
  } finally {
    evidence.hydration.elapsedMs = performance.now() - began;
  }

  try {
    assert.ok(evidence.hydration.last?.connected && evidence.hydration.last.activation,
      `${name}: React click prop was not attached to the exact control within 5 seconds`);
    evidence.before = await readOutcome();
    await control.evaluate(button => {
      const describe = node => node instanceof Element ? { tag: node.tagName, id: node.id || null,
        label: node.getAttribute('aria-label'), role: node.getAttribute('role'), text: node.textContent.trim().slice(0, 80) } : null;
      const types = ['pointerdown', 'pointerup', 'keydown', 'keyup', 'click'];
      const events = [];
      const listen = event => {
        const path = event.composedPath();
        events.push({ type: event.type, trusted: event.isTrusted, expectedTarget: path.includes(button),
          target: describe(event.target), closestControl: describe(event.target?.closest?.('button,[role=button]')),
          active: describe(document.activeElement), key: event.key ?? null, pointerType: event.pointerType ?? null,
          point: typeof event.clientX === 'number' ? [event.clientX, event.clientY] : null,
          documentMs: performance.now() });
      };
      for (const type of types) window.addEventListener(type, listen, true);
      window.__paperExactActivation = () => {
        for (const type of types) window.removeEventListener(type, listen, true);
        delete window.__paperExactActivation;
        return { events, exactControl: describe(button), stillConnected: button.isConnected, active: describe(document.activeElement) };
      };
    });
    evidence.action = 'single';
    await activate();
    await outcome();
  } catch (error) {
    evidence.error = error.message;
    throw error;
  } finally {
    evidence.delivery = await page.evaluate(() => window.__paperExactActivation?.() ?? null).catch(error => ({ error: error.message }));
    evidence.after = await readOutcome().catch(error => ({ error: error.message }));
  }

  const events = evidence.delivery?.events ?? [];
  const delivered = type => events.some(event => event.type === type && event.trusted && event.expectedTarget &&
    (type !== 'keydown' || event.key === 'Enter'));
  assert.ok(delivered('click') && delivered(input === 'keyboard' ? 'keydown' : 'pointerdown'),
    `${name}: expected trusted ${input} and click on the exact control, inspect inputWitnesses`);
}

async function themeMenu(page, input = 'pointer') {
  const button = settings(page);
  await button.scrollIntoViewIfNeeded();
  const menu = page.getByRole('menu');
  await witnessedActivation(page, button, 'Settings', input, async () => {
    if (input === 'touch') await button.tap();
    else if (input === 'keyboard') {
      await button.focus();
      await button.press('Enter');
    } else await button.click();
  }, () => menu.waitFor(), async () => ({ visibleMenu: await menu.isVisible(),
    expanded: await button.getAttribute('aria-expanded', { timeout: 1000 }) }));
  return menu;
}
function choice(menu, name) {
  return menu.getByRole('menuitemradio', { name, exact: true }).or(menu.getByRole('menuitem', { name, exact: true }));
}
async function choose(page, theme, input = 'pointer') {
  const menu = await themeMenu(page, input);
  const option = choice(menu, labels.get(theme));
  if (input === 'keyboard') {
    await page.keyboard.press('Home');
    for (let i = 0; i < labels.size + 1 && !await option.evaluate(el => el === document.activeElement); i++) {
      await page.keyboard.press('ArrowDown');
    }
    assert.equal(await option.evaluate(el => el === document.activeElement), true);
    await page.keyboard.press('Enter');
  } else if (input === 'touch') await option.tap({ timeout: 4000 });
  else await option.click({ timeout: 4000 });
  await page.waitForFunction(value => document.documentElement.dataset.theme === value, theme);
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Settings');
  return themeState(page);
}
function themeState(page) {
  return page.evaluate(() => ({
    theme: document.documentElement.dataset.theme, local: localStorage.getItem('pcv:theme'),
    cookie: document.cookie.split('; ').find(value => value.startsWith('pcv_theme=')),
    focus: document.activeElement?.getAttribute('aria-label'), writing: document.documentElement.hasAttribute('data-writing'),
    season: document.querySelector('canvas[data-season]')?.getAttribute('data-season') ?? null,
    motion: document.querySelector('canvas[data-season]')?.getAttribute('data-motion') ?? null,
    seasonal: ['mode', 'hemisphere', 'hint-dismissed'].map(key => localStorage.getItem('pcv:seasonal:' + key)), url: location.href,
  }));
}
function persisted(state, theme) {
  assert.equal(state.theme, theme);
  assert.equal(state.local, theme);
  assert.equal(state.cookie, `pcv_theme=${theme}`);
}

async function selectedMenu(page, theme) {
  const menu = await themeMenu(page);
  const selected = [];
  for (const [value, name] of labels) {
    const item = choice(menu, name);
    assert.equal(await item.count(), 1, name);
    if (await item.evaluate(el => ['aria-checked', 'aria-current', 'aria-selected'].some(name => el.getAttribute(name) === 'true'))) selected.push(value);
  }
  assert.deepEqual(selected, [theme]);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Settings');
  return selected;
}

async function themeCase(row) {
  const context = await contextFor(null);
  try {
    const page = await context.newPage();
    captureErrors(page, row);
    await ready(page, '/', 'corporate', row);
    row.academic = await choose(page, 'academic');
    persisted(row.academic, 'academic');
    if (mode === 'baseline') {
      const menu = await themeMenu(page);
      row.calligraphyOptions = await choice(menu, 'Calligraphy').count();
      row.baselineOutcome = row.calligraphyOptions === 0 ? 'expected-red-missing-calligraphy' : 'unexpected-mode-present';
      assert.equal(row.calligraphyOptions, 1, 'independent RED: exact accessible Calligraphy Settings choice absent');
      return;
    }
    row.calligraphy = await choose(page, 'calligraphy', 'keyboard');
    persisted(row.calligraphy, 'calligraphy');
    row.selected = await selectedMenu(page, 'calligraphy');
    const landing = await themeState(page);
    await ready(page, trace, 'calligraphy');
    await page.goBack();
    await page.waitForURL(landing.url);
    await page.goForward();
    await page.waitForURL(app(trace));
    row.parchment = await choose(page, 'parchment');
    persisted(row.parchment, 'parchment');
    assert.equal(row.parchment.writing, false);

    const other = await context.newPage();
    await ready(other, '/languages/html', 'parchment');
    row.freshPage = await themeState(other);
    row.crossTabAuthored = await choose(other, 'calligraphy');
    await page.waitForFunction(() => document.documentElement.dataset.theme === 'calligraphy');
    row.crossTabReceived = await themeState(page);
    persisted(row.crossTabReceived, 'calligraphy');
    const reload = await page.reload({ waitUntil: 'domcontentloaded' });
    assert.match(await reload.text(), /<html[^>]+data-theme="calligraphy"/i);
    for (const explicit of ['corporate', 'dark', 'academic', 'terminal']) await choose(other, explicit);
    await other.evaluate(() => localStorage.setItem('pcv:theme', 'invalid-tint'));
    await context.addCookies([{ name: 'pcv_theme', value: 'invalid-tint', url: origin }]);
    await ready(other, '/', 'corporate');

    const touch = await contextFor('corporate', { hasTouch: true, viewport: { width: 390, height: 840 } });
    try {
      const mobile = await touch.newPage();
      await ready(mobile, '/languages/html', 'corporate');
      row.touch = await choose(mobile, 'parchment', 'touch');
      persisted(row.touch, 'parchment');
    } finally { await touch.close(); }

    const cookieOnly = await browser.newContext();
    try {
      await cookieOnly.addCookies([{ name: 'pcv_theme', value: 'parchment', url: origin }]);
      const response = await cookieOnly.request.get(app(trace));
      assert.match(await response.text(), /<html[^>]+data-theme="parchment"/i);
      row.cookieOnly = { status: response.status(), initialHTML: 'parchment' };
    } finally { await cookieOnly.close(); }
    const denied = await contextFor('corporate');
    try {
      await denied.addInitScript(() => {
        const set = Storage.prototype.setItem;
        Storage.prototype.setItem = function (key, value) {
          if (key === 'pcv:theme' && value !== 'corporate') throw new DOMException('Storage denied', 'SecurityError');
          return set.call(this, key, value);
        };
      });
      const restricted = await denied.newPage();
      await ready(restricted, '/', 'corporate');
      row.storageDenied = await choose(restricted, 'calligraphy');
      assert.equal(row.storageDenied.local, 'corporate');
      assert.equal(row.storageDenied.cookie, 'pcv_theme=calligraphy');
    } finally { await denied.close(); }
    assert.deepEqual(row.errors, []);
    assert.deepEqual(row.warnings.filter(warning => /hydrat|did not match/i.test(warning)), []);
  } finally { await context.close(); }
}

function png(raw) {
  let at = 8;
  let width, height, stride, colorType;
  const pieces = [];
  while (at < raw.length) {
    const size = raw.readUInt32BE(at);
    const name = raw.toString('ascii', at + 4, at + 8);
    const data = raw.subarray(at + 8, at + 8 + size);
    if (name === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      colorType = data[9];
      stride = colorType === 6 ? 4 : 3;
      assert.equal(data[8], 8, 'unsupported PNG bit-depth');
      assert.ok([2, 6].includes(colorType) && data[12] === 0, `unsupported PNG color type ${colorType}`);
    }
    if (name === 'IDAT') pieces.push(data);
    if (name === 'IEND') break;
    at += 12 + size;
  }
  const data = inflateSync(Buffer.concat(pieces));
  const pitch = width * stride;
  const bitmap = Buffer.alloc(height * pitch);
  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < height; y++) {
    const filter = data[y * (pitch + 1)];
    for (let x = 0; x < pitch; x++) {
      const offset = y * pitch + x;
      const left = x >= stride ? bitmap[offset - stride] : 0;
      const above = y > 0 ? bitmap[offset - pitch] : 0;
      const corner = y > 0 && x >= stride ? bitmap[offset - pitch - stride] : 0;
      const predictor = [0, left, above, (left + above) >>> 1, paeth(left, above, corner)][filter];
      bitmap[offset] = (data[y * (pitch + 1) + 1 + x] + predictor) & 255;
    }
  }
  return { width, height, pixel(x, y) {
    const index = (y * width + x) * stride;
    return [bitmap[index], bitmap[index + 1], bitmap[index + 2]];
  } };
}

function patchMetrics(first, second, box) {
  const left = Math.max(0, Math.ceil(box.left));
  const top = Math.max(0, Math.ceil(box.top));
  const right = Math.min(first.width, second.width, Math.floor(box.right));
  const bottom = Math.min(first.height, second.height, Math.floor(box.bottom));
  let count = 0, changed = 0, definiteInkDelta = 0;
  const inkBefore = [], inkAfter = [];
  const shade = rgb => (rgb[0] + rgb[1] + rgb[2]) / 3;
  for (let y = top; y < bottom; y += 2) for (let x = left; x < right; x += 2) {
    const a = first.pixel(x, y), b = second.pixel(x, y);
    const sa = shade(a), sb = shade(b);
    count++;
    if (Math.max(...a.map((value, k) => Math.abs(value - b[k]))) >= 12) changed++;
    if (sa - sb >= 28) definiteInkDelta++;
    if (sa <= 165) inkBefore.push(x);
    if (sb <= 165) inkAfter.push(x);
  }
  return { count, changed, definiteInkDelta, inkBefore: inkBefore.length, inkAfter: inkAfter.length };
}

const brushParts = ['shell', 'heading', 'reading', 'surface', 'field', 'canvas', 'diagram'];
const textTargets = {
  heading: 'h1, main h2, main h3',
  reading: '[data-instruction] p, main p, .js-content-inner p, [data-seasonal-content] h6, [data-seasonal-content] p',
  data: `${workbench} pre, [aria-label="Current step"] p, pre code, .js-content-inner table td, [data-visual-scene] code`,
};

async function installMotionWitness(context) {
  await context.addInitScript(({ brushParts, textTargets, workbench }) => {
    const cycles = [];
    const events = [];
    const writingEdges = [];
    const settlementListeners = new Set();
    const pointCache = new WeakMap();
    let active;
    let nextCycle = 0;
    const wallTime = () => performance.timeOrigin + performance.now();
    const box = node => {
      const { left, top, right, bottom, width, height } = node.getBoundingClientRect();
      return { left, top, right, bottom, width, height };
    };
    const visibleBox = rect => rect.width >= 1 && rect.height >= 1 && rect.right > 0 && rect.left < innerWidth && rect.bottom > 0 && rect.top < innerHeight;
    const round = n => Math.round(n * 10) / 10;
    const shape = node => node && ['tagName', 'd', 'points', 'x1', 'x2', 'y1', 'y2', 'cx', 'cy', 'r', 'width', 'height']
      .map(key => key === 'tagName' ? node.tagName : node.getAttribute(key)).join('|');
    const points = node => {
      const matrix = node.getScreenCTM();
      if (!matrix) return [];
      const key = [shape(node), matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f, innerWidth, innerHeight].join(':');
      const prior = pointCache.get(node);
      if (prior?.key === key) return prior.pixels;
      const length = node.getTotalLength();
      const pixels = Array.from({ length: 15 }, (_, index) => {
        const point = node.getPointAtLength(length * (index + .5) / 15);
        const pixel = new DOMPoint(point.x, point.y).matrixTransform(matrix);
        return [round(pixel.x), round(pixel.y)];
      }).filter(([x, y]) => x >= 2 && y >= 2 && x < innerWidth - 2 && y < innerHeight - 2);
      pointCache.set(node, { key, pixels });
      return pixels;
    };
    const rectForPoints = points => ({
      left: Math.min(...points.map(pair => pair[0])) - 3, top: Math.min(...points.map(pair => pair[1])) - 3,
      right: Math.max(...points.map(pair => pair[0])) + 3, bottom: Math.max(...points.map(pair => pair[1])) + 3,
    });
    const brush = part => {
      const selector = part === 'diagram' ? 'svg [data-brush-line="diagram"]' : `svg[data-paper-entrance] path[data-brush-line="${part}"]`;
      return [...document.querySelectorAll(selector)].slice(0, 8).flatMap(node => {
        const st = getComputedStyle(node);
        const pixels = points(node);
        if (pixels.length < 4) return [];
        const original = part === 'diagram' ? node.previousElementSibling : null;
        const style = original && getComputedStyle(original);
        const animation = node.getAnimations().find(item => item.animationName === st.animationName);
        const animationStart = typeof animation?.startTime === 'number' ? performance.timeOrigin + animation.startTime : null;
        return [{ rect: rectForPoints(pixels), pixels, shape: shape(node), animationStart,
          animation: st.animationName, delay: st.animationDelay, dash: Number.parseFloat(st.strokeDashoffset),
          opacity: Number(st.opacity), stroke: st.stroke, ariaHidden: Boolean(node.closest('[aria-hidden="true"]')),
          ariaOwn: node.getAttribute('aria-hidden'), ariaSvg: node.ownerSVGElement?.getAttribute('aria-hidden'),
          focusable: node.getAttribute('focusable') ?? node.closest('[focusable]')?.getAttribute('focusable'), pointer: st.pointerEvents,
          original: original && { shape: shape(original), mask: style.maskImage, animation: style.animationName,
            stroke: style.stroke, opacity: Number(style.opacity), visibility: style.visibility } }];
      });
    };
    const textProbe = selector => {
      for (const node of document.querySelectorAll(selector)) {
        const bounds = box(node);
        if (!visibleBox(bounds) || bounds.top < 0) continue;
        const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
        for (let leaf = walker.nextNode(); leaf; leaf = walker.nextNode()) {
          const start = leaf.data.search(/\S/);
          if (start < 0 || !leaf.parentElement || leaf.parentElement.closest('[aria-hidden="true"]')) continue;
          const range = document.createRange();
          range.setStart(leaf, start);
          range.setEnd(leaf, Math.min(start + 40, leaf.length));
          const glyphs = range.getClientRects()[0];
          if (!glyphs || !visibleBox(glyphs) || glyphs.bottom >= innerHeight - 2 || glyphs.width < 20) continue;
          const pixelRect = { left: glyphs.left, top: glyphs.top, right: glyphs.right, bottom: glyphs.bottom };
          const style = getComputedStyle(leaf.parentElement);
          const ancestors = [];
          for (let el = leaf.parentElement; el; el = el.parentElement) {
            const css = getComputedStyle(el);
            ancestors.push({ name: el.tagName, background: css.backgroundColor, opacity: Number(css.opacity),
              visibility: css.visibility, display: css.display, mask: css.maskImage, backgroundImage: css.backgroundImage });
          }
          return { text: leaf.data.trim().slice(0, 40), pixelRect, foreground: style.color, font: style.fontFamily,
            fontSize: style.fontSize, fontWeight: style.fontWeight, ancestors };
        }
      }
      return null;
    };
    const activeWitness = () => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const rect = box(el);
      const hit = el.contains(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2));
      const style = getComputedStyle(el);
      return { name: el.getAttribute('aria-label') ?? el.textContent.trim().slice(0, 80), rect, hit,
        focusVisible: el.matches(':focus-visible'), outline: [style.outlineStyle, style.outlineWidth, style.outlineColor],
        background: style.backgroundColor, border: style.borderColor, shadow: style.boxShadow, mask: style.maskImage,
        opacity: Number(style.opacity), visible: style.visibility === 'visible' };
    };
    const visibleChrome = () => {
      const headings = [];
      for (const el of document.querySelectorAll('h1, h2, h3, h4, h5')) {
        const rect = box(el);
        if (visibleBox(rect) && getComputedStyle(el).visibility === 'visible' && el.textContent.trim()) {
          headings.push(el.textContent.trim().slice(0, 100));
          if (headings.length === 10) break;
        }
      }
      const hitButtons = [];
      for (const el of document.querySelectorAll('button, a[href], input, [role="button"]')) {
        const r = box(el);
        if (r.width >= 24 && r.height >= 24 && r.top >= 0 && r.bottom <= innerHeight &&
          el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))) {
          hitButtons.push(el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 80));
          if (hitButtons.length === 12) break;
        }
      }
      return { headings, hitButtons };
    };
    const stableValues = () => {
      const selectors = [`${workbench} pre`, '[aria-label="Python code"]', '[aria-label="Current step"]', '.js-content-inner table', '[data-visual-scene] output'];
      return Object.fromEntries(selectors.flatMap(selector => {
        const el = document.querySelector(selector);
        return el ? [[selector, el.textContent.slice(0, 1600)]] : [];
      }));
    };
    const sample = () => ({ wall: wallTime(), scroll: [scrollX, scrollY], viewport: [innerWidth, innerHeight],
      brushes: Object.fromEntries(brushParts.map(part => [part, brush(part)])),
      texts: Object.fromEntries(Object.entries(textTargets).map(([key, selector]) => [key, textProbe(selector)])),
      focus: activeWitness(), values: stableValues(), chrome: visibleChrome(),
      overlay: Boolean(document.querySelector('svg[data-paper-entrance]')) });
    const record = cycle => {
      if (active !== cycle || cycle.frames.length >= 140) return;
      // Limit expensive geometry/style sampling. Marker edges and compositor
      // frames remain independent of this sampling cadence.
      if (!cycle.frames.length || wallTime() - cycle.frames.at(-1).wall >= 75) cycle.frames.push(sample());
      requestAnimationFrame(() => record(cycle));
    };
    const sync = mutations => {
      const edges = mutations.filter(mutation => mutation.target === document.documentElement);
      const wall = wallTime();
      for (let index = 0; index < edges.length; index++) {
        const from = edges[index].oldValue;
        const to = index + 1 < edges.length ? edges[index + 1].oldValue : document.documentElement.getAttribute('data-writing');
        if ((from === null) === (to === null)) continue;
        const now = to !== null;
        writingEdges.push({ wall, url: location.href, writing: now, batchSize: edges.length });
        if (now && !active) {
          const cycle = { id: ++nextCycle, document: performance.timeOrigin, start: wall, url: location.href, frames: [] };
          active = cycle;
          cycles.push(cycle);
          requestAnimationFrame(() => record(cycle));
        } else if (!now && active) {
          active.end = wall;
          // End recording must not perform another deep forced style pass in
          // this observer. The caller records a separate settled DOM witness.
          const completed = active;
          active = undefined;
          for (const listener of settlementListeners) listener(completed);
        }
      }
    };
    new MutationObserver(sync).observe(document, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['data-writing'] });
    for (const type of ['scroll', 'resize', 'keydown']) window.addEventListener(type, event => {
      if (events.length >= 150) return;
      events.push({ type, wall: wallTime(), scroll: [scrollX, scrollY], viewport: [innerWidth, innerHeight],
        trusted: event.isTrusted, tag: event.target?.tagName ?? 'document' });
    }, { passive: true, capture: true });
    const waitForSettlement = ({ source, href, triggerWall }) => {
      const matches = cycle => cycle.end && cycle.start >= triggerWall && cycle.url === href &&
        (!source || source.document !== cycle.document || cycle.id > source.floor);
      if (cycles.some(matches)) return Promise.resolve(true);
      return new Promise(resolve => {
        const finish = result => {
          clearTimeout(timer);
          settlementListeners.delete(listener);
          resolve(result);
        };
        const listener = cycle => { if (matches(cycle)) finish(true); };
        const timer = setTimeout(() => finish(false), 6500);
        settlementListeners.add(listener);
      });
    };
    window.__paperMotionWitness = { document: performance.timeOrigin, cycles, sample, events, writingEdges, waitForSettlement };
  }, { brushParts, textTargets, workbench });
}

async function startScreencast(context, page) {
  const cdp = await context.newCDPSession(page);
  const frames = [];
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    if (metadata.timestamp && frames.length < 180) frames.push({ wall: metadata.timestamp * 1000, data });
  });
  await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 });
  return { frames, stop: async () => {
    await cdp.send('Page.stopScreencast');
    await cdp.detach();
  } };
}

async function installCanvasTextWitness(context) {
  await context.addInitScript(expectedFamily => {
    const observed = new WeakMap();
    const original = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (...args) {
      const result = Reflect.apply(original, this, args);
      const canvas = this.canvas;
      if (!(canvas instanceof HTMLCanvasElement) || canvas.hasAttribute('data-season')) return result;
      const [value, x, y] = args;
      const text = String(value);
      const entries = observed.get(canvas) ?? [];
      if (!observed.has(canvas)) observed.set(canvas, entries);
      const numeric = /^[-−+\d.,\s]+$/.test(text) && /\d/.test(text);
      const font = this.font;
      const unquote = family => family.trim().replace(/^['"]|['"]$/g, '');
      const family = unquote(font.match(/(?:^|\s)\d*\.?\d+px(?:\/\S+)?\s+([^,]+)/)?.[1] ?? '');
      const chartFaceLoaded = numeric && Array.from(document.fonts).some(face =>
        unquote(face.family) === expectedFamily && face.status === 'loaded');
      entries.push({ text, x, y, font, family, chartFaceLoaded, fill: typeof this.fillStyle === 'string' ? this.fillStyle : 'non-solid',
        numeric, axes: numeric ? [...'0123456789iW'].map(glyph => this.measureText(glyph).width) : [],
        theme: document.documentElement.dataset.theme });
      if (entries.length > 1500) entries.splice(0, 300);
      return result;
    };
    window.__paperChartText = canvas => observed.get(canvas) ?? [];
  }, chartNumeralFamily);
}

async function chartText(canvas, theme) {
  if (theme === 'calligraphy') {
    // Wait for real tick draws following the app's own load promise. The witness
    // neither loads the face nor draws any sample onto the product canvas.
    await canvas.page().waitForFunction(({ node, expected }) => {
      const eligible = (window.__paperChartText?.(node) ?? []).filter(entry =>
        entry.theme === 'calligraphy' && entry.numeric && entry.chartFaceLoaded && entry.family === expected);
      return new Set(eligible.map(entry => [entry.text, entry.x, entry.y].join(';'))).size > 4;
    }, { node: await canvas.elementHandle(), expected: chartNumeralFamily }, { timeout: 5000 });
  }
  const raw = await canvas.evaluate((node, expected) => window.__paperChartText?.(node).filter(entry => entry.theme === expected) ?? [], theme);
  const numericHistory = raw.filter(entry => entry.numeric);
  const firstLoaded = numericHistory.findIndex(entry => entry.chartFaceLoaded && entry.family === chartNumeralFamily);
  const eligible = theme !== 'calligraphy' ? raw : numericHistory.slice(firstLoaded);
  const stableUnique = new Map(eligible.map(entry => [`${entry.text};${entry.font};${entry.x};${entry.y}`, entry]));
  const entries = [...stableUnique.values()];
  const numeric = entries.filter(entry => entry.numeric);
  const validateWidth = entry => entry.axes.length === 12 && entry.axes.every(advance => Number.isFinite(advance) && advance > 0) &&
    Math.max(...entry.axes) - Math.min(...entry.axes) <= .2;
  const fixedNumeric = numeric.filter(entry => validateWidth(entry) &&
    (theme === 'calligraphy' ? entry.chartFaceLoaded && entry.family === chartNumeralFamily : /mono|recursive/i.test(entry.font)));
  assert.ok(numeric.length > 4, 'Chart.js did not actually draw numeric ticks in this mode');
  if (theme === 'calligraphy') {
    assert.ok(firstLoaded >= 0 && fixedNumeric.length > 4, 'Calligraphy did not draw actual numeric ticks in the loaded chart-specific face with fixed advances');
    const badFonts = [...new Set(numeric.filter(entry => !entry.chartFaceLoaded || entry.family !== chartNumeralFamily || !validateWidth(entry))
      .map(entry => entry.font))];
    assert.deepEqual(badFonts, [], 'Calligraphy Chart.js painted settled numeric ticks in a fallback or proportional face');
  }
  return { labels: [...new Set(numeric.map(entry => entry.text))], fixedNumeric: fixedNumeric.length,
    numericFonts: [...new Set(numeric.map(entry => entry.font))], earlyNumericFonts: [...new Set(numericHistory.slice(0, Math.max(0, firstLoaded)).map(entry => entry.font))],
    entries: entries.slice(-90) };
}

function colorTokens(value) { return value.match(/[\d.]+/g)?.slice(0, 4).map(Number) ?? []; }

function rasterTextWitness(bitmap, sample) {
  const fg = colorTokens(sample.foreground);
  // Composite solid layers in order. PNG samples include actual painted grain
  // and gradients, which are checked separately from the CSS foreground.
  const paper = sample.ancestors.toReversed().reduce((base, layer) => {
    const rgba = colorTokens(layer.background);
    if (rgba.length < 3) return base;
    const alpha = rgba[3] ?? 1;
    return base.map((value, i) => value * (1 - alpha) + rgba[i] * alpha);
  }, [255, 255, 255]);
  const rgbDistance = (a, b) => Math.max(...a.slice(0, 3).map((value, i) => Math.abs(value - b[i])));
  const { left, top, right, bottom } = sample.pixelRect;
  let ink = 0;
  const shades = [];
  for (let y = Math.max(0, Math.floor(top)); y < Math.min(bitmap.height, Math.ceil(bottom)); y++) {
    for (let x = Math.max(0, Math.floor(left)); x < Math.min(bitmap.width, Math.ceil(right)); x++) {
      const rgb = bitmap.pixel(x, y);
      if (rgbDistance(rgb, fg) <= 32) ink++;
      if (rgbDistance(rgb, paper) <= 22) shades.push(contrast(fg, rgb));
    }
  }
  return { text: sample.text, ink, visiblePaperPixels: shades.length,
    cssContrast: fg.length >= 3 ? contrast(fg, paper) : null,
    lowestObservedPaperContrast: shades.length ? Math.min(...shades) : null };
}

function strokePointChanged(earlier, later, [left, top]) {
  for (let y = Math.round(top) - 1; y <= Math.round(top) + 1; y++) for (let x = Math.round(left) - 1; x <= Math.round(left) + 1; x++) {
    if (x < 0 || y < 0 || x >= Math.min(earlier.width, later.width) || y >= Math.min(earlier.height, later.height)) continue;
    const a = earlier.pixel(x, y), b = later.pixel(x, y);
    if (Math.max(...a.map((value, index) => Math.abs(value - b[index]))) >= 12) return true;
  }
  return false;
}

function registeredBitmap(bitmap, viewport) {
  const [width, height] = viewport;
  const scaleX = bitmap.width / width;
  const scaleY = bitmap.height / height;
  acquire(Number.isFinite(scaleX) && scaleX > 0 && Math.abs(scaleX - scaleY) < .01,
    'compositor raster and sampled CSS viewport have incompatible sizes');
  return { width, height, pixel(x, y) {
    return bitmap.pixel(Math.floor((x + .5) * scaleX), Math.floor((y + .5) * scaleY));
  } };
}

function nearestFrame(frames, at, earliest, latest) {
  return frames.filter(frame => frame.wall >= earliest && frame.wall <= latest)
    .sort((left, right) => Math.abs(left.wall - at) - Math.abs(right.wall - at))[0];
}

async function saveCastFrame(frame, name, start) {
  const bytes = Buffer.from(frame.data, 'base64');
  const file = `${name}.png`;
  await writeFile(resolve(output, file), bytes);
  return { file, hash: sha(bytes), elapsedMs: frame.wall - start };
}

function contoursByGeometry(frames, part) {
  const groups = new Map();
  for (const frame of frames) for (const mark of frame.brushes[part]) {
    const key = `${mark.shape}:${mark.pixels[0].map(Math.round).join(',')}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ mark, frame });
  }
  return [...groups.values()];
}

function contourRaster(track, cast, settledBitmap, end, decode) {
  const { mark: target, frame } = track[Math.floor(track.length / 2)];
  const first = track[0].frame.wall;
  const animationStart = track.find(({ mark }) => mark.animationStart !== null)?.mark.animationStart ?? first;
  const delay = Number.parseFloat(target.delay) * (target.delay.endsWith('ms') ? 1 : 1000) || 0;
  const origin = Math.max(first, animationStart + delay);
  // Use fixed times relative to each stroke's observed timing. The flat control
  // uses the same windows even if its computed animation has no start time.
  const early = nearestFrame(cast.frames, origin + 30, first - 20, Math.min(end, origin + 115));
  const middle = nearestFrame(cast.frames, origin + 330, origin + 215, Math.min(end, origin + 515));
  const capture = { first, origin, early: early?.wall, middle: middle?.wall };
  const progression = track.map(({ mark, frame }) => ({
    wall: frame.wall, dash: mark.dash, opacity: mark.opacity, animation: mark.animation, delay: mark.delay,
    pointer: mark.pointer, ariaHidden: mark.ariaHidden, ariaOwn: mark.ariaOwn, ariaSvg: mark.ariaSvg, focusable: mark.focusable,
  }));
  const original = track.map(({ mark }) => mark.original).filter(Boolean);
  const result = { target, progression, original, capture };
  if (!early || !middle) return { result, early, middle };
  const firstBitmap = registeredBitmap(decode(early), frame.viewport);
  const middleBitmap = registeredBitmap(decode(middle), frame.viewport);
  const settled = registeredBitmap(settledBitmap, frame.viewport);
  return { result: { ...result,
    earlyToMid: patchMetrics(firstBitmap, middleBitmap, target.rect),
    midToSettled: patchMetrics(middleBitmap, settled, target.rect),
    earlyToMidOnLine: target.pixels.filter(point => strokePointChanged(firstBitmap, middleBitmap, point)).length,
    midToSettledOnLine: target.pixels.filter(point => strokePointChanged(middleBitmap, settled, point)).length,
    newlyPaintedOnLine: target.pixels.filter(point => !strokePointChanged(firstBitmap, settled, point) &&
      strokePointChanged(middleBitmap, settled, point)).length,
  }, early, middle };
}

function progressChecks(record) {
  const offsets = record.progression.filter(frame => frame.animation !== 'none' && Number.isFinite(frame.dash)).map(frame => frame.dash);
  const distinctOffsets = new Set(offsets).size;
  const dashTravel = offsets.length ? Math.max(...offsets) - Math.min(...offsets) : 0;
  return { distinctOffsets, dashTravel, dashProgress: distinctOffsets >= 3 && dashTravel >= .2,
    rasterProgress: record.earlyToMidOnLine >= 4 && record.midToSettledOnLine >= 4 && record.newlyPaintedOnLine >= 4 };
}

async function prepositionWitness(page, specimen) {
  await specimen.scrollIntoViewIfNeeded();
  await page.evaluate(async () => {
    let previous = '';
    let stable = 0;
    for (let step = 0; step < 24 && stable < 4; step++) {
      await new Promise(done => requestAnimationFrame(done));
      const now = `${scrollX}:${scrollY}:${innerWidth}:${innerHeight}`;
      stable = now === previous ? stable + 1 : 0;
      previous = now;
    }
  });
  return { scroll: await page.evaluate(() => [scrollX, scrollY]), specimen: await specimen.boundingBox(), gear: await settings(page).boundingBox() };
}

async function motionEntry(row, { id, url, trigger = 'direct', target = null }) {
  const context = await contextFor(trigger === 'switch' ? 'corporate' : 'calligraphy',
    { viewport: { width: 1440, height: 1040 }, reducedMotion: 'no-preference' }, { 'pcv:seasonal:mode': 'off' });
  row[id] = {};
  const proof = row[id];
  let page;
  let cast;
  let stopped = false;
  let stage = 'setup';
  let sourceCycle = null;
  let triggerWall = null;
  let switchSource = null;
  const entryURL = app(trigger === 'lesson-link' ? '/languages/python?concept=variables' : url);
  try {
    await installMotionWitness(context);
    const canvasTarget = Boolean(target && url === bigO);
    if (canvasTarget) await installCanvasTextWitness(context);
    page = await context.newPage();
    captureErrors(page, proof);
    if (trigger === 'switch') {
      await ready(page, url, 'corporate', proof);
      if (target) {
        const specimen = page.locator(target).first();
        proof.preposition = await prepositionWitness(page, specimen);
        assert.ok(proof.preposition.specimen && proof.preposition.specimen.y >= 40 &&
          proof.preposition.specimen.y + proof.preposition.specimen.height <= 1040, 'visual specimen has to fit in the browser before entering Calligraphy');
        if (canvasTarget) proof.chartBefore = await chartText(specimen, 'corporate');
      }
      const source = await snapshot(page, `${id}-before-switch`);
      switchSource = png(source.bytes);
      proof.switchSource = {file: source.file, hash: source.hash};
    } else if (trigger === 'lesson-link') {
      await ready(page, '/', 'calligraphy', proof);
      await page.waitForFunction(() => window.__paperMotionWitness?.cycles[0]?.end);
      sourceCycle = await page.evaluate(() => {
        const witness = window.__paperMotionWitness;
        return { document: witness.document, floor: witness.cycles.at(-1).id };
      });
    }
    stage = 'start compositor';
    cast = await startScreencast(context, page);
    stage = 'perform entrance';
    triggerWall = await page.evaluate(() => performance.timeOrigin + performance.now());
    if (trigger === 'direct') {
      const navigation = await page.goto(app(url), { waitUntil: 'domcontentloaded', timeout: 25000 });
      assert.equal(navigation.status(), 200);
    } else if (trigger === 'lesson-link') {
      await Promise.all([
        page.waitForURL(entryURL),
        page.getByRole('link', { name: 'Start: Track a variable', exact: true }).click(),
      ]);
    } else {
      // The toolbar is sticky on lessons. Use its menu without re-scrolling a
      // measured in-document chart away from the viewport.
      const gear = settings(page);
      await gear.click();
      await choice(page.getByRole('menu'), 'Calligraphy').click({ timeout: 4000 });
    }
    stage = 'locate entrance cycle';
    const entry = { source: sourceCycle, href: entryURL, triggerWall };
    const entryCycles = ({source, href, triggerWall}) => window.__paperMotionWitness?.cycles.filter(cycle =>
      cycle.start >= triggerWall && cycle.url === href && (!source || source.document !== cycle.document || cycle.id > source.floor));
    await page.waitForFunction(({source, href, triggerWall}) => window.__paperMotionWitness?.cycles.some(cycle =>
      cycle.start >= triggerWall && cycle.url === href && (!source || source.document !== cycle.document || cycle.id > source.floor)),
      entry, { timeout: 5000 });
    const live = await page.evaluate(() => ({
      heading: document.querySelector('h1, .js-content-inner h2')?.textContent?.trim(),
      writing: document.documentElement.hasAttribute('data-writing'),
      buttons: [...document.querySelectorAll('button')].filter(el => {
        const box = el.getBoundingClientRect();
        return box.width >= 24 && box.height >= 24 && box.top >= 0 && box.bottom <= innerHeight &&
          el.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
      }).map(el => el.getAttribute('aria-label') ?? el.textContent?.trim()).slice(0, 10),
    }));
    proof.during = live;
    stage = 'observe entrance settlement';
    const ended = await page.evaluate(details => window.__paperMotionWitness.waitForSettlement(details), entry);
    if (!ended) {
      const marker = await page.evaluate(() => ({ active: document.documentElement.hasAttribute('data-writing'),
        lastStart: window.__paperMotionWitness.writingEdges.findLast(edge => edge.writing) }));
      if (marker.active && marker.lastStart?.url === entryURL && marker.lastStart.wall >= triggerWall) {
        assert.fail(`${id}: writing marker remained active beyond the 1400 ms cap`);
      }
      acquire(false, `${id}: no exact marker settlement edge observed`);
    }
    await cast.stop();
    stopped = true;
    stage = 'read settled and compositor evidence';
    const settled = await snapshot(page, `${id}-settled`);
    const finished = await page.evaluate(() => window.__paperMotionWitness.sample());
    const cycles = await page.evaluate(entryCycles, entry);
    assert.equal(cycles.length, 1, `${id}: duplicate entry cycle`);
    const { start, end, frames } = cycles[0];
    proof.lifecycle = { url: cycles[0].url, document: cycles[0].document, sourceCycle, triggerWall, start, end, duration: end - start, paint: await page.evaluate(() => performance.getEntriesByType('paint').map(({ name, startTime }) => ({ name, startTime }))) };
    proof.windowEvents = await page.evaluate(start => window.__paperMotionWitness.events.filter(event => event.wall >= start - 500), start);
    const settledMetrics = png(settled.bytes);
    proof.settled = { file: settled.file, hash: settled.hash };
    proof.capturedFrameTimes = cast.frames.map(frame => Math.round(frame.wall - start));
    proof.sampled = frames;
    assert.ok(end - start <= 1400, `${id}: writing marker stayed active ${end - start} ms`);
    const interruption = proof.windowEvents.find(event => ['scroll', 'resize'].includes(event.type) &&
      event.trusted && event.wall >= start && Math.abs(event.wall - end) <= 20);
    if (interruption) proof.interruption = interruption;
    if (interruption && frames.length === 0) assert.fail(`${id}: entrance ended without a complete frame at a trusted ${interruption.type}`);
    acquire(frames.length > 0, `${id}: no complete in-page sample before the writing marker disappeared`);
    acquire(finished, `${id}: the lifecycle observer could not sample the end of this cycle`);
    const firstSample = frames[0].wall;
    const decoded = new Map();
    const decode = frame => {
      if (!decoded.has(frame)) {
        if (decoded.size >= 12) decoded.delete(decoded.keys().next().value);
        decoded.set(frame, png(Buffer.from(frame.data, 'base64')));
      }
      return decoded.get(frame);
    };
    // CDP can hand over a previous-theme raster after the DOM already changed.
    // Require independent non-text background landmarks to distinguish it.
    const homePoints = [[.045,.08],[.04,.44],[.075,.62],[.39,.035],[.65,.035],[.55,.103]];
    const lessonPoints = [[.19,.14],[.19,.51],[.19,.85],[.92,.50],[.92,.66],[.92,.86],[.40,.018],[.63,.018]];
    const paperPoints = url === '/' ? homePoints : lessonPoints;
    const rgbAt = (raster, [x,y]) => raster.pixel(Math.floor(raster.width * x), Math.floor(raster.height * y));
    const distance = (first, second) => Math.max(...first.map((channel, index) => Math.abs(channel - second[index])));
    const landmarks = switchSource ? paperPoints.map(point => ({
      point, source: rgbAt(switchSource, point), settled: rgbAt(settledMetrics, point),
    })).filter(patch => distance(patch.source, patch.settled) >= 24) : [];
    proof.paletteLandmarks = landmarks;
    if (switchSource) acquire(landmarks.length >= 3, `${id}: could not register three source-distinguishing background landmarks`);
    const samePaper = frame => {
      if (!switchSource) return true;
      const raster = decode(frame);
      return landmarks.filter(({point, source, settled}) => {
        const actual = rgbAt(raster, point);
        return distance(actual, settled) <= 16 && distance(actual, settled) + 6 < distance(actual, source);
      }).length >= Math.ceil(landmarks.length * .65);
    };
    const registeredCast = {frames: cast.frames.filter(frame => frame.wall >= start - 34 && frame.wall <= end && samePaper(frame))};
    proof.paletteFrameTimes = registeredCast.frames.map(frame => Math.round(frame.wall - start));
    const phaseFrame = (goal, lower, upper) => {
      return nearestFrame(registeredCast.frames, goal, lower, upper);
    };
    const early = phaseFrame(firstSample + 90, firstSample - 34, Math.min(end, firstSample + 230));
    const mid = phaseFrame(firstSample + 410, firstSample + 250, Math.min(end, firstSample + 700));
    if (early) proof.early = await saveCastFrame(early, `${id}-early`, start);
    if (mid) proof.mid = await saveCastFrame(mid, `${id}-mid`, start);
    proof.regions = {};
    for (const part of brushParts) {
      const assessed = contoursByGeometry(frames, part).map(track => contourRaster(track, registeredCast, settledMetrics, end, decode));
      if (!assessed.length) continue;
      const rank = ({ result }) => Math.min(result.earlyToMidOnLine ?? -1, result.midToSettledOnLine ?? -1, result.newlyPaintedOnLine ?? -1);
      const supported = ({ result }) => {
        const checks = progressChecks(result);
        return Number(checks.dashProgress && checks.rasterProgress);
      };
      // A one-pixel scroll can create two stable geometry tracks for one path.
      // A track must establish both kinds of progress from its own frames.
      assessed.sort((a, b) => supported(b) - supported(a) || rank(b) - rank(a) || b.result.progression.length - a.result.progression.length);
      const [{ result, early: earlyMark, middle: middleMark }, ...others] = assessed;
      proof.regions[part] = { ...result, alternativeContours: others.map(({ result: alternative }) =>
        ({ rect: alternative.target.rect, capture: alternative.capture,
          earlyToMidOnLine: alternative.earlyToMidOnLine, midToSettledOnLine: alternative.midToSettledOnLine,
          newlyPaintedOnLine: alternative.newlyPaintedOnLine, progressChecks: progressChecks(alternative) })) };
      if (earlyMark) proof.regions[part].earlyImage = await saveCastFrame(earlyMark, `${id}-${part}-early`, start);
      if (middleMark) proof.regions[part].middleImage = await saveCastFrame(middleMark, `${id}-${part}-mid`, start);
    }
    decoded.clear();
    acquire(early && mid, `${id}: compositor did not supply early and middle screenshots`);
    const nearestSample = frame => frames.reduce((a, b) => Math.abs(a.wall - frame.wall) < Math.abs(b.wall - frame.wall) ? a : b);
    const phases = { early: [nearestSample(early), decode(early)], mid: [nearestSample(mid), decode(mid)], settled: [finished, settledMetrics] };
    proof.readability = Object.fromEntries(Object.entries(phases).map(([phase, [sample, bitmap]]) => [phase,
      Object.fromEntries(Object.entries(sample.texts).filter(([, text]) => text)
        .map(([key, text]) => [key, rasterTextWitness(registeredBitmap(bitmap, sample.viewport), text)]))]));
    proof.values = { early: early && nearestSample(early).values, mid: mid && nearestSample(mid).values, settled: finished.values };
    proof.finishedDecoration = { overlay: finished.overlay, contours: Object.values(finished.brushes).flat().length };
    if (canvasTarget) {
      proof.chartAfter = await chartText(page.locator(target).first(), 'calligraphy');
      const asData = values => values.map(value => Number(value.replaceAll(',', '').replace('−', '-'))).filter(Number.isFinite);
      const endpoints = values => [Math.min(...values), Math.max(...values)];
      assert.deepEqual(endpoints(asData(proof.chartAfter.labels)), endpoints(asData(proof.chartBefore.labels)),
        'Canvas scale endpoints changed across the paper entrance');
    }
    proof.inFlightLive = frames.find(frame => frame.chrome.headings.length && frame.chrome.hitButtons.length) ?? null;
    assert.ok(proof.inFlightLive || target && frames.some(frame => frame.chrome.hitButtons.length && frame.texts.reading),
      `${id}: no readable document content and hit-tested control in an actual in-flight frame`);
    assert.deepEqual(proof.finishedDecoration, { overlay: false, contours: 0 });
    assert.deepEqual(proof.values.early, proof.values.settled, `${id}: live data changed before the decoration settled`);
    assert.deepEqual(proof.values.mid, proof.values.settled, `${id}: live data changed midway through the decoration`);
    for (const samples of frames) for (const text of Object.values(samples.texts).filter(Boolean)) {
      assert.ok(text.ancestors.every(ancestor => ancestor.opacity >= .99 && ancestor.visibility === 'visible' && ancestor.mask === 'none'),
        `${id}: live text has masking, fading or hidden ancestors`);
    }
    const textKeys = target ? Object.keys(proof.readability.mid) : ['heading', 'reading'];
    assert.ok(textKeys.length > 0, `${id}: no visible text sample near the scene`);
    for (const key of textKeys) for (const [phase, samples] of Object.entries(proof.readability)) {
      const witness = samples[key];
      assert.ok(witness?.ink >= 2, `${id}: ${phase} ${key} has no visible rasterized ink`);
      assert.ok(witness.cssContrast >= 4.5 && witness.lowestObservedPaperContrast >= 4.5,
        `${id}: ${phase} ${key} lacks 4.5:1 against its painted paper sample`);
    }
    return proof;
  } catch (error) {
    proof.failureStage = stage;
    if (error.name === 'TimeoutError' && ['locate entrance cycle', 'observe entrance settlement'].includes(stage)) {
      const state = await page.evaluate(() => {
        const witness = window.__paperMotionWitness;
        return { url: location.href, now: performance.timeOrigin + performance.now(),
          writing: document.documentElement.hasAttribute('data-writing'),
          latestStart: witness?.writingEdges.findLast(edge => edge.writing) };
      }).catch(() => null);
      proof.timeout = { state, error: error.message };
      if (stage === 'observe entrance settlement' && state?.writing && state.latestStart?.url === entryURL &&
          state.now - state.latestStart.wall > 1400) assert.fail(`${id}: observed writing marker still active beyond 1400 ms`);
      throw new AcquisitionError(`${id}: ${stage} timed out`, { cause: error });
    }
    throw error;
  } finally {
    if (cast && !stopped) await cast.stop().catch(error => { proof.castStopError = error.message; });
    if (page) {
      proof.finalWitness = await page.evaluate(() => {
        const witness = window.__paperMotionWitness;
        return { url: location.href, writing: document.documentElement.hasAttribute('data-writing'),
          cycles: witness?.cycles.map(({ id, document, url, start, end, frames }) => ({ id, document, url, start, end,
            frameCount: frames.length, firstFrame: frames[0]?.wall, lastFrame: frames.at(-1)?.wall })),
          writingEdges: witness?.writingEdges, events: witness?.events };
      }).catch(error => ({ error: error.message }));
    }
    if (cast) {
      proof.finalCastTimes = cast.frames.map(frame => frame.wall);
      if (proof.failureStage && !proof.settled) {
        const anchor = proof.finalWitness?.cycles?.at(-1)?.start;
        const near = anchor && nearestFrame(cast.frames, anchor + 350, anchor - 100, anchor + 1200);
        if (near) proof.failureImage = await saveCastFrame(near, `${id}-diagnostic`, anchor);
      }
    }
    await context.close();
  }
}

function requirePaint(proof, keys) {
  for (const key of keys) {
    const record = proof.regions?.[key];
    assert.ok(record, `${key}: no actual viewport specimen`);
    const captured = proof.sampled.flatMap(frame => frame.brushes[key]);
    assert.ok(captured.every(mark => mark.pointer === 'none'), `${key}: decorative mark can steal a pointer hit`);
    assert.ok(captured.every(mark => mark.ariaHidden), `${key}: decorative mark revealed to assistive technology`);
    assert.ok(captured.every(mark => mark.focusable === 'false'), `${key}: decorative mark is focusable`);
    if (key === 'diagram') {
      assert.ok(record.original.length > 0 && record.original.every(item => item.shape === record.target.shape &&
        item.mask === 'none' && item.animation === 'none' && item.opacity >= .99 && item.visibility === 'visible' && item.stroke !== 'none'),
      'diagram: original mark did not stay painted and distinct from its aria-hidden clone');
    }
    acquire(record.earlyImage && record.middleImage, `${key}: compositor missed the per-contour phase windows`);
    record.progressChecks = progressChecks(record);
    const { rasterProgress, dashProgress } = record.progressChecks;
    if (!rasterProgress) throw new BrushProgressError({ message: `${key}: no actual early-to-middle-to-settled pixels on the brush line` });
    assert.ok(dashProgress, `${key}: no actual evolving brush dash despite changed raster pixels`);
  }
}

function focusRaster(earlier, focused, rects, brushRects) {
  let samples = 0;
  const detectable = new Set();
  for (const rect of rects) {
    const left = Math.max(0, Math.floor(rect.left - 9));
    const right = Math.min(focused.width, Math.ceil(rect.right + 9));
    const lo = Math.max(0, Math.floor(rect.top - 9));
    const hi = Math.min(focused.height, Math.ceil(rect.bottom + 9));
    for (let y = lo; y < hi; y++) for (let x = left; x < right; x++) {
      if (Math.min(Math.abs(x - rect.left), Math.abs(x - rect.right),
        Math.abs(y - rect.top), Math.abs(y - rect.bottom)) > 6) continue;
      if (brushRects.some(brush => x >= brush.left && x <= brush.right && y >= brush.top && y <= brush.bottom)) continue;
      const actual = focused.pixel(x, y);
      const before = earlier.pixel(x, y);
      if (Math.max(...actual.map((value, channel) => Math.abs(value - before[channel]))) < 12) continue;
      samples++;
      for (const [nx, ny] of [[x - 4, y], [x + 4, y], [x, y - 4], [x, y + 4]]) {
        if (nx < left || nx >= right || ny < lo || ny >= hi) continue;
        if (contrast(actual, focused.pixel(nx, ny)) >= 3 && contrast(before, earlier.pixel(nx, ny)) < 3) detectable.add(`${x},${y}`);
      }
    }
  }
  return { samples, detectableEdges: detectable.size };
}

async function focusDuringBrush(proof) {
  const context = await contextFor('calligraphy', {
    viewport: { width: 1440, height: 1040 }, reducedMotion: 'no-preference',
  }, { 'pcv:seasonal:mode': 'off' });
  let cast;
  let stopped = false;
  try {
    await installMotionWitness(context);
    const page = await context.newPage();
    cast = await startScreencast(context, page);
    const response = await page.goto(app('/'), { waitUntil: 'domcontentloaded' });
    assert.equal(response?.status(), 200);
    await page.waitForFunction(() => document.documentElement.hasAttribute('data-writing'), undefined, { timeout: 6000 });
    const focus = () => page.evaluate(() => {
      const el = document.activeElement;
      const { left, top, right, bottom, width, height } = el.getBoundingClientRect();
      const css = getComputedStyle(el);
      const surface = document.elementFromPoint(left + width / 2, top + height / 2);
      const wrapper = el.closest('.MuiInputBase-root, .MuiButtonBase-root');
      const edges = wrapper && wrapper !== el ? [el, wrapper] : [el];
      const rects = edges.map(node => {
        const { left, top, right, bottom } = node.getBoundingClientRect();
        return { left, top, right, bottom };
      });
      return { label: el.getAttribute('aria-label') ?? el.textContent.trim().slice(0, 80), writing: document.documentElement.hasAttribute('data-writing'),
        rect: { left, top, right, bottom, width, height }, rects, hit: el.contains(surface), focusVisible: el.matches(':focus-visible'),
        outline: { width: css.outlineWidth, color: css.outlineColor, style: css.outlineStyle, offset: css.outlineOffset },
        shadow: css.boxShadow, border: css.borderColor, background: css.backgroundColor, mask: css.maskImage,
        opacity: Number(css.opacity), visibility: css.visibility, scroll: [scrollX, scrollY], url: location.href,
        viewport: [innerWidth, innerHeight], wall: performance.timeOrigin + performance.now() };
    });

    proof.steps = [];
    for (let i = 0; i < 9; i++) {
      const before = await page.evaluate(() => ({ wall: performance.timeOrigin + performance.now(), scroll: [scrollX, scrollY] }));
      await page.keyboard.press('Tab');
      const state = await focus();
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const after = await focus();
      proof.steps.push({ ...state, before, after });
      if (!after.writing) break;
    }
    await cast.stop();
    stopped = true;
    const cycles = await page.evaluate(() => window.__paperMotionWitness.cycles.map(({ start, end, frames }) => ({
      start, end, frames: frames.map(frame => ({ wall: frame.wall,
        brushes: Object.values(frame.brushes).flat().map(mark => mark.rect) })),
    })));
    const live = proof.steps.filter(record => record.writing && record.after.writing && record.focusVisible && record.hit &&
      record.after.label === record.label && record.opacity >= .99 && record.mask === 'none' && record.visibility === 'visible' &&
      record.rect.height >= 24 && record.rect.width >= 24);
    assert.ok(live.length, 'native Tab failed to show and hit a real 24px focus target during the brush entrance');
    let winner;
    for (const record of live) {
      if (String(record.before.scroll) !== String(record.scroll) || String(record.after.scroll) !== String(record.scroll)) {
        record.rasterAcquisition = 'scroll changed across the native Tab';
        continue;
      }
      const before = nearestFrame(cast.frames, record.before.wall, record.before.wall - 70, record.before.wall);
      const after = nearestFrame(cast.frames, record.after.wall, record.wall, record.after.wall);
      if (!before || !after) {
        record.rasterAcquisition = 'missing pre-Tab or focused compositor frame';
        continue;
      }
      const frameBitmap = frame => registeredBitmap(png(Buffer.from(frame.data, 'base64')), record.viewport);
      const brushRects = cycles.flatMap(cycle => cycle.frames.filter(frame => frame.wall >= before.wall - 35 &&
        frame.wall <= after.wall + 35).flatMap(frame => frame.brushes));
      record.raster = focusRaster(frameBitmap(before), frameBitmap(after), record.rects, brushRects);
      record.beforeImage = await saveCastFrame(before, `paper-focus-${proof.steps.indexOf(record) + 1}-before`, record.before.wall);
      record.afterImage = await saveCastFrame(after, `paper-focus-${proof.steps.indexOf(record) + 1}-during`, record.before.wall);
      if (record.raster.detectableEdges >= 4) { winner = record; break; }
    }
    acquire(live.some(record => record.raster), 'no matched pre-Tab and in-flight focused raster at a stable viewport');
    assert.ok(winner, 'no visibly rasterized 3:1 focus edge against adjacent colors');
    proof.focusRaster = winner.raster;
    proof.image = winner.afterImage;
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-writing'));
    for (let index = proof.steps.length - 1; index > proof.steps.indexOf(winner); index--) await page.keyboard.press('Shift+Tab');
    proof.settled = await focus();
    assert.equal(proof.settled.label, winner.label);
    assert.equal(proof.settled.hit, true);
    assert.equal(proof.settled.focusVisible, true);
  } finally {
    if (cast && !stopped) await cast.stop().catch(error => { proof.castStopError = error.message; });
    if (cast) proof.castTimes = cast.frames.map(frame => frame.wall);
    await context.close();
  }
}

async function leanLinkedLesson(proof) {
  const context = await contextFor('calligraphy', { viewport: { width: 1440, height: 1040 }, reducedMotion: 'no-preference' },
    { 'pcv:seasonal:mode': 'off' });
  const url = app('/languages/python?concept=variables');
  let page;
  try {
    await context.addInitScript(() => {
      const cycles = [];
      const longTasks = [];
      const listeners = new Set();
      let active;
      const now = () => performance.timeOrigin + performance.now();
      const tick = cycle => {
        if (cycle !== active || cycle.frames.length >= 150) return;
        cycle.frames.push(now());
        requestAnimationFrame(() => tick(cycle));
      };
      const longTaskSupported = PerformanceObserver.supportedEntryTypes.includes('longtask');
      if (longTaskSupported) new PerformanceObserver(list => {
        for (const entry of list.getEntries()) longTasks.push({ wall: performance.timeOrigin + entry.startTime, duration: entry.duration });
      }).observe({ type: 'longtask', buffered: true });
      new MutationObserver(records => {
        const edges = records.filter(record => record.target === document.documentElement);
        for (let index = 0; index < edges.length; index++) {
          const from = edges[index].oldValue;
          const to = index + 1 < edges.length ? edges[index + 1].oldValue : document.documentElement.getAttribute('data-writing');
          if ((from === null) === (to === null)) continue;
          if (to !== null && !active) {
            active = { id: cycles.length + 1, document: performance.timeOrigin, url: location.href, start: now(), frames: [] };
            cycles.push(active);
            const cycle = active;
            requestAnimationFrame(() => tick(cycle));
          } else if (to === null && active) {
            const completed = active;
            completed.end = now();
            active = undefined;
            for (const listener of listeners) listener(completed);
          }
        }
      }).observe(document, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['data-writing'] });
      const settle = ({ source, href, triggerWall }) => {
        const matches = cycle => cycle.end && cycle.start >= triggerWall && cycle.url === href &&
          (!source || cycle.document !== source.document || cycle.id > source.floor);
        if (cycles.some(matches)) return Promise.resolve(true);
        return new Promise(resolve => {
          const finish = result => {
            clearTimeout(timer);
            listeners.delete(listener);
            resolve(result);
          };
          const listener = cycle => { if (matches(cycle)) finish(true); };
          const timer = setTimeout(() => finish(false), 6500);
          listeners.add(listener);
        });
      };
      window.__paperLean = { document: performance.timeOrigin, cycles, longTasks, longTaskSupported, now, settle };
    });
    page = await context.newPage();
    captureErrors(page, proof);
    await ready(page, '/', 'calligraphy', proof);
    acquire(await page.evaluate(href => window.__paperLean.settle({ href, triggerWall: 0 }), app('/')),
      'Lean observer did not see the completed source Home cycle');
    const entry = await page.evaluate(href => {
      const witness = window.__paperLean;
      return { href, source: { document: witness.document, floor: witness.cycles.at(-1).id }, triggerWall: witness.now() };
    }, url);
    proof.trigger = entry;
    await Promise.all([
      page.waitForURL(url),
      page.getByRole('link', { name: 'Start: Track a variable', exact: true }).click(),
    ]);
    const ended = await page.evaluate(details => window.__paperLean.settle(details), entry);
    const witness = await page.evaluate(() => {
      const current = window.__paperLean;
      return { document: current.document, cycles: current.cycles, longTasks: current.longTasks,
        longTaskSupported: current.longTaskSupported, now: current.now(), active: document.documentElement.hasAttribute('data-writing'),
        url: location.href, paint: performance.getEntriesByType('paint').map(({ name, startTime }) => ({ name, startTime })) };
    });
    proof.witness = witness;
    const cycles = witness.cycles.filter(cycle => cycle.url === url && cycle.start >= entry.triggerWall &&
      (cycle.document !== entry.source.document || cycle.id > entry.source.floor));
    assert.equal(cycles.length, 1, 'Lean observer must see exactly one destination entrance');
    const [cycle] = cycles;
    if (!ended && witness.active && witness.now - cycle.start > 1400) {
      assert.fail('Lean destination writing marker remained active beyond 1400 ms');
    }
    acquire(ended && Number.isFinite(cycle.end), 'Lean observer could not acquire a complete destination marker cycle');
    proof.lifecycle = { document: cycle.document, start: cycle.start, end: cycle.end, duration: cycle.end - cycle.start,
      frameGaps: cycle.frames.slice(1).map((frame, index) => Math.round(frame - cycle.frames[index])) };
    assert.ok(proof.lifecycle.duration <= 1400, `Lean destination writing marker stayed active ${proof.lifecycle.duration} ms`);
    assert.deepEqual(proof.errors, []);
  } finally { await context.close(); }
}

async function brushCase(row) {
  const flat = process.env.PAPER_FLAT_SCENARIO ?? 'flowchart';
  assert.ok(['flowchart', 'heading'].includes(flat));
  const cases = mode === 'flat-mutation'
    ? [flat === 'heading' ? { id: 'home-switch', url: '/', trigger: 'switch', require: ['heading'] }
      : { id: 'flowchart-switch', url: flow, target: flowTarget, trigger: 'switch', require: ['diagram'] }]
    : [
      { id: 'home-direct', url: '/', require: ['heading', 'reading', 'surface', 'field'] },
      { id: 'home-switch', url: '/', trigger: 'switch', require: ['heading', 'reading', 'surface', 'field'] },
      { id: 'home-lesson', url: '/', trigger: 'lesson-link', require: ['shell', 'heading', 'reading', 'field'] },
      { id: 'python-direct', url: trace, require: ['shell', 'heading', 'reading', 'surface'] },
      ...(mode === 'production' ? [] : [
        { id: 'flowchart-switch', url: flow, target: flowTarget, trigger: 'switch', require: ['diagram'] },
        { id: 'chart-switch', url: bigO, target: '.js-content-inner canvas', trigger: 'switch', require: ['canvas'] },
      ]),
    ];
  row.verdicts = [];
  if (mode !== 'flat-mutation') {
    row['home-lesson-lean'] = {};
    try {
      await leanLinkedLesson(row['home-lesson-lean']);
      row.verdicts.push({ id: 'home-lesson-lean', status: 'passed' });
    } catch (error) {
      row.verdicts.push({ id: 'home-lesson-lean', status: 'failed', failureKind: failureKind(error), error: error.message });
    }
  }
  for (const item of cases) {
    try {
      const evidence = await motionEntry(row, item);
      requirePaint(evidence, item.require);
      row.verdicts.push({ id: item.id, status: 'passed' });
    } catch (error) {
      row.verdicts.push({ id: item.id, status: 'failed', failureKind: failureKind(error), error: error.message });
    }
  }
  if (mode !== 'flat-mutation') {
    row.focusDuringBrush = {};
    try {
      await focusDuringBrush(row.focusDuringBrush);
      row.verdicts.push({ id: 'focus-during-brush', status: 'passed' });
    } catch (error) { row.verdicts.push({ id: 'focus-during-brush', status: 'failed', failureKind: failureKind(error), error: error.message }); }
  }
  if (mode === 'flat-mutation') {
    const result = row.verdicts[0];
    const proof = row[result.id];
    const capturedProgress = Object.values(proof?.regions ?? {}).some(region => region.progressChecks);
    row.mutationOutcome = result.status === 'passed' ? 'survived'
      : result.failureKind === 'brush-progression' && capturedProgress ? 'detected'
        : 'blocked';
  }
  assert.ok(row.verdicts.every(item => item.status === 'passed'), row.verdicts.filter(item => item.error).map(item => `${item.id}: ${item.error}`).join('\n'));
}

async function motionCoexistence(row) {
  const prefs = { 'pcv:seasonal:hemisphere': 'south', 'pcv:seasonal:hint-dismissed': '1', 'pcv:seasonal:mode': 'animated' };
  const context = await contextFor('calligraphy', { reducedMotion: 'no-preference' }, prefs);
  try {
    await installMotionWitness(context);
    const page = await context.newPage();
    captureErrors(page, row);
    await ready(page, trace, 'calligraphy', row);
    await page.waitForFunction(() => document.querySelector('canvas[data-season]')?.dataset.motion === 'animated');
    row.animated = await themeState(page);
    await page.waitForFunction(() => window.__paperMotionWitness.cycles[0]?.end);
    const next = forLoopAdvance(page);
    await next.click();
    await forLoopStep(page, 'Start For Loop').waitFor();
    await page.evaluate(() => { location.hash = 'interactive-example'; });
    await page.setViewportSize({ width: 1370, height: 900 });
    await page.waitForTimeout(125);
    assert.equal(await page.evaluate(() => window.__paperMotionWitness.cycles.length), 1, 'interaction, hash, resize or Seasonal retriggered brush');
    const stateAfter = await themeState(page);
    assert.equal(stateAfter.writing, false);
    assert.equal(stateAfter.motion, 'animated');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => document.querySelector('canvas[data-season]')?.dataset.motion === 'still');
    row.reduced = await themeState(page);
    assert.equal(row.reduced.writing, false);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await ready(page, js, 'calligraphy');
    await page.waitForFunction(() => document.documentElement.hasAttribute('data-writing'));
    const during = await page.evaluate(() => performance.now());
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-writing'));
    row.liveReduce = { latencyMs: await page.evaluate(start => performance.now() - start, during), ...await themeState(page) };
    assert.ok(row.liveReduce.latencyMs < 350, 'live reduced motion was not applied promptly');

    row.paper = {};
    for (const theme of paperModes) {
      await choose(page, theme);
      const seasonal = {};
      for (const option of ['Animated', 'Still', 'Off']) {
        await choice(await themeMenu(page), 'Seasonal view').click();
        const dialog = page.getByRole('dialog', { name: 'Seasonal view' });
        await dialog.getByRole('radio', { name: option, exact: true }).click();
        assert.equal(await dialog.getByRole('radio', { name: 'Southern Hemisphere' }).isChecked(), true);
        await dialog.getByRole('button', { name: 'Done', exact: true }).click();
        await dialog.waitFor({ state: 'hidden' });
        await page.waitForFunction(value => (document.querySelector('canvas[data-season]')?.dataset.motion ?? null) === value,
          option === 'Off' ? null : 'still');
        seasonal[option] = await themeState(page);
      }
      row.paper[theme] = seasonal;
    }
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => localStorage.getItem('pcv:seasonal:mode') === 'off');
    row.reload = await themeState(page);
    assert.deepEqual(row.reload.seasonal, ['off', 'south', '1']);

    for (const theme of paperModes) {
      await choose(page, theme);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await ready(page, '/languages/java?concept=objects&embed=1', theme);
      const standalone = await themeState(page);
      assert.equal(standalone.writing, false);
      assert.equal(standalone.season, null);
      await ready(page, '/', theme);
      await page.evaluate(src => {
        const frame = document.createElement('iframe');
        frame.title = 'Paper browser framed lesson';
        frame.src = src;
        document.body.prepend(frame);
      }, app('/languages/java?concept=objects'));
      const child = page.frameLocator('iframe[title="Paper browser framed lesson"]');
      await child.locator('html').waitFor();
      await child.locator(`html[data-theme="${theme}"]`).waitFor({ state: 'attached' });
      const frame = await child.locator('html').evaluate(el => ({ theme: el.dataset.theme, writing: el.hasAttribute('data-writing'), season: Boolean(el.querySelector('canvas[data-season]')) }));
      assert.deepEqual(frame, { theme, writing: false, season: false });
      row.paper[theme].embed = { standalone, frame };
    }
  } finally { await context.close(); }
}

async function geometry(page) {
  return page.evaluate(() => {
    const sheet = document.documentElement;
    const box = node => {
      const { left, top, right, bottom, width, height } = node.getBoundingClientRect();
      return { left, top, right, bottom, width, height };
    };
    const value = node => {
      if (!node) return null;
      const st = getComputedStyle(node);
      return { label: node.getAttribute('aria-label') ?? node.textContent.trim().slice(0, 80), bounds: box(node),
        font: st.fontFamily, fontSize: st.fontSize, color: st.color, background: st.backgroundColor,
        image: st.backgroundImage, outline: [st.outlineStyle, st.outlineWidth, st.outlineColor], overflow: st.overflowX,
        widths: [node.scrollWidth, node.clientWidth] };
    };
    const main = document.querySelector('.js-content-inner, article, main') ?? document.body;
    const nodes = [...main.querySelectorAll('h1, h2, h3, a[href], button, input, summary, pre, table, canvas, svg[role="img"]')]
      .filter(node => node.getClientRects().length && box(node).height > 0);
    const clipped = nodes.flatMap(node => {
      const rect = box(node);
      if (rect.left >= -1 && rect.right <= innerWidth + 1) return [];
      for (let parent = node.parentElement; parent && parent !== sheet; parent = parent.parentElement) {
        if (['auto', 'scroll'].includes(getComputedStyle(parent).overflowX) && parent.scrollWidth > parent.clientWidth) return [];
      }
      return [value(node)];
    });
    const focus = document.activeElement;
    return { viewport: [innerWidth, innerHeight], outer: [outerWidth, outerHeight], dpr: devicePixelRatio,
      document: [sheet.scrollWidth, sheet.clientWidth, document.body.scrollWidth, document.body.clientWidth],
      direction: getComputedStyle(sheet).direction, theme: sheet.dataset.theme, scroll: [scrollX, scrollY],
      main: value(main), heading: value(main.querySelector('h1, h2, h3')), shell: value(document.querySelector('header, .MuiAppBar-root')),
      rail: value(document.querySelector('.js-sidebar')), code: value(main.querySelector('pre, code, textarea')),
      field: value(main.querySelector('input:not([type=hidden]), textarea, select')), chart: value(main.querySelector('canvas')),
      control: value(main.querySelector('button')), dialog: value(document.querySelector('[role=dialog], [role=menu]')),
      clipped: clipped.slice(0, 20), fonts: [...document.fonts].map(({ family, status, weight }) => ({ family, status, weight })),
      focus: focus && { ...value(focus), visible: focus.matches(':focus-visible'), hit: (() => {
        const b = box(focus);
        return focus.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2));
      })() },
    };
  });
}

async function codeCase(row) {
  const context = await contextFor('calligraphy', {}, { 'pcv:seasonal:mode': 'off' });
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
  try {
    const page = await context.newPage();
    captureErrors(page, row);
    await ready(page, trace, 'calligraphy', row);
    const code = forLoopCode(page);
    await code.waitFor();
    await code.scrollIntoViewIfNeeded();
    row.font = await code.evaluate(pre => {
      const probe = document.createElement('code');
      probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font-size:32px;width:max-content;';
      pre.append(probe);
      const samples = ['0', 'O', '1', 'l', 'I', 'i', 'W', 'm', '-', '=', '|', '{', '}', "'", '"', ' '];
      const raster = document.createElement('canvas').getContext('2d');
      const css = getComputedStyle(probe);
      const family = css.fontFamily, variation = css.fontVariationSettings, ligatures = css.fontVariantLigatures;
      raster.font = `32px ${family}`;
      const advances = samples.map(glyph => {
        probe.textContent = glyph.repeat(8);
        const dom = probe.getBoundingClientRect().width / 8;
        raster.clearRect(0, 0, 200, 80);
        raster.fillText(glyph, 4, 38);
        return { glyph, dom, canvasAdvance: raster.measureText(glyph).width,
          bitmap: Array.from(raster.getImageData(0, 0, 32, 48).data).filter((_, i) => i % 4 === 3).join(',') };
      });
      probe.remove();
      return { family, variation, ligatures, advances,
        fonts: [...document.fonts].filter(font => font.status === 'loaded').map(font => font.family) };
    });
    const widths = row.font.advances.map(sample => sample.dom);
    row.font.advanceSpread = Math.max(...widths) - Math.min(...widths);
    if (mode === 'proportional-mutation' && widths.every(width => Number.isFinite(width) && width > 0) &&
        row.font.advanceSpread > 0.2) row.mutationOutcome = 'detected';
    assert.ok(widths.every(width => width > 0) && row.font.advanceSpread <= 0.2, `actual code glyph advances differ by ${row.font.advanceSpread}px`);
    assert.ok(row.font.fonts.some(name => /recursive/i.test(name)), 'Recursive code font did not load');
    for (const pair of [['0', 'O'], ['1', 'l'], ['l', 'I'], ['-', '='], ['{', '}'], ['"', "'"]]) {
      const [a, b] = pair.map(glyph => row.font.advances.find(sample => sample.glyph === glyph).bitmap);
      assert.notEqual(a, b, `indistinguishable raster glyphs ${pair.join('/')}`);
    }
    row.font.advances = row.font.advances.map(({ bitmap, ...glyph }) => ({ ...glyph, rasterSha256: sha(bitmap) }));
    if (mode === 'proportional-mutation') {
      row.mutationOutcome = 'survived';
      return;
    }
    await forLoopStep(page, 'Create List').waitFor();
    row.traceBefore = await forLoopStep(page, 'Create List').innerText();
    const sourceWord = await code.evaluate(pre => {
      const walker = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT);
      for (let text = walker.nextNode(); text; text = walker.nextNode()) {
        if (!text.textContent.startsWith('fruits = [')) continue;
        const range = document.createRange();
        range.setStart(text, 0);
        range.setEnd(text, 'fruits = ['.length);
        return { source: text.textContent, rect: range.getBoundingClientRect().toJSON(), userSelect: getComputedStyle(text.parentElement).userSelect };
      }
      return null;
    });
    assert.equal(sourceWord?.source, 'fruits = ["apple", "banana", "cherry"]');
    assert.notEqual(sourceWord.userSelect, 'none');
    const bounds = sourceWord.rect;
    assert.ok(bounds.width > 30 && bounds.height > 0);
    const dragY = bounds.y + bounds.height / 2;
    await page.mouse.move(bounds.x + 1, dragY);
    await page.mouse.down();
    await page.mouse.move(bounds.right - 1, dragY, { steps: 10 });
    await page.mouse.up();
    await page.keyboard.press('Control+c');
    row.traceSelection = await code.evaluate(async pre => {
      const selection = window.getSelection();
      return { selected: selection.toString(), clipboard: await navigator.clipboard.readText(),
        inWorkbench: pre.contains(selection.anchorNode) && pre.contains(selection.focusNode) };
    });
    row.traceSelectedRaw = sourceWord;
    assert.ok(row.traceSelection.inWorkbench && row.traceSelection.selected.startsWith('fruits ='));
    assert.equal(row.traceSelection.clipboard, row.traceSelection.selected, 'browser native selection clipboard differs');
    await forLoopAdvance(page).click();
    await forLoopStep(page, 'Start For Loop').waitFor();
    row.traceAfter = await forLoopStep(page, 'Start For Loop').innerText();
    assert.equal(await forLoopStep(page, 'Create List').count(), 0);
    assert.notEqual(row.traceAfter, row.traceBefore);
    const traceShot = await snapshot(page, 'paper-python-trace');
    row.traceImage = { file: traceShot.file, hash: traceShot.hash };

    await ready(page, '/languages/javascript?concept=functions', 'calligraphy');
    const editor = page.getByPlaceholder('Type your JavaScript code here. Use console.log() to print output.');
    const source = '  const triple = (O0) => {\n\treturn O0 * 3; // Unicode ≠ and operators {}|=-\n  };\n  console.log(triple(7));\n';
    await editor.fill('');
    await page.keyboard.insertText(source);
    assert.equal(await editor.inputValue(), source);
    await page.keyboard.press('Control+a');
    await page.keyboard.press('Control+c');
    row.editor = { source, clipboard: await page.evaluate(() => navigator.clipboard.readText()) };
    assert.equal(row.editor.clipboard, source);
    await page.getByRole('button', { name: 'Run Code', exact: true }).last().click();
    const result = page.getByText('Your Output:', { exact: true }).locator('..').locator('pre');
    await result.waitFor({ timeout: 6000 });
    row.editor.output = await result.innerText();
    assert.equal(row.editor.output, '21');
    const shot = await snapshot(page, 'paper-live-code-editor');
    row.editor.image = { file: shot.file, hash: shot.hash };
  } finally { await context.close(); }
}

function contrast(a, b) {
  const channels = color => color.slice(0, 3).map(byte => byte / 255)
    .map(srgb => srgb <= .04045 ? srgb / 12.92 : ((srgb + .055) / 1.055) ** 2.4);
  const lum = colors => channels(colors).reduce((value, channel, i) => value + channel * [.2126, .7152, .0722][i], 0);
  const [low, high] = [lum(a), lum(b)].sort((x, y) => x - y);
  return (high + .05) / (low + .05);
}

async function surfaces(page, row, name) {
  if (name.endsWith('-settings') || name.endsWith('-dialog')) {
    const selector = name.endsWith('-settings') ? '.MuiPopover-paper:has([role="menu"])' : '.MuiDialog-paper';
    await page.waitForFunction(selector => Array.from(document.querySelectorAll(selector)).some(node => {
      const css = getComputedStyle(node);
      return Number(css.opacity) >= .99 && css.visibility === 'visible' && node.getBoundingClientRect().width >= 100;
    }), selector, { timeout: 3000 });
  }
  const sample = await page.evaluate(() => {
    const specs = {
      root: 'body, div:has(> .MuiContainer-root[data-seasonal-content]), .js-content',
      chrome: '.MuiAppBar-root, header',
      raised: '.MuiPaper-root:not(.MuiAppBar-root,.MuiPopover-paper,.MuiDialog-paper), .MuiCard-root',
      code: 'pre', menu: '.MuiPopover-paper[role], .MuiPopover-paper:has([role="menu"])',
      dialog: '.MuiDialog-paper', visual: '[data-visual-scene], svg[role="img"], canvas:not([data-season])',
    };
    const result = {};
    const styles = new Map();
    const style = node => {
      if (!styles.has(node)) styles.set(node, getComputedStyle(node));
      return styles.get(node);
    };
    const textBounds = new Map();
    const foregroundBounds = node => {
      if (!textBounds.has(node)) {
        const rects = [];
        for (const child of node.childNodes) {
          if (child.nodeType !== Node.TEXT_NODE || !child.textContent.trim()) continue;
          const range = document.createRange();
          range.selectNodeContents(child);
          rects.push(...range.getClientRects());
        }
        textBounds.set(node, rects);
      }
      return textBounds.get(node);
    };
    const ownsBackground = (surface, x, y) => {
      const hit = document.elementFromPoint(x, y);
      if (!hit || !surface.contains(hit)) return false;
      for (let current = hit; current; current = current.parentElement) {
        if (foregroundBounds(current).some(rect => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom)) return false;
        if (current === surface) return true;
        if (current.matches('svg, canvas, img, video, iframe, button, a, input, textarea, select, label, [role="menuitem"], [role="menuitemradio"]')) return false;
        const css = style(current);
        if (css.backgroundImage !== 'none' || !['transparent', 'rgba(0, 0, 0, 0)'].includes(css.backgroundColor) ||
            css.opacity !== '1' || css.filter !== 'none') return false;
      }
      return false;
    };
    for (const [key, sel] of Object.entries(specs)) {
      for (const node of document.querySelectorAll(sel)) {
        const b = node.getBoundingClientRect();
        // Work in the actual viewport intersection, even if the document or
        // owning surface starts above/beside the captured region.
        const left = Math.max(4, Math.ceil(b.left + 4)), top = Math.max(4, Math.ceil(b.top + 4));
        const right = Math.min(innerWidth - 4, Math.floor(b.right - 4)), bottom = Math.min(innerHeight - 4, Math.floor(b.bottom - 4));
        if (right - left < 28 || bottom - top < 10) continue;
        const pixels = [];
        const xStep = Math.max(2, Math.floor((right - left) / 35));
        const yStep = Math.max(2, Math.floor((bottom - top) / 28));
        for (let y = top; y < bottom; y += yStep) for (let x = left; x < right; x += xStep) {
          if (ownsBackground(node, x, y)) pixels.push([x, y]);
        }
        const css = style(node);
        const text = [...node.querySelectorAll('p, h1, h2, h3, button, label, a, code')].find(element => !!element.textContent.trim() && element.getBoundingClientRect().height > 5);
        const patch = { element: node.tagName, bounds: { left: b.left, top: b.top, right: b.right, bottom: b.bottom },
          intersection: { left, top, right, bottom }, local: css.backgroundColor,
          fg: css.color, image: css.backgroundImage, foreground: text && style(text).color, pixels };
        const previous = result[key];
        const score = value => Math.min(value.pixels.length, 240) + (/paper-grain\.svg/.test(value.image) ? 300 : 0);
        if (!previous || score(previous) < score(patch)) result[key] = patch;
        if (pixels.length >= 240 && /paper-grain\.svg/.test(css.backgroundImage)) break;
      }
    }
    return { sample: result, bodyImage: style(document.body).backgroundImage, viewport: [innerWidth, innerHeight] };
  });
  const shot = await snapshot(page, name);
  const bitmap = registeredBitmap(png(shot.bytes), sample.viewport);
  row.image = { file: shot.file, hash: shot.hash };
  row.bodyImage = sample.bodyImage;
  row.patches = {};
  for (const [key, spec] of Object.entries(sample.sample)) {
    const pixels = spec.pixels.filter(([x, y]) => x >= 0 && y >= 0 && x < bitmap.width && y < bitmap.height).map(([x, y]) => bitmap.pixel(x, y));
    const ink = (spec.foreground ?? spec.fg).match(/[\d.]+/g)?.map(Number);
    row.patches[key] = { ...spec, n: pixels.length, colorCount: new Set(pixels.map(pixel => pixel.join(','))).size,
      hues: pixels.length ? [0, 1, 2].map(index => [Math.min(...pixels.map(pixel => pixel[index])), Math.max(...pixels.map(pixel => pixel[index]))]) : [],
      worstAgainstSampledInk: pixels.length && ink?.length >= 3 ? Math.min(...pixels.map(pixel => contrast(ink, pixel))) : null };
  }
}

async function inventoryCase(row) {
  if (process.env.PAPER_SOURCE_ROOT) {
    const walked = await readdir(resolve(process.env.PAPER_SOURCE_ROOT, 'src/app'), { recursive: true });
    row.sourceRoutes = walked.filter(item => /(^|[\\/])page\.tsx$/.test(item))
      .map(item => '/' + item.replaceAll('\\', '/').replace(/\/?page\.tsx$/, '')).sort();
    assert.deepEqual(row.sourceRoutes, inventory.map(([path]) => path).sort(), 'fixture does not match App Router route source');
  }
  row.routes = [];
  const tasks = paperModes.flatMap(theme => inventory.flatMap(([route, concept]) => [
    { route, concept, theme, variant: 'base' }, ...(concept ? [{ route, concept, theme, variant: 'lesson' }] : []),
  ]));
  const workers = Array.from({ length: Math.min(3, tasks.length) }, async () => {
    while (tasks.length) {
      const task = tasks.shift();
      const record = { ...task };
      row.routes.push(record);
      const context = await contextFor(task.theme, {}, { 'pcv:seasonal:mode': 'off' });
      try {
        const page = await context.newPage();
        captureErrors(page, record);
        const address = task.variant === 'base' ? task.route : `${task.route}?concept=${encodeURIComponent(task.concept)}`;
        await ready(page, address, task.theme, record);
        record.geometry = await geometry(page);
        record.heading = await page.locator('h1, .js-content-inner h2, .js-content-inner h3, main h2').first().innerText();
        assert.ok(record.heading.trim());
        assert.equal(page.url(), app(address));
        assert.deepEqual(record.errors, []);
        if (task.variant === 'base') {
          const { file, hash } = await snapshot(page, `inventory-${task.theme}-${task.route}`);
          record.screenshot = { file, hash };
        } else {
          // A canonical lesson must render the lesson shell rather than silently falling back to the guide.
          record.conceptWitness = await page.evaluate(slug => ({
            current: [...document.querySelectorAll('[aria-current]')].filter(el => el.getAttribute('href')?.includes('concept=' + slug)).length,
            lessonHeading: document.querySelector('.js-content-inner h2, .js-content-inner h3, .js-content-inner h4, main h1')?.textContent.trim(),
            controls: document.querySelectorAll('.js-content-inner button, .js-content-inner summary').length,
          }), task.concept);
          assert.ok(record.conceptWitness.lessonHeading, `missing content for ${task.concept}`);
        }
        record.status = 'passed';
      } catch (error) { record.status = 'failed'; record.error = error.message; }
      finally { await context.close(); }
    }
  });
  await Promise.all(workers);
  assert.equal(row.routes.length, 78);
  const failures = row.routes.filter(result => result.status !== 'passed');
  assert.deepEqual(failures.map(({ route, theme, variant, error }) => ({ route, theme, variant, error })), []);
}

async function materialsCase(row) {
  row.themes = {};
  for (const theme of [...paperModes, 'academic']) {
    const ctx = await contextFor(theme, {}, { 'pcv:seasonal:mode': 'off' });
    const proof = {};
    row.themes[theme] = proof;
    try {
      await installCanvasTextWitness(ctx);
      const page = await ctx.newPage();
      captureErrors(page, proof);
      await ready(page, '/', theme, proof);
      proof.landing = {};
      await surfaces(page, proof.landing, `materials-${theme}-landing`);
      await ready(page, trace, theme);
      await forLoopCode(page).scrollIntoViewIfNeeded();
      proof.trace = {};
      await surfaces(page, proof.trace, `materials-${theme}-trace`);
      await themeMenu(page);
      proof.settings = {};
      await surfaces(page, proof.settings, `materials-${theme}-settings`);
      await page.keyboard.press('Escape');
      await page.getByRole('menu').waitFor({ state: 'hidden' });
      await choice(await themeMenu(page), 'Seasonal view').click();
      const dialog = page.getByRole('dialog', { name: 'Seasonal view' });
      await dialog.waitFor();
      proof.dialog = {};
      await surfaces(page, proof.dialog, `materials-${theme}-dialog`);
      await dialog.getByRole('button', { name: 'Done', exact: true }).click();
      await dialog.waitFor({ state: 'hidden' });

      await ready(page, bigO, theme);
      const chart = page.locator('.js-content-inner canvas').first();
      await chart.scrollIntoViewIfNeeded();
      const chartState = () => chart.evaluate(canvas => {
        const ctx = canvas.getContext('2d');
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        const colors = new Set();
        let ink = 0;
        for (let i = 0; i < pixels.length; i += 4) {
          if (pixels[i + 3] > 12) { ink++; colors.add([pixels[i], pixels[i + 1], pixels[i + 2]].join(',')); }
        }
        return { width: canvas.width, height: canvas.height, ink, colors: colors.size, bitmap: canvas.toDataURL() };
      });
      await chart.waitFor({ state: 'visible' });
      await page.waitForFunction(expected => {
        const node = document.querySelector('.js-content-inner canvas');
        return (node && window.__paperChartText?.(node).filter(entry => entry.theme === expected && entry.numeric).length > 4);
      }, theme, { timeout: 5000 });
      const before = await chartState();
      const textBefore = await chartText(chart, theme);
      assert.ok(before.ink > 100 && before.colors > 7, 'no actual Chart.js raster');
      const quadratic = page.getByRole('checkbox', { name: /Quadratic/ }).first();
      const quadraticBefore = await quadratic.isChecked();
      await quadratic.click();
      assert.equal(await quadratic.isChecked(), !quadraticBefore);
      await chart.scrollIntoViewIfNeeded();
      let after = await chartState();
      for (let trial = 0; trial < 8 && after.bitmap === before.bitmap; trial++) {
        await page.waitForTimeout(100);
        after = await chartState();
      }
      const textAfter = await chartText(chart, theme);
      const bounds = await chart.boundingBox();
      await chart.hover({ position: { x: bounds.width * .6, y: bounds.height * .5 } });
      const hover = await chartState();
      const brief = ({ bitmap, ...rest }) => ({ ...rest, hash: sha(bitmap) });
      proof.chart = { before: brief(before), after: brief(after), hover: brief(hover), textBefore, textAfter,
        quadraticBefore, quadraticAfter: await quadratic.isChecked() };
      assert.notEqual(proof.chart.before.hash, proof.chart.after.hash, 'quadratic checkbox did not change canvas paint');
      await surfaces(page, proof.chart, `materials-${theme}-chart`);

      await ready(page, flow, theme);
      const input = page.getByRole('textbox', { name: 'What happens in this step?' });
      await input.fill('Check the practice answer');
      await page.getByRole('button', { name: 'Add', exact: true }).click();
      const newStep = page.getByText('Check the practice answer', { exact: true }).first();
      await newStep.waitFor({ state: 'visible' });
      await newStep.scrollIntoViewIfNeeded();
      proof.flowchart = await page.locator('.js-content-inner svg').evaluateAll(elements => elements
        .filter(el => !el.classList.contains('MuiSvgIcon-root')).map(el => ({
          labels: [...el.querySelectorAll('text')].map(node => [node.textContent, getComputedStyle(node).fontFamily]),
          edges: [...el.querySelectorAll('path, line, polyline')].map(node => [node.getAttribute('d') ?? node.getAttribute('points'), getComputedStyle(node).stroke]),
        })).filter(value => value.labels.length || value.edges.length).slice(0, 20));
      assert.ok(proof.flowchart.length > 0);
      const flowShot = await snapshot(page, `materials-${theme}-svg-flowchart`);
      proof.flowchartImage = { file: flowShot.file, hash: flowShot.hash };

      await ready(page, '/languages/python?concept=turtle-pen', theme);
      const playground = page.locator('#try-the-pen-yourself').filter({
        has: page.getByRole('heading', { name: 'Try the Pen Yourself', exact: true }),
      });
      const turtle = playground.getByRole('img', { name: 'Turtle drawing canvas', exact: true });
      const forward = playground.getByRole('button', { name: 'Forward 50', exact: true });
      await turtle.waitFor();
      const strokes = 'line[stroke-linecap="round"]:not([data-brush-line])';
      const traceState = () => turtle.locator(strokes).evaluateAll(marks => marks.map(mark =>
        ['x1', 'y1', 'x2', 'y2', 'stroke'].map(attribute => mark.getAttribute(attribute))));
      const beforeDraw = await traceState();
      assert.equal(beforeDraw.length, 0, 'Fresh Turtle playground already contains strokes');
      const beforePixels = await turtle.screenshot();
      await forward.click();
      await playground.getByText('position: (50, 0)', { exact: true }).waitFor();
      // SVG horizontal line geometry has a zero-height client rect even
      // though its 3px stroke is visible. Observe attachment then raster ink.
      await turtle.locator(strokes).waitFor({ state: 'attached' });
      const afterDraw = await traceState();
      assert.equal(afterDraw.length, 1, 'Forward 50 must add one authentic pen segment');
      const [x1, y1, x2, y2, stroke] = afterDraw[0];
      assert.ok([x1, y1, x2, y2].every(value => value !== null && Number.isFinite(Number(value))) && stroke);
      assert.equal(Number(x2) - Number(x1), 50);
      assert.equal(y1, y2);
      const afterPixels = await turtle.screenshot();
      const beforeRaster = png(beforePixels);
      const afterRaster = png(afterPixels);
      assert.deepEqual([afterRaster.width, afterRaster.height], [beforeRaster.width, beforeRaster.height]);
      const viewBox = (await turtle.getAttribute('viewBox')).split(/\s+/).map(Number);
      assert.deepEqual(viewBox.slice(0, 2), [0, 0]);
      const scaleX = (afterRaster.width - 2) / viewBox[2];
      const scaleY = (afterRaster.height - 2) / viewBox[3];
      const center = 1 + Number(y1) * scaleY;
      // The center of the new segment excludes both turtle positions and
      // verifies that actual pen ink changed in the stroke's raster corridor.
      const strokeCorridor = { left: 1 + (Number(x1) + 21) * scaleX, right: 1 + (Number(x1) + 28) * scaleX,
        top: center - 3, bottom: center + 4 };
      const rasterWitness = patchMetrics(beforeRaster, afterRaster, strokeCorridor);
      const rasterFiles = await Promise.all([['before', beforePixels], ['after', afterPixels]].map(async ([phase, bytes]) => {
        const file = `materials-${theme}-turtle-${phase}.png`;
        await writeFile(resolve(output, file), bytes);
        return { file, hash: sha(bytes) };
      }));
      proof.turtle = { before: beforeDraw, after: afterDraw, strokeCorridor, rasterWitness, rasterFiles };
      assert.ok(rasterWitness.changed >= 2 && rasterWitness.definiteInkDelta >= 1,
        'Turtle attached a line but did not paint darker ink along the real segment');
      const turtleShot = await snapshot(page, `materials-${theme}-turtle`);
      proof.turtle.image = { file: turtleShot.file, hash: turtleShot.hash };
      await ready(page, '/languages/sql?concept=outer-joins', theme);
      const table = page.locator('.js-content-inner table').first();
      await table.waitFor();
      proof.sql = await table.innerText();
      assert.ok(proof.sql.trim());
      assert.deepEqual(proof.errors, []);
    } finally { await ctx.close(); }
  }
  assert.equal(row.themes.parchment.sql, row.themes.academic.sql);
  assert.equal(row.themes.calligraphy.sql, row.themes.academic.sql);
  assert.deepEqual(row.themes.calligraphy.turtle.after, row.themes.academic.turtle.after);
  assert.deepEqual(row.themes.parchment.turtle.after, row.themes.academic.turtle.after);
  for (const theme of paperModes) {
    const proof = row.themes[theme];
    const paintedGrain = patch => /paper-grain\.svg/.test(patch?.image ?? '') && patch.n >= 15 && patch.colorCount > 1;
    for (const [surface, patch] of [
      ['root', proof.landing.patches.root],
      ['Settings menu', proof.settings.patches.menu],
      ['Seasonal dialog', proof.dialog.patches.dialog],
    ]) {
      assert.match(patch?.image ?? '', /paper-grain\.svg/, `${theme}: ${surface} must own the actual grain image`);
      assert.ok(paintedGrain(patch), `${theme}: ${surface} needs 15 or more real owned pixels with variation`);
    }
    assert.match(proof.landing.bodyImage, /paper-grain\.svg/, `${theme}: body needs its own grain image`);
    assert.ok([proof.trace.patches.code, proof.trace.patches.raised, proof.chart.patches.raised].some(paintedGrain),
      `${theme}: an additional code or raised surface needs real grain with visible variation`);
  }
}

async function reflowCase(row) {
  row.layouts = [];
  for (const theme of [...paperModes, 'academic']) for (const variant of layoutVariants) {
    const record = { theme, ...variant };
    const context = await contextFor(theme, { viewport: { width: variant.width, height: 875 } }, { 'pcv:seasonal:mode': 'off' });
    row.layouts.push(record);
    try {
      const page = await context.newPage();
      captureErrors(page, record);
      await ready(page, trace, theme, record);
      if (variant.rtl) await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
      if (variant.spacing) await page.addStyleTag({ content: spacingStyle });
      record.home = await geometry(page);
      const next = forLoopAdvance(page);
      await forLoopStep(page, 'Create List').waitFor();
      await tabTo(page, next);
      record.next = await geometry(page);
      const beforeStep = forLoopStep(page, 'Create List');
      const afterStep = forLoopStep(page, 'Start For Loop');
      await witnessedActivation(page, next, 'For Loop Next Step', 'keyboard', () => next.press('Enter'),
        () => afterStep.waitFor(), async () => ({ createListVisible: await beforeStep.isVisible(), startForLoopVisible: await afterStep.isVisible() }), record);
      record.workbench = { id: await forLoop(page).getAttribute('id'), step: await forLoopStep(page, 'Start For Loop').innerText(),
        code: await forLoopCode(page).boundingBox(), control: await next.boundingBox() };
      await themeMenu(page, 'keyboard');
      record.settings = await geometry(page);
      const screenshot = await snapshot(page, `geometry-${theme}-${variant.width}-${variant.rtl ? 'rtl' : variant.spacing ? 'spacing' : 'ltr'}`);
      record.image = { file: screenshot.file, hash: screenshot.hash };
      assert.ok(record.next.focus?.bounds.height >= 24 && record.next.focus?.visible, 'trace focus lacks clear visible marker');
      assert.ok(record.settings.dialog?.bounds.height, 'Settings menu not reached');
      if (variant.rtl) assert.equal(record.home.direction, 'rtl');
      assert.deepEqual(record.errors, []);
      record.status = 'passed';
    } catch (error) { record.status = 'failed'; record.error = error.message; }
    finally { await context.close(); }
  }
  for (const selected of row.layouts.filter(record => record.theme !== 'academic' && record.status === 'passed')) {
    const control = row.layouts.find(record => record.theme === 'academic' && record.width === selected.width &&
      Boolean(record.rtl) === Boolean(selected.rtl) && Boolean(record.spacing) === Boolean(selected.spacing));
    if (!control?.home) continue;
    const overflow = state => state.document[0] - state.document[1];
    selected.overflow = { paper: overflow(selected.home), existing: overflow(control.home) };
    if (selected.overflow.paper > selected.overflow.existing + 2) {
      selected.status = 'failed';
      selected.error = `Document overflow increased from ${selected.overflow.existing} to ${selected.overflow.paper} CSS pixels`;
    }
  }
  assert.deepEqual(row.layouts.filter(record => record.error).map(({ theme, width, rtl, spacing, error }) => ({ theme, width, rtl, spacing, error })), []);
}

async function nativeZoom(row) {
  const headed = await chromium.launch({ channel: 'chrome', headless: false, args: ['--window-size=1440,900', '--disable-gpu', '--disable-dev-shm-usage'] });
  const ctx = await headed.newContext({ viewport: null, reducedMotion: 'reduce' });
  const xdo = (...args) => execFileSync('xdotool', args, { encoding: 'utf8' }).trim();
  const desktopKeys = (...keys) => xdo('key', '--clearmodifiers', ...keys);
  try {
    await ctx.addCookies([{ name: 'pcv_theme', value: 'calligraphy', url: origin }]);
    await ctx.addInitScript(() => {
      if (location.protocol.startsWith('http')) {
        localStorage.setItem('pcv:theme', 'calligraphy');
        localStorage.setItem('pcv:seasonal:mode', 'off');
      }
    });
    const page = await ctx.newPage();
    await ready(page, trace, 'calligraphy', row);
    await page.bringToFront();
    let active;
    try {
      active = xdo('getactivewindow');
      row.windowDiscovery = 'X11 window manager _NET_ACTIVE_WINDOW';
    } catch {
      active = xdo('getwindowfocus');
      row.windowDiscovery = 'X11 input focus';
    }
    assert.match(active, /^\d+$/);
    row.window = xdo('getwindowgeometry', '--shell', active);
    row.windowName = xdo('getwindowname', active);
    desktopKeys('ctrl+0');
    row.at100 = await geometry(page);
    row.inputs = ['ctrl+0', ...Array(5).fill('ctrl+plus')];
    for (let i = 0; i < 5; i++) desktopKeys('ctrl+plus');
    await page.waitForFunction(dpr => Math.abs(devicePixelRatio / dpr - 2) < .02, row.at100.dpr);
    row.at200 = await geometry(page);
    assert.deepEqual(row.at100.outer, row.at200.outer);
    assert.ok(Math.abs(row.at100.viewport[0] - 2 * row.at200.viewport[0]) <= 3);

    // Preserve full native captures, with separate OCR of the expected Chrome popup region.
    const desktopBounds = Object.fromEntries(row.window.split('\n').filter(line => line.includes('=')).map(line => line.split('=')));
    const ocr = (destination, psm) => {
      try { return execFileSync('tesseract', [destination, 'stdout', '--psm', String(psm)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); }
      catch (error) { return `OCR unavailable: ${error.code ?? error.message}`; }
    };
    const takeDesktop = async (filename, readMenu = false) => {
      const destination = resolve(output, filename);
      let acquisition = 'scrot';
      try { execFileSync('scrot', ['--overwrite', destination], { stdio: 'ignore' }); }
      catch {
        acquisition = 'ImageMagick root-window fallback';
        execFileSync('import', ['-window', 'root', destination]);
      }
      const receipt = { file: filename, sha256: sha(await readFile(destination)), acquisition, text: ocr(destination, 11) };
      if (readMenu) {
        const file = filename.replace(/\.png$/, '-menu-crop.png');
        const crop = resolve(output, file);
        const x = Math.max(0, Number(desktopBounds.X) + Number(desktopBounds.WIDTH) - 460);
        const y = Math.max(0, Number(desktopBounds.Y) + 50);
        execFileSync('convert', [destination, '-crop', `460x510+${x}+${y}`, '+repage', '-resize', '170%', crop]);
        receipt.menuCrop = { file, sha256: sha(await readFile(crop)), text: ocr(crop, 6) };
      }
      return receipt;
    };
    const sawZoomLabel = receipt => /\bzoom\b[^\n]{0,44}200\s*%/i.test(receipt.menuCrop?.text || '') ||
      /\bzoom\b[^\n]{0,44}200\s*%/i.test(receipt.text);
    await page.waitForTimeout(350);
    row.desktopBeforeMenu = await takeDesktop('desktop-native-zoom-200-preflight.png');
    row.desktopPainted = /python|concept visuals|for loops/i.test(row.desktopBeforeMenu.text);
    if (!row.desktopPainted) {
      const { file, hash } = await snapshot(page, 'desktop-native-zoom-200-content-diagnostic');
      row.pageCaptureDiagnostic = { file, hash };
    }
    desktopKeys('alt+f');
    await page.waitForTimeout(450);
    row.menu = [await takeDesktop('desktop-native-zoom-200-menu-key.png', true)];
    if (!row.menu.some(sawZoomLabel)) {
      desktopKeys('Escape');
      const x = Number(desktopBounds.X) + Number(desktopBounds.WIDTH) - 20;
      const y = Number(desktopBounds.Y) + 61;
      xdo('mousemove', String(x), String(y), 'click', '1');
      await page.waitForTimeout(450);
      row.menu.push(await takeDesktop('desktop-native-zoom-200-menu-pointer.png', true));
    }
    desktopKeys('Escape');
    row.chromeZoomLabelSeen = row.menu.some(sawZoomLabel);

    const nativeEvents = [];
    await page.exposeFunction('recordPaperNativeInput', event => nativeEvents.push(event));
    await page.evaluate(() => {
      const label = target => target instanceof HTMLElement ? target.getAttribute('aria-label') || target.innerText.trim().slice(0, 90) : '';
      for (const type of ['keydown', 'focusin']) {
        window.addEventListener(type, event => {
          const target = event.target;
          const box = target instanceof HTMLElement ? target.getBoundingClientRect() : null;
          window.recordPaperNativeInput({ type, trusted: event.isTrusted, key: event.key, label: label(target),
            tag: target?.tagName, documentFocused: document.hasFocus(), menu: Boolean(target?.closest?.('[role="menu"]')),
            rail: Boolean(target?.closest?.('.js-sidebar')), rect: box && [box.left, box.top, box.right, box.bottom] });
        }, { capture: true });
      }
    });
    row.nativeEvents = nativeEvents;
    await settings(page).focus();
    desktopKeys('Return');
    await page.getByRole('menu').waitFor();
    desktopKeys('Down');
    row.settingsImmediate = await geometry(page);
    await page.waitForTimeout(200);
    row.settingsSettled = await geometry(page);
    row.settingsChrome = await takeDesktop('desktop-native-zoom-200-settings.png');
    desktopKeys('Escape');
    await page.getByRole('menu').waitFor({ state: 'hidden' });

    const gear = settings(page);
    await gear.evaluate(el => new Promise((resolve, reject) => {
      const deadline = performance.now() + 2200;
      const check = () => {
        if (document.activeElement === el && document.hasFocus()) return resolve();
        if (performance.now() >= deadline) return reject(Error('Native Esc did not return focus to Settings'));
        requestAnimationFrame(check);
      };
      check();
    }));
    row.restoredSettings = await geometry(page);
    const next = forLoopAdvance(page);
    await forLoopStep(page, 'Create List').waitFor();
    let targetFocused = false;
    for (let i = 0; i < 100; i++) {
      desktopKeys('Tab');
      await page.waitForTimeout(35);
      targetFocused = await next.evaluate(el => document.hasFocus() && el === document.activeElement);
      if (targetFocused) break;
    }
    assert.ok(targetFocused, 'Native X11 Tab did not reach the exact For Loop workbench control; inspect nativeEvents');
    assert.ok(nativeEvents.some(event => event.type === 'keydown' && event.trusted && event.key === 'Tab'), 'No trusted native Tab reached the document');
    row.traceImmediate = await geometry(page);
    await page.waitForTimeout(260);
    row.traceSettled = await geometry(page);
    const point = row.traceSettled.focus?.bounds;
    const wheelPoint = { x: row.at200.viewport[0] - 45, y: row.at200.viewport[1] / 2 };
    await page.mouse.move(wheelPoint.x, wheelPoint.y);
    await page.mouse.wheel(0, 30);
    await page.waitForTimeout(150);
    row.traceWheel = await geometry(page);
    row.traceImage = await takeDesktop('desktop-native-zoom-200-python.png');
    assert.ok(point && row.traceSettled.focus.visible && point.bottom > 0 && point.top < row.at200.viewport[1]);
    assert.equal(row.traceWheel.scroll[0], row.traceSettled.scroll[0]);
    row.tracePhysical = await next.evaluate(el => {
      const { left, right, top, bottom, width, height } = el.getBoundingClientRect();
      const hits = [[.5,.5],[.22,.32],[.78,.32],[.22,.68],[.78,.68]].map(([x,y]) =>
        el.contains(document.elementFromPoint(left + x * width, top + y * height)));
      return { focus: el === document.activeElement && document.hasFocus(), visible: el.matches(':focus-visible'),
        rect: [left,top,right,bottom], viewport: [innerWidth,innerHeight], hits };
    });
    assert.ok(row.tracePhysical.focus && row.tracePhysical.visible && row.tracePhysical.hits.every(Boolean),
      'The focused For Loop control must be physically visible and hit-testable at native 200% zoom');
    desktopKeys('Return');
    await forLoopStep(page, 'Start For Loop').waitFor();
    assert.equal(await forLoopStep(page, 'Create List').count(), 0);
    row.traceActivated = await forLoopStep(page, 'Start For Loop').innerText();
    acquire(row.desktopPainted, 'X11 preflight did not capture recognizable rendered Chrome content');
    assert.ok(row.chromeZoomLabelSeen, 'X11 chrome capture did not show a zoom menu and the 200% label');
  } finally { await ctx.close(); await headed.close(); }
}

try {
  if (mode === 'baseline') {
    await run('theme-state', themeCase);
    await run('reflow', reflowCaseBaseline);
  } else if (mode === 'flat-mutation') await run('brush', brushCase);
  else if (mode === 'proportional-mutation') await run('code', codeCase);
  else {
    await run('theme-state', themeCase);
    await run('brush', brushCase);
    await run('motion-embeds', motionCoexistence);
    await run('code', codeCase);
    await run('reflow', reflowCase);
    if (mode === 'candidate') {
      await run('inventory', inventoryCase);
      await run('materials', materialsCase);
    }
    if (process.env.PAPER_NATIVE_ZOOM === '1') await run('native-zoom', nativeZoom);
  }
  for (const id of requested) assert.ok(report.cases.some(row => row.id === id), `unrecognized or unavailable case ${id}`);
} finally {
  await browser.close();
  report.finished = new Date().toISOString();
  await writeFile(resultPath, JSON.stringify(report, null, 2));
}

if (report.cases.some(item => item.status === 'failed')) {
  process.exitCode = report.cases.some(item => item.mutationOutcome === 'blocked') ? 2 : 1;
}

async function reflowCaseBaseline(row) {
  row.layouts = [];
  for (const variant of layoutVariants) {
    const ctx = await contextFor('academic', { viewport: { width: variant.width, height: 875 } }, { 'pcv:seasonal:mode': 'off' });
    const record = { theme: 'academic', ...variant };
    try {
      const page = await ctx.newPage();
      await ready(page, trace, 'academic');
      if (variant.rtl) await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
      if (variant.spacing) await page.addStyleTag({ content: spacingStyle });
      record.home = await geometry(page);
      const next = forLoopAdvance(page);
      await forLoopStep(page, 'Create List').waitFor();
      await tabTo(page, next);
      record.next = await geometry(page);
      await next.press('Enter');
      await forLoopStep(page, 'Start For Loop').waitFor();
      record.workbench = { id: await forLoop(page).getAttribute('id'), step: await forLoopStep(page, 'Start For Loop').innerText(),
        code: await forLoopCode(page).boundingBox(), control: await next.boundingBox() };
      row.layouts.push(record);
    } finally { await ctx.close(); }
  }
}
