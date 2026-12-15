import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const [origin, output, commit, tree, baseline] = process.argv.slice(2);
for (const oid of [commit, tree]) assert.match(oid ?? '', /^[a-f0-9]{40}$/);
const { chromium } = createRequire(resolve(process.env.PLAYWRIGHT_PACKAGE ?? 'package.json'))('playwright');
const chrome = await chromium.launch({ channel: 'chrome', headless: true });
await mkdir(output, { recursive: true });
const report = { schemaVersion: 1, chrome: chrome.version(), origin, commit, tree, baseline, cases: [] };
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const timeout = 6000;
const requested = new Set(process.env.ART_CASES?.split(',').filter(Boolean));

async function png(file, bytes) {
  await writeFile(resolve(output, file), bytes);
  return { file, hash: hash(bytes) };
}

async function run(id, task) {
  if (requested.size && !requested.has(id)) return;
  const result = { id, status: 'running' };
  report.cases.push(result);
  try { await task(result); result.status = 'passed'; }
  catch (error) { result.status = 'failed'; result.error = error.stack ?? String(error); }
  console.log(`${result.status}\t${id}${result.error ? `\t${result.error.split('\n')[0]}` : ''}`);
}

async function context(url, width, motion, season = 'off', preserve = false) {
  const ctx = await chrome.newContext({ viewport: { width, height: width > 500 ? 960 : 900 }, timezoneId: 'UTC', reducedMotion: motion });
  await ctx.addCookies([{ name: 'pcv_theme', value: 'corporate', url }]);
  await ctx.addInitScript(({ season, preserve }) => {
    if (!preserve || !localStorage.getItem('pcv:theme')) localStorage.setItem('pcv:theme', 'corporate');
    if (!preserve || !localStorage.getItem('pcv:seasonal:mode')) localStorage.setItem('pcv:seasonal:mode', season);
    localStorage.setItem('pcv:seasonal:hemisphere', 'north');
    localStorage.setItem('pcv:seasonal:hint-dismissed', '1');
    window.__artInput = [];
    window.addEventListener('click', event => window.__artInput.push({ trusted: event.isTrusted,
      name: event.target?.closest?.('button, [role=menuitem], [role=menuitemradio], a')?.getAttribute('aria-label') ?? event.target?.textContent?.trim().slice(0, 40) }), true);
  }, { season, preserve });
  return ctx;
}

async function open(page, url, route = '/') {
  const response = await page.goto(new URL(route, url).href, { waitUntil: 'domcontentloaded', timeout: 25000 });
  assert.equal(response.status(), 200);
  const settings = page.getByRole('button', { name: 'Settings', exact: true }).first();
  const handle = await settings.elementHandle({ timeout });
  await page.waitForFunction(button => Object.getOwnPropertyNames(button).some(key =>
    key.startsWith('__reactProps$') && typeof button[key]?.onClick === 'function'), handle, { timeout });
  return settings;
}

async function observeInk(page) {
  await page.evaluate(() => {
    const root = document.documentElement;
    window.__artInk = { starts: [], ends: [], frames: [] };
    window.__artGlyphAssets = [];
    const geometry = new WeakMap();
    let active = false;
    let last = 0;
    const tick = now => {
      if (!active) return;
      if (now - last < 48) { requestAnimationFrame(tick); return; }
      last = now;
      const overlay = document.querySelector('[data-paper-entrance]');
      window.__artInk.owners ??= [...document.querySelectorAll('[data-paper-surface]')].map(surface => {
        const box = surface.getBoundingClientRect();
        const css = getComputedStyle(surface);
        return { box: box.toJSON(), radius: parseFloat(css.borderTopLeftRadius), role: surface.getAttribute('role') };
      }).filter(({ box }) => box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth);
      const inspect = node => {
        const paint = getComputedStyle(node);
        const rect = node.getBoundingClientRect();
        const href = node.getAttribute('href') ?? node.getAttribute('xlink:href') ?? '';
        if (node.hasAttribute('data-brush-heading') && href.startsWith('data:image/png') &&
          window.__artGlyphAssets.length < 5 && !window.__artGlyphAssets.includes(href)) window.__artGlyphAssets.push(href);
        const matrix = node instanceof SVGGeometryElement ? node.getScreenCTM() : null;
        const key = matrix && [node.getAttribute('d'), matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f,
          rect.x, rect.y, rect.width, rect.height].join('|');
        let sample = geometry.get(node);
        if (key && sample?.key !== key) {
          const length = node.getTotalLength();
          const points = length > 0 ? Array.from({ length: 24 }, (_, i) => {
            const point = node.getPointAtLength(length * (i + 1) / 25).matrixTransform(matrix);
            return [point.x, point.y];
          }) : [];
          sample = { key, points };
          geometry.set(node, sample);
        }
        const points = sample?.points ?? [];
        return { tag: node.tagName, part: node.dataset.brushLine ?? null, pass: node.dataset.brushPass ?? null,
          headingMark: node.dataset.brushHeading ?? null, d: node.getAttribute('d'),
          dash: parseFloat(paint.strokeDashoffset), opacity: Number(paint.opacity), pointer: paint.pointerEvents,
          clip: paint.clipPath, mask: paint.mask, ancestryClip: node.closest('[clip-path],[mask]')?.outerHTML.split('>')[0] ?? null,
          rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height }, png: href.startsWith('data:image/png'),
          imageLength: href.length, points, hidden: node.closest('[aria-hidden=true]')?.getAttribute('aria-hidden') ?? null,
          nativeSibling: node.previousElementSibling instanceof SVGGeometryElement && !node.previousElementSibling.hasAttribute('aria-hidden') };
      };
      const paths = [...(overlay?.querySelectorAll('path, rect, image') ?? [])].map(inspect);
      const diagram = [...document.querySelectorAll('[data-brush-line="diagram"]')].slice(0, 10).map(inspect);
      const heading = [...document.querySelectorAll('h1, h2')].find(element => {
        const b = element.getBoundingClientRect(); return b.top >= 0 && b.bottom < innerHeight && b.width > 15;
      });
      const box = heading?.getBoundingClientRect();
      const css = heading && getComputedStyle(heading);
      window.__artInk.frames.push({ at: performance.timeOrigin + performance.now(), paths, diagram, scroll: [scrollX, scrollY], heading: heading &&
        { text: heading.textContent.trim(), rect: box.toJSON(), visibility: css.visibility, opacity: css.opacity, pointer: css.pointerEvents,
          mask: css.mask, select: css.userSelect } });
      requestAnimationFrame(tick);
    };
    new MutationObserver(() => {
      const next = root.hasAttribute('data-writing');
      if (next === active) return;
      active = next;
      window.__artInk[active ? 'starts' : 'ends'].push(performance.timeOrigin + performance.now());
      if (active) requestAnimationFrame(tick);
    }).observe(root, { attributes: true, attributeFilter: ['data-writing'] });
  });
}

