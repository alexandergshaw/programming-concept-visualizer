import { useState } from 'react';
import { Studio, Path } from '@/components/visuals/Studio';

export default function ModulesBasics() {
  const [v, set] = useState(0);
  const options = ['Duplicate', 'Extract'],
    code = ['// Two files each define double(n)', '// One module exports double(n)'],
    results = ['2 definitions', '1 definition'];
  return (
    <Studio
      title="Shared Modules"
      question="Where should a shared calculation live?"
      value={v}
      onChange={set}
      options={options}
      code={code[v]}
      note="A shared module gives both callers a single definition to import."
    >
      <Path nodes={[options[v], 'Result', results[v]]} focus={2} />
    </Studio>
  );
}
