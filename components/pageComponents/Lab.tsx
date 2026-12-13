'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Button, Stack, TextField, useTheme } from '@mui/material';
import PageWrapper from '../common/PageWrapper';
import Section from '../common/Section';
import { apiNavItems, scienceNavItems } from './navItems';

const lessons: Record<string, [string,string,string,string,string,string]> = {
  request: ['Which part of a request identifies the record?', 'An API is an agreement about how programs exchange information. A client sends a method and a path. The server looks up the resource and returns a status and a body. Here two color records have IDs 1 and 2.', 'Color ID','1','3','Change only the ID. Compare the request path, status code and response body.'],
  json: ['How do you reach one value inside a JSON response?', 'Curly braces hold named fields. Square brackets hold an ordered array. The first position is zero. A field name and an array index perform different jobs.', 'Array index','0','1','Follow the path from the outer object to its colors array, then to the name field. What happens at index 2?'],
  status: ['What distinguishes invalid input from a missing record?', 'In this API, an ID must be a positive whole number. Invalid syntax produces 400. A well-formed ID with no matching record produces 404. A successful read returns 200.', 'Color ID','abc','9','Compare abc, 9 and 2. Identify which request reaches the lookup step and which succeeds.'],
  pagination: ['What happens when a filtered list spans multiple responses?', 'First keep the even numbers from 1 through 10 in ascending order. Then split the result into pages of two. This API numbers pages from 1. The offset counts how many matching values to skip.', 'Page number','2','3','Predict page 4. A valid page can contain zero results. Compare the total match count with the current page length.'],
  methods: ['Is it safe to repeat a request?', 'A GET reads data. This example POST adds one new item each time it is received. A retry can therefore create a duplicate. A server can prevent this by recognizing a unique request key.', 'Number of identical requests (1–5)','1','2','Compare the record counts after two GETs and two POSTs. Why should a client check what happened before retrying a write?'],
  clean: ['Does a missing observation mean zero?', 'These values represent minutes. A blank contains no measurement. Zero is a real measurement. Normalize whitespace, check for empty fields, convert numeric text and keep a count of exclusions.', 'Minutes separated by commas','8, , 0, 4, ?, 6','8, 0, 0, 4, 0, 6','Replace blanks and question marks with zeros. Explain why the average changes and why you need a reason to make that replacement.'],
  summary: ['Which measure best represents a typical wait?', 'The mean divides the sum by the count. The median uses the middle of the ordered values, averaging the central pair for an even count. A single extreme value can pull the mean away from the rest.', 'Waits in minutes','2,3,4,5,6','2,3,4,5,46','Change just the largest number. Compare the two statistics and explain which better describes a typical wait.'],
  filter: ['How does filtering differ from sorting?', 'Filtering changes which observations you keep. Sorting changes their order. For this example keep times of at least five minutes, then sort numerically from shortest to longest.', 'Times in minutes','9,3,12,5,4,8','4,4,5,5','Predict whether 5 survives. Compare the input count, the selected count and the final order.'],
  groups: ['What does each bar in a frequency chart represent?', 'Each comma-separated color is one observation. Strip extra spaces, use lowercase, skip blanks and count occurrences of each distinct label. A longer bar means more observations.', 'Color observations','Blue, red, blue, green, Red, blue','RED, red, , green','Try a spelling change and a change in capitalization. Which creates a new category?'],
  compare: ['Does a bigger count mean a higher rate?', 'Compare two groups using the same definition of success. Divide each success count by its own group size and multiply by 100. A zero denominator gives no defined rate.', 'Successes and totals for groups A and B','4,8,6,15','4,8,8,16','Change one total while keeping its success count fixed. Compare the percentages and describe the difference in percentage points.']
};

