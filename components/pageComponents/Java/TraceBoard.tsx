import s from '../Visuals.module.css';
import type { examples } from './examples';

type Lesson = typeof examples[number];
type Frame = [line: number, operation: string, value: string];
const diagrams: Record<string, [Frame, Frame, Frame]> = {
  'java-git': [[1,'Store text','"07"'], [2,'Join','"Row 07"'], [3,'Print','Row 07']],
  objects: [[2,'First reference','a → #1'], [3,'Same object','b → #1'], [4,'Shared field','n = 1']],
  validation: [[2,'Parse','0'], [3,'Check','0 < 1'], [8,'Handle','Use a positive number']],
  collections: [[1,'List','red · blue · red'], [2,'Set','red · blue'], [4,'Sizes','3 and 2']],
  inheritance: [[1,'Parent','Shape'], [5,'Instance','Circle'], [6,'Call name()','"circle"']],
  interfaces: [[1,'Input','3'], [4,'Double','6'], [5,'Add one','7']],
  files: [[3,'Line 1','Ada'], [4,'Line 2','Skip blank'], [5,'Line 3','Jo']],
  debugging: [[2,'Age 11','false ✓'], [2,'Age 12','false ≠ true'], [2,'Age 13','true ✓']],
  sql: [[3,'Read','Jo · Al · Bo'], [4,'Filter','Jo · Bo'], [5,'Sort','Bo · Jo']],
  persistence: [[1,'Create','0 rows'], [2,'Insert','1 · light'], [4,'Update','1 · dark']],
  events: [[1,'Initial count','0'], [3,'Click once','Clicks 1'], [4,'Click again','Clicks 2']],
  accessibility: [[1,'Text field','12 columns'], [3,'Label','City'], [4,'Access key','C']],
  queues: [[3,'Enqueue','A · B'], [4,'Peek at A','A · B'], [5,'Remove A','B']],
  rates: [[3,'Group A','4 / 8 = 50%'], [3,'Group B','6 / 15 = 40%'], [3,'Difference','10 pp']],
  integration: [[2,'Trim','"2"'], [3,'Convert','120'], [4,'Display','"120 s"']],
  release: [[2,'Below range','−1 → 0'], [2,'In range','6 → 6'], [2,'Above range','12 → 10']],
};

export default function TraceBoard({lesson, step}:{lesson:Lesson;step:number}) {
  const frames=diagrams[lesson.id];
  const line=frames[step]?.[0];
  return <>
    <pre className={s.code} aria-label={lesson.id==='sql'||lesson.id==='persistence'?'SQL code':'Java code'}><code>
      {lesson.code.split('\n').map((text,i)=><span key={i} data-line={line===i+1?'on':undefined}>
        <i aria-hidden="true">{i+1}</i>{text||' '}
      </span>)}
    </code></pre>
    <figure className={s.figure}>
      <figcaption className={s.cap}>Execution Trace <span>{step<0?'Ready':'Step '+(step+1)+' of '+frames.length}</span></figcaption>
      <div className={s.stage}>
        <ol className={s.nodes}>{frames.map(([,name,value],i)=>
          <li key={name} className={s.node} aria-current={i===step?'step':undefined}
            data-status={i>step?'next':lesson.id==='debugging'&&i===1?'error':i===step?'active':'past'}>
            <small>{i+1} · {name}</small><b>{i>step?'?':value}</b>
          </li>)}</ol>
      </div>
      {step>=0&&<div className={s.foot}><b>Line {line}</b><span className={s.mono}>{lesson.steps[step][0]}</span></div>}
    </figure>
  </>;
}
