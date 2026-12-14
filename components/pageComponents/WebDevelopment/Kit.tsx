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
  const symbol = /preview|browser|rendered|example.github/i.test(title) ? 'M2 4h20v16H2zM2 9h20M6 6.5h1m2 0h1'
    : /network|fetch|response|request/i.test(title) ? 'M2 7h19l-4-4m4 14H2l4 4'
    : /files|repository|tree/i.test(title) ? 'M2 5h8l2 3h10v12H2zM3 11h18'
    : /check|review/i.test(title) ? 'M3 12l6 6L21 5'
    : 'M8 6l-6 6 6 6m8-12 6 6-6 6M14 3l-4 18';
  return <div className={s.panel}><div className={s.cap}>
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d={symbol}/>
    </svg>{title}</div><div className={s.inside}>{children}</div></div>;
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
    <circle cx="228" cy="32" r="26" fill="var(--warning)" opacity=".12"/>
    <circle cx="228" cy="32" r="17" fill="var(--warning)"/>
    <path d="M12 22h49m-22 6h31m111-12h15m53 24h40" stroke="var(--paper-raised)" strokeWidth="4" strokeLinecap="round"/>
    <path d="M0 55 32 36 78 61 116 34 157 55 191 30 258 68 286 49 300 52V108H0Z" fill="var(--info)" opacity=".32"/>
    <path d="m25 79 54-43 18 9 46-40 65 71Z" fill="var(--info)" opacity=".87"/>
    <path d="M143 5 126 40 132 51 111 76 208 76Z" fill="var(--accent-strong)" opacity=".67"/>
    <path d="m108 35 35-30 39 43-26-15-4 6-14-15-8 12-9-5Z" fill="var(--paper-raised)"/>
    <path d="m54 56 25-20 18 9-10 5-10-4-4 6-5-1Z" fill="var(--paper-raised)"/>
    <path d="M0 58Q60 75 126 76T300 45V108H0Z" fill="var(--success)" opacity=".9"/>
    <path d="M74 78h180l-96 30H60Z" fill="var(--info-bg)"/>
    <path d="M115 78h69l-41 21Z" fill="var(--info)" opacity=".24"/>
    <path d="M0 74Q117 81 146 108H0ZM300 64Q224 77 197 91L77 108H300Z" fill="var(--accent-strong)"/>
    <path d="M83 81h71m15 5h36m-75 6h36" stroke="var(--paper-raised)" strokeWidth="2" strokeLinecap="round"/>
    {[8,20,31,39,59,75,238,251,259,274,290].map((x,i)=>
      <path key={x} transform={'translate('+x+' '+(x<100?82+x*.1:85-(x-238)*.2)+') scale('+(i%3*.22+.48)+')'}
        d="M-2 0v-8h-11l8-14h-5l7-13h-3l6-17 7 17H4l7 13H6l8 14H2v8Z" fill="var(--accent-strong)"/>)}
    <path d="m81 20 5 3 5-3m-19-6 3 2 3-2m15-5 4 2 4-2" fill="none" stroke="var(--ink-soft)" strokeWidth="1.4"/>
  </svg>;
}
