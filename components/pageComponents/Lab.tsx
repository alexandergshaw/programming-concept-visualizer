'use client';

import Reading, { PracticeGuide } from '@/components/instruction/Reading';
import { LessonComparison, TopicPractice } from '@/components/instruction/LessonPractice';
import notes from '@/components/instruction/data-science';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Box, Button, Stack, TextField, useTheme } from '@mui/material';
import ApiLab from './ApiLab';
import LabGraphic, { isMeasurement, type Result } from './LabGraphic';
import PageWrapper, { CompactLesson } from '../common/PageWrapper';
import Section from '../common/Section';
import { apiNavItems, scienceNavItems } from './navItems';

const lessons: Record<string, [string,string,string,string,string,string]> = {
  clean: ['Does a missing observation mean zero?', 'These values represent minutes. A blank contains no measurement. Zero is a real measurement. Normalize whitespace, check for empty fields, convert numeric text and keep a count of exclusions.', 'Minutes separated by commas','8, , 0, 4, ?, 6','8, 0, 0, 4, 0, 6','Replace blanks and question marks with zeros. Explain why the average changes and why you need a reason to make that replacement.'],
  summary: ['Which measure best represents a typical wait?', 'The mean divides the sum by the count. The median uses the middle of the ordered values, averaging the central pair for an even count. A single extreme value can pull the mean away from the rest.', 'Waits in minutes','2,3,4,5,6','2,3,4,5,46','Change just the largest number. Compare the two statistics and explain which better describes a typical wait.'],
  filter: ['How does filtering differ from sorting?', 'Filtering changes which observations you keep. Sorting changes their order. For this example keep times of at least five minutes, then sort numerically from shortest to longest.', 'Times in minutes','9,3,12,5,4,8','4,4,5,5','Predict whether 5 survives. Compare the input count, the selected count and the final order.'],
  groups: ['What does each bar in a frequency chart represent?', 'Each comma-separated color is one observation. Strip extra spaces, use lowercase, skip blanks and count occurrences of each distinct label. A longer bar means more observations.', 'Color observations','Blue, red, blue, green, Red, blue','RED, red, , green','Try a spelling change and a change in capitalization. Which creates a new category?'],
  compare: ['Does a bigger count mean a higher rate?', 'Compare two groups using the same definition of success. Divide each success count by its own group size and multiply by 100. A zero denominator gives no defined rate.', 'Successes and totals for groups A and B','4,8,6,15','4,8,8,16','Change one total while keeping its success count fixed. Compare the percentages and describe the difference in percentage points.']
};

const fmt = (n:number)=>Number(n.toFixed(2));
function compute(id:string, raw:string): Result {
  const message=(text:string)=>({lines:[text]});
  const parts=raw.split(',').map(x=>x.trim());
  if(id==='groups'){
    const counts=new Map<string,number>();
    for(const v of parts.filter(Boolean)){const k=v.toLowerCase();counts.set(k,(counts.get(k)??0)+1)}
    if(!counts.size)return message('Add at least one color.');
    const total=parts.filter(Boolean).length;
    return {lines:[total+' observations → '+counts.size+' groups','Each bar uses the same scale, from zero to '+total+'.'],bars:Array.from(counts,([k,v])=>[k,v,total] as [string,number,number])};
  }
  const nums=parts.filter(isMeasurement).map(Number);
  if(id==='compare'){
    const [a,b,c,d]=nums;
    if(parts.length!==4||nums.length!==4||nums.some(x=>!Number.isInteger(x))||a>b||c>d)return message('Use four whole numbers. Neither count may exceed its total. Try 4,8,6,15.');
    if(!b||!d)return message('A group has no observations. Its rate is undefined, so the comparison is unavailable.');
    const x=100*a/b,y=100*c/d;
    return {lines:['A = '+a+' ÷ '+b+' × 100','B = '+c+' ÷ '+d+' × 100','A minus B = '+fmt(x-y)+' percentage points'],bars:[['A (%)',fmt(x),100],['B (%)',fmt(y),100]]};
  }
  if(!nums.length)return message('No usable measurements. Enter nonnegative numbers separated by commas. A blank is missing.');
  const sorted=[...nums].sort((a,b)=>a-b),len=nums.length,mid=Math.floor(len/2),sum=nums.reduce((a,b)=>a+b,0);
  const lines=['Usable values → '+nums.join(', '),len+' retained · '+(parts.length-len)+' blank or invalid fields excluded'];
  if(id==='filter'){
    const keep=nums.filter(x=>x>=5);
    return {values:nums,lines:[...lines,'At least 5 → '+(keep.join(', ')||'none'),'Sorted → '+(keep.sort((a,b)=>a-b).join(', ')||'none')]};
  }
  lines.push('Mean = '+fmt(sum)+' ÷ '+len+' ≈ '+fmt(sum/len));
  if(id==='summary')lines.push('Sorted → '+sorted.join(', '),len%2?'Median → '+sorted[mid]:'Median = ('+sorted[mid-1]+' + '+sorted[mid]+') ÷ 2 = '+fmt((sorted[mid-1]+sorted[mid])/2));
  return {lines,values:nums,mean:fmt(sum/len),median:len%2?sorted[mid]:fmt((sorted[mid-1]+sorted[mid])/2)};
}

