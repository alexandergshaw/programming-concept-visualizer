import { useState } from 'react';
import { Studio, Path } from '@/components/visuals/Studio';

export default function ModulePatternExample() {
  const [v, set] = useState(0);
  const options = ['Public method', 'Private binding'],
    code = [
      'const counter = (() => { let n = 0; return {next: () => ++n}; })();\ncounter.next()',
      'const counter = (() => { let n = 0; return {next: () => ++n}; })();\ncounter.n',
    ],
    results = ['1', 'undefined'];
  return (
    <Studio
      title="Module Pattern"
      question="Which part of the module is public?"
      value={v}
      onChange={set}
      options={options}
      code={code[v]}
      note="An object returned by a closure can expose a method while keeping its counter variable private."
    >
      <Path nodes={[options[v], 'Result', results[v]]} focus={2} />
    </Studio>
  );
}