async function registerFrames(page, source, settled, captures, start) {
  const mid = captures.filter(frame => frame.at >= start + 250 && frame.at <= start + 675);
  const shortlist = [...new Set([
    ...captures.filter(frame => frame.at >= start + 12 && frame.at <= start + 220).slice(0, 16),
    ...[310, 410, 525, 610].flatMap(goal => [...mid]
      .sort((a,b) => Math.abs(a.at - start - goal) - Math.abs(b.at - start - goal)).slice(0, 2)),
  ])];
  const read = await page.evaluate(async ({ source, settled, shortlist }) => {
    async function pixels(data) {
      const img = new Image(); img.src = `data:image/png;base64,${data}`; await img.decode();
      const canvas = document.createElement('canvas'); canvas.width = img.width; canvas.height = img.height;
      const ctx = canvas.getContext('2d'); ctx.drawImage(img, 0, 0);
      return ctx.getImageData(0, 0, canvas.width, canvas.height);
    }
    const [before, after] = await Promise.all([pixels(source), pixels(settled)]);
    const at = (raster, x, y) => {
      const offset = (Math.floor(y * raster.height) * raster.width + Math.floor(x * raster.width)) * 4;
      return [...raster.data.slice(offset, offset + 3)];
    };
    const dist = (a,b) => Math.max(...a.map((channel,i) => Math.abs(channel - b[i])));
    const landmarks = [];
    for (const x of [.028,.08,.175,.29,.43,.61,.72,.82,.91,.965]) for (const y of [.025,.065,.125,.24,.40,.62,.84,.945]) {
      const previous = at(before,x,y), target = at(after,x,y);
      if (dist(previous,target) < 25) continue;
      if ([[-.004,0],[.004,0],[0,-.004],[0,.004]].some(([dx,dy]) =>
        dist(previous, at(before,x+dx,y+dy)) > 10 || dist(target, at(after,x+dx,y+dy)) > 10)) continue;
      landmarks.push({ x, y, previous, target });
    }
    const rows = [];
    for (const frame of shortlist) {
      const candidate = await pixels(frame.data);
      if (candidate.width !== after.width || candidate.height !== after.height) throw Error('Unmatched compositor viewport');
      const matches = landmarks.filter(({x,y,previous,target}) => {
        const rgb = at(candidate,x,y);
        return dist(rgb,target) <= 16 && dist(rgb,target) + 6 < dist(rgb,previous);
      });
      rows.push({ at: frame.at, matches: matches.length, total: landmarks.length });
    }
    return { landmarks, rows };
  }, { source, settled, shortlist });
  return { ...read, frames: shortlist.filter(frame => read.rows.some(row => row.at === frame.at && row.matches >= Math.ceil(row.total * .72))) };
}

async function rasterDifferences(page, frames, rects) {
  return page.evaluate(async ({ frames, rects }) => {
    const raster = async frame => {
      const image = new Image(); image.src = `data:image/png;base64,${frame}`; await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
      const ctx = canvas.getContext('2d'); ctx.drawImage(image, 0, 0);
      return ctx.getImageData(0, 0, canvas.width, canvas.height);
    };
    const [early, middle, settled] = await Promise.all(frames.map(raster));
    const result = {};
    for (const [name, specimen] of Object.entries(rects)) {
      if (!specimen) continue;
      const { rect, points = [] } = specimen;
      const sx = middle.width / innerWidth, sy = middle.height / innerHeight;
      const span = [Math.floor((rect.x - 3) * sx), Math.floor((rect.y - 3) * sy),
        Math.ceil((rect.x + rect.width + 3) * sx), Math.ceil((rect.y + rect.height + 3) * sy)];
      let growing = 0, fading = 0, earlyMiddle = 0;
      const delta = (a,b,index) => Math.max(...[0,1,2].map(c => Math.abs(a.data[index + c] - b.data[index + c])));
      const measure = (x,y) => {
        const index = (y * middle.width + x) * 4;
        const fromEarly = delta(early,middle,index), fromFinal = delta(middle,settled,index);
        if (fromEarly >= 10) earlyMiddle++;
        if (fromFinal >= 10) fading++;
        if (fromEarly >= 10 && fromFinal >= 10 && delta(early,settled,index) < 8) growing++;
      };
      if (points.length) {
        const visited = new Set();
        for (const [px,py] of points) {
          for (let y = Math.max(0,span[1],Math.ceil(py * sy - 2.5)); y <= Math.min(middle.height - 1,span[3] - 1,Math.floor(py * sy + 2.5)); y++) {
            for (let x = Math.max(0,span[0],Math.ceil(px * sx - 2.5)); x <= Math.min(middle.width - 1,span[2] - 1,Math.floor(px * sx + 2.5)); x++) {
              const key = y * middle.width + x;
              if (!visited.has(key)) { visited.add(key); measure(x,y); }
            }
          }
        }
      } else {
        for (let y = Math.max(0,span[1]); y < Math.min(middle.height,span[3]); y++) for (let x = Math.max(0,span[0]); x < Math.min(middle.width,span[2]); x++) measure(x,y);
      }
      result[name] = { span, growing, fading, earlyMiddle };
    }
    return result;
  }, { frames, rects });
}

