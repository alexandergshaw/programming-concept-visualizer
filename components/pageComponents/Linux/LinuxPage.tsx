'use client';
import Reading, { PracticeGuide } from '../../instruction/Reading';
import { LessonComparison, TopicPractice } from '../../instruction/LessonPractice';
import notes from '../../instruction/linux';
import { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import PageWrapper, { CompactLesson } from '../../common/PageWrapper';
import ModeBuilder from './ModeBuilder';
import Section from '../../common/Section';
import { Bars, Path } from '../../visuals/Studio';
import { lessons, linuxNavItems, sections, type Lesson } from './lessons';
import s from './Linux.module.css';

function Diagram({ lesson, trial }: { lesson: Lesson; trial: number }) {
  const id = lesson.id;
  if (id === 'permissions') {
    const rights = trial ? ['rw-', 'rw-', 'r--'] : ['rw-', 'r--', '---'];
    return (
      <div className={s.rights}>
        {rights.map((r, i) => (
          <div key={i}>
            <b>{['Lee', 'Staff', 'Others'][i]}</b>
            <div>
              {[...r].map((letter, j) => (
                <code key={j} data-active={letter !== '-'}>
                  {letter}
                </code>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (id === 'disk-layout' || id === 'quotas' || id === 'performance' || id === 'load' || id === 'archives') {
    if (id === 'disk-layout')
      return (
        <Bars labels={['Root', 'Home partition']} values={trial ? [30, 50] : [80, 0]} unit=" GiB" max={80} />
      );
    if (id === 'quotas')
      return (
        <Bars labels={['Disk used', 'User limit used']} values={[60, 100]} focus={trial} max={100} unit="%" />
      );
    if (id === 'performance')
      return (
        <Bars
          labels={['Total', 'Free', 'Available']}
          values={trial ? [8192, 120, 160] : [8192, 250, 4600]}
          unit=" MiB"
          max={8192}
        />
      );
    if (id === 'archives')
      return (
        <Bars labels={['Archive', 'Compressed']} values={[10240, 2048]} focus={trial} unit=" B" max={10240} />
      );
    return (
      <Bars
        labels={['User', 'System', 'Idle', 'I/O wait']}
        values={trial ? [5, 2, 21, 72] : [93, 5, 2, 0]}
        unit="%"
        max={100}
        focus={trial ? 3 : 0}
      />
    );
  }
  if (id === 'cron')
    return (
      <div className={s.clock}>
        {['08:00', '08:15', '08:30', '08:45'].map((time, i) => (
          <span key={time} data-active={!!trial || i === 1}>
            {time}
            <b>{trial || i === 1 ? 'Run' : 'Wait'}</b>
          </span>
        ))}
      </div>
    );
  if (id === 'pipes' || id === 'regex')
    return (
      <Path
        nodes={
          id === 'pipes'
            ? ['3 input lines', '2 matches', trial ? 'Count lines' : 'Print matches']
            : ['2 input lines', trial ? 'Start anchor' : 'Substring', 'Output']
        }
        focus={2}
      />
    );
  if (id === 'paths' || id === 'links' || id === 'filesystems' || id === 'routing' || id === 'scripts') {
    const routes: Record<string, string[][]> = {
      paths: [
        ['/home/lee', 'notes.txt', 'File'],
        ['/', 'etc', 'hosts'],
      ],
      links: [
        ['copy', 'inode 21', 'data'],
        ['shortcut', 'report', 'inode 21'],
      ],
      filesystems: [
        ['vdb1', 'ext4', 'Unmounted'],
        ['vdb1', 'ext4', '/data'],
      ],
      routing: [
        ['192.0.2.8', 'eth0', '192.0.2.12'],
        ['192.0.2.8', '192.0.2.1', '198.51.100.8'],
      ],
      scripts: [
        ['note.txt', 'Regular file', 'echo ready'],
        ['absent.txt', 'Test failed', 'Skip echo'],
      ],
    };
    return (
      <Path
        nodes={routes[id][trial]}
        focus={2}
        stopped={((id === 'filesystems' && !trial) || (id === 'scripts' && !!trial))}
      />
    );
  }
  return <Path nodes={lesson.path} focus={2} />;
}
function Terminal({ lesson, embed }: { lesson: Lesson; embed: boolean }) {
  const [trial, setTrial] = useState(0),
    [compare, setCompare] = useState(false);
  const [name, command, output, why] = lesson.cases[trial];
  const section = sections.find((group) => group.items.includes(lesson))!;
  const next = lessons[lessons.indexOf(lesson) + 1];
  const change = (i: number) => {
    setTrial(i);
    setCompare(false);
  };
  return (
    <article className={s.article}>
      <small>
        Linux {section.level === 1 ? 'I' : 'II'} · {section.name}
      </small>
      <h1>{lesson.title}</h1>
      {!embed && (lesson.id === 'hardware' || lesson.id === 'shell') && (
        <a className={s.jump} href={lesson.id === 'hardware' ? '?concept=shell' : '?concept=hardware'}>
          {lesson.id === 'hardware'
            ? 'Jump to Linux II · Scripting and Desktops'
            : 'Return to Linux I · Systems and Hardware'}{' '}
          →
        </a>
      )}
      <Section title="Interactive Example" fragmentId="interactive-example">
        <Reading note={notes[lesson.id]} />
        <figure aria-label={lesson.title}>
          <figcaption>
            {lesson.cases.map(([choice], i) => (
              <button key={choice} aria-pressed={i === trial} onClick={() => change(i)}>
                {choice}
              </button>
            ))}
          </figcaption>
          <div className={s.canvas}>
            <Diagram lesson={lesson} trial={trial} />
          </div>
          <div className={s.term}>
            <small>Simulated session · {name}</small>
            <pre>
              <span>{idPrompt(lesson.id)}</span>
              {command}
            </pre>
            <pre aria-live="polite">{output}</pre>
          </div>
          <div className={s.actions}>
            <button className={s.main} onClick={() => change(1 - trial)}>Switch Case</button>
            <button onClick={() => change(0)}>Reset</button>
          </div>
          <p role="status">{why}</p>
        </figure>
      </Section>
      {lesson.id === 'permissions' && <ModeBuilder key={trial} initial={trial ? [6, 6, 4] : [6, 4, 0]} />}
      <Section title="Compare the Evidence" fragmentId="try-it-yourself">
        <PracticeGuide note={notes[lesson.id]} />
        <p>Compare the two outputs and find the line that supports each explanation.</p>
        <button aria-expanded={compare} onClick={() => setCompare(!compare)}>
          {compare ? 'Hide Comparison' : 'Compare Both Cases'}
        </button>
        {compare && (
          <div className={s.compare}>
            {lesson.cases.map(([label, cmd, result, note]) => (
              <div key={label}>
                <b>{label}</b>
                <pre>{cmd + '\n\n' + result}</pre>
                <p>{note}</p>
              </div>
            ))}
          </div>
        )}
        {compare && <p><strong>{lesson.question}</strong></p>}
      </Section>
      {next && <a href={'?concept=' + next.id + (embed ? '&embed=1' : '')}>Next · {next.title} →</a>}
      <LessonComparison topic="linux" concept={lesson.id} />
      <TopicPractice route="/skills/linux" concept={lesson.id} />
    </article>
  );
}
const idPrompt = (id: string) => (id === 'encryption' ? '' : '$ ');
export default function LinuxPage() {
  const params = useSearchParams(),
    router = useRouter(),
    embed = params.get('embed') === '1';
  const lesson = lessons.find((l) => l.id === params.get('concept')) ?? lessons[0];
  const content = <Terminal key={lesson.id} lesson={lesson} embed={embed} />;
  return embed ? (
    <CompactLesson concept={lesson.id}>{content}</CompactLesson>
  ) : (
    <PageWrapper
      pageTitle="Linux"
      navItems={linuxNavItems}
      defaultOpen={[]}
      activeValue={lesson.id}
      practice={{ lesson: false, route: false }}
      handleSelect={(id) => router.push('/skills/linux?concept=' + id)}
    >
      {content}
    </PageWrapper>
  );
}
