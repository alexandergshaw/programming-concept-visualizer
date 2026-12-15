'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { readBrushCorners, roundedBrushPath, temporaryPortal } from './brushGeometry';
import { brushLettering, visibleHeadingFonts } from './brushLettering';

const SVG = 'http://www.w3.org/2000/svg';
const initialPaintWindow = 800;
const maxFrameAge = 50;
const stages = [
  ['shell', 'header, .MuiAppBar-root, .js-sidebar, aside', 3, 0],
  ['surface', '[data-paper-surface], .MuiPaper-root, [data-visual-scene]', 12, 55],
  ['field', 'input:not([type="radio"]), button, textarea, [role="button"]:not([data-paper-surface])', 9, 109],
  ['canvas', 'canvas:not([data-season])', 3, 155],
] as const;

function markMonospacedSurfaces() {
  const candidates = document.querySelectorAll<HTMLElement>('main :is(.MuiBox-root, .MuiTypography-root, [style*="font-family"])');
  const families = new Map<Element, string>();
  const familyOf = (node: Element) => {
    const family = families.get(node) ?? getComputedStyle(node).fontFamily;
    families.set(node, family);
    return family;
  };
  const marks = Array.from(candidates).filter((node) => {
    if (node.closest('pre, code, [data-code]')) return false;
    const family = familyOf(node);
    return /(?:mono|courier|consolas)/i.test(family) && (!node.parentElement || familyOf(node.parentElement) !== family);
  });
  const found = new Set(marks);
  const roots = marks.filter((node) => !node.parentElement || !found.has(node.parentElement));
  roots.forEach((node) => { node.dataset.inkCode = ''; });
  return () => roots.forEach((node) => { delete node.dataset.inkCode; });
}

function stageContours(host: HTMLDivElement) {
  const overlay = document.createElementNS(SVG, 'svg');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.setAttribute('focusable', 'false');
  overlay.setAttribute('viewBox', `0 0 ${innerWidth} ${innerHeight}`);
  overlay.dataset.paperEntrance = '';
  const rtl = getComputedStyle(document.documentElement).direction === 'rtl';
  const contours: { mark: SVGElement; surface: Element; tracksFocus: boolean; position: (bounds: DOMRect) => void }[] = [];
  const painted = new Set<Element>();
  const visible = (bounds: DOMRect) => bounds.bottom > 0 && bounds.top < innerHeight && bounds.right > 0 && bounds.left < innerWidth;

  for (const [part, selector, limit, delay] of stages) {
    let count = 0;
    for (const surface of document.querySelectorAll(selector)) {
      if (count >= limit) break;
      if (painted.has(surface) || surface.closest(temporaryPortal)) continue;
      const bounds = surface.getBoundingClientRect();
      if (!visible(bounds) || bounds.width < 24 || bounds.height < 14) continue;
      const tracksFocus = part === 'field' || surface.matches('[role="button"], .goal-face');
      if (tracksFocus && (surface.contains(document.activeElement) || surface.matches('label:focus-within .goal-face'))) continue;
      const style = getComputedStyle(surface);
      if (style.visibility !== 'visible' || style.opacity === '0') continue;
      const corners = readBrushCorners(style, bounds.width, bounds.height);
      for (const pass of [0, 1]) {
        const mark = document.createElementNS(SVG, 'path');
        mark.dataset.brushLine = part;
        mark.dataset.brushPass = String(pass);
        mark.setAttribute('pathLength', '1');
        mark.setAttribute('stroke-width', pass ? '1' : part === 'field' ? '2.1' : '2.8');
        mark.style.setProperty('--ink-delay', `${delay + count * 10 + pass * 23}ms`);
        const position = (box: DOMRect) => mark.setAttribute('d', roundedBrushPath(box, corners, pass ? 3.1 : 1.05, rtl));
        position(bounds);
        contours.push({ mark, surface, tracksFocus, position });
        overlay.append(mark);
      }
      painted.add(surface);
      count++;
    }
  }

  let headingCount = 0;
  for (const heading of document.querySelectorAll<HTMLElement>('h1, h2, h3')) {
    if (headingCount >= 8) break;
    if (heading.closest(temporaryPortal)) continue;
    const bounds = heading.getBoundingClientRect();
    if (!visible(bounds) || bounds.height < 12) continue;
    const lettering = brushLettering(heading, bounds);
    if (!lettering) continue;
    const mark = document.createElementNS(SVG, 'image');
    mark.dataset.brushHeading = rtl ? 'rtl' : 'ltr';
    mark.setAttribute('href', lettering.source);
    mark.setAttribute('width', String(lettering.width));
    mark.setAttribute('height', String(lettering.height));
    mark.style.setProperty('--ink-delay', `${28 + headingCount++ * 24}ms`);
    const position = (box: DOMRect) => {
      mark.setAttribute('x', String(box.left + lettering.x));
      mark.setAttribute('y', String(box.top + lettering.y));
    };
    position(bounds);
    contours.push({ mark, surface: heading, tracksFocus: false, position });
    overlay.append(mark);
  }
  host.append(overlay);
  let frame: number | undefined;
  const align = () => {
    if (frame !== undefined) return;
    frame = window.requestAnimationFrame(() => {
      frame = undefined;
      const bounds = new Map<Element, DOMRect>();
      for (const contour of contours) {
        if (!contour.mark.isConnected) continue;
        const rect = bounds.get(contour.surface) ?? contour.surface.getBoundingClientRect();
        bounds.set(contour.surface, rect);
        contour.position(rect);
      }
    });
  };
  const finishField = (event: FocusEvent) => {
    if (!(event.target instanceof Element)) return;
    for (const { mark, surface, tracksFocus } of contours) {
      if (tracksFocus && (surface.contains(event.target) || surface.matches('label:focus-within .goal-face'))) mark.remove();
    }
  };
  // Keep existing strokes aligned with their source without restarting their animation.
  window.addEventListener('scroll', align, { capture: true, passive: true });
  document.addEventListener('focusin', finishField);
  return () => {
    window.removeEventListener('scroll', align, true);
    document.removeEventListener('focusin', finishField);
    if (frame !== undefined) window.cancelAnimationFrame(frame);
    overlay.remove();
  };
}

