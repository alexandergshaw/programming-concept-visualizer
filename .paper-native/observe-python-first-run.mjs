import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { release } from 'node:os';
import { resolve } from 'node:path';

const [base, output, commit, tree] = process.argv.slice(2);
assert.ok(base && output);
assert.match(commit ?? '', /^[a-f0-9]{40}$/u);
assert.match(tree ?? '', /^[a-f0-9]{40}$/u);
if (process.env.PAPER_SOURCE_ROOT) {
  const head = revision => execFileSync('git', ['rev-parse', revision], {
    cwd: process.env.PAPER_SOURCE_ROOT, encoding: 'utf8',
  }).trim();
  assert.equal(head('HEAD'), commit);
  assert.equal(head('HEAD^{tree}'), tree);
}

const origin = new URL(base).origin;
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_PACKAGE ?? 'package.json'))('playwright');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const readout = {
  schemaVersion: 1, commit, tree, origin, chrome: browser.version(), system: `${process.platform} ${release()}`,
  started: new Date().toISOString(), cases: [],
};
const variables = origin + '/languages/python?concept=variables';
const outputLines = 'value of my_variable: value\nvalue of uninitialized_variable: None';
const exactOutput = /value of my_variable: value\s+value of uninitialized_variable: None/u;
const fromInterpreter = url => {
  const asset = new URL(url);
  return asset.origin === 'https://cdn.jsdelivr.net' && asset.pathname.startsWith('/pyodide/v0.24.1/full/');
};

await mkdir(output, { recursive: true });

async function screenshot(locator, row, name) {
  const file = `${name}.png`;
  const bytes = await locator.screenshot({ path: resolve(output, file), timeout: 15000 });
  row.images.push({ file, sha256: createHash('sha256').update(bytes).digest('hex') });
}

async function sample(theme, id, run) {
  const row = { id, theme, status: 'failed', requests: [], responses: [], requestFailures: [], pageErrors: [], images: [] };
  readout.cases.push(row);
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference' });
  await context.addCookies([{ name: 'pcv_theme', value: theme, url: origin }]);
  await context.addInitScript(({ origin, theme }) => {
    if (location.origin !== origin) return;
    localStorage.setItem('pcv:theme', theme);
    localStorage.setItem('pcv:seasonal:mode', 'off');
    const timeline = () => performance.timeOrigin + performance.now();
    const witness = { clicks: [], edges: [], widgetChanges: [] };
    window.__paperPython = witness;
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.target === document.documentElement && record.attributeName === 'data-writing') {
          witness.edges.push({ writing: document.documentElement.hasAttribute('data-writing'), wall: timeline() });
        }
      }
      const widget = witness.widget;
      if (widget && records.some(({ target }) => widget.contains(target))) {
        const runButton = widget.querySelector('button[aria-label="Run Python Code"]');
        witness.widgetChanges.push({ wall: timeline(), disabled: runButton?.disabled, text: widget.innerText.slice(-256) });
      }
    });
    observer.observe(document, { subtree: true, attributes: true, childList: true, characterData: true,
      attributeFilter: ['data-writing', 'disabled'] });
    document.addEventListener('click', event => {
      const control = event.target instanceof Element && event.target.closest('button[aria-label="Run Python Code"]');
      if (control) witness.clicks.push({ trusted: event.isTrusted, wall: timeline(), button: event.button,
        firstWidget: witness.widget?.contains(control) ?? false });
    }, { capture: true });
  }, { origin, theme });
  const page = await context.newPage();
  page.on('pageerror', error => row.pageErrors.push(error.message));
  page.on('request', request => {
    if (fromInterpreter(request.url())) row.requests.push({ url: request.url(), wall: Date.now(), type: request.resourceType() });
  });
  page.on('response', response => {
    if (fromInterpreter(response.url())) row.responses.push({ url: response.url(), status: response.status(), wall: Date.now() });
  });
  page.on('requestfailed', request => {
    if (fromInterpreter(request.url())) row.requestFailures.push({ url: request.url(), error: request.failure()?.errorText });
  });
  try {
    const response = await page.goto(variables, { waitUntil: 'domcontentloaded' });
    assert.equal(response?.status(), 200);
    assert.match(await response.text(), new RegExp(`<html[^>]*\\bdata-theme="${theme}"`, 'iu'));
    await page.waitForFunction(theme => document.documentElement.dataset.theme === theme, theme);
    const section = page.locator('[id="1.-creating-a-variable"]').filter({
      has: page.getByRole('heading', { name: '1. Creating a Variable', exact: true }),
    });
    const button = section.getByRole('button', { name: 'Run Python Code', exact: true });
    await button.waitFor({ state: 'visible' });
    await section.evaluate(element => { window.__paperPython.widget = element; });
    await run(page, section, button, row);
    assert.deepEqual(row.pageErrors, []);
    row.status = 'passed';
  } catch (error) {
    row.error = error.stack ?? String(error);
    await screenshot(page, row, `${id}-failure`).catch(() => {});
  } finally {
    row.witness = await page.evaluate(() => {
      const { clicks, edges, widgetChanges } = window.__paperPython;
      const navigation = performance.getEntriesByType('navigation')[0];
      return { clicks, edges, widgetChanges, navigation: navigation?.toJSON(), theme: document.documentElement.dataset.theme };
    }).catch(() => null);
    await context.close();
  }
}

