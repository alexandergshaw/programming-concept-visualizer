'use client';

import { useRef } from 'react';
import Sidebar, { SidebarItem } from './Sidebar';
import Toolbar from './Toolbar';
import useLessonPermalinks from './useLessonPermalinks';

export interface PageWrapperProps {
    pageTitle: string,
    children: React.ReactNode,
    navItems: SidebarItem[],
    defaultOpen: string[],
    handleSelect: (value: string) => void,
    activeValue?: string,
    headerImage?: string
}

export default function PageWrapper(props: PageWrapperProps) {
  const content = useRef<HTMLDivElement>(null);
  useLessonPermalinks(content, props.activeValue);

  return (
    <main className="js-layout">
      <Sidebar title={props.pageTitle} items={props.navItems} defaultOpen={props.defaultOpen} onSelect={props.handleSelect} activeValue={props.activeValue} headerImage={props.headerImage} />
      <div className="js-page-body">
        {/* Top bar lives with the sidebar (topic pages only); its spacer below
            pushes the content clear of the fixed bar. */}
        <Toolbar />
        <section className="js-content">
          <div className="js-content-inner" key={props.activeValue} ref={content}>
            {props.children}
          </div>
        </section>
      </div>
    </main>
  );
}
