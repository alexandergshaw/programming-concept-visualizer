'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button, Stack } from '@mui/material';
import PageWrapper, { CompactLesson } from '../common/PageWrapper';
import Section from '../common/Section';
import LessonVisual from '../visuals/LessonVisual';
import Reading, { LinkedReading, PracticeGuide } from '../instruction/Reading';
import { LessonComparison, TopicPractice } from '../instruction/LessonPractice';
import php from '../instruction/php';
import typescript from '../instruction/typescript';
import { phpNavItems, typescriptNavItems } from './navItems';
import s from './WebDevelopment/lab.module.css';

type Check = [code: string, choices: string[], answer: number, reason: string];

const checks: Record<string, Check> = {
  'php-strings': [
    'echo "6" . "3";',
    ['9', '63', '6 3'],
    1,
    'The dot joins the two strings with no separator. Addition would require a plus sign.',
  ],
  'php-variables': [
    '$n = 5;\n$n = $n - 2;\necho $n;',
    ['3', '5', '7'],
    0,
    'Read the old value 5, subtract 2, then store 3. Echo reads the replacement.',
  ],
  'php-comparisons': [
    'echo ("9" === 9) ? "same" : "different";',
    ['same', 'different'],
    1,
    'The left value is a string and the right one is an integer. The strict comparison is false.',
  ],
  'php-conditions': [
    '$n = 8;\nif ($n > 8) { echo "high"; } else { echo "low"; }',
    ['high', 'low', 'highlow'],
    1,
    'Eight equals the threshold. A strict greater-than test fails, so only the else block runs.',
  ],
  'php-loops': [
    'for ($i = 0; $i < 3; $i++) { echo $i; }',
    ['123', '0123', '012'],
    2,
    'The loop prints 0, 1 and 2 without spaces. The test fails before 3 can print.',
  ],
  'php-functions': [
    'function addTwo($x) { return $x + 2; }\necho addTwo(4) * 2;',
    ['10', '12', '6'],
    1,
    'The call returns 6. Multiplication then turns that value into 12 before echo runs.',
  ],
  'php-arrays': [
    '$row = ["left" => 3, "right" => 8];\necho $row["right"];',
    ['8', '3', 'right'],
    0,
    'Find the key right and read the value after its arrow. That pair stores 8.',
  ],
  'php-defaults': [
    '$row = ["count" => null];\necho $row["count"] ?? 6;',
    ['0', 'No output', '6'],
    2,
    'The key exists but its value is null. The fallback supplies 6. A stored zero would print 0.',
  ],
  'php-foreach': [
    '$data = ["X" => 3, "Y" => 9];\nforeach ($data as $key => $value) { echo $value; }',
    ['XY', '39', '12'],
    1,
    'Echo prints 3 and then 9. There is no addition or separator between iterations.',
  ],
  annotations: [
    'const size: number = "8";',
    ['Accepted', 'Type error'],
    1,
    'The quoted digits are a string. The number annotation requires a numeric value.',
  ],
  narrowing: [
    'function show(x: string | number) {\n  return typeof x === "string" ? x.toUpperCase() : x.toFixed(1);\n}\nshow("red")',
    ['RED', 'red', 'Type error'],
    0,
    'The argument is text. The type check selects the string branch, which returns uppercase text.',
  ],
  'optional-properties': [
    'const x: {tag?: string} = {tag: ""};\nx.tag ?? "Other"',
    ['Other', 'undefined', 'An empty string'],
    2,
    'The property holds a string of length zero. Only null or undefined would activate this fallback.',
  ],
};

function Practice({ id }: { id: string }) {
  const [choice, choose] = useState(-1);
  const [code, options, correct, why] = checks[id];
  return (
    <>
      <pre
        style={{
          whiteSpace: 'pre-wrap',
          overflowWrap: 'anywhere',
          padding: 16,
          background: 'var(--code-bg)',
          color: 'var(--code-fg)',
          borderRadius: 10,
        }}
      >
        <code>{code}</code>
      </pre>
      <p>
        <strong>
          {id.startsWith('php-')
            ? 'What does this script print?'
            : id === 'annotations'
              ? 'Will the type checker accept this declaration?'
              : 'What does the last expression return?'}
        </strong>
      </p>
      <Stack gap={1} my={2}>
        {options.map((option, i) => (
          <Button
            key={option}
            variant={choice === i ? 'contained' : 'outlined'}
            aria-pressed={choice === i}
            onClick={() => choose(i)}
            sx={{ textTransform: 'none', justifyContent: 'flex-start' }}
          >
            {option}
          </Button>
        ))}
      </Stack>
      <div role="status">
        {choice >= 0 && (
          <p>
            <strong>{choice === correct ? 'Correct. ' : 'Check the code again. '}</strong>
            {why}
          </p>
        )}
      </div>
    </>
  );
}

export default function LanguageStarter({ language }: { language: 'PHP' | 'TypeScript' }) {
  const topic = language.toLowerCase(),
    params = useSearchParams(),
    router = useRouter();
  const nav = language === 'PHP' ? phpNavItems : typescriptNavItems;
  const notes = language === 'PHP' ? php : typescript;
  const pages = nav.flatMap((group) => group.children!);
  const embed = params.get('embed') === '1';
  const current =
    pages.find((item) => item.value === params.get('concept')) ?? (embed ? pages[0] : undefined);
  const select = (id: string) => router.push('/languages/' + topic + '?concept=' + id);
  const next = current && pages[pages.indexOf(current) + 1];
  const content = current && (
    <article key={current.value} className={s.lesson}>
      <span className={s.eyebrow}>
        {language} · {nav.find((x) => x.children?.includes(current))?.label}
      </span>
      <h1>{current.label}</h1>
      <Section title="How It Works" fragmentId="how-it-works">
        <Reading note={notes[current.value]} />
      </Section>
      <Section title="Interactive Example" fragmentId="interactive-example">
        <LinkedReading guide={notes[current.value]} />
        <p>
          {language === 'PHP'
            ? 'PHP runs on the server. In this simulation, follow the selected script and see the output that echo sends to the browser.'
            : 'Compare the two snippets and follow the highlighted result.'}
        </p>
        <LessonVisual key={current.value} topic={topic} concept={current.value} />
      </Section>
      <Section title="Try It Yourself" fragmentId="try-it-yourself">
        <PracticeGuide note={notes[current.value]} />
        <Practice id={current.value} />
      </Section>
      {!embed && (
        <nav className={s.footer} aria-label="Other lessons">
          <a href={'/languages/' + topic}>All {language} Lessons</a>
          {next && <a href={'?concept=' + next.value}>Next · {next.label} →</a>}
        </nav>
      )}
      <LessonComparison topic={topic} concept={current.value} />
      <TopicPractice route={'/languages/' + topic} concept={current.value} />
    </article>
  );
  if (embed && current) return <CompactLesson concept={current.value}>{content}</CompactLesson>;
  return (
    <PageWrapper
      pageTitle={language}
      navItems={nav}
      defaultOpen={[]}
      activeValue={current?.value}
      practice={current ? { lesson: false, route: false } : undefined}
      handleSelect={select}
    >
      {content}
    </PageWrapper>
  );
}
