import { render, screen, fireEvent, within, cleanup } from '@testing-library/react';
import { conceptIndex } from '@/components/landing/conceptIndex';
import LessonVisual from '@/components/visuals/LessonVisual';
import { pythonTraces } from '@/components/pageComponents/Python/traces';
import { linuxNavItems, lessons } from '@/components/pageComponents/Linux/lessons';
import LinuxPage from '@/components/pageComponents/Linux/LinuxPage';
import { exchange } from '@/components/pageComponents/apiModel';
import { javaNavItems } from '@/components/pageComponents/navItems';
import Sidebar from '@/components/common/Sidebar';

let mockParams = new URLSearchParams();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useSearchParams: () => mockParams,
}));
const refresh = conceptIndex.filter(
  (x) =>
    !['web-development', 'java', 'apis', 'data-science', 'linux'].includes(x.topicId) &&
    !(x.topicId === 'python' && pythonTraces.has(x.value)),
);
it.each(refresh)('changes the diagram on $topicId / $value', ({ topicId, value }) => {
  const { container } = render(<LessonVisual topic={topicId} concept={value} />);
  const fig = screen.getByRole('figure');
  const options = within(fig).getAllByRole('button', { pressed: false });
  expect(options.length).toBeGreaterThan(0);
  const before = container.textContent;
  fireEvent.click(options[0]);
  expect(options[0]).toHaveAttribute('aria-pressed', 'true');
  expect(container.textContent).not.toMatch(/coming soon|NaN/);
  expect(before?.length).toBeGreaterThan(55);
});
it('groups all Java links and reveals the active section even after a saved collapse', () => {
  const props = { title: 'Java', items: javaNavItems, defaultOpen: [] };
  const { rerender } = render(<Sidebar {...props} activeValue="objects" />);
  expect(javaNavItems.flatMap((i) => i.children)).toHaveLength(16);
  expect(screen.getByRole('button', { name: 'Classes and Objects' })).toHaveAttribute('aria-current', 'page');
  fireEvent.click(screen.getByRole('button', { name: 'Java Essentials' }));
  rerender(<Sidebar {...props} activeValue="rates" />);
  expect(screen.getByRole('button', { name: 'Interactive Applications' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'databases' } });
  expect(screen.getByRole('button', { name: 'Database Persistence' })).toBeVisible();
});
it('lists unique Linux lesson URLs in both sequences', () => {
  expect(linuxNavItems).toHaveLength(16);
  expect(new Set(lessons.map((x) => x.id)).size).toBe(44);
  expect(conceptIndex.filter((x) => x.topicId === 'linux')).toHaveLength(lessons.length);
});
it.each(lessons)('reveals and compares $id without executing a shell', (lesson) => {
  mockParams = new URLSearchParams({ concept: lesson.id, embed: '1' });
  render(<LinuxPage />);
  const fig = screen.getByRole('figure');
  for (const c of lesson.cases) {
    fireEvent.click(screen.getByRole('button', { name: c[0] }));
    expect(fig.textContent).not.toContain(c[3]);
    fireEvent.click(screen.getByRole('button', { name: 'Reveal Output' }));
    expect(fig.textContent).toContain(c[2]);
    expect(fig.textContent).toContain(c[3]);
  }
  fireEvent.click(screen.getByRole('button', { name: 'Compare Both Cases' }));
  expect(screen.getByText(lesson.cases[0][3])).toBeVisible();
  cleanup();
});
it('distinguishes client lookup errors, validation, missing records and empty pages', () => {
  expect(exchange('status', 'abc').status).toMatch(/^400/);
  expect(exchange('status', '9').status).toMatch(/^404/);
  expect(exchange('request', '2').value).toBe('green');
  expect(exchange('json', '2')).toMatchObject({ status: '200 OK', value: 'Missing' });
  expect(exchange('pagination', '2', 3, false).items).toEqual([7, 9]);
  expect(exchange('pagination', '3', 2).items).toEqual([10]);
  expect(exchange('pagination', '4', 2).items).toEqual([]);
  expect(exchange('methods', '6').error).toBeTruthy();
  expect([0, 1, 2].map((mode) => exchange('methods', '3', 2, true, mode).records.length)).toEqual([2, 5, 3]);
});
it('recomputes symbolic and octal permissions from the access grid', () => {
  mockParams = new URLSearchParams({ concept: 'permissions', embed: '1' });
  render(<LinuxPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Group write' }));
  expect(screen.getByText(/660 · -rw-rw----/)).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Restore Mode' }));
  expect(screen.getByText(/640 · -rw-r-----/)).toBeVisible();
});
