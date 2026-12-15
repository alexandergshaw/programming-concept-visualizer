import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { platform, release } from 'node:os';
import { resolve } from 'node:path';

const [base, output, commit, tree] = process.argv.slice(2);
assert.match(commit ?? '', /^[a-f0-9]{40}$/);
assert.match(tree ?? '', /^[a-f0-9]{40}$/);
assert.ok(base && output, 'Supply origin, output directory, exact commit and verified tree.');
if (process.env.PAPER_SOURCE_ROOT) {
  const revisions = execFileSync('git', ['-C', process.env.PAPER_SOURCE_ROOT, 'rev-parse', 'HEAD', 'HEAD^{tree}'],
    { encoding: 'utf8' }).trim().split(/\s+/);
  assert.deepEqual(revisions, [commit, tree], 'Source checkout does not match the supplied commit and tree.');
}
const origin = new URL(base).origin;
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_PACKAGE ?? 'package.json'))('playwright');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const viewport = { width: 1440, height: 900 };
const timezoneId = 'America/Chicago';
const browser = await chromium.launch({ channel: 'chrome' });
const results = { origin, commit, tree, started: new Date().toISOString(), chrome: browser.version(),
  system: `${platform()} ${release()}`, viewport, timezoneId, observations: [] };
await mkdir(output, { recursive: true });

async function save(row, subject, label, clip) {
  const bytes = await subject.screenshot(clip ? { clip } : {});
  const file = `${row.id}-${label}.png`;
  await writeFile(resolve(output, file), bytes);
  row.images.push({ file, sha256: hash(bytes), width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) });
  return bytes;
}

async function goto(page, path) {
  assert.equal((await page.goto(origin + path, { waitUntil: 'domcontentloaded' }))?.status(), 200);
}

async function menuChoice(page, label) {
  await page.getByRole('button', { name: 'Settings', exact: true }).first().click();
  const menu = page.getByRole('menu');
  await menu.getByRole('menuitemradio', { name: label, exact: true })
    .or(menu.getByRole('menuitem', { name: label, exact: true })).click();
  await menu.waitFor({ state: 'hidden' });
}

async function settledTheme(page, label) {
  await page.waitForFunction(theme => document.documentElement.dataset.theme === theme, label.toLowerCase());
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.waitForFunction(() => !document.documentElement.hasAttribute('data-writing'));
}

async function scene(page, date, season, theme, row, stage) {
  await page.waitForFunction(({ season }) => {
    const canvas = document.querySelector(`canvas[data-season="${season}"][data-motion="still"]`);
    if (!canvas) return false;
    const sample = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    for (let i = 3; i < sample.length; i += 4) if (sample[i] >= 24) return true;
    return false;
  }, { season });
  const state = await page.evaluate(() => {
    const canvas = document.querySelector('canvas[data-season]');
    const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    let pixels = 0;
    let checksum = 2166136261;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 24) continue;
      pixels++;
      checksum = Math.imul(checksum ^ i ^ (data[i - 3] << 24 | data[i - 2] << 16 | data[i - 1] << 8 | data[i]), 16777619);
    }
    return { date: new Date().toISOString(), theme: document.documentElement.dataset.theme,
      scene: canvas.dataset.season, motion: canvas.dataset.motion, canvas: [canvas.width, canvas.height],
      storage: ['mode', 'hemisphere', 'hint-dismissed'].map(key => localStorage.getItem('pcv:seasonal:' + key)),
      canvasPointerEvents: getComputedStyle(canvas).pointerEvents, pixels, checksum };
  });
  row.states.push({ stage, ...state });
  assert.equal(state.date, date);
  assert.equal(state.theme, theme.toLowerCase());
  assert.equal(state.scene, season);
  assert.equal(state.motion, 'still');
  assert.equal(state.canvasPointerEvents, 'none');
  assert.deepEqual(state.storage, ['still', 'south', '1']);
  assert.equal(await page.getByRole('button', { name: 'Dismiss Seasonal view hint', exact: true }).count(), 0);
  await save(row, page, stage);
  return state;
}