function Activity({id,title}:{id:string,title:string}){
  const theme=useTheme();
  const [question,explanation,label,first,second,practice]=lessons[id];
  const [input,setInput]=useState(first);
  const [result,setResult]=useState<ReturnType<typeof compute>|null>(null);
  const change=(s:string)=>{setInput(s);setResult(null)};
  return <article style={{margin:'auto',maxWidth:780,padding:'1rem 1.15rem 3rem',lineHeight:1.6,overflowWrap:'anywhere'}}>
    <h1 style={{fontSize:'1.65rem',fontWeight:700}}>{title}</h1>
    <Section title="How It Works" fragmentId="how-it-works"><p>{explanation}</p></Section>
    <Section title="Interactive Example" fragmentId="interactive-example">
      <Reading note={notes[id]} />
      <strong>{question}</strong>
      <p>Predict the result, then run this local simulation. Change one input to test your prediction.</p>
      <LabGraphic id={id} raw={input} result={result}/>
      <form onSubmit={e=>{e.preventDefault();setResult(compute(id,input))}}>
        <TextField label={label} fullWidth margin="normal" value={input} onChange={e=>change(e.target.value.slice(0,200))} />
        <Stack direction="row" flexWrap="wrap" gap={1}>
          <Button type="submit" variant="contained">Run Example</Button>
          <Button type="button" variant="outlined" onClick={()=>change(second)}>Try Second Case</Button>
          <Button type="button" onClick={()=>change(first)}>Reset</Button>
        </Stack>
      </form>
      <div aria-live="polite">{result&&<div style={{background:theme.palette.action.hover,padding:14,borderRadius:10,marginTop:16}}>
        {result.lines.map((s,i)=><pre style={{whiteSpace:'pre-wrap',paddingBlock:5}} key={i}>{s}</pre>)}
      </div>}</div>
    </Section>
    <Section title="Try It Yourself" fragmentId="try-it-yourself">
      <PracticeGuide note={notes[id]} /><p>{practice}</p></Section>
  </article>;
}
export default function Lab({ topic }: { topic: 'apis' | 'data-science' }) {
  const params = useSearchParams();
  const router = useRouter();
  const api = topic === 'apis';
  const embed = params.get('embed') === '1';
  const route = '/skills/' + topic;
  const nav = api ? apiNavItems : scienceNavItems;
  const entry = nav.find(item => item.value === params.get('concept')) ?? nav[0];
  const id = entry.value ?? (api ? 'request' : 'clean');
  const content = (
    <>
      {api ? <ApiLab key={id} id={id} title={String(entry.label)} embed={embed} />
        : <Activity key={id} id={id} title={String(entry.label)} />}
      <Box sx={{ maxInlineSize: api ? 930 : 780, marginInline: 'auto', paddingInline: api ? 'clamp(8px, 2vw, 24px)' : '1.15rem' }}>
        <LessonComparison topic={topic} concept={id} />
        <TopicPractice route={route} concept={id} />
      </Box>
    </>
  );
  if (embed) return <CompactLesson concept={id}>{content}</CompactLesson>;
  return (
    <PageWrapper pageTitle={api ? 'APIs' : 'Data Science'} navItems={nav} defaultOpen={[]} activeValue={id}
      practice={{ lesson: false, route: false }}
      handleSelect={value => router.push(route + '?concept=' + encodeURIComponent(value))}>
      {content}
    </PageWrapper>
  );
}
