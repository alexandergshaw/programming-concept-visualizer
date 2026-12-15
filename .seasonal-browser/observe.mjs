import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { platform, release } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';

const [base, output, commit, tree] = process.argv.slice(2);
const origin = new URL(base).origin;
const baseline = process.env.BROWSER_BASELINE_URL && new URL(process.env.BROWSER_BASELINE_URL).origin;
assert.ok(output, 'Supply an output directory.');
for (const sha of [commit, tree]) assert.match(sha ?? '', /^[a-f0-9]{40}$/);
await mkdir(output, { recursive: true });
const require = createRequire(resolve(process.env.PLAYWRIGHT_PACKAGE || './package.json'));
const { chromium } = require('playwright');
const selected = new Set((process.env.SEASONAL_CASES ?? '').split(',').filter(Boolean));
if (process.env.BROWSER_PRODUCTION === '1' && !selected.size) selected.add('production-observation');
const timezone = 'America/Chicago';
const scene = 'canvas[data-season]';
const python = '/languages/python?concept=forloops';
const guide = '/languages/python';
const seasons = {
  winter: ['2026-12-15T18:00:00Z', 'Stir the flurries', 'Light', 'corporate'],
  spring: ['2026-04-15T17:00:00Z', 'Call the squirrel', 'Academic', 'academic'],
  summer: ['2026-07-15T17:00:00Z', 'Wake the fireflies', 'Dark', 'dark'],
  autumn: ['2026-10-15T17:00:00Z', 'Send a gust', 'Terminal', 'terminal'],
};
const winter = seasons.winter[0];
const hint = page => page.getByRole('button', { name: 'Dismiss Seasonal view hint', exact: true });
const gear = page => page.getByRole('button', { name: 'Settings', exact: true });
const dialog = page => page.getByRole('dialog', { name: 'Seasonal view', exact: true });
const forLoopWorkbench = '[id="try-it:-interactive-for-loop"]';
const forLoop = page => page.locator(forLoopWorkbench)
  .filter({ has: page.getByRole('heading', { name: 'Try It: Interactive For Loop', exact: true }) });
const forLoopAdvance = page => forLoop(page).getByRole('button', { name: 'Next Step', exact: true });
const forLoopCode = page => forLoop(page).locator('pre');
const observations = [];
const build = { origin, commit, tree, baseline, baselineCommit: process.env.BROWSER_BASELINE_SHA, timezone,
  started: new Date().toISOString(), system: `${platform()} ${release()}` };

async function go(page, path, root = origin) {
  const response = await page.goto(root + path, { waitUntil: 'domcontentloaded' });
  assert.equal(response?.status(), 200);
  await page.evaluate(() => document.fonts.ready.then(() => true));
  return { url: page.url(), status: response.status(), headers: response.headers() };
}

async function capture(page, row, label) {
  const path = join(output, `${row.id}-${label}.png`);
  await page.screenshot({ path });
  row.screenshots.push(path);
}

async function tabTo(page, locator, max = 100) {
  for (let index = 0; index < max; index++) {
    if (await locator.evaluate(el => el === document.activeElement)) return;
    await page.keyboard.press('Tab');
  }
  assert.ok(await locator.evaluate(el => el === document.activeElement), 'Tab did not reach the requested control');
}

async function settings(page, method = 'click') {
  if (method === 'keyboard') {
    await tabTo(page, gear(page));
    await page.keyboard.press('Enter');
  } else {
    await gear(page)[method]();
  }
  const item = page.getByRole('menuitem', { name: 'Seasonal view', exact: true });
  if (method === 'keyboard') {
    await item.waitFor();
    await page.keyboard.press('End');
    assert.ok(await item.evaluate(el => el === document.activeElement));
    await page.keyboard.press('Enter');
  } else {
    await item[method]();
  }
  await dialog(page).waitFor();
}

async function done(page) {
  await dialog(page).getByRole('button', { name: 'Done', exact: true }).click();
  await dialog(page).waitFor({ state: 'hidden' });
}

async function theme(page, label, value) {
  await gear(page).click();
  await page.getByRole('menuitem', { name: label, exact: true }).click();
  await page.getByRole('menu').waitFor({ state: 'hidden' });
  await page.waitForFunction(expected => document.documentElement.getAttribute('data-theme') === expected, value);
}

async function activeScene(page, season, motion = 'animated') {
  await page.locator(`${scene}[data-season="${season}"][data-motion="${motion}"]`).waitFor();
  assert.equal(await page.locator(scene).count(), 1);
}

async function painted(page) {
  await page.waitForFunction(selector => {
    const canvas = document.querySelector(selector);
    if (!canvas || canvas.width === 300 && canvas.height === 150) return false;
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    for (let index = 3; index < pixels.length; index += 4) if (pixels[index] > 16) return true;
    return false;
  }, scene, { timeout: 7000, polling: 150 });
}

async function pixels(page) {
  return page.locator(scene).evaluate(canvas => {
    const { width, height } = canvas;
    const box = canvas.getBoundingClientRect();
    const sx = box.width / width;
    const sy = box.height / height;
    const raster = canvas.getContext('2d').getImageData(0, 0, width, height).data;
    const includes = (rect, x, y, inset = 0) => x > rect.left + inset && x < rect.right - inset &&
      y > rect.top + inset && y < rect.bottom - inset;
    const surfaces = [...document.querySelectorAll('[data-seasonal-shelf]')].map(el => ({
      rect: el.getBoundingClientRect().toJSON(), nearTop: 0, inside: 0, beside: 0, exterior: 0,
    }));
    const protectedTargets = [...document.querySelectorAll('h1,h2,pre,canvas:not([data-season]),button,input,textarea')]
      .map(el => el.getBoundingClientRect().toJSON())
      .filter(rect => rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight);
    let total = 0;
    let protectedPixels = 0;
    let hash = 2166136261;
    let bottomHash = 2166136261;
    let floorPixels = 0;
    const applePixels = [];
    for (let index = 3; index < raster.length; index += 4) {
      const alpha = raster[index];
      if (alpha < 16) continue;
      const position = (index - 3) / 4;
      const x = box.left + (position % width + .5) * sx;
      const y = box.top + (Math.floor(position / width) + .5) * sy;
      const color = (raster[index - 3] << 24) | (raster[index - 2] << 16) | (raster[index - 1] << 8) | alpha;
      total++;
      hash = Math.imul(hash ^ position ^ color, 16777619);
      if (y >= innerHeight - 90) {
        floorPixels++;
        bottomHash = Math.imul(bottomHash ^ position ^ color, 16777619);
      }
      if (protectedTargets.some(rect => includes(rect, x, y, 2))) protectedPixels++;
      for (const surface of surfaces) {
        const rect = surface.rect;
        if (includes(rect, x, y, 1)) surface.inside++;
        if (x > rect.left && x < rect.right && y <= rect.top) {
          if (y >= rect.top - 16) surface.exterior++;
          if (y >= rect.top - 3) surface.nearTop++;
        }
        if (x >= rect.right && x <= rect.right + 28 && y >= rect.top && y < rect.top + 36) surface.beside++;
      }
      if (alpha >= 240 && y >= innerHeight - 94 &&
          ((raster[index - 3] === 184 && raster[index - 2] === 73 && raster[index - 1] === 64) ||
          (raster[index - 3] === 229 && raster[index - 2] === 122 && raster[index - 1] === 91))) {
        applePixels.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
      }
    }
    return { viewport: [innerWidth, innerHeight], season: canvas.dataset.season, motion: canvas.dataset.motion,
      buffer: [width, height], total, floorPixels, hash, bottomHash, protectedPixels,
      pointerEvents: getComputedStyle(canvas).pointerEvents, surfaces, applePixels, elapsed: performance.now() };
  });
}

