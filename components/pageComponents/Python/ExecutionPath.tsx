import type { PythonTrace } from './traces/types';
import s from '../Visuals.module.css';

export default function ExecutionPath({trace, current, onPick}:{
  trace:PythonTrace; current:number; onPick:(index:number)=>void
}) {
  const lines=trace.code.split('\n').length;
  const count=trace.steps.length;
  const width=Math.max(260,count*44),height=Math.min(190, Math.max(90,lines*15));
  const x=(i:number)=>(i+.5)*width/count;
  const y=(line:number)=>16+(height-32)*(line-1)/Math.max(1,lines-1);
  const path=trace.steps.map(({line},i)=>x(i)+','+y(line));
  return <figure className={s.figure}>
    <figcaption className={s.cap}>Execution Path <span>Line {trace.steps[current].line}</span></figcaption>
    <div className={s.stage}>
      <div style={{maxWidth:width*1.72,marginInline:'auto'}}>
      <svg role="img" aria-label={'Code lines in execution order, '+trace.steps.map(st=>st.line).join(', ')}
        style={{width:'100%',display:'block',height:'auto'}} viewBox={'0 0 '+width+' '+height}>
        {Array.from(new Set(trace.steps.map(st=>st.line))).map(line=>
          <path key={line} d={'M8 '+y(line)+'H'+(width-8)} stroke="var(--line-strong)" strokeDasharray="3 3"/>)}
        <polyline points={path.join(' ')} fill="none" stroke="var(--ink-faint)" strokeWidth="2" strokeDasharray="4 4"/>
        <polyline points={path.slice(0,current+1).join(' ')} fill="none" stroke="var(--info)" strokeWidth="3"/>
        {trace.steps.map(({line},i)=><g key={i} transform={'translate('+x(i)+' '+y(line)+')'}>
          {i===current&&<circle r="15" fill="var(--info)" opacity=".22"/>}
          <circle r="11" stroke={i<=current?'var(--info)':'var(--line-strong)'} strokeWidth="1.5" fill={i===current?'var(--info-bg)':'var(--paper-raised)'}/>
          <text y="4" textAnchor="middle" fontSize="11" fontWeight="700" fill={i===current?'var(--info)':'var(--ink)'}>{line}</text>
        </g>)}
      </svg>
      <nav className={s.steps} aria-label="Jump to a step">{trace.steps.map(({line},i)=>
        <button key={i} type="button" onClick={()=>onPick(i)} aria-current={i===current?'step':undefined}
          aria-label={'Go to step '+(i+1)+', line '+line}>{i+1}</button>)}</nav>
      </div>
      <small>Dots show line numbers in the order Python runs them. Choose a step to inspect its values.</small>
    </div>
  </figure>;
}
