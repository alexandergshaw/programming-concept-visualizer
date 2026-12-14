import Reading, { PracticeGuide } from '@/components/instruction/Reading';
import notes from '@/components/instruction/apis';
import { useState } from 'react';
import { Path } from '../visuals/Studio';
import Section from '../common/Section';
import { exchange, methods, numbers, scenarios } from './apiModel';
import { apiNavItems } from './navItems';
import s from './ApiLab.module.css';

function Wire({ status, method, ran }: { status: string; method: string; ran: boolean }) {
  const color = status.startsWith('2') ? 'var(--success)' : 'var(--danger)';
  return (
    <svg
      role="img"
      aria-label={'Client sends ' + method + ' to server. ' + (ran ? status : 'Waiting for a response.')}
      viewBox="0 0 490 130"
      className={s.wire}
    >
      <g strokeWidth="2.4" strokeLinejoin="round" stroke="var(--info)" fill="var(--paper-raised)">
        <rect x="5" y="18" width="92" height="68" rx="8" />
        <path d="M6 34H96M32 95H70M51 86V95M37 46L23 59L37 72M66 46L80 59L66 72M57 42L45 76" fill="none" />
        {[16, 25, 34].map((x) => (
          <circle key={x} cx={x} cy="26" r="1.5" />
        ))}
        {[14, 42, 70].map((y) => (
          <g key={y} stroke="var(--feature)">
            <rect x="393" width="92" height="23" y={y} rx="6" />
            <circle cx="405" cy={y + 11} r="3" stroke="none" fill={ran ? color : 'var(--feature)'} />
            <path d={'M443 ' + (y + 11) + 'h30'} />
          </g>
        ))}
        <path d="M109 41H379l-10 -7m10 7-10 7" fill="none" />
        <path
          d="M381 73H110l10 -7m-10 7 10 7"
          fill="none"
          stroke={ran ? color : 'var(--ink-faint)'}
          strokeDasharray={ran ? '' : '6 5'}
        />
      </g>
      <g textAnchor="middle" fontWeight="650" fill="var(--ink)" fontSize="18">
        <text x="51" y="119">
          Client
        </text>
        <text x="439" y="119">
          Server
        </text>
        <text x="245" y="28" fill="var(--info)">
          {method} request
        </text>
        <text x="245" y="102" fill={ran ? color : 'var(--ink-soft)'}>
          {ran ? status : 'Awaiting reply'}
        </text>
      </g>
      {ran && (
        <>
          <rect className={s.send} x="110" y="34" width="19" height="14" rx="4" fill="var(--info)" />
          <rect className={s.reply} x="110" y="66" width="19" height="14" rx="4" fill={color} />
        </>
      )}
    </svg>
  );
}

function Switches({
  label,
  options,
  value,
  choose,
}: {
  label: string;
  options: string[];
  value: number;
  choose: (i: number) => void;
}) {
  return (
    <div role="group" aria-label={label} className={s.switches}>
      {options.map((v, i) => (
        <button type="button" aria-pressed={i === value} onClick={() => choose(i)} key={v}>
          {v}
        </button>
      ))}
    </div>
  );
}