async function frameSeries(page, row, label, count, spacing, screenshots = []) {
  const frames = [];
  row[label] = frames;
  for (let index = 0; index < count; index++) {
    const now = Date.now();
    frames.push(await pixels(page));
    if (screenshots.includes(index)) await capture(page, row, `${label}-${index}`);
    if (index + 1 < count) await pause(Math.max(0, spacing - (Date.now() - now)));
  }
  return frames;
}

async function nookFrame(page) {
  return page.locator(scene).evaluate(canvas => {
    const context = canvas.getContext('2d');
    const board = canvas.getBoundingClientRect();
    const nook = document.querySelector('[data-seasonal-nook]').getBoundingClientRect();
    const density = [canvas.width / board.width, canvas.height / board.height];
    const point = (x, y) => [Math.floor((x - board.x) * density[0]), Math.floor((y - board.y) * density[1])];
    const box = rect => ({ x: rect.x, y: rect.y, right: rect.right, bottom: rect.bottom,
      width: rect.width, height: rect.height });
    function textRects(element) {
      if (!element) return [];
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const rects = [];
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        rects.push(...[...range.getClientRects()].map(box));
      }
      return rects;
    }
    const header = document.querySelector('h1');
    const annotation = document.querySelector('[data-seasonal-hint] span');
    const protectedBounds = [
      ...textRects(header),
      ...textRects(header?.nextElementSibling),
      ...textRects(annotation),
      ...[...document.querySelectorAll('[aria-label="Settings"], [aria-label="Dismiss Seasonal view hint"], [aria-label="Search topics and concepts"]')]
        .map(element => box(element.getBoundingClientRect())),
    ];
    function read(rect, withProtection = false) {
      const [left, top] = point(rect.x, rect.y);
      const [right, bottom] = point(rect.right, rect.bottom);
      const width = Math.max(1, right - left);
      const height = Math.max(1, bottom - top);
      const { data } = context.getImageData(left, top, width, height);
      const colors = new Set();
      let hash = 2166136261;
      let painted = 0;
      let protectedPixels = 0;
      let squirrelPixels = 0;
      let squirrelX = 0;
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (let offset = 0; offset < data.length; offset += 4) {
        const [r, g, b, alpha] = data.subarray(offset, offset + 4);
        if (alpha < 32) continue;
        const index = offset / 4;
        const x = board.x + (left + index % width + .5) / density[0];
        const y = board.y + (top + Math.floor(index / width) + .5) / density[1];
        const color = ((r << 16) | (g << 8) | b) >>> 0;
        painted++;
        hash = Math.imul(hash ^ index ^ (color << 8) ^ alpha, 16777619);
        colors.add(color);
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
        if (withProtection && protectedBounds.some(bounds =>
          x > bounds.x + 1 && x < bounds.right - 1 && y > bounds.y + 1 && y < bounds.bottom - 1)) {
          protectedPixels++;
        }
        if (alpha > 230 && (color === 0xa76446 || color === 0xd48d65)) {
          squirrelPixels++;
          squirrelX += x;
        }
      }
      return { bounds: box(rect), painted, hash, distinctColors: colors.size, protectedPixels, squirrelPixels,
        squirrelCenter: squirrelPixels ? squirrelX / squirrelPixels : null,
        contour: painted ? { left: minX, right: maxX, top: minY, bottom: maxY } : null };
    }
    const edges = [
      { x: 0, y: 60, right: 12, bottom: innerHeight - 65, width: 12, height: innerHeight - 125 },
      { x: innerWidth - 12, y: 60, right: innerWidth, bottom: innerHeight - 65, width: 12, height: innerHeight - 125 },
    ];
    return { nook: read(nook, true), edges: edges.map(rect => read(rect)), protectedBounds,
      title: box(header.getBoundingClientRect()), viewport: [innerWidth, innerHeight], buffer: [canvas.width, canvas.height],
      season: canvas.dataset.season, motion: canvas.dataset.motion, elapsed: performance.now() };
  });
}

