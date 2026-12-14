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
  );
}
