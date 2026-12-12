import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import PythonPage from '@/components/pageComponents/Python/PythonPage';
import { pythonTraces } from '@/components/pageComponents/Python/traces';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => new URLSearchParams(window.location.search),
}));

jest.mock('../../../components/common/CodeSnippet', () => ({
  __esModule: true,
  default: () => <pre aria-label="Code example" />,
}));

jest.mock('framer-motion');

const legacyTargets = [
  'numeric-expressions', 'user input', 'ifelse', 'logicalandor',
  'forloops', 'whileloops', 'function-basics', 'lists', 'tuples',
  'dicts', 'sets', 'classes-objects', 'attributes-methods',
  'polymorphism', 'inheritance', 'modules',
];

function goToLesson(slug: string, hash = '') {
  window.history.replaceState(null, '', `/languages/python?concept=${encodeURIComponent(slug)}${hash}`);
}

beforeEach(() => {
  window.history.replaceState(null, '', '/');
  mockPush.mockClear();
  jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
  window.history.replaceState(null, '', '/');
});

describe('Python visualizer permalinks', () => {
  it.each([...legacyTargets, ...pythonTraces.keys()])('provides a real interactive heading for %s', (slug) => {
    goToLesson(slug);
    render(<PythonPage />);

    const headings = document.querySelectorAll('#interactive-example');
    expect(headings).toHaveLength(1);
    const heading = headings[0];
    expect(heading).toHaveAttribute('tabindex', '-1');
    expect(heading).toHaveRole('heading');
    expect(screen.getByRole('link', { name: `Link to ${heading.textContent}` }))
      .toHaveAttribute('href', '#interactive-example');
  });

  it('scrolls to a deep-linked lesson heading once the page has mounted', async () => {
    goToLesson('text-files', '#interactive-example');
    const rectangle = HTMLElement.prototype.getBoundingClientRect;
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const rect = rectangle.call(this);
      return this.id === 'interactive-example' ? { ...rect, top: 400 } : rect;
    });

    render(<PythonPage />);

    await waitFor(() => expect(window.scrollTo).toHaveBeenCalledWith({ top: 336, behavior: 'instant' }));
    expect(window.location.search).toBe('?concept=text-files');
    expect(window.location.hash).toBe('#interactive-example');
  });

  it('provides the same permalink affordance on legacy sections and trace subsections', () => {
    goToLesson('numeric-expressions');
    const { unmount } = render(<PythonPage />);
    expect(screen.getByRole('link', { name: 'Link to Arithmetic Operators' })).toHaveAttribute('href', '#arithmetic-operators');
    unmount();

    goToLesson('text-files');
    render(<PythonPage />);
    expect(screen.getByRole('link', { name: 'Link to Python Code' })).toHaveAttribute('href', '#python-code');
    expect(screen.getByRole('link', { name: 'Link to Terminal Output' })).toHaveAttribute('href', '#terminal-output');
  });

  it('opens the practice permalink without changing the current lesson query', async () => {
    goToLesson('first-python-program');
    render(<PythonPage />);

    fireEvent.click(screen.getByRole('link', { name: 'Link to Try It Yourself' }));

    await waitFor(() => expect(window.location.hash).toBe('#try-it-yourself'));
    expect(window.location.search).toBe('?concept=first-python-program');
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('keeps native table-of-contents navigation and preserves older heading links', async () => {
    goToLesson('modules');
    render(<PythonPage />);

    expect(document.querySelectorAll('[id="what-are-modules?"]')).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Creating Your Own Module' })).toHaveAttribute('id', 'walkthrough');
    fireEvent.click(screen.getByRole('link', { name: 'Using Built-in Modules' }));

    await waitFor(() => expect(window.location.hash).toBe('#interactive-example'));
    expect(window.location.search).toBe('?concept=modules');
  });

  it('keeps the current fragment if the same lesson is selected again', () => {
    goToLesson('first-python-program', '#try-it-yourself');
    render(<PythonPage />);
    fireEvent.click(within(screen.getByRole('complementary')).getByText('Your First Python Program'));

    expect(window.location.hash).toBe('#try-it-yourself');
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('ignores an invalid fragment instead of breaking the lesson', () => {
    goToLesson('first-python-program', '#%E0%A4%A');
    render(<PythonPage />);

    expect(screen.getByRole('heading', { name: 'Your First Python Program' })).toBeInTheDocument();
    expect(window.scrollTo).not.toHaveBeenCalled();
  });
});