async function compactSeason(page, row, season, action) {
  row.response = await go(page, '/');
  await activeScene(page, season);
  await hint(page).waitFor();
  const nook = page.locator('[data-seasonal-nook]');
  await nook.waitFor();
  assert.equal((await viewport(page)).width, 320);
  await page.getByRole('heading', { name: 'Concept Visuals', exact: true }).waitFor();
  await page.waitForFunction(() => {
    const path = document.querySelector('[data-seasonal-hint] svg path[pathLength="1"]');
    return path && parseFloat(getComputedStyle(path).strokeDashoffset) === 0;
  });
  row.freshCue = await cue(page);
  row.freshPaint = await nookFrame(page);
  await capture(page, row, 'fresh-composition');
  assert.deepEqual(row.freshCue.words, ['Seasonal view', 'Change it in Settings']);
  assert.ok(row.freshCue.distance >= 4 && row.freshCue.distance <= 16, 'Compact arrow tip must end 4–16 CSS px from Settings');
  assert.ok(row.freshCue.strokeGearDistance > 2 && row.freshCue.strokeAnnotationDistance > 1,
    'Compact arrow stroke covers Settings or the cue annotation');
  const boxFits = rect => rect.left >= -1 && rect.top >= -1 && rect.right <= 321 && rect.bottom <= 901;
  for (const box of [row.freshCue.annotation, row.freshCue.dismiss, row.freshCue.gear]) assert.ok(boxFits(box));
  assert.ok(row.freshCue.annotation.bottom < row.freshPaint.title.y, 'Compact annotation covers the landing title');
  assert.ok(row.freshPaint.nook.painted >= 40 && row.freshPaint.nook.distinctColors >= 4,
    'Fresh compact view is missing visible multicolor painted artwork beside the cue');
  assert.equal(row.freshPaint.nook.protectedPixels, 0, 'Fresh painted contour overlaps protected annotation, text or controls');
  if (season === 'spring') assert.ok(row.freshPaint.nook.squirrelPixels > 4, 'Spring has no visible squirrel paint in the fresh nook');

  await tabTo(page, hint(page));
  row.dismissFocus = await focus(page);
  assert.ok(row.dismissFocus.visible && row.dismissFocus.hits[0], 'Dismiss control misses visible, hittable keyboard focus');
  await page.keyboard.press('Space');
  await hint(page).waitFor({ state: 'detached' });
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Settings');
  row.returnFocus = await focus(page);
  assert.ok(row.returnFocus.visible && row.returnFocus.hits[0], 'Settings did not recover visible keyboard focus');
  await pause(1100);
  row.dismissedPaint = await nookFrame(page);
  await capture(page, row, 'dismissed-cue-composition');
  assert.ok(row.dismissedPaint.nook.painted >= row.freshPaint.nook.painted * .8, 'Compact scene disappeared after dismissal');

  await settings(page, 'keyboard');
  await dialog(page).getByRole('radio', { name: 'Animated', exact: true }).waitFor();
  assert.ok(await dialog(page).getByRole('radio', { name: 'Animated', exact: true }).isChecked());
  const trigger = dialog(page).getByRole('button', { name: action, exact: true });
  await tabTo(page, trigger);
  row.actionFocus = await focus(page);
  assert.ok(row.actionFocus.visible && row.actionFocus.hits[0], 'Seasonal action is clipped or occluded in Settings');
  await page.evaluate(() => {
    window.__seasonalCompactAction = [];
    window.addEventListener('pcv:seasonal:stir', () => window.__seasonalCompactAction.push(performance.now()), { once: true });
  });
  await page.keyboard.press('Enter');
  await dialog(page).waitFor({ state: 'hidden' });
  await painted(page);
  row.actionDispatch = await page.evaluate(() => window.__seasonalCompactAction);
  assert.equal(row.actionDispatch.length, 1, 'Visible Settings action did not send its seasonal interaction');
  row.reaction = [];
  for (let frame = 0; frame < 11; frame++) {
    row.reaction.push(await nookFrame(page));
    if ([0, 3, 7, 10].includes(frame)) await capture(page, row, `action-composition-${frame}`);
    if (frame < 10) await pause(180);
  }
  assert.ok(row.reaction.every(frame => frame.nook.painted >= 40 && frame.nook.protectedPixels === 0));
  if (season === 'spring') {
    const centers = row.reaction.flatMap(frame => frame.nook.squirrelCenter ?? []);
    assert.ok(centers.length >= 8 && Math.max(...centers) - Math.min(...centers) >= 8,
      'Call the squirrel did not visibly move the painted squirrel through the compact nook');
  } else {
    const windy = row.reaction.map(frame => frame.edges.map(edge => edge.hash).join('/'));
    assert.ok(new Set(windy).size >= 6 && row.reaction.every(frame => frame.edges.some(edge => edge.painted >= 10)),
      'Send a gust did not change painted autumn foliage along the compact viewport margins');
  }

  await settings(page, 'keyboard');
  await dialog(page).getByRole('radio', { name: 'Still', exact: true }).check();
  await done(page);
  await activeScene(page, season, 'still');
  await painted(page);
  row.still = [await nookFrame(page)];
  await capture(page, row, 'still-composition');
  await pause(600);
  row.still.push(await nookFrame(page));
  assert.equal(row.still[1].nook.hash, row.still[0].nook.hash, 'Still artwork continued to animate after repaint');
  assert.deepEqual(row.still[1].edges.map(edge => edge.hash), row.still[0].edges.map(edge => edge.hash));
  assert.ok(row.still[0].nook.painted >= 40 && row.still[0].nook.protectedPixels === 0);
  await page.setViewportSize({ width: 321, height: 900 });
  await page.waitForFunction(() => Math.abs(document.querySelector('canvas[data-season]').width / Math.min(devicePixelRatio, 1.5) - 321) < 1);
  row.stillResize = await nookFrame(page);
  await page.setViewportSize({ width: 320, height: 900 });
  await page.waitForFunction(() => Math.abs(document.querySelector('canvas[data-season]').width / Math.min(devicePixelRatio, 1.5) - 320) < 1);
  await painted(page);
  row.restoredPaint = await nookFrame(page);
  await capture(page, row, 'still-repainted-320-composition');
  assert.ok(row.stillResize.nook.painted >= 40 && row.restoredPaint.nook.painted >= 40);
  assert.equal(row.restoredPaint.nook.hash, row.still[0].nook.hash, 'Returning to 320px did not restore the still composition');
  assert.equal(await hint(page).count(), 0);
}

async function cue(page) {
  return hint(page).evaluate(button => {
    const container = button.parentElement;
    const box = el => el.getBoundingClientRect().toJSON();
    const path = container.querySelector('path');
    const svg = container.querySelector('svg');
    const settings = document.querySelector('button[aria-label="Settings"]');
    const annotation = container.querySelector('span');
    const point = (x, y) => new DOMPoint(x, y).matrixTransform(path.getScreenCTM()).toJSON();
    const tip = point(45, 9);
    const settingsRect = box(settings);
    const distance = (x, y, rect) => Math.hypot(Math.max(rect.left - x, x - rect.right, 0),
      Math.max(rect.top - y, y - rect.bottom, 0));
    const stroke = Array.from({ length: 100 }, (_, index) => {
      const sample = path.getPointAtLength(path.getTotalLength() * index / 99);
      return point(sample.x, sample.y);
    });
    return { words: [annotation.firstChild.textContent, annotation.lastChild.textContent],
      gear: settingsRect, annotation: box(annotation), dismiss: box(button), arrow: box(svg),
      tip, distance: distance(tip.x, tip.y, settingsRect),
      strokeGearDistance: Math.min(...stroke.map(p => distance(p.x, p.y, settingsRect))),
      strokeAnnotationDistance: Math.min(...stroke.map(p => distance(p.x, p.y, box(annotation)))),
      offset: getComputedStyle(path).strokeDashoffset,
      animation: path.getAnimations().map(item => ({ time: item.currentTime, state: item.playState })),
      direction: getComputedStyle(container).direction, runtime: performance.now() };
  });
}

