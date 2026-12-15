import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { platform, release } from 'node:os';

const [base, output, commit, tree] = process.argv.slice(2);
const origin = new URL(base).origin;
const production = process.env.BROWSER_PRODUCTION === '1';
assert.match(origin, production ? /^https:\/\/programming-concept-visualizer\.vercel\.app$/ : /^http:\/\/127\.0\.0\.1:\d+$/);
assert.match(commit ?? '', /^[0-9a-f]{40}$/);
assert.match(tree ?? '', /^[0-9a-f]{40}$/);
assert.ok(output, 'Provide a directory for browser evidence.');
await mkdir(output, { recursive: true });
const require = createRequire(resolve(process.env.PLAYWRIGHT_PACKAGE || './package.json'));
const { chromium } = require('playwright');
const observations = [];
const build = { origin, commit, tree, production, started: new Date().toISOString(), system: `${platform()} ${release()}` };

const titles = ['Trace Python code', 'Follow a web request', 'Query and summarize data', 'Test and ship a change'];
const paths = [
  ['/languages/python?concept=variables', '/languages/python?concept=ifelse', '/languages/python?concept=forloops'],
  ['/languages/html?concept=request', '/skills/apis?concept=status', '/languages/html?concept=fetch'],
  ['/skills/databases?concept=primary-keys', '/languages/sql?concept=inner-join', '/skills/data-science?concept=summary'],
  ['/skills/software-testing?concept=user-acceptance-testing', '/skills/github?concept=git', '/skills/deploying-a-website?concept=publish'],
];
const starts = ['Start: Track a variable', 'Start: Follow a URL to a page', 'Start: Identify a primary key', 'Start: Check expected behavior'];
const region = page => page.getByRole('region', { name: 'Learning paths', exact: true });
const radio = (page, index) => region(page).getByRole('radio', { name: new RegExp(titles[index], 'i') });
const links = page => region(page).getByRole('link');

async function landing(page) {
  const response = await page.goto(origin + '/', { waitUntil: 'domcontentloaded' });
  assert.equal(response?.status(), 200);
  await region(page).waitFor({ state: 'visible' });
  await radio(page, 0).waitFor({ state: 'attached' });
  return { status: response.status(), headers: response.headers() };
}

async function selectGoal(page, index) {
  const label = (await radio(page, index).evaluateHandle(input => input.labels[0])).asElement();
  assert.ok(label, `Native goal ${titles[index]} has no associated label`);
  await label.click();
  await region(page).getByRole('link', { name: starts[index], exact: true }).waitFor({ state: 'visible' });
}

async function verifySelected(page, index) {
  assert.equal(await region(page).getByRole('radio').count(), 4);
  for (let i = 0; i < titles.length; i++) {
    const choice = radio(page, i);
    assert.equal(await choice.getAttribute('type'), 'radio');
    assert.equal(await choice.isChecked(), i === index);
  }
  assert.equal(await region(page).getByRole('link', { name: /^Start:/ }).count(), 1);
  const hrefs = await links(page).evaluateAll(nodes => nodes.map(node => node.getAttribute('href')));
  assert.deepEqual(hrefs, paths[index]);
  assert.equal(await region(page).getByRole('link', { name: starts[index], exact: true }).getAttribute('href'), paths[index][0]);
  return hrefs;
}

async function geometry(page) {
  return region(page).evaluate(section => {
    const rect = el => {
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
    };
    const cards = [...section.querySelectorAll('input[type="radio"]')].map(input => rect(input.labels[0]));
    const anchors = [...section.querySelectorAll('a[href]')].map(el => ({
      ...rect(el), href: el.getAttribute('href'), scrollWidth: el.scrollWidth, clientWidth: el.clientWidth,
    }));
    const root = document.documentElement;
    return {
      css: [innerWidth, innerHeight], outer: [outerWidth, outerHeight], dpr: devicePixelRatio,
      root: [root.clientWidth, root.scrollWidth], body: [document.body.clientWidth, document.body.scrollWidth],
      dir: getComputedStyle(section).direction, section: rect(section), cards, anchors,
    };
  });
}

