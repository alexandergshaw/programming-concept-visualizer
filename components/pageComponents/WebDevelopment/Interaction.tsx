import { useState, useRef, type FormEvent } from 'react';
import { Advance, Code, Flow, Lab, Panel, Pick, Slider } from './Kit';
import s from './lab.module.css';

export function Trace() {
  const [step, setStep] = useState(0);
  const [limit, setLimit] = useState(4);
  const [bug, switchMode] = useState(0);
  const values = [2,4,7];
  const input = values[step];
  const passes = (n:number) => bug ? n > limit : n >= limit;
  const count = values.slice(0,step).filter(passes).length;
  const op = bug ? '>' : '>=';
  return <Lab question="How many values are at least the cutoff? Step through the loop and watch for a value exactly on the boundary."
    controls={<><Slider label="Cutoff" min={1} max={8} unit="" value={limit} set={n=>{setLimit(n);setStep(0);}}/>
      <Pick label="Condition" options={['At least (>=)','Greater (>)']} index={bug} onPick={n=>{switchMode(n);setStep(0);}}/>
      <Advance step={step} max={3} move={setStep} next="Run One Pass"/></>}
    result={step < 3 ? `Next test · ${input} ${op} ${limit} is ${passes(input)}. ${passes(input)?'Add one.':'Skip this value.'}` :
      `The function returns ${count}. ` + (bug && values.includes(limit) ?
        'The strict comparison missed a value that equals the cutoff. Try >=.' : 'Try both operators with a cutoff of 4 to isolate the boundary case.')}
    steps={['A function receives the cutoff as a parameter. Its local count starts at zero.',
      'Each pass reads one array element. A true comparison runs the increment, while false leaves the count unchanged.',
      'Inspect the console trace and compare the last count with your prediction. Test below, at and above a boundary.']}
    further={['Explore JavaScript loops','/languages/javascript?concept=loops']}>
    <div className={s.pair}><Code>{`function tally(limit) {
  let count = 0;
  for (const n of [2, 4, 7]) {
    if (n ${op} limit) count++;
    console.log(n, count);
  }
  return count;
}
tally(${limit});`}</Code>
    <Panel title="Loop state"><div className={s.array}>
      {values.map((n,i)=><div key={n} data-active={step===i}><small>[{i}]</small><strong>{n}</strong>{step===i?'Next':step>i?(passes(n)?'+1':'Skip'):'Waiting'}</div>)}
    </div>
    <div className={s.row}><b>count = {count}</b><span>{step}/3 passes</span></div>
    <Code>{step ? values.slice(0,step).map((n,i)=>`n = ${n} · count = ${values.slice(0,i+1).filter(passes).length}`).join('\n') : 'Console · no output yet'}</Code>
    </Panel></div>
  </Lab>;
}

export function Dom() {
  const [items, change] = useState(['Lake']);
  const [next, set] = useState('Ridge');
  const [event, log] = useState('');
  function add() {
    const text = next.trim();
    if (!text || items.length >= 5) return;
    change([...items,text]);
    log('Added “' + text + '”. The listener created a list item and appended it to the list.');
  }
  function remove(i:number) {
    change(items.filter((_, index)=>index!==i));
    log('Removed “'+items[i]+'”. Only the selected node left the tree.');
  }
  return <Lab question="What changes in the document when you activate Add? Compare the visible list with the DOM tree."
    controls={<><label>Item text<input maxLength={18} value={next} onChange={e=>set(e.target.value)}/></label>
      <button className={s.primary} disabled={!next.trim()||items.length>=5} onClick={add}>Add Item</button></>}
    result={!next.trim() ? 'Type a label before adding a node.' : (event || 'Start with one list item. Use Tab and Enter to add another.') +
      (items.length===5?' Five nodes fill this example. Remove one to make room.':'')}
    steps={['The DOM is the browser’s tree of page elements. A click listener runs when a button is activated.',
      'Create a new li, set textContent to the input value and append the node. Text stays text even if it contains angle brackets.',
      'Remove one item. The browser updates the visible list without reloading the document.']}
    further={['Look inside event handlers','/languages/javascript?concept=Event%20Listeners']}>
    <div className={s.pair}><Panel title="Page preview"><ul>
      {items.map((item,i)=><li className={s.network} key={i}>{item}<button aria-label={`Remove ${item} at position ${i+1}`} onClick={()=>remove(i)}>Remove</button></li>)}
      </ul>{!items.length && <p>The list is empty.</p>}</Panel>
      <Panel title="Live DOM tree"><div className={s.tree}><b>ul</b>
        {items.map((item,i)=><div key={i}>li → “{item}”</div>)}</div></Panel>
    </div>
    <Code>{`addButton.addEventListener("click", () => {
  const item = document.createElement("li");
  item.textContent = input.value.trim();
  list.append(item);
});`}</Code>
  </Lab>;
}

