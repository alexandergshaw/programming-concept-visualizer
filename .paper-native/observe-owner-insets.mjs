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
const report = { schemaVersion: 1, candidate, candidateTree, baseline, baselineTree, chrome: browser.version(), layouts: {}, code: {}, comparisons: [], failures: [] };
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const spacing = '*:not(pre):not(pre *) { line-height:1.5 !important; letter-spacing:.12em !important; word-spacing:.16em !important; } p { margin-block-end:2em !important; }';
const targets = [['base-light', baselineURL, 'corporate'], ['base-academic', baselineURL, 'academic'],
  ['calligraphy', candidateURL, 'calligraphy'], ['parchment', candidateURL, 'parchment']];

async function matchedPage(origin, theme, variant, path, action) {
  const context = await browser.newContext({ viewport: { width: variant.width, height: 900 }, reducedMotion: 'reduce' });
  await context.addCookies([{ name: 'pcv_theme', value: theme, url: origin }]);
  await context.addInitScript(theme => {
    localStorage.setItem('pcv:theme', theme);
    localStorage.setItem('pcv:seasonal:mode', 'off');
  }, theme);
  try {
    const page = await context.newPage();
    const response = await page.goto(new URL(path, origin).href, { waitUntil: 'domcontentloaded' });
    assert.equal(response.status(), 200);
    await page.waitForFunction(theme => document.documentElement.dataset.theme === theme, theme);
    if (variant.rtl) await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
    if (variant.spacing) await page.addStyleTag({ content: spacing });
    await page.evaluate(async () => { await document.fonts.ready; await new Promise(requestAnimationFrame); });
    return await action(page);
  } finally { await context.close(); }
}

async function lessonInsets(page) {
  const workbench = page.locator('[id="try-it:-interactive-for-loop"]').filter({ has: page.getByRole('heading', { name: 'Try It: Interactive For Loop' }) });
  await workbench.getByText('Create List:', { exact: true }).waitFor();
  const ownerGeometry = await workbench.evaluate(section => {
    const html = document.documentElement;
    const direction = getComputedStyle(html).direction;
    const shell = document.querySelector('.js-layout');
    const body = shell.querySelector('.js-page-body');
    const outer = body.querySelector('.js-content');
    const column = outer.querySelector('.js-content-inner');
    const toolbar = body.querySelector('header, .MuiAppBar-root');
    const rail = shell.querySelector('.js-sidebar');
    const code = section.querySelector('pre');
    const controls = [...section.querySelectorAll('button')];
    const action = controls.find(button => button.textContent.trim() === 'Next Step');
    const title = column.querySelector('h1, h2');
    const prose = column.querySelector('p');
    const boxes = (owner, child) => {
      if (!owner || !child) throw Error('Missing required owner or child geometry');
      const a = owner.getBoundingClientRect().toJSON(), b = child.getBoundingClientRect().toJSON();
      const rtl = direction === 'rtl';
      return { owner: a, child: b, start: rtl ? a.right - b.right : b.left - a.left,
        end: rtl ? b.left - a.left : a.right - b.right, ownerName: `${owner.tagName}.${owner.className}`,
        childName: `${child.tagName}.${child.className}`, ownerScroll: [owner.scrollLeft, owner.scrollTop] };
    };
    const line = (owner, child) => {
      const walker = document.createTreeWalker(child, NodeFilter.SHOW_TEXT);
      const textRects = [];
      let first;
      for (let text = walker.nextNode(); text; text = walker.nextNode()) {
        const firstCharacter = text.data.search(/\S/);
        if (firstCharacter < 0) continue;
        const finalCharacter = text.data.trimEnd().length;
        const range = document.createRange();
        range.setStart(text, firstCharacter);
        range.setEnd(text, firstCharacter + 1);
        const initial = range.getBoundingClientRect().toJSON();
        if (!first && initial.width > 0 && initial.height > 0) first = initial;
        range.setEnd(text, finalCharacter);
        textRects.push(...[...range.getClientRects()].map(rect => rect.toJSON()).filter(rect => rect.width > 0 && rect.height > 0));
      }
      if (!first) throw Error('Missing visible first text range');
      const center = first.top + first.height / 2;
      const firstLine = textRects.filter(rect => center >= rect.top && center <= rect.bottom);
      if (!firstLine.length) throw Error('Missing visible first-line text rects');
      const left = Math.min(...firstLine.map(rect => rect.left));
      const right = Math.max(...firstLine.map(rect => rect.right));
      const parent = owner.getBoundingClientRect().toJSON();
      const font = getComputedStyle(child);
      return { owner: parent, firstGlyph: first, firstLine, start: direction === 'rtl' ? parent.right - right : left - parent.left,
        font: font.fontFamily, fontSize: font.fontSize, wrapLines: textRects };
    };
    const row = action.parentElement;
    const inset = { toolbar: boxes(body, toolbar), column: boxes(outer, column), title: line(column, title), prose: line(column, prose),
      code: boxes(code.parentElement, code), workbench: boxes(section, code.parentElement), controls: boxes(row.parentElement, row) };
    if (rail?.getBoundingClientRect().width > 0) Object.assign(inset, { rail: boxes(shell, rail), body: boxes(shell, body) });
    return { path: location.pathname + location.search, viewport: [innerWidth, innerHeight], dpr: devicePixelRatio, direction,
      scroll: [scrollX, scrollY], document: { scroll: html.scrollWidth, client: html.clientWidth, overflow: html.scrollWidth - html.clientWidth },
      buttons: { row: row.getBoundingClientRect().toJSON(), justification: getComputedStyle(row).justifyContent,
        rects: [...row.querySelectorAll('button')].map(button => ({ name: button.textContent.trim(), ...boxes(row, button) })) },
      code: { direction: getComputedStyle(code).direction, overflow: getComputedStyle(code).overflowX,
        scroll: code.scrollWidth, client: code.clientWidth, body: code.innerText }, inset };
  });
  const action = workbench.getByRole('button', { name: 'Next Step', exact: true });
  await action.scrollIntoViewIfNeeded();
  ownerGeometry.workbenchHit = await action.evaluate(button => {
    const b = button.getBoundingClientRect();
    const viewport = { width: innerWidth, height: innerHeight };
    const points = [[.5, .5], [.2, .25], [.8, .25], [.2, .75], [.8, .75]].map(([x, y]) => ({ x: b.left + x * b.width, y: b.top + y * b.height }));
    return { viewport, physical: points.map(({ x, y }) => button.contains(document.elementFromPoint(x, y))), scroll: [scrollX, scrollY],
      bounds: b.toJSON(), width: b.width, height: b.height };
  });
  assert.ok(ownerGeometry.workbenchHit.width >= 24 && ownerGeometry.workbenchHit.height >= 24 && ownerGeometry.workbenchHit.physical.every(Boolean),
    'The actual Next Step action has a live, unobscured target after native scroll');
  return ownerGeometry;
}

