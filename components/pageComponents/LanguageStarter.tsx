'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import PageWrapper from '../common/PageWrapper';
import LessonVisual from '../visuals/LessonVisual';
import { phpNavItems, typescriptNavItems } from './navItems';

export default function LanguageStarter({ language }: { language: 'PHP' | 'TypeScript' }) {
  const topic = language.toLowerCase(),
    params = useSearchParams(),
    router = useRouter();
  const nav = language === 'PHP' ? phpNavItems : typescriptNavItems;
  const pages = nav[0].children!;
  const current = pages.find((item) => item.value === params.get('concept')) ?? pages[0];
  if (params.get('embed') === '1') return <LessonVisual topic={topic} concept={current.value} />;
  return (
    <PageWrapper
      pageTitle={language}
      navItems={nav}
      defaultOpen={[]}
      activeValue={current.value}
      handleSelect={(id) => router.push('/languages/' + topic + '?concept=' + id)}
    >
      <nav
        aria-label="Other lessons"
        style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center' }}
      >
        {pages
          .filter((item) => item !== current)
          .map((item) => (
            <a style={{ textDecoration: 'underline' }} key={item.value} href={'?concept=' + item.value}>
              {item.label} →
            </a>
          ))}
      </nav>
    </PageWrapper>
  );
}
