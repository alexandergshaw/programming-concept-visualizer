import type { PageWrapperProps } from '../common/PageWrapper';
import type { ReactNode } from 'react';
import { Button } from '@mui/material';
import TopicArt from './TopicArt';
import s from './Studio.module.css';

const introductions: Record<string, string> = {
  php: 'Follow a value through a PHP script, from its first assignment to the text a server sends back.',
  typescript: 'Check the types a function accepts and see how it handles different inputs.',
  python: 'Draw a path, follow a loop, or see what a function returns.',
  javascript: 'Follow values through code and see how a browser responds to events.',
  react: 'Change a component’s inputs and see the interface update.',
  sql: 'Trace rows through a query, from the source table to the result.',
  databases: 'Connect records, test a constraint, or follow a transaction.',
  'programming-basics': 'Move data through a queue, compare search methods, or step through a program.',
  'website-management': 'Follow a page from an editor to a visitor’s browser.',
  'project-management': 'Move work across a schedule and explore how decisions affect delivery.',
  'software-testing': 'Compare what a user expects with what a system does under load.',
  cybersecurity: 'Explore how systems protect information and where access boundaries belong.',
};

export default function TopicGuide({
  topic,
  pageTitle,
  navItems,
  handleSelect,
  routePractice,
}: PageWrapperProps & { topic: string; routePractice: ReactNode }) {
  const count = navItems.reduce((sum, item) => sum + (item.children?.length ?? 1), 0);
  const sections = navItems.filter((item) => item.children?.length);
  const other = navItems.filter((item) => !item.children);
  const groups = [
    ...sections,
    ...(other.length ? [{ value: 'other', label: 'More Concepts', children: other }] : []),
  ];
  const firstLesson = navItems[0]?.children?.[0] ?? navItems[0];
  return (
    <div className={s.guide} data-no-permalink>
      <div className={s.cover} data-seasonal-shelf>
        <div>
          <span className={s.eyebrow}>{count} interactive lessons</span>
          <h1>{pageTitle.replace(/ Topics$/, '')}</h1>
          <p>{introductions[topic]}</p>
        </div>
        <TopicArt topic={topic} />
      </div>
      {firstLesson && (
        <Button type="button" onClick={() => handleSelect(firstLesson.value)}
          sx={{ marginBlockStart: 2, textTransform: 'none', minBlockSize: 40 }}>
          Start with {firstLesson.label}
        </Button>
      )}
      {routePractice}
      <h2 style={{ fontWeight: 700, fontSize: '1.2rem', marginTop: 24 }}>Select a Topic</h2>
      <div className={s.groups}>
        {groups.map((group) => (
          <section key={group.value}>
            <h2>{group.label}</h2>
            {group.children?.map((lesson) => (
              <button key={lesson.value} onClick={() => handleSelect(lesson.value)}>
                {lesson.label}
                <span aria-hidden="true">›</span>
              </button>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
