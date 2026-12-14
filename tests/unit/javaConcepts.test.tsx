import { render, screen } from '@testing-library/react';
import { examples } from '@/components/pageComponents/Java/examples';
import TraceBoard from '@/components/pageComponents/Java/TraceBoard';
import { conceptIndex } from '@/components/landing/conceptIndex';

it('indexes each Java lesson once', () => {
  const entries = conceptIndex.filter(x => x.topicId === 'java');
  expect(entries).toHaveLength(16);
  examples.forEach(e => expect(entries.filter(x => x.url === '/languages/java?concept=' + e.id)).toHaveLength(1));
});

it.each(examples)('connects every $id step to its code and state', lesson => {
  const { container, rerender } = render(<TraceBoard lesson={lesson} step={-1}/>);
  expect(screen.getAllByText('?')).toHaveLength(3);
  expect(lesson.steps).toHaveLength(3);
  lesson.steps.forEach(([state, explanation], step) => {
    rerender(<TraceBoard lesson={lesson} step={step}/>);
    expect(container.querySelectorAll('[data-line="on"]')).toHaveLength(1);
    expect(container.querySelectorAll('[aria-current="step"]')).toHaveLength(1);
    expect(screen.getByRole('figure').textContent).toContain(state);
    expect(explanation.length).toBeGreaterThan(0);
  });
});
