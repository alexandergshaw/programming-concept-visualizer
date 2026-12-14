import { useEffect, useState } from 'react';
import { Studio, Path } from './Studio';
import s from './Studio.module.css';
type Demo = [question: string, choices: string[], code: string, note: string];
const demos: Record<string, Demo> = {
  'react-architecture': [
    'Which part of the tree owns the label?',
    ['Parent', 'Child'],
    '<App>\n  <Header title={title} />\n</App>',
    'App owns the title. Header receives a prop and renders the text. Follow the highlighted component.',
  ],
  'component-basics': [
    'How many independent copies can one component create?',
    ['One instance', 'Two instances'],
    'function Badge({ name }) { return <strong>{name}</strong> }',
    'Both badges use one definition. Each instance receives its own name.',
  ],
  'jsx-syntax': [
    'When does JSX evaluate the expression?',
    ['Literal', 'Expression'],
    '<span>2 + 3</span>  // text\n<span>{2 + 3}</span>  // expression',
    'Text inside a tag stays literal. Curly braces tell JSX to evaluate JavaScript.',
  ],
  props: [
    'Which part of the UI follows a prop?',
    ['Mia', 'Leo'],
    '<Badge name={person} />',
    'The parent passes a new name. Both the initial and the displayed name come from the same prop.',
  ],
  state: [
    'Does a local change affect both counters?',
    ['Left counter', 'Right counter'],
    'const [count, setCount] = useState(0);\nsetCount(n => n + 1);',
    'Each mounted counter owns a state value. Increment the selected one and compare its neighbor.',
  ],
  'event-handling': [
    'Which event updates the preview?',
    ['Click', 'Double click'],
    '<button onClick={handleClick}>Add</button>',
    'Pass the function as the handler. React invokes it when the selected event occurs.',
  ],
  'hooks-basics': [
    'When does an effect see the new count?',
    ['Count 1', 'Count 2'],
    'useEffect(() => { setSynced(count) }, [count]);',
    'The render uses the new count. After the update commits, the effect runs because its dependency changed.',
  ],
  'use-context': [
    'Which descendants receive the shared preference?',
    ['Compact', 'Roomy'],
    '<DensityContext.Provider value={density}>\n  <Menu />\n</DensityContext.Provider>',
    'Both rows read the nearest provider. A density change reaches all subscribers under it.',
  ],
  'custom-hooks': [
    'Do two calls to a custom hook share state?',
    ['First toggle', 'Second toggle'],
    'function useToggle() {\n  const [on, set] = useState(false);\n  return [on, () => set(x => !x)];\n}',
    'Each call owns a separate state slot. The two instances share the hook logic.',
  ],
  'conditional-rendering': [
    'Which branch is visible?',
    ['Signed out', 'Signed in'],
    '{signedIn ? <Profile /> : <SignIn />}',
    'Changing the condition replaces one branch in the rendered tree with the other.',
  ],
  'lists-keys': [
    'What happens to an edited row when the order changes?',
    ['A first', 'B first'],
    'items.map(item => <Row key={item.id} item={item} />)',
    'Edit a name, then reverse the order. A stable key keeps the input and its state with the same record.',
  ],
  forms: [
    'Can two elements stay in sync with one field?',
    ['Start empty', 'Load example'],
    '<input value={name} onChange={e => setName(e.target.value)} />',
    'The input writes to state. The greeting reads that same state on every change.',
  ],
  'event listeners': [
    'Which action calls the listener?',
    ['Click', 'Double click'],
    'button.addEventListener("click", add);',
    'Change the event, then try the button. Only the registered event increments the counter.',
  ],
  'event-driven dom': [
    'Which element changes after the event?',
    ['Show details', 'Hide details'],
    'panel.hidden = !show;',
    'The handler updates one element’s visibility. The rest of the document stays in place.',
  ],
  'jquery-basics': [
    'Which elements match a class selector?',
    ['All rows', 'Only featured'],
    '$("li").addClass("selected")',
    'A selector groups matching nodes. One operation changes every node in that group.',
  ],
  'jquery-selectors-chaining': [
    'How does a chain narrow a selection?',
    ['All rows', 'First match'],
    '$("li").first().addClass("selected")',
    'first() narrows the collection to one node before the class is applied.',
  ],
  'jquery-dom-manipulation': [
    'Where does the new item appear?',
    ['Append', 'Prepend'],
    '$("ul").append("<li>New</li>")',
    'append inserts after the last child. prepend inserts before the first child.',
  ],
  'website-management/introduction': [
    'When will a visitor see the new headline?',
    ['Save draft', 'Publish'],
    '',
    'The editor can save a draft without changing the published page. Publishing makes this revision available to visitors.',
  ],
  'website-basics': [
    'What appears before the stylesheet loads?',
    ['HTML only', 'With CSS'],
    '',
    'HTML supplies structure and content. CSS changes layout and appearance without changing the copy.',
  ],
  'cms-components': [
    'Which layer changes the site?',
    ['Content', 'Template'],
    '',
    'Editing content changes the headline. Editing a shared template changes how entries are presented.',
  ],
  'cms-intro': [
    'How many pages use a shared template?',
    ['Plain template', 'Update template'],
    '',
    'A single change to the shared template changes the presentation of both entries while preserving their separate text.',
  ],
};
function useToggle() {
  const [on, set] = useState(false);
  return [on, () => set((v) => !v)] as const;
}
function Row({ name }: { name: string }) {
  const [text, set] = useState(name);
  return (
    <label>
      Key {name[0]} <input aria-label={'Edit ' + name} value={text} onChange={(e) => set(e.target.value)} />
    </label>
  );
}
function Badge({ name }: { name: string }) {
  return (
    <div className={s.preview}>
      <span>{name[0]}</span>
      <b>{name}</b>
    </div>
  );
}
export default function PreviewLab({ id, title }: { id: string; title: string }) {
  const [v, set] = useState(0),
    [counts, setCounts] = useState([0, 0]),
    [name, setName] = useState(''),
    [synced, sync] = useState(1);
  const left = useToggle(),
    right = useToggle(),
    toggles = [left, right];
  useEffect(() => {
    if (id === 'hooks-basics') sync(v + 1);
  }, [v, id]);
  const [q, options, code, note] = demos[id];
  const event = id === 'event-handling' || id === 'event listeners',
    web = id.startsWith('cms') || id.startsWith('website');
  const increment = () => setCounts((old) => old.map((c, i) => (i === (event ? 0 : v) ? c + 1 : c)));
  let sample = code;
  if (event && v) sample = code.replace('onClick', 'onDoubleClick').replace('"click"', '"dblclick"');
  if (id === 'jquery-basics' && v) sample = code.replace('"li"', '"li.featured"');
  if (id === 'jquery-selectors-chaining' && !v) sample = code.replace('.first()', '');
  if (id === 'jquery-dom-manipulation' && v) sample = code.replace('append', 'prepend');
  const pick = (i: number) => {
    set(i);
    if (id === 'forms') setName(i ? 'Mia' : '');
  };
  function preview() {
    if (web) {
      const multi = id === 'cms-intro',
        plain = (id === 'website-basics' || multi) && !v;
      const heading =
        id === 'website-management/introduction'
          ? v
            ? 'Summer walks'
            : 'Spring walks'
          : id === 'cms-components' && !v
            ? 'Ridge walk'
            : 'Lake walk';
      return (
        <>
          {[heading, ...(multi ? ['Ridge walk'] : [])].map((text) => (
            <div key={text} className={plain ? '' : s.post}>
              {!plain && (
                <svg viewBox="0 0 180 53" width="100%" aria-hidden="true">
                  <rect width="180" height="53" fill="var(--info-bg)" />
                  <circle cx="141" cy="17" r="10" fill="var(--warning)" />
                  <path d="M0 48L48 7L109 48L146 28L180 44V53H0Z" fill="var(--info)" />
                  <path d="M0 25Q50 55 96 32T180 35V53H0Z" fill="var(--success)" />
                </svg>
              )}
              <b>{text}</b>
              <div>5 km · Easy</div>
            </div>
          ))}
        </>
      );
    }
    if (event)
      return (
        <button
          onClick={v ? undefined : increment}
          onDoubleClick={v ? increment : undefined}
          onKeyDown={(e) => {
            if (v && e.key === 'Enter') increment();
          }}
        >
          {v ? 'Double click or press Enter' : 'Click'} to add · {counts[0]}
        </button>
      );
    if (id.startsWith('jquery')) {
      const add = id === 'jquery-dom-manipulation';
      return (add ? (v ? ['New', 'Blue', 'Gold'] : ['Blue', 'Gold', 'New']) : ['Blue', 'Gold']).map(
        (x, i) => (
          <b
            key={x}
            className={s.selection}
            data-highlight={add ? x === 'New' : !v || i === (id === 'jquery-basics' ? 1 : 0)}
          >
            {x}
            {!add && id === 'jquery-basics' && i === 1 ? ' · featured' : ''}
          </b>
        ),
      );
    }
    switch (id) {
      case 'react-architecture':
        return (
          <div className={s.selection} data-highlight={!v}>
            App
            <div className={s.selection} data-highlight={!!v}>
              Header · Walks
            </div>
          </div>
        );
      case 'jsx-syntax':
        return <b>{v ? 2 + 3 : '2 + 3'}</b>;
      case 'conditional-rendering':
        return v ? <Badge name="Mia" /> : <b>Sign in to see your profile</b>;
      case 'component-basics':
        return (
          <>
            <Badge name="Mia" />
            {v === 1 && <Badge name="Leo" />}
          </>
        );
      case 'props':
        return <Badge name={options[v]} />;
      case 'state':
        return (
          <>
            <div className={s.preview}>
              {counts.map((c, i) => (
                <span key={i}>{c}</span>
              ))}
            </div>
            <button onClick={increment}>Increment {v ? 'right' : 'left'}</button>
          </>
        );
      case 'forms':
        return (
          <>
            <input
              aria-label="Name"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <strong>Hello, {name || 'guest'}!</strong>
          </>
        );
      case 'lists-keys':
        return (v ? ['Ben', 'Ava'] : ['Ava', 'Ben']).map((x) => <Row key={x[0]} name={x} />);
      case 'custom-hooks':
        return (
          <>
            {toggles.map(([on], i) => (
              <b key={i}>
                {i ? 'Second' : 'First'} · {on ? 'On' : 'Off'}
              </b>
            ))}
            <button onClick={toggles[v][1]}>Toggle {v ? 'second' : 'first'}</button>
          </>
        );
      case 'hooks-basics':
        return (
          <>
            <b>Rendered count · {v + 1}</b>
            <span>Effect received · {synced}</span>
          </>
        );
      case 'use-context':
        return ['Home', 'Search'].map((x) => (
          <div key={x} style={{ padding: v ? 22 : 5, background: 'var(--info-bg)' }}>
            {x}
          </div>
        ));
      default:
        return (
          <>
            <b>Lake walk</b>
            {!v && <span>5 km · Easy</span>}
          </>
        );
    }
  }
  return (
    <Studio title={title} question={q} options={options} value={v} onChange={pick} note={note} code={sample}>
      <div className={s.demo}>
        <Path
          nodes={
            web
              ? ['Editor', 'Template', 'Page']
              : id.startsWith('jquery') || id.startsWith('event ')
                ? ['Select', 'Update', 'DOM']
                : ['Input', 'Render', 'Screen']
          }
          focus={web && id.includes('introduction') && !v ? 0 : 2}
        />
        <div className={s.window}>
          <div className={s.browser}>{web ? 'Visitor view' : 'Live preview'}</div>
          <div className={s.view}>{preview()}</div>
        </div>
      </div>
    </Studio>
  );
}