function difference(tag, a, b, cap = 1) {
  const delta = Math.abs(a - b);
  report.comparisons.push({ tag, a, b, delta, cap });
  if (!Number.isFinite(delta) || delta > cap) report.failures.push(`${tag}: ${a} and ${b} differ by ${delta} (cap ${cap})`);
}

function compareLayout(a, b, tag) {
  for (const key of ['path', 'viewport', 'direction', 'scroll', 'dpr']) assert.deepEqual(a[key], b[key], `${tag}.${key}`);
  assert.deepEqual(a.code.body, b.code.body);
  assert.equal(b.code.direction, 'ltr');
  const addedOverflow = Math.max(0, b.document.overflow - a.document.overflow);
  difference(`${tag}.extraOverflow`, addedOverflow, 0);
  assert.deepEqual(Object.keys(a.inset), Object.keys(b.inset));
  for (const [part, pair] of Object.entries(b.inset)) {
    const previous = a.inset[part];
    difference(`${tag}.${part}.start`, previous.start, pair.start);
    if (typeof previous.end === 'number') difference(`${tag}.${part}.end`, previous.end, pair.end);
  }
}

async function codeGeometry(page, name) {
  const editor = page.getByPlaceholder('Type your JavaScript code here. Use console.log() to print output.');
  const editorSample = '0000 0000\n    mi|=';
  await editor.scrollIntoViewIfNeeded();
  await editor.fill(editorSample);
  await editor.press('Control+Home');
  for (let key = 0; key < 4; key++) await editor.press('ArrowRight');
  const metrics = await editor.evaluate(el => {
    const css = getComputedStyle(el);
    const editorRect = el.getBoundingClientRect().toJSON();
    const probe = document.createElement('span');
    probe.style.cssText = 'position:fixed;top:0;left:0;visibility:hidden;white-space:pre;width:max-content;';
    for (const property of ['font', 'fontFamily', 'fontSize', 'fontWeight', 'fontVariationSettings', 'fontFeatureSettings', 'fontVariantLigatures',
      'lineHeight', 'letterSpacing', 'wordSpacing', 'tabSize', 'direction']) probe.style[property] = css[property];
    document.body.append(probe);
    const advance = text => { probe.textContent = text; return probe.getBoundingClientRect().width; };
    const glyphs = Object.fromEntries([..."0O1lIiWm-=|{}'\" "].map(glyph => [glyph, advance(glyph.repeat(16)) / 16]));
    const advances = Object.values(glyphs);
    const expectedX = el.clientLeft + parseFloat(css.paddingLeft) + advance(el.value.slice(0, el.selectionStart));
    const equalColumns = [['0OlI', 'iWm1'], ['    ', '|{}-'], ['    print', '||||print']].map(([a,b]) => ({ a, b, widthA: advance(a), widthB: advance(b) }));
    probe.remove();
    return { editorRect, port: [el.clientWidth, el.clientHeight], scroll: [el.scrollLeft, el.scrollTop],
      text: el.value, selection: [el.selectionStart, el.selectionEnd], focused: document.activeElement === el, visibleFocus: el.matches(':focus-visible'),
      font: { family: css.fontFamily, size: css.fontSize, variation: css.fontVariationSettings, tabSize: css.tabSize, direction: css.direction, wrap: css.whiteSpace },
      glyphs, spread: Math.max(...advances) - Math.min(...advances), expectedX, equalColumns };
  });
  assert.equal(metrics.text, editorSample);
  assert.deepEqual(metrics.selection, [4, 4]);
  assert.ok(metrics.focused && metrics.visibleFocus);
  const file = `${name}-caret.png`, hiddenFile = `${name}-caret-hidden.png`;
  const withCaret = await editor.screenshot({ path: resolve(output, file), caret: 'initial' });
  const withoutCaret = await editor.screenshot({ path: resolve(output, hiddenFile), caret: 'hide' });
  const actual = await page.evaluate(async ({ visible, hidden, target }) => {
    const raster = async uri => {
      const image = new Image(); image.src = uri; await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
      const ctx = canvas.getContext('2d'); ctx.drawImage(image, 0, 0);
      return ctx.getImageData(0, 0, canvas.width, canvas.height);
    };
    const [a,b] = await Promise.all([raster(visible), raster(hidden)]);
    const columns = [];
    for (let x = Math.max(0, Math.floor(target) - 4); x <= Math.min(a.width - 1, Math.ceil(target) + 4); x++) {
      const ys = [];
      for (let y = 5; y < Math.min(a.height, 56); y++) {
        const offset = (y * a.width + x) * 4;
        if ([0,1,2].some(c => Math.abs(a.data[offset + c] - b.data[offset + c]) >= 20)) ys.push(y);
      }
      if (ys.length >= 7) columns.push({ x, ys });
    }
    return columns;
  }, { visible: `data:image/png;base64,${withCaret.toString('base64')}`,
    hidden: `data:image/png;base64,${withoutCaret.toString('base64')}`, target: metrics.expectedX });
  return { ...metrics, caret: { columns: actual, visual: { file, hash: hash(withCaret) }, hidden: { file: hiddenFile, hash: hash(withoutCaret) } } };
}

