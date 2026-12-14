import Reading from '@/components/instruction/Reading';
import { useState } from 'react';
import { Studio, Path } from '@/components/visuals/Studio';

export default function ES6ModulesExample() {
  const [v, set] = useState(0);
  const options = ['Named', 'Default'],
    code = [
      'export const n = 7;\n// consumer.js\nimport {n} from "./a.js";',
      'export default 7;\n// consumer.js\nimport n from "./a.js";',
    ],
    results = ['n = 7', 'n = 7'];
  return (
    <>
      <Reading
        note={{
          principle:
            'A named import identifies an exported binding by name. A default import gets the default value and chooses a local name.',
          worked:
            'A named export size is imported as {size}. A default export of 4 could be imported under a local name such as length.',
          cue: 'Match the braces on the import line to the form of export in the other file.',
        }}
      />
      <Studio
        title="ES Modules"
        question="How do imports match their exports?"
        value={v}
        onChange={set}
        options={options}
        code={code[v]}
        note="A named import matches an exported name. The default import can choose its own local name."
      >
        <Path nodes={[options[v], 'Result', results[v]]} focus={2} />
      </Studio>
    </>
  );
}
