import type { ReactNode } from 'react';
import s from './Visuals.module.css';

export type Result = { lines: string[]; bars?: [string, number, number][]; values?: number[]; mean?: number; median?: number };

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
  const parts=raw.split(',').map(x=>x.trim());
  if(result?.lines.length===1)return <strong style={{color:'var(--danger)'}}>Check your input below</strong>;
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
const names:Record<string,string>={summary:'Wait Times',clean:'Valid Measurements',groups:'Category Counts',filter:'Selection and Order',compare:'Success Rates'};

export default function LabGraphic(props:{id:string;raw:string;result:Result|null}){
  return <figure className={s.figure} aria-label={names[props.id]} aria-live="polite">
    <figcaption className={s.cap}>{names[props.id]}<span>{props.result?'Result':'Input'}</span></figcaption>
    <div className={s.stage}><View {...props}/></div>
  </figure>;
}
