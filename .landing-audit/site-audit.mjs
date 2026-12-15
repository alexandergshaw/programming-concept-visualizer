import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';

const [base = 'http://127.0.0.1:3100', output = 'site-audit'] = process.argv.slice(2);
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_PACKAGE ?? 'package.json'))('playwright');
await mkdir(output, { recursive: true });

// One canonical lesson for each non-landing route, selected from its existing index.
const inventory = [
  ['landing', '/', null],
  ['html', '/languages/html', 'request', true],
  ['java', '/languages/java', 'objects', true],
  ['javascript', '/languages/javascript', 'variables'],
  ['php', '/languages/php', 'php-strings', true],
  ['python', '/languages/python', 'sequence-slicing'],
  ['react', '/languages/react', 'props'],
  ['sql', '/languages/sql', 'outer-joins'],
  ['typescript', '/languages/typescript', 'annotations', true],
  ['apis', '/skills/apis', 'status', true],
  ['cybersecurity', '/skills/cybersecurity', 'security-mindset'],
  ['databases', '/skills/databases', 'primary-keys'],
  ['science', '/skills/data-science', 'summary', true],
  ['deploying', '/skills/deploying-a-website', 'publish', true],
  ['github', '/skills/github', 'git', true],
  ['linux', '/skills/linux', 'hardware', true],
  ['programming', '/skills/programming-basics', 'big-o-notation'],
  ['project', '/skills/project-management', 'project-lifecycle'],
  ['testing', '/skills/software-testing', 'user-acceptance-testing'],
  ['website', '/skills/website-management', 'cms-components'],
];

