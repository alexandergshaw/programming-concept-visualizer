import { examples } from '@/components/pageComponents/Java/examples';
import { conceptIndex } from '@/components/landing/conceptIndex';

it('indexes every Java example once and supplies two complete traces',()=>{
  const entries=conceptIndex.filter(x=>x.topicId==='java');
  expect(entries).toHaveLength(16);
  examples.forEach(e=>{
    expect(entries.filter(x=>x.url==='/languages/java?concept='+e.id)).toHaveLength(1);
    expect(e.runs).toHaveLength(2);
    e.runs.forEach(run=>expect(run.length).toBeGreaterThan(1));
  });
});
