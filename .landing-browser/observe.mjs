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
const selector = page => region(page).getByRole('group', { name: 'Learning goals', exact: true });
const radio = (page, index) => selector(page).getByRole('radio', { name: new RegExp(titles[index], 'i') });
const links = page => region(page).getByRole('link');

async function landing(page) {
  const response = await page.goto(origin + '/', { waitUntil: 'domcontentloaded' });
  assert.equal(response?.status(), 200);
  await region(page).waitFor({ state: 'visible' });
  await radio(page, 0).waitFor({ state: 'attached' });
  return { status: response.status(), headers: response.headers() };
}

async function goalState(page) {
  return selector(page).evaluate(group => {
    const section = group.closest('section');
    return {
      url: location.href,
      checked: [...group.querySelectorAll('input[type="radio"]:checked')].map(input => input.value),
      panelHeading: section.querySelector('h3')?.textContent ?? null,
      panelHrefs: [...section.querySelectorAll('a[href]')].map(anchor => anchor.getAttribute('href')),
      focus: document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.tagName ?? null,
    };
  });
}

async function settledGoalState(page, returnEvidence) {
  returnEvidence.shortcutAttempts = await waitForLandingEvents(page);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const afterReady = await goalState(page);
  // Record the measured state before the assertion so a mismatch survives in the failure JSON.
  returnEvidence.afterReady = afterReady;
  assert.equal(afterReady.checked.length, 1, 'history return must have one native checked goal');
  const index = titles.indexOf(afterReady.checked[0]);
  assert.ok(index >= 0, 'history restored an unrecognized goal');
  assert.deepEqual(afterReady.panelHrefs, paths[index],
    `After Back, native radio "${afterReady.checked[0]}" disagrees with the selected lesson panel "${afterReady.panelHeading}"`);
  await verifySelected(page, index);
}

async function waitForLandingEvents(page) {
  const search = page.getByRole('textbox', { name: 'Search topics and concepts', exact: true });
  const attempts = [];
  // Ctrl+K can only be witnessed once LandingPage's window listener is active.
  // Blur first so a focus position restored from browser history cannot satisfy the check.
  for (let index = 0; index < 12; index++) {
    await search.evaluate(input => input.blur());
    const focusedBefore = await search.evaluate(input => document.activeElement === input);
    await page.keyboard.press('Control+k');
    const focusedAfter = await search.evaluate(input => document.activeElement === input);
    attempts.push({ focusedBefore, focusedAfter });
    if (!focusedBefore && focusedAfter) return attempts;
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  assert.fail('Landing search shortcut did not become active after return');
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
    const group = section.querySelector('fieldset');
    const heading = section.querySelector('h3');
    const copy = heading.nextElementSibling;
    const anchorNodes = [...section.querySelectorAll('a[href]')];
    const primary = anchorNodes[0];
    let panel = heading.parentElement;
    while (panel && !panel.contains(primary)) panel = panel.parentElement;
    if (!group || !copy || !panel || panel === section || panel.contains(group)) {
      throw new Error('Could not identify the distinct selector and selected-goal panel');
    }
    const cards = [...group.querySelectorAll('input[type="radio"]')].map(input => ({
      ...rect(input.labels[0]), inputHit: rect(input),
    }));
    const anchors = anchorNodes.map(el => ({
      ...rect(el), href: el.getAttribute('href'), scrollWidth: el.scrollWidth, clientWidth: el.clientWidth,
    }));
    const root = document.documentElement;
    const panelStyle = getComputedStyle(panel);
    const number = primary.querySelector('span[aria-hidden="true"]');
    const actionText = [...primary.children].find(el => el.matches('span:not([aria-hidden])'));
    if (!number || !actionText) throw new Error('Could not identify the Start link number and text');
    return {
      css: [innerWidth, innerHeight], outer: [outerWidth, outerHeight], dpr: devicePixelRatio,
      root: [root.clientWidth, root.scrollWidth], body: [document.body.clientWidth, document.body.scrollWidth],
      dir: getComputedStyle(section).direction, section: rect(section),
      group: rect(group), panel: rect(panel), heading: rect(heading), copy: rect(copy), primary: rect(primary),
      primaryNumber: rect(number), primaryText: rect(actionText),
      panelInlineInset: parseFloat(panelStyle.paddingInlineStart) + parseFloat(panelStyle.borderInlineStartWidth),
      cards, anchors,
    };
  });
}