async function calligraphy(row, url, width, { diagram = false, control = false, reduce = false } = {}) {
  const ctx = await context(url, width, reduce ? 'reduce' : 'no-preference');
  try {
    const page = await ctx.newPage();
    const settings = await open(page, url, diagram ? '/skills/programming-basics?concept=flow-charts' : '/');
    if (diagram) await page.locator('[id="2a)-sample-flowchart"] svg path[fill="none"]').first().scrollIntoViewIfNeeded({ timeout });
    await settings.click();
    const menu = page.getByRole('menu');
    const appearance = menu.getByRole('menuitem', { name: 'Calligraphy', exact: true })
      .or(menu.getByRole('menuitemradio', { name: 'Calligraphy', exact: true }));
    await appearance.waitFor({ timeout });
    row.settingsBackdrop = await menu.evaluate(async list => {
      const paper = list.closest('.MuiPopover-paper');
      if (!paper) throw Error('The active Settings menu is missing its native popover paper');
      // Measure the fully opened paper, before Grow scales it on exit.
      const began = performance.now();
      while (performance.now() - began < 750) {
        const css = getComputedStyle(paper);
        if (css.transform === 'none' && Number(css.opacity) >= .99) break;
        await new Promise(requestAnimationFrame);
      }
      const bounds = paper.getBoundingClientRect().toJSON();
      const css = getComputedStyle(paper);
      return { bounds, radius: parseFloat(css.borderTopLeftRadius), transform: css.transform, opacity: Number(css.opacity), documentMs: performance.now() };
    });
    assert.ok(row.settingsBackdrop.bounds.width > 100 && row.settingsBackdrop.bounds.height > 100 &&
      row.settingsBackdrop.transform === 'none' && row.settingsBackdrop.opacity >= .99, 'Settings did not reach settled, unscaled popup geometry');
    await observeInk(page);
    const sourceReference = await page.screenshot();
    row.source = await png(`${row.id}-source.png`, sourceReference);
    const cdp = await ctx.newCDPSession(page);
    const captures = [];
    cdp.on('Page.screencastFrame', frame => {
      void cdp.send('Page.screencastFrameAck', { sessionId: frame.sessionId }).catch(() => {});
      if (frame.metadata.timestamp) captures.push({ at: frame.metadata.timestamp * 1000, data: frame.data });
    });
    await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 });
    await appearance.click();
    await page.waitForFunction(() => document.documentElement.dataset.theme === 'calligraphy', undefined, { timeout });
    if (!reduce) await page.waitForFunction(() => window.__artInk.ends.length > 0, undefined, { timeout });
    else await page.waitForTimeout(350);
    await cdp.send('Page.stopScreencast');
    row.ink = await page.evaluate(() => window.__artInk);
    row.inputs = await page.evaluate(() => window.__artInput);
    assert.ok(row.inputs.length >= 2 && row.inputs.slice(-2).every(event => event.trusted));
    const final = await page.screenshot();
    row.settled = await png(`${row.id}-settled.png`, final);
    const live = await page.evaluate(() => ({ overlay: document.querySelector('[data-paper-entrance]') !== null,
      writing: document.documentElement.hasAttribute('data-writing'), width: innerWidth, overflow: document.documentElement.scrollWidth - innerWidth }));
    row.settledState = live;
    assert.ok(!live.overlay && !live.writing && live.overflow <= 1);
    if (reduce) { assert.equal(row.ink.starts.length, 0); return; }
    assert.equal(row.ink.starts.length, 1);
    assert.equal(row.ink.ends.length, 1);
    const [start] = row.ink.starts;
    const [end] = row.ink.ends;
    assert.ok(end - start <= 1400, `${row.id} exceeded 1,400ms: ${end - start}`);
    row.compositor = captures.map(frame => Math.round(frame.at - start));
    const registration = await registerFrames(page, sourceReference.toString('base64'), final.toString('base64'), captures, start);
    row.registration = { landmarks: registration.landmarks, rows: registration.rows.map(({at,...rest}) => ({ elapsed: at - start, ...rest })) };
    assert.ok(registration.landmarks.length >= 5, 'Cannot identify five independent palette landmarks between Light and settled Calligraphy');
    const nearest = (t, lo, hi) => registration.frames.filter(frame => frame.at >= start + lo && frame.at <= Math.min(end,start + hi))
      .sort((a,b) => Math.abs(a.at - start - t) - Math.abs(b.at - start - t))[0];
    const early = nearest(75, 12, 220), middle = nearest(410, 250, 675);
    assert.ok(early && middle, 'Compositor did not capture genuine same-Calligraphy early and middle animation frames');
    row.early = { at: early.at - start, ...await png(`${row.id}-early.png`, Buffer.from(early.data, 'base64')) };
    row.middle = { at: middle.at - start, ...await png(`${row.id}-middle.png`, Buffer.from(middle.data, 'base64')) };
    const frames = row.ink.frames;
    const closed = path => path.pass === '0' && path.d && /^\s*M/i.test(path.d) && /A/i.test(path.d) && /Z\s*$/i.test(path.d) &&
      path.rect.width > 20 && path.rect.height > 16;
    const perimeters = frames.flatMap(frame => frame.paths.filter(closed));
    const glyphs = frames.flatMap(frame => frame.paths.filter(mark => mark.png));
    row.specimens = { perimeterParts: [...new Set(perimeters.map(mark => mark.part))], glyphs: glyphs.length };
    if (control) {
      assert.equal(perimeters.length, 0, 'The baseline already exposes the new closed perimeters');
      assert.equal(glyphs.length, 0, 'The baseline already exposes the new raster glyph stencil');
      row.expectedRed = 'missing closed perimeter and raster glyph stencil';
      return;
    }
    await menu.waitFor({ state: 'hidden', timeout });
    const popup = row.settingsBackdrop.bounds;
    const closeEnough = (a,b) => Math.abs(a - b) <= 1;
    const aligned = frames.flatMap(frame => frame.paths.filter(mark => mark.part === 'surface' && mark.pass === '0' &&
      closeEnough(mark.rect.x, popup.x + 1.05) && closeEnough(mark.rect.y, popup.y + 1.05) &&
      closeEnough(mark.rect.width, popup.width - 2.10) && closeEnough(mark.rect.height, popup.height - 2.10))
      .map(mark => ({ elapsedMs: frame.at - start, rect: mark.rect, path: mark.d })));
    row.settingsBackdrop.after = { menuHidden: !await menu.isVisible(), candidateSurfacePerimeters: perimeters.filter(mark => mark.part === 'surface').length,
      samples: frames.length, aligned };
    assert.deepEqual(aligned, [], `${row.id}: Calligraphy retraced the closed Settings popup as a paper surface`);
    if (diagram) assert.ok(perimeters.some(mark => mark.part === 'shell'), 'No real curved closed lesson shell perimeter');
    assert.ok(perimeters.some(mark => mark.part === 'surface' || mark.part === 'card'), 'No real curved closed card perimeter');
    assert.ok(perimeters.some(mark => mark.part === 'field' || mark.part === 'control'), 'No real curved closed control perimeter');
    assert.ok(glyphs.some(mark => mark.headingMark && mark.imageLength > 300 && mark.rect.width > 16 && mark.rect.height > 8 &&
      (mark.clip !== 'none' || mark.mask !== 'none' || mark.ancestryClip)), 'No sizeable raster glyph stencil attached to an SVG reveal');
    row.glyphAlpha = await page.evaluate(async () => Promise.all(window.__artGlyphAssets.map(async href => {
      const img = new Image(); img.src = href; await img.decode();
      const canvas = document.createElement('canvas'); canvas.width = img.width; canvas.height = img.height;
      const ctx = canvas.getContext('2d'); ctx.drawImage(img, 0, 0);
      const pixels = ctx.getImageData(0, 0, img.width, img.height).data;
      let full = 0, transparent = 0, intermediate = 0;
      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i] === 255) full++; else if (pixels[i] === 0) transparent++; else intermediate++;
      }
      return { width: img.width, height: img.height, full, transparent, intermediate };
    })));
    assert.ok(row.glyphAlpha.some(alpha => alpha.full > 10 && alpha.transparent > 20 && alpha.intermediate > 20),
      'Raster heading stencil has no real shaped, antialiased ink on a transparent backing');
    assert.ok(new Set(glyphs.map(mark => mark.clip)).size >= 3, 'Heading image clip did not progress through three computed reveal states');
    assert.ok([...perimeters, ...glyphs].every(mark => mark.hidden === 'true' && mark.pointer === 'none'));
    if (!diagram) {
      row.cardOwner = row.ink.owners?.find(({ box, radius }) => radius >= 3 && perimeters.some(({ part, rect }) =>
        part === 'surface' && Math.abs(rect.x - (box.x + 1.05)) < 1 && Math.abs(rect.y - (box.y + 1.05)) < 1 &&
        Math.abs(rect.width - (box.width - 2.1)) < 1 && Math.abs(rect.height - (box.height - 2.1)) < 1));
      assert.ok(row.cardOwner, 'Rounded overlay never traced the measured outer geometry of an actual marked landing card');
    }
    assert.ok(frames.some(frame => frame.heading?.text && frame.heading.visibility === 'visible' && Number(frame.heading.opacity) >= .99 && frame.heading.mask === 'none'));
    if (diagram) {
      const tracks = frames.flatMap(frame => frame.diagram).filter(mark => mark.nativeSibling && mark.hidden === 'true' && mark.pointer === 'none');
      const shapes = new Map();
      for (const mark of tracks) {
        const key = `${mark.tag}:${mark.d}:${Math.round(mark.rect.x)}:${Math.round(mark.rect.y)}`;
        const states = shapes.get(key) ?? new Set();
        if (Number.isFinite(mark.dash)) states.add(mark.dash);
        shapes.set(key, states);
      }
      assert.ok([...shapes.values()].some(dashes => dashes.size >= 3 && Math.max(...dashes) - Math.min(...dashes) >= .2),
        'No original native diagram sibling with visibly evolving decorative dash');
    }
    const nearestDOM = at => [...frames].sort((a,b) => Math.abs(a.at - at) - Math.abs(b.at - at))[0];
    const settledScroll = await page.evaluate(() => [scrollX, scrollY]);
    const expectedParts = ['glyph', 'perimeter', ...(diagram ? ['diagram'] : [])];
    row.rasterTrials = [];
    row.rasterWitnesses = {};
    row.raster = {};
    row.registeredSpecimens = {};
    // Use the same predeclared early and middle windows. Sample a bounded spread
    // across both so one fully drawn/stale compositor image cannot decide the
    // verdict. Never combine pixel counts from different phase pairs.
    const earlyFrames = [...new Set([early, nearest(35,12,220), nearest(155,12,220)].filter(Boolean))];
    const middleFrames = [...new Set([middle, nearest(310,250,675), nearest(525,250,675), nearest(610,250,675)].filter(Boolean))];
    const pairIndexes = [[0,0],[0,1],[1,1],[1,2],[2,2],[0,3],[1,0],[2,3]];
    const seen = new Set();
    for (const [ei,mi] of pairIndexes) {
      const a = earlyFrames[ei], b = middleFrames[mi];
      if (!a || !b || seen.has(`${a.at},${b.at}`)) continue;
      seen.add(`${a.at},${b.at}`);
      const nearEarly = nearestDOM(a.at), frame = nearestDOM(b.at);
      if (!nearEarly || !frame) continue;
      const earlyDistanceMs = Math.abs(nearEarly.at - a.at), middleDistanceMs = Math.abs(frame.at - b.at);
      const adjacent = frames.find(item => item !== frame && Math.abs(item.at - frame.at) <= 110);
      // Screen captures can precede the first in-page geometry sample. In that
      // case require a second actual sample near the middle to verify stability,
      // and retain the measured gap instead of labeling it an early DOM sample.
      const stable = earlyDistanceMs <= 95 ? nearEarly : adjacent;
      if (!stable || middleDistanceMs > 90 || ![stable, frame].every(item =>
        item.scroll.every((value,i) => Math.abs(value - settledScroll[i]) <= 1))) continue;
      const sample = (filter, part) => frame[part].filter(mark => filter(mark) && mark.rect.x >= 0 && mark.rect.y >= 0 &&
        mark.rect.x + mark.rect.width <= width && mark.rect.y + mark.rect.height <= (width > 500 ? 960 : 900) &&
        stable[part].some(earlier => earlier.tag === mark.tag && earlier.part === mark.part && earlier.pass === mark.pass && earlier.png === mark.png &&
          ['x','y','width','height'].every(key => Math.abs(earlier.rect[key] - mark.rect[key]) <= 1.5))).slice(0, 8);
      const specimens = { glyph: sample(mark => mark.png, 'paths'), perimeter: sample(mark => closed(mark) && (mark.part === 'surface' || mark.part === 'card'), 'paths'),
        diagram: diagram ? sample(mark => mark.nativeSibling && mark.points.length === 24, 'diagram') : [] };
      const indexed = Object.fromEntries(Object.entries(specimens).filter(([name]) => !row.rasterWitnesses[name])
        .flatMap(([name, marks]) => marks.map((mark,i) => [`${name}-${i}`, mark])));
      const raster = await rasterDifferences(page, [a.data, b.data, final.toString('base64')], indexed);
      const trail = { earlyMs: a.at - start, middleMs: b.at - start, earlyDistanceMs, middleDistanceMs,
        stableDOMMs: stable.at - start, middleDOMMs: frame.at - start, raster };
      row.rasterTrials.push(trail);
      for (const name of expectedParts) {
        if (row.rasterWitnesses[name]) continue;
        const hit = Object.entries(raster).find(([key, metric]) => key.startsWith(`${name}-`) && metric.growing >= 5 && metric.fading >= 5);
        if (!hit) continue;
        const [key, metric] = hit;
        const mark = indexed[key];
        row.registeredSpecimens[key] = { rect: mark.rect, part: mark.part, d: mark.d };
        row.raster[key] = metric;
        row.rasterWitnesses[name] = { key, trial: row.rasterTrials.length - 1,
          early: { at: a.at - start, ...await png(`${row.id}-${name}-registered-early.png`, Buffer.from(a.data, 'base64')) },
          middle: { at: b.at - start, ...await png(`${row.id}-${name}-registered-middle.png`, Buffer.from(b.data, 'base64')) } };
      }
      if (expectedParts.every(name => row.rasterWitnesses[name])) break;
    }
    for (const name of expectedParts) assert.ok(row.rasterWitnesses[name], `${row.id}: no registered distinct painted ${name} ink during the sweep`);
  } finally { await ctx.close(); }
}

