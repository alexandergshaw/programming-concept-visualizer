import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import PageWrapper from '@/components/common/PageWrapper';
import Section from '@/components/common/Section';
import JavaScriptPage from '@/components/pageComponents/JavaScript/JavaScriptPage';
import ProgrammingBasicsPage from '@/components/pageComponents/ProgrammingBasics/ProgrammingBasicsPage';
import SqlPage from '@/components/pageComponents/SqlPage';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useSearchParams: () => new URLSearchParams(window.location.search),
}));

jest.mock('../../components/common/CodeSnippet', () => ({
  __esModule: true,
  default: () => <pre aria-label="Code example" />,
}));
jest.mock('framer-motion');

beforeEach(() => {
  window.history.replaceState(null, '', '/');
  jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
});

afterEach(() => jest.restoreAllMocks());

function Lesson({ children }: { children?: React.ReactNode }) {
  return <PageWrapper pageTitle="Concepts" navItems={[]} defaultOpen={[]} handleSelect={() => {}}>{children}</PageWrapper>;
}

it('links instructional headings and resolves collisions with deterministic suffixes', () => {
  render(
    <Lesson>
      <div id="working-with-data-2" />
      <Section title="Working with Data">
        <h3>Working with <code>Data</code></h3>
        <h3 id="existing-anchor">Keep This Link</h3>
        <h3>Mesurer la Caféine!</h3>
        <h3 data-no-permalink>Step Counter</h3>
        <h3>42</h3>
      </Section>
    </Lesson>,
  );

  expect(screen.getAllByRole('link', { name: 'Link to Working with Data' }).map(link => link.getAttribute('href')))
    .toEqual(['#working-with-data', '#working-with-data-3']);
  expect(screen.getByRole('heading', { name: 'Working with Data', level: 3 })).toHaveAttribute('id', 'working-with-data-3');
  expect(screen.getByRole('link', { name: 'Link to Keep This Link' })).toHaveAttribute('href', '#existing-anchor');
  expect(screen.getByRole('link', { name: 'Link to Mesurer la Caféine!' })).toHaveAttribute('href', '#mesurer-la-cafeine');
  expect(screen.queryByRole('link', { name: 'Link to Step Counter' })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Link to 42' })).not.toBeInTheDocument();
});

it('scrolls locally and focuses the target after activation, preserving the entire query', () => {
  window.history.replaceState(null, '', '/languages/python?concept=text-files&ref=blackboard');
  render(<Lesson><h2>Example Output</h2></Lesson>);

  const heading = screen.getByRole('heading', { name: 'Example Output' });
  fireEvent.click(screen.getByRole('link', { name: 'Link to Example Output' }));

  expect(window.location.hash).toBe('#example-output');
  expect(window.location.search).toBe('?concept=text-files&ref=blackboard');
  expect(document.activeElement).toBe(heading);
  expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
});

it('restores a fragment when its heading mounts after the surrounding lesson', async () => {
  window.history.replaceState(null, '', '/languages/python?concept=text-files#terminal-output');
  const { rerender } = render(<Lesson />);
  expect(window.scrollTo).not.toHaveBeenCalled();

  rerender(<Lesson><h3>Terminal Output</h3></Lesson>);

  await waitFor(() => expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' }));
  expect(screen.getByRole('link', { name: 'Link to Terminal Output' })).toHaveAttribute('href', '#terminal-output');
});

it.each([
  { path: '/languages/javascript?concept=variables', Page: JavaScriptPage, heading: '1. Creating a Variable', anchor: '1-creating-a-variable' },
  { path: '/languages/sql?concept=select', Page: SqlPage, heading: 'Pick Specific Columns', anchor: 'pick-specific-columns' },
  { path: '/skills/programming-basics?concept=none-type', Page: ProgrammingBasicsPage, heading: 'The None Value', anchor: 'the-none-value' },
])('handles incoming section links on $path', async ({ path, Page, heading, anchor }) => {
  window.history.replaceState(null, '', `${path}#${anchor}`);
  render(<Page />);

  await waitFor(() => expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' }));
  expect(screen.getByRole('link', { name: `Link to ${heading}` })).toHaveAttribute('href', `#${anchor}`);
});
