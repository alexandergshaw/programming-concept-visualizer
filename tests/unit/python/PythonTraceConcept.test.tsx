import { fireEvent, render, screen, within } from '@testing-library/react';
import PythonPage from '@/components/pageComponents/Python/PythonPage';
import { pythonTraces } from '@/components/pageComponents/Python/traces';
import { conceptIndex } from '@/components/landing/conceptIndex';

let mockConcept: string | null;
const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => ({ get: () => mockConcept }),
}));

describe('Python course visual traces', () => {
  beforeEach(() => {
    mockConcept = null;
    mockPush.mockClear();
  });

  it.each([...pythonTraces])('opens %s directly and steps through to its terminal result', (slug, trace) => {
    mockConcept = slug;
    render(<PythonPage />);

    expect(screen.getByRole('heading', { name: trace.title })).toBeInTheDocument();
    const code = screen.getByLabelText('Python code');
    const lines = trace.code.split('\n');
    expect(code).toHaveTextContent(lines[0]);
    expect(trace.steps.every(({ line }) => line >= 1 && line <= lines.length)).toBe(true);

    const step = screen.getByRole('region', { name: 'Current step' });
    const next = within(step).getByRole('button', { name: 'Next Step' });
    const previous = within(step).getByRole('button', { name: 'Previous Step' });
    expect(previous).toBeDisabled();
    expect(within(step).getByText(`Step 1 of ${trace.steps.length}`)).toBeInTheDocument();
    expect(code.querySelector('[aria-current="step"]')).toHaveTextContent(lines[trace.steps[0].line - 1].trim());

    for (let index = 1; index < trace.steps.length; index += 1) {
      fireEvent.click(next);
      expect(within(step).getByText(`Step ${index + 1} of ${trace.steps.length}`)).toBeInTheDocument();
    }
    const last = trace.steps[trace.steps.length - 1];
    expect(screen.getByLabelText('Terminal output').textContent).toBe(last.output);
    expect(next).toBeDisabled();
    expect(within(step).getByText(last.title)).toBeInTheDocument();

    fireEvent.click(previous);
    expect(next).toBeEnabled();
    fireEvent.click(within(step).getByRole('button', { name: 'Reset' }));
    expect(within(step).getByText(`Step 1 of ${trace.steps.length}`)).toBeInTheDocument();
    expect(previous).toBeDisabled();
    expect(screen.getByText(trace.challenge.question)).toBeInTheDocument();
  });

  it.each([...pythonTraces.keys()])('indexes the %s deep link in search', (slug) => {
    expect(conceptIndex).toContainEqual(expect.objectContaining({
      topicId: 'python',
      value: slug,
      url: `/languages/python?concept=${slug}`,
    }));
  });

  it('returns to the topic prompt if browser navigation removes the concept', () => {
    mockConcept = 'first-python-program';
    const view = render(<PythonPage />);
    expect(screen.getByRole('heading', { name: 'Your First Python Program' })).toBeInTheDocument();
    mockConcept = null;
    view.rerender(<PythonPage />);
    expect(screen.queryByRole('heading', { name: 'Your First Python Program' })).not.toBeInTheDocument();
    expect(screen.getAllByText(/select a topic/i).length).toBeGreaterThan(0);
  });
});
