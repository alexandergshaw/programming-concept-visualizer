import Reading from '@/components/instruction/Reading';
import { useState } from 'react';
import { Studio, Path } from '@/components/visuals/Studio';

export default function ScopeChainExample() {
  const [v, set] = useState(0);
  const options = ['Inner scope', 'Outer scope'],
    code = [
      'const n = 2; function read() { const n = 7; return n; }',
      'const n = 2; function read() { return n; }',
    ],
    results = ['7', '2'];
  return (
    <>
      <Reading
        note={{
          principle:
            'A function checks its own scope first, then its enclosing scopes. The nearest matching binding wins.',
          worked:
            'An outer x is 3 and a local x is 5. Returning x inside the function gives 5. Removing the local declaration exposes 3.',
          cue: 'Start at return n and look for a declaration in the same function before looking outside.',
        }}
      />
      <Studio
        title="Scope Chain"
        question="Where is the name found?"
        value={v}
        onChange={set}
        options={options}
        code={code[v]}
        note="Lookup starts in read and continues outward only if the local binding is absent."
      >
        <Path nodes={[options[v], 'Result', results[v]]} focus={2} />
      </Studio>
    </>
  );
}
