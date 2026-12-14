import Reading from '@/components/instruction/Reading';
import { useState } from 'react';
import { Studio, Path } from '@/components/visuals/Studio';

export default function IIFEExample() {
  const [v, set] = useState(0);
  const options = ['Define', 'Invoke immediately'],
    code = ['const result = () => 7;', 'const result = (() => 7)();'],
    results = ['Function', '7'];
  return (
    <>
      <Reading
        note={{
          principle:
            'A function expression creates a callable value. Parentheses after the expression call it immediately.',
          worked: 'Storing () => 2 saves a function. Writing (() => 2)() calls it on the spot and stores 2.',
          cue: 'Look for a final pair of parentheses after the entire function expression.',
        }}
      />
      <Studio
        title="IIFE"
        question="When is the function called?"
        value={v}
        onChange={set}
        options={options}
        code={code[v]}
        note="Parentheses at the end invoke the function immediately. Its return value becomes result."
      >
        <Path nodes={[options[v], 'Result', results[v]]} focus={2} />
      </Studio>
    </>
  );
}
