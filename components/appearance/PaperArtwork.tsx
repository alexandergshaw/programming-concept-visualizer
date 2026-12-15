'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

const SVG = 'http://www.w3.org/2000/svg';
const initialPaintWindow = 800;
const maxFrameAge = 50;
const stages = [
  ['shell', 'header, .MuiAppBar-root, aside', 0],
  ['heading', 'h1, h2, h3', 40],
  ['reading', 'p, [data-instruction]', 70],
  ['surface', '[data-seasonal-shelf], .MuiPaper-root, [data-visual-scene]', 105],
  ['field', 'input, button, textarea, [role="button"]', 115],
  ['canvas', 'canvas:not([data-season])', 145],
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
  const sign = rtl ? -1 : 1;
  const contours: { brush: SVGPathElement; surface: Element; part: string; pass: number }[] = [];

  const position = ({ brush, surface, part, pass }: (typeof contours)[number], bounds: DOMRect) => {
    const x = rtl ? bounds.right - 3 : bounds.left + 3;
    const length = Math.min(part === 'heading' ? 170 : 112, bounds.width * (part === 'field' ? .46 : .66));
    const baseline = bounds.bottom + 2 + pass * 1.5;
    const span = length * (1 - pass * .16) * sign;
    brush.setAttribute('d', `M ${x} ${baseline} Q ${x + span * .35} ${baseline - 3 - pass} ${x + span} ${baseline - 1}`);
  };

  for (const [part, selector, delay] of stages) {
    let count = 0;
    for (const surface of document.querySelectorAll(selector)) {
      if (count >= 4) break;
      const bounds = surface.getBoundingClientRect();
      if (bounds.bottom < 16 || bounds.bottom > innerHeight - 4 || bounds.width < 24 || bounds.height < 9) continue;
      if (part === 'field' && surface.contains(document.activeElement)) continue;
      for (const pass of [0, 1]) {
        const brush = document.createElementNS(SVG, 'path');
        brush.dataset.brushLine = part;
        brush.setAttribute('pathLength', '1');
        const contour = { brush, surface, part, pass };
        position(contour, bounds);
        contours.push(contour);
        brush.setAttribute('stroke-width', part === 'heading' && pass === 0 ? '2.7' : pass === 0 ? '1.75' : '.7');
        brush.style.setProperty('--ink-delay', `${delay + count * 9 + pass * 19}ms`);
        overlay.append(brush);
      }
      count++;
    }
  }
  host.append(overlay);
  let frame: number | undefined;
  const align = () => {
    if (frame !== undefined) return;
    frame = window.requestAnimationFrame(() => {
      frame = undefined;
      const bounds = new Map<Element, DOMRect>();
      for (const contour of contours) {
        if (!contour.brush.isConnected) continue;
        const rect = bounds.get(contour.surface) ?? contour.surface.getBoundingClientRect();
        bounds.set(contour.surface, rect);
        position(contour, rect);
      }
    });
  };
  const finishField = (event: FocusEvent) => {
    if (!(event.target instanceof Element)) return;
    for (const { brush, surface, part } of contours) {
      if (part === 'field' && surface.contains(event.target)) brush.remove();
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
  const selector = ':is(main, [data-seasonal-content], [data-visual-scene]) svg:not([class*="MuiSvgIcon"]) :is(path, line, polyline, circle, rect)';
  for (const mark of document.querySelectorAll<SVGGeometryElement>(selector)) {
    if (staged.length === 90) break;
    if (typeof mark.getTotalLength !== 'function') continue;
    const bounds = mark.ownerSVGElement?.getBoundingClientRect();
    if (!bounds || bounds.bottom < 0 || bounds.top > window.innerHeight) continue;
    const style = getComputedStyle(mark);
    if (style.stroke === 'none' || style.strokeDasharray !== 'none' || style.fill !== 'none') continue;
    const length = mark.getTotalLength();
    if (length > 0 && Number.isFinite(length)) {
      const ink = mark.cloneNode(false) as SVGGeometryElement;
      for (const attribute of ['id', 'role', 'tabindex', 'marker-start', 'marker-mid', 'marker-end']) ink.removeAttribute(attribute);
      ink.setAttribute('aria-hidden', 'true');
      ink.setAttribute('focusable', 'false');
      ink.setAttribute('pathLength', '1');
      ink.setAttribute('stroke-width', `${Math.min(7, Math.max(1.8, Number.parseFloat(style.strokeWidth) + .55))}`);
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
    let startupFrame: number | undefined;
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
    const afterLoad = () => {
      startupTimer = window.setTimeout(queueEntrance, Math.max(0, initialPaintWindow - performance.now()));
    };
    if (document.readyState !== 'complete') {
      window.addEventListener('load', afterLoad, { once: true });
    } else if (performance.now() < initialPaintWindow) {
      afterLoad();
    } else {
      queueEntrance();
    }
    return () => {
      window.removeEventListener('load', afterLoad);
      if (startupTimer !== undefined) window.clearTimeout(startupTimer);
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