function assertGeometry(layout, horizontal) {
  assert.equal(layout.cards.length, 4);
  assert.equal(layout.anchors.length, 3);
  assert.ok(layout.root[1] <= layout.root[0] + 1, 'document has horizontal overflow');
  assert.ok(layout.body[1] <= layout.root[0] + 1, 'body has horizontal overflow');
  for (const item of [...layout.cards, ...layout.anchors]) {
    assert.ok(item.left >= layout.section.left - 1 && item.right <= layout.section.right + 1, 'a goal or link extends beyond its section');
    assert.ok(item.left >= -1 && item.right <= layout.css[0] + 1 && item.width > 0 && item.height > 0, 'a goal or link extends beyond the viewport');
    if ('clientWidth' in item) assert.ok(item.scrollWidth <= item.clientWidth + 1, 'a lesson link clips its own content');
  }
  if (horizontal === undefined) return;
  if (!horizontal) {
    assert.ok(layout.anchors[0].top >= Math.max(...layout.cards.map(card => card.bottom)) - 1, 'lesson panel should follow the controls at narrow widths');
  } else if (layout.dir === 'rtl') {
    assert.ok(Math.max(...layout.anchors.map(link => link.right)) <= Math.min(...layout.cards.map(card => card.left)) + 1, 'RTL lesson panel should sit to the left of the controls');
  } else {
    assert.ok(Math.min(...layout.anchors.map(link => link.left)) >= Math.max(...layout.cards.map(card => card.right)) - 1, 'lesson panel should sit to the right of the controls');
  }
}

async function readColors(page) {
  return region(page).evaluate(section => {
    const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const rgba = value => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = value;
      context.fillRect(0, 0, 1, 1);
      return [...context.getImageData(0, 0, 1, 1).data];
    };
    const atop = (front, back) => {
      const alpha = front[3] / 255;
      return [0, 1, 2].map(index => front[index] * alpha + back[index] * (1 - alpha)).concat(255);
    };
    const luminance = color => color.slice(0, 3).map(component => component / 255)
      .map(component => component <= 0.04045 ? component / 12.92 : ((component + 0.055) / 1.055) ** 2.4)
      .reduce((total, component, index) => total + component * [0.2126, 0.7152, 0.0722][index], 0);
    const ratio = (a, b) => {
      const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
      return Number(((high + 0.05) / (low + 0.05)).toFixed(2));
    };
    function background(element) {
      const stack = [];
      for (let ancestor = element; ancestor; ancestor = ancestor.parentElement) stack.unshift(getComputedStyle(ancestor));
      return {
        plain: stack.every(style => style.backgroundImage === 'none'),
        rgb: stack.reduce((back, style) => atop(rgba(style.backgroundColor), back), [255, 255, 255, 255]),
      };
    }
    function textMetrics(element) {
      const nodes = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const results = [];
      for (let node = nodes.nextNode(); node; node = nodes.nextNode()) {
        const parent = node.parentElement;
        const text = node.textContent.trim();
        if (!text || !parent.getClientRects().length || parent.closest('svg,[aria-hidden="true"]')) continue;
        const style = getComputedStyle(parent);
        if (style.visibility !== 'visible') continue;
        const back = background(parent);
        results.push({ text, color: style.color, background: back.rgb, solid: back.plain, ratio: ratio(atop(rgba(style.color), back.rgb), back.rgb) });
      }
      return results;
    }
    const targets = [
      ...[...section.querySelectorAll('input[type="radio"]')].map(input => input.labels[0]),
      ...section.querySelectorAll('a[href]'),
    ];
    const active = document.activeElement;
    const label = active instanceof HTMLInputElement ? active.labels[0] : null;
    const markerElement = label?.querySelector('.goal-face') ?? label ?? active?.closest('a');
    const markerStyle = markerElement ? getComputedStyle(markerElement) : null;
    const markerBackground = markerElement ? background(markerElement.parentElement) : null;
    const outline = markerStyle && markerStyle.outlineStyle !== 'none' && parseFloat(markerStyle.outlineWidth) >= 1
      ? { width: markerStyle.outlineWidth, color: markerStyle.outlineColor, ratio: ratio(atop(rgba(markerStyle.outlineColor), markerBackground.rgb), markerBackground.rgb) }
      : null;
    return {
      theme: document.documentElement.getAttribute('data-theme'),
      bitmapMethod: 'Computed foreground and composited solid CSS background colors rendered to sRGB.',
      text: targets.flatMap(textMetrics),
      focus: Boolean(active?.matches(':focus-visible')),
      marker: outline, boxShadow: markerStyle?.boxShadow ?? null,
    };
  });
}