const seasonalDates = { winter: '2026-01-15', spring: '2026-04-15', summer: '2026-07-15', autumn: '2026-10-15' };
async function seasonal(row, season, motion = 'animated', reduced = 'no-preference') {
  const ctx = await context(origin, 1440, reduced, motion);
  try {
    const page = await ctx.newPage();
    await page.clock.setFixedTime(new Date(`${seasonalDates[season]}T12:00:00Z`));
    const settings = await open(page, origin);
    const expected = reduced === 'reduce' ? 'still' : motion;
    const canvas = page.locator(`canvas[data-season="${season}"][data-motion="${expected}"]`);
    await canvas.waitFor({ timeout });
    const painted = await canvas.elementHandle();
    await page.waitForFunction(canvas => {
      const ctx = canvas.getContext('2d');
      if (!ctx || canvas.width < 100 || canvas.height < 100) return false;
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let painted = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 20 && ++painted >= 24) return true;
      return false;
    }, painted, { timeout });
    const sample = () => canvas.evaluate(node => {
      const { width, height } = node;
      const data = node.getContext('2d').getImageData(0, 0, width, height).data;
      const colors = new Map(), regions = new Set(), mixedAlpha = new Set();
      let ink = 0, signature = 2166136261;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 20) continue;
        const x = (i / 4) % width, y = Math.floor(i / (4 * width));
        const rgb = [data[i], data[i + 1], data[i + 2]].map(value => value >> 4).join(',');
        colors.set(rgb, (colors.get(rgb) ?? 0) + 1);
        regions.add(`${Math.floor(x / 60)},${Math.floor(y / 60)}`);
        mixedAlpha.add(data[i + 3]);
        signature = Math.imul(signature ^ i ^ (data[i] << 16 | data[i + 1] << 8 | data[i + 2]) ^ data[i + 3], 16777619);
        ink++;
      }
      const guard = document.querySelector('[data-seasonal-content]').getBoundingClientRect();
      const rects = [...document.querySelectorAll('[data-paper-surface],[data-seasonal-shelf],[data-seasonal-nook]')]
        .map(el => el.getBoundingClientRect()).filter(rect => rect.width >= 40 && rect.bottom >= 8 && rect.top < innerHeight - 8 &&
          rect.left + rect.width / 2 > guard.left + 30 && rect.right - rect.width / 2 < guard.right - 30).slice(0, 12);
      const alpha = (x,y) => data[(Math.floor(y * height / innerHeight) * width + Math.floor(x * width / innerWidth)) * 4 + 3];
      const clearedBands = rects.map(rect => {
        let hits = 0, sampled = 0;
        const x = Math.floor(rect.x + rect.width / 2);
        for (let y = Math.max(0,Math.floor(rect.top) - 15); y <= Math.min(innerHeight - 1,Math.ceil(rect.top) + 3); y++) {
          for (let px = x - 13; px <= x + 13; px++) { sampled++; if (alpha(px,y) >= 12) hits++; }
        }
        return { center: x, top: rect.top, hits, sampled };
      });
      let bottomCenter = 0;
      for (let x = Math.floor(innerWidth * .3); x < innerWidth * .7; x += 2) {
        for (let y = innerHeight - 65; y < innerHeight; y++) if (alpha(x,y) >= 12) bottomCenter++;
      }
      return { season: node.dataset.season, motion: node.dataset.motion, aria: node.getAttribute('aria-hidden'),
        pointer: getComputedStyle(node).pointerEvents, width, height, ink, signatures: [...colors].sort((a,b) => b[1] - a[1]).slice(0, 20),
        colorBins: colors.size, coverage: regions.size, alphaLevels: mixedAlpha.size, signature: signature >>> 0,
        date: new Date().toISOString(), clearedBands, bottomCenter };
    });
    row.initial = await sample();
    await page.waitForTimeout(1200);
    row.populated = await sample();
    row.image = await png(`${row.id}.png`, await page.screenshot());
    await page.waitForTimeout(320);
    row.later = await sample();
    assert.ok(row.populated.ink >= 30 && row.populated.alphaLevels >= 5 && row.populated.coverage >= 2,
      'Season scene did not produce visible textured airborne sprite silhouettes');
    for (const moment of [row.initial,row.populated,row.later]) {
      assert.ok(moment.clearedBands.length && moment.clearedBands.every(card => card.sampled > 25 && card.hits === 0) && moment.bottomCenter === 0,
        'Stationary Seasonal pixels appeared on a measured learner card edge or central page bottom');
    }
    assert.equal(row.initial.pointer, 'none');
    assert.equal(row.initial.aria, 'true');
    assert.equal(row.initial.date.slice(0, 10), seasonalDates[season]);
    if (expected === 'animated') assert.notEqual(row.populated.signature, row.later.signature, 'Season was marked animated without changing canvas pixels');
    else assert.equal(row.populated.signature, row.later.signature, 'Still or reduced-motion season continued painting changing pixels');
    await settings.click();
    const menu = page.getByRole('menu');
    await menu.waitFor({ timeout });
    row.input = await page.evaluate(() => window.__artInput.at(-1));
    assert.ok(row.input.trusted);
    await page.keyboard.press('Escape');
    await menu.waitFor({ state: 'hidden', timeout });
  } finally { await ctx.close(); }
}