async function discovery(page, row, path, acknowledgement) {
  row.response = await go(page, path);
  await hint(page).waitFor();
  row.early = await cue(page);
  await capture(page, row, 'first-trace');
  await page.waitForFunction(() => {
    const path = document.querySelector('[data-motion="animated"] svg path[pathLength="1"]');
    return path && parseFloat(getComputedStyle(path).strokeDashoffset) === 0;
  });
  row.complete = await cue(page);
  await capture(page, row, 'complete-trace');
  await pause(1000);
  row.quiet = await cue(page);
  assert.equal(row.quiet.offset, row.complete.offset);
  assert.deepEqual(row.complete.words, ['Seasonal view', 'Change it in Settings']);
  assert.ok(row.complete.distance >= 4 && row.complete.distance <= 16, 'Completed arrow tip is outside its 4–16 CSS px target');
  assert.ok(row.complete.strokeGearDistance > 2 && row.complete.strokeAnnotationDistance > 1, 'Stroke crosses the gear or annotation');
  assert.ok(parseFloat(row.early.offset) > 0, 'First stroke was not observed tracing');
  await page.waitForFunction(() => {
    const path = document.querySelector('[data-motion="animated"] svg path[pathLength="1"]');
    const offset = path && parseFloat(getComputedStyle(path).strokeDashoffset);
    return offset > .1 && offset < .98;
  }, undefined, { timeout: 27000, polling: 50 });
  row.second = await cue(page);
  await capture(page, row, 'second-trace');
  const control = acknowledgement === 'dismiss' ? hint(page) : gear(page);
  await tabTo(page, control);
  row.keyboard = await focus(page);
  assert.equal(row.keyboard.visible, true);
  await page.keyboard.press('Enter');
  await hint(page).waitFor({ state: 'detached' });
  if (acknowledgement === 'gear') await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Settings');
  row.afterAck = await focus(page);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await activeScene(page, 'winter');
  await go(page, path === '/' ? python : '/');
  await activeScene(page, 'winter');
  await pause(24500);
  assert.equal(await hint(page).count(), 0, 'Acknowledged hint recurred after reload and navigation');
}

async function focus(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const clearance = Math.max(0, parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset));
    const [x, y] = [rect.x + rect.width / 2, rect.y + rect.height / 2];
    const hits = [[x, y], [rect.left + 2, y], [rect.right - 2, y], [x, rect.top + 2], [x, rect.bottom - 2]]
      .map(([px, py]) => el.contains(document.elementFromPoint(px, py)));
    return { label: el.getAttribute('aria-label') || el.labels?.[0]?.textContent || el.textContent?.trim(),
      visible: el.matches(':focus-visible'), rect: rect.toJSON(), hits,
      outline: [rect.left - clearance, rect.top - clearance, rect.right + clearance, rect.bottom + clearance],
      outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth, boxShadow: style.boxShadow,
      viewport: [innerWidth, innerHeight], scroll: [scrollX, scrollY], url: location.href,
      dialogScroll: document.querySelector('.MuiDialogContent-root')?.scrollTop ?? 0 };
  });
}

async function viewport(page) {
  return page.evaluate(() => ({ width: innerWidth, height: innerHeight, outer: [outerWidth, outerHeight],
    dpr: devicePixelRatio, visualScale: visualViewport.scale, scroll: [scrollX, scrollY],
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    direction: getComputedStyle(document.documentElement).direction,
    md: matchMedia('(min-width:900px)').matches, dialogBreakpoint: matchMedia('(min-width:600px)').matches,
    time: new Date().toString(), timezone: Intl.DateTimeFormat().resolvedOptions().timeZone }));
}

async function layout(page) {
  return page.evaluate(workbenchSelector => {
    const selectors = { title: '[data-seasonal-content] h1, .js-content-inner h1, main h1',
      column: '.js-content-inner, main', workbench: workbenchSelector, code: `${workbenchSelector} pre`,
      step: `${workbenchSelector} pre + div`, toolbar: '.MuiAppBar-root .MuiToolbar-root, .js-toolbar', sidebar: 'aside' };
    return Object.fromEntries(Object.entries(selectors).map(([key, selector]) => [
      key, document.querySelector(selector)?.getBoundingClientRect().toJSON() ?? null,
    ]));
  }, forLoopWorkbench);
}

async function dialogGeometry(page) {
  return dialog(page).evaluate(node => {
    const read = el => {
      const css = getComputedStyle(el);
      const text = document.createRange();
      text.selectNodeContents(el);
      return { box: el.getBoundingClientRect().toJSON(), text: [...text.getClientRects()].map(rect => rect.toJSON()),
        label: el.textContent?.trim(), width: [el.clientWidth, el.scrollWidth], height: [el.clientHeight, el.scrollHeight],
        font: [css.fontFamily, css.fontSize, css.fontWeight, css.lineHeight], color: css.color,
        direction: css.direction, overflow: [css.overflowX, css.overflowY],
        control: el.querySelector('input')?.getBoundingClientRect().toJSON() ?? null };
    };
    return { paper: read(node), children: [...node.querySelectorAll(
      '[id="seasonal-settings-title"], .MuiDialogContent-root, .MuiDialogContent-root p, legend, .MuiFormLabel-root, label, .MuiDialogActions-root, .MuiDialogActions-root button',
    )].map(read) };
  });
}

