import type { ReactNode } from 'react';
import s from './Visuals.module.css';

export type Result = { lines: string[]; bars?: [string, number, number][]; values?: number[]; mean?: number; median?: number };

function Exchange({status, path}:{status?:string; path:string}) {
  const tone = !status ? 'var(--ink-faint)' : status.startsWith('2') ? 'var(--success)' : 'var(--danger)';
  return <>
    <svg viewBox="0 0 480 116" className={s.wire} role="img" aria-label={path+' from client to server. '+(status??'Waiting for response.')}>
      <g stroke="currentColor" strokeWidth="2.5" fill="var(--paper-raised)">
        <rect x="6" y="18" width="83" height="61" rx="7"/><path d="M6 33H89 M26 88H69 M46 80V88"/>
        {[16,24,32].map(x=><circle key={x} cx={x} cy="26" r="1.5" fill="currentColor"/>)}
        <path d="m35 46-9 8 9 8m23-16 9 8-9 8m-9-21-6 26" fill="none"/>
        {[15,40,65].map(y=><g key={y}><rect x="391" y={y} width="83" height="21" rx="5"/>
          <circle cx="402" cy={y+10} r="2.5" fill={tone} stroke="none"/><path d={'M441 '+(y+10)+'h22'}/></g>)}
      </g>
      <g strokeWidth="2.5" fill="none"><path d="M100 40H375l-8 -7m8 7-8 7" stroke="currentColor"/>
        <path d="M380 71H105l8 -7m-8 7 8 7" stroke={tone} strokeDasharray={status?'':'6 5'}/></g>
      <g fontSize="17" fontWeight="650" textAnchor="middle" fill="var(--ink)">
        <text x="47" y="109">Client</text><text x="432" y="109">Server</text>
        <text x="240" y="29" fill="currentColor">{path.length>22?path.slice(0,19)+'…':path}</text>
        <text x="240" y="98" fill={status?tone:'var(--ink-soft)'}>{status??'Predict the response'}</text>
      </g>
      {status&&<g key={path} className={s.packet}><rect x="345" y="33" width="15" height="14" rx="3" fill="currentColor"/></g>}
    </svg>
  </>;
}

function Cells({values,kind}:{values:(number|string)[];kind?:(v:string,i:number)=>string}) {
  return <div className={s.tiles}>{values.map((v,i)=>
    <span key={i} className={s.tile} data-kind={kind?.(String(v),i)}>{String(v).trim()||'Blank'}</span>
  )}{!values.length&&<span>No items</span>}</div>;
}

function Distribution({result}:{result:Result}) {
  const data=result.values!, max=Math.max(1,...data);
  const stack=new Map<number,number>();
  const points=data.map(value=>{
    const slot=Math.round(value/max*20), level=stack.get(slot)??0;
    stack.set(slot,level+1);
    return {value, level};
  });
  return <>
    <div className={s.axis} style={{height:Math.max(112,Math.max(...stack.values())*12+62)}}>
      {[0,0.5,1].map(f=><em key={f} style={{left:f*100+'%'}}>{Number((max*f).toPrecision(4))}</em>)}
      {points.map(({value,level},i)=><span key={i} title={value+' min'} className={s.dot}
        style={{left:100*value/max+'%',bottom:level*12+4}}/>)}
      {[result.mean!,result.median!].map((v,i)=><span className={s.marker} key={i} style={{left:100*v/max+'%'}}>
        <b style={{transform:v/max<.22?'none':v/max>.78?'translateX(-100%)':undefined}}>{i?'Median':'Mean'}</b>
      </span>)}
    </div>
    <div className={s.between}><span>Each dot is one wait in minutes</span><b>Mean {result.mean} · Median {result.median}</b></div>
  </>;
}

function View({id,raw,result}:{id:string;raw:string;result:Result|null}):ReactNode {
  const parts=raw.split(',').map(x=>x.trim()), value=raw.trim();
  if(id==='request'||id==='status') return <Exchange path={'GET /colors/'+encodeURIComponent(value)} status={result?.lines[2]}/>;
  if(id==='json')return <ol className={s.nodes}>
    <li className={s.node}><small>Field</small><b>colors</b></li>
    <li className={s.node} data-status="active"><small>Index</small><b>[{value}]</b></li>
    <li className={s.node} data-status={!result?'next':result.lines[2].startsWith('name')?'past':'error'}>
      <small>name</small><b>{!result?'?':result.lines[2].split(' → ')[1]??'Out of range'}</b></li>
  </ol>;
  if(result?.lines.length===1)return <strong style={{color:'var(--danger)'}}>Check your input below</strong>;
  if(id==='methods')return <div className={s.rows}>{['GET','POST'].map(method=><div key={method}>
    <div className={s.key}>{method} · {result?'After '+value+' request(s)':'Starting records'}</div>
    <Cells values={['Blue','Green',...Array(result&&method==='POST'?Number(value):0).fill('Red')]} kind={(_,i)=>i>1?'selected':''}/>
  </div>)}</div>;
  if(id==='pagination')return <div className={s.rows}><Cells values={[2,4,6,8,10]} kind={(_,i)=>result&&Math.floor(i/2)+1===Number(value)?'selected':''}/>
    <div>{!result?'Two matches fit on each page.':Number(value)>3?'This page is empty.':'Outlined values appear on page '+value+'.'}</div></div>;
  if(result?.bars)return <div className={s.rows}>{result.bars.map(([label,v,max])=><div className={s.bar} key={label}>
    <div className={s.between}><b>{label}</b><b>{v}{id==='compare'?'%':' of '+max}</b></div>
    <div className={s.track}><i style={{width:(100*v/max)+'%'}}/></div>
  </div>)}</div>;
  if(result && id==='summary')return <Distribution result={result}/>;
  if(id==='compare')return <div className={s.rows}>{['A','B'].map((g,i)=><div className={s.between} key={g}><b>Group {g}</b>
    <Cells values={[parts[2*i]||'?', 'of',parts[2*i+1]||'?']}/></div>)}</div>;
  return <div className={s.rows}>
    <Cells values={parts} kind={v=>!result?'':!isMeasurement(v)||(id==='filter'&&Number(v)<5)?'removed':'good'}/>
    {result&&<><span className={s.key}>{id==='filter'?'Kept and sorted · at least 5 minutes':'Retained measurements · minutes'}</span>
      <Cells values={id==='filter'?result.values!.filter(n=>n>=5).sort((a,b)=>a-b):result.values!}/></>}
  </div>;
}

export const isMeasurement=(v:string)=>/^(?:\d+\.?\d*|\.\d+)$/.test(v)&&Number(v)<=1e9;
const names:Record<string,string>={request:'Request and Response',status:'HTTP Status',json:'JSON Path',methods:'Read vs. Write',pagination:'Page Window',summary:'Wait Times',clean:'Valid Measurements',groups:'Category Counts',filter:'Selection and Order',compare:'Success Rates'};

export default function LabGraphic(props:{id:string;raw:string;result:Result|null}){
  return <figure className={s.figure} aria-label={names[props.id]} aria-live="polite">
    <figcaption className={s.cap}>{names[props.id]}<span>{props.result?'Result':'Input'}</span></figcaption>
    <div className={s.stage}><View {...props}/></div>
  </figure>;
}