async function seasonalInteraction(row) {
  const ctx = await context(origin, 1440, 'no-preference', 'animated');
  try {
    const page = await ctx.newPage();
    await page.clock.setFixedTime(new Date(`${seasonalDates.winter}T12:00:00Z`));
    const route = '/languages/python?concept=forloops';
    const settings = await open(page, origin, route);
    const scene = page.locator('canvas[data-season="winter"][data-motion="animated"]');
    await scene.waitFor({ timeout });
    const workbench = page.locator('[id="try-it:-interactive-for-loop"]');
    const next = workbench.getByRole('button', { name: 'Next Step', exact: true });
    await workbench.getByText('Create List:', { exact: true }).waitFor({ timeout });
    await next.scrollIntoViewIfNeeded();
    const canvas = await scene.elementHandle();
    await page.waitForFunction(canvas => {
      const pixels = canvas.getContext('2d')?.getImageData(0, 0, canvas.width, canvas.height).data;
      return pixels?.some((value, index) => index % 67 === 3 && index % 4 === 3 && value > 30);
    }, canvas, { timeout });
    row.control = await next.evaluate(button => {
      const canvas = document.querySelector('canvas[data-season]');
      const box = button.getBoundingClientRect();
      const backdrop = canvas.getBoundingClientRect();
      const ctx = canvas.getContext('2d');
      const points = [[.5,.5],[.2,.25],[.8,.25],[.2,.75],[.8,.75]].map(([dx,dy]) => {
        const x = box.left + dx * box.width, y = box.top + dy * box.height;
        const px = Math.floor((x - backdrop.left) * canvas.width / backdrop.width);
        const py = Math.floor((y - backdrop.top) * canvas.height / backdrop.height);
        return { x, y, hit: button.contains(document.elementFromPoint(x,y)),
          maxAlpha: Math.max(...[...ctx.getImageData(px - 3, py - 3, 7, 7).data].filter((_, i) => i % 4 === 3)) };
      });
      return { width: box.width, height: box.height, points, motion: canvas.dataset.motion, pointer: getComputedStyle(canvas).pointerEvents };
    });
    assert.ok(row.control.width >= 24 && row.control.height >= 24 && row.control.points.every(point => point.hit && point.maxAlpha === 0),
      'Seasonal ink overlaps protected pointer targets or obscures the exact Python control');
    await next.click();
    const advanced = workbench.getByText('Start For Loop:', { exact: true });
    await advanced.waitFor({ timeout });
    row.advanced = await advanced.innerText();
    row.workbench = await png(`${row.id}-workbench.png`, await page.screenshot());

    const dialog = page.getByRole('dialog', { name: 'Seasonal view' });
    const openSeasonal = async () => {
      await settings.click();
      await page.getByRole('menuitem', { name: 'Seasonal view', exact: true }).click();
      await dialog.waitFor({ timeout });
    };
    await page.evaluate(() => {
      window.__artStirs = [];
      window.addEventListener('pcv:seasonal:stir', () => window.__artStirs.push(performance.now()));
      window.__artSceneRaster = () => {
        const layer = document.querySelector('canvas[data-season]');
        const crop = { x: Math.floor(layer.width * .86), y: Math.floor(layer.height * .055),
          w: Math.floor(layer.width * .135), h: Math.floor(layer.height * .22) };
        return { crop, data: layer.getContext('2d').getImageData(crop.x, crop.y, crop.w, crop.h).data };
      };
    });
    await page.waitForFunction(() => {
      const { data } = window.__artSceneRaster();
      let count = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] >= 20 && ++count >= 35) return true;
      return false;
    }, undefined, { timeout });
    await page.evaluate(() => { window.__artBeforeStir = window.__artSceneRaster(); });
    row.before = await png(`${row.id}-before-stir.png`, await page.screenshot());
    await openSeasonal();
    const stir = dialog.getByRole('button', { name: 'Stir the flurries', exact: true });
    await stir.waitFor({ timeout });
    await stir.click();
    await dialog.waitFor({ state: 'hidden', timeout });
    await page.waitForFunction(() => window.__artStirs.length === 1);
    row.continuity = await page.evaluate(async () => {
      const first = performance.now();
      const { crop } = window.__artSceneRaster();
      const frames = [];
      let previous;
      for (let i = 0; i < 10; i++) {
        const { data } = window.__artSceneRaster();
        let populated = 0, delta = 0, nearby = 0;
        for (let index = 3; index < data.length; index += 4) {
          if (data[index] >= 20) {
            populated++;
            if (previous) {
              const pixel = (index - 3) / 4, x = pixel % crop.w, y = Math.floor(pixel / crop.w);
              let close = false;
              for (let dy = -7; dy <= 7 && !close; dy++) for (let dx = -9; dx <= 9; dx++) {
                if (x + dx >= 0 && x + dx < crop.w && y + dy >= 0 && y + dy < crop.h &&
                  previous[((y + dy) * crop.w + x + dx) * 4 + 3] >= 20) { close = true; break; }
              }
              if (close) nearby++;
            }
          }
          if (previous && Math.abs(data[index] - previous[index]) >= 16) delta++;
        }
        frames.push({ ms: performance.now() - first, sinceStirMs: performance.now() - window.__artStirs.at(-1), populated, nearby, delta });
        previous = data;
        if (i < 9) await new Promise(resolve => setTimeout(resolve, 64));
      }
      return { crop, frames };
    });
    const pairs = row.continuity.frames.slice(1).filter((frame,i) => frame.ms - row.continuity.frames[i].ms <= 150 && frame.delta > 0);
    assert.ok(pairs.length >= 3 && pairs.every(frame => frame.populated >= 15 && frame.nearby / frame.populated >= .58),
      'Native Stir did not give a continuously painted response across multiple sub-150ms frames');
    await page.waitForTimeout(230);
    row.stir = await page.evaluate(() => {
      const before = window.__artBeforeStir.data, now = window.__artSceneRaster().data;
      let changed = 0, fresh = 0;
      for (let i = 3; i < Math.min(before.length, now.length); i += 4) {
        if (Math.abs(before[i] - now[i]) >= 16) changed++;
        if (before[i] < 8 && now[i] >= 24) fresh++;
      }
      return { changed, fresh, events: window.__artStirs, trusted: window.__artInput.at(-1)?.trusted };
    });
    row.after = await png(`${row.id}-after-stir.png`, await page.screenshot());
    assert.ok(row.stir.trusted && row.stir.events.length === 1 && row.stir.changed >= 30 && row.stir.fresh >= 15,
      'Trusted native Stir action did not coincide with newly painted winter Canvas pixels');
    await openSeasonal();
    await dialog.getByRole('radio', { name: 'Off', exact: true }).click();
    await dialog.getByRole('button', { name: 'Done', exact: true }).click();
    await scene.waitFor({ state: 'detached', timeout });
    row.off = await page.evaluate(() => ({ canvas: document.querySelectorAll('canvas[data-season]').length,
      preference: localStorage.getItem('pcv:seasonal:mode') }));
    assert.deepEqual(row.off, { canvas: 0, preference: 'off' });
    assert.ok(await advanced.isVisible());

    const compact = await page.goto(new URL(`${route}&embed=1`, origin).href, { waitUntil: 'load', timeout: 15000 });
    assert.equal(compact.status(), 200);
    await page.getByRole('heading', { name: 'Try It: Interactive For Loop' }).waitFor({ timeout });
    await page.waitForTimeout(500);
    row.compact = await page.evaluate(() => ({ canvas: document.querySelectorAll('canvas[data-season]').length,
      preference: localStorage.getItem('pcv:seasonal:mode'), path: location.pathname + location.search }));
    assert.equal(row.compact.preference, 'animated');
    assert.equal(row.compact.canvas, 0);
    row.compactImage = await png(`${row.id}-compact.png`, await page.screenshot());
  } finally { await ctx.close(); }
}