async function settledFrames(page, candidate) {
  await page.waitForFunction(selector => {
    const el = document.querySelector(selector);
    return el && el.width !== 300;
  }, candidate);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function focusHit(locator) {
  return locator.evaluate(el => {
    const box = el.getBoundingClientRect();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    return [[x, y], [box.left + 2, y], [box.right - 2, y], [x, box.top + 2], [x, box.bottom - 2]]
      .map(([px, py]) => ({ px, py, hits: el.contains(document.elementFromPoint(px, py)) }));
  });
}

async function sample(browser, id, run, config = {}) {
  if (selected.size && !selected.has(id)) return;
  const { date = winter, reducedMotion = 'no-preference', view = { width: 1440, height: 900 },
    hasTouch = false, locale = 'en-US' } = config;
  const context = await browser.newContext({ viewport: view, timezoneId: timezone, reducedMotion, hasTouch, locale });
  await context.addInitScript(() => {
    window.__seasonalGeolocationCalls = [];
    for (const name of ['getCurrentPosition', 'watchPosition']) {
      const original = Geolocation.prototype[name];
      Geolocation.prototype[name] = function (...args) {
        window.__seasonalGeolocationCalls.push(name);
        return original.apply(this, args);
      };
    }
  });
  const page = await context.newPage();
  const row = { id, date, reducedMotion, requestedViewport: view, hasTouch, status: 'failed',
    screenshots: [], pageErrors: [], thirdParty: [] };
  observations.push(row);
  page.setDefaultTimeout(12000);
  page.on('pageerror', error => row.pageErrors.push(error.message));
  context.on('request', request => {
    const url = new URL(request.url());
    if (!['data:', 'blob:'].includes(url.protocol) && url.origin !== origin && url.origin !== baseline) row.thirdParty.push(url.origin);
  });
  try {
    if (date) await page.clock.setFixedTime(new Date(date));
    await run(page, row, context);
    row.geolocation = await page.evaluate(() => window.__seasonalGeolocationCalls);
    assert.deepEqual(row.geolocation, []);
    row.status = 'passed';
  } catch (error) {
    row.error = error.stack;
    await capture(page, row, 'failure').catch(() => {});
  } finally {
    await context.close();
    await writeFile(join(output, 'seasonal-observations.json'), JSON.stringify({ ...build, observations }, null, 2));
  }
}

const browser = await chromium.launch({ channel: 'chrome' });
build.chrome = browser.version();
try {
  for (const [season, [date, action, color, value]] of Object.entries(seasons)) {
    await sample(browser, `scene-${season}`, async (page, row) => {
      row.response = await go(page, '/');
      await activeScene(page, season);
      await theme(page, color, value);
      await activeScene(page, season);
      await painted(page);
      row.viewport = await viewport(page);
      row.theme = await page.locator('html').evaluate(el => ({ name: el.dataset.theme,
        ink: getComputedStyle(el).getPropertyValue('--ink'), paper: getComputedStyle(el).getPropertyValue('--paper') }));
      const normal = await frameSeries(page, row, 'ordinary', season === 'autumn' ? 33 : 9, 340,
        season === 'autumn' ? [0, 8, 26, 27, 28, 29, 30, 31, 32] : [0, 3, 8]);
      assert.ok(normal.every(frame => frame.total > 0 && frame.floorPixels > 0 && frame.pointerEvents === 'none'));
      assert.ok(new Set(normal.map(frame => frame.hash)).size > 3, 'Ordinary pixels did not animate');
      assert.ok(new Set(normal.map(frame => frame.bottomHash)).size > 1, 'Floor pixels did not change');
      const method = season === 'winter' ? 'keyboard' : season === 'spring' ? 'tap' : 'click';
      await settings(page, method);
      assert.ok(await dialog(page).getByRole('radio', { name: 'Animated', exact: true }).isChecked());
      const actionControl = dialog(page).getByRole('button', { name: action, exact: true });
      await page.waitForFunction(selector => {
        const c = document.querySelector(selector);
        const raster = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
        return !raster.some((value, index) => index % 4 === 3 && value > 24);
      }, scene);
      row.dialog = await dialogGeometry(page);
      await capture(page, row, 'settings');
      if (method === 'keyboard') {
        await tabTo(page, actionControl);
        row.actionFocus = await focus(page);
        assert.equal(row.actionFocus.visible, true);
        await page.keyboard.press('Enter');
      } else await actionControl[method]();
      await dialog(page).waitFor({ state: 'hidden' });
      await painted(page);
      const reaction = await frameSeries(page, row, 'reaction', 8, 300, [0, 2, 6]);
      assert.ok(new Set(reaction.map(frame => frame.hash)).size > 3, 'Reaction did not change painted pixels');
      assert.equal(await page.locator('html').getAttribute('data-theme'), value);
    }, { date, hasTouch: season === 'spring' });
  }

  await sample(browser, 'discover-landing', (page, row) => discovery(page, row, '/', 'dismiss'));
  await sample(browser, 'discover-lesson', (page, row) => discovery(page, row, python, 'gear'));

  for (const season of ['spring', 'autumn']) {
    const [date, action] = seasons[season];
    await sample(browser, `compact-320-${season}`, (page, row) => compactSeason(page, row, season, action),
      { date, view: { width: 320, height: 900 } });
  }

  await sample(browser, 'paint-reveal', async (page, row) => {
    row.response = await go(page, guide);
    await activeScene(page, 'winter');
    await settledFrames(page, scene);
    const frames = await frameSeries(page, row, 'brush-reveal', 17, 135, [0, 2, 5, 9, 16]);
    row.edgeReveal = frames.map(frame => ({ elapsed: frame.elapsed,
      exteriorPixels: frame.surfaces.reduce((total, surface) => total + surface.exterior, 0),
      paintContact: frame.surfaces.reduce((total, surface) => total + surface.nearTop, 0),
      floorPixels: frame.floorPixels }));
    assert.ok(Math.max(...row.edgeReveal.map(item => item.exteriorPixels)) > 0,
      'Painted edge contour was not visible on the topic guide');
    assert.ok(row.edgeReveal.at(-1).exteriorPixels > row.edgeReveal[0].exteriorPixels,
      'Painted edge pixels did not build up during the brush reveal');
    assert.ok(row.edgeReveal.at(-1).paintContact > 0, 'Revealed trim misses its marked edge');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await activeScene(page, 'winter', 'still');
    await painted(page);
    const still = await frameSeries(page, row, 'brush-still', 3, 380, [0, 2]);
    assert.equal(new Set(still.map(frame => frame.hash)).size, 1, 'Still brush composition continued drawing');
  });

  await sample(browser, 'reduced-motion', async (page, row) => {
    row.response = await go(page, '/');
    await activeScene(page, 'winter', 'still');
    await painted(page);
    await hint(page).waitFor();
    row.before = { cue: await cue(page), art: await pixels(page) };
    await capture(page, row, 'static-start');
    await pause(24500);
    row.after = { cue: await cue(page), art: await pixels(page) };
    await capture(page, row, 'static-end');
    assert.deepEqual(row.after.cue.animation, []);
    assert.equal(row.after.cue.offset, row.before.cue.offset);
    assert.equal(row.after.art.hash, row.before.art.hash);
    await settings(page);
    await dialog(page).getByText(/Your device requests reduced motion/).waitFor();
    assert.equal(await dialog(page).getByRole('button', { name: seasons.winter[1] }).count(), 0);
    await done(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await activeScene(page, 'winter');
    await painted(page);
    await settings(page);
    await dialog(page).getByRole('button', { name: seasons.winter[1] }).click();
    await painted(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await activeScene(page, 'winter', 'still');
    await painted(page);
    const frames = await frameSeries(page, row, 'live-reduced-motion', 3, 350);
    assert.equal(new Set(frames.map(frame => frame.hash)).size, 1);
  }, { reducedMotion: 'reduce' });

  await sample(browser, 'preferences', async (page, row, context) => {
    await go(page, '/');
    await activeScene(page, 'winter');
    await theme(page, 'Terminal', 'terminal');
    await settings(page, 'keyboard');
    await dialog(page).getByRole('radio', { name: 'Southern Hemisphere' }).check();
    await dialog(page).getByText(/^Summer · /).waitFor();
    await done(page);
    await activeScene(page, 'summer');
    await painted(page);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await activeScene(page, 'summer');
    await painted(page);
    row.afterReload = await pixels(page);
    const second = await context.newPage();
    await second.clock.setFixedTime(new Date(winter));
    await go(second, guide);
    await activeScene(second, 'summer');
    await settings(page);
    await dialog(page).getByRole('radio', { name: 'Still', exact: true }).check();
    await done(page);
    await activeScene(page, 'summer', 'still');
    await activeScene(second, 'summer', 'still');
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'terminal');
    await painted(page);
    const still = await frameSeries(page, row, 'still', 3, 400, [0, 2]);
    assert.equal(new Set(still.map(frame => frame.hash)).size, 1);
    await settings(page);
    await dialog(page).getByRole('radio', { name: 'Off', exact: true }).check();
    await done(page);
    await page.locator(scene).waitFor({ state: 'detached' });
    await second.locator(scene).waitFor({ state: 'detached' });
    await second.reload({ waitUntil: 'domcontentloaded' });
    await settings(second);
    assert.ok(await dialog(second).getByRole('radio', { name: 'Off', exact: true }).isChecked());
    await done(second);
    assert.equal(await second.locator(scene).count(), 0);
    row.bothOff = true;
  });

  await sample(browser, 'calendar-open-tab', async (page, row) => {
    await page.clock.install({ time: new Date('2026-03-01T05:59:40Z') });
    await go(page, '/');
    await activeScene(page, 'winter');
    row.beforeLocalMidnight = await viewport(page);
    await page.clock.fastForward(21000);
    await activeScene(page, 'spring');
    row.afterLocalMidnight = await viewport(page);
  }, { date: null });

  await sample(browser, 'invalid-storage', async (page, row) => {
    await page.addInitScript(() => {
      localStorage.setItem('pcv:seasonal:mode', '{"invalid":true}');
      localStorage.setItem('pcv:seasonal:hemisphere', 'unknown');
      localStorage.setItem('pcv:seasonal:hint-dismissed', 'bogus');
    });
    await go(page, '/');
    await activeScene(page, 'winter');
    await hint(page).waitFor();
    await settings(page);
    assert.ok(await dialog(page).getByRole('radio', { name: 'Northern Hemisphere' }).isChecked());
    assert.ok(await dialog(page).getByRole('radio', { name: 'Animated' }).isChecked());
    row.invalidFallback = true;
  });

  await sample(browser, 'unavailable-storage-write', async (page, row) => {
    await page.addInitScript(() => {
      const realSet = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key.startsWith('pcv:seasonal:')) throw new DOMException('Storage blocked by observation fixture', 'QuotaExceededError');
        return realSet.call(this, key, value);
      };
    });
    await go(page, '/');
    await activeScene(page, 'winter');
    await settings(page);
    await dialog(page).getByRole('radio', { name: 'Off', exact: true }).check();
    await done(page);
    await page.locator(scene).waitFor({ state: 'detached' });
    assert.equal(await page.evaluate(() => localStorage.getItem('pcv:seasonal:mode')), null);
    await settings(page);
    assert.ok(await dialog(page).getByRole('radio', { name: 'Off', exact: true }).isChecked());
    row.inMemoryFallback = true;
  });

  await sample(browser, 'unavailable-canvas', async (page, row) => {
    await page.addInitScript(() => {
      const realContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        if (type === '2d' && this.hasAttribute('data-season')) return null;
        return realContext.call(this, type, ...args);
      };
    });
    await go(page, '/');
    await activeScene(page, 'winter');
    await settings(page);
    await dialog(page).getByRole('button', { name: seasons.winter[1] }).click();
    await dialog(page).waitFor({ state: 'hidden' });
    await page.getByRole('button', { name: 'Languages', exact: true }).click();
    assert.deepEqual(row.pageErrors, []);
  });

  await sample(browser, 'embed', async (page, row, context) => {
    await go(page, '/languages/java?embed=1');
    await pause(500);
    assert.equal(await page.locator(scene).count(), 0);
    assert.equal(await hint(page).count(), 0);
    await capture(page, row, 'compact-java');
    await go(page, '/');
    await activeScene(page, 'winter');
    await hint(page).waitFor();
    const host = await context.newPage();
    await go(host, '/');
    row.frames = [];
    for (const path of ['/languages/java', python]) {
      await host.evaluate(url => {
        document.querySelector('iframe[data-observation]')?.remove();
        const frame = document.createElement('iframe');
        frame.dataset.observation = 'true';
        frame.src = url;
        frame.title = 'Observation fixture';
        frame.style.cssText = 'position:fixed;inset:15px;width:95vw;height:93vh;z-index:10000;background:white';
        document.body.appendChild(frame);
      }, path);
      const frame = host.frameLocator('iframe[data-observation]');
      await frame.locator('main').first().waitFor();
      await pause(750);
      const receipt = await frame.locator('html').evaluate(el => ({ url: location.href, framed: self !== top,
        season: el.querySelectorAll('canvas[data-season]').length,
        hint: el.querySelectorAll('[aria-label="Dismiss Seasonal view hint"]').length }));
      row.frames.push(receipt);
      assert.ok(receipt.framed);
      assert.equal(receipt.season, 0);
      assert.equal(receipt.hint, 0);
      await capture(host, row, path.includes('python') ? 'framed-python' : 'framed-java');
    }
    await page.evaluate(() => history.pushState(null, '', '?embed=1'));
    await page.locator(scene).waitFor({ state: 'detached' });
    assert.equal(await hint(page).count(), 0);
    await page.goBack();
    await activeScene(page, 'winter');
    await page.goForward();
    await page.locator(scene).waitFor({ state: 'detached' });
  });

  for (const [id, width, direction] of [
    ['layout-320', 320, 'ltr'], ['layout-599', 599, 'ltr'], ['layout-600', 600, 'ltr'],
    ['layout-601', 601, 'ltr'], ['layout-899', 899, 'ltr'], ['layout-900', 900, 'ltr'],
    ['layout-901', 901, 'ltr'], ['layout-wide', 1440, 'ltr'], ['layout-rtl', 1440, 'rtl'],
  ]) {
    await sample(browser, id, async (page, row, context) => {
      if (direction === 'rtl') await context.addInitScript(() => {
        const apply = () => { document.documentElement.dir = 'rtl'; };
        if (document.documentElement) apply(); else document.addEventListener('DOMContentLoaded', apply, { once: true });
      });
      row.layouts = {};
      for (const [name, path] of [['landing', '/'], ['guide', guide], ['lesson', python]]) {
        const entry = row.layouts[name] = {};
        entry.response = await go(page, path);
        await activeScene(page, 'winter', 'still');
        await settledFrames(page, scene);
        entry.viewport = await viewport(page);
        entry.geometry = await layout(page);
        assert.equal(entry.viewport.width, width);
        assert.equal(entry.viewport.direction, direction);
        assert.equal(entry.viewport.md, width >= 900);
        entry.cue = await cue(page).catch(() => null);
        entry.paint = await pixels(page);
        await capture(page, row, name);
        if (baseline) {
          await go(page, path, baseline);
          entry.baseline = { viewport: await viewport(page), geometry: await layout(page) };
          for (const [target, rect] of Object.entries(entry.geometry)) {
            if (!rect || !entry.baseline.geometry[target]) continue;
            for (const edge of ['left', 'right', 'top', 'bottom']) {
              assert.ok(Math.abs(rect[edge] - entry.baseline.geometry[target][edge]) <= 1, `${name} ${target} ${edge} moved`);
            }
          }
          assert.ok(entry.viewport.overflow <= entry.baseline.viewport.overflow + 1);
          await go(page, path);
        }
        if (name !== 'lesson' || width > 1000 || direction === 'rtl') {
          await settings(page);
          entry.settings = await dialogGeometry(page);
          await capture(page, row, `${name}-dialog`);
          await done(page);
        }
      }
      const advance = forLoopAdvance(page);
      await forLoop(page).getByText('Create List:', { exact: true }).waitFor();
      await tabTo(page, advance);
      row.lessonFocus = await focus(page);
      assert.equal(row.lessonFocus.visible, true);
      assert.ok(row.lessonFocus.hits[0], 'Lesson step button is occluded');
      await page.keyboard.press('Enter');
      const second = forLoop(page).getByText('Start For Loop:', { exact: true });
      await second.waitFor();
      row.lessonStep = await second.textContent();
      assert.equal(await forLoop(page).getByText('Create List:', { exact: true }).count(), 0);
      row.postScrollPaint = await pixels(page);
      await capture(page, row, 'lesson-after-step');
      if (width < 900) {
        await page.getByRole('button', { name: 'Open navigation menu', exact: true }).click();
        const input = page.getByRole('textbox', { name: 'Search concepts' });
        await input.fill('loop');
        assert.equal(await input.inputValue(), 'loop');
        await capture(page, row, 'mobile-drawer');
      }
    }, { view: { width, height: 900 }, reducedMotion: 'reduce' });
  }

  await sample(browser, 'pointer-and-selection', async (page, row) => {
    await go(page, '/');
    await activeScene(page, 'winter');
    await painted(page);
    const filter = page.getByRole('button', { name: 'Languages', exact: true });
    row.filterHits = await focusHit(filter);
    await filter.click();
    await page.getByRole('region', { name: 'Learning paths' }).waitFor({ state: 'hidden' });
    await go(page, python);
    await activeScene(page, 'winter');
    const code = forLoopCode(page);
    await code.scrollIntoViewIfNeeded();
    const source = await code.evaluate(pre => {
      const walker = document.createTreeWalker(pre, NodeFilter.SHOW_TEXT);
      for (let text = walker.nextNode(); text; text = walker.nextNode()) {
        if (!text.textContent.startsWith('fruits = [')) continue;
        const range = document.createRange();
        range.setStart(text, 0);
        range.setEnd(text, 'fruits = ['.length);
        return { source: text.textContent, bounds: range.getBoundingClientRect().toJSON(),
          horizontalScroll: pre.scrollLeft, userSelect: getComputedStyle(text.parentElement).userSelect };
      }
      return null;
    });
    assert.ok(source, 'The first real Python code line was not rendered in the For Loop workbench');
    assert.equal(source.source, 'fruits = ["apple", "banana", "cherry"]');
    const { bounds } = source;
    assert.ok(bounds.width > 30 && bounds.height > 0 && source.userSelect !== 'none', 'Python source text is not selectable');
    const before = await page.evaluate(() => getSelection()?.toString());
    const y = bounds.y + bounds.height / 2;
    await page.mouse.move(bounds.x + 1, y);
    await page.mouse.down();
    await page.mouse.move(bounds.right - 1, y, { steps: 10 });
    await page.mouse.up();
    row.text = { before, source, after: await code.evaluate(pre => {
      const selection = getSelection();
      return selection && { text: selection.toString(), spansSource: pre.contains(selection.anchorNode) &&
        pre.contains(selection.focusNode) };
    }) };
    assert.ok(row.text.after?.spansSource && row.text.after.text.startsWith('fruits ='),
      'Real drag did not select the first Python code line in its own workbench');
    await capture(page, row, 'text-selected');
    const sidebar = page.getByRole('textbox', { name: 'Search concepts' });
    row.sidebarHits = await focusHit(sidebar);
    assert.ok(row.sidebarHits[0].hits);
    await sidebar.click();
    await page.keyboard.type('loop');
    assert.equal(await sidebar.inputValue(), 'loop');
  });

  if (selected.has('production-observation')) {
    await sample(browser, 'production-observation', async (page, row) => {
      row.response = await go(page, '/');
      row.currentDate = await viewport(page);
      const month = await page.evaluate(() => new Date().getMonth());
      const season = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer',
        'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][month];
      await activeScene(page, season);
      await painted(page);
      await hint(page).waitFor();
      row.firstVisit = { cue: await cue(page), art: await pixels(page) };
      await capture(page, row, 'first-visit');
      await theme(page, 'Academic', 'academic');
      await settings(page, 'keyboard');
      const action = dialog(page).getByRole('button', { name: seasons[season][1], exact: true });
      await tabTo(page, action);
      row.actionFocus = await focus(page);
      await page.keyboard.press('Enter');
      await dialog(page).waitFor({ state: 'hidden' });
      await painted(page);
      const motion = await frameSeries(page, row, 'action', 6, 240, [0, 4]);
      assert.ok(new Set(motion.map(frame => frame.hash)).size > 2);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await activeScene(page, season);
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'academic');
      assert.equal(await hint(page).count(), 0);
      row.compactResponse = await go(page, '/languages/java?embed=1');
      await page.waitForFunction(() => document.querySelector('h1,h2') && document.readyState === 'complete');
      assert.equal(await page.locator(scene).count(), 0);
      assert.equal(await hint(page).count(), 0);
      await capture(page, row, 'compact-java');
      await page.setViewportSize({ width: 320, height: 900 });
      row.lessonResponse = await go(page, python);
      await activeScene(page, season);
      const advance = forLoopAdvance(page);
      const firstStep = forLoop(page).getByText('Create List:', { exact: true });
      await firstStep.waitFor();
      row.narrowInitialStep = await firstStep.textContent();
      await tabTo(page, advance);
      const inView = state => state.visible && state.hits.every(Boolean) &&
        state.outline[0] >= -1 && state.outline[1] >= -1 &&
        state.outline[2] <= state.viewport[0] + 1 && state.outline[3] <= state.viewport[1] + 1;
      const immediate = await focus(page);
      row.narrowFocus = immediate;
      row.narrowFocusSettlement = { immediate, wheel: [] };
      assert.ok(immediate.visible && immediate.label === 'Next Step');
      assert.equal(immediate.viewport[0], 320);
      if (!inView(immediate)) await capture(page, row, 'narrow-lesson-immediate');
      for (let frame = 0; frame < 7 && !inView(row.narrowFocus); frame++) {
        await pause(100);
        row.narrowFocus = await focus(page);
      }
      row.narrowFocusSettlement.automatic = row.narrowFocus;
      for (let attempt = 0; attempt < 4 && !inView(row.narrowFocus); attempt++) {
        const state = row.narrowFocus;
        const [, top, , bottom] = state.outline;
        const [width, height] = state.viewport;
        if (top >= 0 && bottom <= height) break;
        const delta = Math.trunc(Math.max(-800, Math.min(800, (top + bottom - height) / 2)));
        await page.mouse.move(Math.min(width - 15, state.rect.x + state.rect.width / 2), height / 2);
        await page.mouse.wheel(0, delta);
        await pause(340);
        row.narrowFocus = await focus(page);
        row.narrowFocusSettlement.wheel.push({ delta, after: row.narrowFocus });
      }
      const settled = row.narrowFocus;
      row.narrowFocusSettlement.settled = settled;
      assert.equal(await advance.evaluate(element => element === document.activeElement), true);
      assert.equal(settled.label, immediate.label);
      assert.equal(settled.url, immediate.url);
      assert.equal(settled.scroll[0], immediate.scroll[0]);
      assert.equal(settled.viewport[0], 320);
      assert.ok(inView(settled), 'Narrow keyboard focus remained outside the viewport or failed hit testing.');
      await capture(page, row, 'narrow-lesson-focus');
      await page.keyboard.press('Enter');
      const secondStep = forLoop(page).getByText('Start For Loop:', { exact: true });
      await secondStep.waitFor();
      row.narrowActivatedStep = await secondStep.textContent();
      assert.equal(await firstStep.count(), 0);
      await capture(page, row, 'narrow-lesson-activated');
    }, { date: null });
  }
} finally {
  await browser.close();
}

