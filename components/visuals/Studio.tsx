import type { ReactNode } from 'react';
import s from './Studio.module.css';

interface Props {
  title: string;
  question: string;
  options: string[];
  value: number;
  onChange: (i: number) => void;
  children: ReactNode;
  note: ReactNode;
  code?: string;
  evidence?: ReactNode;
  result?: ReactNode;
}
export function Studio({
  title,
  question,
  options,
  value,
  onChange,
  children,
  note,
  code,
  result,
  evidence,
}: Props) {
  return (
    <figure className={s.studio} aria-label={title} data-no-permalink>
      <figcaption>
        <span className={s.eyebrow}>{title}</span>
        {evidence}
        {code && (
          <pre className={s.code}>
            <code>{code}</code>
          </pre>
        )}
        <strong>{question}</strong>
      </figcaption>
      <div className={s.choices} role="group" aria-label={question}>
        {options.map((o, i) => (
          <button type="button" key={o} aria-pressed={value === i} onClick={() => onChange(i)}>
            {o}
          </button>
        ))}
      </div>
      <div className={s.scene} data-visual-scene="">
        {children}
      </div>
      <div className={s.answer} aria-live="polite" aria-atomic="true">
        {result !== undefined && <b>{result}</b>}
        <span>{note}</span>
      </div>
    </figure>
  );
}

export function Bars({
  values,
  labels,
  max,
  unit = '',
  focus = -1,
}: {
  values: number[];
  labels: string[];
  max: number;
  unit?: string;
  focus?: number;
}) {
  return (
    <div className={s.bars}>
      {values.map((n, i) => (
        <div key={labels[i]} data-focus={focus === i}>
          <span>{labels[i]}</span>
          <div>
            <i style={{ width: (100 * n) / max + '%' }} />
          </div>
          <b>
            {n}
            {unit}
          </b>
        </div>
      ))}
    </div>
  );
}

export function Cells({
  items,
  focus,
  linked = false,
  caption,
}: {
  items: (string | number)[];
  focus?: number;
  linked?: boolean;
  caption?: string;
}) {
  return (
    <div className={s.cells}>
      {caption && <span>{caption}</span>}
      <div>
        {items.map((x, i) => (
          <div key={i} data-focus={focus === i}>
            {linked && i > 0 && <span aria-hidden="true">→</span>}
            <b>{x}</b>
            <small>{i}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Path({
  nodes,
  focus,
  stopped = false,
}: {
  nodes: string[];
  focus: number;
  stopped?: boolean;
}) {
  return (
    <ol className={s.path}>
      {nodes.map((label, i) => (
        <li key={i} data-active={i === focus} data-stop={i === focus && stopped} data-past={i < focus}>
          <span>{i < focus ? '✓' : stopped && i === focus ? '×' : i + 1}</span>
          <b>{label}</b>
        </li>
      ))}
    </ol>
  );
}
