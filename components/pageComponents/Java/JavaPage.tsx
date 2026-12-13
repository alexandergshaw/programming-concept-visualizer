'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Button, Stack, useTheme } from '@mui/material';
import PageWrapper from '../../common/PageWrapper';
import Section from '../../common/Section';
import { javaNavItems } from '../navItems';
import { examples } from './examples';

function Example({ lesson }: { lesson: typeof examples[number] }) {
  const theme = useTheme();
  const [step,setStep] = useState(-1);
  const [choice,setChoice] = useState<number | null>(null);
  const [hint,setHint] = useState(false);
  const index = examples.indexOf(lesson);
  const next = examples[index+1];
  const accent = theme.palette.primary.main;
  const edge = '1px solid '+theme.palette.divider;
  return <article style={{maxWidth:820,margin:'0 auto',padding:'1rem clamp(.8rem,3vw,2rem) 4rem',lineHeight:1.65,overflowWrap:'anywhere'}}>
    <small style={{letterSpacing:'0.1em',fontWeight:700}}>JAVA · {index+1} OF {examples.length}</small>
    <h1 style={{fontSize:'clamp(1.65rem,4vw,2.5rem)',lineHeight:1.2,marginBlock:12,fontWeight:700}}>{lesson.title}</h1>
    <p style={{fontSize:'1.18rem'}}>{lesson.question}</p>
    <Section title="How It Works" fragmentId="how-it-works">
      <p>{lesson.explanation}</p>
      <p style={{marginBlock:12}}><strong>Before you trace</strong> · Read the snippet and write down the first value you expect to change. {index===8||index===9?'This example uses SQLite.':'The snippet focuses on one idea. Imports and surrounding class or method setup are omitted.'}</p>
    </Section>
    <Section title="Interactive Example" fragmentId="interactive-example">
      <pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',background:'#102740',color:'#edf8ff',padding:'1.15rem',borderRadius:12,fontSize:'1rem',marginBlock:12}}><code>{lesson.code}</code></pre>
      <div style={{display:'flex',gap:6,marginBlock:14}} aria-hidden>{lesson.steps.map((_,i)=><span key={i} style={{height:5,borderRadius:6,flex:1,background:i<=step?accent:theme.palette.divider}}/>)}</div>
      <div aria-live="polite">
        {step<0 && <p>Predict the first step, then select <b>Reveal Step 1</b>. After each step, pause and predict what comes next.</p>}
        {lesson.steps.slice(0,step+1).map(([state,note],i)=><div key={i} style={{padding:14,border:edge,borderLeft:'5px solid '+(i===step?accent:theme.palette.divider),borderRadius:8,marginBottom:10}}><small>STEP {i+1} OF 3</small><div><code style={{fontSize:'1.03rem',fontWeight:700}}>{state}</code></div><p>{note}</p>
        {lesson.id==='rates'&&i<2&&<meter aria-label={state} min={0} max={100} value={i?40:50} style={{width:'100%',height:28}}/>}</div>)}
      </div>
      <Stack direction="row" gap={1} flexWrap="wrap" my={2}>
        <Button variant="outlined" disabled={step<0} onClick={()=>setStep(step-1)}>Back</Button>
        <Button variant="contained" onClick={()=>setStep(step===2?-1:step+1)}>{step===2?'Trace Again':'Reveal Step '+(step+2)}</Button>
      </Stack>
    </Section>
    <Section title="Try It Yourself" fragmentId="try-it-yourself">
      <p><strong>{lesson.check}</strong></p>
      <Stack gap={1} my={2}>{lesson.choices.map((c,i)=><Button variant={choice===i?'contained':'outlined'} key={c} aria-pressed={choice===i} onClick={()=>setChoice(i)} sx={{textTransform:'none',justifyContent:'flex-start',textAlign:'left',padding:1.3}}>{String.fromCharCode(65+i)}. {c}</Button>)}</Stack>
      <div role="status">{choice!==null&&<p style={{border:edge,padding:14,borderRadius:8}}><strong>{choice===lesson.answer?'Correct. ':'Take another look. '}</strong>{lesson.why} {choice!==lesson.answer&&'Trace the changed input and choose again.'}</p>}</div>
      <h3 style={{fontWeight:700,marginTop:24}}>Now Change One Thing</h3>
      <p>{lesson.practice}</p>
      <Button onClick={()=>setHint(!hint)} aria-expanded={hint}>{hint?'Hide Explanation':'Check My Reasoning'}</Button>
      {hint&&<p>{lesson.solution}</p>}
      <hr style={{marginBlock:22,border:0,borderTop:edge}}/>
      <a href={lesson.guide} target="_blank" rel="noopener noreferrer" style={{textDecoration:'underline'}}>Read the reference for {lesson.title}</a>
      {next&&<p><a style={{textDecoration:'underline'}} href={'/languages/java?concept='+next.id}>Continue to {next.title} →</a></p>}
    </Section>
  </article>;
}

export default function JavaPage() {
  const router=useRouter();
  const params=useSearchParams();
  const lesson=examples.find(x=>x.id===params.get('concept')) ?? examples[0];
  if (params.get('embed')==='1') return <Example key={lesson.id} lesson={lesson}/>;
  return <PageWrapper pageTitle="Java" navItems={javaNavItems} defaultOpen={[]} activeValue={lesson.id}
    handleSelect={v=>router.push('/languages/java?concept='+encodeURIComponent(v))}>
    <Example key={lesson.id} lesson={lesson}/>
  </PageWrapper>;
}