const illustrated = new Set(['landing', 'html', 'java', 'php', 'python', 'react', 'sql', 'apis', 'linux', 'project']);
const modes = [{ theme: 'corporate', width: 1440, height: 900 }, { theme: 'dark', width: 320, height: 800 }];
const tasks = inventory.flatMap(([id, route, concept, embed]) => modes.flatMap(mode => {
  const variants = [{ view: 'entry', pathname: route, image: mode.theme === 'corporate' || illustrated.has(id) }];
  if (concept) variants.push({
    view: 'lesson', pathname: `${route}?concept=${encodeURIComponent(concept)}`,
    image: illustrated.has(id),
  });
  if (embed) variants.push({
    view: 'embed', pathname: `${route}?concept=${encodeURIComponent(concept)}&embed=1`,
    image: ['html', 'php', 'apis', 'linux'].includes(id),
  });
  return variants.map(variant => ({ id, ...mode, ...variant }));
}));
tasks.push({ id: 'python-ordinary', view: 'lesson', pathname: '/languages/python?concept=variables', theme: 'corporate', width: 1440, height: 900, image: true });
tasks.push({ id: 'rtl-react', view: 'lesson', pathname: '/languages/react?concept=props', theme: 'corporate', width: 1440, height: 900, image: true, rtl: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = [];

function measure() {
  const box = (el) => {
    if (!el || el.getClientRects().length === 0) return null;
    const { x, y, width, height } = el.getBoundingClientRect();
    return Object.fromEntries(Object.entries({ x, y, width, height }).map(([name, val]) => [name, Math.round(val * 10) / 10]));
  };
  const style = (el) => {
    const bounds = box(el);
    if (!bounds) return null;
    const s = getComputedStyle(el);
    return {
      bounds, fontFamily: s.fontFamily, fontSize: s.fontSize, fontWeight: s.fontWeight, lineHeight: s.lineHeight,
      color: s.color, background: s.backgroundColor, borderRadius: s.borderRadius, display: s.display,
      outline: `${s.outlineWidth} ${s.outlineStyle} ${s.outlineColor}`,
    };
  };
  const rail = document.querySelector('.js-sidebar');
  const toolbar = document.querySelector('.MuiAppBar-root');
  const main = document.querySelector('.js-content-inner') ?? document.querySelector('article') ?? document.body;
  const clippedCandidates = [...main.querySelectorAll('button, input, select, summary, a, h1, h2, pre')].flatMap(el => {
    if (el.closest('aside') || el.closest('details:not([open])') && el.tagName !== 'SUMMARY') return [];
    const b = box(el);
    if (!b || b.width === 0 || b.height === 0 || (b.x >= -1 && b.x + b.width <= innerWidth + 1)) return [];
    const scroller = [...(function*() {
      for (let p = el.parentElement; p && p !== main; p = p.parentElement) yield p;
    })()].find(p => ['auto', 'scroll'].includes(getComputedStyle(p).overflowX) && p.scrollWidth > p.clientWidth);
    return [{ element: el.tagName, label: (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 85), bounds: b, localScrollable: Boolean(scroller) }];
  }).slice(0, 12);
  const interactive = [...main.querySelectorAll('button, summary')].filter(el => {
    const b = box(el);
    return b?.width && b.height && (!el.closest('details:not([open])') || el.tagName === 'SUMMARY') && !el.closest('aside');
  });
  return {
    theme: document.documentElement.getAttribute('data-theme'), dir: getComputedStyle(document.documentElement).direction,
    viewport: { innerWidth, innerHeight, dpr: devicePixelRatio, documentScrollWidth: document.documentElement.scrollWidth, bodyScrollWidth: document.body.scrollWidth },
    rail: style(rail), toolbar: style(toolbar), drawerToggle: style(document.querySelector('.js-sidebar-toggle')),
    contentArea: style(document.querySelector('.js-content')), content: style(main),
    headings: [...main.querySelectorAll('h1, h2, h3, h4')].flatMap(el => {
      if (el.closest('aside') || el.closest('details:not([open])')) return [];
      const s = style(el);
      return s ? [{ tag: el.tagName, text: el.textContent.trim().slice(0, 110), ...s }] : [];
    }).slice(0, 12),
    practice: [...main.querySelectorAll('summary')].slice(0, 6).map(el => ({ label: el.textContent.trim().slice(0, 100), ...style(el) })),
    primaryActions: [...main.querySelectorAll('button.MuiButton-containedPrimary, button[class*="primary"], button[class*="main"]')].flatMap(el => {
      const s = style(el);
      return s ? [{ label: el.textContent.trim().slice(0, 100), disabled: el.disabled, ...s }] : [];
    }).slice(0, 8),
    smallestTargets: interactive.map(el => ({ label: el.textContent.trim().slice(0, 55), bounds: box(el) }))
      .sort((a, b) => Math.min(a.bounds.width, a.bounds.height) - Math.min(b.bounds.width, b.bounds.height)).slice(0, 6),
    clippedCandidates,
  };
}

async function newContext(theme, width, height) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  await context.addCookies([{ name: 'pcv_theme', value: theme, url: base }]);
  await context.addInitScript(({ theme, origin }) => {
    if (location.origin === origin) localStorage.setItem('pcv:theme', theme);
  }, { theme, origin: new URL(base).origin });
  return context;
}

async function inspect(task, index) {
  const context = await newContext(task.theme, task.width, task.height);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(String(error.message).split('\n')[0]));
  try {
    const response = await page.goto(new URL(task.pathname, base).href, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.locator('h1, .js-content-inner h3, .js-content-inner h4, .js-content-inner h5, article h2').first().waitFor({ state: 'visible', timeout: 12000 });
    await page.evaluate(() => Promise.race([document.fonts.ready, new Promise(done => setTimeout(done, 2000))]));
    if (task.rtl) await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
    const metrics = await page.evaluate(measure);
    const image = `${task.id}-${task.view}-${task.theme}-${task.width}.png`;
    if (task.image) await page.screenshot({ path: resolve(output, image), animations: 'disabled', timeout: 10000 });
    results[index] = { task, status: response?.status(), url: page.url(), image: task.image ? image : null, errors, metrics };
  } catch (error) {
    results[index] = { task, url: page.url(), errors, error: String(error.message) };
  } finally {
    await context.close();
  }
}

async function railProbe(width, theme) {
  const context = await newContext(theme, width, 800);
  const page = await context.newPage();
  try {
    const response = await page.goto(new URL('/languages/react?concept=props', base).href, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.locator('h1').first().waitFor({ state: 'visible', timeout: 12000 });
    const metrics = await page.evaluate(measure);
    const tabs = [];
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      tabs.push(await page.evaluate(() => {
        const el = document.activeElement;
        const b = el.getBoundingClientRect();
        return { tag: el.tagName, label: (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 70), rail: Boolean(el.closest('aside')), x: b.x, right: b.right };
      }));
    }
    const image = `rail-${theme}-${width}.png`;
    await page.screenshot({ path: resolve(output, image), animations: 'disabled', timeout: 10000 });
    return { width, theme, status: response?.status(), metrics, tabs, image };
  } catch (error) {
    return { width, theme, error: String(error.message) };
  } finally {
    await context.close();
  }
}

async function pythonProbe(width, theme) {
  const context = await newContext(theme, width, 900);
  const page = await context.newPage();
  const captures = [];
  try {
    const response = await page.goto(new URL('/languages/python?concept=sequence-slicing', base).href, { waitUntil: 'domcontentloaded', timeout: 20000 });
    const comparison = page.locator('details[data-lesson-practice-key="python:sequence-slicing"]');
    const prompt = comparison.locator(':scope > summary');
    await prompt.waitFor({ state: 'visible', timeout: 12000 });
    const collect = () => page.evaluate(() => {
      const read = (element) => {
        if (!element) return null;
        const { x, y, width, height } = element.getBoundingClientRect();
        return { x, y, width, height, label: element.textContent.trim().slice(0, 150) };
      };
      const comparison = document.querySelector('details[data-lesson-practice-key]');
      const worked = comparison?.querySelector('[data-lesson-worked-sequence]');
      const changed = comparison?.querySelector('[aria-label="Changed case"]');
      const code = document.querySelector('pre[aria-label="Python code"]');
      const title = [...document.querySelectorAll('h1,h4')].find(el => !el.closest('aside'));
      const current = document.querySelector('[aria-label="Current step"]');
      return {
        viewport: [innerWidth, innerHeight], theme: document.documentElement.dataset.theme, comparisonOpen: comparison?.open,
        solutionOpen: changed?.querySelector('details')?.open,
        titleLevel: title?.tagName, title: read(title),
        traceCode: read(code?.parentElement), traceState: read(current), comparison: read(comparison), worked: read(worked), changed: read(changed),
        headings: [...document.querySelectorAll('.js-content-inner h1, .js-content-inner h2, .js-content-inner h3, .js-content-inner h4')].map(el => [el.tagName, el.textContent.trim().slice(0, 80)]),
      };
    });
    captures.push({ state: 'closed', metrics: await collect() });
    await prompt.click();
    const changedPrompt = comparison.locator('[aria-label="Changed case"] summary');
    await changedPrompt.click();
    const comparisonImage = `python-comparison-${theme}-${width}.png`;
    captures.push({ state: 'worked-and-changed-open', metrics: await collect(), image: comparisonImage });
    await comparison.screenshot({ path: resolve(output, comparisonImage), animations: 'disabled', timeout: 10000 });
    const nestedResponse = await page.goto(new URL('/languages/python?concept=nested-loops', base).href, { waitUntil: 'domcontentloaded', timeout: 20000 });
    const next = page.getByRole('button', { name: 'Next Step', exact: true });
    await next.waitFor({ state: 'visible', timeout: 12000 });
    for (let i = 0; i < 3; i++) await next.click();
    const delta = page.locator('[aria-label="Current step"] dd').filter({ has: page.locator('del') }).first();
    await delta.waitFor({ state: 'visible', timeout: 8000 });
    const deltaMetrics = await delta.evaluate(el => {
      const before = el.querySelector('del');
      const after = el.querySelector('ins');
      const read = node => {
        const s = getComputedStyle(node);
        return { text: node.textContent, color: s.color, background: s.backgroundColor, fontSize: s.fontSize,
          decoration: s.textDecorationLine, bounds: node.getBoundingClientRect().toJSON() };
      };
      return { theme: document.documentElement.dataset.theme, before: read(before), after: read(after), actualLabel: el.previousElementSibling?.textContent };
    });
    const image = `python-runtime-delta-${theme}-${width}.png`;
    await delta.locator('..').screenshot({ path: resolve(output, image), animations: 'disabled', timeout: 10000 });
    return { width, theme, status: response?.status(), nestedStatus: nestedResponse?.status(), captures, deltaMetrics, image };
  } catch (error) {
    return { width, theme, captures, error: String(error.message) };
  } finally {
    await context.close();
  }
}

try {
  let next = 0;
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (let index = next++; index < tasks.length; index = next++) await inspect(tasks[index], index);
  }));
  const railProbes = [];
  for (const [width, theme] of [[320, 'dark'], [899, 'corporate'], [900, 'corporate'], [901, 'corporate']]) {
    railProbes.push(await railProbe(width, theme));
  }
  const pythonProbes = await Promise.all([pythonProbe(1440, 'corporate'), pythonProbe(320, 'dark')]);
  const status = { base, chromeVersion: browser.version(), routes: inventory.length, results, railProbes, pythonProbes };
  await writeFile(resolve(output, 'site-aesthetic-audit.json'), JSON.stringify(status, null, 2));
  process.stdout.write(`${results.filter(row => row.status === 200 && row.metrics).length}/${results.length} route views, ${railProbes.length} rail probes, Chrome ${browser.version()}\n`);
} finally {
  await browser.close();
}
