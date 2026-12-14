'use client';

import Reading, { LessonContext, type LessonNotes } from '../instruction/Reading';
import { useRef } from 'react';
import TopicGuide from '../visuals/TopicGuide';
import LessonVisual from '../visuals/LessonVisual';
import Sidebar, { SidebarItem } from './Sidebar';
import Toolbar from './Toolbar';
import useLessonPermalinks from './useLessonPermalinks';

export interface PageWrapperProps {
  pageTitle: string;
  children: React.ReactNode;
  navItems: SidebarItem[];
  defaultOpen: string[];
  handleSelect: (value: string) => void;
  activeValue?: string;
  notes?: LessonNotes;
  headerImage?: string;
}

export default function PageWrapper(props: PageWrapperProps) {
  const topic = props.pageTitle
    .replace(/ Topics$/, '')
    .toLowerCase()
    .replaceAll(' ', '-');
  const note = props.notes?.[props.activeValue?.toLowerCase() ?? ''];
  const content = useRef<HTMLDivElement>(null);
  useLessonPermalinks(content, props.activeValue);

  return (
    <main className="js-layout">
      <Sidebar
        title={props.pageTitle}
        items={props.navItems}
        defaultOpen={props.defaultOpen}
        onSelect={props.handleSelect}
        activeValue={props.activeValue}
        headerImage={props.headerImage}
      />
      <div className="js-page-body">
        {/* Top bar lives with the sidebar (topic pages only); its spacer below
            pushes the content clear of the fixed bar. */}
        <Toolbar />
        <section className="js-content">
          <div className="js-content-inner" key={props.activeValue} ref={content}>
            {!props.activeValue && props.navItems.length ? (
              <TopicGuide {...props} topic={topic} />
            ) : (
              <>
                {note && (
                  <Reading
                    note={note}
                    title={
                      props.navItems
                        .flatMap((group) => group.children ?? [group])
                        .find((item) => item.value.toLowerCase() === props.activeValue?.toLowerCase())?.label
                    }
                  />
                )}
                {note && props.activeValue && <LessonVisual topic={topic} concept={props.activeValue} />}
                <LessonContext.Provider value={note}>{props.children}</LessonContext.Provider>
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
