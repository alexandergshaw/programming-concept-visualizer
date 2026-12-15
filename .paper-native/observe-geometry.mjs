import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const [candidateURL, baselineURL, output, candidate, candidateTree, baseline, baselineTree] = process.argv.slice(2);
assert.equal(baseline, 'add850646de9aea47f91c7aff2f8f327edbedfc7');
for (const revision of [candidate, candidateTree, baselineTree]) assert.match(revision ?? '', /^[a-f0-9]{40}$/);
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_PACKAGE ?? 'package.json'))('playwright');
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const report = { schemaVersion: 1, candidate, candidateTree, baseline, baselineTree, chrome: browser.version(), records: {}, comparisons: [], failures: [] };

async function capture(locator, name) {
  const file = `${name}.png`;
  const bytes = await locator.screenshot({ path: resolve(output, file), timeout: 10000 });
  return { file, hash: createHash('sha256').update(bytes).digest('hex') };
}

async function session(origin, theme, viewport, rtl, operation) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  await context.addCookies([{ name: 'pcv_theme', value: theme, url: origin }]);
  await context.addInitScript(({ theme, rtl }) => {
    localStorage.setItem('pcv:theme', theme);
    localStorage.setItem('pcv:seasonal:mode', 'off');
    if (rtl) document.addEventListener('DOMContentLoaded', () => { document.documentElement.dir = 'rtl'; }, { once: true });
  }, { theme, rtl });
  try { return await operation(await context.newPage()); }
  finally { await context.close(); }
}

async function open(page, origin, path, theme) {
  const response = await page.goto(new URL(path, origin).href, { waitUntil: 'domcontentloaded' });
  assert.equal(response.status(), 200);
  await page.waitForFunction(theme => document.documentElement.dataset.theme === theme, theme);
  await page.evaluate(async () => { await document.fonts.ready; await new Promise(requestAnimationFrame); });
}

