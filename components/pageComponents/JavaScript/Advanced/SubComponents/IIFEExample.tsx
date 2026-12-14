import { useState } from 'react';
import { Studio, Path } from '@/components/visuals/Studio';

export default function IIFEExample() {
  const [v, set] = useState(0);
  const options = ['Define', 'Invoke immediately'],
    code = ['const result = () => 7;', 'const result = (() => 7)();'],
    results = ['Function', '7'];
  return (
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
  );
}