function stageLines() {
  const staged: SVGGeometryElement[] = [];
  const selector = ':is(main, [data-seasonal-content], [data-visual-scene]) svg:not([class*="MuiSvgIcon"]) :is(path, line, polyline, polygon, circle, ellipse, rect)';
  for (const mark of document.querySelectorAll<SVGGeometryElement>(selector)) {
    if (staged.length === 90) break;
    if (typeof mark.getTotalLength !== 'function') continue;
    const bounds = mark.getBoundingClientRect();
    if (bounds.bottom < 0 || bounds.top > innerHeight || bounds.right < 0 || bounds.left > innerWidth) continue;
    const style = getComputedStyle(mark);
    if (style.stroke === 'none' && style.fill === 'none') continue;
    if (mark.closest(`defs, clipPath, mask, marker, symbol, ${temporaryPortal}`) || style.visibility !== 'visible') continue;
    const length = mark.getTotalLength();
    if (length > 0 && Number.isFinite(length)) {
      const ink = mark.cloneNode(false) as SVGGeometryElement;
      for (const attribute of ['id', 'role', 'tabindex', 'marker-start', 'marker-mid', 'marker-end']) ink.removeAttribute(attribute);
      ink.setAttribute('aria-hidden', 'true');
      ink.setAttribute('focusable', 'false');
      ink.setAttribute('pathLength', '1');
      ink.style.strokeWidth = String(Math.min(7, Math.max(2.2, (Number.parseFloat(style.strokeWidth) || 0) + .55)));
      ink.style.stroke = 'var(--accent-strong)';
      ink.style.fill = 'none';
      ink.style.pointerEvents = 'none';
      ink.style.setProperty('--ink-delay', '105ms');
      ink.dataset.brushLine = 'diagram';
      mark.after(ink);
      staged.push(ink);
    }
  }
  return () => staged.forEach((mark) => mark.remove());
}