export default function ApiLab({ id, title, embed }: { id: string; title: string; embed: boolean }) {
  const { label, presets, question, intro, challenge } = scenarios[id];
  const index = apiNavItems.findIndex((x) => x.value === id);
  const [input, setInput] = useState(presets[0]),
    [run, setRun] = useState(0),
    [phase, setPhase] = useState(0);
  const [size, setSize] = useState(2),
    [even, setEven] = useState(true),
    [mode, setMode] = useState(1),
    [field, setField] = useState('name');
  const [answer, setAnswer] = useState(-1);
  const r = exchange(id, input, size, even, mode, field),
    n = Number(input),
    ran = run > 0 && !r.error;
  const clean = () => {
    setRun(0);
    setPhase(0);
  };
  const change = (v: string) => {
    clean();
    setInput(v);
  };
  const reset = () => {
    change(presets[0]);
    setSize(2);
    setEven(true);
    setMode(1);
    setField('name');
    setAnswer(-1);
  };
  const display = id === 'request' || id === 'status';
  const steps = [r.check, r.work, r.display];
  const retry = id === 'methods';
  return (
    <article className={s.lab}>
      <span className={s.kicker}>APIs · {index + 1} / 5</span>
      <h1>{title}</h1>
      <Section title="How It Works" fragmentId="how-it-works">
        <p>{intro}</p>
      </Section>
      <Section title="Interactive Example" fragmentId="interactive-example">
        <Reading note={notes[id]} />
        <p className={s.lead}>{question}</p>
        <p>
          Predict the{' '}
          {retry
            ? 'final record count'
            : id === 'pagination'
              ? 'values on this page'
              : id === 'json'
                ? 'selected field'
                : 'status code'}
          . Run a simulated exchange, then change one input.
        </p>
        <figure aria-label={title} className={s.board}>
          <figcaption>
            <b>API simulator</b>
            <span>{run ? 'Result' : 'Input'} · Local only</span>
          </figcaption>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setRun((x) => x + 1);
              setPhase(0);
            }}
          >
            {retry && (
              <Switches
                label="Request method"
                options={[...methods]}
                value={mode}
                choose={(i) => {
                  clean();
                  setMode(i);
                }}
              />
            )}
            {id === 'pagination' && (
              <div className={s.row}>
                <Switches
                  label="Filter"
                  options={['Even', 'Odd']}
                  value={even ? 0 : 1}
                  choose={(i) => {
                    clean();
                    setEven(!i);
                  }}
                />
                <Switches
                  label="Page size"
                  options={['2 per page', '3 per page']}
                  value={size - 2}
                  choose={(i) => {
                    clean();
                    setSize(2 + i);
                  }}
                />
              </div>
            )}
            {id === 'json' && (
              <Switches
                label="Select a field"
                options={['name', 'id']}
                value={field === 'name' ? 0 : 1}
                choose={(i) => {
                  clean();
                  setField(i ? 'id' : 'name');
                }}
              />
            )}
            <div className={s.row}>
              <label>
                {label}
                <input
                  value={input}
                  maxLength={32}
                  onChange={(e) => change(e.target.value)}
                  autoComplete="off"
                />
              </label>
              <button type="submit" className={s.primary}>
                Run Example
              </button>
              <button type="button" onClick={() => change(presets[1])}>
                Try Second Case
              </button>
              <button type="button" onClick={reset}>
                Reset
              </button>
            </div>
            <div className={s.row}>
              <small>Try a value</small>
              {presets.map((p) => (
                <button key={p} type="button" aria-pressed={input === p} onClick={() => change(p)}>
                  {p}
                </button>
              ))}
            </div>
          </form>
          {run > 0 && r.error ? (
            <p role="alert" className={s.error}>
              {r.error} No request sent.
            </p>
          ) : (
            <>
              <div className={s.route}>
                <strong>{r.method}</strong> <code>{r.path}</code>
              </div>
              <div className={s.diagram}>
                <Wire key={run} status={r.status} method={r.method} ran={ran} />
                {id === 'status' && ran && (
                  <Path
                    nodes={['Check ID', 'Find record', r.status]}
                    focus={r.status.startsWith('4') ? (r.status.startsWith('400') ? 0 : 1) : 2}
                    stopped={r.status.startsWith('4')}
                  />
                )}
                {display && (
                  <div className={s.row}>
                    <small>Stored colors</small>
                    {r.records.map((c) => (
                      <span key={c.id} className={s.chip} data-selected={ran && r.value === c.name}>
                        <i data-color={c.name} />
                        {c.id} · {c.name}
                      </span>
                    ))}
                  </div>
                )}
                {id === 'json' && (
                  <>
                    <div className={s.row}>
                      <code>colors</code> →{' '}
                      {r.records.map((c, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => change(String(i))}
                          aria-pressed={input.trim() === String(i)}
                        >
                          [{i}] <i data-color={c.name} />
                          {c.name}
                        </button>
                      ))}{' '}
                      → <code>.{field}</code>
                    </div>
                    <p>
                      Response path{' '}
                      <code>
                        colors[{input || '?'}].{field}
                      </code>
                    </p>
                  </>
                )}
                {id === 'pagination' && (
                  <>
                    <div className={s.row}>
                      {numbers.map((v) => (
                        <span
                          className={s.chip}
                          key={v}
                          data-muted={!r.matches.includes(v)}
                          data-selected={ran && r.items.includes(v)}
                        >
                          {v}
                        </span>
                      ))}
                    </div>
                    <div className={s.row}>
                      <button
                        type="button"
                        disabled={!!r.error || n <= 1}
                        onClick={() => change(String(n - 1))}
                      >
                        Previous page
                      </button>
                      <small>
                        {ran
                          ? r.items.length
                            ? 'Outlined values appear on page ' + n + '.'
                            : 'This page is empty.'
                          : 'Crossed values fail the filter.'}
                      </small>
                      <button
                        type="button"
                        disabled={!!r.error || n >= 1000}
                        onClick={() => change(String(n + 1))}
                      >
                        Next page
                      </button>
                    </div>
                  </>
                )}
                {retry && (
                  <div className={s.row}>
                    <small>
                      {ran ? 'After ' + n + ' request' + (n === 1 ? '' : 's') : 'Starting records'}
                    </small>
                    {(ran ? r.records : r.records.slice(0, 2)).map((c) => (
                      <span className={s.chip} data-selected={c.id > 2} key={c.id}>
                        <i data-color={c.name} />
                        {c.id} · {c.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className={s.inspect}>
                <div>
                  <small>Outgoing request</small>
                  <pre>
                    {r.method +
                      ' ' +
                      r.path +
                      '\nAccept: application/json' +
                      (r.body ? '\nContent-Type: application/json' : '') +
                      (r.header ? '\n' + r.header : '') +
                      (r.body ? '\n\n' + r.body : '')}
                  </pre>
                </div>
                <div>
                  <small>{retry ? 'Last response' : 'Incoming response'}</small>
                  <pre>
                    {ran
                      ? r.status +
                        '\nContent-Type: application/json\n\n' +
                        JSON.stringify(r.response, null, 2)
                      : 'Run the example to inspect the reply.'}
                  </pre>
                </div>
              </div>
              <div aria-live="polite">
                {ran && (
                  <>
                    <div
                      className={s.output}
                      data-invalid={r.status.startsWith('4') || r.value === 'Missing'}
                    >
                      <span>App result</span>
                      <b>
                        <i data-color={r.value} />
                        {id === 'pagination'
                          ? (r.items.length ? r.items.join(', ') : 'Empty page') + ' · ' + r.value
                          : r.value}
                      </b>
                    </div>
                    {retry && (
                      <div className={s.row}>
                        {Array.from({ length: n }, (_, i) => (
                          <span className={s.chip} key={i}>
                            #{i + 1} ·{' '}
                            {mode === 0
                              ? 'read 2'
                              : mode === 2 && i > 0
                                ? 'replay ID 3'
                                : 'create ID ' + (3 + i)}
                          </span>
                        ))}
                      </div>
                    )}
                    {id === 'status' && (
                      <div className={s.row}>
                        {['400 Bad Request', '404 Not Found', '200 OK'].map((v, i) => (
                          <span key={v} data-selected={v === r.status} className={s.chip}>
                            {['Invalid', 'Missing', 'Found'][i]} · {v.slice(0, 3)}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className={s.steps}>
                      <Switches
                        label="Explain the exchange"
                        options={['1 · Request', '2 · Server', '3 · App']}
                        value={phase}
                        choose={setPhase}
                      />
                      <p>{steps[phase]}</p>
                      <button type="button" onClick={() => setPhase((phase + 1) % 3)}>
                        {phase === 2 ? 'Review request' : 'Next step →'}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </figure>
      </Section>
      <Section title="Try It Yourself" fragmentId="try-it-yourself">
      <PracticeGuide note={notes[id]} />
        <p>
          <strong>{challenge[0]}</strong>
        </p>
        <Switches label="Check your reasoning" options={challenge[1]} value={answer} choose={setAnswer} />
        <div role="status">
          {answer >= 0 && (
            <p>
              <strong>{answer === challenge[2] ? 'Correct. ' : 'Take another look. '}</strong>
              {challenge[3]}
            </p>
          )}
        </div>
        {index < 4 && (
          <a href={'?concept=' + apiNavItems[index + 1].value + (embed ? '&embed=1' : '')}>
            Next · {apiNavItems[index + 1].label} →
          </a>
        )}
      </Section>
    </article>
  );
}