async function settingsPage(page, origin, theme, tag) {
  await open(page, origin, '/', theme);
  await page.getByRole('button', { name: 'Settings', exact: true }).first().click();
  const menu = page.getByRole('menu');
  await menu.waitFor();
  const read = async (owner, dialog) => owner.evaluate((node, dialog) => {
    const paper = node.closest(dialog ? '.MuiDialog-paper' : '.MuiPopover-paper');
    if (!paper) throw Error('Missing owning MUI paper');
    const box = el => el ? el.getBoundingClientRect().toJSON() : null;
    const paperBox = box(paper);
    const direction = getComputedStyle(node).direction;
    const signedStart = rect => direction === 'rtl' ? paperBox.right - rect.right : rect.left - paperBox.left;
    const signedEnd = rect => direction === 'rtl' ? rect.left - paperBox.left : paperBox.right - rect.right;
    const inset = el => el ? { box: box(el), start: signedStart(box(el)), end: signedEnd(box(el)) } : null;
    const rows = [...node.querySelectorAll(dialog ? '.MuiFormControlLabel-root' : '[role=menuitem], [role=menuitemradio]')].map(row => {
      const label = row.querySelector('.MuiFormControlLabel-label, .MuiListItemText-primary');
      const control = row.querySelector('.MuiRadio-root, .MuiListItemIcon-root');
      const glyph = control?.querySelector('svg');
      if (!label || !control) throw Error('Missing real MUI label/control columns');
      const range = document.createRange();
      range.selectNodeContents(label);
      const before = [...range.getClientRects()].map(rect => rect.toJSON()).filter(rect => rect.width > 0);
      const marker = document.createElement('span');
      marker.style.cssText = 'display:inline-block;width:0;height:0;padding:0;margin:0;border:0;vertical-align:baseline;';
      label.append(marker);
      const baseline = marker.getBoundingClientRect().top;
      marker.remove();
      const css = getComputedStyle(label);
      const font = { family: css.fontFamily, size: css.fontSize, line: css.lineHeight, weight: css.fontWeight };
      const controlBox = box(control);
      return { name: label.textContent.trim(), row: inset(row), label: inset(label), control: inset(control), glyph: inset(glyph),
        selected: row.getAttribute('aria-current') === 'true' || row.querySelector('input')?.checked || false,
        group: row.closest('[role=radiogroup]')?.getAttribute('aria-labelledby') ?? 'menu',
        font, text: before, baseline, center: (controlBox.top + controlBox.bottom) / 2,
        baselineOffset: baseline - (controlBox.top + controlBox.bottom) / 2, paperScroll: [paper.scrollLeft, paper.scrollTop] };
    });
    const headers = [...node.querySelectorAll(dialog ? '.MuiDialogTitle-root, .MuiDialogContent-root > p, .MuiFormLabel-root' : '.MuiListSubheader-root')]
      .map(el => ({ name: el.textContent.trim(), ...inset(el) }));
    return { paper: paperBox, direction, viewport: [innerWidth, innerHeight], dpr: devicePixelRatio, windowScroll: [scrollX, scrollY],
      pageOverflow: document.documentElement.scrollWidth - innerWidth, rows, headers };
  }, dialog);
  const result = { menu: await read(menu, false), menuImage: await capture(menu, `${tag}-menu`) };
  await menu.getByRole('menuitem', { name: 'Seasonal view', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Seasonal view' });
  await dialog.waitFor();
  result.dialog = await read(dialog, true);
  result.dialogImage = await capture(dialog, `${tag}-dialog`);
  return result;
}

async function chartPage(page, origin, theme, tag) {
  await page.addInitScript(() => {
    const history = new WeakMap();
    const fill = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (...args) {
      const entries = history.get(this.canvas) ?? [];
      entries.push({ text: String(args[0]), x: args[1], y: args[2], font: this.font });
      if (entries.length > 4000) entries.splice(0, 1000);
      history.set(this.canvas, entries);
      return Reflect.apply(fill, this, args);
    };
    window.__pairedChartDraws = canvas => history.get(canvas) ?? [];
    window.__pairedChart = canvas => {
      const key = Object.getOwnPropertyNames(canvas).find(name => name.startsWith('__reactFiber$'));
      for (let owner = canvas[key]; owner; owner = owner.return) {
        for (let hook = owner.memoizedState; hook; hook = hook.next) {
          const chart = hook.memoizedState?.current;
          if (chart?.canvas === canvas && chart?.scales && chart?.getDatasetMeta) return chart;
        }
      }
      return null;
    };
    const pointers = new WeakMap();
    window.addEventListener('mousemove', event => {
      if (event.target instanceof HTMLCanvasElement) pointers.set(event.target, {
        trusted: event.isTrusted, coordinates: [event.clientX, event.clientY],
      });
    }, true);
    window.__pairedChartPointer = canvas => pointers.get(canvas) ?? null;
  });
  await open(page, origin, '/skills/programming-basics?concept=big-o-notation', theme);
  const canvas = page.locator('canvas:not([data-season])').first();
  await canvas.scrollIntoViewIfNeeded();
  const element = await canvas.elementHandle();
  await page.waitForFunction(canvas => Boolean(window.__pairedChart(canvas)?.chartArea) && window.__pairedChartDraws(canvas).length > 4, element);
  const chart = await canvas.evaluate(canvas => {
    const instance = window.__pairedChart(canvas);
    const { left, right, top, bottom } = instance.chartArea;
    const scaleInfo = Object.fromEntries(Object.entries(instance.scales).map(([key, scale]) => [key, {
      min: scale.min, max: scale.max, reverse: Boolean(scale.options.reverse),
      ticks: scale.ticks.map(({ value, label }) => ({ value, label, pixel: scale.getPixelForValue(value) })),
    }]));
    const datasets = instance.data.datasets.map((dataset, index) => ({ label: dataset.label, source: dataset.data,
      points: instance.getDatasetMeta(index).data.map(point => {
        const { x, y, skip } = point.getProps(['x', 'y', 'skip'], true);
        return { x, y, skip: Boolean(skip), nx: (x - left) / (right - left), ny: (y - top) / (bottom - top) };
      }) }));
    const datasetIndex = datasets.findIndex(dataset => dataset.label === 'n²');
    const index = instance.data.labels.findIndex(label => Number(label) === 500);
    const target = datasets[datasetIndex]?.points[index];
    const witness = target && !target.skip ? {
      ...target, datasetIndex, index, sourceLabel: instance.data.labels[index], sourceValue: datasets[datasetIndex].source[index],
    } : null;
    if (!witness) throw Error('No visible in-plot data point for native pointer tooltip');
    if (Number(witness.sourceValue) !== 250000) throw Error('The pinned chart source point n²(500) is no longer 250,000');
    const rect = canvas.getBoundingClientRect();
    return { rect: rect.toJSON(), frame: canvas.parentElement.getBoundingClientRect().toJSON(), width: instance.width, height: instance.height,
      area: { left, right, top, bottom }, scaleInfo, datasets, witness, scroll: [scrollX, scrollY],
      direction: getComputedStyle(canvas).direction, drawCalls: window.__pairedChartDraws(canvas).slice(-160) };
  });
  const still = await capture(canvas, `${tag}-axes`);
  // The element screenshot may scroll after the initial measurement, and chart
  // layout can settle again after fonts resolve. Refresh viewport coordinates
  // immediately before a real pointer move to the same source point.
  const pointer = await canvas.evaluate((canvas, witness) => {
    const instance = window.__pairedChart(canvas);
    const point = instance.getDatasetMeta(witness.datasetIndex).data[witness.index];
    const rect = canvas.getBoundingClientRect();
    const x = rect.left + point.x * rect.width / instance.width;
    const y = rect.top + point.y * rect.height / instance.height;
    return { x, y, scroll: [scrollX, scrollY], rect: rect.toJSON(), hit: document.elementFromPoint(x, y) === canvas };
  }, chart.witness);
  assert.ok(pointer.hit, `The same chart point must receive an actual pointer hit at ${JSON.stringify(pointer)}`);
  await page.mouse.move(pointer.x, pointer.y, { steps: 4 });
  const hover = { canvas: element, target: chart.witness };
  await page.waitForFunction(({ canvas, target }) => {
    const tip = window.__pairedChart(canvas)?.tooltip;
    return window.__pairedChartPointer(canvas)?.trusted && tip?.opacity > .9 &&
      tip.dataPoints.some(point => point.datasetIndex === target.datasetIndex && point.dataIndex === target.index);
  }, hover, { timeout: 6000 });
  const tooltip = await canvas.evaluate(canvas => {
    const state = window.__pairedChart(canvas).tooltip;
    return { title: state.title, body: state.body, opacity: state.opacity, pointer: window.__pairedChartPointer(canvas),
      data: state.dataPoints.map(({ datasetIndex, dataIndex, label, parsed, formattedValue }) => ({ datasetIndex, dataIndex, label, parsed, formattedValue })),
      drawCalls: window.__pairedChartDraws(canvas).slice(-30) };
  });
  assert.ok(tooltip.data.length && tooltip.body.length && tooltip.opacity > .9);
  const hovered = await capture(canvas, `${tag}-tooltip`);
  assert.notEqual(still.hash, hovered.hash, 'The real mouse hover did not change the chart raster');
  return { ...chart, still, tooltip, hovered, pointer };
}

function measure(label, a, b) {
  const delta = Math.abs(a - b);
  report.comparisons.push({ label, a, b, delta, cap: 1 });
  if (!Number.isFinite(delta) || delta > 1) report.failures.push(`${label}: ${a} versus ${b}`);
}

function compareControl(a, b, tag) {
  for (const key of ['menu', 'dialog']) {
    const first = a[key], second = b[key];
    assert.equal(first.direction, second.direction);
    assert.deepEqual(first.viewport, second.viewport);
    for (const entry of second.headers) {
      const peer = first.headers.find(header => header.name === entry.name);
      if (peer) measure(`${tag}.${key}.heading.${entry.name}`, peer.start, entry.start);
    }
    for (const row of second.rows) {
      const peer = first.rows.find(x => x.name === row.name);
      if (peer) {
        for (const item of ['row', 'label', 'control']) measure(`${tag}.${key}.${row.name}.${item}`, peer[item].start, row[item].start);
        if (row.glyph && peer.glyph) measure(`${tag}.${key}.${row.name}.glyph`, peer.glyph.start, row.glyph.start);
      }
      const like = second.rows.filter(x => x.name !== row.name && x.group === row.group &&
        x.font.family === row.font.family && x.font.size === row.font.size && x.font.weight === row.font.weight && x.text.length === 1);
      if (row.text.length === 1 && like.length) measure(`${tag}.${key}.${row.name}.likeBaseline`, like[0].baselineOffset, row.baselineOffset);
      if (key === 'menu' && row.selected && row.glyph) {
        const checked = first.rows.find(x => x.selected && x.glyph);
        if (checked) measure(`${tag}.${key}.${row.name}.selectedCheck`, checked.glyph.start, row.glyph.start);
      }
      for (const text of row.text) {
        if (text.width > 0 && (text.left < second.paper.left - 1 || text.right > second.paper.right + 1)) report.failures.push(`${tag}.${key}.${row.name} wraps outside owning paper`);
      }
    }
  }
}

function compareChart(a, b, tag) {
  assert.deepEqual(a.datasets.map(({ label, source }) => ({ label, source })), b.datasets.map(({ label, source }) => ({ label, source })));
  assert.deepEqual(a.tooltip.data, b.tooltip.data);
  for (const [axis, scale] of Object.entries(a.scaleInfo)) {
    const current = b.scaleInfo[axis];
    assert.deepEqual([scale.min, scale.max, scale.reverse], [current.min, current.max, current.reverse]);
    for (const value of [scale, current]) {
      const pixels = value.ticks.map(tick => tick.pixel);
      const steps = pixels.slice(1).map((pixel, index) => Math.sign(pixel - pixels[index]));
      assert.ok(steps.length && steps.find(step => step !== 0) && steps.every(step => step === steps[0]));
    }
  }
  b.datasets.forEach((dataset, j) => dataset.points.forEach((point, i) => {
    const original = a.datasets[j].points[i];
    assert.equal(point.skip, original.skip);
    if (point.skip) return;
    const width = b.area.right - b.area.left, height = b.area.bottom - b.area.top;
    measure(`${tag}.dataset${j}.point${i}.x`, original.nx * width, point.nx * width);
    measure(`${tag}.dataset${j}.point${i}.y`, original.ny * height, point.ny * height);
  }));
}

async function collect(tag, operation) {
  try { return await operation(); }
  catch (error) { report.failures.push(`${tag}: ${error.stack ?? error}`); return null; }
}

try {
  for (const [width, rtl] of [[1440, false], [320, false], [1440, true]]) {
    const viewport = { width, height: 900 };
    const id = `${width}-${rtl ? 'rtl' : 'ltr'}`;
    const control = {};
    report.records[id] = control;
    for (const [tag, origin, theme] of [['base-light', baselineURL, 'corporate'], ['base-academic', baselineURL, 'academic'],
      ['calligraphy', candidateURL, 'calligraphy'], ['parchment', candidateURL, 'parchment']]) {
      control[tag] = await collect(`${id}.${tag}`, () => session(origin, theme, viewport, rtl,
        page => settingsPage(page, origin, theme, `${id}-${tag}`)));
    }
    for (const tag of ['calligraphy', 'parchment']) for (const base of ['base-light', 'base-academic']) {
      if (control[base] && control[tag]) await collect(`${id}.${tag}.${base}`, () => compareControl(control[base], control[tag], `${id}.${tag}.${base}`));
    }
  }
  const charts = report.records.chart = {};
  for (const [tag, origin, theme] of [['base-light', baselineURL, 'corporate'], ['base-academic', baselineURL, 'academic'],
    ['calligraphy', candidateURL, 'calligraphy'], ['parchment', candidateURL, 'parchment']]) {
    charts[tag] = await collect(`chart.${tag}`, () => session(origin, theme, { width: 1440, height: 900 }, false,
      page => chartPage(page, origin, theme, `chart-${tag}`)));
  }
  for (const tag of ['calligraphy', 'parchment']) for (const base of ['base-light', 'base-academic']) {
    if (charts[base] && charts[tag]) await collect(`chart.${tag}.${base}`, () => compareChart(charts[base], charts[tag], `chart.${tag}.${base}`));
  }
} finally {
  await browser.close();
  await writeFile(resolve(output, 'paired-geometry.json'), JSON.stringify(report, null, 2));
}
if (report.failures.length) {
  console.error(report.failures.join('\n'));
  process.exitCode = 1;
}