if (process.env.BROWSER_NATIVE_ZOOM === '1') {
  const headed = await chromium.launch({ channel: 'chrome', headless: false, args: ['--window-size=1440,900'] });
  try {
    await sample(headed, 'native-zoom-200', async (page, row) => {
      const keys = (...args) => execFileSync('xdotool', ['key', '--clearmodifiers', ...args]);
      await go(page, python);
      await page.bringToFront();
      keys('ctrl+0');
      row.before = await viewport(page);
      for (let press = 0; press < 5; press++) keys('ctrl+plus');
      await page.waitForFunction(dpr => Math.abs(devicePixelRatio / dpr - 2) < .01, row.before.dpr);
      row.after = await viewport(page);
      assert.deepEqual(row.after.outer, row.before.outer);
      assert.ok(Math.abs(row.after.width * 2 - row.before.width) <= 3);
      keys('alt+f');
      await pause(400);
      const screenshot = join(output, 'native-zoom-200-browser-chrome.png');
      execFileSync('import', ['-window', 'root', screenshot]);
      row.screenshots.push(screenshot);
      keys('Escape');
      await activeScene(page, 'winter', 'still');
      await settledFrames(page, scene);
      row.nativePaint = await pixels(page);
      await capture(page, row, 'composition');
      await settings(page, 'keyboard');
      row.dialog = await dialogGeometry(page);
      await tabTo(page, dialog(page).getByRole('radio', { name: 'Northern Hemisphere' }));
      for (const label of ['dialog-focus', 'lesson-focus']) {
        if (label === 'lesson-focus') {
          await page.keyboard.press('Escape');
          await tabTo(page, forLoopAdvance(page));
        }
        const initial = await focus(page);
        const receipt = row[label] = { initial, settled: initial };
        await capture(page, row, label + '-immediate');
        const [, top, , bottom] = initial.outline;
        if (top < 0 || bottom > initial.viewport[1]) {
          const delta = top < 0 ? top - 12 : bottom - initial.viewport[1] + 12;
          const { x, y, width, height } = initial.rect;
          await page.mouse.move(x + width / 2, Math.max(20, Math.min(initial.viewport[1] - 22, y + height / 2)));
          await page.mouse.wheel(0, Math.sign(delta) * Math.min(400, Math.ceil(Math.abs(delta))));
          await pause(450);
          receipt.settled = await focus(page);
          assert.ok(receipt.settled.dialogScroll !== initial.dialogScroll || receipt.settled.scroll[1] !== initial.scroll[1]);
        }
        const settled = receipt.settled;
        assert.equal(settled.scroll[0], initial.scroll[0]);
        assert.equal(settled.label, initial.label);
        assert.equal(settled.url, initial.url);
        assert.ok(settled.visible && settled.hits.every(Boolean));
        assert.ok(settled.outline[0] >= -1 && settled.outline[1] >= -1 &&
          settled.outline[2] <= settled.viewport[0] + 1 && settled.outline[3] <= settled.viewport[1] + 1);
        await capture(page, row, label + '-settled');
      }
    }, { view: null, reducedMotion: 'reduce' });
  } finally {
    await headed.close();
  }
}

assert.ok(observations.length, 'No browser observations ran');
console.log(JSON.stringify(observations.map(({ id, status, error }) => ({ id, status, error })), null, 2));
if (observations.some(row => row.status !== 'passed')) process.exitCode = 1;
