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
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(0);
  const path = lesson.runs[run];
  const order = String(examples.indexOf(lesson) + 1).padStart(2, '0');
  return <article style={{maxWidth: 840, margin: '0 auto', padding: '0 1rem 4rem', lineHeight: 1.65}}>
    <h1>{lesson.title}</h1>
    <p>{lesson.problem}</p>
    <p><a href={'/examples/gear-desk.html#order-' + order} target="_blank" rel="noopener noreferrer">Riptide Research · Open Work Order {order}</a></p>
    <Section title="How It Works" fragmentId="how-it-works">
      <p>{lesson.explanation}</p>
      <pre style={{whiteSpace:'pre-wrap', overflowWrap:'anywhere', background:theme.palette.action.hover, color:theme.palette.text.primary, padding:'1rem', borderRadius:8}}><code>{lesson.code}</code></pre>
    </Section>
    <Section title="Interactive Example" fragmentId="interactive-example">
      <p>Choose a case. Predict what changes before advancing one step at a time.</p>
      <Stack direction="row" gap={1} flexWrap="wrap">
        {lesson.runs.map((r,i)=><Button key={i} variant={i===run?'contained':'outlined'} aria-pressed={i===run} onClick={()=>{setRun(i); setStep(0)}}>{r[0]}</Button>)}
      </Stack>
      <ol style={{paddingLeft:'1.6em'}} aria-live="polite">
        {path.slice(0,step+1).map((value,index)=><li key={index} aria-current={index===step?'step':undefined} style={{padding:'0.65rem',borderLeft:'4px solid '+(index===step?theme.palette.primary.main:theme.palette.divider),marginBlock:6,fontWeight:index===step?700:400}}>{value}</li>)}
      </ol>
      {lesson.id==='rates' && step===path.length-1 && <meter style={{width:'100%',height:36}} aria-label="Share of total" min={0} max={100} value={run===0?50:40}/>}
      <Stack direction="row" gap={1} flexWrap="wrap">
        <Button variant="outlined" disabled={!step} onClick={()=>setStep(step-1)}>Back</Button>
        <Button variant="contained" onClick={()=>setStep(step===path.length-1?0:step+1)}>{step===path.length-1?'Start Over':'Next Step'}</Button>
      </Stack>
    </Section>
    <Section title="Try It Yourself" fragmentId="try-it-yourself">
      <p>Switch to the other case. Describe the first point where the result changes. Then trace one input of your own on paper.</p>
      <details><summary>Check a Common Mistake</summary><p>{lesson.pitfall}</p></details>
      <p><a href={lesson.guide} target="_blank" rel="noopener noreferrer">Read the documentation for {lesson.title}</a></p>
    </Section>
  </article>;
}

export default function JavaPage() {
  const router=useRouter();
  const id=useSearchParams().get('concept');
  const lesson=examples.find(x=>x.id===id) ?? examples[0];
  return <PageWrapper pageTitle="Java" navItems={javaNavItems} defaultOpen={[]} activeValue={lesson.id}
    handleSelect={v=>router.push('/languages/java?concept='+encodeURIComponent(v))}>
    <Example key={lesson.id} lesson={lesson}/>
  </PageWrapper>;
}