export function Forms() {
  const field = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState('reader@');
  const [status, show] = useState<'empty'|'format'|'valid'|'idle'>('idle');
  const error = status==='empty' || status==='format';
  function submit(e:FormEvent) {
    e.preventDefault();
    const el = field.current!;
    if (el.validity.valid) { show('valid'); return; }
    show(el.validity.valueMissing ? 'empty' : 'format');
    el.focus();
  }
  const edit = (text: string) => { setValue(text); show('idle'); };
  return <Lab question="What feedback would help someone fix this field? Submit an incomplete address, then correct it."
    controls={<div className={s.actions}><button onClick={()=>edit('')}>Clear Field</button>
      <button onClick={()=>edit('reader@')}>Missing Domain</button><button onClick={()=>edit('reader@example.org')}>Valid Example</button></div>}
    result={status==='idle' ? 'Use the example addresses. This form checks the value locally and sends nothing.' :
      status==='valid' ? 'The syntax passed. Only a separate confirmation could show that the mailbox exists.' :
        'Submission stopped. Focus moved to the input and aria-describedby connects the field to its correction.'}
    steps={['A visible label names the field. The required and type attributes define checks the browser can perform.',
      'On submit, read validity. Explain the particular error next to the field and keep the original input.',
      'Validate again after correction. A real application must also check the data on the server.']}>
    <div className={s.pair}><Panel title="Local form">
      <form noValidate onSubmit={submit}>
        <label htmlFor="sample-email">Email address (required)</label>
        <input type="email" ref={field} id="sample-email" autoComplete="off" required value={value}
          onChange={e=>edit(e.target.value)} aria-invalid={error} aria-describedby="email-hint"/>
        <p id="email-hint" className={error?s.problem:s.hint}>{status==='empty'?'Enter an email address.':status==='format'?
          'Use a name, @ and a domain, such as reader@example.org.':status==='valid'?'✓ Format accepted.':'Try reader@example.org.'}</p>
        <button className={s.primary} type="submit">Check Address</button>
      </form>
    </Panel><Panel title="Validation state"><Code>{`<input type="email" required
  aria-invalid="${error}"
  aria-describedby="email-hint">`}</Code>
      <div className={s.network}>Last check<b>{({empty:'valueMissing',format:'typeMismatch',valid:'valid',idle:'Unchecked'})[status]}</b></div>
    </Panel></div>
  </Lab>;
}

const outcomes = [
  { response:'200 OK', body:'{"trails":["Lake","Ridge"]}', message:'The decoded object has a trails array. Read its first element to update the page.' },
  { response:'404 Not Found', body:'{"error":"Missing path"}', message:'The server replied, so fetch resolved. The response.ok check stops the success path.' },
  { response:'200 OK', body:'<html>Oops</html>', message:'The HTTP request succeeded, but the body is HTML. Parsing it as JSON fails.' },
  { response:'No response', body:'', message:'The network failed before a response arrived. There is no HTTP status to inspect.' },
];

export function Fetch() {
  const [choice, pick] = useState(0);
  const [step, move] = useState(0);
  const reply = outcomes[choice];
  const max = [4,3,4,2][choice];
  const done = step === max;
  const stages = ['Ready','Pending',choice===3?'Network error':'Response',choice===1?'HTTP error':'Parse JSON',choice===2?'Parse error':'Render'];
  return <Lab question="Does a 200 response guarantee usable data? Pause at each stage of a simulated fetch."
    controls={<><Pick label="Response" options={['Valid JSON','404','Broken JSON','Offline']} index={choice} onPick={i=>{pick(i);move(0);}}/>
      <Advance step={step} max={max} move={move} next={['Fetch','Receive','Check Status','Read Body'][step]} /></>}
    result={done ? reply.message : ['Choose a response and predict where the request will finish.',
      'The request is pending. await pauses this function while the page remains usable.',
      'Check response.ok before reading the body. A 404 does not automatically reject fetch.',
      'Parsing is a second asynchronous step. Does the body contain valid JSON?'][step]}
    further={['Practice reading JSON','/skills/apis?concept=json']}
    steps={['Show a loading state while you wait for a response. Handle a rejected request if there is no connection.',
      'Check the status, parse the body, then verify the data has the shape your page expects.',
      'Show the result or a useful recovery message. Switch back to valid JSON to retry.']}>
    <Flow labels={stages.slice(0,max+1)} active={step}/>
    <div className={s.pair}><Code>{`try {
  const res = await fetch("/trails");
  if (!res.ok) throw Error(res.statusText);
  const data = await res.json();
  if (!Array.isArray(data.trails))
    throw Error("Unexpected data");
  show(data.trails[0] ?? "No trails");
} catch {
  show("Unavailable. Try again.");
}`}</Code>
      <Panel title="Simulated network and page">
        <div className={s.network}>GET /trails<b>{step<2?stages[step]:reply.response}</b></div>
        <Code>{step>=2 && reply.body ? reply.body : 'No response body'}</Code>
        <p className={s.hint}>Page output</p><strong>{done ? choice ? 'Unavailable. Try again.' : JSON.parse(reply.body).trails[0] : step ? 'Loading…' : 'Ready'}</strong>
      </Panel></div>
  </Lab>;
}