async function coldWinter(row) {
  const ctx = await context(origin, 1440, 'no-preference', 'animated');
  try {
    await ctx.addInitScript(() => {
      window.__artColdWinter = { frames: [] };
      let initial;
      let last = 0;
      function sample(now) {
        const canvas = document.querySelector('canvas[data-season=winter][data-motion=animated]');
        if (!canvas || canvas.width !== 1440 || canvas.height !== 960 || now - last < 76) { requestAnimationFrame(sample); return; }
        last = now;
        initial ??= now;
        const age = now - initial;
        // Start outside the learning column, away from floating top-right Settings,
        // and exclude the ground reserve where stationery art is intentional.
        const x = Math.floor(canvas.width * .91), width = Math.floor(canvas.width * .05);
        const height = Math.floor(canvas.height * .78);
        const ctx = canvas.getContext('2d');
        if (!ctx) { requestAnimationFrame(sample); return; }
        const rgba = ctx.getImageData(x, 0, width, height).data;
        const mask = new Uint8Array(width * height);
        const bands = Array(6).fill(0);
        const box = canvas.getBoundingClientRect();
        for (let i = 0; i < mask.length; i++) if (rgba[4 * i + 3] >= 23) {
          mask[i] = 1;
          const yCSS = Math.floor(i / width) * box.height / canvas.height;
          bands[Math.min(bands.length - 1, Math.floor(yCSS / 42))]++;
        }
        const components = [];
        for (let i = 0; i < mask.length; i++) {
          if (!mask[i]) continue;
          mask[i] = 0;
          const queue = [i];
          let left = width, right = 0, top = height, bottom = 0, xx = 0, yy = 0;
          for (let j = 0; j < queue.length; j++) {
            const node = queue[j], cx = node % width, cy = Math.floor(node / width);
            left = Math.min(left,cx); right = Math.max(right,cx); top = Math.min(top,cy); bottom = Math.max(bottom,cy);
            xx += cx; yy += cy;
            for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
              const nx = cx + dx, ny = cy + dy, at = ny * width + nx;
              if (nx >= 0 && nx < width && ny >= 0 && ny < height && mask[at]) { mask[at] = 0; queue.push(at); }
            }
          }
          if (queue.length >= 5) components.push({ left: left + x, top, width: right - left + 1, height: bottom - top + 1,
            pixels: queue.length, x: x + xx / queue.length, y: yy / queue.length });
        }
        window.__artColdWinter.frames.push({ age, canvas: [canvas.width, canvas.height], crop: [x,0,width,height], bands, components });
        if (age < 2775) requestAnimationFrame(sample); else window.__artColdWinter.complete = true;
      }
      requestAnimationFrame(sample);
    });
    const page = await ctx.newPage();
    await page.clock.setFixedTime(new Date(`${seasonalDates.winter}T12:00:00Z`));
    const response = await page.goto(origin, { waitUntil: 'domcontentloaded', timeout: 25000 });
    assert.equal(response.status(), 200);
    await page.waitForFunction(() => window.__artColdWinter?.frames.length >= 1, undefined, { timeout });
    row.initial = await png(`${row.id}-first.png`, await page.screenshot());
    await page.waitForFunction(() => window.__artColdWinter?.frames.some(frame => frame.age >= 900), undefined, { timeout });
    row.entering = await png(`${row.id}-entering.png`, await page.screenshot());
    await page.waitForFunction(() => window.__artColdWinter?.complete, undefined, { timeout });
    row.final = await png(`${row.id}-descending.png`, await page.screenshot());
    row.series = await page.evaluate(() => window.__artColdWinter.frames);
    const initial = row.series[0];
    assert.deepEqual(initial.canvas, [1440, 960], 'Cold start must use the same measured viewport and canvas pixels throughout');
    assert.ok(row.series.every(frame => frame.canvas[0] === 1440 && frame.canvas[1] === 960 && frame.bands[5] === 0));
    const firstInk = row.series.find(frame => frame.components.length);
    assert.ok(firstInk && firstInk.age <= 1800 && firstInk.components.every(item => item.top + item.height <= 42),
      'The first real falling ink materialized away from the top or never entered');
    const descending = row.series.find(frame => frame.age > 1500 && frame.components.some(component => component.top >= 42));
    assert.ok(descending, 'No real falling stencil progressed from the upper band into the next band');
    const compact = row.series.filter(frame => frame.age > firstInk.age && frame.age <= 2750).flatMap(frame => frame.components);
    assert.ok(compact.length >= 8 && compact.every(item => item.width <= 18 && item.height <= 18),
      'Cold falling ink left elongated connected trails in a clear lane');
    const motions = row.series.slice(1).flatMap((frame, i) => {
      const previous = row.series[i];
      if (frame.age - previous.age > 160) return [];
      return frame.components.flatMap(active => previous.components.filter(past => Math.abs(active.x - past.x) <= 7 && active.y - past.y > .4 &&
        active.y - past.y <= 11 && active.y - past.y >= 3 && (active.top - past.top >= 2)).map(past => ({ active, past })));
    });
    row.proof = { firstInkAge: firstInk.age, descendingAge: descending.age, maximumWidth: Math.max(...compact.map(item => item.width)),
      maximumHeight: Math.max(...compact.map(item => item.height)), motionMatches: motions.length };
    assert.ok(motions.length >= 3, 'No continuous real downward particle movement across short neighboring frames');
  } finally { await ctx.close(); }
}