async function theme(page, label) {
  const settings = page.getByRole('button', { name: 'Settings', exact: true });
  await settings.click();
  await page.getByRole('menuitem', { name: label, exact: true }).click();
  await page.getByRole('menu').waitFor({ state: 'hidden' });
  await page.locator('.MuiPopover-root').waitFor({ state: 'detached' });
  await page.waitForFunction(value => document.documentElement.getAttribute('data-theme') === value, label === 'Dark' ? 'dark' : 'corporate');
}

async function assertFocus(locator) {
  assert.ok(await locator.evaluate(el => document.activeElement === el && el.matches(':focus-visible')));
}

async function go(page, link, path, title) {
  await Promise.all([
    page.waitForURL(origin + path, { waitUntil: 'domcontentloaded' }),
    link.press('Enter'),
  ]);
  await page.getByRole('heading', { name: title, exact: true }).waitFor({ state: 'visible' });
  return page.url();
}

async function journey(page, row) {
  row.defaultLinks = await verifySelected(page, 0);
  await radio(page, 0).focus();
  await radio(page, 0).press('ArrowRight');
  await assertFocus(radio(page, 1));
  row.arrowLinks = await verifySelected(page, 1);

  await radio(page, 2).focus();
  await radio(page, 2).press('Space');
  row.spaceLinks = await verifySelected(page, 2);
  await radio(page, 2).press('ArrowLeft');
  await assertFocus(radio(page, 1));
  const primary = region(page).getByRole('link', { name: starts[1], exact: true });
  await radio(page, 1).press('Tab');
  await assertFocus(primary);
  const nextLink = links(page).nth(1);
  await primary.press('Tab');
  await assertFocus(nextLink);
  await nextLink.press('Shift+Tab');
  await assertFocus(primary);
  row.tabOrder = await links(page).evaluateAll(nodes => nodes.map(node => node.getAttribute('href')));

  const search = page.getByRole('textbox', { name: 'Search topics and concepts' });
  await search.fill('recursion');
  await region(page).waitFor({ state: 'hidden' });
  await page.getByText('in Python', { exact: true }).waitFor({ state: 'visible' });
  await page.getByRole('button', { name: 'Clear search' }).click();
  await region(page).waitFor({ state: 'visible' });
  row.afterSearch = await verifySelected(page, 1);
  await page.getByRole('button', { name: 'Languages', exact: true }).click();
  await region(page).waitFor({ state: 'hidden' });
  await page.getByRole('button', { name: 'All topics', exact: true }).click();
  await region(page).waitFor({ state: 'visible' });
  row.afterFilter = await verifySelected(page, 1);

  row.startDestination = await go(page, primary, paths[1][0], 'URLs, HTTP and Rendering');
  await page.goBack({ waitUntil: 'domcontentloaded' });
  await region(page).waitFor({ state: 'visible' });
  assert.equal(new URL(page.url()).pathname, '/');
  await selectGoal(page, 1);
  row.followupDestination = await go(page, links(page).nth(2), paths[1][2], 'Fetch, JSON and Errors');
  await page.goBack({ waitUntil: 'domcontentloaded' });
  await region(page).waitFor({ state: 'visible' });
  row.returnUrl = page.url();
}

async function sample(browser, id, viewport, test) {
  const page = await browser.newPage({ viewport, colorScheme: 'light' });
  const row = { id, viewport, status: 'failed', errors: [] };
  observations.push(row);
  page.on('pageerror', error => row.errors.push(error.message));
  try {
    row.response = await landing(page);
    await test(page, row);
    row.status = 'passed';
  } catch (error) {
    row.error = error.stack;
    await page.screenshot({ path: join(output, `${id}-failure.png`), animations: 'disabled' }).catch(() => {});
  } finally {
    await page.close();
    await writeFile(join(output, 'landing-observations.json'), JSON.stringify({ ...build, observations }, null, 2));
  }
}