function assertGeometry(layout, horizontal) {
  const near = (a, b, label) => assert.ok(Math.abs(a - b) <= 1, `${label}: ${a} vs ${b}`);
  assert.equal(layout.cards.length, 4);
  assert.equal(layout.anchors.length, 3);
  assert.ok(layout.root[1] <= layout.root[0] + 1, 'document has horizontal overflow');
  assert.ok(layout.body[1] <= layout.root[0] + 1, 'body has horizontal overflow');
  for (const item of [layout.group, layout.panel, layout.heading, layout.copy, ...layout.cards, ...layout.anchors]) {
    assert.ok(item.left >= layout.section.left - 1 && item.right <= layout.section.right + 1, 'a goal or link extends beyond its section');
    assert.ok(item.left >= -1 && item.right <= layout.css[0] + 1 && item.width > 0 && item.height > 0, 'a goal or link extends beyond the viewport');
    if ('clientWidth' in item) assert.ok(item.scrollWidth <= item.clientWidth + 1, 'a lesson link clips its own content');
  }
  for (const hit of [...layout.cards.map(card => card.inputHit), ...layout.anchors]) {
    assert.ok(hit.height >= 24 && hit.width >= 24, 'a radio or lesson link falls below the 24 CSS px hit target');
  }
  const edge = layout.dir === 'rtl' ? 'right' : 'left';
  near(layout.cards[0].top, layout.cards[1].top, 'first selector row shares a top');
  near(layout.cards[2].top, layout.cards[3].top, 'second selector row shares a top');
  assert.ok(layout.cards[2].top > layout.cards[0].bottom, 'selector rows should have separate vertical tracks');
  near(layout.group[edge], layout.cards[0][edge], 'first row starts at the selector outer inline start');
  near(layout.group[edge], layout.cards[2][edge], 'second row starts at the selector outer inline start');
  near(Math.abs(layout.heading[edge] - layout.panel[edge]), layout.panelInlineInset, 'heading starts after the pane inset');
  near(layout.heading[edge], layout.copy[edge], 'heading and copy share the panel inline start');
  near(layout.heading[edge], layout.primary[edge], 'heading and Start link outer edge share the panel inline start');
  const numberInset = Math.abs(layout.primary[edge] - layout.primaryNumber[edge]);
  const textInset = Math.abs(layout.primary[edge] - layout.primaryText[edge]);
  assert.ok(numberInset > 0 && textInset > numberInset, 'Start number and text should have an intentional internal inset');
  if (horizontal === undefined) return;
  if (!horizontal) {
    near(layout.group[edge], layout.panel[edge], 'stacked selector and panel outer inline starts match');
    assert.ok(layout.panel.top > layout.group.bottom, 'lesson panel should follow the controls at narrow widths');
  } else if (layout.dir === 'rtl') {
    near(layout.group.top, layout.panel.top, 'RTL selector and panel share a top edge');
    assert.ok(layout.panel.right < layout.group.left, 'RTL lesson panel should sit to the left of the controls');
  } else {
    near(layout.group.top, layout.panel.top, 'desktop selector and panel share a top edge');
    assert.ok(layout.panel.left > layout.group.right, 'lesson panel should sit to the right of the controls');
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
      ...section.querySelectorAll('h2,h3,[aria-live="polite"] p'),
    ];
    const active = document.activeElement;
    const label = active instanceof HTMLInputElement ? active.labels[0] : null;
    const markerElement = label?.querySelector('.goal-face') ?? label ?? active?.closest('a');
    const markerStyle = markerElement ? getComputedStyle(markerElement) : null;
    const insetMarker = markerStyle && parseFloat(markerStyle.outlineWidth) + parseFloat(markerStyle.outlineOffset) <= 0;
    const markerBackground = markerElement ? background(insetMarker ? markerElement : markerElement.parentElement) : null;
    const outline = markerStyle && markerStyle.outlineStyle !== 'none' && parseFloat(markerStyle.outlineWidth) >= 1
      ? {
        width: markerStyle.outlineWidth, offset: markerStyle.outlineOffset, color: markerStyle.outlineColor,
        against: insetMarker ? 'target fill' : 'surround', background: markerBackground.rgb,
        ratio: ratio(atop(rgba(markerStyle.outlineColor), markerBackground.rgb), markerBackground.rgb),
      }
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

async function inspectVisibleFocus(page, index, evidence, allowWheel = false) {
  // Use the actual native radio group and restore the same selection with the reverse arrow.
  const direction = index > 0 ? -1 : 1;
  const outward = direction < 0 ? 'ArrowLeft' : 'ArrowRight';
  const inward = direction < 0 ? 'ArrowRight' : 'ArrowLeft';
  const sameUrl = page.url();
  await radio(page, index).press(outward);
  await radio(page, index + direction).press(inward);
  assert.equal(page.url(), sameUrl);
  assert.ok(await radio(page, index).isChecked());
  const focused = locator => locator.evaluate(active => {
    const face = active instanceof HTMLInputElement ? active.labels[0].querySelector('.goal-face') : active;
    const rect = face.getBoundingClientRect();
    const style = getComputedStyle(face);
    const width = parseFloat(style.outlineWidth);
    const offset = parseFloat(style.outlineOffset);
    const extent = Math.max(0, width + offset);
    const outline = [rect.left - extent, rect.top - extent, rect.right + extent, rect.bottom + extent];
    const center = [rect.left + rect.width / 2, rect.top + rect.height / 2];
    const ownHit = (x, y) => {
      const node = document.elementFromPoint(x, y);
      return node === active || face.contains(node) || Boolean(active.labels?.[0]?.contains(node));
    };
    const top = Math.max(0, rect.top);
    const bottom = Math.min(innerHeight, rect.bottom);
    const visiblePoint = top < bottom && center[0] >= 0 && center[0] < innerWidth
      ? { x: center[0], y: (top + bottom) / 2, hit: ownHit(center[0], (top + bottom) / 2) }
      : null;
    const insetProbe = offset < 0 ? Math.max(1, -offset - width / 2) : 2;
    const edgeHits = [
      [center[0], rect.top + insetProbe], [center[0], rect.bottom - insetProbe],
      [rect.left + insetProbe, center[1]], [rect.right - insetProbe, center[1]],
    ].map(([x, y]) => ({ x, y, hit: ownHit(x, y) }));
    return {
      viewport: [innerWidth, innerHeight], scroll: [scrollX, scrollY], center, outline,
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth, outlineOffset: style.outlineOffset, outsideExtent: extent,
      outlineColor: style.outlineColor, hitSize: [rect.width, rect.height],
      active: document.activeElement === active && active.matches(':focus-visible'),
      hit: ownHit(...center), visiblePoint, edgeHits,
    };
  });

  async function prove(label, locator) {
    let witness = await focused(locator);
    const receipt = { immediate: witness, wheel: [], settled: witness };
    evidence[label] = receipt;
    const fitsHorizontally = () => witness.outline[0] >= -1 && witness.outline[2] <= witness.viewport[0] + 1;
    const fitsVertically = () => witness.outline[1] >= -1 && witness.outline[3] <= witness.viewport[1] + 1;
    const hasOutline = () => witness.outlineStyle !== 'none' && parseFloat(witness.outlineWidth) >= 1;
    const nativeTab = allowWheel && label === 'start';
    if (nativeTab) {
      const start = Date.now();
      const samples = [];
      receipt.nativeTab = { input: 'xdotool Tab', samples, stable: false, elapsedMs: 0 };
      let stableSamples = 0;
      for (let count = 0; count < 18 && Date.now() - start < 900; count++) {
        const painted = await page.evaluate(() => new Promise(resolve => {
          let first = 0;
          let second = 0;
          const finish = (value) => {
            clearTimeout(timer);
            cancelAnimationFrame(first);
            cancelAnimationFrame(second);
            resolve(value);
          };
          const timer = setTimeout(() => finish(false), 75);
          first = requestAnimationFrame(() => { second = requestAnimationFrame(() => finish(true)); });
        }));
        const previous = witness;
        witness = await focused(locator);
        const steady = Math.abs(witness.scroll[1] - previous.scroll[1]) <= 0.5 &&
          witness.outline.every((edge, index) => Math.abs(edge - previous.outline[index]) <= 0.5);
        stableSamples = painted && steady && witness.active && witness.visiblePoint ? stableSamples + 1 : 0;
        samples.push({
          painted, atMs: Date.now() - start, active: witness.active, scroll: witness.scroll,
          outline: witness.outline, visiblePoint: witness.visiblePoint,
        });
        if (stableSamples >= 2) break;
      }
      receipt.nativeTab.stable = stableSamples >= 2;
      receipt.nativeTab.elapsedMs = Date.now() - start;
      receipt.afterNativeTab = witness;
      receipt.settled = witness;
      assert.equal(witness.scroll[0], receipt.immediate.scroll[0], 'native Tab changed horizontal scroll');
      assert.ok(witness.active && hasOutline(), 'Start never received styled keyboard focus from native Tab');
      assert.ok(witness.visiblePoint, 'Start remained entirely outside the viewport after native Tab; no wheel was attempted');
      assert.ok(receipt.nativeTab.stable, 'Start did not settle in the native Tab compositor window');
      assert.ok(witness.visiblePoint.hit, 'the slice of Start revealed by native Tab is occluded');
    } else {
      assert.ok(witness.active && witness.hit && hasOutline(), `${label} did not receive visible, hittable keyboard focus`);
    }
    assert.ok(fitsHorizontally(), `${label} focus outline extends outside the viewport horizontally`);

    for (let count = 0; allowWheel && !fitsVertically() && count < 3; count++) {
      const before = witness;
      const distance = witness.outline[1] < -1 ? witness.outline[1] - 12 : witness.outline[3] - witness.viewport[1] + 12;
      const delta = Math.sign(distance) * Math.min(120, Math.ceil(Math.abs(distance)));
      assert.ok(witness.visiblePoint?.hit, `${label} has no hittable slice to scroll by wheel`);
      const { x, y } = witness.visiblePoint;
      await page.mouse.move(x, Math.max(1, Math.min(witness.viewport[1] - 1, y)));
      const action = { delta, before: before.scroll, after: null };
      receipt.wheel.push(action);
      // Real wheel input scrolls the document. Do not refocus or move the target with a DOM helper.
      await page.mouse.wheel(0, delta);
      await page.waitForFunction(previousY => Math.abs(scrollY - previousY) >= 0.5, before.scroll[1], { timeout: 1200 });
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      witness = await focused(locator);
      action.after = witness.scroll;
      receipt.settled = witness;
      assert.equal(witness.scroll[0], before.scroll[0], 'vertical wheel changed horizontal scroll');
      assert.ok(witness.active && hasOutline(), 'wheel scrolling dropped keyboard focus or its outline');
    }

    assert.ok(fitsHorizontally() && fitsVertically(), `${label} full focus outline is outside the available viewport`);
    assert.ok(witness.hit, `${label} settled focus is not hittable`);
    if (allowWheel) {
      assert.ok(witness.edgeHits.every(point => point.hit), `${label} has a clipped or occluded edge at native 200% zoom`);
      const screenshot = join(output, `chrome-native-zoom-200-${label}-focus.png`);
      execFileSync('import', ['-window', 'root', screenshot]);
      receipt.screenshot = screenshot;
    }
  }

  evidence.unchangedUrl = sameUrl;
  await prove('goal', radio(page, index));
  if (allowWheel) execFileSync('xdotool', ['key', '--clearmodifiers', 'Tab']);
  else await radio(page, index).press('Tab');
  await prove('start', region(page).getByRole('link', { name: starts[index], exact: true }));
  assert.equal(page.url(), sameUrl, 'scrolling or moving focus navigated away from the goal selector');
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
  row.keyboardUrl = page.url();
  if (production) row.initialKeyboardReadiness = await waitForLandingEvents(page);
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
  assert.equal(page.url(), row.keyboardUrl, 'selecting a different goal changed the landing URL');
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
  row.firstReturn = { beforeReady: await goalState(page) };
  await settledGoalState(page, row.firstReturn);
  await selectGoal(page, 1);
  row.firstReturn.afterSelecting = await goalState(page);
  await verifySelected(page, 1);
  row.followupDestination = await go(page, links(page).nth(2), paths[1][2], 'Fetch, JSON and Errors');
  await page.goBack({ waitUntil: 'domcontentloaded' });
  await region(page).waitFor({ state: 'visible' });
  row.secondReturn = { beforeReady: await goalState(page) };
  await settledGoalState(page, row.secondReturn);
  row.returnUrl = page.url();
  assert.equal(new URL(row.returnUrl).pathname, '/');
  if (production) {
    await selectGoal(page, 3);
    row.testAndShipLinks = await verifySelected(page, 3);
    assert.equal(page.url(), row.returnUrl);
  }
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
        row.focusVisibility = {};
        await inspectVisibleFocus(page, 3, row.focusVisibility);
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
        row.geometry = await geometry(page);
        assertGeometry(row.geometry, true);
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
      assert.ok(row.zoom200.css[0] < 900, 'the native 200% desktop zoom did not exercise stacked tracks');
      assertGeometry(row.zoom200, row.zoom200.css[0] >= 900);
      row.focusVisibility = {};
      await inspectVisibleFocus(page, 0, row.focusVisibility, true);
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