async function winterExits(row) {
  const ctx = await context(origin, 1440, 'no-preference', 'animated');
  try {
    const page = await ctx.newPage();
    // Shorten only this separate viewport so a genuine fall reaches its end in
    // runner time. Date is pinned while browser animation time remains native.
    await page.setViewportSize({ width: 1440, height: 360 });
    await page.clock.setFixedTime(new Date(`${seasonalDates.winter}T12:00:00Z`));
    const response = await page.goto(origin, { waitUntil: 'domcontentloaded', timeout: 25000 });
    assert.equal(response.status(), 200);
    const canvas = page.locator('canvas[data-season=winter][data-motion=animated]');
    const node = await canvas.elementHandle({ timeout });
    await page.waitForFunction(canvas => canvas.width === 1440 && canvas.height === 360, node, { timeout });
    await page.evaluate(() => {
      window.__artBottomPixels = () => {
        const canvas = document.querySelector('canvas[data-season=winter]');
        const ctx = canvas.getContext('2d');
        const crop = { x: 1235, y: 332, w: 190, h: 28 };
        const rgba = ctx.getImageData(crop.x,crop.y,crop.w,crop.h).data;
        const center = ctx.getImageData(390, 332, 660, 28).data;
        const points = new Set();
        for (let i = 3; i < rgba.length; i += 4) if (rgba[i] >= 20) points.add((i - 3) / 4);
        let centerInk = 0;
        for (let i = 3; i < center.length; i += 4) if (center[i] >= 12) centerInk++;
        return { crop, points, centerInk, ms: performance.now() };
      };
      const early = window.__artBottomPixels();
      window.__artBottomStart = { ...early, points: early.points.size };
    });
    row.early = await page.evaluate(() => window.__artBottomStart);
    assert.equal(row.early.points, 0, 'The lower gutter already had bottom paint at cold start');
    assert.equal(row.early.centerInk, 0);
    await page.waitForFunction(() => window.__artBottomPixels().points.size >= 10, undefined, { timeout: 16000 });
    await page.evaluate(() => { window.__artBottomEntering = window.__artBottomPixels(); });
    row.entering = await png(`${row.id}-entering.png`, await page.screenshot());
    row.trace = await page.evaluate(async () => {
      const first = window.__artBottomEntering;
      let persistent = new Set(first.points);
      const frames = [];
      for (let i = 0; i < 7; i++) {
        await new Promise(resolve => setTimeout(resolve, 155));
        const frame = window.__artBottomPixels();
        persistent = new Set([...persistent].filter(point => frame.points.has(point)));
        frames.push({ ms: frame.ms, pixels: frame.points.size, centerInk: frame.centerInk,
          originallyOccupied: [...first.points].filter(point => frame.points.has(point)).length, persistent: persistent.size });
      }
      return { entering: { crop: first.crop, pixels: first.points.size, ms: first.ms }, frames };
    });
    row.after = await png(`${row.id}-later.png`, await page.screenshot());
    assert.ok(row.trace.entering.pixels >= 5 && row.trace.frames.every(frame => frame.centerInk === 0));
    const final = row.trace.frames.at(-1);
    assert.ok(final.persistent === 0 && final.originallyOccupied <= row.trace.entering.pixels * .15,
      'Pixels remained fixed on the bottom gutter after the airborne particles should have cleared');
  } finally { await ctx.close(); }
}