export default function PaperArtwork({ calligraphy }: { calligraphy: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const search = useSearchParams();
  const lesson = search?.get('concept');
  const compact = search?.get('embed') === '1';

  useEffect(() => {
    let clear: (() => void) | undefined;
    const next = window.requestAnimationFrame(() => { clear = markMonospacedSurfaces(); });
    return () => { window.cancelAnimationFrame(next); clear?.(); };
  }, [calligraphy, pathname, lesson]);

  useEffect(() => {
    const html = document.documentElement;
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!calligraphy || !host.current || compact || window.self !== window.top || motion?.matches) {
      delete html.dataset.writing;
      return;
    }
    let stopEntrance: (() => void) | undefined;
    let startupTimer: number | undefined;
    let fontTimer: number | undefined;
    let startupFrame: number | undefined;
    let cancelled = false;
    const start = () => {
      if (!host.current || motion?.matches) return;

      const cleanups: (() => void)[] = [];
      const stop = () => {
        window.clearTimeout(timer);
        motion?.removeEventListener?.('change', stop);
        window.removeEventListener('resize', stop);
        delete html.dataset.writing;
        for (const clear of cleanups.splice(0)) clear();
      };
      const timer = window.setTimeout(stop, 980);
      stopEntrance = stop;
      cleanups.push(stageLines());
      // MUI restores attributes on body siblings after Settings closes. Keep the
      // decorative SVG's own aria-hidden on a nested element.
      cleanups.push(stageContours(host.current));
      html.dataset.writing = '';
      motion?.addEventListener?.('change', stop);
      window.addEventListener('resize', stop, { once: true });
    };
    const startOnFreshFrame: FrameRequestCallback = (frameTime) => {
      // Chrome can resume an old animation tick after lesson startup blocks the
      // renderer. Starting CSS strokes on that tick can skip the visible ink.
      if (performance.now() - frameTime > maxFrameAge) {
        startupFrame = window.requestAnimationFrame(startOnFreshFrame);
        return;
      }
      start();
    };
    const queueEntrance = () => {
      startupFrame = window.requestAnimationFrame(startOnFreshFrame);
    };
    const prepareEntrance = () => {
      const fonts = document.fonts;
      if (!fonts) { queueEntrance(); return; }
      const pending = Array.from(visibleHeadingFonts())
        .filter(([font, text]) => !fonts.check(font, text));
      if (!pending.length) { queueEntrance(); return; }

      // On a theme switch the new heading face may have only just been requested.
      const settle = () => {
        if (cancelled || fontTimer === undefined) return;
        window.clearTimeout(fontTimer);
        fontTimer = undefined;
        queueEntrance();
      };
      fontTimer = window.setTimeout(settle, 750);
      void Promise.allSettled(pending.map(([font, text]) => fonts.load(font, text))).then(settle);
    };
    const afterLoad = () => {
      startupTimer = window.setTimeout(prepareEntrance, Math.max(0, initialPaintWindow - performance.now()));
    };
    if (document.readyState !== 'complete') {
      window.addEventListener('load', afterLoad, { once: true });
    } else if (performance.now() < initialPaintWindow) {
      afterLoad();
    } else {
      prepareEntrance();
    }
    return () => {
      cancelled = true;
      window.removeEventListener('load', afterLoad);
      if (startupTimer !== undefined) window.clearTimeout(startupTimer);
      if (fontTimer !== undefined) window.clearTimeout(fontTimer);
      if (startupFrame !== undefined) window.cancelAnimationFrame(startupFrame);
      stopEntrance?.();
    };
  }, [calligraphy, compact, pathname, lesson]);

  if (!calligraphy) return null;
  return (
    <div ref={host} style={{ display: 'contents' }}>
      <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
        <defs>
          <filter id="pcv-brush-edge" x="-3%" y="-3%" width="106%" height="106%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency=".105 .23" numOctaves="2" seed="4" result="grain" />
            <feDisplacementMap in="SourceGraphic" in2="grain" scale="1.05" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
    </div>
  );
}
