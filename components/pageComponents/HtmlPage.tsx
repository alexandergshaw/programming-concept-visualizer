'use client';

import Reading from '@/components/instruction/Reading';
import { LessonComparison, TopicPractice } from '@/components/instruction/LessonPractice';
import notes from '@/components/instruction/web-development';
import { useState, type ComponentType } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import PageWrapper, { CompactLesson } from '../common/PageWrapper';
import { webNavItems, type WebConcept } from './navItems';
import { Request, DocumentPreview, Markup, Paths, BoxModel, Cascade, Responsive } from './WebDevelopment/Browser';
import { Contrast, Keyboard, Gestalt, Encoding } from './WebDevelopment/Design';
import { Trace, Dom, Forms, Fetch } from './WebDevelopment/Interaction';
import { Review, Git, Publish } from './WebDevelopment/Release';
import s from './WebDevelopment/lab.module.css';

const examples: Record<WebConcept, ComponentType> = {
  request: Request, document: DocumentPreview, html: Markup, paths: Paths, 'box-model': BoxModel,
  cascade: Cascade, responsive: Responsive, accessibility: Contrast, keyboard: Keyboard,
  gestalt: Gestalt, encoding: Encoding, trace: Trace, dom: Dom, forms: Forms,
  fetch: Fetch, review: Review, git: Git, publish: Publish,
};

const lessons = webNavItems.flatMap(group =>
  group.children.map(item => ({ ...item, section: group.label })));
const sections = webNavItems.map(item => item.value);

export default function HtmlPage({ initial = 'request' }: { initial?: WebConcept }) {
  const params = useSearchParams();
  const router = useRouter();
  const [reset, setReset] = useState(0);
  const lesson = lessons.find(x => x.value === params.get('concept')) ??
    lessons.find(x => x.value === initial) ?? lessons[0];
  const index = lessons.indexOf(lesson);
  const Example = examples[lesson.value];
  const embed = params.get('embed') === '1';
  const route = initial === 'git' ? '/skills/github'
    : initial === 'publish' ? '/skills/deploying-a-website' : '/languages/html';
  const select = (value: string) => router.push('/languages/html?concept=' + encodeURIComponent(value));
  const content = (
    <article className={s.lesson}>
      <header className={s.head}>
        <span className={s.eyebrow}>{lesson.section} · {index + 1} of {lessons.length}</span>
        <button type="button" className={s.reset} onClick={() => setReset(n => n + 1)}>↺ Reset</button>
      </header>
      <h1>{lesson.label}</h1>
      <div id="interactive-example" data-lesson-anchor="" tabIndex={-1}>
        <Reading note={notes[lesson.value]} />
        <Example key={lesson.value + reset} />
      </div>
      {!embed && <nav className={s.footer} aria-label="Other web lessons">
        {index > 0 && <button onClick={() => select(lessons[index - 1].value)}>← {lessons[index - 1].label}</button>}
        {index < lessons.length - 1
          ? <button onClick={() => select(lessons[index + 1].value)}>{lessons[index + 1].label} →</button>
          : <button onClick={() => select('request')}>Back to the First Lesson</button>}
      </nav>}
      <LessonComparison topic="web-development" concept={lesson.value} />
      <TopicPractice route={route} concept={lesson.value} />
    </article>
  );
  if (embed) return <CompactLesson concept={lesson.value}>{content}</CompactLesson>;
  return (
    <PageWrapper pageTitle="Web Development" navItems={webNavItems} defaultOpen={sections}
      activeValue={lesson.value} handleSelect={select} practice={{ lesson: false, route: false }}>
      {content}
    </PageWrapper>
  );
}
