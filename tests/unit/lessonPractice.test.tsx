import { fireEvent, render, screen, within } from '@testing-library/react';
import HtmlPage from '@/src/app/languages/html/page';
import GitHubPage from '@/src/app/skills/github/page';
import LandingPage from '@/src/app/page';

let mockSearchParams = new URLSearchParams();
const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => mockSearchParams,
  usePathname: () => window.location.pathname,
}));

function visit(href: string) {
  window.history.replaceState(null, '', href);
  mockSearchParams = new URLSearchParams(window.location.search);
}

function checkedRouteTask() {
  const entry = screen.getByText(/^practice a new case\b/i, { selector: 'summary' });
  const disclosure = entry.closest('details');
  const section = entry.closest<HTMLElement>('[data-route-practice-key]');
  if (!disclosure || !section) throw new Error('Practice a new case must open the route practice');
  if (!disclosure.open) fireEvent.click(entry);
  const task = within(section);
  return { check: task.getByRole('button', { name: /^check prediction$/i }), section, task };
}

function expectUncommitted(task: ReturnType<typeof within>) {
  const statuses = task.queryAllByRole('status');
  expect(statuses.length).toBeLessThanOrEqual(1);
  expect(statuses[0]?.textContent?.trim() ?? '').toBe('');
  expect(task.queryByRole('region', { name: 'Prediction explanation' })).not.toBeInTheDocument();
}

function expectResponseExplanation(task: ReturnType<typeof within>) {
  const explanation = task.getByRole('region', { name: 'Prediction explanation' });
  expect(explanation).toBeVisible();
  expect(explanation).toHaveTextContent(/\b404\b/);
  expect(explanation).toHaveTextContent(
    /\bbody\s+(?:contains|carries|supplies|provides|holds|has|is)\b[^.!?]{0,75}\berror (?:page|document)\b|\b(?:parses|renders|reads)\b[^.!?]{0,50}\berror (?:page|document)\b\s+(?:from|in|as)\b[^.!?]{0,50}\bbody\b/i,
  );
}

beforeEach(() => {
  mockPush.mockClear();
  visit('/');
});

it('keeps landing search navigation to the existing Python recursion lesson', () => {
  render(<LandingPage />);
  fireEvent.change(screen.getByLabelText('Search topics and concepts'), {
    target: { value: 'recursion' },
  });
  fireEvent.click(screen.getByText('in Python'));
  expect(mockPush).toHaveBeenCalledWith('/languages/python?concept=recursion');
});

it('keeps the original request case runnable and resettable in the HTML embed', () => {
  visit('/languages/html?concept=request&embed=1');
  render(<HtmlPage />);
  const example = () => within(screen.getByRole('region', { name: 'Interactive example' }));
  for (const name of ['Missing CSS', 'Send Request', 'Read Response', 'Load CSS', 'Paint Page']) {
    fireEvent.click(example().getByRole('button', { name }));
  }
  expect(example().getByRole('status')).toHaveTextContent('default styles');
  fireEvent.click(screen.getByRole('button', { name: '↺ Reset' }));
  expect(example().getByRole('status')).not.toHaveTextContent('default styles');
  expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
});

it('commits a prediction about a 404 response separately from selecting an answer', () => {
  visit('/languages/html?concept=request&embed=1');
  const { rerender } = render(<HtmlPage />);
  expect(screen.getByRole('heading', { name: 'URLs, HTTP and Rendering' })).toBeVisible();
  const { check, section, task } = checkedRouteTask();
  expect(section).toHaveAttribute('data-route-practice-key', '/languages/html');

  const radios = task.getAllByRole('radio');
  const requested = task.getByRole('radio', { name: /requested (?:page|document)/i });
  const errorDocument = () => task.getByRole('radio', { name: /error (?:page|document)/i });
  expect(errorDocument()).not.toBeChecked();
  for (const option of radios) expect(option).not.toBeChecked();
  expectUncommitted(task);

  fireEvent.click(requested);
  expect(requested).toBeChecked();
  expectUncommitted(task);
  fireEvent.click(check);
  const wrong = task.getByRole('status');
  expect(wrong).toHaveTextContent(/incorrect|not quite|try again|not yet/i);
  expectResponseExplanation(task);

  fireEvent.click(task.getByRole('button', { name: /^retry$/i }));
  for (const option of task.getAllByRole('radio')) expect(option).not.toBeChecked();
  expectUncommitted(task);
  fireEvent.click(errorDocument());
  expect(errorDocument()).toBeChecked();
  expectUncommitted(task);
  fireEvent.click(task.getByRole('button', { name: /^check prediction$/i }));
  expect(task.getByRole('status')).toHaveTextContent(/^(?:correct\b|right\b|that’s right\b|that's right\b)/i);
  expectResponseExplanation(task);

  visit('/languages/html?concept=cascade&embed=1');
  rerender(<HtmlPage />);
  const next = checkedRouteTask().task;
  for (const option of next.getAllByRole('radio')) expect(option).not.toBeChecked();
  expectUncommitted(next);
});

it('keeps GitHub’s push-versus-merge practice on a shared Web lesson override', () => {
  visit('/skills/github?concept=request&embed=1');
  render(<GitHubPage />);
  expect(screen.getByRole('heading', { name: 'URLs, HTTP and Rendering' })).toBeVisible();
  expect(screen.getByRole('region', { name: 'Interactive example' })).toBeVisible();
  const { section, task } = checkedRouteTask();
  expect(section).toHaveAttribute('data-route-practice-key', '/skills/github');
  expect(section).toHaveTextContent(/push/i);
  expect(task.getByRole('radio', { name: /feature branch/i })).toBeVisible();
  expect(task.getByRole('radio', { name: /target branch/i })).toBeVisible();
});