async function sample(id, date, exercise) {
  const row = { id, date, images: [], states: [], pageErrors: [], status: 'failed' };
  results.observations.push(row);
  const context = await browser.newContext({ viewport, timezoneId, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => row.pageErrors.push(error.message));
  try {
    await page.clock.setFixedTime(new Date(date));
    await exercise(page, row);
    assert.deepEqual(row.pageErrors, []);
    row.status = 'passed';
  } catch (error) {
    row.error = error.stack;
    await save(row, page, 'failure').catch(() => {});
  } finally {
    await context.close();
    await writeFile(resolve(output, 'seasonal-preview-observations.json'), JSON.stringify(results, null, 2) + '\n');
  }
}

try {
  for (const [date, season] of [['2026-01-15T18:00:00.000Z', 'summer'], ['2026-07-15T18:00:00.000Z', 'winter']]) {
    await sample(`southern-${season}`, date, async (page, row) => {
      await goto(page, '/');
      await page.getByRole('button', { name: 'Dismiss Seasonal view hint', exact: true }).click();
      await menuChoice(page, 'Seasonal view');
      const dialog = page.getByRole('dialog', { name: 'Seasonal view' });
      await dialog.getByRole('radio', { name: 'Southern Hemisphere', exact: true }).click();
      await dialog.getByRole('radio', { name: 'Still', exact: true }).click();
      await dialog.getByRole('button', { name: 'Done', exact: true }).click();
      await dialog.waitFor({ state: 'hidden' });
      for (const mode of ['Calligraphy', 'Parchment']) {
        await menuChoice(page, mode);
        await settledTheme(page, mode);
        const before = await scene(page, date, season, mode, row, `${mode}-before-reload`);
        assert.equal((await page.reload({ waitUntil: 'domcontentloaded' }))?.status(), 200);
        await settledTheme(page, mode);
        const after = await scene(page, date, season, mode, row, `${mode}-after-reload`);
        assert.deepEqual(after.canvas, before.canvas);
      }
    });
  }

  await sample('turtle-purple', '2026-01-15T18:00:00.000Z', async (page, row) => {
    const path = '/languages/python?concept=turtle-pen';
    await goto(page, path);
    await menuChoice(page, 'Academic');
    await settledTheme(page, 'Academic');
    const playground = page.locator('#try-the-pen-yourself').filter({
      has: page.getByRole('heading', { name: 'Try the Pen Yourself', exact: true }),
    });
    const turtle = playground.getByRole('img', { name: 'Turtle drawing canvas', exact: true });
    const stroke = turtle.locator('line[stroke-linecap="round"]:not([data-brush-line])');
    assert.equal(await stroke.count(), 0);
    await playground.getByRole('button', { name: 'pen color purple', exact: true }).click();
    await playground.getByRole('button', { name: 'Forward 50', exact: true }).click();
    await playground.getByText('position: (50, 0)', { exact: true }).waitFor();
    await stroke.waitFor({ state: 'attached' });
    const scanPage = await page.context().newPage();
    let expectedCoordinates;
    for (const mode of ['Academic', 'Calligraphy', 'Parchment']) {
      if (mode !== 'Academic') await menuChoice(page, mode);
      await settledTheme(page, mode);
      assert.equal(page.url(), origin + path);
      assert.equal(await stroke.count(), 1);
      const mark = await stroke.evaluate(line => {
        const points = ['x1', 'y1', 'x2', 'y2'].map(key => Number(line.getAttribute(key)));
        return { points, color: getComputedStyle(line).stroke };
      });
      const [x1, y1, x2, y2] = mark.points;
      assert.equal(x2 - x1, 50);
      assert.equal(y1, y2);
      expectedCoordinates ??= mark.points;
      assert.deepEqual(mark.points, expectedCoordinates);
      assert.equal(mark.color, 'rgb(138, 43, 226)');
      const authored = await playground.innerText();
      assert.match(authored, /t\.pencolor\("purple"\)/);
      assert.match(authored, /position: \(50, 0\)/);
      await turtle.scrollIntoViewIfNeeded();
      const svgHandle = await turtle.elementHandle();
      // The CSS transition may still paint the marker over the line after
      // the position text and SVG presentation attributes have updated.
      await page.waitForFunction(svg => {
        const line = svg.querySelector('line[stroke-linecap="round"]:not([data-brush-line])');
        const marker = svg.querySelector(':scope > g[transform]');
        if (!line || !marker) return false;
        const tip = new DOMPoint(line.x2.baseVal.value, line.y2.baseVal.value).matrixTransform(line.getScreenCTM());
        const center = new DOMPoint().matrixTransform(marker.getScreenCTM());
        return Math.hypot(tip.x - center.x, tip.y - center.y) <= .25;
      }, svgHandle);
      await svgHandle.dispose();
      const paint = await stroke.evaluate(line => {
        const svg = line.ownerSVGElement;
        const marker = svg.querySelector(':scope > g[transform]');
        const matrix = line.getScreenCTM();
        const screen = (x, y) => new DOMPoint(x, y).matrixTransform(matrix).toJSON();
        const box = svg.getBoundingClientRect();
        const clip = { x: Math.floor(box.left), y: Math.floor(box.top),
          width: Math.ceil(box.right) - Math.floor(box.left), height: Math.ceil(box.bottom) - Math.floor(box.top) };
        const [a, b] = [line.x1.baseVal.value, line.x2.baseVal.value];
        const [y, yEnd] = [line.y1.baseVal.value, line.y2.baseVal.value];
        const corridor = [screen(a + (b - a) * .36, y), screen(a + (b - a) * .52, y)];
        return { clip, corridor, endpoint: screen(b, yEnd),
          markerCenter: new DOMPoint().matrixTransform(marker.getScreenCTM()).toJSON(),
          screenMatrix: [matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f],
          viewport: [innerWidth, innerHeight], dpr: devicePixelRatio };
      });
      assert.ok(Math.hypot(paint.endpoint.x - paint.markerCenter.x, paint.endpoint.y - paint.markerCenter.y) <= .25);
      assert.ok(paint.clip.x >= 0 && paint.clip.y >= 0 && paint.clip.x + paint.clip.width <= paint.viewport[0]
        && paint.clip.y + paint.clip.height <= paint.viewport[1] && paint.dpr === 1);
      const bytes = await save(row, page, mode, paint.clip);
      const raster = await scanPage.evaluate(async ({ data, paint }) => {
        const image = new Image();
        image.src = 'data:image/png;base64,' + data;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0);
        if (image.width !== paint.clip.width || image.height !== paint.clip.height) throw new Error('PNG clip mismatch');
        const [start, end] = paint.corridor;
        const left = Math.floor(Math.min(start.x, end.x) - paint.clip.x);
        const right = Math.ceil(Math.max(start.x, end.x) - paint.clip.x);
        const top = Math.floor(Math.min(start.y, end.y) - paint.clip.y - 3);
        const bottom = Math.ceil(Math.max(start.y, end.y) - paint.clip.y + 4);
        const samples = context.getImageData(left, top, right - left, bottom - top).data;
        let purplePixels = 0;
        for (let index = 0; index < samples.length; index += 4) {
          const [r, g, b, a] = samples.subarray(index, index + 4);
          if (a === 255 && Math.abs(r - 138) <= 5 && Math.abs(g - 43) <= 5 && Math.abs(b - 226) <= 5) purplePixels++;
        }
        return { corridor: [left, top, right, bottom], purplePixels };
      }, { data: bytes.toString('base64'), paint });
      row.states.push({ mode, ...mark, command: 't.pencolor("purple")', position: [50, 0], paint, ...raster });
      assert.ok(raster.purplePixels >= 2, 'No actually painted purple pixels in the authored segment corridor.');
    }
  });
} finally {
  await browser.close();
}
if (results.observations.some(row => row.status !== 'passed')) process.exitCode = 1;
