'use client';

import Reading, { PracticeGuide } from '@/components/instruction/Reading';
import { LessonComparison, TopicPractice } from '@/components/instruction/LessonPractice';
import notes from '@/components/instruction/java';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Button, Stack, useTheme } from '@mui/material';
import PageWrapper, { CompactLesson } from '../../common/PageWrapper';
import Section from '../../common/Section';
import { javaNavItems } from '../navItems';
import TraceBoard from './TraceBoard';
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
    <Section title="How It Works" fragmentId="how-it-works">
      <p>{lesson.explanation}</p>
      {(index===8||index===9) && <p>This example uses SQLite.</p>}
    </Section>
    <Section title="Interactive Example" fragmentId="interactive-example">
      <Reading note={notes[lesson.id]} />
      <p style={{fontSize:'1.18rem'}}>{lesson.question}</p>
      <TraceBoard lesson={lesson} step={step}/>
      <div aria-live="polite">
        {step<0 && <p>Start at the first executable line. Select <b>Reveal Step 1</b> to see its effect.</p>}
        {lesson.steps.map(([state,note],i)=>i===step&&<div key={i} style={{padding:14,border:edge,borderLeft:'5px solid '+(i===step?accent:theme.palette.divider),borderRadius:8,marginBottom:10}}><p>{note}</p>
        {lesson.id==='rates'&&i<2&&<meter aria-label={state} min={0} max={100} value={i?40:50} style={{width:'100%',height:28}}/>}</div>)}
      </div>
      {step>0&&<details>
        <summary style={{cursor:'pointer',color:'var(--info)',fontWeight:600}}>Review Earlier Steps</summary>
        <ol>{lesson.steps.slice(0,step).map(([state,note],i)=>
          <li key={i} style={{marginBlock:8}}><code style={{whiteSpace:'pre-wrap'}}>{state}</code><p>{note}</p></li>
        )}</ol>
      </details>}
      <Stack direction="row" gap={1} flexWrap="wrap" my={2}>
        <Button variant="outlined" disabled={step<0} onClick={()=>setStep(step-1)}>Back</Button>
        <Button variant="contained" onClick={()=>setStep(step===2?-1:step+1)}>{step===2?'Trace Again':'Reveal Step '+(step+2)}</Button>
      </Stack>
    </Section>
    <Section title="Try It Yourself" fragmentId="try-it-yourself">
      <PracticeGuide note={notes[lesson.id]} />
      <details style={{marginBottom:12}}><summary style={{cursor:'pointer'}}>Review the Original Code</summary>
        <pre style={{whiteSpace:'pre-wrap',padding:12,background:'var(--code-bg)',color:'var(--code-fg)'}}><code>{lesson.code}</code></pre>
      </details>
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
    <LessonComparison topic="java" concept={lesson.id} />
    <TopicPractice route="/languages/java" concept={lesson.id} />
  </article>;
}

export default function JavaPage() {
  const router=useRouter();
  const params=useSearchParams();
  const lesson=examples.find(x=>x.id===params.get('concept')) ?? examples[0];
  const content = <Example key={lesson.id} lesson={lesson} />;
  if (params.get('embed') === '1') return <CompactLesson concept={lesson.id}>{content}</CompactLesson>;
  return <PageWrapper pageTitle="Java" navItems={javaNavItems} defaultOpen={[]} activeValue={lesson.id}
    practice={{ lesson: false, route: false }} handleSelect={v=>router.push('/languages/java?concept='+encodeURIComponent(v))}>
    {content}
  </PageWrapper>;
}
