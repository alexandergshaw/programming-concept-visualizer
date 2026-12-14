import { useState } from 'react';
import { Studio, Bars, Cells, Path } from './Studio';
import s from './Studio.module.css';

type Pair = [label: string, code: string, output: string];
type Model = [question: string, operator: string, first: Pair, second: Pair, why: string];
const codeModels: Record<string, Model> = {
  'php-strings': [
    'How does PHP distinguish joining from addition?',
    'Operator',
    ['Join', 'echo "4" . "2";', '42'],
    ['Add', 'echo 4 + 2;', '6'],
    'A dot joins text. The plus operator adds the numeric values.',
  ],
  'php-variables': [
    'Which value does echo read?',
    'Assign',
    ['Set', '$n = 3;\necho $n;', '3'],
    ['Increase', '$n = 3;\n$n = $n + 4;\necho $n;', '7'],
    'The right side reads the old 3 and adds 4. The assignment stores 7 before echo runs.',
  ],
  'php-comparisons': [
    'Does changing the comparison change the branch?',
    'Compare',
    ['Equal', 'echo ("5" == 5) ? "yes" : "no";', 'yes'],
    ['Identical', 'echo ("5" === 5) ? "yes" : "no";', 'no'],
    'The numeric string and integer compare equal by value. An identity check also requires matching types.',
  ],
  'php-conditions': [
    'What happens at the threshold?',
    'Test',
    ['Below', '$n = 4;\nif ($n >= 5) { echo "ready"; } else { echo "wait"; }', 'wait'],
    ['At limit', '$n = 5;\nif ($n >= 5) { echo "ready"; } else { echo "wait"; }', 'ready'],
    'The second input equals the limit. The equals sign in >= lets that value take the first branch.',
  ],
  'php-loops': [
    'Which numbers reach echo?',
    'Repeat',
    ['Strict limit', 'for ($i = 1; $i < 3; $i++) { echo $i; }', '12'],
    ['Inclusive limit', 'for ($i = 1; $i <= 3; $i++) { echo $i; }', '123'],
    'The test runs before each pass. Only the inclusive comparison allows a third pass. Echo adds no spaces here.',
  ],
  'php-functions': [
    'What value reaches the caller?',
    'Return',
    ['Pass 3', 'function doubleIt($n) { return $n * 2; }\necho doubleIt(3);', '6'],
    ['Pass 8', 'function doubleIt($n) { return $n * 2; }\necho doubleIt(8);', '16'],
    'Each call provides a new value for $n. The function doubles it and returns the result for echo to print.',
  ],
  'php-foreach': [
    'Does the loop print the keys or the values?',
    'Visit',
    ['Keys', '$data = ["A" => 4, "B" => 7];\nforeach ($data as $key => $value) { echo $key; }', 'AB'],
    ['Values', '$data = ["A" => 4, "B" => 7];\nforeach ($data as $key => $value) { echo $value; }', '47'],
    'Each pass binds one key and its value. Echo reads the chosen variable and writes its text immediately after the previous output.',
  ],
  'php-arrays': [
    'What selects a value in an associative array?',
    'Lookup',
    ['Name', '$row = ["name" => "Lee", "size" => 7]; echo $row["name"];', 'Lee'],
    ['Size', '$row = ["name" => "Lee", "size" => 7]; echo $row["size"];', '7'],
    'The string key identifies the field. Changing the key changes which value PHP returns.',
  ],
  'php-defaults': [
    'When does PHP use the fallback?',
    '??',
    ['Missing key', '$row = []; echo $row["count"] ?? 9;', '9'],
    ['Known zero', '$row = ["count" => 0]; echo $row["count"] ?? 9;', '0'],
    'The null coalescing operator uses the fallback for missing or null values. A stored zero is preserved.',
  ],
  annotations: [
    'Which assignment will the type checker accept?',
    'Check type',
    ['Number', 'const count: number = 3;', 'Accepted'],
    ['String', 'const count: number = "3";', 'Type error'],
    'The number annotation rules out a string, even when its characters look numeric. A type annotation does not convert runtime values.',
  ],
  narrowing: [
    'How can a single function handle text and numbers?',
    'typeof',
    [
      'Text',
      'function show(x: string | number) { return typeof x === "string" ? x.toUpperCase() : x.toFixed(1); }\nshow("sky");',
      'SKY',
    ],
    [
      'Number',
      'function show(x: string | number) { return typeof x === "string" ? x.toUpperCase() : x.toFixed(1); }\nshow(7);',
      '7.0',
    ],
    'The check narrows x to the correct type inside each branch. Each type exposes different methods.',
  ],
  'optional-properties': [
    'What happens when a field is omitted?',
    'Fallback',
    [
      'Present',
      'function label(x: {tag?: string}) { return x.tag ?? "None"; }\nlabel({tag: "Blue"});',
      'Blue',
    ],
    ['Omitted', 'function label(x: {tag?: string}) { return x.tag ?? "None"; }\nlabel({});', 'None'],
    'The question mark allows a missing property. The fallback supplies a label when its value is undefined.',
  ],

  'introduction-computers-run-programs': [
    'Where does a calculation happen?',
    'CPU',
    ['Add', '2 + 3', '5'],
    ['Multiply', '2 × 3', '6'],
    'The processor reads the instruction and operands, executes the operation and stores a result.',
  ],
  'compilers-interpreters': [
    'When does translation happen?',
    'Translate',
    ['Ahead of time', 'source → compiler → executable', 'Run binary'],
    ['At runtime', 'source → interpreter → execution', 'Run source'],
    'A compiler can prepare an executable before launch. An interpreter processes the program as it runs. Many runtimes combine both approaches.',
  ],
  hardware: [
    'What survives when power is off?',
    'Power off',
    ['RAM', 'Unsaved text in working memory', 'Lost'],
    ['Disk', 'Saved file on persistent storage', 'Retained'],
    'RAM holds active work temporarily. Saving writes a copy to nonvolatile storage.',
  ],
  memory: [
    'How do the same bits become different values?',
    'Decode',
    ['Integer', '01000001 as an unsigned integer', '65'],
    ['ASCII', '01000001 as a character', 'A'],
    'The set bits contribute 64 + 1. The ASCII table maps that value to a capital A.',
  ],
  'membership-operators': [
    'Does the collection contain this item?',
    'Membership',
    ['3', '3 in [2, 3, 5]', 'True'],
    ['4', '4 in [2, 3, 5]', 'False'],
    'Membership checks the values, even if the collection has fewer positions than the value you seek.',
  ],
  'boolean-logic': [
    'When does a single true input suffice?',
    'Combine',
    ['AND', 'True and False', 'False'],
    ['OR', 'True or False', 'True'],
    'AND needs both conditions. OR needs at least one.',
  ],
  'none-type': [
    'Is a missing count the same as zero?',
    'is None',
    ['None', 'None is None', 'True'],
    ['Zero', '0 is None', 'False'],
    'Zero is a number you can measure. None can represent the absence of a measurement.',
  ],
  'string-methods': [
    'What happens to the original string?',
    'Transform',
    ['Uppercase', '"Blue".upper()', 'BLUE'],
    ['Lowercase', '"Blue".lower()', 'blue'],
    'Both methods return new strings. The original spelling stays intact.',
  ],
  variables: [
    'Which value does the name refer to now?',
    'Assign',
    ['Initial', 'score = 4', '4'],
    ['Increment', 'score = 4\nscore = score + 2', '6'],
    'Read the old value on the right, add two and bind the result to the name on the left.',
  ],
  constants: [
    'What does const protect?',
    'Object',
    ['Change field', 'const box = {n: 2}; box.n = 3;', 'n = 3'],
    ['Reassign', 'const box = {n: 2}; box = {n: 3};', 'TypeError'],
    'The binding stays fixed. The object it points to can still have writable fields.',
  ],
  'numeric-expressions': [
    'Which operation runs first?',
    'Evaluate',
    ['Default', '2 + 3 * 4', '14'],
    ['Parentheses', '(2 + 3) * 4', '20'],
    'Multiplication takes priority unless parentheses group the addition first.',
  ],
  'user input': [
    'Why does the same input produce two answers?',
    'Read input',
    ['Text', '"7" + "2"', '"72"'],
    ['Number', 'int("7") + 2', '9'],
    'input() returns text. Convert a numeric string before doing arithmetic.',
  ],
  'string manipulation': [
    'Where does the extra space go?',
    'Clean',
    ['Trim', '"  Sky  ".strip()', '"Sky"'],
    ['Replace', '"  Sky  ".replace(" ", ".")', '"..Sky.."'],
    'strip removes surrounding whitespace. replace changes each matching character, including internal spaces.',
  ],
  'data types': [
    'How does + interpret the operands?',
    'Add',
    ['Numbers', '3 + 4', '7'],
    ['Text', '"3" + 4', '"34"'],
    'A string operand leads to concatenation here. Two numbers add numerically.',
  ],
  'identity-operators': [
    'Do two names point at the same object?',
    'Compare',
    ['Same object', 'const a = {}; const b = a; a === b', 'true'],
    ['Two objects', 'const a = {}; const b = {}; a === b', 'false'],
    'Two separately created objects have different identities even when their fields match.',
  ],
  'equality-operators': [
    'Does the check convert types?',
    'Compare',
    ['Loose', '"5" == 5', 'true'],
    ['Strict', '"5" === 5', 'false'],
    'Loose equality converts this numeric string. Strict equality requires matching types.',
  ],
  'ternary-operator': [
    'Which branch provides the value?',
    'age ≥ 18',
    ['Age 17', '17 >= 18 ? "adult" : "minor"', 'minor'],
    ['Age 18', '18 >= 18 ? "adult" : "minor"', 'adult'],
    'The condition chooses the first expression when true and the second when false.',
  ],
  conditionals: [
    'Which block runs at the boundary?',
    'n > 5',
    ['n = 5', 'if (5 > 5) show("high"); else show("low");', 'low'],
    ['n = 6', 'if (6 > 5) show("high"); else show("low");', 'high'],
    'A strict greater-than comparison excludes the boundary itself.',
  ],
  'switch-statement': [
    'Which label matches the input?',
    'switch',
    ['A', 'switch ("A") { case "A": return 1; default: return 0; }', '1'],
    ['B', 'switch ("B") { case "A": return 1; default: return 0; }', '0'],
    'The first case returns immediately for A. B reaches the default branch.',
  ],
  ifelse: [
    'Does equality count as passing?',
    'score ≥ 60',
    ['Score 59', '"pass" if 59 >= 60 else "retry"', 'retry'],
    ['Score 60', '"pass" if 60 >= 60 else "retry"', 'pass'],
    'The >= comparison includes 60. Exactly one branch supplies the value.',
  ],
  logicalandor: [
    'Will Python evaluate the second operand?',
    'Short circuit',
    ['AND', 'False and expensive_check()', 'False'],
    ['OR', 'True or expensive_check()', 'True'],
    'In both cases the first operand determines the result. The second function does not run.',
  ],
  functions: [
    'What comes back from a function call?',
    'double(n)',
    ['n = 2', 'const double = n => n * 2; double(2)', '4'],
    ['n = 7', 'const double = n => n * 2; double(7)', '14'],
    'The same function body uses a new local parameter for each call.',
  ],
  'function-basics': [
    'What value comes back to the caller?',
    'square(n)',
    ['n = 3', 'def square(n): return n * n\nsquare(3)', '9'],
    ['n = 5', 'def square(n): return n * n\nsquare(5)', '25'],
    'The argument becomes local n. The return statement hands the product back to the caller.',
  ],
  'function-parameters': [
    'Which inputs trigger the default?',
    'Default value',
    ['Omitted', 'const size = (n = 4) => n; size()', '4'],
    ['Zero', 'const size = (n = 4) => n; size(0)', '0'],
    'An omitted or undefined argument uses the default. Zero is an explicit value.',
  ],
  'scope-closures': [
    'What does a returned function remember?',
    'Captured n',
    ['First call', 'let n = 0; const next = () => ++n; next();', '1'],
    ['Second call', 'let n = 0; const next = () => ++n; next(); next();', '2'],
    'The same closure reads and updates the same binding across calls.',
  ],
  'modules-patterns': [
    'How does an export reach another file?',
    'Import',
    ['Named', 'export const limit = 5;\n// In another file\nimport {limit} from "./config.js";', 'limit = 5'],
    [
      'Alias',
      'export const limit = 5;\n// In another file\nimport {limit as max} from "./config.js";',
      'max = 5',
    ],
    'An alias changes the name in the importing file. The exporting module stays the same.',
  ],
  modules: [
    'Which name enters the local namespace?',
    'Import',
    ['Module', 'import math\nmath.sqrt(16)', '4.0'],
    ['Function', 'from math import sqrt\nsqrt(16)', '4.0'],
    'Both calls use the same function. The import form determines how you name it.',
  ],
  'math-library': [
    'Where does rounding move a negative number?',
    'Round',
    ['Floor', 'math.floor(-2.3)', '−3'],
    ['Ceiling', 'math.ceil(-2.3)', '−2'],
    'Floor moves toward negative infinity. Ceiling moves toward positive infinity.',
  ],
  'javascript-errors': [
    'At what point does execution stop?',
    'Runtime',
    ['Unknown name', 'missingName + 1', 'ReferenceError'],
    ['Wrong type', 'null.name', 'TypeError'],
    'The first name cannot be resolved. The second value exists but cannot supply a property.',
  ],
  'try-catch-finally': [
    'Which block runs on both paths?',
    'Try',
    ['Valid JSON', `try { JSON.parse('[]') } catch { warn() } finally { close() }`, 'close'],
    ['Broken JSON', `try { JSON.parse('[') } catch { warn() } finally { close() }`, 'warn → close'],
    'catch handles the parsing error. finally still runs after either outcome.',
  ],
  'object-fundamentals': [
    'Where does a property lookup go?',
    'Read field',
    ['Known key', 'const item = {size: 7}; item.size', '7'],
    ['Missing key', 'const item = {size: 7}; item.cost', 'undefined'],
    'A missing property yields undefined when the prototype chain has no matching property.',
  ],
  'inheritance-hierarchies': [
    'Which object supplies the value?',
    'Lookup',
    ['Inherited', 'const a = Object.create({x: 4}); a.x', '4'],
    ['Own field', 'const a = Object.create({x: 4}); a.x = 8; a.x', '8'],
    'An own field is consulted before the prototype.',
  ],
  'object-patterns': [
    'Do separate factory calls share state?',
    'Factory',
    ['First instance', 'const make = () => ({n:0}); const a = make(); ++a.n;', '1'],
    ['New instance', 'const make = () => ({n:0}); const a = make(); ++a.n; make().n;', '0'],
    'The factory creates a new object each time. Incrementing a field on one leaves the other alone.',
  ],
  'classes-objects': [
    'Can two instances have different attributes?',
    'Point(x)',
    ['Point A', 'a = Point(2)\na.x', '2'],
    ['Point B', 'b = Point(7)\nb.x', '7'],
    'The initializer stores x on each new Point. Instances share a class, but each stores its own position.',
  ],
  'attributes-methods': [
    'What changes when a method runs?',
    'Counter',
    ['Read', 'counter.value', '2'],
    ['Advance', 'counter.increment()\ncounter.value', '3'],
    'In this counter, increment adds one to the value attribute on the receiving object.',
  ],
  inheritance: [
    'Where is the method defined?',
    'Lookup',
    ['Inherited', 'Animal.speak = lambda self: "sound"\nclass Cat(Animal): pass\nCat().speak()', 'sound'],
    ['Override', 'class Cat(Animal):\n    def speak(self): return "meow"\nCat().speak()', 'meow'],
    'An override on Cat takes precedence over the inherited method from Animal.',
  ],
  encapsulation: [
    'What should the public setter accept?',
    'Check value',
    ['Valid', 'level.set(8)', '8'],
    ['Out of range', 'level.set(12)', 'ValueError'],
    'This setter allows 0 through 10. It checks the input before assigning the internal value.',
  ],
  polymorphism: [
    'Can one method name produce different results?',
    'area()',
    ['Square', 'Square(side=3).area()', '9'],
    ['Rectangle', 'Rectangle(3, 4).area()', '12'],
    'Each shape supplies its own implementation. The caller only needs the shared method name.',
  ],
  abstraction: [
    'What changes behind a shared interface?',
    'read()',
    ['From memory', 'StringIO("hi").read()', 'hi'],
    ['From a file', 'with open("hi.txt") as f:\n    text = f.read()', 'hi'],
    'Both sources contain the same text. A common read operation hides where the characters were stored.',
  ],
};

