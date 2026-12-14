import Reading from '@/components/instruction/Reading';
import { useState } from 'react';
import { Studio, Path } from '@/components/visuals/Studio';

export default function NamespacesExample() {
  const [v, set] = useState(0);
  const options = ['Text', 'Numbers'],
    code = ['text.format("sky")', 'money.format(2)'],
    results = ['SKY', '$2.00'];
  return (
    <>
      <Reading
        note={{
          principle:
            'An object can group related functions under one name. Member lookup starts with the object to the left of the dot.',
          worked:
            'A date formatter can show a calendar date while a currency formatter adds a currency symbol, even if both methods are called format.',
          cue: 'Here text.format capitalizes letters and money.format uses dollars and two decimal places. Check the receiver first.',
        }}
      />
      <Studio
        title="Namespaces"
        question="Can two libraries use the same method name?"
        value={v}
        onChange={set}
        options={options}
        code={code[v]}
        note="The object to the left of the dot selects the method. Namespaces keep the two functions separate."
      >
        <Path nodes={[options[v], 'Result', results[v]]} focus={2} />
      </Studio>
    </>
  );
}
