import { useState } from 'react';
import s from './Linux.module.css';

export default function ModeBuilder({ initial }: { initial: number[] }) {
  const [mask, setMask] = useState(initial);
  const roles = ['Owner', 'Group', 'Others'];
  const flags = [4, 2, 1];
  const describe = (bits: number) => flags.map((flag, j) => (bits & flag ? 'rwx'[j] : '-')).join('');
  return (
    <section className={s.builder}>
      <h3>Build a Permission Mode</h3>
      <p>
        Try giving the group write access while keeping the file private from others. Toggle any permission to
        see its value.
      </p>
      <div className={s.rights}>
        {mask.map((bits, i) => (
          <div key={roles[i]}>
            <b>
              {roles[i]} · {bits}
            </b>
            {flags.map((flag, j) => (
              <button
                key={flag}
                aria-label={roles[i] + ' ' + ['read', 'write', 'execute'][j]}
                aria-pressed={!!(bits & flag)}
                onClick={() => setMask((prev) => prev.map((v, k) => (k === i ? v ^ flag : v)))}
              >
                {['Read', 'Write', 'Execute'][j]} +{flag}
              </button>
            ))}
          </div>
        ))}
      </div>
      <output aria-live="polite">
        <code>
          {mask.join('')} · -{mask.map(describe).join('')}
        </code>
        <br />
        {mask[2] !== 0
          ? 'Others still have access. Clear the third column.'
          : mask[1] & 2
            ? 'The group can write. Others have no permissions.'
            : 'Others have no permissions. The group still needs write access.'}
      </output>
      <button onClick={() => setMask(initial)}>Restore Mode</button>
    </section>
  );
}