function Branch({ model, title }: { model: Model; title: string }) {
  const [i, set] = useState(0);
  const [q, op, a, b, note] = model,
    row = i ? b : a;
  return (
    <Studio
      title={title}
      question={q}
      options={[a[0], b[0]]}
      onChange={set}
      value={i}
      code={row[1]}
      note={note}
    >
      <div className={s.branch}>
        <b>{row[0]}</b>
        <span>{op}</span>
        <div>
          {[a, b].map((x, k) => (
            <strong key={k} data-active={k === i}>
              {x[2]}
            </strong>
          ))}
        </div>
      </div>
    </Studio>
  );
}

function Sequence({ id, title }: { id: string; title: string }) {
  const [v, set] = useState(0);
  const base = [3, 5, 8],
    step = Math.min(2, v);
  const seq: Record<string, [string, string[], number[] | string[], number, string, string]> = {
    stacks: [
      'Which item leaves the top first?',
      ['Start', 'Pop', 'Push 9'],
      v === 1 ? [3, 5] : v === 2 ? [3, 5, 9] : base,
      v === 1 ? 1 : 2,
      'Top at right',
      'A stack removes the newest item first. After removing 8, a push places 9 above 5.',
    ],
    queues: [
      'Who is next in line?',
      ['Start', 'Serve', 'Add 9'],
      v === 1 ? [5, 8] : v === 2 ? [5, 8, 9] : base,
      0,
      'Front at left',
      'A queue serves the oldest item. Adding 9 at the back leaves 5 at the front after 3 is served.',
    ],
    'linked-lists': [
      'What follows the first node?',
      ['Original', 'Insert 4', 'Skip 5'],
      v === 1 ? [3, 4, 5, 8] : v === 2 ? [3, 4, 8] : base,
      1,
      'Traversal order',
      'Inserting 4 changes a link. Linking 4 directly to 8 bypasses 5 without moving 8 in memory.',
    ],
    lists: [
      'What happens to the last index?',
      ['Start', 'Append 9', 'Remove 3'],
      v === 1 ? [3, 5, 8, 9] : v === 2 ? [5, 8, 9] : base,
      v === 1 ? 3 : 2,
      'List',
      'Appending adds a position. Removing the first value shifts later values left.',
    ],
    arrays: [
      'Where does a new element land?',
      ['Original', 'push(9)', 'unshift(9)'],
      v === 1 ? [3, 5, 8, 9] : v === 2 ? [9, 3, 5, 8] : base,
      [2, 3, 0][v],
      'Array',
      'push adds to the right. unshift inserts at index zero and shifts existing positions.',
    ],
    tuples: [
      'Can a tuple grow in place?',
      ['Original', 'Add (9,)'],
      v ? [3, 5, 8, 9] : base,
      v ? 3 : 2,
      'Tuple',
      'Concatenation creates a new tuple. The original (3, 5, 8) stays unchanged.',
    ],
    sets: [
      'Does a duplicate add another member?',
      ['Original', 'Add 5', 'Add 9'],
      v === 2 ? [3, 5, 8, 9] : base,
      [0, 1, 3][v],
      'Members',
      'Adding 5 again leaves the size at three. The positions here show display order, not set indexes.',
    ],
    'len-function': [
      'How many elements does len count?',
      ['Flat list', 'Nested list', 'Text'],
      v === 1 ? ['3', '[5, 8]'] : v === 2 ? ['c', 'a', 't'] : base,
      -1,
      'Length ' + (v === 1 ? 2 : 3),
      'A nested list occupies one position in its parent. For text, len counts Unicode code points.',
    ],
    maps: [
      'What happens to an existing key?',
      ['Original', 'Set A', 'Set C'],
      v === 2 ? ['A → 9', 'B → 5', 'C → 8'] : ['A → ' + (v ? 9 : 3), 'B → 5'],
      v === 2 ? 2 : 0,
      'Map',
      'Setting A replaces its value. Setting a new key C adds an entry.',
    ],
    dicts: [
      'Which key changes the dictionary size?',
      ['Original', 'Update A', 'Insert C'],
      v === 2 ? ['A: 9', 'B: 5', 'C: 8'] : ['A: ' + (v ? 9 : 3), 'B: 5'],
      v === 2 ? 2 : 0,
      'Keys',
      'A key identifies one value. Reassigning A leaves the size unchanged. Adding C changes it.',
    ],
    sorting: [
      'What moves after each adjacent swap?',
      ['Start', 'Swap 8 and 3', 'Swap 8 and 5'],
      [
        [8, 3, 5],
        [3, 8, 5],
        [3, 5, 8],
      ][v],
      step,
      'Largest value',
      'One left-to-right bubble sort pass moves 8 to the end. Each comparison uses neighboring values.',
    ],
    'accumulator-pattern': [
      'How does the running total grow?',
      ['First', 'Second', 'Third'],
      base,
      step,
      'Sum = ' + [3, 8, 16][v],
      'Start at zero and add each highlighted value once. The running total carries the result into the next iteration.',
    ],
  };
  const choice = seq[id];
  if (choice)
    return (
      <Studio
        title={title}
        question={choice[0]}
        options={choice[1]}
        value={v}
        onChange={set}
        note={choice[5]}
      >
        <Cells items={choice[2]} focus={choice[3]} linked={id === 'linked-lists'} caption={choice[4]} />
      </Studio>
    );
  if (id === 'big-o-notation' || id === 'algorithm-analysis') {
    const n = [4, 8, 16][v];
    return (
      <Studio
        title={title}
        question="How much work does doubling the input add?"
        options={['4 items', '8 items', '16 items']}
        value={v}
        onChange={set}
        note="These are example operation counts for three growth patterns. Doubling n adds one halving step, doubles a full scan and quadruples all ordered pairs."
      >
        <Bars labels={['log₂ n', 'n', 'n²']} values={[Math.log2(n), n, n * n]} max={n * n} />
      </Studio>
    );
  }
  if (id.startsWith('searching') || id === 'trees')
    return (
      <Studio
        title={title}
        question="Where would you look for 12 in sorted data?"
        options={['Start at 8', 'Go right', 'Go left']}
        value={v}
        onChange={set}
        note={
          [
            '12 is larger than 8. Eliminate the left half.',
            '14 is too large. Its left child is the only remaining candidate on this path.',
            '12 matches the target after three comparisons.',
          ][v]
        }
      >
        <svg
          viewBox="0 0 330 135"
          className={s.tree}
          role="img"
          aria-label={'Search path ' + [8, 14, 12].slice(0, v + 1).join(' then ')}
        >
          <path
            d="M47 116L82 68L165 19L248 68L283 116M82 68L117 116M248 68L213 116"
            stroke="var(--line-strong)"
            strokeWidth="2.5"
            fill="none"
          />
          <path
            d={['M165 19', 'M165 19L248 68', 'M165 19L248 68L213 116'][v]}
            fill="none"
            stroke="var(--info)"
            strokeWidth="3"
          />
          {[
            [165, 19, 8],
            [248, 68, 14],
            [213, 116, 12],
            [82, 68, 4],
            [47, 116, 2],
            [117, 116, 6],
            [283, 116, 18],
          ].map(([x, y, n], k) => (
            <g key={n}>
              <circle
                cx={x}
                cy={y}
                r="16"
                stroke={k <= v ? 'var(--info)' : 'var(--line-strong)'}
                fill={k === v ? 'var(--info)' : 'var(--paper-raised)'}
                strokeWidth="2"
              />
              <text
                x={x}
                y={y + 5}
                textAnchor="middle"
                fill={k === v ? 'var(--paper-raised)' : 'var(--ink)'}
                fontSize="14"
                fontWeight="700"
              >
                {n}
              </text>
            </g>
          ))}
        </svg>
      </Studio>
    );
  if (id.startsWith('recursion'))
    return (
      <Studio
        title={title}
        question="When can the pending calls return?"
        options={['Call', 'Base case', 'Return']}
        value={v}
        onChange={set}
        note={
          [
            'Each call waits for a smaller factorial.',
            'At 1, return 1 without calling again.',
            'Multiply the returned values on the way back up.',
          ][v]
        }
      >
        <Path
          nodes={
            [
              ['3 × f(2)', '2 × f(1)', 'f(1)'],
              ['Waiting', 'Waiting', 'Return 1'],
              ['1', '2 × 1', '3 × 2 = 6'],
            ][v]
          }
          focus={[0, 2, 2][v]}
        />
      </Studio>
    );
  if (id.includes('loop'))
    return (
      <Studio
        title={title}
        question="When does the loop stop?"
        options={['First pass', 'Last pass', 'Exit']}
        value={v}
        onChange={set}
        code={
          id === 'forloops'
            ? 'for i in range(3): print(i)'
            : id === 'whileloops'
              ? 'i = 0\nwhile i < 3:\n    print(i)\n    i += 1'
              : 'for (let i = 0; i < 3; i++) console.log(i);'
        }
        note="The loop visits 0, 1 and 2. The upper bound of 3 is excluded, so no fourth value is printed."
      >
        <Cells
          caption={['First output', 'Last output', 'Loop complete'][v]}
          items={[0, 1, 2]}
          focus={[0, 2, -1][v]}
        />
      </Studio>
    );
  return null;
}
function Turtle({ id, title }: { id: string; title: string }) {
  const [v, set] = useState(0),
    pen = id === 'turtle-pen',
    move = id === 'turtle-moving' || id === 'turtle-intro';
  const n = v + 3,
    angle = 360 / n,
    points = Array.from({ length: n }, (_, i) => [
      120 + 68 * Math.cos(((i * angle - 90) * Math.PI) / 180),
      86 + 68 * Math.sin(((i * angle - 90) * Math.PI) / 180),
    ]);
  const x = move ? [56, 132, 132][v] : pen ? 196 : 120,
    y = move ? [122, 122, 46][v] : pen ? 86 : 18;
  return (
    <Studio
      title={title}
      question={
        pen
          ? 'What changes when the pen is lifted?'
          : move
            ? 'How are direction and position different?'
            : 'Which turn closes the shape?'
      }
      options={
        pen
          ? ['Pen down', 'Lift halfway', 'Pen up']
          : move
            ? ['Start', 'Forward', 'Turn and move']
            : ['Triangle', 'Square', 'Pentagon']
      }
      value={v}
      onChange={set}
      code={
        pen
          ? ['forward(152)', 'forward(76)\npenup()\nforward(76)', 'penup()\nforward(152)'][v]
          : move
            ? ['# Facing east', 'forward(76)', 'forward(76)\nleft(90)\nforward(76)'][v]
            : 'for _ in range(' + n + '):\n    forward(80)\n    left(' + angle + ')'
      }
      note={
        pen
          ? 'The turtle reaches the same end point. Only movement with the pen down leaves a trail.'
          : move
            ? 'A turn changes the heading. The next forward instruction uses that new direction.'
            : 'Each turn is 360° divided by the side count. Drawings are scaled to fit.'
      }
    >
      <svg
        className={s.tree}
        viewBox="0 0 240 172"
        role="img"
        aria-label={
          pen
            ? 'Pen trail with ' + [152, 76, 0][v] + ' drawn units'
            : move
              ? 'Turtle position ' + x + ', ' + y
              : n + ' sided regular polygon'
        }
      >
        {move || pen ? (
          <path
            d={
              pen
                ? ['M44 86H196', 'M44 86H120', 'M44 86'][v]
                : ['M56 122', 'M56 122H132', 'M56 122H132V46'][v]
            }
            stroke="var(--info)"
            strokeWidth="4"
            fill="none"
          />
        ) : (
          <polygon points={points.join(' ')} stroke="var(--info)" fill="var(--info-bg)" strokeWidth="3" />
        )}
        <g
          transform={
            'translate(' +
            x +
            ' ' +
            y +
            ') rotate(' +
            (move && v === 2 ? -90 : !pen && !move ? angle / 2 : 0) +
            ')'
          }
          fill="var(--success)"
          stroke="var(--paper-raised)"
          strokeWidth="1.5"
        >
          <ellipse rx="12" ry="9" />
          <circle cx="13" r="5" />
          {[-1, 1].map((k) => (
            <path
              key={k}
              d={'M-7 ' + k * 8 + 'l-3 ' + k * 4 + 'M7 ' + k * 8 + 'l3 ' + k * 4}
              stroke="var(--success)"
              strokeWidth="4"
            />
          ))}
        </g>
      </svg>
    </Studio>
  );
}
export default function CodeLab({ id, title, js }: { id: string; title: string; js: boolean }) {
  if (id.startsWith('turtle-')) return <Turtle id={id} title={title} />;
  const model = codeModels[id];
  if (model)
    return (
      <Branch
        title={title}
        model={
          js && id === 'variables'
            ? [
                model[0],
                model[1],
                ['Initial', 'let score = 4;', '4'],
                ['Increment', 'let score = 4; score += 2;', '6'],
                model[4],
              ]
            : model
        }
      />
    );
  return <Sequence title={title} id={id} />;
}
