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
  );
}
