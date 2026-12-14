import Reading from '@/components/instruction/Reading';
import { useState } from 'react';
import { Studio, Path } from '@/components/visuals/Studio';

export default function ModulesBasics() {
  const [v, set] = useState(0);
  const options = ['Duplicate', 'Extract'],
    code = ['// Two files each define double(n)', '// One module exports double(n)'],
    results = ['2 definitions', '1 definition'];
  return (
    <>
      <Reading
        note={{
          principle: 'A module can export one definition for multiple files to import.',
          worked:
            'Two screens calculate a price with the same tax rule. Importing one shared function lets both screens use a single correction.',
          cue: 'Count definitions of double separately from the number of places that call it.',
        }}
      />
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
    </>
  );
}