const fmt = (n:number)=>Number(n.toFixed(2));
const validId = (s:string)=>/^[1-9]\d*$/.test(s)&&Number.isSafeInteger(Number(s));
function compute(id:string, raw:string): {lines:string[], bars?:[string,number,number][]} {
  const s=raw.trim(), n=Number(s);
  const colors=[{id:1,name:'blue'},{id:2,name:'green'}];
  const message=(text:string)=>({lines:[text]});
  if(id==='json') {
    const item=/^\d+$/.test(s)?colors[n]:undefined;
    return {lines:[JSON.stringify({colors},null,2),'Read colors['+s+']',item?'name → '+item.name:'There is no item at that index. Choose 0 or 1 before reading name.']};
  }
  if(id==='request'||id==='status'){
    const good=validId(s), item=good?colors.find(c=>c.id===n):undefined;
    return {lines:['GET /colors/'+encodeURIComponent(s),good?'ID accepted. Look for a matching record.':'ID rejected before lookup.',!good?'400 Bad Request':item?'200 OK':'404 Not Found',JSON.stringify(item??{error:good?'Unknown color':'Use a positive integer'},null,2)]};
  }
  if(id==='methods')return !validId(s)||n>5?message('Choose a number from 1 through 5.'):{lines:['Start with 2 records in each independent trial.',n+' × GET /colors → 200 OK each time → still 2 records',n+' × POST /colors {"name":"red"} → 201 Created each time → '+(2+n)+' records']};
  if(id==='pagination'){
    if(!validId(s)||n>1000)return message('Choose a whole page number between 1 and 1000.');
    const matches=[2,4,6,8,10],offset=(n-1)*2;
    return {lines:['GET /numbers?even=true&page='+n+'&size=2','Matches → '+matches.join(', '),'Skip ('+n+' − 1) × 2 = '+offset,JSON.stringify({total:matches.length,items:matches.slice(offset,offset+2)})]};
  }
  const parts=raw.split(',').map(x=>x.trim());
  if(id==='groups'){
    const counts=new Map<string,number>();
    for(const v of parts.filter(Boolean)){const k=v.toLowerCase();counts.set(k,(counts.get(k)??0)+1)}
    if(!counts.size)return message('Add at least one color.');
    const total=parts.filter(Boolean).length;
    return {lines:[total+' observations → '+counts.size+' groups','Each bar uses the same scale, from zero to '+total+'.'],bars:Array.from(counts,([k,v])=>[k,v,total] as [string,number,number])};
  }
  const nums=parts.filter(v=>/^(?:\d+\.?\d*|\.\d+)$/.test(v)&&Number(v)<=1e9).map(Number);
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
    return {lines:[...lines,'At least 5 → '+(keep.join(', ')||'none'),'Sorted → '+(keep.sort((a,b)=>a-b).join(', ')||'none')]};
  }
  lines.push('Mean = '+fmt(sum)+' ÷ '+len+' ≈ '+fmt(sum/len));
  if(id==='summary')lines.push('Sorted → '+sorted.join(', '),len%2?'Median → '+sorted[mid]:'Median = ('+sorted[mid-1]+' + '+sorted[mid]+') ÷ 2 = '+fmt((sorted[mid-1]+sorted[mid])/2));
  return {lines};
}

function Activity({id,title}:{id:string,title:string}){
  const theme=useTheme();
  const [question,explanation,label,first,second,practice]=lessons[id];
  const [input,setInput]=useState(first);
  const [result,setResult]=useState<ReturnType<typeof compute>|null>(null);
  const change=(s:string)=>{setInput(s);setResult(null)};
  return <article style={{margin:'auto',maxWidth:780,padding:'1rem 1.15rem 3rem',lineHeight:1.6,overflowWrap:'anywhere'}}>
    <h1 style={{fontSize:'1.65rem',fontWeight:700}}>{title}</h1>
    <strong>{question}</strong>
    <Section title="How It Works" fragmentId="how-it-works"><p>{explanation}</p></Section>
    <Section title="Interactive Example" fragmentId="interactive-example">
      <p>Predict the result, then run this local simulation. Change one input to test your prediction.</p>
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
        {result.bars?.map(([k,v,max])=><div key={k}>{k} · {v}<meter aria-label={k} value={v} min={0} max={max} style={{display:'block',width:'100%',height:24}}/></div>)}
      </div>}</div>
    </Section>
    <Section title="Try It Yourself" fragmentId="try-it-yourself"><p>{practice}</p></Section>
  </article>;
}
export default function Lab({topic}:{topic:'apis'|'data-science'}){
  const params=useSearchParams(), router=useRouter(), api=topic==='apis';
  const nav=api?apiNavItems:scienceNavItems;
  const entry=nav.find(x=>x.value===params.get('concept'))??nav[0];
  const id=entry.value??(api?'request':'clean');
  const content=<Activity key={id} id={id} title={String(entry.label)}/>;
  if(params.get('embed')==='1')return content;
  return <PageWrapper pageTitle={api?'APIs':'Data Science'} navItems={nav} defaultOpen={[]} activeValue={id}
    handleSelect={v=>router.push('/skills/'+topic+'?concept='+encodeURIComponent(v))}>{content}</PageWrapper>;
}