async function compactCalligraphy(row) {
  const ctx = await context(origin, 320, 'no-preference', 'animated', true);
  try {
    const page = await ctx.newPage();
    const settings = await open(page, origin);
    await settings.click();
    const menu = page.getByRole('menu');
    const option = menu.getByRole('menuitem', { name: 'Calligraphy', exact: true })
      .or(menu.getByRole('menuitemradio', { name: 'Calligraphy', exact: true }));
    await observeInk(page);
    await option.click();
    await page.waitForFunction(() => document.documentElement.dataset.theme === 'calligraphy' &&
      localStorage.getItem('pcv:theme') === 'calligraphy' && document.cookie.includes('pcv_theme=calligraphy'), undefined, { timeout });
    await menu.waitFor({ state: 'hidden', timeout });
    await page.waitForFunction(() => window.__artInk.ends.length === 1 && !document.documentElement.hasAttribute('data-writing'), undefined, { timeout });
    row.selection = await page.evaluate(() => ({ theme: document.documentElement.dataset.theme, inputs: window.__artInput,
      store: localStorage.getItem('pcv:theme'), cookie: document.cookie.split('; ').find(value => value.startsWith('pcv_theme=')),
      starts: window.__artInk.starts, ends: window.__artInk.ends }));
    assert.ok(row.selection.inputs.length >= 2 && row.selection.inputs.slice(-2).every(input => input.trusted));

    await ctx.addInitScript(() => {
      if (new URL(location.href).searchParams.get('embed') !== '1') return;
      const selector = '[data-writing], [data-paper-entrance], [data-brush-heading]';
      const matches = node => node instanceof Element && (node.matches(selector) || node.querySelector(selector));
      const witness = window.__artCompact = { installedAt: performance.now(), changes: [], initial: Boolean(document.querySelector(selector)) };
      new MutationObserver(changes => {
        for (const change of changes) {
          if (change.type === 'attributes') witness.changes.push({ kind: change.attributeName, at: performance.now() });
          else if ([...change.addedNodes].some(matches)) witness.changes.push({ kind: 'decorative node', at: performance.now() });
        }
      }).observe(document, { subtree: true, childList: true, attributes: true,
        attributeFilter: ['data-writing', 'data-paper-entrance', 'data-brush-heading'] });
    });
    const response = await page.goto(new URL('/languages/python?concept=forloops&embed=1', origin).href,
      { waitUntil: 'load', timeout: 25000 });
    assert.equal(response.status(), 200);
    assert.match(await response.text(), /<html[^>]+data-theme="calligraphy"/i, 'Compact server-rendered theme lost the persisted preference');
    const seen = await page.evaluate(() => performance.now());
    const workbench = page.locator('[id="try-it:-interactive-for-loop"]');
    await workbench.getByRole('heading', { name: 'Try It: Interactive For Loop' }).waitFor({ timeout });
    const intro = workbench.getByText('Create List:', { exact: true });
    await intro.waitFor({ timeout });
    await page.waitForFunction(begin => performance.now() - begin >= 1800, seen, { timeout });
    const next = workbench.getByRole('button', { name: 'Next Step', exact: true });
    await next.scrollIntoViewIfNeeded();
    row.control = await next.evaluate(button => {
      const rect = button.getBoundingClientRect();
      return { width: rect.width, height: rect.height, viewport: innerWidth,
        hit: button.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)) };
    });
    assert.ok(row.control.viewport === 320 && row.control.width >= 24 && row.control.height >= 24 && row.control.hit);
    await next.click();
    const advanced = workbench.getByText('Start For Loop:', { exact: true });
    await advanced.waitFor({ timeout });
    row.final = await page.evaluate(begin => ({ witness: window.__artCompact, dwellMs: performance.now() - begin,
      theme: document.documentElement.dataset.theme, mediaReduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
      persisted: localStorage.getItem('pcv:theme'), seasonal: localStorage.getItem('pcv:seasonal:mode'),
      active: document.querySelectorAll('[data-writing], [data-paper-entrance], [data-brush-heading]').length,
      seasonalCanvas: document.querySelectorAll('canvas[data-season]').length, click: window.__artInput.at(-1) }), seen);
    row.advanced = await advanced.innerText();
    row.image = await png('ink-compact-320.png', await page.screenshot());
    assert.ok(row.final.witness && !row.final.witness.initial && row.final.witness.changes.length === 0 && row.final.active === 0 &&
      row.final.dwellMs >= 1800 && !row.final.mediaReduced && row.final.click.trusted);
    assert.equal(row.final.theme, 'calligraphy');
    assert.equal(row.final.persisted, 'calligraphy');
    assert.equal(row.final.seasonal, 'animated');
    assert.equal(row.final.seasonalCanvas, 0);
  } finally { await ctx.close(); }
}

try {
  await run('ink-1440', row => calligraphy(row, origin, 1440));
  await run('ink-320', row => calligraphy(row, origin, 320));
  await run('ink-flowchart', row => calligraphy(row, origin, 1440, { diagram: true }));
  await run('ink-reduced', async row => {
    await calligraphy(row, origin, 1440, { reduce: true });
    row.compact = {};
    await compactCalligraphy(row.compact);
  });
  if (baseline) await run('baseline-expected-red', row => calligraphy(row, baseline, 1440, { control: true }));
  for (const season of Object.keys(seasonalDates)) await run(`season-${season}`, row => seasonal(row, season));
  await run('season-winter-still', row => seasonal(row, 'winter', 'still'));
  await run('season-winter-reduced', row => seasonal(row, 'winter', 'animated', 'reduce'));
  await run('season-interaction', seasonalInteraction);
  await run('season-winter-cold', coldWinter);
  await run('season-winter-exit', winterExits);
  const animated = report.cases.filter(row => /^season-(winter|spring|summer|autumn)$/.test(row.id) && row.populated);
  if (animated.length === 4) await run('seasons-distinct', async row => {
    row.palette = animated.map(({ id, populated }) => ({ id, colors: populated.signatures }));
    const core = Object.fromEntries(row.palette.map(entry => [entry.id, entry.colors[0][0].split(',').map(Number)]));
    const [wr,wg,wb] = core['season-winter'];
    const [sr,sg,sb] = core['season-spring'];
    const [mr,mg,mb] = core['season-summer'];
    const [ar,ag,ab] = core['season-autumn'];
    assert.ok(wb > wr && wb >= wg && sr > sg && sb >= sg && mr >= mg && mg > mb && ar > ag && ag >= ab,
      'Actual airborne sprites did not establish the winter blue, spring pink, summer gold and autumn warm palettes');
  });
  for (const id of requested) assert.ok(report.cases.some(row => row.id === id), `Unknown or unavailable ART_CASES entry ${id}`);
} finally {
  await chrome.close();
  await writeFile(resolve(output, 'art-observations.json'), JSON.stringify(report, null, 2));
}
if (report.cases.some(row => row.status === 'failed')) process.exitCode = 1;
