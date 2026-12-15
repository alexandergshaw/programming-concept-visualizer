'use client';

import Reading, { LessonContext, type LessonNotes } from '../instruction/Reading';
import { LessonComparison, TopicPractice } from '../instruction/LessonPractice';
import { useRef } from 'react';
import { Box } from '@mui/material';
import { topicNodes } from '../landing/topics';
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
  practice?: { lesson?: false; route?: false };
  headerImage?: string;
}

export function CompactLesson({ children, concept }: { children: React.ReactNode; concept?: string }) {
  const content = useRef<HTMLDivElement>(null);
  useLessonPermalinks(content, concept);
  return <div ref={content}>{children}</div>;
}

export default function PageWrapper(props: PageWrapperProps) {
  const topic = props.pageTitle
    .replace(/ Topics$/, '')
    .toLowerCase()
    .replaceAll(' ', '-');
  const noteKey = props.activeValue?.toLowerCase() ?? '';
  const note = props.notes && Object.hasOwn(props.notes, noteKey) ? props.notes[noteKey] : undefined;
  const lesson = props.navItems
    .flatMap((group) => group.children ?? [group])
    .find((item) => item.value.toLowerCase() === props.activeValue?.toLowerCase());
  const content = useRef<HTMLDivElement>(null);
  useLessonPermalinks(content, props.activeValue);
  const route = topicNodes.find(entry => entry.id === topic)?.route;
  const routePractice = route && props.practice?.route !== false
    ? <TopicPractice route={route} concept={lesson?.value} />
    : null;
  const lessonPractice = lesson && props.practice?.lesson !== false
    ? <LessonComparison topic={topic} concept={lesson.value} />
    : null;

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
          <div className="js-content-inner" data-seasonal-content data-seasonal-shelf={!props.activeValue ? '' : undefined} key={props.activeValue} ref={content}>
            {!props.activeValue && props.navItems.length ? (
              <TopicGuide {...props} topic={topic} routePractice={routePractice} />
            ) : (
              <>
                {note && (
                  <Reading
                    note={note}
                    title={lesson?.label}
                  />
                )}
                {note && props.activeValue && <LessonVisual topic={topic} concept={props.activeValue} />}
                <LessonContext.Provider value={note}>{props.children}</LessonContext.Provider>
                {(lessonPractice || routePractice) && (
                  <Box sx={{ maxInlineSize: 1000, marginInline: 'auto' }}>
                    {lessonPractice}
                    {routePractice}
                  </Box>
                )}
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