try {
  await sample('calligraphy', 'calligraphy-deferred-and-rerun', async (page, section, button, row) => {
    await page.waitForFunction(() => {
      const { edges } = window.__paperPython;
      return edges.some(edge => edge.writing) && edges.at(-1)?.writing === false;
    });
    row.beforeClick = { requests: [...row.requests], text: await section.innerText() };
    assert.deepEqual(row.beforeClick.requests, [], 'The Python runtime requested a CDN asset before the learner asked to run.');
    assert.match(row.beforeClick.text, /No output yet\./u);
    const result = section.getByText('Output', { exact: true }).locator('..');
    const readyResult = result.filter({ hasText: exactOutput });
    const outputOf = async () => (await result.innerText()).replace(/^Output\s+/u, '').trim();
    await button.click();
    await readyResult.waitFor({ state: 'visible', timeout: 60000 });
    row.firstOutput = await outputOf();
    assert.equal(row.firstOutput, outputLines);
    assert.ok(row.responses.some(({ url, status }) => /\/pyodide\.js$/u.test(url) && status === 200));
    assert.ok(row.responses.some(({ url, status }) => /\.wasm(?:\?|$)/u.test(url) && status === 200));
    const firstClick = await page.evaluate(() => window.__paperPython.clicks[0]);
    assert.ok(firstClick?.trusted && firstClick.firstWidget && firstClick.button === 0);
    assert.ok(row.requests.every(request => request.wall + 2 >= firstClick.wall));
    await screenshot(section, row, 'calligraphy-python-first-output');

    const count = row.requests.length;
    const callbackCount = await page.evaluate(() => window.__paperPython.widgetChanges.length);
    await button.click();
    await page.waitForFunction(({ offset }) => {
      const { clicks, widgetChanges } = window.__paperPython;
      return clicks.length === 2 && widgetChanges.slice(offset).some(change => change.disabled) &&
        widgetChanges.slice(offset).some(change => change.text.includes('value of uninitialized_variable: None') && !change.disabled);
    }, { offset: callbackCount });
    await readyResult.waitFor({ state: 'visible' });
    row.secondOutput = await outputOf();
    row.requestsAfterFirst = count;
    row.requestsAfterSecond = row.requests.length;
    assert.equal(row.secondOutput, outputLines);
    assert.equal(row.requestsAfterSecond, row.requestsAfterFirst, 'Re-running the same editor downloaded another interpreter asset.');
    assert.ok(await page.evaluate(() => window.__paperPython.clicks.every(click => click.trusted && click.firstWidget)));
    await screenshot(section, row, 'calligraphy-python-repeat-output');
  });
  await sample('corporate', 'light-eager-startup', async (page, section, _button, row) => {
    await page.waitForFunction(() => performance.getEntriesByType('resource').some(entry =>
      entry.name === 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js'));
    assert.ok(row.requests.some(({ url }) => /\/pyodide\.js$/u.test(url)));
    assert.ok(row.responses.some(({ url, status }) => /\/pyodide\.js$/u.test(url) && status === 200));
    assert.deepEqual(await page.evaluate(() => window.__paperPython.clicks), []);
    await screenshot(section, row, 'light-python-startup-before-click');
  });
} finally {
  await browser.close();
  readout.finished = new Date().toISOString();
  await writeFile(resolve(output, 'python-first-run.json'), JSON.stringify(readout, null, 2) + '\n');
}
if (readout.cases.some(row => row.status !== 'passed')) process.exitCode = 1;
