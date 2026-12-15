'use client';
import { createContext, useContext } from 'react';
import s from './Reading.module.css';

export type Note = { principle: string; worked: string; cue: string };
export type LessonNotes = Record<string, Note>;

export function Inline({ text }: { text: string }) {
  return <>{text.split('`').map((chunk, i) => (i % 2 ? <code key={i}>{chunk}</code> : chunk))}</>;
}

function Cue({ note }: { note: Note }) {
  return (
    <div data-cue="" className={s.cue}>
      <strong>What to Look For</strong> <Inline text={note.cue} />
    </div>
  );
}

export default function Reading({ note, title }: { note: Note; title?: string }) {
  return (
    <div className={s.reading} data-instruction="" data-no-permalink="" data-seasonal-shelf>
      {title && <h1>{title}</h1>}
      <div data-rule="" className={s.rule}>
        <Inline text={note.principle} />
      </div>
      <div className={s.worked} data-worked="">
        <strong>Worked Example</strong>
        <Inline text={note.worked} />
      </div>
      <Cue note={note} />
    </div>
  );
}

export function PracticeGuide({ note }: { note: Note }) {
  return (
    <div className={s.practice}>
      <Reading note={note} />
    </div>
  );
}

// Links from a course may start midway down a lesson. Keep the explanation
// next to the linked exercise without repeating it during ordinary reading.
export const LessonContext = createContext<Note | undefined>(undefined);
export function LinkedReading({ guide }: { guide?: Note }) {
  const context = useContext(LessonContext);
  const note = guide ?? context;
  return note ? (
    <div className={s.linked}>
      <Reading note={note} />
    </div>
  ) : null;
}
