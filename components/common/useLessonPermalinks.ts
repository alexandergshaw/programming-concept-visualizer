import { useEffect, type RefObject } from 'react';

const headingSelector = 'h1, h2, h3, h4, h5, h6, [role="heading"]';
const anchorSelector = '.topic-section-anchor, [data-lesson-anchor]';
const excluded = '[data-no-permalink], [aria-hidden="true"], a, button, summary';

function headingSlug(title: string) {
  return title.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
}

function addHeadingLinks(content: HTMLElement) {
  for (const heading of content.querySelectorAll<HTMLElement>(headingSelector)) {
    if (heading.closest(excluded) || heading.querySelector(':scope > .lesson-permalink') ||
        heading.nextElementSibling?.matches('.lesson-permalink')) continue;

    const title = heading.textContent?.trim().replace(/\s+/g, ' ');
    if (!title || !/\p{L}/u.test(title)) continue;

    const base = headingSlug(title);
    const legacySection = heading.hasAttribute('data-section-title') ? heading.parentElement : null;
    let id = heading.id || base;
    if (!heading.id) {
      let occupied = document.getElementById(id);
      let suffix = 2;
      while (occupied && occupied !== legacySection) {
        id = `${base}-${suffix++}`;
        occupied = document.getElementById(id);
      }
      // Keep old IDs used by the table of contents and previously shared links.
      if (occupied !== legacySection || !legacySection) heading.id = id;
    }

    heading.dataset.lessonAnchor = '';
    heading.tabIndex = -1;
    if (!heading.hasAttribute('aria-label') && !heading.hasAttribute('aria-labelledby')) {
      heading.setAttribute('aria-label', title);
    }

    const link = document.createElement('a');
    link.className = 'lesson-permalink';
    link.href = `#${encodeURIComponent(id)}`;
    link.setAttribute('aria-label', `Link to ${title}`);
    link.title = `Link to ${title}`;
    heading.append(link);
  }
}

function locateHeading(content: HTMLElement, hash: string) {
  if (!hash) return null;
  try {
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target || !content.contains(target) || !target.matches(anchorSelector)) return null;
    return target.matches(headingSelector) || target.hasAttribute('tabindex') ? target : target.querySelector<HTMLElement>(headingSelector) ?? target;
  } catch {
    return null;
  }
}

function scrollToHeading(target: HTMLElement, behavior: ScrollBehavior) {
  // scrollIntoView can also scroll the outer Blackboard page when framed.
  const margin = Number.parseFloat(window.getComputedStyle(target).scrollMarginTop);
  const top = window.scrollY + target.getBoundingClientRect().top - (Number.isFinite(margin) ? margin : 64);
  window.scrollTo({ top: Math.max(0, top), behavior });
}

export default function useLessonPermalinks(ref: RefObject<HTMLDivElement | null>, lesson?: string) {
  useEffect(() => {
    const content = ref.current;
    if (!content) return;

    let pendingHash = window.location.hash;
    let frame = 0;

    const update = () => {
      addHeadingLinks(content);
      const target = locateHeading(content, pendingHash);
      if (target) {
        pendingHash = '';
        window.cancelAnimationFrame(frame);
        frame = window.requestAnimationFrame(() => scrollToHeading(target, 'instant'));
      }
    };

    const handleHashChange = () => {
      pendingHash = window.location.hash;
      update();
    };

    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const hash = link?.getAttribute('href');
      const target = locateHeading(content, hash ?? '');
      if (!hash || !target) return;

      event.preventDefault();
      pendingHash = '';
      window.cancelAnimationFrame(frame);
      if (window.location.hash !== hash) window.history.pushState(null, '', hash);
      target.focus({ preventScroll: true });
      scrollToHeading(target, 'auto');
    };

    update();
    const observer = new MutationObserver((records) => {
      if (records.some((record) => [...record.addedNodes, ...record.removedNodes].some((node) =>
        node instanceof Element && (node.matches(headingSelector) || node.querySelector(headingSelector))
      ))) update();
    });
    observer.observe(content, { childList: true, subtree: true });
    content.addEventListener('click', handleClick);
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      content.removeEventListener('click', handleClick);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [ref, lesson]);
}
