import Reading from '@/components/instruction/Reading';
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
    <>
      <Reading
        note={{
          principle:
            'A closure can keep a private variable available to a returned method. Outside callers see the properties on the returned object.',
          worked:
            'Returning a read method that uses a local total allows read() to report the number. The object has no total property unless the function exposes it.',
          cue: 'Inspect the keys between the braces after return. Distinguish the method next from the variable it uses.',
        }}
      />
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
    </>
  );
}