async function attempt(name, task) {
  try { return await task(); }
  catch (error) { report.failures.push(`${name}: ${error.stack ?? error}`); return null; }
}

try {
  for (const variant of [{ width: 320 }, { width: 899 }, { width: 900 }, { width: 901 }, { width: 1440 }, { width: 1440, rtl: true }, { width: 320, spacing: true }]) {
    const id = `${variant.width}-${variant.rtl ? 'rtl' : variant.spacing ? 'spacing' : 'ltr'}`;
    const group = report.layouts[id] = {};
    for (const [tag, origin, theme] of targets) group[tag] = await attempt(`${id}.${tag}`, () => matchedPage(origin, theme, variant,
      '/languages/python?concept=forloops', lessonInsets));
    for (const tag of ['calligraphy', 'parchment']) for (const base of ['base-light', 'base-academic']) {
      if (group[base] && group[tag]) await attempt(`${id}.${tag}.${base}`, () => compareLayout(group[base], group[tag], `${id}.${tag}.${base}`));
    }
  }
  for (const [tag, origin, theme] of targets) {
    const metrics = report.code[tag] = await attempt(`code.${tag}`, () => matchedPage(origin, theme, { width: 1440 },
      '/languages/javascript?concept=functions', page => codeGeometry(page, tag)));
    if (!metrics) continue;
    difference(`${tag}.glyphSpread`, metrics.spread, 0, .15);
    for (const { a, b, widthA, widthB } of metrics.equalColumns) difference(`${tag}.[${a}]=[${b}]`, widthA, widthB);
    if (!metrics.caret.columns.length) report.failures.push(`${tag}: native caret could not be distinguished in the raster`);
    else difference(`${tag}.nativeCaretColumn`, metrics.expectedX, metrics.caret.columns.reduce((closest, pixel) =>
      Math.abs(pixel.x - metrics.expectedX) < Math.abs(closest.x - metrics.expectedX) ? pixel : closest).x);
  }
} finally {
  await browser.close();
  await writeFile(resolve(output, 'owner-insets.json'), JSON.stringify(report, null, 2));
}
if (report.failures.length) {
  console.error(report.failures.join('\n'));
  process.exitCode = 1;
}
