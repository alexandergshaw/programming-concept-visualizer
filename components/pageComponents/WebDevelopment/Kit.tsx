import type { ReactNode } from 'react';
import s from './lab.module.css';

type LabProps = {
  question: string;
  controls: ReactNode;
  children: ReactNode;
  result: ReactNode;
  steps: [string, string, string];
  further?: [string, string];
};

export function Lab({ question, controls, children, result, steps, further }: LabProps) {
  return <>
    <p className={s.question}>{question}</p>
    <section className={s.lab} aria-label="Interactive example" id="interactive-example" data-lesson-anchor="">
      <div className={s.controls}>{controls}</div>
      <div className={s.canvas}>{children}</div>
      <div className={s.result} role="status" aria-atomic="true">{result}</div>
    </section>
    <h2 id="how-it-works" className={s.subtitle}>How It Works</h2>
    <ol className={s.steps}>{steps.map((step, i) => <li key={i}>{step}</li>)}</ol>
    {further && <a className={s.further} href={further[1]}>{further[0]} →</a>}
  </>;
}

export function Pick({ label, options, index, onPick }: {
  label: string; options: string[]; index: number; onPick: (index: number) => void;
}) {
  return <div role="group" aria-label={label} className={s.pick}>
    <span>{label}</span>
    <div>{options.map((opt, i) =>
      <button key={opt} type="button" aria-pressed={index === i} onClick={() => onPick(i)}>{opt}</button>
    )}</div>
  </div>;
}

export function Slider({ label, value, set, min = 0, max, unit = 'px', step = 1 }: {
  label: string; value: number; set: (v: number) => void; min?: number; max: number; unit?: string; step?: number;
}) {
  return <label className={s.slider}>
    <span>{label} <b>{value}{unit}</b></span>
    <input type="range" aria-label={label} aria-valuetext={value + unit} min={min}
      max={max} step={step} value={value} onChange={e => set(+e.target.value)} />
  </label>;
}

export function Code({ children }: { children: ReactNode }) {
  return <pre className={s.code}><code>{children}</code></pre>;
}

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <div className={s.panel}><div className={s.cap}>{title}</div><div className={s.inside}>{children}</div></div>;
}

export function Flow({ labels, active }: { labels: string[]; active: number }) {
  return <ol className={s.flow}>{labels.map((label, i) =>
    <li key={label} aria-current={i === active ? 'step' : undefined} data-past={i < active}>
      <b>{i + 1}</b> {label}
    </li>
  )}</ol>;
}

export function Advance({ step, max, move, next = 'Next Step' }: {
  step: number; max: number; move: (n: number) => void; next?: string;
}) {
  return <div className={s.actions}>
    <button disabled={step === 0} onClick={() => move(step - 1)}>Back</button>
    <button className={s.primary} onClick={() => move(step < max ? step + 1 : 0)}>{step < max ? next : 'Start Over'}</button>
  </div>;
}

// Same scene at any size. The description changes with the purpose of the image.
export function Mountain({ alt = '' }: { alt?: string }) {
  return <svg viewBox="0 0 300 108" className={s.landscape} role={alt ? 'img' : undefined}
    aria-hidden={!alt} aria-label={alt || undefined}>
    <rect width="300" height="108" fill="var(--info-bg)" />
    <circle cx="224" cy="36" r="20" fill="var(--warning)" />
    <path d="M0 94 52 46 85 65 148 9 236 80 281 53 300 61V108H0Z" fill="var(--info)" opacity=".7" />
    <path d="m116 37 32-28 37 30-22-7-12 9-13-12Z" fill="var(--paper-raised)" />
    <path d="M0 72 45 58 112 86 205 68 300 96V108H0Z" fill="var(--success)" />
    <path d="m0 101 105-13 58 6 137-21v35H0Z" fill="var(--accent-strong)" />
  </svg>;
}