const browser = await chromium.launch({ channel: 'chrome' });
build.chrome = browser.version();
try {
  await sample(browser, production ? 'production-learner-journey' : 'desktop-learner-journey', { width: 1440, height: 900 }, journey);
  if (!production) {
    for (const width of [320, 899, 901, 1440]) {
      await sample(browser, `geometry-${width}`, { width, height: 900 }, async (page, row) => {
        await selectGoal(page, 3);
        row.links = await verifySelected(page, 3);
        row.geometry = await geometry(page);
        assert.equal(row.geometry.css[0], width, 'fixture did not use the requested CSS viewport');
        assertGeometry(row.geometry, width >= 900);
        await region(page).screenshot({ path: join(output, `landing-${width}.png`) });
      });
    }
    await sample(browser, 'geometry-rtl', { width: 1440, height: 900 }, async (page, row) => {
      await selectGoal(page, 2);
      await page.locator('html').evaluate(el => { el.dir = 'rtl'; });
      row.geometry = await geometry(page);
      assert.equal(row.geometry.dir, 'rtl');
      assertGeometry(row.geometry, true);
      await region(page).screenshot({ path: join(output, 'landing-rtl.png') });
    });
    for (const label of ['Light', 'Dark']) {
      await sample(browser, `contrast-${label.toLowerCase()}`, { width: 1440, height: 900 }, async (page, row) => {
        await theme(page, label);
        await radio(page, 0).focus();
        await radio(page, 0).press('ArrowRight');
        await assertFocus(radio(page, 1));
        row.goalFocus = await readColors(page);
        await radio(page, 1).press('Tab');
        await assertFocus(region(page).getByRole('link', { name: starts[1], exact: true }));
        row.startFocus = await readColors(page);
        for (const measured of [row.goalFocus, row.startFocus]) {
          assert.ok(measured.text.length > 0);
          for (const text of measured.text) if (text.solid) assert.ok(text.ratio >= 4.5, `${text.text} contrast: ${text.ratio}:1`);
          assert.ok(measured.marker?.ratio >= 3 || (measured.boxShadow && measured.boxShadow !== 'none'), 'visible focus treatment required');
        }
        await region(page).screenshot({ path: join(output, `landing-${label.toLowerCase()}.png`) });
      });
    }
  }
} finally {
  await browser.close();
}

if (!production && process.env.BROWSER_NATIVE_ZOOM === '1') {
  const headed = await chromium.launch({ channel: 'chrome', headless: false, args: ['--window-size=1440,900'] });
  try {
    await sample(headed, 'native-zoom-200', null, async (page, row) => {
      await page.bringToFront();
      const ui = (...keys) => execFileSync('xdotool', ['key', '--clearmodifiers', ...keys]);
      ui('ctrl+0');
      row.baseZoom = await geometry(page);
      for (let count = 0; count < 5; count++) ui('ctrl+plus');
      await page.waitForFunction(dpr => Math.abs(devicePixelRatio / dpr - 2) < 0.01, row.baseZoom.dpr);
      row.zoom200 = await geometry(page);
      assert.deepEqual(row.zoom200.outer, row.baseZoom.outer);
      assert.ok(Math.abs(row.zoom200.css[0] * 2 - row.baseZoom.css[0]) <= 3);
      assertGeometry(row.zoom200, row.zoom200.css[0] >= 900);
      await region(page).screenshot({ path: join(output, 'landing-native-zoom-200.png') });
      ui('alt+f');
      execFileSync('import', ['-window', 'root', join(output, 'chrome-native-zoom-200.png')]);
      ui('Escape');
    });
  } finally {
    await headed.close();
  }
}

console.log(JSON.stringify(observations.map(({ id, status, error }) => ({ id, status, error })), null, 2));
if (observations.some(row => row.status !== 'passed')) process.exitCode = 1;
