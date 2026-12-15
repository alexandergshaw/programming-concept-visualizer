'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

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
      mark.style.setProperty('--ink-length', `${Math.ceil(length)}px`);
      mark.dataset.brushLine = '';
      staged.push(mark);
    }
  }
  return () => {
    staged.forEach((mark) => {
      delete mark.dataset.brushLine;
      mark.style.removeProperty('--ink-length');
    });
  };
}

export default function PaperArtwork() {
  const pathname = usePathname();
  const search = useSearchParams();
  const lesson = search?.get('concept');
  const compact = search?.get('embed') === '1';

  useEffect(() => {
    const html = document.documentElement;
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (compact || window.self !== window.top || motion?.matches) {
      delete html.dataset.writing;
      return;
    }
    html.dataset.writing = '';
    const clearLines = stageLines();
    const stop = () => {
      delete html.dataset.writing;
      clearLines();
    };
    const timer = window.setTimeout(stop, 1100);
    motion?.addEventListener?.('change', stop);
    return () => {
      window.clearTimeout(timer);
      motion?.removeEventListener?.('change', stop);
      stop();
    };
  }, [compact, pathname, lesson]);

  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
      <defs>
        <filter id="pcv-brush-edge" x="-3%" y="-3%" width="106%" height="106%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".105 .23" numOctaves="2" seed="4" result="grain" />
          <feDisplacementMap in="SourceGraphic" in2="grain" scale="1.05" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}
